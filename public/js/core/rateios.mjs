import {inteiro,exigir} from './validacoes.mjs'

/** Distribui magnitude por pesos inteiros na ordem original. Só retorna números seguros. */
export function ratear(total,pesos) {
  const n=BigInt(inteiro(total,0))
  exigir(Array.isArray(pesos)&&pesos.length>0,'PESOS')
  const w=Array.from(pesos,p=>BigInt(inteiro(p,0)))
  const base=w.reduce((a,b)=>a+b,0n)
  exigir(base>0n,'SEM_BASE')
  const partes=w.map(p=>Number(n*p/base))
  const ordem=w.map((p,i)=>({i,resto:n*p%base}))
    .sort((a,b)=>a.resto===b.resto?a.i-b.i:a.resto>b.resto?-1:1)
  const sobra=total-partes.reduce((a,b)=>a+b,0)
  for(let j=0;j<sobra;j++) partes[ordem[j].i]++
  return partes
}
