import {consultar,transacao} from '../dados/banco.mjs'
import * as arq from '../dados/backup.mjs'
import {banco} from './dados.mjs'
import {campo} from './formulario.mjs'
import {modal,abrirModal,avisar,esc,botao} from './elementos.mjs'
import {detalhe} from './cadastros.mjs'
import {reais} from '../core/index.mjs'
import {consultas} from './consultas.mjs'

modal.addEventListener('close',()=>{
 if(!modal.open){
   modal.querySelectorAll('input[type=password]').forEach(x=>x.value='')
   modal.querySelector('#isolado')?.remove()
 }
})
const perfil=async()=> (await consultar(banco(),'local'))[0]
const senha=(nome='senha',titulo='Senha do backup')=>campo(nome,titulo,'password','','autocomplete="off"')
const arquivo=(nome='arquivo',titulo='Selecionar backup')=>campo(nome,titulo,'file','','accept=".json" required')
const pin=(nome,titulo)=>campo(nome,titulo,'password','','required inputmode="numeric" pattern="[0-9]{6,12}" autocomplete="off"')
const cod=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)))
const hash=async file=>cod(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))
async function derivar(valor,sal){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(valor),'PBKDF2',false,['deriveBits'])
 return cod(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:Uint8Array.from(atob(sal),c=>c.charCodeAt(0))},key,256))
}
function atualizar(p,campos){
 return transacao(banco(),['local'],'readwrite',(tx,ok,erro)=>{
   const loja=tx.objectStore('local'),q=loja.get(p.id)
   q.onsuccess=()=>{
     if(q.result.rev!==p.rev)return erro(Error('CONFLITO'))
     loja.put({...q.result,...campos,rev:p.rev+1,alteradoEm:new Date().toISOString()})
     ok(true)
   }
 })
}
async function verificar(p,v){
 if(Date.parse(p.bloqueioAte)>Date.now())throw Error('Aguarde até '+new Date(p.bloqueioAte).toLocaleTimeString()+' para tentar novamente.')
 const info=JSON.parse(p.verificador)
 if(await derivar(v,info.sal)!==info.valor){
   const falhas=p.falhas+1
   await atualizar(p,{falhas,bloqueioAte:new Date(Date.now()+Math.min(300,2**(falhas-1))*1000).toISOString()})
   throw Error('PIN incorreto. Aguarde antes de tentar novamente.')
 }
}
function formulario(el,html,titulo,fn){
 el.innerHTML=`<form>${html}<button class="principal">${titulo}</button><small role="alert"></small></form>`
 const form=el.querySelector('form')
 form.onsubmit=async e=>{
   e.preventDefault()
   const btn=form.querySelector('.principal')
   if(btn.disabled)return
   btn.disabled=true
   try{await fn(form.elements)}
   catch(err){form.querySelector('[role=alert]').textContent=err.message?.includes(' ' )&&/^(PIN |Aguarde |Use |Selecione |As senhas)/.test(err.message)?err.message:'Não foi possível validar. Confira o arquivo e a senha. '+(err.code??'')}
   finally{btn.disabled=false}
 }
}
function dialogo(t,html,btn,fn){
 abrirModal(t,'<section id="operacao"></section>')
 formulario(modal.querySelector('#operacao'),html,btn,fn)
}
const canal=typeof BroadcastChannel==='function'?new BroadcastChannel('lume-seguranca'):null
if(canal)canal.onmessage=()=>location.reload()
function reiniciar(){document.body.hidden=true;canal?.postMessage('bloquear');location.reload()}
let liberado=false,prazo=0,ultimo=0
export function intervalo(minutos){prazo=minutos*60000}
export async function proteger(b,iniciar){
 const p=await perfil()
 if(!p.verificador)return true
 intervalo(b.preferencias[0].inatividadeMin)
 if(liberado)return true
 document.body.classList.add('travado')
 const main=document.querySelector('main')
 main.innerHTML='<section class="card painel bloco"><h1>Lume</h1><div id="acesso"></div>'+botao('recuperar','Esqueci meu PIN')+'</section>'
 formulario(main.querySelector('#acesso'),pin('pin','PIN do dispositivo'),'Desbloquear',async f=>{
   const atual=await perfil()
   await verificar(atual,f.pin.value)
   await atualizar(atual,{falhas:0,bloqueioAte:null})
   document.body.classList.remove('travado')
   liberado=true
   ultimo=Date.now()
   const atividade=e=>{
     if(Date.now()-ultimo>=prazo){
       document.body.hidden=true
       location.reload()
     }else if(e?.isTrusted&&e.type!=='visibilitychange')ultimo=Date.now()
   }
   for(const k of ['pointerdown','keydown','input','scroll','visibilitychange'])document.addEventListener(k,atividade,true)
   setInterval(atividade,1000)
   iniciar()
 })
 main.querySelector('[data-acao=recuperar]').onclick=()=>configPin(true)
 return false
}
async function configPin(recuperar=false){
 const p=await perfil()
 const atual=p.verificador&&!recuperar
 dialogo(recuperar?'Recuperar acesso':'PIN do dispositivo',
 '<small>O PIN protege a interface. Ele não criptografa o IndexedDB. Guarde o backup protegido e sua senha separadamente. Sem ambos, a recuperação pode ser impossível.</small>'+
 (atual?pin('anterior','PIN atual'):arquivo('arquivo',recuperar?'Último backup protegido vinculado':'Backup protegido atualizado para recuperação')+senha())+
 pin('novo','Novo PIN (6 a 12 dígitos)')+pin('repetir','Repita o PIN'),'Definir PIN',async f=>{
   if(f.novo.value!==f.repetir.value)throw Error('PIN e confirmação diferentes.')
   let copia
   if(atual){
     await verificar(p,f.anterior.value)
     copia=JSON.parse(p.verificador).copia
   }else{
     const file=f.arquivo.files[0]
     if(!f.senha.value)throw Error('Use uma cópia criptografada.')
     await arq.consultarBackup(file,f.senha.value)
     copia=await hash(file)
     if(recuperar){
       if(copia!==JSON.parse(p.verificador).copia)throw Error('Selecione a cópia protegida vinculada neste dispositivo.')
     }else if(!(await arq.prepararRestauracao(banco(),file,f.senha.value)).identico)throw Error('Use um backup atualizado deste dispositivo.')
   }
   if(!confirm('Definir o novo PIN sem alterar os dados financeiros?'))return
   const sal=cod(crypto.getRandomValues(new Uint8Array(16)))
   const valor=await derivar(f.novo.value,sal)
   await atualizar(p,{verificador:JSON.stringify({v:1,sal,valor,copia}),falhas:0,bloqueioAte:null})
   reiniciar()
 })
}
function exportar(){
 dialogo('Exportar backup',senha()+senha('repetir','Confirme a senha')+
 '<small>Guarde a senha. Depois de salvar, use Conferir cópia para registrar o backup.</small><label class="check"><input type="checkbox" name="simples"> JSON simples · expõe dados pessoais e financeiros a quem abrir o arquivo.</label>','Baixar backup',async f=>{
   if(f.senha.value!==f.repetir.value)throw Error('As senhas não coincidem.')
   if(f.simples.checked&&!confirm('Exportar sem criptografia, incluindo informações privadas?'))return
   arq.baixar(await arq.exportar(banco(),f.simples.checked?{simples:true,aceitoExposicao:true}:{senha:f.senha.value}))
   modal.close()
 })
}
function importar(acao,render){
 dialogo(acao,arquivo()+senha('senha','Senha (deixe vazia para JSON simples)')+'<small>Somente arquivos Lume de até 16 MB e 25 mil registros.</small>','Validar arquivo',async f=>{
   const file=f.arquivo.files[0],s=f.senha.value||undefined
   if(acao==='Conferir cópia'){
     const vincular=s&&(await perfil()).verificador
     if(vincular&&!confirm('Usar este arquivo como nova referência de recuperação do PIN? A referência anterior deixará de funcionar.'))return
     await arq.confirmarCopia(banco(),file,s)
     if(vincular){
       const p=await perfil()
       await atualizar(p,{verificador:JSON.stringify({...JSON.parse(p.verificador),copia:await hash(file)})})
     }
     modal.close();render();avisar('Cópia conferida.')
     return
   }
   if(acao==='Consultar sem importar'){
     const c=await arq.consultarBackup(file,s)
     const snapshot=Object.fromEntries(Object.keys(c.resumo.contagens).map(k=>[k,c.consultar(k).filter(x=>k==='ocorrencias'||!x.excluidoEm)]))
     abrirModal('Somente leitura',`<p>${esc(file.name)} · ${esc(c.exportadoEm)}</p>${botao('fechar','Encerrar consulta')}<div id="isolado"></div>`)
     consultas(modal.querySelector('#isolado'),snapshot,reais)
     return
   }
   const plano=await arq.prepararRestauracao(banco(),file,s)
   if(plano.identico)return abrirModal('Cópia idêntica','Os dados já estão neste dispositivo.')
   const resumo=r=>detalhe('Saldo',reais(r.saldo))+detalhe('Registros ativos',r.ativos)+detalhe('Na lixeira',r.excluidos)
   dialogo('Conferir restauração','<h3>Dispositivo</h3>'+resumo(plano.atual)+'<h3>Arquivo · '+esc(plano.exportadoEm)+'</h3>'+resumo(plano.entrada)+
     esc(plano.avisos.join(' '))+detalhe('Próximos códigos · cliente / pacote',plano.contadores.proximaCliente+' / '+plano.contadores.proximoPacote)+
     senha('preventiva','Senha da nova cópia preventiva')+botao('prevenir','1. Baixar cópia preventiva')+arquivo('prova','2. Selecione a cópia preventiva salva')+
     '<label class="check"><input required type="checkbox"> Conferi códigos, dados e avisos. Autorizo a substituição integral.</label>','Restaurar',async g=>{
       if(!confirm('Substituir os dados locais pelo backup validado?'))return
       await plano.restaurar({confirmar:true,aceitarAvisos:true,sequenciaConferida:true,seguranca:g.prova.files[0],senhaSeguranca:g.preventiva.value})
       reiniciar()
     })
   modal.querySelector('[data-acao=prevenir]').onclick=async()=>{
     try{arq.baixar(await plano.gerarSeguranca({senha:modal.querySelector('[name=preventiva]').value}))}
     catch{avisar('Informe a senha da cópia preventiva.')}
   }
 })
}
export async function seguranca(el,b,render){
 const l=await arq.lembrete(banco()),p=await perfil()
 el.innerHTML=detalhe('Última cópia conferida',l.ultima?new Date(l.ultima).toLocaleDateString('pt-BR'):'Nenhuma')+
 `<p>${l.alterado?'Há dados sem cópia confirmada.':'Cópia atualizada.'} Lembrete a cada ${l.dias} dias.</p>
 <small>Exporte, confira e transfira o arquivo manualmente para o outro aparelho. Consulte antes de restaurar. Edite em um aparelho por vez. Não há sincronização automática.</small>
 <div class="pilha">${['Exportar backup','Conferir cópia','Consultar sem importar','Importar e restaurar',p.verificador?'Trocar PIN':'Ativar PIN',...(p.verificador?['Bloquear agora','Desativar PIN']:[])].map((n,i)=>botao('seg'+i,n,'',i?'menu':'principal')).join('')}</div>
 <small>Bloqueio após ${b.preferencias[0].inatividadeMin} min com PIN ativo. A proteção da tela não criptografa o banco local.</small>`
 el.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   const k=btn.dataset.acao
   if(k==='seg0')exportar()
   else if(k==='seg4')configPin()
   else if(k==='seg5')reiniciar()
   else if(k==='seg6')dialogo('Desativar PIN',pin('anterior','PIN atual'),'Desativar proteção',async f=>{
     const atual=await perfil()
     await verificar(atual,f.anterior.value)
     if(confirm('Permitir abrir o Lume sem PIN?')){
       await atualizar(atual,{verificador:null,falhas:0,bloqueioAte:null})
       reiniciar()
     }
   })
   else importar(btn.textContent,render)
 }
}
