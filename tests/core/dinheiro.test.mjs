import test from 'node:test'
import assert from 'node:assert/strict'
import * as d from '../../public/js/core/dinheiro.mjs'
for(const [s,n] of [['0,01',1],['1.234,56',123456],['10.5',1050],['-1',-100],['0',0]])
  test('converter '+s,()=>assert.equal(d.centavos(s,{negativo:true,zero:true}),n))
for(const x of [NaN,Infinity,'1.234','1,234','0','-2','1e3','1.2,3','10000000000'])
  test('recusar '+x,()=>assert.throws(()=>d.centavos(x),{code:x==='0'?'INTEIRO':x==='-2'?'VALOR':'FORMATO'}))
test('operações exatas',()=>{
  assert.equal(d.reais(-123456),'-R$ 1.234,56')
  assert.equal(d.subtrair(d.soma([1,2]),1),2)
  assert.equal(d.comparar(2,3),-1)
  assert.equal(d.arredondar(15001,2),7501)
  assert.throws(()=>d.soma([Number.MAX_SAFE_INTEGER,1]),{code:'INTEIRO'})
})
