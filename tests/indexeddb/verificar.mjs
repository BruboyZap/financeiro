import {abrir,gravar,consultar,novoId} from '../../public/js/dados/banco.mjs'
import * as m from '../../public/js/core/index.mjs'
import {u,instante,dia,meioId,classe,cartao,contratoBase,pagamento,ids,uso,retorno,gasto,material,lote,serie} from '../fixtures/dados.mjs'

function conferir(ok,msg){if(!ok)throw Error(msg)}
async function falhar(p,code){
  try{await p}catch(e){if(e.code===code)return;throw e}
  throw Error('Esperava '+code)
}
const criar=(loja,registro)=>({loja,registro})
const editar=(loja,r)=>({...criar(loja,r),rev:r.rev})

export async function verificar(){
  const nome='lume-teste-'+novoId()
  let db=await abrir(nome),rev=0
  const lista=(k,op)=>consultar(db,k,op)
  const ler=async(k,chave)=>(await lista(k,{chave}))[0]
  const comando=alteracoes=>({operacaoId:novoId(),revisao:rev,alteracoes})
  async function salvar(c){
    const resultado=await gravar(db,c)
    rev=resultado.revisao
    return resultado.alteracoes.map(x=>x.registro)
  }
  const incluir=(...itens)=>salvar(comando(itens))
  try{
    conferir(db.objectStoreNames.length===19,'coleções')
    const raiz=await ler('base')
    const [cliente]=await incluir(
      criar('clientes',{id:u(11),nome:'Lua'}),
      criar('meios',{id:meioId,tipo:'comum',nome:'Pix'}),
      criar('meios',{id:u(93),tipo:'credito',nome:'Crédito'}),
      criar('servicos',{id:u(12),nome:'Manicure'}),
      criar('servicos',{id:u(13),nome:'Arte'}),
      criar('categorias',{id:classe.categoriaId,nome:classe.nome}),
      criar('cartoes',cartao),criar('unidades',{id:u(25),nome:'Unidade',sigla:'un'}),
      criar('materiais',{...material,classe}),criar('series',serie))
    db.close()
    db=await abrir(nome)
    for(const k of ['base','local','preferencias'])conferir((await lista(k)).length===1,k)
    conferir((await ler('base')).id===raiz.id&&cliente.codigo==='CLI-000001','raiz')
    await incluir(editar('clientes',{...cliente,nome:'Lúa Azul'}))
    conferir((await lista('clientes',{indice:'estado,nomeBusca',chave:['ativa','lua azul']}))[0].rev===2,'edição')
    await falhar(incluir(editar('clientes',cliente)),'REVISAO')
    const {atendimento,movimento}=m.avulso({id:u(1),servicoId:u(12),dataPrevista:dia},
      {id:u(2),meioId,valorCent:5000,pagamento:dia})
    const venda=comando([criar('atendimentos',m.realizar(atendimento,dia,dia)),criar('movimentos',movimento)])
    await salvar(venda)
    await falhar(gravar(db,venda),'REPETICAO')
    conferir((await lista('movimentos')).length===1,'duplicação')
    const [apagado]=await salvar({...comando(),lixeira:{id:u(1)}})
    conferir(!(await ler('movimentos',u(2)))&&!(await ler('atendimentos',u(1))),'lixeira')
    await salvar({...comando(),lixeira:{id:u(1),loteId:apagado.loteId,recuperar:true}})
    conferir((await ler('movimentos',u(2))).valorCent===5000,'recuperação')
    const p=m.contratar(contratoBase,pagamento,ids)
    const [pacote]=await incluir(criar('contratos',{...p.contrato,nome:'Teste'}),criar('movimentos',p.movimento))
    const visita=m.utilizar(pacote,[],uso)
    await incluir(criar('atendimentos',visita))
    conferir((await ler('atendimentos',uso.id)).sessaoId===ids[0]&&pacote.codigo==='PAC-000001','uso')
    const cancelado=m.cancelarContrato(pacote,[visita],instante)
    await incluir(editar('contratos',cancelado),criar('movimentos',m.reverter([p.movimento],retorno,[cancelado],[visita])))
    const compra=m.adquirir(lote,gasto)
    await incluir(criar('movimentos',compra.movimento),...compra.itens.map(r=>criar('itens',r)))
    conferir((await lista('itens',{indice:'movimentoId',chave:gasto.id})).length===3,'compra')
    await falhar(incluir(criar('movimentos',{...compra.movimento,id:u(49)}),criar('itens',{...compra.itens[0],id:u(52),movimentoId:u(49),recebimentoId:u(53)})),'TOTAL')
    conferir(!(await ler('movimentos',u(49))),'total inválido')
    const [credito]=await incluir(criar('movimentos',m.despesa({...gasto,id:u(50),meioId:u(93),cartao})))
    conferir(credito.efeito===dia,'crédito')
    const [conta]=await incluir(criar('ocorrencias',m.gerar(serie,dia,dia)[0]))
    await incluir(criar('movimentos',m.quitar(conta,[],{id:u(51),pagamento:dia})))
    // A segunda inclusão viola o índice único após a primeira ter sido enfileirada.
    await falhar(incluir(criar('clientes',{nome:'Falha'}),criar('unidades',{nome:'Outra',sigla:'un'})),'DUPLICADO')
    conferir((await lista('clientes')).length===1&&(await ler('base')).proximaCliente===2&&
      (await lista('historico')).length===rev,'rollback')
    const outra=await abrir(nome)
    const concorrentes=[db,outra].map(conexao=>gravar(conexao,comando([criar('clientes',{nome:'Teste'})])))
    const resultados=await Promise.allSettled(concorrentes)
    outra.close()
    conferir(resultados.filter(x=>x.reason?.code==='CONFLITO').length===1,'concorrência')
    rev++
    db.onversionchange=null
    await falhar(abrir(nome,2),'FECHAR_OUTRAS_ABAS')
    db.close()
    db=await abrir(nome)
    conferir(db.version===1,'atualização bloqueada')
    db.close()
    db=await abrir(nome,2)
    const atual=await ler('base')
    conferir(atual.bancoVersao===2&&atual.revisao===rev&&(await ler('clientes',u(11))).nome==='Lúa Azul','atualização')
    await falhar(abrir(nome),'VERSAO_MAIS_NOVA')
    return 'OK — 19 coleções, 9 cenários essenciais, crédito, devolução, recorrência e concorrência'
  }finally{db.close()}
}
