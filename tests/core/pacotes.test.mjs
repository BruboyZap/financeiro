import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from '../../public/js/core/pacotes.mjs'
import {contratoBase as base,pagamento,ids,u,uso,instante,fevereiro} from '../fixtures/dados.mjs'
const vender=(x=base)=>p.contratar(x,pagamento,ids).contrato
const c=vender(),visita=p.utilizar(c,[],uso)
test('um serviço e preço histórico',()=>{
 const item={...base.cotas[0]}
 const venda=p.contratar({...base,cotas:[item]},pagamento,ids.slice(0,4))
 item.precoCent=9999
 assert.equal(venda.contrato.cotas[0].precoCent,5000)
 assert.equal(venda.movimento.valorCent,16000)
})
test('múltiplos serviços pagos',()=>{
 const v=vender({...base,totalCent:24000,cotas:[base.cotas[0],{...base.cotas[1],cortesia:false,precoCent:4000}]})
 assert.equal(v.cotas[1].sessoes[0].valorCent,4000)
})
for(const [nome,patch] of [['sem preço',{precoCent:null}],['zero',{precoCent:0}],['só cortesia',{cortesia:true,precoCent:0}]])
 test(nome,()=>assert.throws(()=>vender({...base,cotas:[{...base.cotas[0],...patch},base.cotas[1]]}),{code:patch.cortesia?'SEM_BASE':'INTEIRO'}))
test('sem cliente e contrato gratuito bloqueados',()=>{
 assert.throws(()=>vender({...base,clienteId:null}),{code:'ID'})
 assert.throws(()=>vender({...base,totalCent:0}),{code:'INTEIRO'})
})
test('cortesia, cota separada, utilização posterior',()=>{
 assert.equal(visita.atribuidoCent,4000)
 const a=p.utilizar(c,[],{...uso,servicoId:u(13)})
 assert.equal(a.atribuidoCent,0)
 assert.throws(()=>p.utilizar(c,[a],{...uso,id:u(75),servicoId:u(13)}),{code:'SEM_SESSAO'})
 assert.throws(()=>p.utilizar(c,[],{...uso,servicoId:u(99)}),{code:'REFERENCIA'})
 const status=p.situacao(c,[a],'2027-02-18')
 assert.equal(status.restantes,4)
 assert.ok(status.avisarValidade&&status.cotas[1].esgotada)
})
test('vencimento e prorrogação',()=>{
 const dataAtendimento='2027-02-21'
 assert.ok(p.situacao(c,[],dataAtendimento).vencido)
 assert.throws(()=>p.utilizar(c,[],{...uso,dataAtendimento}),{code:'VALIDADE'})
 assert.equal(p.utilizar(p.prorrogar(c,dataAtendimento),[],{...uso,dataAtendimento}).atribuidoCent,4000)
})
test('correção libera o direito anterior',()=>{
 const a=p.corrigirUso(c,[visita],uso.id,{servicoId:u(13)})
 assert.equal(p.situacao(c,[a],fevereiro).cotas[0].restantes,4)
 assert.equal(p.corrigirUso(c,[visita],uso.id,{}).sessaoId,visita.sessaoId)
})
test('renovação e cancelamento',()=>{
 const novo=p.renovar(c,{...base,id:u(45)}, {...pagamento,id:u(46)},ids.map((_,i)=>u(i+50)))
 assert.equal(novo.contrato.anteriorId,c.id)
 assert.throws(()=>p.cancelarContrato(c,[visita],instante,[visita.sessaoId]),{code:'DIREITO'})
 assert.throws(()=>p.utilizar(p.cancelarContrato(c,[],instante),[],uso),{code:'TITULAR'})
 assert.equal(c.canceladoEm,null)
})
