import {caixa,total} from './caixa.mjs'
import {ativo,inteiro,unicos} from './validacoes.mjs'
import {data} from './datas.mjs'
import {arredondar,soma,subtrair} from './dinheiro.mjs'

function agrupar(rows,key,valor=r=>r.valorCent){
  const grupos=Object.create(null)
  for(const r of rows){
    const k=key(r)
    if(k==null)continue
    if(!grupos[k])grupos[k]=[]
    grupos[k].push(r)
  }
  return Object.fromEntries(Object.entries(grupos).map(([k,rs])=>[k,{quantidade:rs.length,total:soma(rs.map(valor))}]))
}
export function indicadores(movimentos,atendimentos,filtro){
  const c=caixa(movimentos,filtro)
  unicos(atendimentos)
  const visitas=atendimentos.filter(a=>ativo(a)&&['realizado','legado'].includes(a.situacao)
    &&data(a.dataAtendimento)>=filtro.inicio&&a.dataAtendimento<=filtro.fim&&a.dataAtendimento<=filtro.hoje)
  const comerciais=c.realizados.filter(m=>['avulso','pacote'].includes(m.tipo))
  const valor=a=>inteiro(a.atribuidoCent,0)
  const atribuido=soma(visitas.map(valor))
  return {...c,atendimentos:visitas.length,atribuido,recebimentos:comerciais.length,
    ticket:comerciais.length?arredondar(total(comerciais),comerciais.length):0,
    media:visitas.length?arredondar(atribuido,visitas.length):0,
    servicos:agrupar(visitas,a=>a.servicoId,valor),categorias:agrupar(c.realizados,m=>m.classe?.categoriaId),
    meios:agrupar(c.realizados,m=>m.meioId),cartoes:agrupar(c.realizados,m=>m.cartaoId)}
}
export function compararPeriodos(atual,anterior){
  return Object.fromEntries(['bruto','liquido','despesas','saldo','ticket','media','atendimentos'].map(k=>[k,subtrair(atual[k],anterior[k])]))
}
