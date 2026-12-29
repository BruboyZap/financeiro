import test from 'node:test'
import assert from 'node:assert/strict'
import {entrada,despesa} from '../../public/js/core/caixa.mjs'
import {indicadores} from '../../public/js/core/indicadores.mjs'
import {periodo} from '../../public/js/core/datas.mjs'
import {centavos} from '../../public/js/core/dinheiro.mjs'
import {classe,u,meioId,cartao} from '../fixtures/dados.mjs'
const dia='2026-01-01'
function resumo(rows,tipo){
 const visitas=[]
 const movimentos=rows.map(([s,d=dia],i)=>{
  const m={id:u(i),meioId,valorCent:centavos(s.replace('-',''))}
  if(s.startsWith('-'))return despesa({...m,compra:d,classe,descricao:'Teste'})
  visitas.push({id:u(i+10),situacao:'realizado',atribuidoCent:m.valorCent,dataAtendimento:d,servicoId:u(40)})
  return entrada({...m,pagamento:d,tipo:'avulso',atendimentoId:u(i+10)})
 })
 const r=indicadores(movimentos,visitas,{...periodo(tipo,dia),hoje:'2026-02-01'})
 return [r.bruto,r.despesas,r.saldo,r.ticket,r.atendimentos]
}
test('Flask test_resumo_persistente',()=>assert.deepEqual(resumo([['100'],['50,01'],['-5'],['-10.01'],['-20'],['900','2026-02-01']],'mes'),[15001,3501,11500,7501,2]))
const virada=[['500','2025-12-28'],['100','2025-12-29'],['60'],['-10'],['-15','2026-01-04'],['700','2026-01-05']]
test('Flask dia',()=>assert.deepEqual(resumo(virada,'dia'),[6000,1000,5000,6000,1]))
test('Flask semana',()=>assert.deepEqual(resumo(virada,'semana'),[16000,2500,13500,8000,2]))
test('Flask fechamento',()=>{
 const gasto=despesa({id:u(1),meioId,classe,descricao:'Gel',valorCent:3210,compra:'2026-12-11',cartao})
 const corte='2027-01-10'
 assert.equal(gasto.efeito,corte)
 for(const hoje of ['2026-12-12',corte]){
  const r=indicadores([gasto],[],{inicio:corte,fim:corte,hoje})
  assert.equal(r.saldo,hoje===corte?-3210:0)
  assert.equal(r.creditoPendente,hoje===corte?0:3210)
 }
})
