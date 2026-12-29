import test from 'node:test'
import assert from 'node:assert/strict'
import {elegivel,reverter} from '../../public/js/core/devolucoes.mjs'
import {contratar,cancelarContrato,utilizar} from '../../public/js/core/pacotes.mjs'
import {caixa,despesa} from '../../public/js/core/caixa.mjs'
import {contratoBase,pagamento,ids,uso,instante,retorno,u,filtro,gasto} from '../fixtures/dados.mjs'
const {contrato,movimento:m}=contratar(contratoBase,pagamento,ids)
const visitas=[utilizar(contrato,[],uso)],cs=[cancelarContrato(contrato,visitas,instante)]
test('sugerir sem pagar',()=>{
 const ms=Object.freeze([m])
 assert.equal(elegivel(ms,m.id,cs,visitas),12000)
 assert.equal(ms.length,1)
 assert.throws(()=>reverter(ms,{...retorno,confirmado:false},cs),{code:'CONFIRMACAO'})
})
test('parcial e restante integral',()=>{
 const d=reverter([m],retorno,cs)
 assert.equal(elegivel([m,d],m.id,cs),7000)
 assert.throws(()=>reverter([m,d],retorno,cs),{code:'DUPLICADO'})
 assert.throws(()=>reverter([m,d],{...retorno,id:u(60),valorCent:7001},cs),{code:'INTEIRO'})
 const final=reverter([m,d],{...retorno,id:u(60),valorCent:7000},cs)
 assert.equal(elegivel([m,d,final],m.id,cs),0)
 assert.equal(caixa([m,d,final],filtro).saldo,4000)
})
test('sem origem válida',()=>assert.throws(()=>reverter([],retorno,cs),{code:'REFERENCIA'}))
test('estorno de despesa',()=>{
 const g=despesa(gasto)
 const estorno=reverter([g],{...retorno,tipo:'estorno',originalId:g.id,valorCent:1000})
 assert.equal(caixa([g,estorno],filtro).saldo,0)
})
