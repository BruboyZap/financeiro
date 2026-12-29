import test from 'node:test'
import assert from 'node:assert/strict'
import * as r from '../../public/js/core/recorrencias.mjs'
import {u,classe,meioId,dia} from '../fixtures/dados.mjs'
const s={id:u(1),ativa:true,nome:'Kit',inicio:'2027-01-31',frequencia:'mensal',previstoCent:500,classe,meioId}
const fim='2027-03-31',lista=r.gerar(s,dia,fim),o={...lista[0],id:u(4)}
test('mensal ajustada e encerrada',()=>{
 assert.deepEqual(lista.map(x=>x.vencimento),[s.inicio,'2027-02-28',fim])
 assert.equal(r.proxima({...s,fim:s.inicio},fim),null)
 assert.equal(r.proxima({...s,ativa:false},dia),null)
 assert.equal(r.proxima(s,'2027-02-02'),'2027-02-28')
})
test('anual 29/02',()=>assert.deepEqual(r.gerar({...s,inicio:'2028-02-29',frequencia:'anual'},dia,'2032-03-01').map(x=>x.vencimento.slice(-2)),['29','28','28','28','29']))
test('semanal',()=>assert.equal(r.gerar({...s,frequencia:'semanal'},s.inicio,'2027-02-07').length,2))
test('alterar, cancelar, preservar chave',()=>{
 const e=r.editarOcorrencia(o,[],{vencimento:dia,previstoCent:90})
 assert.equal(e.competencia,o.competencia)
 const cancelada=r.cancelarOcorrencia(e,[],u(9),dia+'T12:00:00Z')
 assert.equal(r.gerar({...s,previstoCent:50},dia,s.inicio,[cancelada]).length,0)
 assert.throws(()=>r.quitar(cancelada,[],{id:u(8),pagamento:dia}),{code:'OCORRENCIA_FECHADA'})
})
test('quitação única',()=>{
 const args={id:u(8),pagamento:dia}
 const m=r.quitar(o,[],args)
 assert.equal(r.previsoes([o],[])[0].valorCent,-500)
 assert.deepEqual(r.previsoes([o],[m]),[])
 assert.throws(()=>r.quitar(o,[m],args),{code:'OCORRENCIA_FECHADA'})
})
