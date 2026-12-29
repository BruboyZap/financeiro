import {data,deslocarMes} from './datas.mjs'
import {id,inteiro,opcao,exigir,ativo,texto} from './validacoes.mjs'

function aplicar(compra,cartaoId,ciclo) {
  const efeito=ciclo.regra==='compra'?compra:ciclo[ciclo.regra]
  return {compra,cartaoId,ciclo,efeito}
}
export function cicloCartao(compra,c) {
  data(compra)
  exigir(ativo(c) && c.ativo===true,'CARTAO')
  const diaCorte=inteiro(c.diaCorte,1,31), diaVencimento=inteiro(c.diaVencimento,1,31)
  const regra=opcao(c.regra,['compra','fechamento','vencimento'])
  const fechamento=deslocarMes(compra,compra>deslocarMes(compra,0,diaCorte)?1:0,diaCorte)
  let vencimento=deslocarMes(fechamento,0,diaVencimento)
  if(vencimento<=fechamento) vencimento=deslocarMes(fechamento,1,diaVencimento)
  return aplicar(compra,id(c.id),{nome:texto(c.nome),diaCorte,diaVencimento,regra,fechamento,vencimento,corrigido:false})
}
export function corrigirCiclo(m,{fechamento,vencimento},confirmado) {
  exigir(confirmado===true && ativo(m) && m.ciclo && data(fechamento)>=data(m.compra) && data(vencimento)>fechamento,'CORRECAO')
  return {...m,...aplicar(m.compra,id(m.cartaoId),{...m.ciclo,fechamento,vencimento,corrigido:true})}
}
export const pendente=(m,hoje)=>ativo(m) && m.cartaoId!=null && m.tipo==='despesa' && ['confirmado','legado'].includes(m.estado) && data(m.efeito)>data(hoje)
