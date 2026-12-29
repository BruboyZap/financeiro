import test from 'node:test'
import assert from 'node:assert/strict'
import {adquirir,historico,estimar,custo,validarMaterial} from '../../public/js/core/materiais.mjs'
import {lote,linha,gasto,material,u} from '../fixtures/dados.mjs'
import {somarDias} from '../../public/js/core/datas.mjs'
const comprar=patch=>adquirir({...lote,...patch},gasto)
test('um material e preço por unidade',()=>{
 validarMaterial(material)
 const {itens}=comprar({linhas:[linha(2000)],totalCent:2000})
 assert.equal(historico(itens,material.id,material.unidadeId)[0].unitarioCent,1000)
 assert.throws(()=>validarMaterial({...material,ativo:false}),{code:'MATERIAL'})
})
test('desconto geral e acréscimo após desconto',()=>{
 const c=comprar({descontoCent:2000,totalCent:8000})
 assert.deepEqual(c.itens.map(custo),[4000,2400,1600])
 assert.equal(c.movimento.valorCent,-8000)
 const r=comprar({linhas:[1,1,1].map(linha),descontoCent:1,acrescimoCent:1,totalCent:3})
 assert.deepEqual(r.itens.map(custo),[0,2,1])
})
test('desconto integral sem débito e com frete pelo bruto',()=>{
 assert.equal(comprar({descontoCent:10000,totalCent:0}).movimento,null)
 const c=comprar({descontoCent:10000,acrescimoCent:100,totalCent:100})
 assert.deepEqual(c.itens.map(custo),[50,30,20])
 assert.equal(c.movimento.valorCent,-100)
})
test('brindes com frete exigem rateio manual',()=>{
 const patch={linhas:[0,0].map((n,i)=>({...linha(n,i),gratuito:true})),totalCent:100,acrescimoCent:100}
 assert.throws(()=>comprar(patch),{code:'RATEIO_MANUAL'})
 assert.throws(()=>comprar({...patch,manual:[20,70]}),{code:'RATEIO_MANUAL'})
 assert.deepEqual(comprar({...patch,manual:[30,70]}).itens.map(custo),[30,70])
})
test('rejeitar incompletos e totais divergentes',()=>{
 for(const x of [{totalCent:0},{descontoCent:10001},{linhas:[linha(0)],totalCent:0}])assert.throws(()=>comprar(x),{code:x.totalCent===0&&!x.linhas?'TOTAL':'INTEIRO'})
})
const rows=[0,20,43].map((d,i)=>({...comprar({}).itens[i],compra:somarDias(lote.compra,d)}))
const estimativa=(x)=>estimar(x,material,'2')
test('dois intervalos e teto',()=>{
 const e=estimativa(rows)
 assert.equal(e.media,21.5)
 assert.equal(e.manual,17)
 assert.equal(e.previsao,somarDias(lote.compra,65))
})
for(const patch of [{quantidade:'3'},{tipo:'antecipada'},{unidadeId:u(89)},{excluidoEm:'2027-02-01'}])
 test('histórico insuficiente por '+Object.keys(patch)[0],()=>assert.equal(estimativa([...rows.slice(0,2),{...rows[2],...patch}]).previsao,null))
test('edição e ciclos reais sem sobreposição',()=>{
 const reais=rows.slice(0,2).map(x=>({...x,inicioUso:x.compra,fimUso:somarDias(x.compra,18)}))
 assert.equal(estimativa(reais).media,18)
 assert.equal(estimativa([{...reais[0],fimUso:rows[2].compra},reais[1]]).media,null)
})
test('recebimento gratuito integra ciclos válidos',()=>{
 const brindes=[0,15,30].map((d,i)=>adquirir({...lote,recebimentoId:u(50+i),totalCent:0,compra:somarDias(lote.compra,d),linhas:[{...linha(0,i),gratuito:true}]}).itens[0])
 assert.equal(estimativa(brindes).media,15)
})
test('frete sem desconto e custo unitário comparável',()=>{
 const r=comprar({acrescimoCent:10,totalCent:10010})
 assert.deepEqual(r.itens.map(custo),[5005,3003,2002])
 const l=comprar({linhas:[linha(2000),{...linha(3000,1),quantidade:'3'}],totalCent:5000})
 assert.deepEqual(historico(l.itens,material.id,material.unidadeId).map(x=>x.unitarioCent),[1000,1000])
})
