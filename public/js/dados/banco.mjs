import {formatar,indices} from './esquema.mjs'
import {preparar} from './operacoes.mjs'
import {exigir,id} from '../core/index.mjs'

const lojas=Object.keys(indices)
export const novoId=()=>id(globalThis.crypto.randomUUID())
const erro=(code,cause)=>Object.assign(new Error(code),{code,cause})
function falha(e){
  if(typeof e?.code==='string')return e
  return erro(({QuotaExceededError:'SEM_ESPACO',ConstraintError:'DUPLICADO',
    VersionError:'VERSAO_MAIS_NOVA',SecurityError:'INDISPONIVEL',
    InvalidStateError:'CONEXAO_FECHADA'})[e?.name]??'FALHA_BANCO',e)
}

function atualizar(db,tx,anterior){
  for(const loja of lojas){
    const tabela=db.objectStoreNames.contains(loja)?tx.objectStore(loja):db.createObjectStore(loja,{keyPath:'id'})
    for(const spec of indices[loja].split(' ').filter(Boolean)){
      const nome=spec.replace('!','')
      if(!tabela.indexNames.contains(nome))
        tabela.createIndex(nome,nome.includes(',')?nome.split(','):nome,{unique:spec.endsWith('!')})
    }
  }
  if(!anterior){
    const agora=new Date().toISOString(),baseId=novoId()
    for(const [loja,dados] of Object.entries({
      base:{id:baseId,marca:novoId(),bancoVersao:db.version},
      local:{id:novoId(),geracao:novoId()},
      preferencias:{id:novoId(),baseId}
    }))tx.objectStore(loja).add(formatar(loja,{...dados,criadoEm:agora,alteradoEm:agora}))
  }else{
    const tabela=tx.objectStore('base'), pedido=tabela.getAll()
    pedido.onsuccess=()=>{
      if(pedido.result.length!==1)return tx.abort()
      tabela.put({...pedido.result[0],bancoVersao:db.version})
    }
  }
}

export function abrir(nome='lume',versao=1){
  return new Promise((resolve,reject)=>{
    let pedido,bloqueado=false,causa
    try{
      exigir(globalThis.indexedDB,'INDISPONIVEL')
      pedido=indexedDB.open(nome,versao)
    }catch(e){return reject(falha(e))}
    pedido.onblocked=()=>{
      bloqueado=true
      reject(erro('FECHAR_OUTRAS_ABAS'))
    }
    pedido.onupgradeneeded=e=>{
      if(bloqueado)return pedido.transaction.abort()
      try{atualizar(pedido.result,pedido.transaction,e.oldVersion)}
      catch(e){causa=e;pedido.transaction.abort()}
    }
    pedido.onerror=()=>reject(falha(causa??pedido.transaction?.error??pedido.error))
    pedido.onsuccess=()=>{
      const db=pedido.result
      db.onversionchange=()=>db.close()
      if(bloqueado)return db.close()
      resolve(db)
    }
  })
}

export async function solicitarPersistencia(){
  try{
    const s=globalThis.navigator?.storage
    return !!(await s?.persisted?.() || await s?.persist?.())
  }catch{return false}
}

// Só complete confirma a gravação. Nenhum await entre leitura e escrita.
export function transacao(db,escopo,modo,iniciar){
  return new Promise((resolve,reject)=>{
    let tx,resultado,causa
    function cancelar(e){
      causa=e
      try{tx.abort()}catch{reject(falha(e))}
    }
    try{
      tx=modo==='readwrite'?db.transaction(escopo,modo,{durability:'strict'}):db.transaction(escopo,modo)
      tx.oncomplete=()=>resolve(resultado)
      tx.onabort=()=>reject(falha(causa??tx.error))
      iniciar(tx,v=>{resultado=v},cancelar)
    }catch(e){cancelar(e)}
  })
}

export function consultar(db,loja,{indice,chave,incluirExcluidos=false}={}){
  return transacao(db,[loja],'readonly',(tx,pronto)=>{
    const tabela=tx.objectStore(loja)
    const pedido=(indice?tabela.index(indice):tabela).getAll(chave)
    pedido.onsuccess=()=>pronto(pedido.result.filter(r=>incluirExcluidos||!r.excluidoEm))
  })
}

export function gravar(db,comando){
  // O controle global de revisão serializa as abas deste pequeno salão.
  return transacao(db,lojas,'readwrite',(tx,pronto,cancelar)=>{
    const entrada=structuredClone(comando),estado={}
    let faltam=lojas.length
    for(const loja of lojas){
      const tabela=tx.objectStore(loja)
      const pedido=loja==='historico'?tabela.getAllKeys():tabela.getAll()
      pedido.onsuccess=()=>{
        estado[loja]=loja==='historico'?pedido.result.map(id=>({id})):pedido.result
        if(--faltam)return
        try{
          const {base,historico,alteracoes}=preparar(estado,entrada,novoId)
          for(const {loja,registro,rev} of alteracoes){
            const tabela=tx.objectStore(loja)
            if(rev==null)tabela.add(registro)
            else tabela.put(registro)
          }
          tx.objectStore('base').put(base)
          tx.objectStore('historico').add(historico)
          pronto({revisao:base.revisao,alteracoes})
        }catch(e){cancelar(e)}
      }
    }
  })
}
