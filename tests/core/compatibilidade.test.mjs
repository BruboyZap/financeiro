import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../../public/js/core/index.mjs'
import {gasto,lote,filtro,u,cartao} from '../fixtures/dados.mjs'

test('agrupamentos equivalentes sem Object.groupBy, at ou replaceAll',()=>{
  const compras=[0,1].map(i=>x.adquirir({...lote,recebimentoId:u(200+i),
    linhas:lote.linhas.map((l,j)=>({...l,id:u(300+10*i+j)}))},
    {...gasto,id:u(400+i),cartao:i?cartao:null}))
  const movimentos=compras.map(c=>c.movimento)
  const itens=compras.flatMap(c=>c.itens).reverse()
  const r=x.indicadores(movimentos,[],filtro)
  assert.deepEqual(r.meios,{[gasto.meioId]:{quantidade:2,total:-20000}})
  assert.deepEqual(r.cartoes,{[cartao.id]:{quantidade:1,total:-10000}})
  assert.equal(x.validarConjunto({movimentos,itens}),true)
  assert.equal(x.centavos('1.234.567,89'),123456789)
})
