import {abrir,consultar,gravar,novoId} from '../../public/js/dados/banco.mjs'
import {exportar,consultarBackup,prepararRestauracao,confirmarCopia,lembrete} from '../../public/js/dados/backup.mjs'
import {resumo} from '../../public/js/dados/arquivo.mjs'
import {avulso,realizar,exigir} from '../../public/js/core/index.mjs'

async function rejeitar(p,codigo){
  try{await p}catch(e){if(!codigo||e.code===codigo)return;throw e}
  throw Error('Era esperada uma falha')
}
const simples={simples:true,aceitoExposicao:true}
const blob=o=>new Blob([JSON.stringify(o)])
const confirmar={confirmar:true,aceitarAvisos:true,sequenciaConferida:true}
async function salvar(db,alteracoes,lixeira){
  const [{revisao}]=await consultar(db,'base')
  return gravar(db,{operacaoId:novoId(),revisao,alteracoes,lixeira})
}
async function dados(db){
  return JSON.parse(await (await exportar(db,simples)).text()).conteudo.dados
}
export async function verificar(sqlite,senha){
  const a=await abrir(novoId()),b=await abrir(novoId())
  try{
    const meioId=novoId(),servicoId=novoId(),cliente=novoId(),dia='2024-04-02'
    const {atendimento,movimento}=avulso({id:novoId(),servicoId,dataPrevista:dia},
      {id:novoId(),meioId,valorCent:1500,pagamento:dia})
    await salvar(a,[{loja:'meios',registro:{id:meioId,nome:'Pix',tipo:'comum'}},
      {loja:'clientes',registro:{id:cliente,nome:'Exemplo'}},
      {loja:'servicos',registro:{id:servicoId,nome:'Teste'}},
      {loja:'atendimentos',registro:realizar(atendimento,dia,dia)},
      {loja:'movimentos',registro:movimento}])
    await salvar(a,[{loja:'avisos',registro:{tipo:'backup',alvoId:(await consultar(a,'base'))[0].id,ciclo:'1'}}])
    exigir(!(await dados(a)).avisos.length,'AVISO_LOCAL')
    const loteId=novoId()
    await salvar(a,undefined,{id:movimento.id,loteId})
    const lixeira=await consultarBackup(await exportar(a,simples))
    exigir(lixeira.resumo.excluidos===2&&lixeira.resumo.saldo===0)
    await salvar(a,undefined,{id:movimento.id,loteId,recuperar:true})
    const original=await dados(a),antes=await dados(b),perfil=await consultar(b,'local')
    const protegido=await exportar(a,{senha})
    exigir((await lembrete(a)).lembrar&&!original.local&&Object.keys(original).length===18)
    await rejeitar(consultarBackup(protegido,novoId()))
    const consulta=await consultarBackup(protegido,senha)
    exigir(consulta.indicadores().saldo===1500&&consulta.resumo.saldo===1500)
    exigir(JSON.stringify(antes)===JSON.stringify(await dados(b)))
    await confirmarCopia(a,protegido,senha)
    const aviso=await lembrete(a)
    exigir(!aviso.lembrar&&!aviso.alterado&&(await lembrete(a,new Date(Date.now()+7*86400000).toISOString())).lembrar)
    const [preferencias]=await consultar(a,'preferencias')
    await salvar(a,[{loja:'preferencias',rev:preferencias.rev,registro:{...preferencias,backupDias:3}}])
    const atualizado=await lembrete(a)
    exigir(atualizado.dias===3&&atualizado.alterado&&!atualizado.lembrar)
    const simplesA=await exportar(a,simples)
    const invalido=JSON.parse(await simplesA.text())
    invalido.conteudo.dados.movimentos[0].meioId=novoId()
    await rejeitar(consultarBackup(blob(invalido)),'INTEGRIDADE')
    const {integridade,...corpo}=invalido.conteudo
    integridade.resumo=await resumo(corpo)
    await rejeitar(consultarBackup(blob(invalido)),'REFERENCIA')
    await rejeitar(consultarBackup(new Blob(['{"a":1,"a":2}'])),'CHAVE_REPETIDA')
    const plano=await prepararRestauracao(b,await exportar(a,{senha}),senha)
    exigir(plano.avisos.includes('Outra base'))
    const seguranca=await plano.gerarSeguranca(simples)
    await rejeitar(plano.restaurar({seguranca}),'CONFIRMACAO')
    await rejeitar(plano.restaurar({...confirmar,seguranca:simplesA}),'COPIA_PREVENTIVA')
    // Injetar colisão já após enfileirar as primeiras substituições.
    const add=IDBObjectStore.prototype.add
    IDBObjectStore.prototype.add=function(r){
      if(this.name==='movimentos')add.call(this,r)
      return add.call(this,r)
    }
    try{await rejeitar(plano.restaurar({...confirmar,seguranca}),'DUPLICADO')}
    finally{IDBObjectStore.prototype.add=add}
    exigir(JSON.stringify(antes)===JSON.stringify(await dados(b))&&JSON.stringify(perfil)===JSON.stringify(await consultar(b,'local')))
    await plano.restaurar({...confirmar,seguranca})
    const destino=await dados(b)
    Object.assign(original,await dados(a))
    for(const k of Object.keys(original))if(!['base','historico'].includes(k))
      exigir(JSON.stringify(original[k])===JSON.stringify(destino[k]),k)
    exigir(destino.historico.length===original.historico.length+1&&destino.base[0].id===original.base[0].id)
    exigir((await consultarBackup(await exportar(b,simples))).resumo.saldo===1500)
    await rejeitar(plano.restaurar({...confirmar,seguranca}),'CONFLITO')
    const clienteB=destino.clientes[0]
    await salvar(b,[{loja:'clientes',registro:{...clienteB,nome:'Editada'},rev:clienteB.rev}])
    const volta=await prepararRestauracao(a,await exportar(b,simples))
    await volta.restaurar({...confirmar,seguranca:simplesA})
    exigir((await consultar(a,'movimentos')).length===1&&(await consultar(a,'clientes'))[0].nome==='Editada')
    exigir((await lembrete(a)).alterado)
    const legado=await prepararRestauracao(b,new Blob([sqlite]),senha)
    exigir(legado.entrada.saldo===3000)
    await legado.restaurar({...confirmar,seguranca:await legado.gerarSeguranca(simples)})
    const convertido=await dados(b)
    exigir(convertido.base[0].sequenciaCaixa==='3'&&convertido.servicos[0].tarifas[0].precoCent===3200&&
      !convertido.servicos[0].ativo&&convertido.movimentos.length===2&&convertido.atendimentos.length===1)
    return 'OK — 8 cenários de backup, incluindo reversão atômica e ida e volta'
  }finally{a.close();b.close()}
}
