import {exigir, inteiro, id, data, quantidade, texto} from '../core/index.mjs'

// X01–X19. Vírgula combina caminhos, ! exige unicidade.
export const indices = {
  base: '',
  local: 'perfil!',
  preferencias: 'baseId!',
  servicos: 'nome',
  categorias: 'paiId',
  meios: '',
  cartoes: '',
  unidades: 'sigla!',
  clientes: 'codigo! nomeBusca estado,nomeBusca',
  modelos: 'nome',
  contratos: 'codigo! clienteId,contratacao validade anteriorId',
  atendimentos: 'dataPrevista dataAtendimento clienteId,dataAtendimento servicoId,dataAtendimento contratoId sessaoId',
  movimentos: 'efeito recebimentoPrevisto pagamento compra valorCent estado,efeito classe.categoriaId,efeito classe.subcategoriaId,efeito meioId,efeito cartaoId,efeito atendimentoId contratoId ocorrenciaId originalId',
  series: 'inicio',
  ocorrencias: 'serieId,competencia! vencimento',
  materiais: 'nome',
  itens: 'recebimentoId,ordem! movimentoId materialId materialId,inicioUso',
  avisos: 'tipo,alvoId,ciclo! alteradoEm',
  historico: 'criadoEm marca',
}

const campos = {
  base: 'bancoVersao:I=1 revisao:N=0 marca:U anterior:U? proximaCliente:I=1 proximoPacote:I=1 sequenciaCaixa:S? fonteId:U?',
  local: 'perfil:S=dispositivo verificador:S? falhas:N=0 bloqueioAte:T? ultimaAtividade:T? ultimaCopia:T? marcaExportada:U? baseExportada:U? geracao:U',
  preferencias: 'baseId:U salao:S? tema:E=auto inatividadeMin:I=5 backupDias:I=7 aniversarioDias:N=7 diaBissexto:E=28-02 validadeDias:N=7 limiteSessoes:N=1 contasDias:N? materiaisDias:N? silenciados:[E]=[]',
  servicos: 'nome:S ativo:B=true baseCent:M? tarifas:[Tarifa]=[]',
  categorias: 'nome:S paiId:U? ativa:B=true',
  meios: 'nome:S tipo:E ativo:B=true',
  cartoes: 'nome:S diaCorte:I? diaVencimento:I? regra:E ativo:B=true',
  unidades: 'sigla:S nome:S ativa:B=true',
  clientes: 'codigo:S nome:S nomeBusca:S nascimento:D? contato:S? nota:S? estado:E=ativa',
  modelos: 'nome:S ativo:B=true componentes:[Componente] totalCent:M?',
  contratos: 'codigo:S clienteId:U modeloId:U? anteriorId:U? nome:S contratacao:D validade:D? totalCent:M cotas:[Cota] canceladoEm:T? nota:S?',
  atendimentos: 'clienteId:U? servicoId:U? nomeServico:S dataPrevista:D? situacao:E dataAtendimento:D? contratoId:U? sessaoId:U? atribuidoCent:Z nota:S?',
  movimentos: 'tipo:E valorCent:V estado:E recebimentoPrevisto:D? efeito:D? pagamento:D? compra:D? meioId:U nomeMeio:S descricao:S? nota:S? classe:Classe? cartaoId:U? ciclo:Ciclo? atendimentoId:U? contratoId:U? ocorrenciaId:U? originalId:U? ajusteCent:A=0',
  series: 'nome:S classe:Classe previstoCent:M meioId:U cartaoId:U? frequencia:E inicio:D fim:D? ativa:B=true',
  ocorrencias: 'serieId:U competencia:S vencimento:D nome:S classe:Classe previstoCent:M meioId:U nomeMeio:S cartaoId:U? nomeCartao:S?',
  materiais: 'nome:S classe:Classe unidadeId:U ativo:B=true duracaoDias:I? avisoDias:N? avisar:B=true nota:S?',
  itens: 'ordem:I movimentoId:U? recebimentoId:U compra:D gratuito:B descontoCent:Z=0 acrescimoCent:Z=0 materialId:U nomeMaterial:S unidadeId:U sigla:S quantidade:Q brutoCent:Z ajusteCent:A=0 tipo:E inicioUso:D? fimUso:D? nota:S?',
  avisos: 'tipo:E alvoId:U ciclo:S vistoEm:T? resolvidoEm:T?',
  historico: 'acao:E alvos:[Alvo] mudancas:[Mudanca]=[] marca:U',
  Origem: 'fonteId:U tabela:S chave:S papel:S',
  CicloLegado: 'nome:S regra:E diaCorte:I? diaVencimento:I? fechamento:D? vencimento:D? corrigido:B=false',
  Tarifa: 'meioId:U precoCent:M',
  Componente: 'servicoId:U quantidade:I',
  Classe: 'categoriaId:U nome:S subcategoriaId:U? subnome:S?',
  Cota: 'servicoId:U nome:S precoCent:Z cortesia:B=false quantidade:I sessoes:[Sessao]',
  Sessao: 'id:U valorCent:Z canceladaEm:T?',
  Ciclo: 'nome:S regra:E diaCorte:I diaVencimento:I fechamento:D vencimento:D corrigido:B=false',
  Alvo: 'loja:S id:U',
  Mudanca: 'alvo:Alvo campo:S antes:S? depois:S?'
}

function validar(tipo,v,campo){
  if(tipo.endsWith('?'))return v==null?null:validar(tipo.slice(0,-1),v,campo)
  if(tipo.startsWith('[')){
    exigir(Array.isArray(v),'LISTA')
    return Array.from(v,x=>validar(tipo.slice(1,-1),x,campo))
  }
  switch(tipo){
    case 'S': case 'E':
      exigir(typeof v==='string'&&!/[\x00-\x1f\x7f]/.test(v),'TEXTO')
      return texto(v,['descricao','nota'].includes(campo)?120:Infinity)
    case 'I': case 'M': return inteiro(v,1)
    case 'N': case 'Z': return inteiro(v,0)
    case 'V': exigir(v!==0,'ZERO'); return inteiro(v)
    case 'A': return inteiro(v)
    case 'B': exigir(typeof v==='boolean','BOOLEANO'); return v
    case 'U': return id(v)
    case 'Q': quantidade(v); return v
    case 'D': return data(v)
    case 'T': exigir(typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v,'INSTANTE'); return v
    default: return formatar(tipo,v)
  }
}

export function formatar(loja,dados){
  const comum=Object.hasOwn(indices,loja)?
    'id:U versao:I=1 rev:I=1 criadoEm:T alteradoEm:T excluidoEm:T? loteId:U? origem:Origem? ':''
  const registro={}
  for(const campo of (comum+campos[loja]).split(' ')){
    const [nome,tipo,padrao]=campo.split(/[:=]/)
    let v=dados[nome]
    if(v===undefined&&padrao!==undefined)
      v=['auto','ativa','28-02','dispositivo'].includes(padrao)?padrao:JSON.parse(padrao)
    registro[nome]=validar(nome==='ciclo'&&dados.estado==='legado'?'CicloLegado?':tipo,v,nome)
  }
  // Opcional para manter a leitura de cópias anteriores sem alterar sua forma.
  if(loja==='preferencias'&&Object.hasOwn(dados,'logo')){
    exigir(dados.logo===null||typeof dados.logo==='string'&&dados.logo.length<700000&&/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(dados.logo),'LOGO')
    registro.logo=dados.logo
  }
  exigir(Object.keys(dados).every(k=>Object.hasOwn(registro,k)),'CAMPO')
  return registro
}
