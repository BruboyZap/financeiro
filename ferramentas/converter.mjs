import {readFileSync} from 'node:fs'
import {formatar} from '../public/js/dados/esquema.mjs'
import {empacotar} from '../public/js/dados/arquivo.mjs'
import {portateis,validarDados} from '../public/js/dados/validar-backup.mjs'
import {exigir,opcao,id} from '../public/js/core/index.mjs'

const {dados,digest,senha,mapa:anterior}=JSON.parse(readFileSync(0,'utf8'))
const mapa=anterior??{digest,fonteId:crypto.randomUUID(),instante:new Date().toISOString(),ids:{}}
exigir(digest===mapa.digest,'FONTE')
const {fonteId,instante}=mapa
function chave(k){
  if(!anterior)mapa.ids[k]??=crypto.randomUUID()
  return id(mapa.ids[k])
}
const b=Object.fromEntries(portateis.map(k=>[k,[]]))
function criar(loja,k,dados,origem=null){
  const r=formatar(loja,{...dados,id:chave(loja+'/'+k),origem,criadoEm:instante,alteradoEm:instante})
  b[loja].push(r)
  return r.id
}
const origem=(tabela,chave,papel)=>({fonteId,tabela,chave,papel})
const seq=dados.sqlite_sequence[0]?.seq??null
exigir(!dados.sqlite_sequence.length||dados.sqlite_sequence.length===1&&dados.sqlite_sequence[0].name==='caixa'&&/^\d+$/.test(seq),'SEQUENCIA')
const marca=chave('marca')
const baseId=criar('base',1,{fonteId,sequenciaCaixa:seq,marca,revisao:1})
criar('preferencias',1,{baseId})
const meios=new Map(),categorias=new Map()
for(const nome of ['Pix','Dinheiro','Crédito','Débito','Transferência','Outro'])
  meios.set(nome,criar('meios',nome,{nome,tipo:nome==='Crédito'?'credito':'comum'}))
for(const nome of ['Materiais','Equipamentos','Aluguel','Água e luz','Comissões','Limpeza','Marketing','Taxas','Impostos','Outros'])
  categorias.set(nome,criar('categorias',nome,{nome}))
const cartao=dados.cartao[0]
exigir(!dados.cartao.length||dados.cartao.length===1&&cartao.id==='1','CARTAO')
const nome='Cartão legado'
const cartaoId=criar('cartoes',1,{nome,ativo:false,diaCorte:cartao?.dia,regra:cartao?.dia?'fechamento':'compra'},
  cartao?origem('cartao','1','cadastro'):null)
for(const s of dados.servicos){
  exigir(s.precos&&typeof s.precos==='object'&&!Array.isArray(s.precos)&&s.nome===s.nome.trim(),'SERVICO')
  const tarifas=Object.entries(s.precos).map(([meio,precoCent])=>({meioId:meios.get(meio),precoCent}))
  criar('servicos',s.id,{nome:s.nome,ativo:!!opcao(s.ativo,[0,1]),baseCent:s.base,tarifas},origem('servicos',s.id,'cadastro'))
}
for(const r of dados.caixa){
  const entrada=r.valor>0,credito=!entrada&&r.pagamento==='Crédito'
  exigir(seq!==null&&BigInt(seq)>=BigInt(r.id)&&(!r.compra||credito),'CAIXA')
  exigir(r.descricao===r.descricao.trim()&&(entrada||r.descricao)&&r.categoria===r.categoria.trim(),'TEXTO')
  const atendimentoId=entrada?criar('atendimentos',r.id,{nomeServico:r.categoria,situacao:'legado',
    dataAtendimento:r.dia,atribuidoCent:r.valor},origem('caixa',r.id,'visita')):null
  criar('movimentos',r.id,{tipo:entrada?'avulso':'despesa',estado:'legado',valorCent:r.valor,
    efeito:r.dia,compra:r.compra,meioId:meios.get(r.pagamento),nomeMeio:r.pagamento,atendimentoId,
    classe:entrada?null:{categoriaId:categorias.get(r.categoria),nome:r.categoria},descricao:r.descricao||null,
    cartaoId:credito?cartaoId:null,ciclo:credito?{nome,regra:r.compra?'fechamento':'compra',fechamento:r.compra?r.dia:null}:null},
    origem('caixa',r.id,'movimento'))
}
criar('historico',1,{acao:'migrar',marca,alvos:[{loja:'base',id:baseId}]})
for(const lista of Object.values(b))lista.sort((a,b)=>a.id<b.id?-1:1)
const arquivo=await empacotar(validarDados(b),{senha})
process.stdout.write(JSON.stringify({mapa,arquivo:await arquivo.text(),nome:arquivo.name}))
