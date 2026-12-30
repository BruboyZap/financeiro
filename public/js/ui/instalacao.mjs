import {abrirModal,modal,botao} from './elementos.mjs'

let convite,registro,estado='Preparando os arquivos para uso offline…'
const mensagem='Atualização disponível. Salve seu trabalho, feche todas as janelas e abas do Lume e abra novamente.'
const instalado=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
export const atualizacao=()=>registro?.waiting?mensagem:''

function informar(texto){
 estado=texto
 for(const el of document.querySelectorAll('[data-pwa]'))el.textContent=atualizacao()||estado
}
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 convite=e
 const btn=modal.querySelector('[data-acao=instalar]')
 if(btn)btn.hidden=false
})
window.addEventListener('appinstalled',()=>{
 convite=null
 modal.querySelector('[data-acao=instalar]')?.remove()
})
function acompanhar(){
 const worker=registro.installing
 function verificar(){
   if(registro.waiting&&registro.active){
     informar(mensagem)
     const aviso=document.querySelector('#nova-versao')||document.createElement('p')
     aviso.id='nova-versao'
     aviso.className='card painel'
     aviso.setAttribute('role','status')
     aviso.textContent=mensagem
     document.querySelector('main').prepend(aviso)
   }else if(worker?.state==='redundant'&&!registro.active){
     informar('Preparação incompleta. Reconecte e reabra o Lume.')
   }
 }
 worker?.addEventListener('statechange',verificar)
 verificar()
}
async function preparar(){
 try{
   registro=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
   registro.addEventListener('updatefound',acompanhar)
   acompanhar()
   await navigator.serviceWorker.ready
   informar('Pronto para uso offline neste navegador.')
   window.addEventListener('online',()=>registro.update().catch(()=>{}))
 }catch{
   informar('Modo offline indisponível. Confira a conexão e abra em HTTPS ou localhost.')
 }
}
preparar()

export function instalacao(){
 abrirModal('Instalar o Lume','<p data-pwa></p>'+botao('instalar','Instalar neste aparelho','','principal')+
 '<p><b>iPhone</b> · Abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Se aparecer, ative Abrir como App da Web. Toque em Adicionar.</p>'+
 '<p><b>Windows</b> · Use o botão de instalação do navegador. Se o Opera GX não oferecer essa opção, abra o mesmo endereço no Edge ou Chrome e escolha Instalar Lume no menu ou na barra de endereço.</p>'+
 '<p>Abra o aplicativo instalado com internet na primeira vez e confira a indicação de uso offline aqui. Faça um backup protegido antes de mudar de navegador ou instalar. Os dados podem ficar separados. Limpar dados do site pode apagar seus registros.</p>')
 informar(estado)
 const btn=modal.querySelector('[data-acao=instalar]')
 btn.hidden=!convite||!!instalado()
 btn.onclick=async()=>{
   const evento=convite
   convite=null
   btn.hidden=true
   await evento?.prompt()
 }
}
