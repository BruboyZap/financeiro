import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../../public/js/core/index.mjs'
import {contratoBase,pagamento,ids,uso,instante,lote,gasto,u,serie,dia,retorno} from '../fixtures/dados.mjs'
const {contrato,movimento}=x.contratar(contratoBase,pagamento,ids)
const sessao=x.utilizar(contrato,[],{...uso,servicoId:u(13)})
const base={revisao:0,contratos:[contrato],movimentos:[movimento]}
const op={operacaoId:u(75),revisao:0,alteracoes:[{loja:'atendimentos',registro:sessao}]}
const apos=x.propor(base,op).resultado
test('revisão e repetição',()=>{
 assert.throws(()=>x.propor(apos,op),{code:'REPETICAO'})
 assert.throws(()=>x.propor(apos,{...op,operacaoId:u(81)}),{code:'CONFLITO'})
 assert.throws(()=>x.propor(apos,{...op,operacaoId:u(81),revisao:1}),{code:'REVISAO'})
 assert.equal(base.atendimentos,undefined)
})
test('liberar e bloquear recuperação com sessão ocupada',()=>{
 const alteracoes=x.lixeira(apos,sessao.id,u(76),instante)
 const b=x.propor(apos,{operacaoId:u(77),revisao:1,alteracoes}).resultado
 const nova=x.utilizar(contrato,b.atendimentos,{...uso,servicoId:u(13),id:u(78)})
 assert.throws(()=>x.lixeira({...b,atendimentos:[...b.atendimentos,nova]},sessao.id,u(76),instante,true),{code:'DUPLICADO'})
 assert.throws(()=>x.lixeira(b,sessao.id,u(76),'2027-04-01T10:00:00Z',true),{code:'PRAZO'})
})
test('órfãos, pagamentos e identificadores',()=>{
 assert.equal(x.validarConjunto(apos),true)
 for(const [indice,patch] of [{contratos:[]},{clientes:[]},{movimentos:[]},{movimentos:[movimento,movimento]},
 {movimentos:[movimento,{...movimento,id:u(74)}]},{atendimentos:[{...sessao,atribuidoCent:100}]}].entries())
   assert.throws(()=>x.validarConjunto({...apos,...patch}),{code:['REFERENCIA','REFERENCIA','PAGAMENTO','DUPLICADO','DUPLICADO','SESSAO'][indice]})
 assert.throws(()=>x.lixeira(apos,movimento.id,u(76),instante),{code:'DEPENDENCIA'})
})
test('integridade da devolução',()=>{
 const p=x.cancelarContrato(contrato,[],instante)
 const d=x.reverter([movimento],retorno,[p])
 const b={movimentos:[movimento,d],contratos:[p]}
 assert.ok(x.validarConjunto(b))
 assert.throws(()=>x.validarConjunto({...b,movimentos:[movimento,{...d,valorCent:-20000}]}),{code:'INTEIRO'})
})
test('compra divergente, exclusão em conjunto e recebimento gratuito',()=>{
 const c=x.adquirir(lote,gasto)
 const b={movimentos:[c.movimento],itens:c.itens}
 assert.ok(x.validarConjunto(b))
 assert.equal(x.lixeira(b,gasto.id,u(80),instante).length,4)
 assert.throws(()=>x.validarConjunto({...b,itens:c.itens.slice(1)}),{code:'TOTAL'})
 assert.ok(x.validarConjunto({itens:x.adquirir({...lote,totalCent:0,descontoCent:10000}).itens}))
})
test('competência e quitação duplicadas',()=>{
 const o={...x.gerar(serie,dia,dia)[0],id:u(41)}
 const m=x.quitar(o,[],{id:u(42),pagamento:dia})
 assert.ok(x.validarConjunto({ocorrencias:[o],movimentos:[m]}))
 assert.throws(()=>x.validarConjunto({ocorrencias:[o,{...o,id:u(43)}]}),{code:'DUPLICADO'})
 assert.throws(()=>x.validarConjunto({ocorrencias:[o],movimentos:[m,{...m,id:u(43)}]}),{code:'DUPLICADO'})
})
test('renovação não admite ciclos',()=>{
 const b={...base,contratos:[{...contrato,anteriorId:contrato.id}]}
 assert.throws(()=>x.validarConjunto(b),{code:'RENOVACAO'})
})
test('rateio adulterado mesmo preservando total',()=>{
 const c=x.adquirir({...lote,descontoCent:1000,totalCent:9000},gasto)
 const itens=c.itens.map((l,i)=>{
  const delta=[1,-1,0][i]
  return {...l,ajusteCent:l.ajusteCent-delta,descontoCent:l.descontoCent+delta}
 })
 assert.throws(()=>x.validarConjunto({movimentos:[c.movimento],itens}),{code:'RATEIO'})
})
test('vínculo de sessão e cancelamento parcial',()=>{
 const p=x.cancelarContrato(contrato,[],instante,[ids[0]])
 assert.equal(x.elegivel([movimento],movimento.id,[p]),4000)
 assert.equal(x.situacao(p,[],dia).restantes,4)
 assert.throws(()=>x.validarConjunto({...base,contratos:[p],atendimentos:[x.utilizar(contrato,[],uso)]}),{code:'SESSAO'})
})
test('impossível alterar cartão sem ajustar efeito',()=>{
 const cartao={id:u(76),nome:'A',ativo:true,diaCorte:11,diaVencimento:20,regra:'compra'}
 const m=x.despesa({...gasto,cartao})
 assert.ok(x.validarConjunto({movimentos:[m]}))
 assert.throws(()=>x.validarConjunto({movimentos:[{...m,efeito:m.ciclo.vencimento}]}),{code:'EFEITO'})
})
test('estado previsto não permite execução oculta',()=>{
 const {movimento:m,atendimento:a}=x.avulso({id:u(2),servicoId:u(3),dataPrevista:dia},{...pagamento,pagamento:null,valorCent:1000})
 assert.ok(x.validarConjunto({movimentos:[m],atendimentos:[a]}))
 assert.throws(()=>x.validarConjunto({movimentos:[m],atendimentos:[{...a,dataAtendimento:dia}]}),{code:'SITUACAO'})
})
