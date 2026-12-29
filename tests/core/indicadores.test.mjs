import test from 'node:test'
import assert from 'node:assert/strict'
import {indicadores,compararPeriodos} from '../../public/js/core/indicadores.mjs'
import {entrada} from '../../public/js/core/caixa.mjs'
import {dia,u,meioId} from '../fixtures/dados.mjs'
test('período vazio e receita alheia',()=>{
 const f={inicio:dia,fim:dia,hoje:dia}, vazio=indicadores([],[],f)
 const i=indicadores([entrada({tipo:'outra',pagamento:dia,id:u(1),valorCent:700,meioId})],[],f)
 assert.equal(i.ticket,0)
 assert.equal(i.media,0)
 assert.equal(compararPeriodos(i,vazio).saldo,700)
})
