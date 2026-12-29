import test from 'node:test'
import assert from 'node:assert/strict'
import * as c from '../../public/js/core/caixa.mjs'
import {dia,u,classe,meioId,cartao} from '../fixtures/dados.mjs'
const f={inicio:dia,hoje:dia,fim:'2027-02-28'}
const m={id:u(1),meioId,valorCent:500,recebimentoPrevisto:dia,tipo:'outra'}
test('previsão, antecipação e cancelamento',()=>{
 const {movimento,atendimento}=c.avulso({id:u(2),servicoId:u(3),dataPrevista:dia},m)
 assert.equal(c.caixa([movimento],f).previsto,500)
 assert.equal(c.cancelarPrevisao(atendimento,movimento).movimento.estado,'cancelado')
 const pago=c.confirmarRecebimento(movimento,dia)
 assert.throws(()=>c.confirmarRecebimento(pago,dia),{code:'CONFIRMADO'})
 assert.equal(c.cancelarPrevisao(atendimento,pago).movimento.estado,'confirmado')
 assert.equal(c.realizar(atendimento,dia,dia).situacao,'realizado')
 assert.equal(atendimento.situacao,'previsto')
})
test('crédito, projeção, filtros e exclusão',()=>{
 const gasto=c.despesa({...m,compra:'2027-01-11',classe,cartao,descricao:'Luvas'})
 assert.equal(c.caixa([gasto],f).projetado,-500)
 assert.equal(c.caixa([gasto],{...f,cartaoId:u(5)}).creditoPendente,0)
 assert.equal(c.caixa([gasto],{...f,hoje:f.fim,categoriaId:classe.categoriaId,meioId,estado:'confirmado'}).saldo,-500)
 assert.equal(c.caixa([{...gasto,excluidoEm:dia}],f).saldo,0)
 assert.throws(()=>c.validarMovimento({...gasto,valorCent:50}),{code:'SINAL'})
})
test('tarifa, padrão, manual',()=>{
 const s={ativo:true,baseCent:10,tarifas:[{meioId,precoCent:12}]}
 assert.deepEqual([c.preco(s,meioId),c.preco(s,u(6)),c.preco(s,meioId,11)],[12,10,11])
})
test('pagamento futuro confirmado não pode inflar saldo',()=>{
 assert.throws(()=>c.caixa([c.entrada({...m,pagamento:f.fim})],f),{code:'EFEITO_FUTURO'})
})
test('exclusão de avulso confirmado mantém original intacto',()=>{
 const r=Object.freeze(c.entrada({...m,pagamento:dia}))
 assert.equal(c.caixa([{...r,excluidoEm:dia}],f).bruto,0)
 assert.equal(c.caixa([r],f).bruto,500)
})
