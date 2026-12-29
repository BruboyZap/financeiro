import test from 'node:test'
import assert from 'node:assert/strict'
import {ratear} from '../../public/js/core/rateios.mjs'
for(const [n,w,r] of [[10000,[1,1,1],[3334,3333,3333]],[1,[0,1,1],[0,1,0]],[7,[2,5],[2,5]],[0,[1],[0]]])
 test('rateio '+n,()=>assert.deepEqual(ratear(n,w),r))
test('pesos inválidos',()=>{
 for(const w of [[],[0,0],[-1],[null],Array(2)])assert.throws(()=>ratear(100,w),{code:!w.length?'PESOS':w[0]===0?'SEM_BASE':'INTEIRO'})
})
test('produtos além da precisão de Number e conservação',()=>{
 const max=Number.MAX_SAFE_INTEGER
 assert.deepEqual(ratear(max,[max,max]),[4503599627370496,4503599627370495])
 for(let n=1;n<=500;n++){
  const w=[n,0,9,11,4], r=ratear(n,w)
  assert.equal(r.reduce((a,b)=>a+b),n)
  assert.equal(r[1],0)
  assert.deepEqual(ratear(n,w),r)
  r.forEach((x,j)=>assert.ok(Math.abs(x*(n+24)-n*w[j])<n+24))
 }
})
