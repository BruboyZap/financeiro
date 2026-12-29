import {exigir,inteiro,saoPaulo,diferenca,indicadores,previsoes} from '../core/index.mjs'
import {formatar,indices} from './esquema.mjs'
import {transacao,novoId} from './banco.mjs'
import {canonico,desempacotar,empacotar} from './arquivo.mjs'
import {avisoLocal,conferir,contadores,portateis,validarDados} from './validar-backup.mjs'

const agora=()=>new Date().toISOString()
const lojas=Object.keys(indices)
function ler(tx,continuar,cancelar){
  const b={}
  let faltam=lojas.length
  for(const k of lojas){
    const pedido=tx.objectStore(k).getAll()
    pedido.onsuccess=()=>{
      try{
        b[k]=pedido.result
        if(!--faltam){
          exigir(b.local.length===1,'PERFIL')
          const [local]=b.local
          delete b.local
          const locais=new Set(b.avisos.filter(avisoLocal).map(r=>r.id))
          b.avisos=b.avisos.filter(r=>!locais.has(r.id))
          if(locais.size)for(const h of b.historico){
            h.alvos=h.alvos.filter(a=>!locais.has(a.id))
            h.mudancas=h.mudancas.filter(x=>!locais.has(x.alvo.id))
          }
          continuar(b,local)
        }
      }catch(e){cancelar(e)}
    }
  }
}
const leitura=db=>transacao(db,lojas,'readonly',(tx,ok,erro)=>ler(tx,(dados,local)=>ok({dados,local}),erro))
const abrirArquivo=async(arquivo,senha)=>conferir(await desempacotar(arquivo,senha))

export async function exportar(db,opcoes){
  const {dados}=await leitura(db)
  contadores(dados)
  return empacotar(validarDados(dados),opcoes)
}

export function baixar(arquivo){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(arquivo)
  link.download=arquivo.name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

// Só registrar uma cópia depois de reler o arquivo salvo pelo usuário.
export async function confirmarCopia(db,arquivo,senha){
  const c=await abrirArquivo(arquivo,senha)
  return transacao(db,lojas,'readwrite',(tx,ok,erro)=>ler(tx,(b,local)=>{
    exigir(canonico(c.dados)===canonico(b),'COPIA_DESATUALIZADA')
    tx.objectStore('local').put({...local,rev:inteiro(local.rev+1),alteradoEm:agora(),
      ultimaCopia:c.exportadoEm,marcaExportada:c.marca,baseExportada:c.baseId})
    ok(true)
  },erro))
}

export async function lembrete(db,instante=agora()){
  const {dados,local}=await leitura(db)
  const base=dados.base[0],dias=dados.preferencias[0].backupDias
  const ultima=local.baseExportada===base.id?local.ultimaCopia:null
  return {dias,ultima,alterado:!ultima||local.marcaExportada!==base.marca,
    lembrar:!ultima||diferenca(saoPaulo(instante),saoPaulo(ultima))>=dias}
}

function relatorio(b,filtro={}){
  const movimentos=[...b.movimentos,...previsoes(b.ocorrencias,b.movimentos)]
  return indicadores(movimentos,b.atendimentos,{inicio:'0001-01-01',fim:'9999-12-31',hoje:saoPaulo(agora()),...filtro})
}
function resumo(b){
  const {saldo,bruto,despesas,liquido,creditoPendente,previsto}=relatorio(b)
  const registros=Object.values(b).flat(),excluidos=registros.filter(r=>r.excluidoEm).length
  const {id,revisao,marca,anterior,proximaCliente,proximoPacote}=b.base[0]
  return {id,revisao,marca,anterior,proximaCliente,proximoPacote,ativos:registros.length-excluidos,excluidos,
    saldo,bruto,despesas,liquido,creditoPendente,previsto,
    contagens:Object.fromEntries(portateis.map(k=>[k,b[k].length]))}
}

export async function consultarBackup(arquivo,senha){
  const c=await abrirArquivo(arquivo,senha)
  return {modo:'somente leitura',exportadoEm:c.exportadoEm,formato:c.formato,resumo:resumo(c.dados),
    consultar:k=>structuredClone(c.dados[k]),indicadores:filtro=>structuredClone(relatorio(c.dados,filtro))}
}

function montar(dados,destino,sequencias){
  const b=structuredClone(dados),r=b.base[0],antes=destino.base[0]
  const agoraUTC=agora(),marca=novoId(),mudancas=[],alvo={loja:'base',id:r.id}
  for(const [campo,minimo] of Object.entries(contadores(b,antes))){
    const n=inteiro(sequencias?.[campo]??minimo,minimo)
    if(r[campo]!==n)mudancas.push({alvo,campo,antes:String(r[campo]),depois:String(n)})
    r[campo]=n
  }
  Object.assign(r,{anterior:r.marca,marca,alteradoEm:agoraUTC,rev:inteiro(r.rev+1),
    revisao:inteiro(Math.max(r.revisao,antes.revisao)+1)})
  b.historico.push(formatar('historico',{id:novoId(),acao:'restaurar',alvos:[alvo],
    mudancas,marca,criadoEm:agoraUTC,alteradoEm:agoraUTC}))
  b.historico.sort((a,b)=>a.id<b.id?-1:1)
  return validarDados(b)
}

function substituir(db,atual,novo){
  return transacao(db,lojas,'readwrite',(tx,ok,erro)=>ler(tx,(b,local)=>{
    exigir(canonico(b)===canonico(atual.dados)&&local.geracao===atual.local.geracao,'CONFLITO')
    const geracao=novoId()
    for(const k of portateis){
      const tabela=tx.objectStore(k)
      tabela.clear()
      for(const r of novo[k])tabela.add(r)
    }
    tx.objectStore('local').put({...local,geracao,alteradoEm:agora(),rev:inteiro(local.rev+1),
      ultimaCopia:null,marcaExportada:null,baseExportada:null})
    // Conferir a leitura na própria transação, enquanto ainda é possível abortar.
    ler(tx,(gravado,perfil)=>{
      exigir(perfil.geracao===geracao&&canonico(gravado)===canonico(novo),'CONFERENCIA')
      ok({marca:novo.base[0].marca,revisao:novo.base[0].revisao})
    },erro)
  },erro))
}

export async function prepararRestauracao(db,arquivo,senha){
  const c=await abrirArquivo(arquivo,senha)
  const atual=await leitura(db),base=atual.dados.base[0],avisos=[]
  const identico=canonico(atual.dados)===canonico(c.dados)
  if(c.baseId!==base.id)avisos.push('Outra base')
  else if(!identico){
    if(c.revisao<=base.revisao)avisos.push('Revisão anterior ou igual com dados diferentes')
    if(!c.dados.historico.some(h=>h.marca===base.marca)&&c.dados.base[0].anterior!==base.marca)
      avisos.push('Possível divergência entre aparelhos. Preserve as duas cópias e confira as diferenças.')
  }
  const hoje=saoPaulo(agora())
  if(diferenca(hoje,saoPaulo(c.exportadoEm))>=atual.dados.preferencias[0].backupDias||
    c.exportadoEm<base.alteradoEm)avisos.push('Cópia antiga. Pode haver lançamentos mais recentes.')
  if(c.dados.movimentos.some(m=>m.estado==='legado'&&m.efeito>hoje))
    avisos.push('Confira datas futuras do SQLite antes de ativar.')
  const temAvisos=avisos.length>0
  return {atual:resumo(atual.dados),entrada:resumo(c.dados),exportadoEm:c.exportadoEm,identico,avisos,
    contadores:contadores(c.dados,base),
    gerarSeguranca:opcoes=>empacotar(validarDados(atual.dados),opcoes),
    async restaurar({confirmar,aceitarAvisos,sequenciaConferida,sequencias,seguranca,senhaSeguranca}={}){
      if(identico)return {identico:true}
      exigir(confirmar===true&&(!temAvisos||aceitarAvisos===true),'CONFIRMACAO')
      exigir(sequenciaConferida===true,'CONFERIR_CONTADORES')
      const copia=await abrirArquivo(seguranca,senhaSeguranca)
      exigir(canonico(copia.dados)===canonico(atual.dados),'COPIA_PREVENTIVA')
      const novo=montar(c.dados,atual.dados,sequencias)
      const espaco=await globalThis.navigator?.storage?.estimate?.()
      if(espaco?.quota!=null&&espaco.usage!=null)
        exigir(espaco.quota-espaco.usage>=new TextEncoder().encode(canonico(novo)).length*2,'SEM_ESPACO')
      return substituir(db,atual,novo)
    }}
}
