import {abrir,gravar,novoId,transacao} from '../dados/banco.mjs'
import * as m from '../core/index.mjs'

export const hoje=()=>m.saoPaulo(new Date().toISOString())
export const alterar=(loja,registro)=>({loja,registro,rev:registro.rev??null})
const padrao={
  servicos:['Manicure','Pedicure','Mão e pé','Esmaltação em gel','Alongamento','Manutenção','Nail art','Outro serviço'],
  meios:['Pix','Dinheiro','Crédito','Débito','Transferência','Outro'],
  categorias:['Materiais','Equipamentos','Aluguel','Água e luz','Comissões','Limpeza','Marketing','Taxas','Impostos','Outros']
}
let db
const tabelas=['base','preferencias','servicos','meios','categorias','cartoes','clientes','movimentos','atendimentos','series','ocorrencias','itens','modelos','contratos','materiais','unidades']
export async function carregar(){
 db??=await abrir()
 const b=await transacao(db,tabelas,'readonly',(tx,ok)=>{
   const dados={}
   for(const k of tabelas){
     const p=tx.objectStore(k).getAll()
     p.onsuccess=()=>{dados[k]=k==='ocorrencias'?p.result:p.result.filter(m.ativo)}
   }
   ok(dados)
 })
 // Oferecer os catálogos originais sem gravar nada durante a consulta.
 b.iniciais=[]
 for(const [k,nomes] of Object.entries(padrao)){
   if(b[k].length){
     const ordem=nome=>nomes.includes(nome)?nomes.indexOf(nome):nomes.length
     b[k].sort((a,b)=>ordem(a.nome)-ordem(b.nome)||a.nome.localeCompare(b.nome,'pt-BR'))
     continue
   }
   b[k]=nomes.map(nome=>({id:novoId(),nome,...(k==='categorias'?{ativa:true,paiId:null}:{ativo:true}),
     ...(k==='meios'?{tipo:nome==='Crédito'?'credito':'comum'}:{})}))
   b.iniciais.push(...b[k].map(r=>alterar(k,r)))
 }
 return b
}

export function salvar(b,alteracoes,operacaoId=novoId(),lixeira){
 return gravar(db,{operacaoId,revisao:b.base[0].revisao,alteracoes,lixeira})
}

export function resumo(b,tipo,referencia,ate){
 const dia=hoje(),filtro={...m.periodo(tipo,referencia,ate),hoje:dia}
 const fim=[filtro.fim,m.periodo('mes',dia).fim].sort().at(-1)
 const previstos=b.series.flatMap(s=>s.inicio<=fim?m.gerar(s,s.inicio,fim,b.ocorrencias).map(o=>({...o,id:novoId()})):[])
 const contas=[...b.ocorrencias,...previstos].filter(o=>m.aberta(o,b.movimentos))
 const movimentos=[...b.movimentos,...m.previsoes(contas,b.movimentos)]
 const indicadores=m.indicadores(movimentos,b.atendimentos,filtro)
 const data=r=>r.efeito??r.recebimentoPrevisto??r.vencimento
 const lista=[...indicadores.realizados,...indicadores.previstos,...indicadores.pendentes]
   .sort((a,b)=>data(b).localeCompare(data(a))||(b.criadoEm??'').localeCompare(a.criadoEm??''))
 const pendencias=movimentos.filter(r=>r.estado==='previsto'||m.pendente(r,dia))
   .sort((a,b)=>(data(a)??'').localeCompare(data(b)??''))
 return {movimentos,filtro,indicadores,lista,pendencias,contas,data}
}
export const banco=()=>db
