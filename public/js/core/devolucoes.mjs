import {ativo,exigir,id,inteiro,referencia,unicos,opcao} from './validacoes.mjs'
import {data} from './datas.mjs'
import {soma,subtrair} from './dinheiro.mjs'
import {validarMovimento} from './caixa.mjs'

/** Em pacote, apenas direitos cancelados e sem uso. Nenhum lançamento na consulta. */
export function elegivel(ms,originalId,contratos=[],visitas=[]){
  unicos(ms)
  const m=validarMovimento(referencia(ms,originalId))
  opcao(m.tipo,['avulso','pacote','outra','despesa'])
  exigir(['confirmado','legado'].includes(m.estado),'ORIGINAL')
  if(m.tipo==='pacote'||m.tipo==='avulso'){
    const campo=m.tipo==='pacote'?'contratoId':'atendimentoId'
    id(m[campo])
    exigir(ms.filter(x=>ativo(x)&&x[campo]===m[campo]).length===1,'DUPLICADO')
  }
  let teto=Math.abs(m.valorCent)
  if(m.tipo==='pacote'){
    const p=referencia(contratos,m.contratoId)
    exigir(p.totalCent===teto,'TOTAL')
    const usadas=new Set(visitas.filter(ativo).map(a=>a.sessaoId))
    teto=soma(p.cotas.flatMap(c=>c.sessoes.filter(s=>s.canceladaEm&&!usadas.has(s.id)).map(s=>inteiro(s.valorCent,0))))
    exigir(teto<=p.totalCent,'TOTAL')
  }
  const anteriores=ms.filter(x=>ativo(x)&&x.originalId===originalId)
  const devolvido=soma(anteriores.map(x=>{
    validarMovimento(x)
    exigir(['estorno','devolucao'].includes(x.tipo)&&x.estado==='confirmado'&&x.efeito>=m.efeito&&Math.sign(x.valorCent)===-Math.sign(m.valorCent),'REVERSAO')
    return Math.abs(x.valorCent)
  }))
  return inteiro(subtrair(teto,devolvido),0)
}
export function reverter(ms,solicitacao,contratos=[],visitas=[]){
  const {originalId,valorCent,pagamento,tipo='devolucao'}=solicitacao
  const limite=elegivel(ms,originalId,contratos,visitas)
  const m=referencia(ms,originalId)
  opcao(tipo,m.tipo==='despesa'?['estorno']:['devolucao','estorno'])
  exigir(solicitacao.confirmado===true&&data(pagamento)>=m.efeito,'CONFIRMACAO')
  exigir(!ms.some(x=>x.id===solicitacao.id),'DUPLICADO')
  return {id:id(solicitacao.id),tipo,estado:'confirmado',originalId,pagamento,efeito:pagamento,
    meioId:id(solicitacao.meioId??m.meioId),valorCent:-Math.sign(m.valorCent)*inteiro(valorCent,1,limite)}
}
