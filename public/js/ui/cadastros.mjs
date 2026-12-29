import {novoId} from '../dados/banco.mjs'
import {abrirModal,botao,modal,esc,icone} from './elementos.mjs'
import {campo} from './formulario.mjs'

export const linha=(acao,titulo,sub,valor='',simbolo='')=>botao(acao,
 `${simbolo?`<i>${icone(simbolo)}</i>`:''}<span>${esc(titulo)}<small>${esc(sub)}</small></span><b>${esc(valor)}</b>${icone('depois')}`,'','linha')
export const vazio=mensagem=>`<p class="vazio">${mensagem}</p>`
export const bloco=(titulo,conteudo)=>`<section class="card painel bloco"><h2>${titulo}</h2>${conteudo}</section>`
export const cabecalho=(nome,sub,acao,rotulo)=>`<div class="boas"><div><h1>${esc(nome)}</h1><p>${esc(sub)}</p></div>${botao(acao,rotulo,'adicionar','principal novo-cadastro')}</div>`
export const detalhe=(nome,valor)=>`<p class="detalhe">${esc(nome)}<b>${esc(valor)}</b></p>`
export const valor=(nome,label,v='',extra='required')=>campo(nome,label,'text',v,'inputmode="decimal" placeholder="0,00" '+extra)
export const opcional=v=>v.trim()||null
export const nota=r=>campo('nota','Observação (opcional)','text',r?.nota,'maxlength="120"')
export function editar(titulo,html,rotulo,confirmar,montar){
 const op=novoId()
 abrirModal(titulo,`<form>${html}<button class="principal">${rotulo}</button></form>`)
 const form=modal.querySelector('form')
 form.onsubmit=e=>{e.preventDefault();confirmar(()=>montar(form.elements),op)}
 return form
}
export function filtrar(main,titulo,campos,buscar){
 const caixa=main.querySelector('.busca')
 caixa.innerHTML=`<input type="search" placeholder="${titulo}" aria-label="${titulo}">${campos}`
 const input=caixa.querySelector('input')
 function atualizar(){
   main.querySelector('.resultados').innerHTML=buscar(input.value.trim(),caixa.querySelector('select')?.value)
 }
 caixa.oninput=atualizar
 atualizar()
}
export function repetidor(form,criar,atualizar=()=>{}){
 const lista=form.querySelector('.linhas')
 function inserir(dados){
   const div=document.createElement('fieldset')
   div.innerHTML=criar(dados)+botao('remover','Remover','','negativo')
   lista.append(div)
   div.querySelector('[data-acao=remover]').onclick=()=>{
     if(lista.childElementCount>1){div.remove();atualizar()}
   }
   atualizar()
 }
 form.querySelector('[data-acao=mais-linha]').onclick=()=>inserir()
 return inserir
}
