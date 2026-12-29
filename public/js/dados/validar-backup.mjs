import * as m from '../core/index.mjs'
import {indices,formatar} from './esquema.mjs'
import {validar,normalizar} from './operacoes.mjs'
import {canonico} from './arquivo.mjs'

const {exigir,inteiro,id,unicos,opcao}=m
export const portateis=Object.keys(indices).filter(k=>k!=='local')
export const avisoLocal=r=>['backup','armazenamento','atualizacao'].includes(r.tipo)
const campos=(obj,lista)=>exigir(canonico(Object.keys(obj).sort())===canonico([...lista].sort()),'CAMPOS')
const vinculos={clienteId:'clientes',servicoId:'servicos',modeloId:'modelos',anteriorId:'contratos',
  contratoId:'contratos',meioId:'meios',cartaoId:'cartoes',materialId:'materiais',unidadeId:'unidades',
  atendimentoId:'atendimentos',movimentoId:'movimentos',ocorrenciaId:'ocorrencias',serieId:'series',
  originalId:'movimentos',paiId:'categorias'}

export function validarDados(b){
  campos(b,portateis)
  exigir(portateis.every(k=>Array.isArray(b[k]))&&b.base.length===1&&b.preferencias.length===1,'COLECOES')
  const raiz=b.base[0]
  exigir(raiz.bancoVersao===1&&b.preferencias[0].baseId===raiz.id,'BASE')
  const todos=portateis.flatMap(k=>b[k])
  exigir(todos.length<=25000,'LIMITE')
  const sessoes=b.contratos.flatMap(p=>p.cotas.flatMap(c=>c.sessoes))
  unicos([...todos,...sessoes])
  const mapa=new Map(todos.map(r=>[r.id,r]))
  const lojas=new Map(portateis.flatMap(k=>b[k].map(r=>[r.id,k])))
  const ref=(chave,k)=>exigir(lojas.get(chave)===k&&lojas.has(chave),'REFERENCIA')
  const origens=new Set(),lotes=new Map()
  const igualLote=(r,chave)=>exigir(mapa.get(chave)?.loteId===r.loteId,'LOTE')
  for(const k of portateis){
    for(const spec of indices[k].split(' ').filter(s=>s.endsWith('!'))){
      const nomes=spec.slice(0,-1).split(',')
      unicos(b[k],r=>canonico(nomes.map(n=>r[n])))
    }
    for(const r of b[k]){
      exigir(r.versao===1&&canonico(formatar(k,r))===canonico(r),'REGISTRO')
      exigir(r.alteradoEm>=r.criadoEm&&!!r.loteId===!!r.excluidoEm,'METADADOS')
      if(r.loteId){
        opcao(k,['atendimentos','movimentos','itens','ocorrencias'])
        exigir(!lotes.has(r.loteId)||lotes.get(r.loteId)===r.excluidoEm,'LOTE')
        lotes.set(r.loteId,r.excluidoEm)
        if(r.atendimentoId)igualLote(r,r.atendimentoId)
        if(r.movimentoId)igualLote(r,r.movimentoId)
        if(r.sessaoId)exigir(sessoes.some(s=>s.id===r.sessaoId),'SESSAO')
        if(k==='itens')m.custo(r)
        if(k==='movimentos')m.validarMovimento(r)
      }
      if(r.origem){
        const o=r.origem
        exigir(o.fonteId===raiz.fonteId&&/^\d+$/.test(o.chave),'ORIGEM')
        opcao(o.tabela,['caixa','cartao','servicos','sqlite_sequence'])
        exigir(!origens.has(canonico(o)),'ORIGEM')
        origens.add(canonico(o))
      }
      for(const [campo,loja] of Object.entries(vinculos))if(r[campo])ref(r[campo],loja)
      if(r.classe){
        ref(r.classe.categoriaId,'categorias')
        exigir(!mapa.get(r.classe.categoriaId).paiId,'CLASSE')
        if(r.classe.subcategoriaId){
          ref(r.classe.subcategoriaId,'categorias')
          exigir(mapa.get(r.classe.subcategoriaId).paiId===r.classe.categoriaId,'CLASSE')
        }
      }
      if(k==='clientes')exigir(r.nomeBusca===normalizar(r.nome),'BUSCA')
      if(k==='servicos')for(const t of r.tarifas)ref(t.meioId,'meios')
      if(k==='modelos')for(const c of r.componentes)ref(c.servicoId,'servicos')
      if(k==='avisos')exigir(!avisoLocal(r),'LOCAL')
      if(k==='historico'){
        opcao(r.acao,'criar editar excluir recuperar expurgar anonimizar restaurar configurar usar corrigir cancelar devolver renovar prorrogar confirmar migrar'.split(' '))
        for(const a of r.alvos)ref(a.id,a.loja)
        for(const x of r.mudancas){
          ref(x.alvo.id,x.alvo.loja)
          exigir(Object.hasOwn(mapa.get(x.alvo.id),x.campo),'CAMPO')
          if(!/Cent$|Id$/.test(x.campo)&&!['estado','situacao','validade','efeito','pagamento','compra','vencimento','dataAtendimento','quantidade','excluidoEm','proximaCliente','proximoPacote'].includes(x.campo))
            exigir(x.antes===null&&x.depois===null,'PRIVACIDADE')
        }
      }
      if(r.estado==='legado'||r.situacao==='legado'){
        exigir(r.origem?.tabela==='caixa','LEGADO')
        if(k==='movimentos'){
          m.validarMovimento(r)
          opcao(r.tipo,['avulso','despesa'])
          exigir(!r.pagamento&&(!r.compra||r.cartaoId&&r.compra<=r.efeito&&r.ciclo?.fechamento===r.efeito),'LEGADO')
        }
      }else{
        if(k==='atendimentos')id(r.servicoId)
        if(k==='movimentos'&&r.cartaoId){
          const c=r.ciclo
          inteiro(c.diaCorte,1,31)
          inteiro(c.diaVencimento,1,31)
          if(!c.corrigido)exigir(canonico(m.cicloCartao(r.compra,{...c,id:r.cartaoId,ativo:true}).ciclo)===canonico(c),'CICLO')
        }
        validar(b,k,r,null,true)
      }
    }
  }
  for(const r of b.atendimentos.filter(x=>x.excluidoEm&&!x.contratoId)){
    const ms=b.movimentos.filter(x=>x.atendimentoId===r.id)
    exigir(ms.length===1&&ms[0].loteId===r.loteId&&ms[0].valorCent===r.atribuidoCent,'AVULSO')
  }
  unicos(b.meios,r=>r.nome.toLowerCase())
  unicos(b.servicos,r=>r.nome.replace(/[A-Z]/g,c=>c.toLowerCase()))
  unicos(b.categorias,r=>r.paiId+'/'+r.nome.toLowerCase())
  m.validarConjunto(b)
  return b
}

export function contadores(dados,atual){
  const base=dados.base[0],saida={}
  for(const [k,prefixo,campo] of [['clientes','CLI-','proximaCliente'],['contratos','PAC-','proximoPacote']]){
    let n=Math.max(base[campo],atual?.id===base.id?atual[campo]:1)
    for(const r of dados[k]){
      const numero=inteiro(Number(r.codigo.slice(4)),1)
      exigir(r.codigo===prefixo+String(numero).padStart(6,'0'),'CODIGO')
      n=Math.max(n,inteiro(numero+1))
    }
    saida[campo]=n
  }
  return saida
}

export function conferir(c){
  campos(c,'aplicativo formato appVersao bancoVersao arquivoId exportadoEm baseId revisao marca contagens dados'.split(' '))
  exigir(c.aplicativo==='Lume'&&c.formato===1&&c.bancoVersao===1&&typeof c.appVersao==='string'&&/^\d+\.\d+\.\d+$/.test(c.appVersao),'VERSAO')
  id(c.arquivoId)
  exigir(new Date(c.exportadoEm).toISOString()===c.exportadoEm,'INSTANTE')
  campos(c.contagens,portateis)
  const b=validarDados(c.dados),raiz=b.base[0]
  exigir(c.baseId===raiz.id&&c.marca===raiz.marca&&c.revisao===raiz.revisao,'MANIFESTO')
  for(const k of portateis)exigir(c.contagens[k]===b[k].length,'CONTAGEM')
  contadores(b)
  return c
}
