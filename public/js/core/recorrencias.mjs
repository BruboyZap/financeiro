import {data,diferenca,deslocarMes,somarDias,periodo,saoPaulo} from './datas.mjs'
import {ativo,exigir,id,opcao,inteiro,classe,texto,unicos} from './validacoes.mjs'
import {despesa} from './caixa.mjs'

export function validarSerie(s){
  id(s.id)
  texto(s.nome)
  id(s.meioId)
  if(s.cartaoId!=null)id(s.cartaoId)
  classe(s.classe)
  inteiro(s.previstoCent,1)
  opcao(s.frequencia,['semanal','mensal','anual'])
  exigir(typeof s.ativa==='boolean' && data(s.inicio)<=data(s.fim??'9999-12-31'),'SERIE')
  return s
}
export const chaveOcorrencia=o=>id(o.serieId)+'/'+texto(o.competencia)
const mes=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7))-1

// Cada passo parte da âncora, inclusive após fevereiro.
function* agenda(s,inicio,fim) {
  validarSerie(s)
  periodo('intervalo',inicio,fim)
  if(!s.ativa||!ativo(s))return
  const passo={semanal:0,mensal:1,anual:12}[s.frequencia]
  const distancia=passo?(mes(inicio)-mes(s.inicio))/passo:diferenca(inicio,s.inicio)/7
  for(let i=Math.max(0,Math.floor(distancia));;i++){
    if(passo?mes(s.inicio)+i*passo>mes(fim):i*7>diferenca(fim,s.inicio))return
    const d=passo?deslocarMes(s.inicio,i*passo):somarDias(s.inicio,i*7)
    if(d>fim || (s.fim && d>s.fim))return
    if(d>=inicio)yield d
  }
}
export const proxima=(s,aPartir)=>agenda(s,aPartir,'9999-12-31').next().value??null
/** Chave natural série + competência. O chamador atribui o UUID na inclusão. */
export function gerar(s,inicio,fim,existentes=[]){
  unicos(existentes,chaveOcorrencia)
  const chaves=new Set(existentes.map(chaveOcorrencia)), novas=[]
  for(const d of agenda(s,inicio,fim)){
    const competencia={semanal:'S-'+d,mensal:'M-'+d.slice(0,7),anual:'A-'+d.slice(0,4)}[s.frequencia]
    const o={serieId:s.id,competencia,vencimento:d,nome:s.nome,classe:classe(s.classe),
      previstoCent:s.previstoCent,meioId:s.meioId,cartaoId:s.cartaoId??null}
    if(!chaves.has(chaveOcorrencia(o)))novas.push(o)
    exigir(novas.length<=10000,'LOTE')
  }
  return novas
}
export function aberta(o,movimentos){
  return ativo(o)&&!movimentos.some(m=>ativo(m)&&m.ocorrenciaId===o.id&&m.estado==='confirmado')
}
function verificar(o,ms){
  id(o.id)
  exigir(aberta(o,ms),'OCORRENCIA_FECHADA')
}
export function editarOcorrencia(o,ms,{vencimento=o.vencimento,previstoCent=o.previstoCent}){
  verificar(o,ms)
  return {...o,vencimento:data(vencimento),previstoCent:inteiro(previstoCent,1)}
}
export function cancelarOcorrencia(o,ms,loteId,instante){
  verificar(o,ms)
  saoPaulo(instante)
  return {...o,excluidoEm:instante,loteId:id(loteId)}
}
export function quitar(o,ms,{id:chave,pagamento,valorCent=o.previstoCent,cartao}){
  verificar(o,ms)
  exigir((cartao?.id??null)===(o.cartaoId??null),'CARTAO')
  const m=despesa({id:chave,compra:pagamento,valorCent,cartao,meioId:o.meioId,classe:o.classe,descricao:o.nome,ocorrenciaId:o.id})
  unicos([...ms,m])
  return m
}
// Projeção temporária. Nunca persistir como segunda despesa.
export function previsoes(ocorrencias,ms){
  unicos(ocorrencias,chaveOcorrencia)
  return ocorrencias.filter(o=>aberta(o,ms)).map(o=>({id:id(o.id),tipo:'despesa',estado:'previsto',
    classe:o.classe,meioId:o.meioId,cartaoId:o.cartaoId,vencimento:o.vencimento,valorCent:-inteiro(o.previstoCent,1)}))
}
