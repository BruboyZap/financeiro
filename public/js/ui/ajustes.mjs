import {instalacao,atualizacao} from "./instalacao.mjs"
import * as m from '../core/index.mjs'
import {situacao} from './pacotes.mjs'
import {consultar,novoId,solicitarPersistencia} from '../dados/banco.mjs'
import {baixar,lembrete} from '../dados/backup.mjs'
import {alterar,banco,hoje,resumo} from './dados.mjs'
import {editar,linha,bloco,detalhe,valor} from './cadastros.mjs'
import {campo,escolher,dinheiro,opcao} from './formulario.mjs'
import {botao,modal,esc,abrirModal,dataBR,avisar} from './elementos.mjs'
import {avisos} from './clientes.mjs'
import {dados} from './materiais.mjs'
import {seguranca} from './seguranca.mjs'

const tipos={servicos:'Serviços e preços',categorias:'Categorias e subcategorias',meios:'Formas de pagamento',cartoes:'Cartões'}
const selecionar=(k,t,valores,v)=>`<label>${t}<select name="${k}">${Object.entries(valores).map(([id,n])=>opcao(id,n).replace('<option ',id===v?'<option selected ':'<option ')).join('')}</select></label>`
const numero=(k,t,v,min=0,max=365)=>campo(k,t,'number',v,`required min="${min}" max="${max}"`)
function catalogo(b,k,confirmar){
 const ativo=k==='categorias'?'ativa':'ativo'
 abrirModal(tipos[k],botao('adicionar-item','Adicionar','adicionar','principal')+b[k].map(r=>linha('item-'+r.id,r.nome,
  r.paiId?b.categorias.find(c=>c.id===r.paiId)?.nome:r.regra||r.tipo||'',r[ativo]===false?'Inativo':r.baseCent?m.reais(r.baseCent):'')).join(''))
 for(const btn of modal.querySelectorAll('[data-acao^=item-],[data-acao=adicionar-item]'))btn.onclick=()=>{
   const r=b[k].find(x=>btn.dataset.acao==='item-'+x.id)??{id:novoId()}
   const preco=(k,n,v)=>valor(k,esc(n),v?dinheiro(v):'','')
   const meios=b.meios.filter(x=>x.ativo||r.tarifas?.some(t=>t.meioId===x.id))
   let html=campo('nome',k==='cartoes'?'Apelido (sem número ou senha)':'Nome','text',r.nome,'required maxlength="60"')
   if(k==='servicos')html+=preco('base','Preço padrão (R$)',r.baseCent)+'<small>Deixe em branco para usar o padrão ou informar no atendimento.</small>'+meios.map(x=>preco(x.id,x.nome,r.tarifas?.find(t=>t.meioId===x.id)?.precoCent)).join('')
   if(k==='categorias'&&!r.nome)html+=escolher('pai','Categoria superior',b.categorias.filter(c=>!c.paiId&&c.ativa),'Categoria principal')
   if(k==='meios'&&!r.nome)html+=selecionar('tipo','Tipo',{comum:'Comum',credito:'Crédito'})
   if(k==='cartoes')html+='<div class="dupla">'+numero('corte','Dia de corte',r.diaCorte,1,31)+numero('vence','Vencimento',r.diaVencimento,1,31)+'</div>'+selecionar('regra','Debitar na data de',{fechamento:'Fechamento',vencimento:'Vencimento',compra:'Compra'},r.regra)
   editar(tipos[k],html+`<label class="check"><input type="checkbox" name="ativo" ${r[ativo]===false?'':'checked'}> Disponível em novos lançamentos</label><small>Alterações preservam o histórico.</small>`,'Salvar',confirmar,f=>{
     const x={...r,nome:f.nome.value.trim(),[ativo]:f.ativo.checked}
     if(k==='servicos'){
       x.baseCent=f.base.value?m.centavos(f.base.value):null
       x.tarifas=meios.filter(a=>f[a.id].value).map(a=>({meioId:a.id,precoCent:m.centavos(f[a.id].value)}))
     }
     if(k==='categorias')x.paiId=r.paiId||f.pai?.value||null
     if(k==='meios')x.tipo=r.tipo??f.tipo.value
     if(k==='cartoes')Object.assign(x,{diaCorte:+f.corte.value,diaVencimento:+f.vence.value,regra:f.regra.value})
     return [...b.iniciais.filter(a=>a.registro.id!==x.id),alterar(k,x)]
   })
 }
}
function preferencias(p,confirmar){
 const avisos={aniversario:'Aniversários',pacote:'Pacotes',material:'Reposições',conta:'Contas',credito:'Pagamentos',backup:'Backup',atualizacao:'Previsões de contas'}
 const campos={inatividadeMin:'Inatividade (min)',backupDias:'Backup (dias)',aniversarioDias:'Aniversários (dias)',validadeDias:'Validade (dias)',limiteSessoes:'Sessões restantes',materiaisDias:'Materiais (dias)',contasDias:'Contas (dias)'}
 let logo=p.logo
 const form=editar('Salão e preferências',campo('salao','Nome do estabelecimento','text',p.salao,'maxlength="60" placeholder="Studio Heloisa Gama"')+
 campo('imagem','Logo do salão · PNG ou JPEG','file','','accept="image/png,image/jpeg"')+
 '<label class="check"><input type="checkbox" name="original"> Voltar à marca original</label>'+
 selecionar('tema','Aparência',{auto:'Sistema',claro:'Claro',escuro:'Escuro'},p.tema)+
 '<h3>Avisos e segurança</h3><div class="dupla">'+Object.entries(campos).map(([k,t])=>numero(k,t,p[k]??0,['inatividadeMin','backupDias'].includes(k)?1:0)).join('')+'</div>'+
 '<fieldset><legend>Mostrar na central</legend>'+Object.entries(avisos).map(([k,t])=>`<label class="check"><input type="checkbox" name="av-${k}" ${p.silenciados.includes(k)?'':'checked'}>${t}</label>`).join('')+'</fieldset>'+
 selecionar('dia','Aniversário de 29/02 em ano comum',{'28-02':'28 de fevereiro','01-03':'1 de março'},p.diaBissexto),'Salvar',confirmar,f=>{
   const r={...p,salao:f.salao.value.trim()||null,tema:f.tema.value,diaBissexto:f.dia.value}
   if(f.original.checked)r.logo=null
   else if(logo)r.logo=logo
   r.silenciados=[...p.silenciados.filter(k=>!Object.hasOwn(avisos,k)),...Object.keys(avisos).filter(k=>!f['av-'+k].checked)]
   for(const k in campos)r[k]=+f[k].value
   return [alterar('preferencias',r)]
 })
 form.elements.imagem.onchange=async e=>{
   const btn=form.querySelector('.principal')
   btn.disabled=true
   try{
     const file=e.target.files[0]
     if(!['image/png','image/jpeg'].includes(file.type)||file.size>5000000)throw Error()
     const img=await createImageBitmap(file),canvas=document.createElement('canvas')
     const scale=Math.min(1,320/Math.max(img.width,img.height))
     canvas.width=Math.max(1,img.width*scale);canvas.height=Math.max(1,img.height*scale)
     canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
     logo=canvas.toDataURL('image/png')
     img.close()
   }catch{e.target.value='';avisar('Use PNG ou JPEG de até 5 MB.')}
   finally{btn.disabled=false}
 }
}
async function historico(lixo,confirmar){
 const regs=lixo?(await Promise.all(['movimentos','atendimentos','itens','ocorrencias'].map(k=>consultar(banco(),k,{incluirExcluidos:true})))).flat().filter(x=>x.excluidoEm):await consultar(banco(),'historico')
 const lotes=new Map()
 for(const r of regs){
   const id=r.loteId||r.id
   if(!lotes.has(id))lotes.set(id,[])
   lotes.get(id).push(r)
 }
 abrirModal(lixo?'Lixeira':'Histórico de alterações',(lixo?'<p>Recupere em até 30 dias. Sem descarte automático.</p>':'')+'<input type="search" placeholder="Pesquisar"><section></section>')
 const input=modal.querySelector('input')
 input.oninput=()=>{
   const el=modal.querySelector('section')
   el.innerHTML=[...lotes.values()].sort(([a],[b])=>(b.excluidoEm||b.criadoEm).localeCompare(a.excluidoEm||a.criadoEm)).map(grupo=>{
     const r=grupo[0],dia=m.saoPaulo(r.excluidoEm||r.criadoEm)
     const nomes=lixo?grupo.map(x=>x.descricao||x.nomeServico||x.nomeMaterial||x.nome||x.tipo).join(' · '):r.acao+' · '+r.alvos.map(a=>a.loja+' '+a.id.slice(0,8)).join(', ')
     const texto=dataBR(dia)+' · '+nomes
     if(!texto.toLowerCase().includes(input.value.toLowerCase()))return ''
     return '<fieldset>'+esc(texto)+(lixo?m.diferenca(hoje(),dia)<=30?botao(r.loteId,'Recuperar conjunto'):'Prazo encerrado':r.mudancas.map(x=>detalhe(x.campo,(x.antes??'—')+' → '+(x.depois??'—'))).join(''))+'</fieldset>'
   }).join('')||'Nenhum registro.'
   for(const btn of el.querySelectorAll('button'))btn.onclick=()=>{
     const loteId=btn.dataset.acao
     if(confirm('Recuperar estes registros vinculados?'))confirmar(null,novoId(),{id:lotes.get(loteId)[0].id,loteId,recuperar:true})
   }
 }
 input.oninput()
}
function privacidade(b,confirmar){
 abrirModal('Dados pessoais','<p>Corrija informações na ficha em Clientes. Exporte apenas para a titular. A anonimização do cadastro mantém vínculos financeiros e não remove textos de outros registros nem backups antigos.</p>'+escolher('cliente','Cliente',b.clientes.map(c=>({...c,nome:c.nome+' · '+c.codigo})))+(b.clientes.length?botao('titular','Exportar dados')+botao('anon','Anonimizar cadastro'):'Sem clientes.'))
 const cliente=()=>b.clientes.find(x=>x.id===modal.querySelector('select').value)
 if(!b.clientes.length)return
 modal.querySelector('[data-acao=titular]').onclick=()=>{
   const c=cliente(),contratos=b.contratos.filter(x=>x.clienteId===c.id),atendimentos=b.atendimentos.filter(x=>x.clienteId===c.id)
   const ids=new Set([...contratos,...atendimentos].map(x=>x.id))
   const pagos=b.movimentos.filter(x=>ids.has(x.contratoId)||ids.has(x.atendimentoId))
   const movimentos=[...pagos,...b.movimentos.filter(x=>pagos.some(y=>y.id===x.originalId))]
   if(confirm('Salvar dados pessoais sem criptografia?'))baixar(new File([JSON.stringify({cliente:c,contratos,atendimentos,movimentos})],'Titular.json',{type:'application/json'}))
 }
 modal.querySelector('[data-acao=anon]').onclick=()=>{
   const c=cliente()
   if(c.estado!=='arquivada')return avisar('Arquive a cliente primeiro.')
   if(confirm('Remover permanentemente nome, contato, nascimento e nota deste cadastro? Verifique antes a obrigação de retenção.'))confirmar(()=>[alterar('clientes',{...c,nome:'Cliente '+c.codigo,nascimento:null,contato:null,nota:null})])
 }
}
export async function central(b,confirmar){
 const p=b.preferencias[0],itens=[],dia=hoje()
 const add=(tipo,r,texto)=>{
   if(p.silenciados.includes(tipo))return
   const item=itens.find(x=>x.tipo===tipo&&x.alvoId===r.id)
   if(item)item.texto+=' · '+texto
   else itens.push({tipo,alvoId:r.id,ciclo:dia,texto})
 }
 for(const c of b.clientes){
   for(const t of avisos(b,c,[]))add('aniversario',c,c.nome+' · '+t)
   for(const x of b.contratos.filter(x=>x.clienteId===c.id))
     for(const t of avisos(b,{...c,nascimento:null},[x])){
       const status=situacao(b,x)
       add('pacote',x,c.nome+' · '+t+' · Total restante '+status.restantes+' · '+status.cotas.map((a,i)=>x.cotas[i].nome+' '+a.restantes).join(', '))
     }
 }
 for(const r of b.materiais)if(r.ativo&&dados(b,r).alerta)add('material',r,'Reposição · '+r.nome)
 const painel=resumo(b,'mes',m.somarDias(dia,p.contasDias??0))
 for(const r of painel.pendencias)if(painel.data(r)<=m.somarDias(dia,p.contasDias??0)){
   const o=painel.contas.find(x=>x.id===r.id)
   add(o?.rev?'conta':o?'atualizacao':'credito',o?.rev?o:o?b.base[0]:r,(painel.data(r)<dia?'Em atraso · ':'')+(r.descricao||o?.nome||'Pagamento')+' · '+dataBR(painel.data(r)))
 }
 if((await lembrete(banco())).lembrar)add('backup',b.base[0],'Faça uma cópia dos dados.')
 const espaco=await navigator.storage?.estimate?.().catch(()=>null)
 if(espaco?.quota&&espaco.usage>=espaco.quota*0.9)add('armazenamento',b.base[0],'Pouco espaço disponível. Faça uma cópia externa.')
 const vistos=await consultar(banco(),'avisos')
 abrirModal('Central de avisos',itens.map(({tipo,alvoId,ciclo,texto},i)=>linha('visto'+i,texto,vistos.some(x=>x.tipo===tipo&&x.alvoId===alvoId&&x.ciclo===ciclo)?'Visto hoje':'Marcar como visto')).join('')||'Nenhum aviso hoje.')
 if(atualizacao())modal.querySelector(".topo").insertAdjacentHTML("afterend","<p data-pwa>"+atualizacao()+"</p>")
 modal.querySelector('[role=alert]').insertAdjacentHTML('beforebegin','<p>Armazenamento local · '+(espaco?.quota?Math.ceil(espaco.usage/1048576)+' MB usados de aproximadamente '+Math.floor(espaco.quota/1048576)+' MB':'estimativa indisponível')+'</p>'+botao('persistir','Solicitar armazenamento persistente'))
 modal.querySelector('[data-acao=persistir]').onclick=async e=>{
   const btn=e.currentTarget
   btn.textContent=await solicitarPersistencia()?'Persistência concedida. Mantenha backups.':'Não concedida. Mantenha backups.'
 }
 itens.forEach(({tipo,alvoId,ciclo},i)=>{
   const btn=modal.querySelector('[data-acao=visto'+i+']')
   if(btn.textContent.includes('Visto hoje'))btn.disabled=true
   else btn.onclick=()=>confirmar(()=>[alterar('avisos',{tipo,alvoId,ciclo,vistoEm:new Date().toISOString()})])
 })
}
export function ajustes(main,b,confirmar,render){
 const p=b.preferencias[0]
 const lista=obj=>Object.entries(obj).map(([k,n])=>linha('cfg-'+k,n,'','',({servicos:'ticket',categorias:'lista',meios:'entrada',cartoes:'cartao',preferencias:'ajustes',instalar:'adicionar',central:'tempo',dados:'clientes',historico:'data',lixo:'caixa'})[k])).join('')
 main.innerHTML=`<div class="boas"><div><h1>Configurações</h1><p>${esc(p.salao||'Studio Heloisa Gama')}</p></div></div>
 <div class="colunas cadastros"><div class="pilha">${bloco('Meu salão',lista({preferencias:'Salão e preferências',...tipos}))}
 ${bloco('Organização',lista({instalar:'Instalação e uso offline',central:'Central de avisos',lixo:'Lixeira',historico:'Histórico de alterações',dados:'Dados pessoais'}))}</div>
 ${bloco('Backup e segurança','<div id="seg"></div>')}</div>`
 seguranca(main.querySelector('#seg'),b,render)
 main.onclick=e=>{
   const k=e.target.closest('button')?.dataset.acao?.slice(4)
   if(Object.hasOwn(tipos,k))catalogo(b,k,confirmar)
   if(k==='preferencias')preferencias(p,confirmar)
   if(k==='instalar')instalacao()
   if(k==='central')central(b,confirmar)
   if(k==='lixo'||k==='historico')historico(k==='lixo',confirmar)
   if(k==='dados')privacidade(b,confirmar)
 }
}
