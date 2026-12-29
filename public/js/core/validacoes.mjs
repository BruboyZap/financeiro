export function exigir(ok, code = 'INVALIDO') {
  if (!ok) throw Object.assign(new Error(code), {code})
}
export function inteiro(n, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER) {
  exigir(Number.isSafeInteger(n) && n >= min && n <= max, 'INTEIRO')
  return n
}
export function texto(s, max = 120) {
  exigir(typeof s === 'string' && s.trim() && [...s.trim()].length <= max,'TEXTO')
  return s.trim()
}
export function id(s) {
  exigir(typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(s),'ID')
  return s
}
export function opcao(valor, permitidos) {
  exigir(permitidos.includes(valor),'OPCAO')
  return valor
}
export const ativo = r => r.excluidoEm == null
export function referencia(lista, chave) {
  id(chave)
  const achados = lista.filter(r => r.id === chave && ativo(r))
  exigir(achados.length === 1,'REFERENCIA')
  return achados[0]
}
export function unicos(lista, chave = r => id(r.id)) {
  exigir(Array.isArray(lista) && Array.from(lista).every(x=>x!=null),'LISTA')
  exigir(new Set(lista.map(chave)).size === lista.length,'DUPLICADO')
}
export function quantidade(q) {
  exigir(typeof q === 'string' && /^(0|[1-9]\d*)(\.\d{0,5}[1-9])?$/.test(q) && q !== '0','QUANTIDADE')
  const [a,b=''] = q.split('.')
  return inteiro(Number(a+b.padEnd(6,'0')),1)
}
export function classe(c) {
  id(c?.categoriaId)
  if (c.subcategoriaId != null) exigir(id(c.subcategoriaId)!==c.categoriaId,'CLASSE')
  return {...c}
}
