const linhas={
 inicio:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z',
 lista:'M5 3h14v19l-3-2-4 2-4-2-3 2z M9 8h6M9 12h6M9 16h3',
 consulta:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
 clientes:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4a4 4 0 0 1 0 7m1 4q4 1 4 6',
 caixa:'M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
 ajustes:'M4 7h6m4 0h6M4 17h10m4 0h2M10 5h4v4h-4zM14 15h4v4h-4z',
 mais:'M4 12h.5m7.25 0h.5m7.25 0h.5',
 adicionar:'M5 12h14M12 5v14',fechar:'M5 5l14 14M19 5 5 19',
 lua:'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z',
 sol:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 cadeado:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 data:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 antes:'M14 6l-6 6 6 6',depois:'M10 6l6 6-6 6',
 entrada:'M18 6 6 18M6 7v11h11',saida:'M6 18 18 6M7 6h11v11',
 ticket:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4ZM15 8v1m0 3v1m0 3v1',
 cartao:'M3 5h18v14H3zM3 10h18M7 15h3',
 tempo:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 olho:'M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 oculto:'M3 3l18 18M6 6q-3 3-4 6 8 11 15 6M10 5q7-2 12 7l-2 3',
 seta:'M3 12h17m-6-6 6 6-6 6'
}
export const icone=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${linhas[k]}"/></svg>`
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const dataBR=d=>d?.split('-').reverse().join('/')??'—'
export const botao=(acao,rotulo,iconeNome='',classe='')=>`<button type="button" data-acao="${acao}" class="${classe}">${iconeNome?icone(iconeNome):''}${rotulo}</button>`
export const modal=document.querySelector('dialog')
export function abrirModal(titulo,corpo){
 modal.innerHTML=`<div class="topo"><h2 id="titulo">${titulo}</h2><button type="button" data-acao="fechar" aria-label="Fechar">${icone('fechar')}</button></div>${corpo}<p role="alert" hidden></p>`
 // A data civil continua ISO no campo nativo, independentemente do idioma do navegador.
 for(const input of modal.querySelectorAll('input[type=date]')){
   const container=document.createElement('span')
   container.className='data-local'
   input.replaceWith(container)
   container.append(input)
   const atualizar=()=>container.dataset.data=input.value?dataBR(input.value):'dd/mm/aaaa'
   input.addEventListener('input',atualizar)
   atualizar()
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const erros={
 DIREITOS:'Há sessões pendentes. Resolva as sessões antes de arquivar.',
 VALIDADE:'Confira o período de validade do pacote.',CONTRATO:'Confira a validade e as quantidades.',
 SEM_SESSAO:'Não há sessão disponível para este serviço.',QUANTIDADE:'Informe uma quantidade positiva com até seis casas decimais.',
 TOTAL:'Confira o valor da compra e seus ajustes.',INICIO:'O uso não pode iniciar antes da compra.',
 FIM:'Informe um início de uso e um fim posterior a ele.',RATEIO_MANUAL:'Distribua o acréscimo entre os itens até fechar o total.',
 PESOS:'Inclua pelo menos um serviço pago.',CORTESIA:'O pacote precisa de ao menos uma sessão paga.',
 FORMATO:'Digite um valor como 45,90.',INTEIRO:'Confira o valor e os dias informados.',CONFLITO:'Os dados mudaram em outra aba. Recarregue antes de continuar.',REVISAO:'O registro foi atualizado. Recarregue a página.',SEM_ESPACO:'Falta espaço no dispositivo. Preserve os dados do navegador.',DEPENDENCIA:'Existem registros vinculados que impedem a exclusão.',DUPLICADO:'Já existe um registro com esses dados.',REFERENCIA:'Confira os vínculos do lançamento.',INDISPONIVEL:'O armazenamento do navegador está indisponível.',SERIE:'A data final deve ser igual ou posterior ao início.',REPETICAO:'Esta operação já foi registrada.'}
let timer
export function avisar(texto){
 const aviso=document.querySelector('#aviso')
 aviso.textContent=texto
 aviso.hidden=false
 clearTimeout(timer)
 timer=setTimeout(()=>aviso.hidden=true,3500)
}
export function erro(e){
 const texto=erros[e.code]??'Não foi possível concluir. Confira os dados e tente novamente.'
 if(!modal.open)return avisar(texto)
 const alerta=modal.querySelector('[role=alert]')
 alerta.textContent=texto
 alerta.hidden=false
 alerta.scrollIntoView({block:'nearest'})
}
