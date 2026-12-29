import {exigir, inteiro} from './validacoes.mjs'

/** Entrada decimal textual. Milhares só com vírgula decimal explícita. */
export function centavos(s, {negativo=false, zero=false}={}) {
  exigir(typeof s === 'string','FORMATO')
  const t=s.trim()
  exigir(/^-?(?:\d{1,10}(?:[.,]\d{1,2})?|[1-9]\d{0,2}(?:\.\d{3})+,\d{1,2})$/.test(t),'FORMATO')
  const [a,b='']=(t.includes(',')?t.split('.').join(''):t).replace('-','').split(/[.,]/)
  exigir(a.length<=10 && (negativo || !t.startsWith('-')),'VALOR')
  const n=inteiro(Number(a+b.padEnd(2,'0')),zero?0:1)
  return n && t.startsWith('-') ? -n : n
}
export function reais(n) {
  const s=String(Math.abs(inteiro(n))).padStart(3,'0')
  return (n<0?'-R$ ':'R$ ')+s.slice(0,-2).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+','+s.slice(-2)
}
export function soma(valores) {
  exigir(Array.isArray(valores),'LISTA')
  let total=0n
  for(const valor of valores)total+=BigInt(inteiro(valor))
  return inteiro(Number(total))
}
export const subtrair = (a,b)=>soma([a,-inteiro(b)])
export const comparar = (a,b)=>Math.sign(inteiro(a)-inteiro(b))
/** Razão positiva, metade para cima. Escala opcional para preços unitários. */
export function arredondar(n,d,escala=1) {
  const den=BigInt(inteiro(d,1))
  return inteiro(Number((BigInt(inteiro(n,0))*BigInt(inteiro(escala,1))+den/2n)/den))
}
