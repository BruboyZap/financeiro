import {consultas} from './consultas.mjs'
import {ajustes,central} from './ajustes.mjs'
import {proteger,intervalo} from './seguranca.mjs'
import {usar} from './pacotes.mjs'
import {clientes} from './clientes.mjs'
import {materiais} from './materiais.mjs'
import * as m from '../core/index.mjs'
import {novoId} from '../dados/banco.mjs'
import {carregar,alterar,salvar,resumo,hoje} from './dados.mjs'
import {icone,esc,dataBR,botao,abrirModal,modal,avisar,erro} from './elementos.mjs'
import {formulario} from './formulario.mjs'

const $=s=>document.querySelector(s)
const areas={inicio:'Início',lista:'Lançamentos',consulta:'Consultas',clientes:'Clientes',caixa:'Materiais',ajustes:'Configurações'}
const principal=$('main'),tema=$('#tema')
let b,painel,area='inicio',tipo='mes',referencia=hoje(),oculto=false,ocupado=false
const moeda=n=>oculto?'••••':m.reais(n)
const nomeData=(d,opts)=>new Date(d+'T12:00:00Z').toLocaleDateString('pt-BR',{...opts,timeZone:'UTC'})
const inicial=s=>s.charAt(0).toUpperCase()+s.slice(1)
const curta=d=>d?dataBR(d).slice(0,5):'—'
const escuro=()=>document.documentElement.dataset.tema==='escuro'
function aplicarTema(){
 const {tema:t,logo,salao}=b.preferencias[0]
 intervalo(b.preferencias[0].inatividadeMin)
 const marca=$('header img')
 if(logo&&!$('#marca-lume')){
   const lume=document.createElement('span')
   lume.id='marca-lume'
   lume.textContent='Lume'
   marca.before(lume)
 }
 if(!logo)$('#marca-lume')?.remove()
 marca.classList.toggle('personalizada',!!logo)
 marca.src=logo||'./img/marcas.svg'
 marca.alt=logo?salao||'Logotipo do salão':'Lume — Controle Financeiro | Studio Heloisa Gama'
 document.documentElement.dataset.tema=t==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro'):t
 tema.innerHTML=icone(escuro()?'sol':'lua')
 tema.title=escuro()?'Usar tema claro':'Usar tema escuro'
}
function navegacao(){
 const item=k=>botao('area-'+k,areas[k],k,k===area?'ativo':'')
 $('#lateral').innerHTML=Object.keys(areas).map(item).join('')
 $('#local').innerHTML=icone('cadeado')+'Dados neste dispositivo'
 $('#inferior').innerHTML=item('inicio')+botao('novo','Lançar','adicionar',area==='lista'?'ativo':'')+
   item('consulta')+botao('mais','Mais','mais',['clientes','caixa','ajustes'].includes(area)?'ativo':'')
}
function filtros(){
 const {inicio,fim}=painel.filtro
 const periodo=tipo==='mes'?inicial(nomeData(inicio,{month:'long',year:'numeric'})):tipo==='dia'?dataBR(inicio):curta(inicio)+' – '+dataBR(fim)
 return `<div class="filtros"><div class="segmento">${['dia','semana','mes'].map((k,i)=>botao(k,['Dia','Semana','Mês'][i],'',tipo===k?'ativo':'')).join('')}</div>
 <div class="datas"><button aria-label="Período anterior" data-acao="antes">${icone('antes')}</button>
 ${botao('calendario',periodo,'data')}<button aria-label="Próximo período" data-acao="depois">${icone('depois')}</button></div></div>`
}
function cartoes(){
 const i=painel.indicadores
 const numero=(k,t,v)=>`<section class="card metrica"><i>${icone(k)}</i><div>${t}<strong>${v}</strong></div></section>`
 return `<div class="resumo"><section class="card saldo"><div>Saldo do período<button aria-label="${oculto?'Mostrar':'Ocultar'} valores" data-acao="olho">${icone(oculto?'oculto':'olho')}</button></div>
 <strong>${moeda(i.saldo)}</strong>
 <div class="valores"><span><i class="verde">${icone('entrada')}</i>Receitas<b>${moeda(i.bruto)}</b></span><span><i class="vermelho">${icone('saida')}</i>Despesas<b>${moeda(i.despesas)}</b></span></div></section>
 ${numero('clientes','Atendimentos',i.atendimentos)}${numero('ticket','Ticket médio',moeda(i.ticket))}</div>`
}
const visita=r=>b.atendimentos.find(a=>a.id===r.atendimentoId)
const conta=r=>painel.contas.find(o=>o.id===r.id)
const nome=r=>visita(r)?.nomeServico??conta(r)?.nome??r.descricao??({pacote:'Pacote',devolucao:'Devolução',estorno:'Estorno'}[r.tipo]??'Receita')
const status=r=>r.estado==='previsto'?r.tipo==='despesa'?'A pagar':'A receber':m.pendente(r,hoje())?'Crédito pendente':''
function linha(r){
 const entrada=r.valorCent>0,d=painel.data(r)
 const meio=r.nomeMeio??b.meios.find(x=>x.id===r.meioId)?.nome
 const cliente=b.clientes.find(x=>x.id===visita(r)?.clienteId)
 const detalhe=[cliente?.nome,meio,d===hoje()?'Hoje':curta(d),status(r)].filter(Boolean).join(' · ')
 return `<button class="linha" data-acao="ver-${r.id}"><i class="${entrada?'verde':'vermelho'}">${icone(entrada?'entrada':'saida')}</i>
 <span>${esc(nome(r))}<small>${esc(detalhe)}</small></span>
 <b class="${entrada?'positivo':'negativo'}">${oculto?'••••':(entrada?'+ ':'− ')+moeda(Math.abs(r.valorCent))}</b>${icone('depois')}</button>`
}
const vazio='<p class="vazio">Nenhum lançamento neste período.</p>'
function grupo(k){
 return painel.pendencias.filter(r=>k==='cartao'?m.pendente(r,hoje()):r.estado==='previsto'&&(k==='lista')===(r.tipo==='despesa'))
}
function pendencias(){
 const grupos=[['cartao','Compras no crédito'],['tempo','A receber'],['lista','Contas a pagar']]
 return `<section class="card painel pendencias"><div class="topo"><h2>Pendências</h2>${botao('avisos','Avisos','tempo','link')}</div>
 ${grupos.map(([k,label])=>{
 const itens=grupo(k)
 const valor=Math.abs(m.total(itens))
 return `<button data-acao="pend-${k}" ${itens.length?'':'disabled'} class="linha"><i>${icone(k)}</i><span>${label}<small>${itens.length?'Próx. '+curta(painel.data(itens[0])):'Sem pendências'}</small></span><b>${moeda(valor)}</b>${icone('depois')}</button>`
 }).join('')}<small>Inclui pendências de outros períodos.</small></section>`
}
function recorrencias(){
 const series=b.series.filter(s=>s.ativa)
 if(!series.length)return ''
 return `<section class="card painel recorrentes"><h2>Despesas recorrentes</h2>${series.map(s=>
   botao('serie-'+s.id,`<span>${esc(s.nome)}<small>${s.frequencia} · desde ${dataBR(s.inicio)}</small></span><b>${moeda(s.previstoCent)}</b>${icone('depois')}`,'','linha')).join('')}</section>`
}
function editarSerie(s){
 abrirModal('Editar recorrência',`<form>
 <label>Descrição<input required maxlength="120" name="nome" value="${esc(s.nome)}"></label>
 <label>Valor previsto (R$)<input name="valor" required inputmode="decimal" value="${m.reais(s.previstoCent).slice(3)}"></label>
 <label>Fim da repetição<input type="date" min="${s.inicio}" name="fim" value="${s.fim??''}"></label>
 <small>As alterações valem para as próximas previsões. Contas já registradas e pagamentos são preservados.</small>
 <button class="principal">Salvar recorrência</button></form>`)
 const op=novoId()
 modal.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const f=e.target.elements
   confirmar(()=>[alterar('series',{...s,nome:m.texto(f.nome.value),previstoCent:m.centavos(f.valor.value),fim:f.fim.value||null})],op)
 }
}
function render(){
 aplicarTema()
 navegacao()
 principal.onclick=null
 if(area==='clientes')return clientes(principal,b,confirmar,render,moeda)
 if(area==='caixa')return materiais(principal,b,confirmar,render,moeda,detalhes)
 const inicio=area==='inicio'
 if(area==='consulta')return consultas(principal,b,moeda)
 if(area==='ajustes')return ajustes(principal,b,confirmar,render)
 painel=resumo(b,tipo,referencia)
 const titulo=inicio?esc(b.preferencias[0].salao||'Olá, Heloisa.'):'Lançamentos'
 const subtitulo=inicio?inicial(nomeData(hoje(),{weekday:'long',day:'numeric',month:'long',year:'numeric'})):'Histórico financeiro'
 principal.innerHTML=`<div class="boas"><div><h1>${titulo}</h1><p>${subtitulo}</p></div>
 ${botao('novo','<span>Novo lançamento</span>','adicionar','principal novo')}</div>
 ${filtros()}${inicio?cartoes():''}
 <div class="colunas"><section class="card painel"><div class="topo"><h2>${inicio?'Últimos lançamentos':'Histórico'}</h2>
 ${inicio?botao('area-lista','Ver todos','seta','link'):''}</div>
 ${painel.lista.slice(0,inicio?5:undefined).map(linha).join('')||vazio}</section>${pendencias()}</div>${inicio?'':recorrencias()}`
 $('.novo').setAttribute('aria-label','Novo lançamento')
}

async function confirmar(montar,op,lixeira){
 if(ocupado)return
 ocupado=true
 try{
   const alteracoes=montar?.()
   if(montar&&!alteracoes)return
   await salvar(b,alteracoes,op,lixeira)
   modal.close()
   try{b=await carregar();render();avisar(lixeira?.recuperar?'Registros recuperados.':lixeira?'Lançamento movido para a lixeira.':'Alterações salvas.')}
   catch{principal.textContent='Dados salvos. Recarregue a página para atualizar o painel.'}
 }catch(e){erro(e)}
 finally{ocupado=false}
}
function detalhes(r){
 const o=conta(r),a=visita(r),pendente=status(r)
 const simples=r.estado!=='cancelado'&&['avulso','outra','despesa'].includes(r.tipo)&&!r.origem&&!r.ocorrenciaId&&!o&&
   !b.itens.some(x=>x.movimentoId===r.id)&&!b.movimentos.some(x=>x.originalId===r.id)
 const linhas=b.itens.filter(i=>i.movimentoId===r.id)
 const info=[...linhas.map(i=>[i.nomeMaterial,i.quantidade+' '+i.sigla+' · '+moeda(m.custo(i))]),['Situação',pendente||'Confirmado'],['Serviço',a?.nomeServico],['Atendimento',a?.dataAtendimento&&dataBR(a.dataAtendimento)],
   ['Cliente',b.clientes.find(x=>x.id===a?.clienteId)?.nome],['Categoria',r.classe?.nome],['Subcategoria',r.classe?.subnome],
   ['Meio',r.nomeMeio],['Cartão',r.ciclo?.nome],['Compra',r.compra&&dataBR(r.compra)],['Efeito',r.efeito&&dataBR(r.efeito)],
   ['Previsto',r.recebimentoPrevisto&&dataBR(r.recebimentoPrevisto)],['Vencimento',o&&dataBR(o.vencimento)],['Observação',r.nota]]
 const op=novoId()
 abrirModal('Lançamento',`<h3>${esc(nome(r))} · ${moeda(r.valorCent)}</h3>
 ${info.filter(x=>x[1]).map(([k,v])=>`<p class="detalhe">${k}<b>${esc(v)}</b></p>`).join('')}
 ${r.estado==='previsto'?`<form>${o?`<label>Valor pago (R$)<input name="valor" inputmode="decimal" required value="${m.reais(o.previstoCent).slice(3)}"></label>`:''}
 <label>Data ${o?'do pagamento':'do recebimento'}<input required name="dia" type="date" max="${hoje()}" value="${hoje()}"></label>
 <button class="principal">Confirmar ${o?'pagamento':'recebimento'}</button></form>`:''}
 ${simples?`<div class="dupla">${botao('editar','Editar')}${botao('duplicar','Duplicar')}</div>`:''}
 ${simples||r.ocorrenciaId||o?.rev?botao('excluir','Mover para a lixeira','','negativo'):''}`)
 const form=modal.querySelector('form')
 if(form)form.onsubmit=e=>{
   e.preventDefault()
   confirmar(()=>{
     const pagamento=form.elements.dia.value
     if(!o)return [alterar('movimentos',m.confirmarRecebimento(r,pagamento))]
     const cartao=b.cartoes.find(c=>c.id===o.cartaoId)
     const mov=m.quitar(o,b.movimentos,{id:novoId(),cartao,pagamento,valorCent:m.centavos(form.elements.valor.value)})
     return [...(o.rev?[]:[alterar('ocorrencias',o)]),alterar('movimentos',mov)]
   },op)
 }
 for(const acao of ['editar','duplicar','excluir']){
   const btn=modal.querySelector('[data-acao='+acao+']')
   if(btn)btn.onclick=()=>{
     if(acao!=='excluir')return formulario(b,confirmar,r,acao==='duplicar')
     abrirModal('Mover para a lixeira?',`<p>${esc(nome(r))} · ${moeda(r.valorCent)}</p><p>${a?'O atendimento e o recebimento serão removidos juntos.':r.ocorrenciaId?'A conta voltará a ficar pendente.':'O registro sairá do período.'}</p><div class="dupla">${botao('fechar','Cancelar')}${botao('sim','Excluir','','principal')}</div>`)
     $('[data-acao=sim]').onclick=()=>confirmar(null,op,{id:r.id,loteId:novoId()})
   }
 }
}

tema.onclick=()=>b&&confirmar(()=>[alterar('preferencias',{...b.preferencias[0],tema:escuro()?'claro':'escuro'})])
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-acao]')?.dataset.acao
 if(k==='fechar')return modal.close()
 if(!k||!b||ocupado)return
 if(k.startsWith('usar-pacote:')){
   const f=modal.querySelector('form').elements
   return usar(b,confirmar,b.contratos.find(p=>p.id===k.split(':')[1]),f.servico.value,f.data.value)
 }
 if(k==='avisos')return central(b,confirmar)
 if(k==='novo')return formulario(b,confirmar)
 if(k==='mais')return abrirModal('Mais',['lista','clientes','caixa','ajustes'].map(x=>botao('area-'+x,areas[x],x,'menu')).join(''))
 if(k.startsWith('serie-'))return editarSerie(b.series.find(s=>s.id===k.slice(6)))
 if(k.startsWith('ver-'))return detalhes([...painel.lista,...painel.pendencias].find(r=>r.id===k.slice(4)))
 if(k.startsWith('pend-')){
   const itens=grupo(k.slice(5))
   return abrirModal('Pendências',itens.map(linha).join(''))
 }
 if(k==='calendario'){
   abrirModal('Escolher período',`<form><label>Data de referência<input type="date" required value="${referencia}"></label><button class="principal">Aplicar</button></form>${botao('hoje','Voltar a hoje')}`)
   modal.querySelector('form').onsubmit=e=>{e.preventDefault();referencia=modal.querySelector('input').value;modal.close();render()}
   return
 }
 if(k==='hoje'){modal.close();referencia=hoje()}
 else if(k.startsWith('area-')){modal.close();area=k.slice(5);window.scrollTo(0,0)}
 else if(k==='olho')oculto=!oculto
 else if(['dia','semana','mes'].includes(k))tipo=k
 else if(['antes','depois'].includes(k)){
   const passo=k==='antes'?-1:1
   referencia=tipo==='mes'?m.deslocarMes(referencia,passo):m.somarDias(referencia,passo*(tipo==='dia'?1:7))
 }else return
 render()
})

async function iniciar(){
 try{const dados=await carregar();if(!await proteger(dados,iniciar))return;b=dados;render()}
 catch{principal.textContent='Não foi possível abrir os dados. Feche outras abas do Lume e recarregue a página.'}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&b&&!modal.open&&!ocupado&&area!=='consulta')iniciar()})
iniciar()
