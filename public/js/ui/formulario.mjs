import * as m from '../core/index.mjs'
import {novoId} from '../dados/banco.mjs'
import {hoje,alterar} from './dados.mjs'
import {esc,abrirModal,modal,dataBR,botao} from './elementos.mjs'

const campo=(nome,label,tipo,valor='',extra='')=>`<label>${label}<input type="${tipo}" name="${nome}" value="${esc(valor)}" ${extra}></label>`
const opcao=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`
const escolher=(nome,label,lista,vazio='')=>`<label>${label}<select name="${nome}" ${vazio?'':'required'}>${vazio?opcao('',vazio):''}${lista.map(x=>opcao(x.id,x.nome)).join('')}</select></label>`
const dinheiro=v=>m.reais(Math.abs(v)).slice(3)
const ativos=(lista,id)=>lista.filter(x=>x.id===id||x.ativo!==false&&x.ativa!==false&&(!x.estado||x.estado==='ativa'))
const pegar=(lista,id)=>lista.find(x=>x.id===id)

export function formulario(b,confirmar,origem=null,duplicar=false,tipo=origem?.tipo??'avulso'){
 const original=duplicar?null:origem
 const visita=pegar(b.atendimentos,origem?.atendimentoId)
 const gasto=tipo==='despesa',avulso=tipo==='avulso',dia=hoje()
 const data=original?.compra??(original&&visita?.dataAtendimento)??original?.pagamento??dia
 const recebido=original?.estado!=='previsto'
 const cartoes=ativos(b.cartoes,origem?.cartaoId)
 const abas=[['avulso','Atendimento'],['despesa','Despesa'],['outra','Outra receita']]
 const op=novoId()
 abrirModal(original?'Editar lançamento':duplicar?'Duplicar lançamento':'Novo lançamento',`
 <form>
 ${origem?'':`<div class="segmento">${abas.map(([k,l])=>botao('tipo-'+k,l,'',tipo===k?'ativo':'')).join('')}</div>`}
 ${avulso?escolher('servico','Serviço',ativos(b.servicos,visita?.servicoId))+
   escolher('cliente','Cliente (opcional)',ativos(b.clientes,visita?.clienteId).map(c=>({...c,nome:c.nome+' · '+c.codigo})),'Sem identificação'):
   campo('descricao','Descrição','text',origem?.descricao,'required maxlength="120" placeholder="Descrição do lançamento"')}
 ${avulso&&!origem?'<div id="pacotes" hidden></div>':''}
 ${gasto?`<div class="dupla">${escolher('categoria','Categoria',ativos(b.categorias,origem?.classe?.categoriaId).filter(c=>!c.paiId))}
 ${escolher('sub','Subcategoria',[],'Sem subcategoria')}</div>`:''}
 <div class="dupla">${escolher('meio','Pagamento',ativos(b.meios,origem?.meioId))}
 ${campo('valor','Valor (R$)','text',origem?dinheiro(origem.valorCent):'','required inputmode="decimal" placeholder="0,00"')}</div>
 ${gasto?camposCartao(cartoes):`<label class="check"><input type="checkbox" name="pago" ${recebido?'checked':''} ${original&&recebido?'disabled':''}>Recebimento confirmado</label>`}
 <div class="dupla">
 ${gasto||avulso?campo('data',gasto?'Data da compra':'Atendimento','date',data,'required'):''}
 ${gasto?'':campo('pagamento','<span id="rotulo">Recebimento</span>','date',original?.pagamento??original?.recebimentoPrevisto??dia,'required')}</div>
 ${gasto?`<small id="efeito"></small>${original?'':`<label class="check"><input type="checkbox" name="repetir">Despesa recorrente</label>
 <section id="serie"><div class="dupla"><label>Repetição<select name="frequencia">${['mensal','semanal','anual'].map(t=>opcao(t,t)).join('')}</select></label>
 ${campo('fim','Fim (opcional)','date')}</div><small>A primeira data gera uma conta a pagar. Confirme o pagamento em Pendências.</small></section>`}`:''}
 ${campo('nota','Observação (opcional)','text',origem?.nota,'maxlength="120" placeholder="Adicionar uma observação"')}
 <button class="principal">Salvar lançamento</button>
 </form>`)
 const form=modal.querySelector('form'),f=form.elements
 for(const [k,v] of Object.entries({servico:visita?.servicoId,cliente:visita?.clienteId,meio:origem?.meioId,categoria:origem?.classe?.categoriaId,cartao:origem?.cartaoId}))
   if(f[k]&&v)f[k].value=v
 const idCartao=novoId()
 const cartao=()=>lerCartao(f,cartoes,idCartao)
 const credito=()=>gasto&&pegar(b.meios,f.meio.value)?.tipo==='credito'
 function atualizar(nome){
   if(avulso&&(!origem&&!nome||['servico','meio'].includes(nome))){
     const s=pegar(b.servicos,f.servico.value)
     if(s?.ativo&&(s.baseCent||s?.tarifas?.some(t=>t.meioId===f.meio.value)))f.valor.value=dinheiro(m.preco(s,f.meio.value))
     else if(nome==='servico'||s?.tarifas?.length)f.valor.value=''
   }
   const painel=form.querySelector('#pacotes')
   if(painel&&(!nome||['cliente','servico','data'].includes(nome))){
     const disponiveis=b.contratos.filter(p=>p.clienteId===f.cliente.value&&p.contratacao<=f.data.value&&
       (!p.validade||p.validade>=f.data.value)&&m.situacao(p,b.atendimentos,dia).cotas.some(c=>c.servicoId===f.servico.value&&c.restantes))
     painel.hidden=!disponiveis.length
     painel.innerHTML=painel.hidden?'':disponiveis.map(p=>botao('usar-pacote:'+p.id,'Usar sessão · '+esc(p.nome),'ticket','secundario')).join('')+
       '<label class="check"><input type="checkbox" required name="avulso">Cobrar como avulso, sem usar o pacote</label>'
   }
   if(!gasto){
     modal.querySelector('#rotulo').textContent=f.pago.checked?'Recebimento':'Previsão'
     f.pagamento.max=f.pago.checked?dia:'9999-12-31'
     if(avulso)f.data.max=dia
     return
   }
   if(!nome||nome==='categoria'){
     const filhos=ativos(b.categorias,origem?.classe?.subcategoriaId).filter(c=>c.paiId===f.categoria.value)
     f.sub.innerHTML=opcao('','Sem subcategoria')+filhos.map(c=>opcao(c.id,c.nome)).join('')
     f.sub.disabled=!filhos.length
     if(!nome)f.sub.value=origem?.classe?.subcategoriaId??''
   }
   const bloco=modal.querySelector('#credito')
   bloco.hidden=!credito()
   bloco.querySelectorAll('input,select').forEach(x=>{x.disabled=bloco.hidden;x.required=!bloco.hidden})
   if(f.repetir){
     f.nota.parentElement.hidden=f.repetir.checked
     modal.querySelector('#serie').hidden=!f.repetir.checked
     f.fim.disabled=!f.repetir.checked
   }
   f.data.max=f.repetir?.checked?'9999-12-31':dia
   const aviso=modal.querySelector('#efeito')
   aviso.textContent=''
   if(f.repetir?.checked)return
   try{
     const efeito=credito()?ciclo(cartao()).efeito:f.data.value
     aviso.textContent='Efeito no saldo em '+dataBR(efeito)
   }catch{aviso.textContent='Informe os dados do cartão para calcular a data de efeito.'}
 }
 function ciclo(c){
   return original?.cartaoId===c.id&&original.compra===f.data.value?original:m.cicloCartao(f.data.value,c)
 }
 atualizar()
 form.oninput=e=>atualizar(e.target.name)
 form.querySelectorAll('[data-acao^=tipo-]').forEach(btn=>btn.onclick=()=>formulario(b,confirmar,null,false,btn.dataset.acao.slice(5)))
 function montar(){
   const valorCent=m.centavos(f.valor.value),meioId=f.meio.value,nota=f.nota.value.trim()||null
   const id=original?.id??novoId(),mudancas=[...b.iniciais]
   const movimento=registro=>mudancas.push(alterar('movimentos',{...registro,nota,...(!original?{}:{rev:original.rev})}))
   if(!gasto){
     const pg={id,meioId,valorCent,pagamento:f.pago.checked?f.pagamento.value:null,
       recebimentoPrevisto:f.pago.checked?original?.recebimentoPrevisto??null:f.pagamento.value}
     if(avulso){
       const a={id:original?visita.id:novoId(),servicoId:f.servico.value,clienteId:f.cliente.value||null,dataPrevista:original?visita.dataPrevista??f.data.value:f.data.value}
       const venda=m.avulso(a,pg)
       const realizado=m.realizar(venda.atendimento,f.data.value,dia)
       mudancas.push(alterar('atendimentos',{...(original?visita:{}),...realizado}))
       movimento(venda.movimento)
     }else movimento({...m.entrada({...pg,tipo:'outra'}),descricao:m.texto(f.descricao.value)})
   }else{
     const c=credito()?cartao():null
     if(c&&!cartoes.length)mudancas.push(alterar('cartoes',c))
     const classe={categoriaId:f.categoria.value,subcategoriaId:f.sub.value||null}
     const descricao=m.texto(f.descricao.value),compra=f.data.value
     if(f.repetir?.checked){
       const serie={id:novoId(),meioId,classe,cartaoId:c?.id??null,nome:descricao,previstoCent:valorCent,frequencia:f.frequencia.value,inicio:compra,fim:f.fim.value||null,ativa:true}
       const [conta]=m.gerar(serie,compra,compra)
       mudancas.push(alterar('series',serie),alterar('ocorrencias',{...conta,id:novoId()}))
     }else{
       const r=m.despesa({id,valorCent,meioId,classe,descricao,compra,cartao:c,ocorrenciaId:original?.ocorrenciaId})
       if(c&&ciclo(c)===original)Object.assign(r,{ciclo:original.ciclo,efeito:original.efeito})
       movimento(r)
     }
   }
   return mudancas
 }
 form.onsubmit=e=>{e.preventDefault();confirmar(montar,op)}
}

export {campo,escolher,opcao,dinheiro,ativos,pegar}
export const camposCartao=cartoes=>`<section id="credito">${cartoes.length?escolher('cartao','Cartão',cartoes):`
 ${campo('apelido','Apelido do primeiro cartão','text','','placeholder="Sem números ou senhas"')}
 <div class="dupla">${['Corte','Vencimento'].map(t=>campo(t,'Dia de '+t.toLowerCase(),'number','','min="1" max="31" inputmode="numeric"')).join('')}</div>
 <label>Debitar na data de<select name="regra">${['fechamento','vencimento','compra'].map(t=>opcao(t,t)).join('')}</select></label>`}
 </section>`
export function lerCartao(f,cartoes,idCartao){
   if(cartoes.length)return pegar(cartoes,f.cartao.value)
   return {id:idCartao,nome:f.apelido.value.trim(),ativo:true,diaCorte:Number(f.Corte.value),diaVencimento:Number(f.Vencimento.value),regra:f.regra.value}
 }
