import test from 'node:test'
import assert from 'node:assert/strict'
import * as v from '../../public/js/core/validacoes.mjs'
import {u} from '../fixtures/dados.mjs'
test('referências',()=>{
 const r={id:u(1)}
 assert.equal(v.referencia([r],r.id),r)
 assert.throws(()=>v.unicos([r,r]),{code:'DUPLICADO'})
 assert.throws(()=>v.referencia([],r.id),{code:'REFERENCIA'})
 assert.throws(()=>v.classe({categoriaId:'x'}),{code:'ID'})
})
test('quantidade e domínio',()=>{
 assert.equal(v.quantidade('1.25'),1250000)
 assert.equal(v.texto(' a '),'a')
 for(const [indice,f] of [()=>v.texto(' '),()=>v.opcao('x',[]),()=>v.quantidade('0'),()=>v.inteiro(1.2)].entries())assert.throws(f,{code:['TEXTO','OPCAO','QUANTIDADE','INTEIRO'][indice]})
})
