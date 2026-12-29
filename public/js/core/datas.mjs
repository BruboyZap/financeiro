import {exigir, inteiro, opcao} from './validacoes.mjs'

export const bissexto = a=>inteiro(a,1,9999)%4===0 && (a%100!==0 || a%400===0)
export const diasMes = (a,m)=>[31,bissexto(a)?29:28,31,30,31,30,31,31,30,31,30,31][inteiro(m,1,12)-1]
export function ajustar(a,m,d) {
  return String(a).padStart(4,'0')+'-'+String(m).padStart(2,'0')+'-'+String(Math.min(diasMes(a,m),inteiro(d,1,31))).padStart(2,'0')
}
export function data(s) {
  exigir(typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s) && ajustar(...s.split('-').map(Number))===s,'DATA')
  return s
}
// UTC é só uma coordenada de calendário, sem conversões de hora local.
const dia = s=>Date.parse(data(s)+'T00:00:00Z')/86400000
export const diferenca = (fim,inicio)=>dia(fim)-dia(inicio)
export const compararDatas = (a,b)=>Math.sign(diferenca(a,b))
export function somarDias(s,n) {
  const t=inteiro(dia(s)+inteiro(n),-719162,2932896)
  return data(new Date(t*86400000).toISOString().slice(0,10))
}
export function deslocarMes(s,n,d=Number(s.slice(-2))) {
  const [a,m]=data(s).split('-').map(Number)
  const i=inteiro(a*12+m-1+inteiro(n),12,119999)
  return ajustar(Math.floor(i/12),i%12+1,d)
}
export function periodo(tipo,s,fim=s) {
  opcao(tipo,['dia','semana','mes','ano','intervalo'])
  const [a,m]=data(s).split('-').map(Number)
  let inicio=s
  if(tipo==='semana'){
    inicio=somarDias(s,-(((dia(s)+3)%7+7)%7))
    fim=somarDias(inicio,6)
  } else if(tipo==='mes'||tipo==='ano'){
    inicio=ajustar(a,tipo==='ano'?1:m,1)
    fim=ajustar(a,tipo==='ano'?12:m,31)
  } else if(tipo==='dia') fim=s
  exigir(data(fim)>=inicio,'PERIODO')
  return {inicio,fim}
}
export function saoPaulo(instante) {
  exigir(typeof instante==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(instante) && Number.isFinite(Date.parse(instante)),'INSTANTE')
  exigir(Number(instante.slice(11,13))<24,'INSTANTE')
  data(instante.slice(0,10))
  const partes=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(instante))
  const p=Object.fromEntries(partes.map(x=>[x.type,x.value]))
  return data([p.year.padStart(4,'0'),p.month,p.day].join('-'))
}
