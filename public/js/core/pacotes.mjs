import {ativo,exigir,id,inteiro,texto,unicos,referencia} from './validacoes.mjs'
import {data,diferenca,saoPaulo} from './datas.mjs'
import {entrada} from './caixa.mjs'
import {ratear} from './rateios.mjs'
import {soma} from './dinheiro.mjs'

export function validarModelo(modelo){
  exigir(modelo.ativo===true && ativo(modelo) && modelo.componentes?.length>0,'MODELO')
  unicos(modelo.componentes,c=>id(c.servicoId))
  const n=soma(modelo.componentes.map(c=>inteiro(c.quantidade,1)))
  return inteiro(n,1,10000)
}

/** IDs das sessões fornecidos em ordem contratual. Sem geração implícita. */
export function contratar(p,pagamento,sessaoIds){
  const n=validarModelo({ativo:true,componentes:p.cotas})
  exigir(sessaoIds.length===n && data(p.contratacao)<=data(p.validade??'9999-12-31'),'CONTRATO')
  unicos([p.id,pagamento.id,...sessaoIds],id)
  const pesos=p.cotas.flatMap(c=>{
    exigir(c.cortesia==null || typeof c.cortesia==='boolean','CORTESIA')
    inteiro(c.precoCent,c.cortesia?0:1)
    return Array(c.quantidade).fill(c.cortesia?0:c.precoCent)
  })
  const parcelas=ratear(inteiro(p.totalCent,1),pesos)
  let i=0
  const cotas=p.cotas.map(c=>({
    servicoId:c.servicoId,nome:texto(c.nome),precoCent:c.precoCent,cortesia:c.cortesia??false,quantidade:c.quantidade,
    sessoes:Array.from({length:c.quantidade},()=>({id:sessaoIds[i],valorCent:parcelas[i++],canceladaEm:null}))
  }))
  const contrato={id:id(p.id),clienteId:id(p.clienteId),contratacao:p.contratacao,validade:p.validade??null,
    totalCent:p.totalCent,cotas,canceladoEm:null,anteriorId:null}
  const movimento=entrada({...pagamento,pagamento:data(pagamento.pagamento),tipo:'pacote',contratoId:p.id,valorCent:p.totalCent})
  return {contrato,movimento}
}
export function renovar(anterior,p,pagamento,ids){
  exigir(ativo(anterior)&&p.id!==anterior.id && p.clienteId===anterior.clienteId && p.contratacao>=anterior.contratacao,'RENOVACAO')
  unicos([...anterior.cotas.flatMap(c=>c.sessoes.map(s=>s.id)),...ids],id)
  const novo=contratar(p,pagamento,ids)
  return {...novo,contrato:{...novo.contrato,anteriorId:anterior.id}}
}
export const usos=(p,visitas)=>visitas.filter(a=>ativo(a)&&a.contratoId===p.id && a.situacao==='realizado')
export function livres(cota,usadas){
  const ids=new Set(usadas.map(a=>a.sessaoId))
  return cota.sessoes.filter(s=>!s.canceladaEm&&!ids.has(s.id))
}
export function situacao(p,visitas,hoje,limite=1,dias=7){
  data(hoje)
  inteiro(limite,0)
  inteiro(dias,0)
  const usadas=usos(p,visitas)
  const cotas=p.cotas.map(c=>{
    const restantes=livres(c,usadas).length
    const utilizadas=usadas.filter(a=>a.servicoId===c.servicoId).length
    return {servicoId:c.servicoId,contratadas:c.quantidade,utilizadas,restantes,
      limite:restantes>0&&restantes<=limite,esgotada:restantes===0}
  })
  const restantes=soma(cotas.map(c=>c.restantes))
  const prazo=p.validade?diferenca(p.validade,hoje):Infinity
  return {cotas,restantes,concluido:restantes===0&&!p.canceladoEm,cancelado:!!p.canceladoEm,
    vencido:prazo<0,avisarValidade:restantes>0&&prazo>=0&&prazo<=dias}
}
export function utilizar(p,visitas,a){
  exigir(ativo(p)&&!p.canceladoEm&&p.clienteId===a.clienteId,'TITULAR')
  const d=data(a.dataAtendimento)
  exigir(d>=p.contratacao&&(!p.validade||d<=p.validade),'VALIDADE')
  const c=referencia(p.cotas.map(x=>({...x,id:x.servicoId})),a.servicoId)
  const s=livres(c,usos(p,visitas))[0]
  exigir(s,'SEM_SESSAO')
  exigir(!visitas.some(v=>v.id===a.id),'DUPLICADO')
  return {id:id(a.id),contratoId:p.id,clienteId:p.clienteId,servicoId:c.servicoId,nomeServico:c.nome,
    dataAtendimento:d,situacao:'realizado',sessaoId:s.id,atribuidoCent:s.valorCent}
}
export function corrigirUso(p,visitas,chave,alteracoes){
  const antes=referencia(usos(p,visitas),chave)
  const depois=utilizar(p,visitas.filter(a=>a.id!==chave),{...antes,...alteracoes,id:chave})
  if(antes.servicoId===depois.servicoId)return {...antes,dataAtendimento:depois.dataAtendimento}
  return {...antes,...depois}
}
export function prorrogar(p,validade){
  exigir(ativo(p)&&!p.canceladoEm&&p.validade && data(validade)>p.validade,'VALIDADE')
  return {...p,validade}
}
export function cancelarContrato(p,visitas,instante,selecionadas=null){
  exigir(ativo(p)&&!p.canceladoEm&&saoPaulo(instante)>=p.contratacao,'CANCELAMENTO')
  const usadas=usos(p,visitas)
  const ids=p.cotas.flatMap(c=>livres(c,usadas).map(s=>s.id))
  const alvo=selecionadas??ids
  unicos(alvo,id)
  exigir(alvo.length>0&&alvo.every(x=>ids.includes(x)),'DIREITO')
  const cotas=p.cotas.map(c=>({...c,sessoes:c.sessoes.map(s=>alvo.includes(s.id)?{...s,canceladaEm:instante}:s)}))
  return {...p,cotas,canceladoEm:alvo.length===ids.length?instante:null}
}
