import {exigir,inteiro} from '../core/index.mjs'

const utf8=new TextEncoder()
const decodificar=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes)
const limite=16*1024*1024
const perfil={modo:'protegido',aplicativo:'Lume',envelope:1,perfil:'AES-256-GCM',
  derivacao:'PBKDF2-SHA-256',iteracoes:600000}

export function canonico(x){
  if(typeof x==='string')exigir(!/[\uD800-\uDFFF]/u.test(x),'UNICODE')
  if(typeof x==='number')inteiro(x)
  if(x===null||typeof x!=='object')return JSON.stringify(x)
  if(Array.isArray(x))return '['+x.map(canonico).join(',')+']'
  return '{'+Object.keys(x).sort().map(k=>canonico(k)+':'+canonico(x[k])).join(',')+'}'
}

export async function resumo(x){
  const bytes=await crypto.subtle.digest('SHA-256',utf8.encode(canonico(x)))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}

// Contar chaves antes do parse detecta também duplicatas com escapes Unicode.
function analisar(texto){
  let nivel=0,chaves=0
  for(const [token] of texto.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\]:]|-?\d[\d.eE+-]*/g)){
    if(token==='{'||token==='[')exigir(++nivel<=32,'PROFUNDIDADE')
    else if(token==='}'||token===']')nivel--
    else if(token===':')chaves++
    else if(token[0]!=='"')exigir(String(inteiro(Number(token)))===token,'NUMERO')
  }
  const obj=JSON.parse(texto,(_,v)=>{
    if(v&&typeof v==='object'&&!Array.isArray(v))chaves-=Object.keys(v).length
    return v
  })
  exigir(chaves===0,'CHAVE_REPETIDA')
  return obj
}

function base64(bytes){
  let s=''
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
}
function binario(s){
  exigir(typeof s==='string','BASE64')
  const bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  exigir(base64(bytes)===s,'BASE64')
  return bytes
}
async function chave(senha,salt,uso){
  exigir(typeof senha==='string'&&senha.trim(),'SENHA_OBRIGATORIA')
  const material=await crypto.subtle.importKey('raw',utf8.encode(senha),'PBKDF2',false,['deriveKey'])
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:perfil.iteracoes,hash:'SHA-256'},
    material,{name:'AES-GCM',length:256},false,[uso])
}
const parametros=(cab,iv)=>({name:'AES-GCM',iv,additionalData:utf8.encode(canonico(cab)),tagLength:128})

export async function empacotar(dados,{senha,simples=false,aceitoExposicao=false}={}){
  const b=dados.base[0]
  const conteudo={aplicativo:'Lume',formato:1,appVersao:'1.0.0',bancoVersao:b.bancoVersao,
    arquivoId:crypto.randomUUID(),exportadoEm:new Date().toISOString(),baseId:b.id,revisao:b.revisao,
    marca:b.marca,contagens:Object.fromEntries(Object.entries(dados).map(([k,v])=>[k,v.length])),dados}
  conteudo.integridade={metodo:'SHA-256',resumo:await resumo(conteudo)}
  let envelope
  if(simples===true){
    exigir(aceitoExposicao===true&&senha===undefined,'JSON_EXPOE_DADOS_PESSOAIS_E_FINANCEIROS')
    envelope={modo:'simples',conteudo}
  }else{
    const sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
    const cab={...perfil,sal:base64(sal),nonce:base64(iv)}
    const bytes=await crypto.subtle.encrypt(parametros(cab,iv),await chave(senha,sal,'encrypt'),utf8.encode(canonico(conteudo)))
    envelope={...cab,cifrado:base64(new Uint8Array(bytes))}
  }
  const arquivo=new File([canonico(envelope)],'Lume-'+conteudo.exportadoEm.replace(/[:.]/g,'-')+'-'+envelope.modo+'.json',{type:'application/json'})
  exigir(arquivo.size<=limite,'TAMANHO')
  return arquivo
}

export async function desempacotar(arquivo,senha){
  exigir(arquivo instanceof Blob&&arquivo.size>0&&arquivo.size<=limite,'TAMANHO')
  const e=analisar(decodificar(await arquivo.arrayBuffer()))
  let c
  if(e.modo==='simples'){
    exigir(senha===undefined&&Object.keys(e).length===2,'MODO')
    c=e.conteudo
  }else{
    const {sal,nonce,cifrado,...resto}=e
    exigir(canonico(resto)===canonico(perfil)&&sal?.length===24&&nonce?.length===16,'PERFIL')
    const salt=binario(sal),iv=binario(nonce)
    exigir(salt.length===16&&iv.length===12,'PARAMETROS')
    const key=await chave(senha,salt,'decrypt')
    let bytes
    try{bytes=await crypto.subtle.decrypt(parametros({...perfil,sal,nonce},iv),key,binario(cifrado))}
    catch{throw new Error('Senha incorreta ou arquivo danificado')}
    c=analisar(decodificar(bytes))
  }
  const {integridade,...corpo}=c
  exigir(canonico(integridade)===canonico({metodo:'SHA-256',resumo:await resumo(corpo)}),'INTEGRIDADE')
  return corpo
}
