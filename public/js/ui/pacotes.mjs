import * as m from '../core/index.mjs'
import {novoId} from '../dados/banco.mjs'
import {alterar,hoje} from './dados.mjs'
import {botao,esc,modal} from './elementos.mjs'
import {campo,escolher,dinheiro,ativos,pegar} from './formulario.mjs'
import {editar,valor,nota,opcional,repetidor} from './cadastros.mjs'

export function situacao(b,p){
 const cfg=b.preferencias[0]
 return m.situacao(p,b.atendimentos,hoje(),cfg.limiteSessoes,cfg.validadeDias)
}

export function pacote(b,confirmar,cliente,anterior){
 const modelo=!cliente
 const modelos=ativos(b.modelos)
 const titulo=modelo?'Novo modelo':anterior?'Renovar pacote':'Contratar pacote'
 const servicos=ativos(b.servicos)
 const form=editar(titulo,`
 ${modelo?'':`<p>${esc(cliente.nome)} · ${cliente.codigo}</p>
 ${anterior?'':escolher('modelo','Modelo',modelos,'Personalizado')}
 ${escolher('meio','Forma de pagamento',ativos(b.meios))}`}
 ${campo('nome','Nome do pacote','text',anterior?.nome,'required maxlength="120"')}
 <div class="linhas"></div>${botao('mais-linha','Adicionar serviço','adicionar')}
 ${valor('total',modelo?'Preço sugerido (R$, opcional)':'Total recebido (R$)',anterior?dinheiro(anterior.totalCent):'',modelo?'':'required')}
 ${modelo?'':`<div class="dupla">${campo('data','Contratação','date',hoje(),'required max="'+hoje()+'"')}
 ${campo('pagamento','Pagamento','date',hoje(),'required max="'+hoje()+'"')}</div>
 ${campo('validade','Validade (opcional)','date')}${nota()}`}
 `,modelo?'Salvar modelo':'Conferir e contratar',confirmar,f=>{
   const componentes=[...form.querySelectorAll('fieldset')].map(({elements:x})=>{
     const servicoId=x.servico.value,quantidade=Number(x.qtd.value)
     if(modelo)return {servicoId,quantidade}
     const cortesia=x.cortesia.checked
     return {servicoId,quantidade,nome:pegar(servicos,servicoId).nome,cortesia,
       precoCent:cortesia?0:m.centavos(x.preco.value)}
   })
   const n=m.validarModelo({ativo:true,componentes})
   const nome=m.texto(f.nome.value),totalCent=f.total.value?m.centavos(f.total.value):null
   if(modelo)return [...b.iniciais,alterar('modelos',{nome,componentes,totalCent})]
   m.exigir(componentes.some(c=>!c.cortesia),'CORTESIA')
   const p={id:novoId(),clienteId:cliente.id,cotas:componentes,totalCent,contratacao:f.data.value,validade:f.validade.value||null}
   const args=[p,{id:novoId(),meioId:f.meio.value,pagamento:f.pagamento.value},Array.from({length:n},()=>novoId())]
   const venda=anterior?m.renovar(anterior,...args):m.contratar(...args)
   const linhas=venda.contrato.cotas.map(c=>c.quantidade+' × '+c.nome+' · '+(c.cortesia?'Cortesia':m.reais(m.soma(c.sessoes.map(s=>s.valorCent)))))
   if(!window.confirm([cliente.nome+' · '+nome,...linhas,'Receber '+m.reais(totalCent)+' uma única vez?'].join('\n')))return
   const contrato={...venda.contrato,nome,nota:opcional(f.nota.value),modeloId:anterior?.modeloId??(f.modelo?.value||null)}
   return [...b.iniciais,alterar('contratos',contrato),alterar('movimentos',venda.movimento)]
 })
 const f=form.elements
 function sugerir(x){
   const s=pegar(servicos,x.servico.value)
   x.preco.value=s?.baseCent||s?.tarifas?.some(t=>t.meioId===f.meio.value)?dinheiro(m.preco(s,f.meio.value)):''
 }
 const inserir=repetidor(form,()=>`
   ${escolher('servico','Serviço',servicos)}
   <div class="dupla">${campo('qtd','Sessões','number',1,'min="1" required')}
   ${modelo?'':valor('preco','Referência (R$)')}</div>
   ${modelo?'':'<label class="check"><input type="checkbox" name="cortesia">Cortesia</label>'}`,()=>{
     if(modelo)return
     const x=form.querySelector('fieldset:last-child')?.elements
     if(x&&!x.preco.value)sugerir(x)
   })
 function preencher(itens){
   form.querySelector('.linhas').replaceChildren()
   for(const item of itens){
     inserir()
     const x=form.querySelector('fieldset:last-child').elements
     x.servico.value=item.servicoId
     x.qtd.value=item.quantidade
     if(item.precoCent!=null)x.preco.value=dinheiro(item.precoCent)
     else sugerir(x)
     x.cortesia.checked=x.preco.disabled=!!item.cortesia
   }
 }
 if(anterior)preencher(anterior.cotas)
 else inserir()
 form.onchange=e=>{
   if(modelo)return
   const x=e.target.closest('fieldset')?.elements
   if(e.target.name==='modelo'){
     const escolhido=pegar(modelos,f.modelo.value)
     f.nome.value=escolhido?.nome??''
     f.total.value=escolhido?.totalCent?dinheiro(escolhido.totalCent):''
     preencher(escolhido?.componentes??[])
     if(!escolhido)inserir()
   }
   if(e.target.name==='servico')sugerir(x)
   if(e.target.name==='meio')form.querySelectorAll('fieldset').forEach(l=>sugerir(l.elements))
   if(e.target.name==='cortesia')x.preco.disabled=x.cortesia.checked
 }
}

export function usar(b,confirmar,p,servicoId,data=hoje()){
 const livres=situacao(b,p).cotas.filter(c=>c.restantes).map(c=>({id:c.servicoId,
   nome:p.cotas.find(x=>x.servicoId===c.servicoId).nome+' · '+c.restantes+(c.restantes===1?' restante':' restantes')}))
 const form=editar('Usar sessão',`<p>${esc(pegar(b.clientes,p.clienteId).nome)} · ${esc(p.nome)}</p>
   ${escolher('servico','Serviço',livres)}
   ${campo('dia','Data do atendimento','date',data,'required min="'+p.contratacao+'" max="'+hoje()+'"')}
   <small>Já pago no pacote. Esta sessão não gera nova receita.</small>`,'Confirmar sessão',confirmar,
   f=>[alterar('atendimentos',m.utilizar(p,b.atendimentos,{id:novoId(),clienteId:p.clienteId,
     servicoId:f.servico.value,dataAtendimento:f.dia.value}))])
 if(servicoId)form.elements.servico.value=servicoId
}

export function gerir(acao,b,confirmar,p,cliente){
 const pagamento=b.movimentos.find(r=>r.contratoId===p.id)
 const teto=contrato=>m.elegivel(b.movimentos,pagamento.id,b.contratos.map(x=>x.id===p.id?contrato:x),b.atendimentos)
 if(acao==='renovar')return pacote(b,confirmar,cliente,p)
 if(acao==='usar')return usar(b,confirmar,p)
 if(acao==='estender')return editar('Prorrogar validade',campo('fim','Nova validade','date','','required min="'+m.somarDias(p.validade,1)+'"'),
   'Prorrogar',confirmar,f=>[alterar('contratos',m.prorrogar(p,f.fim.value))])
 if(acao==='devolver')return editar('Devolver pagamento',`
   <p>Limite disponível · ${m.reais(teto(p))}</p>${valor('valor','Devolução (R$)',dinheiro(teto(p)))}
   ${escolher('meio','Meio de devolução',ativos(b.meios))}
   ${campo('dia','Data','date',hoje(),'required max="'+hoje()+'" min="'+pagamento.pagamento+'"')}`,
   'Confirmar devolução',confirmar,f=>[alterar('movimentos',m.reverter(b.movimentos,
     {id:novoId(),originalId:pagamento.id,valorCent:m.centavos(f.valor.value),meioId:f.meio.value,
      pagamento:f.dia.value,confirmado:true},b.contratos,b.atendimentos))])
 if(acao==='cancelar'){
   const livres=p.cotas.flatMap(c=>m.livres(c,m.usos(p,b.atendimentos)).map((s,i)=>
     `<label class="check"><input type="checkbox" name="direito" value="${s.id}" checked>${esc(c.nome)} · ${i+1} · ${m.reais(s.valorCent)}</label>`))
   const cancelar=()=>m.cancelarContrato(p,b.atendimentos,new Date().toISOString(),
     [...modal.querySelectorAll('[name=direito]:checked')].map(x=>x.value))
   const form=editar('Cancelar sessões',`<p>Selecione as sessões livres. A devolução é feita separadamente.</p>${livres.join('')}<output></output>`,
     'Confirmar cancelamento',confirmar,()=>[alterar('contratos',cancelar())])
   form.onchange=()=>{form.querySelector('output').textContent=form.querySelector(':checked')?'Devolução disponível após cancelar · '+m.reais(teto(cancelar())):'Selecione uma sessão.'}
   form.onchange()
 }
}
