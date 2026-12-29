import {data,periodo} from './datas.mjs'
import {soma} from './dinheiro.mjs'
import {ativo,id,classe,inteiro,opcao,exigir,texto,unicos} from './validacoes.mjs'
import {cicloCartao,pendente} from './cartoes.mjs'

export function preco(servico,meioId,manual) {
  exigir(ativo(servico)&&servico.ativo===true,'SERVICO')
  id(meioId)
  return inteiro(manual??servico.tarifas?.find(t=>t.meioId===meioId)?.precoCent??servico.baseCent,1)
}
/** Recebe magnitude positiva. Previsões sem pagamento conservam data prevista. */
export function entrada({id:chave,tipo,valorCent,meioId,pagamento=null,recebimentoPrevisto=null,contratoId=null,atendimentoId=null}) {
  opcao(tipo,['avulso','pacote','outra'])
  exigir((tipo==='avulso')===(atendimentoId!=null) && (tipo==='pacote')===(contratoId!=null),'VINCULO')
  if(contratoId!=null) id(contratoId)
  if(atendimentoId!=null) id(atendimentoId)
  if(recebimentoPrevisto!=null) data(recebimentoPrevisto)
  if(pagamento!=null) data(pagamento)
  return {id:id(chave),tipo,valorCent:inteiro(valorCent,1),meioId:id(meioId),contratoId,atendimentoId,
    pagamento,recebimentoPrevisto,efeito:pagamento,estado:pagamento===null?'previsto':'confirmado'}
}
export function confirmarRecebimento(m,dia) {
  exigir(ativo(m)&&m.estado==='previsto' && m.pagamento==null,'CONFIRMADO')
  return {...m,...entrada({...m,pagamento:data(dia)})}
}
export function avulso(a,m) {
  const atendimento={id:id(a.id),servicoId:id(a.servicoId),clienteId:a.clienteId==null?null:id(a.clienteId),
    dataPrevista:data(a.dataPrevista),dataAtendimento:null,situacao:'previsto',atribuidoCent:inteiro(m.valorCent,1)}
  return {atendimento,movimento:entrada({...m,recebimentoPrevisto:m.recebimentoPrevisto??a.dataPrevista,tipo:'avulso',atendimentoId:a.id})}
}
export function realizar(a,dia,hoje) {
  exigir(ativo(a)&&a.situacao==='previsto'&&data(dia)<=data(hoje),'REALIZACAO')
  return {...a,situacao:'realizado',dataAtendimento:dia}
}
export function cancelarPrevisao(a,m) {
  exigir(ativo(a)&&ativo(m)&&a.situacao==='previsto'&&m.atendimentoId===a.id,'VINCULO')
  return {atendimento:{...a,situacao:'cancelado'},movimento:{...m,estado:m.estado==='previsto'?'cancelado':m.estado}}
}
export function despesa({id:chave,valorCent,meioId,compra,cartao,classe:c,descricao,ocorrenciaId=null}) {
  const datas=cartao?cicloCartao(compra,cartao):{compra:data(compra),efeito:compra,pagamento:compra}
  return {id:id(chave),tipo:'despesa',estado:'confirmado',valorCent:-inteiro(valorCent,1),meioId:id(meioId),
    classe:classe(c),descricao:texto(descricao),ocorrenciaId:ocorrenciaId==null?null:id(ocorrenciaId),...datas}
}
export function validarMovimento(m) {
  id(m.id)
  id(m.meioId)
  opcao(m.tipo,['avulso','pacote','outra','despesa','estorno','devolucao'])
  opcao(m.estado,['previsto','confirmado','legado','cancelado'])
  exigir(m.cartaoId==null||m.tipo==='despesa','CARTAO')
  if(m.tipo==='estorno'||m.tipo==='devolucao'){
    id(m.originalId)
    exigir(m.estado==='confirmado','REVERSAO')
  }
  const n=inteiro(m.valorCent)
  exigir(m.tipo==='estorno'?n!==0:['despesa','devolucao'].includes(m.tipo)?n<0:n>0,'SINAL')
  if(['previsto','cancelado'].includes(m.estado)){
    exigir(m.efeito==null && m.pagamento==null,'PREVISAO')
  } else {
    data(m.efeito)
    if(m.estado==='confirmado' && m.tipo!=='despesa') exigir(data(m.pagamento)===m.efeito,'PAGAMENTO')
  }
  return m
}
export const total=lista=>soma(lista.map(r=>r.valorCent))
export function caixa(lista,{hoje,inicio,fim,...filtros}) {
  data(hoje)
  periodo('intervalo',inicio,fim)
  unicos(lista)
  // Conferir o conjunto antes dos filtros. Uma quitação em outro mês
  // também substitui a previsão antiga que ainda esteja na consulta.
  const ativos=lista.filter(ativo)
  for(const campo of ['contratoId','atendimentoId','ocorrenciaId']){
    unicos(ativos.filter(m=>m.estado!=='cancelado' && m[campo]!=null),m=>id(m[campo]))
  }
  const quitadas=new Set(ativos.filter(m=>m.tipo==='despesa'&&m.estado==='confirmado'&&m.ocorrenciaId)
    .map(m=>m.ocorrenciaId))
  const realizados=[], previstos=[], pendentes=[]
  for(const m of ativos){
    if(m.estado==='previsto' && m.tipo==='despesa' && quitadas.has(m.id))continue
    validarMovimento(m)
    if(m.estado==='cancelado') continue
    const campos={...m,categoriaId:m.classe?.categoriaId,subcategoriaId:m.classe?.subcategoriaId}
    if(!Object.entries(filtros).every(([k,v])=>campos[k]===v)) continue
    const d=m.efeito??m.recebimentoPrevisto??m.vencimento
    if(d==null || data(d)<inicio || d>fim) continue
    if(m.estado==='confirmado'&&m.efeito>hoje&&!m.cartaoId) exigir(false,'EFEITO_FUTURO')
    if(m.estado==='previsto') previstos.push(m)
    else if(pendente(m,hoje)) pendentes.push(m)
    else realizados.push(m)
  }
  const porTipo=(...tipos)=>total(realizados.filter(m=>tipos.includes(m.tipo)))
  const bruto=porTipo('avulso','pacote','outra'), despesas=Math.abs(porTipo('despesa'))
  const devolucoes=Math.abs(porTipo('devolucao'))
  const estornos=porTipo('estorno')
  const liquido=soma([bruto,-devolucoes,total(realizados.filter(m=>m.tipo==='estorno'&&m.valorCent<0))])
  const saldo=total(realizados), previsto=total(previstos), creditoPendente=Math.abs(total(pendentes))
  return {realizados,previstos,pendentes,bruto,despesas,devolucoes,estornos,liquido,saldo,previsto,creditoPendente,
    projetado:soma([saldo,previsto,-creditoPendente])}
}
