import * as m from '../core/index.mjs'
import {normalizar} from '../dados/operacoes.mjs'
import {alterar,hoje} from './dados.mjs'
import {esc,botao,icone,dataBR} from './elementos.mjs'
import {campo,pegar} from './formulario.mjs'
import {editar,cabecalho,filtrar,linha,bloco,vazio,opcional,nota,detalhe} from './cadastros.mjs'
import {pacote,gerir,situacao} from './pacotes.mjs'

let selecionada
function cadastro(b,confirmar,c){
 editar(c?'Editar cliente':'Nova cliente',`
   ${campo('nome','Nome','text',c?.nome,'required maxlength="120"')}
   ${campo('contato','Telefone ou WhatsApp (opcional)','tel',c?.contato)}
   ${campo('nascimento','Nascimento (opcional)','date',c?.nascimento,'max="'+hoje()+'"')}
   ${nota(c)}<small>O código de identificação é automático.</small>`,
   'Salvar cliente',confirmar,f=>{
     const nome=m.texto(f.nome.value)
     const iguais=b.clientes.filter(x=>x.id!==c?.id&&x.nomeBusca===normalizar(nome))
     if(iguais.length&&!window.confirm('Já existe esse nome em '+iguais.map(x=>x.codigo).join(', ')+'. Manter cadastros separados?'))return
     return [alterar('clientes',{...c,nome,contato:opcional(f.contato.value),nascimento:f.nascimento.value||null,nota:opcional(f.nota.value)})]
   })
}
export function avisos(b,c,contratos){
 const mensagens=[],cfg=b.preferencias[0],dia=hoje()
 if(c.estado!=='ativa')return mensagens
 if(c.nascimento){
   const [,mes,d]=c.nascimento.split('-').map(Number)
   for(const ano of [Number(dia.slice(0,4)),Number(dia.slice(0,4))+1]){
     const data=mes===2&&d===29&&!m.bissexto(ano)&&cfg.diaBissexto==='01-03'?ano+'-03-01':m.ajustar(ano,mes,d)
     const falta=m.diferenca(data,dia)
     if(falta>=0&&falta<=cfg.aniversarioDias)mensagens.push(falta?'Aniversário em '+dataBR(data).slice(0,5):'Aniversário hoje')
   }
 }
 for(const p of contratos){
   const s=situacao(b,p)
   if(s.cancelado||b.contratos.some(x=>x.anteriorId===p.id))continue
   if(s.restantes&&s.vencido)mensagens.push(p.nome+' vencido')
   else if(s.avisarValidade)mensagens.push(p.nome+' vence em '+dataBR(p.validade).slice(0,5))
   if(s.concluido||s.cotas.some(x=>x.limite||x.esgotada))mensagens.push((s.avisarValidade?'Avaliar renovação':'Renovar '+p.nome))
 }
 return mensagens
}
function cartao(b,c,p,moeda){
 const s=situacao(b,p),pagamento=b.movimentos.find(r=>r.contratoId===p.id)
 const limite=m.elegivel(b.movimentos,pagamento.id,b.contratos,b.atendimentos)
 const usos=m.usos(p,b.atendimentos)
 const estado=s.cancelado?'Cancelado':s.concluido?'Concluído':s.vencido?'Vencido':'Ativo'
 const acao=(k,t)=>botao(k+':'+p.id,t,'',k==='usar'?'principal':'')
 return `<article class="card painel bloco">
 <div class="topo"><h2>${esc(p.nome)}</h2><small class="selo">${estado}</small></div>
 <small>${p.codigo} · ${moeda(p.totalCent)} · ${p.validade?'Até '+dataBR(p.validade):'Sem vencimento'}</small>
 ${s.cotas.map((x,i)=>{
   const cota=p.cotas[i]
   const valores=cota.sessoes.map(r=>r.valorCent)
   const porSessao=valores.every(v=>v===valores[0])?' · '+moeda(valores[0])+' por sessão':''
   const utilizados=m.soma(usos.filter(a=>a.servicoId===cota.servicoId).map(a=>a.atribuidoCent))
   const restantes=m.soma(m.livres(cota,usos).map(r=>r.valorCent))
   return `<div class="cota">${detalhe(cota.nome+(cota.cortesia?' · cortesia':''),x.restantes+(x.restantes===1?' restante':' restantes'))}
     <progress max="${x.contratadas}" value="${x.utilizadas}"></progress>
     <small>Usos: ${x.utilizadas} de ${x.contratadas}${porSessao}<br>
     Total atribuído: ${moeda(m.soma(valores))}<br>
     Sessões usadas: ${moeda(utilizados)}<br>
     Sessões restantes: ${moeda(restantes)}</small></div>`
 }).join('')}
 <div class="acoes">
 ${s.restantes&&!s.vencido?acao('usar','Usar sessão'):''}
 ${c.estado==='ativa'?acao('renovar','Renovar'):''}
 ${s.restantes&&p.validade?acao('estender','Prorrogar'):''}
 ${s.restantes?acao('cancelar','Cancelar sessões'):''}
 ${limite?acao('devolver','Devolver até '+moeda(limite)):''}</div></article>`
}

export function clientes(main,b,confirmar,render,moeda){
 const c=pegar(b.clientes,selecionada)
 const contratos=cliente=>b.contratos.filter(p=>p.clienteId===cliente.id).sort((a,b)=>b.criadoEm.localeCompare(a.criadoEm))
 const alerta=x=>avisos(b,x,contratos(x))
 main.onclick=e=>{
   const [k,id]=e.target.closest('button')?.dataset.acao?.split(':')??[]
   if(!k)return
   if(k==='cliente'){selecionada=id;render();window.scrollTo(0,0)}
   if(k==='cadastro')cadastro(b,confirmar,c)
   if(k==='modelo')pacote(b,confirmar)
   if(k==='contratar')pacote(b,confirmar,c)
   if(k==='arquivar'){
     const estado=c.estado==='ativa'?'arquivada':'ativa'
     if(window.confirm(estado==='ativa'?'Reativar esta cliente?':'Arquivar mantendo o histórico?'))
       confirmar(()=>[alterar('clientes',{...c,estado})])
   }
   if(id&&k!=='cliente')gerir(k,b,confirmar,pegar(b.contratos,id),c)
 }
 if(!c){
   const ativas=b.clientes.filter(x=>x.estado==='ativa')
   const comSaldo=b.contratos.filter(p=>situacao(b,p).restantes).length
   const avisadas=ativas.filter(x=>alerta(x).length)
   main.innerHTML=cabecalho('Clientes',ativas.length+(ativas.length===1?' ativa · ':' ativas · ')+comSaldo+(comSaldo===1?' pacote com saldo':' pacotes com saldo'),'cadastro','Nova cliente')+`
   <div class="colunas cadastros"><section class="card painel"><div class="busca"></div><div class="resultados"></div></section>
   <div class="pilha">${bloco('Avisos',avisadas.map(x=>linha('cliente:'+x.id,x.nome,alerta(x).join(' · '),'','tempo')).join('')||vazio('Sem avisos no momento.'))}
   ${bloco('Modelos de pacotes',b.modelos.map(x=>detalhe(x.nome,x.totalCent?moeda(x.totalCent):'A combinar')).join('')+botao('modelo','Novo modelo','adicionar','secundario'))}</div></div>`
   filtrar(main,'Buscar nome ou código','<select aria-label="Situação"><option value="">Todas</option><option value="ativa">Ativas</option><option value="arquivada">Arquivadas</option></select>',(termo,estado)=>
     b.clientes.filter(x=>(!estado||x.estado===estado)&&[x.nomeBusca,x.codigo.toLowerCase()].some(v=>v.includes(termo?normalizar(termo):'')))
     .sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).map(x=>{
       const ativo=contratos(x).find(p=>situacao(b,p).restantes)
       const iniciais=x.nome.split(/\s+/).slice(0,2).map(v=>v[0]).join('').toUpperCase()
       return botao('cliente:'+x.id,`<i>${esc(iniciais)}</i><span>${esc(x.nome)}<small>${x.codigo}</small></span>${x.estado==='arquivada'?'<small>Arquivada</small>':ativo?'<small class="selo">Pacote</small>':''}${icone('depois')}`,'','linha')
     }).join('')||vazio('Nenhuma cliente encontrada.'))
   return
 }
 const ps=contratos(c),visitas=b.atendimentos.filter(a=>a.clienteId===c.id&&a.dataAtendimento).sort((a,b)=>b.dataAtendimento.localeCompare(a.dataAtendimento))
 const origens=b.movimentos.filter(x=>ps.some(p=>p.id===x.contratoId)||b.atendimentos.some(a=>a.id===x.atendimentoId&&a.clienteId===c.id))
 const ms=b.movimentos.filter(x=>origens.includes(x)||origens.some(o=>o.id===x.originalId))
 const i=m.indicadores(ms,visitas,{inicio:'0001-01-01',fim:hoje(),hoje:hoje()})
 const pagamentos=i.realizados.sort((a,b)=>b.efeito.localeCompare(a.efeito))
 main.innerHTML=botao('cliente','Clientes','antes','voltar')+
   cabecalho(c.nome,c.codigo+' · '+c.estado,'cadastro','Editar cliente')+`
   <div class="colunas cadastros"><div class="pilha">
   ${alerta(c).length?`<div class="sinal">${icone('tempo')}${esc(alerta(c).join(' · '))}</div>`:''}
   ${ps.map(p=>cartao(b,c,p,moeda)).join('')}
   ${c.estado==='ativa'?botao('contratar','Contratar pacote','adicionar','secundario'):''}
   ${bloco('Atendimentos',visitas.map(a=>detalhe(a.nomeServico+(a.contratoId?' · pacote':''),dataBR(a.dataAtendimento))).join('')||vazio('Nenhum atendimento realizado.'))}
   </div><div class="pilha">
   ${bloco('Pagamentos',detalhe('Recebido',moeda(i.bruto))+detalhe('Líquido',moeda(i.liquido))+detalhe('Ticket médio por pagamento',moeda(i.ticket))+
     pagamentos.map(x=>detalhe(dataBR(x.efeito)+' · '+x.nomeMeio+' · '+x.tipo,moeda(x.valorCent))).join(''))}
   ${bloco('Cadastro',(c.contato?detalhe('Contato',c.contato):'')+(c.nascimento?detalhe('Nascimento',dataBR(c.nascimento)):'')+
     (c.nota?detalhe('Observação',c.nota):'')+botao('arquivar',c.estado==='ativa'?'Arquivar cliente':'Reativar cliente'))}
   </div></div>`
}
