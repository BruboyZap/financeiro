// A instalação só termina se todos os arquivos corresponderem à mesma versão.
importScripts('./arquivos.js')
const raiz=self.registration.scope
const prefixo='lume-offline:'+raiz+':'
const nome=prefixo+versao
// Pages serve index.html na raiz e redireciona o caminho explícito.
const entrada=self.location.pathname==='/sw.js'?raiz:raiz+'index.html'
const recursos=new Map(Object.entries(arquivos).map(([k,v])=>[k==='index.html'?entrada:new URL(k,raiz).href,v]))

self.addEventListener('install',evento=>{
 evento.waitUntil((async()=>{
   const cache=await caches.open(nome)
   await cache.addAll(Array.from(recursos,([url,integrity])=>
     new Request(url,{cache:'reload',redirect:'error',integrity})))
 })())
})

// O navegador espera todas as abas anteriores fecharem antes de ativar.
self.addEventListener('activate',evento=>{
 evento.waitUntil((async()=>{
   const antigos=(await caches.keys()).filter(k=>k.startsWith(prefixo)&&k!==nome)
   await Promise.all(antigos.map(k=>caches.delete(k)))
   await self.clients.claim()
 })())
})

self.addEventListener('fetch',evento=>{
 const r=evento.request
 if(r.method!=='GET')return
 const url=new URL(r.url)
 if(r.mode==='navigate')url.search=''
 const chave=url.href===raiz||url.href===raiz+'index.html'?entrada:url.href
 if(!recursos.has(chave))return
 evento.respondWith((async()=>{
   const cache=await caches.open(nome)
   return await cache.match(chave)??fetch(chave,{integrity:recursos.get(chave),redirect:'error'})
 })())
})
