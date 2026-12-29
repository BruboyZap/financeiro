import test from 'node:test'
import assert from 'node:assert/strict'
import {cicloCartao,corrigirCiclo,pendente} from '../../public/js/core/cartoes.mjs'
import {cartao,dia} from '../fixtures/dados.mjs'
for(const [compra,corte,venc,fechamento,vencimento] of [
 ['2027-01-09',10,17,dia,'2027-01-17'],[dia,10,10,dia,'2027-02-10'],
 ['2026-12-11',10,5,dia,'2027-02-05'],['2027-02-01',30,31,'2027-02-28','2027-03-31'],
 ['2028-02-29',31,31,'2028-02-29','2028-03-31']])
 test('ciclo '+compra,()=>{
  for(const regra of ['compra','fechamento','vencimento']){
    const c=cicloCartao(compra,{...cartao,diaCorte:corte,diaVencimento:venc,regra})
    assert.equal(c.ciclo.fechamento,fechamento)
    assert.equal(c.ciclo.vencimento,vencimento)
    assert.equal(c.efeito,{compra,fechamento,vencimento}[regra])
  }
 })
test('correção preserva original',()=>{
 const cfg={...cartao}, m={...cicloCartao(dia,cfg),tipo:'despesa',estado:'confirmado'}
 cfg.diaCorte=20
 const novo=corrigirCiclo(m,{fechamento:'2027-01-11',vencimento:'2027-01-17'},true)
 assert.equal(m.ciclo.diaCorte,10)
 assert.equal(pendente(m,dia),false)
 assert.equal(pendente(novo,dia),true)
 assert.throws(()=>cicloCartao(dia,{...cfg,diaCorte:0}),{code:'INTEIRO'})
})
