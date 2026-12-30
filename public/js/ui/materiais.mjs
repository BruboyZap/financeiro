import * as m from '../core/index.mjs'
import {novoId} from '../dados/banco.mjs'
import {normalizar} from '../dados/operacoes.mjs'
import {alterar,hoje} from './dados.mjs'
import {esc,botao,dataBR} from './elementos.mjs'
import {campo,escolher,opcao,ativos,pegar,camposCartao,lerCartao} from './formulario.mjs'
import {editar,cabecalho,filtrar,linha,bloco,vazio,opcional,nota,detalhe,valor,repetidor} from './cadastros.mjs'

let selecionado
const tipos={inicial:'Inicial',termino:'Por término',antecipada:'Antecipada'}
const categorias=b=>ativos(b.categorias).filter(c=>!c.paiId)
function cadastro(b,confirmar,r){
 const form=editar(r?'Editar material':'Novo material',`
 ${campo('nome','Material','text',r?.nome,'required maxlength="120"')}
 <div class="dupla">${escolher('categoria','Categoria',categorias(b))}${escolher('sub','Subcategoria',[],'Sem subcategoria')}</div>
 ${campo('unidade','Unidade de compra','text',r?pegar(b.unidades,r.unidadeId).sigla:'un','required list="unidades" maxlength="20"')}
 <datalist id="unidades">${[...new Set(['un','ml','g','kit','caixa',...b.unidades.map(u=>u.sigla)])].map(k=>opcao(k,k)).join('')}</datalist>
 <div class="dupla">${campo('duracao','Duração (dias)','number',r?.duracaoDias,'min="1"')}${campo('avisarDias','Avisar dias antes','number',r?.avisoDias,'min="0"')}</div>
 ${nota(r)}
 <label class="check"><input type="checkbox" name="avisar" ${r?.avisar===false?'':'checked'}>Avisar sobre a reposição</label>
 ${r?'<label class="check"><input type="checkbox" name="ativo" '+(r.ativo?'checked':'')+'>Material ativo</label>':''}`,
 'Salvar material',confirmar,f=>{
   const sigla=m.texto(f.unidade.value,20)
   const unidade=b.unidades.find(u=>u.sigla===sigla)
   const unidadeId=unidade?.id??novoId()
   const lista=[...b.iniciais]
   if(!unidade)lista.push(alterar('unidades',{id:unidadeId,sigla,nome:sigla}))
   lista.push(alterar('materiais',{...r,nome:m.texto(f.nome.value),ativo:f.ativo?.checked??true,unidadeId,
     classe:{categoriaId:f.categoria.value,subcategoriaId:f.sub.value||null},nota:opcional(f.nota.value),
     duracaoDias:f.duracao.value?Number(f.duracao.value):null,avisar:f.avisar.checked,
     avisoDias:f.avisarDias.value?Number(f.avisarDias.value):null}))
   return lista
 })
 const f=form.elements
 f.categoria.value=r?.classe.categoriaId??categorias(b).find(c=>c.nome==='Materiais')?.id??f.categoria.value
 f.categoria.onchange=()=>{
   const filhos=ativos(b.categorias).filter(c=>c.paiId===f.categoria.value)
   f.sub.innerHTML=opcao('','Sem subcategoria')+filhos.map(c=>opcao(c.id,c.nome)).join('')
   f.sub.disabled=!filhos.length
 }
 f.categoria.onchange()
 if(r?.classe.subcategoriaId)f.sub.value=r.classe.subcategoriaId
}

function comprar(b,confirmar,r){
 const disponiveis=ativos(b.materiais),cartoes=ativos(b.cartoes),idCartao=novoId()
 const recebimentoId=novoId(),id=novoId()
 const form=editar('Registrar compra',`
   ${campo('compra','Data da compra','date',hoje(),'required max="'+hoje()+'"')}
   <div class="linhas"></div>${botao('mais-linha','Adicionar material','adicionar')}
   <div class="dupla">${valor('desconto','Desconto (R$)','','')}${valor('extras','Frete e extras (R$)','','')}</div>
   <output></output>
   <section class="pagamento">
   ${campo('descricao','Descrição da despesa','text','Compra de materiais','required maxlength="120"')}
   <div class="dupla">${escolher('categoria','Categoria da despesa',categorias(b))}${escolher('meio','Pagamento',ativos(b.meios))}</div>
   ${camposCartao(cartoes)}<small class="efeito"></small></section>`,
   'Confirmar compra',confirmar,()=>{
     const {totalCent,linhas,descontoCent,acrescimoCent,manual}=valores()
     const cartao=totalCent&&credito()?lerCartao(f,cartoes,idCartao):null
     const lote=m.adquirir({recebimentoId,compra:f.compra.value,linhas,totalCent,descontoCent,acrescimoCent,manual},
       {id,cartao,meioId:f.meio.value,descricao:f.descricao.value,classe:{categoriaId:f.categoria.value}})
     const alteracoes=[...b.iniciais]
     if(cartao&&!cartoes.length)alteracoes.push(alterar('cartoes',cartao))
     if(lote.movimento)alteracoes.push(alterar('movimentos',lote.movimento))
     return [...alteracoes,...lote.itens.map(i=>alterar('itens',i))]
   })
 const f=form.elements,saida=form.querySelector('output'),pagamento=form.querySelector('.pagamento')
 const credito=()=>pegar(b.meios,f.meio.value)?.tipo==='credito'
 f.categoria.value=r?.classe.categoriaId??categorias(b).find(c=>c.nome==='Materiais')?.id??f.categoria.value
 const caixas=()=>[...form.querySelectorAll('fieldset')]
 const cent=v=>m.centavos(v||'0',{zero:true})
 function valores(){
   const linhas=caixas().map(l=>{
     const x=l.elements,material=pegar(disponiveis,x.material.value)
     return {id:l.dataset.id,materialId:material.id,unidadeId:material.unidadeId,
       tipo:x.tipo.value,quantidade:x.qtd.value.trim().replace(',','.'),gratuito:x.gratis.checked,
       brutoCent:x.gratis.checked?0:cent(x.bruto.value),inicioUso:x.inicio.value||null,fimUso:x.fim.value||null,nota:opcional(x.nota.value)}
   })
   const descontoCent=cent(f.desconto.value),acrescimoCent=cent(f.extras.value)
   const brutos=linhas.map(i=>i.brutoCent),bruto=m.soma(brutos)
   const manual=!bruto&&acrescimoCent?caixas().map(l=>cent(l.elements.rateio.value)):undefined
   return {linhas,bruto,descontoCent,acrescimoCent,manual,totalCent:m.totalCompra(brutos,descontoCent,acrescimoCent)}
 }
 function atualizar(){
   for(const l of caixas()){
     const x=l.elements,mat=pegar(disponiveis,x.material.value)
     l.querySelector('.sigla').textContent=pegar(b.unidades,mat.unidadeId).sigla
     x.bruto.disabled=x.gratis.checked
   }
   try{
     const {bruto,totalCent,manual}=valores()
     saida.textContent='Itens '+m.reais(bruto)+' · Total '+m.reais(totalCent)
     for(const l of caixas())l.elements.rateio.parentElement.hidden=!manual
     pagamento.hidden=!totalCent
     const cartao=form.querySelector('#credito')
     cartao.hidden=!credito()
     pagamento.querySelectorAll('select,input').forEach(x=>{
       x.disabled=pagamento.hidden||cartao.contains(x)&&cartao.hidden
       if(cartao.contains(x))x.required=!x.disabled
     })
     form.querySelector('.efeito').textContent=credito()&&totalCent?
       'Efeito no saldo em '+dataBR(m.cicloCartao(f.compra.value,lerCartao(f,cartoes,idCartao)).efeito):''
   }catch{saida.textContent='Confira os valores, o desconto e os dados de pagamento.'}
 }
 const inserir=repetidor(form,()=>`
   ${escolher('material','Material',disponiveis)}
   <div class="dupla">${valor('qtd','Quantidade (<span class="sigla"></span>)','1')}${valor('bruto','Total do item (R$)')}</div>
   <label class="check"><input type="checkbox" name="gratis">Material gratuito</label>
   ${valor('rateio','Parte do frete e extras (R$)','','')}
   <label>Tipo de reposição<select name="tipo">${Object.entries(tipos).map(([k,n])=>opcao(k,n)).join('')}</select></label>
   <details><summary>Uso e observações</summary><div class="dupla">${campo('inicio','Início','date')}${campo('fim','Término','date')}</div>${nota()}</details>`,
   ()=>{
     const l=caixas().at(-1)
     if(!l.dataset.id){
       l.dataset.id=novoId()
       if(r&&caixas().length===1)l.elements.material.value=r.id
     }
     atualizar()
   })
 inserir()
 form.oninput=atualizar
}

export function dados(b,r){
 const historico=m.historico(b.itens,r.id,r.unidadeId)
 const ultima=historico.at(-1)
 const ciclo=historico.filter(i=>i.tipo!=='antecipada').at(-1)
 const estimativa=ciclo?m.estimar(b.itens,r,ciclo.quantidade):{}
 const {previsao,media}=estimativa
 const alerta=previsao&&r.avisar&&r.ativo&&m.diferenca(previsao,hoje())<=(r.avisoDias??b.preferencias[0].materiaisDias??0)
 return {r,ultima,media,previsao,alerta,unidade:pegar(b.unidades,r.unidadeId)}
}
export function materiais(main,b,confirmar,render,moeda,detalhes){
 const r=pegar(b.materiais,selecionado)
 const lista=b.materiais.map(x=>dados(b,x)).sort((a,b)=>a.r.nome.localeCompare(b.r.nome,'pt-BR'))
 const ativas=lista.filter(x=>x.r.ativo)
 main.onclick=e=>{
   const [acao,id]=e.target.closest('button')?.dataset.acao?.split(':')??[]
   if(acao==='material'){selecionado=id;render();window.scrollTo(0,0)}
   if(acao==='cadastrar')cadastro(b,confirmar,r)
   if(acao==='comprar')comprar(b,confirmar,r)
   if(acao==='despesa')detalhes(pegar(b.movimentos,id))
 }
 if(!r){
   const proximas=ativas.filter(x=>x.previsao).sort((a,b)=>a.previsao.localeCompare(b.previsao))
   main.innerHTML=cabecalho('Materiais',ativas.length+(ativas.length===1?' material ativo':' materiais ativos'),'cadastrar','Novo material')+`
   <div class="colunas cadastros"><div class="pilha">
   ${ativas.length?botao('comprar','Registrar compra','caixa','secundario'):''}
   <section class="card painel"><div class="busca"></div><div class="resultados"></div></section></div>
   <div class="pilha">${bloco('Próximas reposições',proximas.map(x=>linha('material:'+x.r.id,x.r.nome,x.alerta?'Revisar reposição':'Previsão de uso',dataBR(x.previsao),'tempo')).join('')||vazio('Histórico insuficiente. São necessários dois intervalos de uso comparáveis.'))}
   ${bloco('Últimas compras',[...new Set([...b.itens].sort((a,b)=>b.compra.localeCompare(a.compra)).map(i=>i.recebimentoId))].slice(0,4).map(id=>{
     const itens=b.itens.filter(x=>x.recebimentoId===id),i=itens[0]
     return linha(i.movimentoId?'despesa:'+i.movimentoId:'material:'+i.materialId,dataBR(i.compra),itens.map(x=>x.nomeMaterial).join(', '),i.movimentoId?'Total '+moeda(m.soma(itens.map(m.custo))):'Gratuito')
   }).join('')||vazio('Nenhuma compra registrada.'))}</div></div>`
   filtrar(main,'Buscar material','<select aria-label="Situação"><option value="">Todos</option><option value="sim">Ativos</option><option value="nao">Inativos</option></select>',(termo,estado)=>
     lista.filter(x=>(!estado||x.r.ativo===(estado==='sim'))&&(!termo||normalizar(x.r.nome).includes(normalizar(termo))))
       .map(x=>linha('material:'+x.r.id,x.r.nome,x.unidade.sigla+' · '+(!x.r.ativo?'Inativo':x.ultima?'Última compra em '+dataBR(x.ultima.compra):'Sem compras'),
         x.ultima?moeda(x.ultima.unitarioCent)+'/'+x.unidade.sigla:'','caixa')).join('')||vazio('Nenhum material encontrado.'))
   return
 }
 const {previsao,media,unidade}=dados(b,r)
 const grupos=[...new Set([r.unidadeId,...b.itens.filter(i=>i.materialId===r.id).map(i=>i.unidadeId)])]
 const historico=grupos.map(u=>{
   const itens=m.historico(b.itens,r.id,u).reverse()
   return itens.map(i=>{
     const sub=tipos[i.tipo]+' · '+i.quantidade+' '+i.sigla+' · '+moeda(i.unitarioCent)+'/'+i.sigla
     return i.movimentoId?linha('despesa:'+i.movimentoId,dataBR(i.compra),sub,'Total do item '+moeda(i.totalCent)):detalhe(dataBR(i.compra)+' · '+sub,'Gratuito')
   }).join('')
 }).join('')
 main.innerHTML=botao('material','Materiais','antes','voltar')+cabecalho(r.nome,r.classe.nome+' · '+unidade.sigla,'cadastrar','Editar material')+`
 <div class="colunas cadastros"><div class="pilha">
 ${r.ativo?botao('comprar','Registrar reposição','adicionar','secundario'):''}
 ${bloco('Histórico de preços',historico||vazio('Nenhuma reposição registrada.'))}</div>
 ${bloco('Duração e reposição',(media?detalhe('Duração média',media.toLocaleString('pt-BR',{maximumFractionDigits:1})+' dias'):'')+
 (previsao?detalhe('Próxima reposição estimada',dataBR(previsao)):'<p>Histórico insuficiente para prever a reposição. Registre dois intervalos de uso comparáveis.</p>')+
 (r.duracaoDias?detalhe('Duração informada',r.duracaoDias+' dias'):'')+(r.nota?detalhe('Observação',r.nota):''))}</div>`
}
