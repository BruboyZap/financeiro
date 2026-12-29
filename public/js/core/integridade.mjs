import {ativo,exigir,id,inteiro,opcao,referencia,unicos,quantidade} from './validacoes.mjs'
import {validarMovimento} from './caixa.mjs'
import {elegivel} from './devolucoes.mjs'
import {chaveOcorrencia} from './recorrencias.mjs'
import {custo} from './materiais.mjs'
import {soma} from './dinheiro.mjs'
import {data,saoPaulo,diferenca} from './datas.mjs'
import {validarModelo} from './pacotes.mjs'
import {ratear} from './rateios.mjs'

const lojas=['atendimentos','movimentos','contratos','ocorrencias','itens']
function vinculo(lista,campo){
  unicos(lista.filter(r=>r[campo]!=null),r=>id(r[campo]))
}
function contratoValido(p,ms){
  id(p.clienteId)
  data(p.contratacao)
  if(p.validade)exigir(data(p.validade)>=p.contratacao,'VALIDADE')
  const pago=ms.find(m=>m.contratoId===p.id)
  exigir(pago?.tipo==='pacote'&&pago.estado==='confirmado'&&pago.valorCent===p.totalCent,'PAGAMENTO')
  validarModelo({ativo:true,componentes:p.cotas})
  const pesos=[]
  for(const c of p.cotas){
    exigir(c.sessoes.length===inteiro(c.quantidade,1),'COTA')
    inteiro(c.precoCent,c.cortesia?0:1)
    exigir(c.cortesia==null||typeof c.cortesia==='boolean','CORTESIA')
    for(const sessao of c.sessoes){
      if(sessao.canceladaEm)saoPaulo(sessao.canceladaEm)
      pesos.push(c.cortesia?0:c.precoCent)
    }
  }
  const parcelas=ratear(p.totalCent,pesos)
  p.cotas.flatMap(c=>c.sessoes).forEach((s,i)=>exigir(s.valorCent===parcelas[i],'RATEIO'))
}
function visitaValida(a,cs,ms){
  opcao(a.situacao,['previsto','realizado','cancelado','legado'])
  if(['realizado','legado'].includes(a.situacao))data(a.dataAtendimento)
  else exigir(a.dataAtendimento==null,'SITUACAO')
  if(a.situacao==='previsto')data(a.dataPrevista)
  if(a.contratoId==null){
    const m=ms.find(m=>m.atendimentoId===a.id)
    exigir(!a.sessaoId&&m?.tipo==='avulso'&&m.valorCent===a.atribuidoCent,'AVULSO')
    exigir(m.estado!=='cancelado'||a.situacao==='cancelado','SITUACAO')
    return
  }
  const p=referencia(cs,a.contratoId)
  const s=p.cotas.find(c=>c.servicoId===a.servicoId)?.sessoes.find(x=>x.id===a.sessaoId)
  exigir(a.situacao==='realizado'&&a.clienteId===p.clienteId&&s&&!s.canceladaEm&&s.valorCent===a.atribuidoCent,'SESSAO')
  exigir(a.dataAtendimento>=p.contratacao&&(!p.validade||a.dataAtendimento<=p.validade),'VALIDADE')
}
function compraValida(linhas,ms){
  const [l]=linhas
  unicos(linhas,r=>inteiro(r.ordem,1))
  for(const r of linhas){
    id(r.materialId)
    id(r.unidadeId)
    quantidade(r.quantidade)
    exigir(r.movimentoId===l.movimentoId&&data(r.compra)===l.compra,'LOTE')
  }
  const ordenadas=[...linhas].sort((a,b)=>a.ordem-b.ordem)
  const bruto=ordenadas.map(r=>inteiro(r.brutoCent,0))
  const total=soma(ordenadas.map(custo))
  const desconto=soma(ordenadas.map(r=>r.descontoCent))
  const descontos=desconto?ratear(desconto,bruto):bruto.map(()=>0)
  const liquido=bruto.map((n,i)=>n-descontos[i])
  const pesos=liquido.some(Boolean)?liquido:bruto
  const frete=soma(ordenadas.map(r=>r.acrescimoCent))
  const extras=pesos.some(Boolean)?ratear(frete,pesos):null
  ordenadas.forEach((r,i)=>exigir(r.descontoCent===descontos[i]&&(!extras||r.acrescimoCent===extras[i]),'RATEIO'))
  if(!total)return exigir(l.movimentoId===null,'GRATUITO')
  const m=referencia(ms,l.movimentoId)
  exigir(m.tipo==='despesa'&&m.compra===l.compra&&m.valorCent===-total&&m.ajusteCent===soma(linhas.map(x=>x.ajusteCent)),'TOTAL')
}
/** Valida o conjunto relacionado completo, inclusive pais fora do período consultado. */
export function validarConjunto(base){
  const todas=lojas.flatMap(k=>base[k]??[])
  const sessoes=(base.contratos??[]).flatMap(p=>p.cotas.flatMap(c=>c.sessoes))
  unicos([...todas,...sessoes])
  unicos(base.ocorrencias??[],chaveOcorrencia)
  const [as,ms,cs,os,itens]=lojas.map(k=>(base[k]??[]).filter(ativo))
  vinculo(as,'sessaoId')
  for(const k of ['ocorrenciaId','atendimentoId','contratoId'])vinculo(ms,k)
  for(const o of os){
    data(o.vencimento)
    inteiro(o.previstoCent,1)
    id(o.meioId)
  }
  for(const m of ms){
    validarMovimento(m)
    if(m.tipo==='despesa'){
      id(m.classe?.categoriaId)
      if(m.cartaoId!=null){
        id(m.cartaoId)
        const regra=opcao(m.ciclo?.regra,['compra','fechamento','vencimento'])
        if(m.estado!=='legado'){
          exigir(data(m.compra)<=data(m.ciclo.fechamento)&&data(m.ciclo.vencimento)>m.ciclo.fechamento,'CICLO')
          exigir(m.efeito===(regra==='compra'?m.compra:m.ciclo[regra]),'EFEITO')
        }
      }
    }
    exigir((m.tipo==='pacote')===(m.contratoId!=null)&&
      (m.tipo==='avulso')===(m.atendimentoId!=null)&&
      (['devolucao','estorno'].includes(m.tipo))===(m.originalId!=null),'VINCULO')
    if(m.atendimentoId!=null)exigir(!referencia(as,m.atendimentoId).contratoId,'AVULSO')
    if(m.contratoId!=null)referencia(cs,m.contratoId)
    if(m.ocorrenciaId!=null){
      referencia(os,m.ocorrenciaId)
      exigir(m.tipo==='despesa'&&m.estado==='confirmado','QUITACAO')
    }
  }
  for(const p of cs){
    contratoValido(p,ms)
    if(base.servicos)for(const c of p.cotas)referencia(base.servicos,c.servicoId)
    const cadeia=new Set([p.id])
    let atual=p
    while(atual.anteriorId){
      const anterior=referencia(cs,atual.anteriorId)
      exigir(!cadeia.has(anterior.id)&&anterior.clienteId===p.clienteId&&anterior.contratacao<=atual.contratacao,'RENOVACAO')
      cadeia.add(anterior.id)
      atual=anterior
    }
    if(p.canceladoEm)for(const c of p.cotas)for(const s of c.sessoes)
      exigir(s.canceladaEm||as.some(a=>a.sessaoId===s.id),'CANCELADO')
  }
  for(const a of as)visitaValida(a,cs,ms)
  // Só calcular o teto depois de validar a ocupação dos direitos.
  const origens=new Set(ms.filter(m=>m.originalId!=null).map(m=>m.originalId))
  for(const origem of origens)elegivel(ms,origem,cs,as)
  for(const r of base.itens??[]){
    if(r.movimentoId!=null){
      const pai=base.movimentos?.find(m=>m.id===r.movimentoId)
      exigir(pai&&ativo(pai)===ativo(r)&&pai.loteId==r.loteId,'LOTE')
    }
  }
  const porCompra=new Map()
  for(const item of itens){
    const chave=id(item.recebimentoId)
    if(!porCompra.has(chave))porCompra.set(chave,[])
    porCompra.get(chave).push(item)
  }
  const grupos=Array.from(porCompra.values())
  vinculo(grupos.map(g=>g[0]),'movimentoId')
  for(const g of grupos)compraValida(g,ms)
  // Quando fornecidos, os catálogos devem cobrir inclusive referências históricas.
  for(const r of todas.filter(ativo)){
    if(r.classe&&base.categorias){
      const raiz=referencia(base.categorias,r.classe.categoriaId)
      exigir(raiz.paiId==null,'CLASSE')
      if(r.classe.subcategoriaId!=null)
        exigir(referencia(base.categorias,r.classe.subcategoriaId).paiId===raiz.id,'CLASSE')
    }
    for(const [campo,k] of Object.entries({clienteId:'clientes',meioId:'meios',servicoId:'servicos',materialId:'materiais',cartaoId:'cartoes',serieId:'series',unidadeId:'unidades'})){
      if(r[campo]!=null&&base[k])referencia(base[k],r[campo])
    }
  }
  return true
}

/** Proposta otimista em memória. Cada alteração substitui um registro completo. */
export function propor(base,{operacaoId,revisao,alteracoes}){
  id(operacaoId)
  exigir(!base.historico?.some(h=>h.id===operacaoId),'REPETICAO')
  exigir(inteiro(revisao,0)===base.revisao,'CONFLITO')
  exigir(alteracoes.length>0,'VAZIO')
  unicos(alteracoes,x=>id(x.registro.id))
  validarConjunto(base)
  const resultado={...base,revisao:inteiro(revisao+1),historico:[...base.historico??[],{id:operacaoId}]}
  const propostas=alteracoes.map(({loja,registro,rev=null})=>{
    opcao(loja,lojas)
    const lista=resultado[loja]??[]
    const antes=lista.find(x=>x.id===registro.id)
    exigir(antes?rev===inteiro(antes.rev,1):rev===null,'REVISAO')
    if(antes && loja==='movimentos' && antes.estado==='confirmado'){
      // Uma nova revisão não legitima trocar o alvo ou apagar uma devolução.
      for(const campo of ['atendimentoId','contratoId','ocorrenciaId','originalId'])
        exigir((registro[campo]??null)===(antes[campo]??null),'VINCULO')
      if(antes.originalId||antes.contratoId)
        exigir(ativo(antes)===ativo(registro),'DEPENDENCIA')
      exigir(registro.estado==='confirmado'&&registro.tipo===antes.tipo,'ESTADO')
    }
    const novo={...registro,rev:inteiro((rev??0)+1)}
    resultado[loja]=[...lista.filter(r=>r.id!==registro.id),novo]
    return {loja,registro:novo,rev}
  })
  validarConjunto(resultado)
  return {operacaoId,revisao,alteracoes:propostas,resultado}
}

/** Retorna a prévia completa para confirmação, sem excluir em cascata silenciosamente. */
export function lixeira(base,chave,loteId,instante,recuperar=false){
  id(chave)
  id(loteId)
  const hoje=saoPaulo(instante)
  const registros=lojas.flatMap(loja=>(base[loja]??[]).map(registro=>({loja,registro})))
  const alvo=registros.find(x=>x.registro.id===chave)
  exigir(alvo&&ativo(alvo.registro)!==recuperar,'ESTADO')
  const r=alvo.registro
  exigir(alvo.loja!=='contratos'&&!r.originalId&&!(alvo.loja==='movimentos'&&r.contratoId),'DEPENDENCIA')
  if(recuperar)exigir(r.loteId===loteId&&diferenca(hoje,saoPaulo(r.excluidoEm))>=0&&diferenca(hoje,saoPaulo(r.excluidoEm))<=30,'PRAZO')
  else exigir(!registros.some(x=>x.registro.loteId===loteId),'LOTE')
  const m=alvo.loja==='movimentos'?r:(base.movimentos??[]).find(x=>ativo(x)&&(x.atendimentoId===chave||x.ocorrenciaId===chave||x.id===r.movimentoId))
  const itens=registros.filter(({registro:x})=>recuperar?x.loteId===loteId:ativo(x)&&(
    x.id===chave||x.id===m?.id||x.id===m?.atendimentoId||
    (m&&x.movimentoId===m.id)||(r.recebimentoId&&x.recebimentoId===r.recebimentoId)))
  const alteracoes=itens.map(({loja,registro:x})=>({loja,rev:x.rev,registro:{...x,
    loteId:recuperar?null:loteId,excluidoEm:recuperar?null:instante}}))
  const previa={...base}
  for(const {loja,registro} of alteracoes)previa[loja]=previa[loja].map(x=>x.id===registro.id?registro:x)
  validarConjunto(previa)
  return alteracoes
}
