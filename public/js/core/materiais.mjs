import {id,ativo,exigir,inteiro,opcao,quantidade,unicos,texto} from './validacoes.mjs'
import {soma,arredondar} from './dinheiro.mjs'
import {ratear} from './rateios.mjs'
import {data,diferenca,somarDias} from './datas.mjs'
import {despesa} from './caixa.mjs'

export function validarMaterial(m){
  exigir(ativo(m)&&m.ativo===true,'MATERIAL')
  id(m.id)
  texto(m.nome)
  id(m.unidadeId)
  if(m.duracaoDias!=null)inteiro(m.duracaoDias,1)
  return m
}
function custosExtras(n,liquidos,brutos,manual){
  if(!n)return brutos.map(()=>0)
  if(liquidos.some(Boolean))return ratear(n,liquidos)
  if(brutos.some(Boolean))return ratear(n,brutos)
  exigir(Array.isArray(manual)&&manual.length===brutos.length&&Array.from(manual).every(x=>Number.isSafeInteger(x)&&x>=0)&&soma(manual)===n,'RATEIO_MANUAL')
  return manual
}
export function totalCompra(brutos,descontoCent,acrescimoCent){
  const subtotal=soma(brutos)
  inteiro(descontoCent,0,subtotal)
  return soma([subtotal,-descontoCent,inteiro(acrescimoCent,0)])
}

/** Linhas na ordem original. Frete manual em centavos só quando não houver pesos. */
export function adquirir({recebimentoId,compra,linhas,descontoCent=0,acrescimoCent=0,manual,totalCent},dadosDespesa){
  id(recebimentoId)
  data(compra)
  exigir(linhas?.length>0,'ITENS')
  unicos(linhas)
  exigir(linhas.every(l=>l.gratuito===undefined||typeof l.gratuito==='boolean'),'GRATUITO')
  const brutos=linhas.map(l=>inteiro(l.brutoCent,l.gratuito===true?0:1))
  const total=totalCompra(brutos,descontoCent,acrescimoCent)
  const descontos=descontoCent?ratear(descontoCent,brutos):brutos.map(()=>0)
  const liquidos=brutos.map((b,i)=>b-descontos[i])
  const extras=custosExtras(inteiro(acrescimoCent,0),liquidos,brutos,manual)
  exigir(totalCent===total,'TOTAL')
  const movimento=total?{...despesa({...dadosDespesa,compra,valorCent:total}),ajusteCent:acrescimoCent-descontoCent}:null
  const itens=linhas.map((l,i)=>{
    quantidade(l.quantidade)
    const tipo=opcao(l.tipo,['inicial','termino','antecipada'])
    if(l.inicioUso!=null)exigir(data(l.inicioUso)>=compra,'INICIO')
    if(l.fimUso!=null)exigir(data(l.fimUso)>data(l.inicioUso),'FIM')
    exigir(l.gratuito!==true||liquidos[i]===0,'GRATUITO')
    return {id:l.id,materialId:id(l.materialId),unidadeId:id(l.unidadeId),quantidade:l.quantidade,tipo,
      inicioUso:l.inicioUso??null,fimUso:l.fimUso??null,ordem:i+1,recebimentoId,compra,movimentoId:movimento?.id??null,
      gratuito:liquidos[i]===0,brutoCent:l.brutoCent,descontoCent:descontos[i],acrescimoCent:extras[i],ajusteCent:extras[i]-descontos[i]}
  })
  exigir(soma(itens.map(custo))===total,'TOTAL')
  return {movimento,itens}
}
export function custo(l){
  const desconto=inteiro(l.descontoCent,0,inteiro(l.brutoCent,0))
  exigir(l.gratuito===(l.brutoCent===desconto)&&l.ajusteCent===inteiro(l.acrescimoCent,0)-desconto,'AJUSTE')
  return soma([l.brutoCent,l.ajusteCent])
}
export function historico(itens,materialId,unidadeId){
  id(materialId)
  id(unidadeId)
  return itens.filter(l=>ativo(l)&&l.materialId===materialId&&l.unidadeId===unidadeId)
    .map(l=>({...l,totalCent:custo(l),unitarioCent:arredondar(custo(l),quantidade(l.quantidade),1000000)}))
    .sort((a,b)=>diferenca(a.compra,b.compra)||a.ordem-b.ordem)
}
export function estimar(itens,material,q){
  quantidade(q)
  const ciclos=historico(itens,material.id,material.unidadeId)
    .filter(l=>l.tipo!=='antecipada').map(l=>({...l,inicio:l.inicioUso??l.compra}))
    .sort((a,b)=>diferenca(a.inicio,b.inicio))
  const intervalos=[]
  const ambiguos=new Set()
  for(let i=1;i<ciclos.length;i++){
    const anterior=ciclos[i-1]
    if(anterior.inicio===ciclos[i].inicio || anterior.fimUso>ciclos[i].inicio){
      ambiguos.add(i-1)
      ambiguos.add(i)
    }
  }
  for(const [i,l] of ciclos.entries()){
    const prox=ciclos[i+1]
    if(ambiguos.has(i)||l.quantidade!==q || l.inicio<l.compra || (l.fimUso&&!l.inicioUso))continue
    const fim=l.fimUso??(prox?.quantidade===q?prox.inicio:null)
    if(fim && diferenca(fim,l.inicio)>0)intervalos.push(diferenca(fim,l.inicio))
  }
  const media=intervalos.length>=2?soma(intervalos)/intervalos.length:null
  const ultimo=ciclos[ciclos.length-1]
  return {intervalos,media,manual:material.duracaoDias??null,
    previsao:media&&!ambiguos.has(ciclos.length-1)&&ultimo.quantidade===q?somarDias(ultimo.inicio,Math.ceil(media)):null}
}
