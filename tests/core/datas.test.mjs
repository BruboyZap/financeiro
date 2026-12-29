import test from 'node:test'
import assert from 'node:assert/strict'
import * as d from '../../public/js/core/datas.mjs'
for(const [s,fim] of [['2027-02-01',28],['2028-02-01',29],['2027-04-01',30],['2027-01-01',31]])
  test('mês '+s,()=>assert.equal(d.periodo('mes',s).fim,s.slice(0,8)+fim))
test('semana e ano',()=>{
 assert.deepEqual(d.periodo('semana','2027-01-01'),{inicio:'2026-12-28',fim:'2027-01-03'})
 assert.equal(d.periodo('ano','2027-01-01').fim,'2027-12-31')
 assert.equal(d.compararDatas('2026-12-31','2027-01-01'),-1)
 assert.equal(d.deslocarMes('2028-03-31',-1),'2028-02-29')
})
test('datas inválidas',()=>{
 assert.throws(()=>d.data('2027-02-29'),{code:'DATA'})
 assert.throws(()=>d.periodo('intervalo','2027-01-02','2027-01-01'),{code:'PERIODO'})
})
test('instantes equivalentes',()=>{
 for(const s of ['2027-01-01T02:59:59Z','2027-01-01T04:59:59+02:00'])assert.equal(d.saoPaulo(s),'2026-12-31')
 assert.throws(()=>d.saoPaulo('2027-01-01'),{code:'INSTANTE'})
})
test('séculos e limites civis',()=>{
 assert.equal(d.bissexto(1900),false)
 assert.equal(d.bissexto(2000),true)
 assert.equal(d.periodo('semana','0001-01-01').inicio,'0001-01-01')
 assert.throws(()=>d.somarDias('9999-12-31',1),{code:'INTEIRO'})
})
