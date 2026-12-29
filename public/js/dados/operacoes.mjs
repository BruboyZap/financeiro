import * as motor from '../core/index.mjs'
import {formatar,indices} from './esquema.mjs'

const {exigir,inteiro,opcao,referencia,unicos,ativo}=motor
const financeiras=['contratos','atendimentos','movimentos','ocorrencias','itens']
const avisos=['aniversario','pacote','validade','termino','material','conta','atraso','credito','backup','armazenamento','atualizacao']
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const normalizar=s=>motor.texto(s,Infinity).normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').toLocaleLowerCase('pt-BR')

function numerar(base,loja,r,antes){
  if(loja==='clientes')r.nomeBusca=normalizar(r.nome)
  if(!['clientes','contratos'].includes(loja))return
  if(antes){
    exigir(r.codigo===antes.codigo,'CODIGO')
    return
  }
  const cliente=loja==='clientes', campo=cliente?'proximaCliente':'proximoPacote'
  r.codigo=(cliente?'CLI-':'PAC-')+String(base[campo]).padStart(6,'0')
  base[campo]=inteiro(base[campo]+1,1)
}

// Rótulos históricos vêm do cadastro vigente na inclusão ou mudança de referência.
function completar(b,loja,r,antes){
  function obter(tabela,chave,novo=true){
    const pai=referencia(b[tabela],chave)
    if(novo)exigir(pai.ativo!==false&&pai.ativa!==false&&pai.estado!=='arquivada','INATIVO')
    return pai
  }
  if(r.classe){
    const c=r.classe, a=antes?.classe
    const raiz=obter('categorias',c.categoriaId,c.categoriaId!==a?.categoriaId)
    exigir(!raiz.paiId,'CLASSE')
    const sub=c.subcategoriaId?obter('categorias',c.subcategoriaId,c.subcategoriaId!==a?.subcategoriaId):null
    if(sub)exigir(sub.paiId===raiz.id,'CLASSE')
    r.classe={...c,nome:a?.categoriaId===raiz.id?a.nome:raiz.nome,
      subnome:sub?(a?.subcategoriaId===sub.id?a.subnome:sub.nome):null}
  }
  if(r.meioId){
    const meio=obter('meios',r.meioId,antes?.meioId!==r.meioId)
    if(loja!=='series')r.nomeMeio=antes?.meioId===r.meioId?antes.nomeMeio:meio.nome
    if(loja!=='movimentos'||r.tipo==='despesa')
      exigir((meio.tipo==='credito')===!!r.cartaoId,'CARTAO')
  }
  if(r.cartaoId){
    const cartao=obter('cartoes',r.cartaoId,antes?.cartaoId!==r.cartaoId)
    if(loja==='ocorrencias')r.nomeCartao=antes?.cartaoId===r.cartaoId?antes.nomeCartao:cartao.nome
    if(loja==='movimentos'){
      if(antes?.cartaoId!==r.cartaoId||r.compra!==antes.compra)
        Object.assign(r,motor.cicloCartao(r.compra,cartao))
      else if(!igual(antes.ciclo,r.ciclo))
        exigir(igual(motor.corrigirCiclo(antes,r.ciclo,r.ciclo.corrigido).ciclo,r.ciclo),'CICLO')
    }
  }
  if(r.clienteId)obter('clientes',r.clienteId,r.clienteId!==antes?.clienteId)
  if(loja==='atendimentos'){
    const s=obter('servicos',r.servicoId,r.servicoId!==antes?.servicoId&&!r.contratoId)
    r.nomeServico=antes?.servicoId===s.id?antes.nomeServico:r.contratoId?
      referencia(b.contratos,r.contratoId).cotas.find(c=>c.servicoId===s.id)?.nome:s.nome
  }
  if(loja==='itens'){
    const m=obter('materiais',r.materialId,!antes)
    const u=obter('unidades',r.unidadeId,!antes)
    r.nomeMaterial=antes?.nomeMaterial??m.nome
    r.sigla=antes?.sigla??u.sigla
  }
  if(loja==='materiais')obter('unidades',r.unidadeId,r.unidadeId!==antes?.unidadeId)
  if(loja==='contratos'&&!antes){
    if(r.modeloId)obter('modelos',r.modeloId)
    for(const c of r.cotas)obter('servicos',c.servicoId)
  }
  if(loja==='modelos')for(const c of r.componentes)obter('servicos',c.servicoId,!antes)
  if(loja==='servicos')for(const t of r.tarifas??[])obter('meios',t.meioId,!antes?.tarifas.some(x=>x.meioId===t.meioId))
}

export function validar(b,loja,r,a,leitura=false){
  const fixos={series:['frequencia'],meios:['tipo'],unidades:['sigla'],preferencias:['baseId'],
    contratos:['clienteId','modeloId','anteriorId','totalCent','contratacao'],
    movimentos:['tipo','originalId','contratoId','atendimentoId','ocorrenciaId'],
    itens:['recebimentoId','ordem','materialId','movimentoId','unidadeId'],
    ocorrencias:['serieId','competencia'],atendimentos:['contratoId']}
  if(a)for(const k of fixos[loja]??[])exigir(r[k]===a[k],'VINCULO')
  switch(loja){
    case 'preferencias':
      opcao(r.tema,['claro','escuro','auto'])
      opcao(r.diaBissexto,['28-02','01-03'])
      r.silenciados.forEach(t=>opcao(t,avisos))
      break
    case 'clientes':
      opcao(r.estado,['ativa','arquivada'])
      if(r.estado==='arquivada')for(const p of b.contratos.filter(p=>p.clienteId===r.id))
        exigir(p.cotas.every(c=>!motor.livres(c,b.atendimentos.filter(ativo)).length),'DIREITOS')
      break
    case 'servicos':
      motor.texto(r.nome,60)
      unicos(r.tarifas,t=>t.meioId)
      break
    case 'meios': opcao(r.tipo,['credito','comum']);break
    case 'cartoes':
      opcao(r.regra,['compra','fechamento','vencimento'])
      for(const d of [r.diaCorte,r.diaVencimento])if(r.ativo||d!=null)inteiro(d,1,31)
      break
    case 'categorias':
      if(r.paiId){
        const pai=referencia(b.categorias,r.paiId)
        exigir(!pai.paiId&&(leitura||!r.ativa||pai.ativa),'CLASSE')
      }
      break
    case 'modelos': motor.validarModelo({...r,ativo:true});break
    case 'series': motor.validarSerie(r);break
    case 'ocorrencias':
      if(leitura)break
      if(a)exigir(motor.aberta(a,b.movimentos),'QUITACAO')
      else{
        const serie=referencia(b.series,r.serieId)
        const [prevista]=motor.gerar(serie,r.vencimento,r.vencimento)
        exigir(prevista&&['competencia','previstoCent','meioId','cartaoId'].every(k=>prevista[k]===r[k]),'COMPETENCIA')
      }
      break
    case 'itens':
      opcao(r.tipo,['inicial','termino','antecipada'])
      exigir((!r.inicioUso||r.inicioUso>=r.compra)&&(!r.fimUso||r.inicioUso&&r.fimUso>r.inicioUso),'USO')
      break
    case 'atendimentos': exigir(r.situacao!=='legado','LEGADO');break
    case 'movimentos':
      exigir(r.estado!=='legado','LEGADO')
      if(r.ocorrenciaId){
        const o=referencia(b.ocorrencias,r.ocorrenciaId)
        exigir(o.meioId===r.meioId&&o.cartaoId===r.cartaoId,'QUITACAO')
      }
      if(r.tipo==='despesa'){
        exigir(r.estado==='confirmado'&&r.compra&&r.descricao,'DESPESA')
        if(!r.cartaoId)exigir(!r.ciclo&&r.efeito===r.compra&&r.pagamento===r.compra,'EFEITO')
      }else exigir(!r.ciclo&&!r.compra,'CICLO')
      if(r.originalId&&!a){
        const original=referencia(b.movimentos,r.originalId)
        exigir(original.tipo!=='despesa'||r.tipo==='estorno','REVERSAO')
      }
      if(r.originalId&&a)exigir(a.valorCent===r.valorCent&&a.pagamento===r.pagamento,'REVERSAO')
      break
    case 'contratos':
      if(a){
        exigir(!a.canceladoEm||a.canceladoEm===r.canceladoEm,'CANCELAMENTO')
        const composicao=p=>p.cotas.map(c=>({...c,sessoes:c.sessoes.map(s=>[s.id,s.valorCent])}))
        exigir(igual(composicao(a),composicao(r)),'COTAS')
        for(const [i,c] of a.cotas.entries())for(const [j,s] of c.sessoes.entries())
          if(s.canceladaEm)exigir(r.cotas[i].sessoes[j].canceladaEm===s.canceladaEm,'CANCELAMENTO')
      }
      break
    case 'avisos': {
      const tabelas=['clientes','contratos','contratos','contratos','materiais','ocorrencias','ocorrencias','movimentos','base','base','base']
      const lista=b[tabelas[avisos.indexOf(opcao(r.tipo,avisos))]]
      if(leitura)exigir(lista.some(x=>x.id===r.alvoId),'REFERENCIA')
      else referencia(lista,r.alvoId)
    }
  }
}

function evento(operacaoId,acao,alteracoes,b,agora,marca){
  const alvos=[],mudancas=[]
  for(const {loja,registro:r} of alteracoes){
    const alvo={loja,id:r.id},a=b[loja].find(x=>x.id===r.id)
    alvos.push(alvo)
    if(!a)continue
    for(const campo of Object.keys(r)){
      if(['rev','alteradoEm'].includes(campo)||igual(a[campo],r[campo]))continue
      const seguro=/Cent$|Id$/.test(campo)||['estado','situacao','validade','efeito','pagamento','compra','vencimento','dataAtendimento','quantidade','excluidoEm'].includes(campo)
      const valor=x=>seguro&&x!=null?String(x):null
      mudancas.push({alvo,campo,antes:valor(a[campo]),depois:valor(r[campo])})
    }
  }
  return formatar('historico',{id:operacaoId,acao,alvos,mudancas,marca,criadoEm:agora,alteradoEm:agora})
}

export function preparar(b,{operacaoId,revisao,alteracoes,lixeira},novoId){
  const agora=new Date().toISOString(), raiz=b.base[0]
  motor.id(operacaoId)
  exigir(!b.historico.some(h=>h.id===operacaoId),'REPETICAO')
  exigir(raiz.revisao===revisao,'CONFLITO')
  const base={...raiz,anterior:raiz.marca,marca:novoId(),alteradoEm:agora,
    rev:inteiro(raiz.rev+1),revisao:inteiro(revisao+1)}
  const estado={...b,revisao}
  let acao
  if(lixeira){
    exigir(!alteracoes,'COMANDO')
    acao=lixeira.recuperar?'recuperar':'excluir'
    alteracoes=motor.lixeira(b,lixeira.id,lixeira.loteId??novoId(),agora,lixeira.recuperar)
  }
  exigir(alteracoes?.length,'VAZIO')
  const novos=alteracoes.map(({loja,registro,rev=null})=>{
    exigir(Object.hasOwn(indices,loja)&&!['base','local','historico'].includes(loja),'LOJA')
    const r={...registro,id:registro.id??novoId()}
    const a=b[loja].find(x=>x.id===r.id)
    exigir(a?rev===a.rev:rev===null&&loja!=='preferencias','REVISAO')
    exigir(lixeira||(!r.excluidoEm&&!r.loteId&&(!a||ativo(a))),'LIXEIRA')
    exigir(igual(r.origem??null,a?.origem??null),'ORIGEM')
    Object.assign(r,{criadoEm:a?.criadoEm??agora,alteradoEm:agora,versao:1,rev:inteiro((rev??0)+1)})
    numerar(base,loja,r,a)
    if(!lixeira)completar(estado,loja,r,a)
    const novo=formatar(loja,r)
    if(!lixeira)validar(estado,loja,novo,a)
    if(!financeiras.includes(loja))estado[loja]=[...estado[loja].filter(x=>x.id!==r.id),novo]
    return {loja,registro:novo,rev}
  })
  unicos(novos,x=>x.registro.id)
  unicos(estado.servicos,x=>x.nome.replace(/[A-Z]/g,c=>c.toLowerCase()))
  unicos(estado.meios,x=>x.nome.toLowerCase())
  unicos(estado.categorias,x=>x.paiId+'/'+x.nome.toLowerCase())
  for(const c of estado.categorias)if(c.paiId)exigir(!referencia(estado.categorias,c.paiId).paiId,'CLASSE')
  const financeirasNovas=novos.filter(x=>financeiras.includes(x.loja))
  const final=financeirasNovas.length?
    motor.propor(estado,{operacaoId,revisao,alteracoes:financeirasNovas}).resultado:estado
  if(!financeirasNovas.length)motor.validarConjunto(final)
  for(const r of [...final.series,...final.materiais]){
    const raiz=referencia(final.categorias,r.classe.categoriaId)
    exigir(!raiz.paiId,'CLASSE')
    if(r.classe.subcategoriaId)exigir(referencia(final.categorias,r.classe.subcategoriaId).paiId===raiz.id,'CLASSE')
  }
  for(const m of final.movimentos.filter(ativo)){
    if(m.ajusteCent)exigir(final.itens.some(i=>i.movimentoId===m.id&&ativo(i)),'AJUSTE')
  }
  const sessoes=final.contratos.flatMap(p=>p.cotas.flatMap(c=>c.sessoes))
  unicos([...Object.keys(indices).flatMap(k=>k==='historico'?b.historico:final[k]),...sessoes,{id:operacaoId}])
  if(!acao){
    if(novos.some(x=>x.registro.originalId))acao='devolver'
    else if(novos.some(x=>x.registro.sessaoId))acao='usar'
    else if(novos.some(x=>x.loja==='preferencias'))acao='configurar'
    else if(novos.some(x=>x.registro.canceladoEm))acao='cancelar'
  }
  acao??=novos.some(x=>x.rev!==null)?'editar':'criar'
  const historico=evento(operacaoId,acao,novos,b,agora,base.marca)
  return {base,historico,alteracoes:novos}
}
