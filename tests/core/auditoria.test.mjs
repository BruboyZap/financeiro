import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../../public/js/core/index.mjs'
import {contratoBase as modelo, pagamento, ids, uso, retorno, instante, serie, dia, fevereiro,
  u, filtro, cartao, lote, gasto, linha} from '../fixtures/dados.mjs'

const venda=x.contratar(modelo,pagamento,ids)
const {contrato:p,movimento:m}=venda
const o={...x.gerar(serie,dia,dia)[0],id:u(80)}
const mes=d=>({...x.periodo('mes',d),hoje:'2027-04-01'})

test('A01 previsão antiga não duplica quitação mesmo fora do mês',()=>{
  const antigas=x.previsoes([o],[])
  const paga=x.quitar(o,[],{id:u(81),pagamento:fevereiro})
  assert.equal(x.caixa([...antigas,paga],mes(dia)).projetado,0)
  assert.equal(x.caixa([paga,...antigas],filtro).projetado,-1000)
  assert.throws(()=>x.quitar(o,[paga],{id:u(82),pagamento:fevereiro}),{code:'OCORRENCIA_FECHADA'})
  assert.throws(()=>x.previsoes([o,{...o,id:u(83)}],[]),{code:'DUPLICADO'})
})
test('A02 quitação no cartão não acumula previsão, pendência e débito',()=>{
  const conta={...o,cartaoId:cartao.id}
  const paga=x.quitar(conta,[],{id:u(81),pagamento:'2027-01-11',cartao})
  const lista=[...x.previsoes([conta],[]),paga]
  for(const hoje of ['2027-01-11','2027-02-10']){
    const r=x.caixa(lista,{...filtro,hoje})
    assert.deepEqual([r.previsto,r.projetado,r.saldo,r.creditoPendente],
      hoje==='2027-01-11'?[0,-1000,0,1000]:[0,-1000,-1000,0])
  }
})
test('A03 dois IDs para um mesmo vínculo financeiro',()=>{
  const paga=x.quitar(o,[],{id:u(81),pagamento:fevereiro})
  const avulso=x.entrada({...pagamento,tipo:'avulso',atendimentoId:u(5),valorCent:500})
  for(const original of [m,paga,avulso]){
    assert.throws(()=>x.caixa([original,{...original,id:u(85)}],filtro),{code:'DUPLICADO'})
  }
  assert.throws(()=>x.elegivel([m,{...m,id:u(85)}],m.id,[p]),{code:'DUPLICADO'})
})
test('A04 correção após devolução parcial respeita direitos cancelados',()=>{
  const a=x.utilizar(p,[],uso)
  const parcial=x.cancelarContrato(p,[a],instante,[ids[1]])
  const d=x.reverter([m],{...retorno,valorCent:2000},[parcial],[a])
  const b=x.corrigirUso(parcial,[a],a.id,{servicoId:u(13)})
  const base={contratos:[parcial],movimentos:[m,d],atendimentos:[b]}
  assert.ok(x.validarConjunto(base))
  assert.equal(x.elegivel([m,d],m.id,[parcial],[b]),2000)
  assert.equal(x.caixa([m,d],filtro).saldo,14000)
  assert.equal(x.situacao(parcial,[b],fevereiro).restantes,3)
  assert.throws(()=>x.validarConjunto({...base,atendimentos:[{...a,sessaoId:ids[1]}]}),{code:'SESSAO'})
})
test('A05 duas devoluções em meses distintos e repetição do comando',()=>{
  const c=x.cancelarContrato(p,[],instante)
  const d=x.reverter([m],retorno,[c])
  const e=x.reverter([m,d],{...retorno,id:u(78),pagamento:'2027-03-01',valorCent:6000},[c])
  const ms=[m,d,e]
  assert.deepEqual([dia,fevereiro,e.pagamento].map(t=>x.caixa(ms,mes(t)).saldo),[16000,-5000,-6000])
  assert.equal(x.indicadores(ms,[],mes(dia)).ticket,16000)
  assert.equal(x.elegivel(ms,m.id,[c]),5000)
  const op={revisao:0,operacaoId:u(79),alteracoes:[{loja:'movimentos',registro:d}]}
  const {resultado}=x.propor({contratos:[c],movimentos:[m],revisao:0},op)
  assert.throws(()=>x.propor(resultado,{...op,revisao:1,alteracoes:[{loja:'movimentos',registro:{...d,id:u(72)}}]}),{code:'REPETICAO'})
  assert.throws(()=>x.propor(resultado,{revisao:1,operacaoId:u(68),alteracoes:[{loja:'movimentos',rev:1,registro:{...d,excluidoEm:instante}}]}),{code:'DEPENDENCIA'})
})
test('A06 referências, pesos diferentes, centavo residual e cortesia',()=>{
  const cotas=[{...modelo.cotas[0],quantidade:2,precoCent:3000},
    {...modelo.cotas[0],servicoId:u(70),quantidade:1,precoCent:4000},modelo.cotas[1]]
  const novo=x.contratar({...modelo,totalCent:10001,cotas},pagamento,ids.slice(0,4))
  assert.deepEqual(novo.contrato.cotas.flatMap(c=>c.sessoes.map(s=>s.valorCent)),[3000,3000,4001,0])
  assert.throws(()=>x.renovar(p,{...modelo,id:u(77)},pagamento,ids),{code:'DUPLICADO'})
  assert.throws(()=>x.validarConjunto({contratos:[p],movimentos:[m],servicos:[{id:u(12)}]}),{code:'REFERENCIA'})
})
test('A07 restaurar compra exige os pais disponíveis e inclui todas as linhas',()=>{
  const c=x.adquirir(lote,gasto)
  const base={movimentos:[{...c.movimento,rev:1}],itens:c.itens.map(r=>({...r,rev:1})),revisao:0}
  const alteracoes=x.lixeira(base,c.itens[0].id,u(71),instante)
  const {resultado:b}=x.propor(base,{alteracoes,revisao:0,operacaoId:u(72)})
  assert.equal(x.caixa(b.movimentos,filtro).saldo,0)
  assert.throws(()=>x.lixeira({...b,materiais:[]},gasto.id,u(71),instante,true),{code:'REFERENCIA'})
  const voltar=x.lixeira(b,gasto.id,u(71),instante,true)
  const {resultado:r}=x.propor(b,{alteracoes:voltar,revisao:1,operacaoId:u(73)})
  assert.equal(x.caixa(r.movimentos,filtro).saldo,-10000)
  assert.equal(r.itens.filter(x.ativo).length,3)
})
test('A08 frete manual não aceita lacunas, negativos ou centavos fracionários',()=>{
  const brindes=[0,0].map((n,i)=>({...linha(n,i),gratuito:true}))
  for(const manual of [[10,,],[-1,11],[0.5,9.5],[10]]){
    assert.throws(()=>x.adquirir({...lote,linhas:brindes,totalCent:10,acrescimoCent:10,manual},gasto),{code:'RATEIO_MANUAL'})
  }
})
test('A09 valores seguros, serialização e estouro agregado',()=>{
  const max=Number.MAX_SAFE_INTEGER
  assert.equal(x.reais(max),'R$ 90.071.992.547.409,91')
  assert.equal(x.arredondar(max,max,max),max)
  assert.equal(x.soma([max,max,-max]),max)
  assert.throws(()=>x.soma([max-2,1,2]),{code:'INTEIRO'})
  assert.throws(()=>x.soma([1,,3]),{code:'INTEIRO'})
  assert.deepEqual(JSON.parse(JSON.stringify(x.ratear(max,[max,0,max]))),[4503599627370496,0,4503599627370495])
})
test('A10 preservar entradas e datas sem fuso implícito',()=>{
  const antes=JSON.stringify([lote,gasto,modelo,pagamento,ids,p,o])
  x.adquirir(lote,gasto)
  x.contratar(modelo,pagamento,ids)
  x.cancelarContrato(p,[],instante)
  x.editarOcorrencia(o,[],{previstoCent:4})
  assert.equal(JSON.stringify([lote,gasto,modelo,pagamento,ids,p,o]),antes)
  assert.throws(()=>x.cancelarOcorrencia(o,[],u(81),'2027-02-02T10:00:00'),{code:'INSTANTE'})
  assert.throws(()=>x.saoPaulo('2027-01-01T24:00:00Z'),{code:'INSTANTE'})
})
test('A11 limites de quantidade',()=>{
  assert.equal(x.quantidade('0.000001'),1)
  assert.throws(()=>x.quantidade('0.0000001'),{code:'QUANTIDADE'})
})
test('A12 limite de sessões também na revalidação do contrato',()=>{
  const componentes=[{...modelo.cotas[0],quantidade:10000}]
  assert.equal(x.validarModelo({ativo:true,componentes}),10000)
  const cotas=[{...p.cotas[0],quantidade:10001}]
  assert.throws(()=>x.contratar({...modelo,cotas},pagamento,ids),{code:'INTEIRO'})
  assert.throws(()=>x.validarConjunto({contratos:[{...p,cotas}],movimentos:[m]}),{code:'INTEIRO'})
})
test('A13 limite exato de ocorrências',()=>{
  const s={...serie,frequencia:'semanal'}
  assert.equal(x.gerar(s,dia,x.somarDias(dia,9999*7)).length,10000)
  assert.throws(()=>x.gerar(s,dia,x.somarDias(dia,10000*7)),{code:'LOTE'})
})
test('A14 período vazio não inventa médias ou saldos',()=>{
  const r=x.indicadores([],[],filtro)
  assert.deepEqual([r.ticket,r.media,r.recebimentos,r.atendimentos,r.saldo,r.projetado],[0,0,0,0,0,0])
})
test('A15 rejeitar categoria errada, ausência de origem e tipos inválidos',()=>{
  const m=x.despesa({...gasto,classe:{...gasto.classe,subcategoriaId:u(65)}})
  const raiz={id:gasto.classe.categoriaId}
  const filha={id:u(65),paiId:raiz.id}
  assert.ok(x.validarConjunto({movimentos:[m],categorias:[raiz,filha]}))
  assert.throws(()=>x.validarConjunto({movimentos:[m],categorias:[raiz,{...filha,paiId:u(69)}]}),{code:'CLASSE'})
  assert.throws(()=>x.validarMovimento({...m,tipo:'devolucao'}),{code:'ID'})
  assert.throws(()=>x.soma({}),{code:'LISTA'})
  assert.throws(()=>x.unicos([,]),{code:'LISTA'})
  assert.throws(()=>x.adquirir({...lote,linhas:[{...linha(10000),gratuito:'false'}]},gasto),{code:'GRATUITO'})
})
