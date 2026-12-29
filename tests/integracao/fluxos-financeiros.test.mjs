import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../../public/js/core/index.mjs'
import {contratoBase,pagamento,ids,uso,instante,lote,gasto,u,serie,dia,retorno,filtro,meioId,linha,cartao,fevereiro} from '../fixtures/dados.mjs'
const avulso=()=>x.avulso({id:u(1),servicoId:u(12),dataPrevista:fevereiro},{id:u(2),valorCent:5000,meioId,recebimentoPrevisto:fevereiro})
const vender=()=>x.contratar(contratoBase,pagamento,ids)
const mes=d=>({...x.periodo('mes',d),hoje:filtro.hoje})
test('A avulso',()=>{
 const {atendimento:a,movimento:m}=avulso()
 const i=x.indicadores([x.confirmarRecebimento(m,fevereiro)],[x.realizar(a,fevereiro,fevereiro)],filtro)
 assert.deepEqual([i.saldo,i.ticket,i.media,i.atendimentos],[5000,5000,5000,1])
})
test('B previsão e pagamento em outro mês',()=>{
 const {atendimento:a,movimento:m}=avulso()
 assert.equal(x.caixa([m],mes(fevereiro)).saldo,0)
 const pago=x.confirmarRecebimento(m,dia)
 assert.equal(x.indicadores([pago],[a],mes(dia)).atendimentos,0)
 const i=x.indicadores([pago],[x.realizar(a,fevereiro,fevereiro)],mes(fevereiro))
 assert.deepEqual([i.media,i.ticket],[5000,0])
})
test('C um pacote, cinco visitas incluindo cortesia',()=>{
 const {contrato:c,movimento:m}=vender(),visitas=[]
 for(let j=0;j<5;j++)visitas.push(x.utilizar(c,visitas,{...uso,id:u(50+j),servicoId:u(j===4?13:12)}))
 assert.ok(x.situacao(c,visitas,fevereiro).concluido)
 assert.throws(()=>x.utilizar(c,visitas,uso),{code:'SEM_SESSAO'})
 const i=x.indicadores([m],visitas,filtro)
 assert.deepEqual([i.bruto,i.atendimentos,i.media,i.ticket],[16000,5,3200,16000])
})
test('D cancelar e devolver em fevereiro',()=>{
 const {contrato:c,movimento:m}=vender()
 const visitas=[x.utilizar(c,[],uso)], cs=[x.cancelarContrato(c,visitas,instante)]
 assert.equal(x.elegivel([m],m.id,cs,visitas),12000)
 const ms=[m,x.reverter([m],retorno,cs,visitas)]
 assert.equal(x.indicadores(ms,visitas,mes(dia)).ticket,16000)
 assert.equal(x.caixa(ms,mes(fevereiro)).saldo,-5000)
 assert.equal(x.caixa(ms,filtro).liquido,11000)
})
const compra=()=>x.adquirir({...lote,descontoCent:1000,acrescimoCent:1500,totalCent:10500},gasto)
test('E desconto e frete',()=>{
 const c=compra()
 assert.deepEqual(c.itens.map(x.custo),[5250,3150,2100])
 assert.equal(x.caixa([c.movimento],filtro).saldo,-10500)
})
test('F brinde',()=>{
 const c=x.adquirir({...lote,linhas:[{...linha(0),gratuito:true}],totalCent:0})
 const [l]=x.historico(c.itens,u(24),u(25))
 assert.deepEqual([c.movimento,l.quantidade,l.totalCent],[null,'2',0])
})
const conta=()=>({...x.gerar(serie,dia,dia)[0],id:u(41)})
test('G recorrer e confirmar',()=>{
 const o=conta()
 assert.deepEqual(x.gerar(serie,dia,dia,[o]),[])
 const antes=x.caixa(x.previsoes([o],[]),filtro)
 assert.deepEqual([antes.saldo,antes.projetado],[0,-1000])
 const ms=[x.quitar(o,[],{id:u(42),pagamento:dia})]
 assert.equal(x.caixa([...ms,...x.previsoes([o],ms)],filtro).projetado,-1000)
})
test('H cartão preserva ciclo',()=>{
 const cfg={...cartao,regra:'vencimento'}
 const m=x.despesa({...gasto,cartao:cfg})
 cfg.diaVencimento=14
 assert.equal(m.ciclo.fechamento,dia)
 assert.equal(m.efeito,'2027-01-17')
 assert.equal(x.caixa([m],{...filtro,hoje:dia}).creditoPendente,1000)
 assert.equal(x.caixa([m],filtro).saldo,-1000)
})
test('I exclusão e recuperação do conjunto',()=>{
 const {movimento,atendimento}=avulso()
 let b={revisao:0,movimentos:[{...x.confirmarRecebimento(movimento,dia),rev:1}],atendimentos:[{...x.realizar(atendimento,fevereiro,fevereiro),rev:1}]}
 for(const recuperar of [false,true]){
  const alteracoes=x.lixeira(b,atendimento.id,u(70),instante,recuperar)
  assert.equal(alteracoes.length,2)
  b=x.propor(b,{revisao:b.revisao,operacaoId:u(71+b.revisao),alteracoes}).resultado
  const i=x.indicadores(b.movimentos,b.atendimentos,filtro)
  assert.deepEqual([i.saldo,i.atendimentos],recuperar?[5000,1]:[0,0])
 }
})
test('J fechamento independente de janeiro e fevereiro',()=>{
 const {movimento:m,contrato:c}=vender()
 const {movimento,atendimento}=avulso()
 const visitas=[x.realizar(atendimento,fevereiro,fevereiro),x.utilizar(c,[],uso),x.utilizar(c,[],{...uso,id:u(60),servicoId:u(13)})]
 const p=x.cancelarContrato(c,visitas,instante)
 const o=conta(),l=compra()
 const ms=[m,x.confirmarRecebimento(movimento,dia),x.despesa({...gasto,id:u(61)}),
   x.despesa({...gasto,id:u(62),cartao,valorCent:2000}),x.quitar(o,[],{id:u(63),pagamento:dia}),
   l.movimento,x.reverter([m],retorno,[p],visitas),{...x.despesa({...gasto,id:u(64)}),excluidoEm:instante}]
 assert.ok(x.validarConjunto({movimentos:ms,contratos:[p],atendimentos:visitas,itens:l.itens,ocorrencias:[o]}))
 const {realizados,previstos,pendentes,...i}=x.indicadores(ms,visitas,filtro)
 assert.deepEqual([realizados.length,previstos.length,pendentes.length],[7,0,0])
 assert.deepEqual(i,{bruto:21000,despesas:14500,devolucoes:5000,estornos:0,liquido:16000,saldo:1500,previsto:0,creditoPendente:0,projetado:1500,
  atendimentos:3,atribuido:9000,recebimentos:2,ticket:10500,media:3000,
  servicos:{[u(12)]:{quantidade:2,total:9000},[u(13)]:{quantidade:1,total:0}},
  categorias:{[u(91)]:{quantidade:4,total:-14500}},meios:{[meioId]:{quantidade:7,total:1500}},cartoes:{[cartao.id]:{quantidade:1,total:-2000}}})
})
