import * as m from '../core/index.mjs'
import {normalizar} from '../dados/operacoes.mjs'
import {hoje,resumo} from './dados.mjs'
import {esc,botao,dataBR} from './elementos.mjs'
import {campo,escolher,opcao} from './formulario.mjs'
import {bloco,detalhe} from './cadastros.mjs'
import {exportar} from './exportacao.mjs'

const tipos={avulso:'Avulso',pacote:'Pacote',outra:'Outra entrada',despesa:'Despesa',devolucao:'Devolução',estorno:'Estorno'}
const rotulos={clientes:'Cliente',servicos:'Serviço',categorias:'Categoria',sub:'Subcategoria',meios:'Pagamento',cartoes:'Cartão',materiais:'Material'}
const menu=(k,t,obj)=>`<label>${t}<select name="${k}">${Object.entries(obj).map(([v,n])=>opcao(v,n)).join('')}</select></label>`
function apurar(b,f,periodo){
 const {movimentos,contas,data}=resumo(b,'intervalo',periodo.inicio,periodo.fim)
 const indice=lista=>new Map(lista.map(x=>[x.id,x]))
 const ms=indice(movimentos),cs=indice(b.clientes),ps=indice(b.contratos),at=indice(b.atendimentos),os=indice(contas)
 const pagos=new Map(),itens=new Map()
 for(const r of movimentos)if(r.estado!=='cancelado')pagos.set(r.contratoId||r.atendimentoId,r)
 for(const i of b.itens){
   if(!itens.has(i.movimentoId))itens.set(i.movimentoId,[])
   itens.get(i.movimentoId).push(i)
 }
 const min=f.min?m.centavos(f.min,{zero:true}):0,max=f.max?m.centavos(f.max,{zero:true}):Infinity
 if(max<min)throw Error()
 const termo=f.busca.trim()?normalizar(f.busca):''
 const entre=d=>d>=periodo.inicio&&d<=periodo.fim
 const contexto=(r,visita)=>{
   const origem=ms.get(r.originalId)??r,a=visita??at.get(origem.atendimentoId),p=ps.get(origem.contratoId)
   const c=cs.get(a?.clienteId??p?.clienteId),linhas=itens.get(r.id)??[]
   const estado=r.estado==='previsto'?'Previsto':m.pendente(r,hoje())?'Pendente':'Realizado'
   const nome=r.descricao||os.get(r.id)?.nome||a?.nomeServico||p?.nome||tipos[r.tipo]
   const dia=f.data==='atendimento'?a?.dataAtendimento:f.data==='compra'?r.compra:f.data==='vencimento'?r.ciclo?.vencimento??r.vencimento:visita?a.dataAtendimento:data(r)
   const valor=Math.abs(visita?visita.atribuidoCent:r.valorCent)
   if(!entre(dia)||valor<min||valor>max||f.estado&&estado!==f.estado)return
   if(f.tipo&&!(f.tipo===r.tipo||f.tipo==='entrada'&&['avulso','pacote','outra'].includes(r.tipo)||
     f.tipo==='recorrencia'&&(r.ocorrenciaId||os.has(r.id))||f.tipo==='reposicao'&&linhas.length||f.tipo==='visita'&&a))return
   if(f.clientes&&c?.id!==f.clientes||f.meios&&r.meioId!==f.meios||f.cartoes&&r.cartaoId!==f.cartoes||
     f.categorias&&r.classe?.categoriaId!==f.categorias||f.sub&&r.classe?.subcategoriaId!==f.sub||
     f.materiais&&!linhas.some(i=>i.materialId===f.materiais)||
     f.servicos&&(a?a.servicoId!==f.servicos:!p?.cotas.some(x=>x.servicoId===f.servicos)))return
   if(termo&&!normalizar([r.id,r.atendimentoId,r.contratoId,a?.id,nome,c?.codigo,c?.nome,c?.id,p?.nome,p?.codigo,a?.nomeServico,a?.nota,r.nota,r.nomeMeio,r.classe?.nome,r.classe?.subnome,r.ciclo?.nome,
     ...linhas.flatMap(i=>[i.nomeMaterial,i.nota,i.materialId]),...(p?.cotas.map(x=>x.nome)??[])].join(' ')).includes(termo))return
   return {r,dia,nome,estado,cliente:c?c.nome+' · '+c.codigo:'Sem identificação',linhas}
 }
 const lista=movimentos.filter(r=>r.estado!=='cancelado').map(r=>contexto(r)).filter(Boolean)
 lista.sort((a,b)=>f.ordem==='nome'?a.nome.localeCompare(b.nome):f.ordem==='valor'?b.r.valorCent-a.r.valorCent:b.dia.localeCompare(a.dia))
 const visitas=b.atendimentos.filter(a=>{
   const r=pagos.get(a.contratoId||a.id)
   return r&&contexto(r,a)&&['realizado','legado'].includes(a.situacao)&&a.dataAtendimento<=hoje()
 })
 const amplo={inicio:'0001-01-01',fim:'9999-12-31',hoje:hoje()}
 const ind=m.indicadores(lista.map(x=>x.r),visitas,amplo)
 const grupos=new Map(),dias=new Map(),clientes=new Map()
 function agregar(t,k,v){
   if(!k)return
   if(!grupos.has(t))grupos.set(t,new Map())
   const g=grupos.get(t)
   g.set(k,m.soma([g.get(k)??0,v]))
 }
 for(const {r,dia,cliente,estado,linhas} of lista){
   if(estado!=='Realizado')continue
   if(!dias.has(dia))dias.set(dia,[])
   dias.get(dia).push(r)
   if(r.tipo==='despesa'){
     agregar('Categorias',r.classe?.nome,-r.valorCent)
     agregar('Subcategorias',r.classe?.subnome,-r.valorCent)
     agregar('Cartões',r.ciclo?.nome,-r.valorCent)
     for(const i of linhas)if(!f.materiais||i.materialId===f.materiais){
       agregar('Materiais',i.nomeMaterial,m.custo(i))
       const [l]=m.historico([i],i.materialId,i.unidadeId)
       agregar('Preço por unidade',i.nomeMaterial+' / '+i.sigla+' · '+dataBR(i.compra)+' · '+i.id.slice(0,6),l.unitarioCent)
     }
   }
   agregar('Pagamentos · saldo',r.nomeMeio,r.valorCent)
   if(['pacote','avulso','devolucao','estorno'].includes(r.tipo)){
     if(!clientes.has(cliente))clientes.set(cliente,[])
     clientes.get(cliente).push(r)
   }
   if(r.tipo==='pacote')agregar('Vendas de pacotes','Recebido',r.valorCent)
 }
 let saldo=0
 for(const d of [...dias.keys()].sort()){
   const i=m.indicadores(dias.get(d),[],amplo)
   saldo=m.soma([saldo,i.saldo])
   agregar('Saldo acumulado',dataBR(d),saldo)
   agregar('Ticket médio',dataBR(d),i.ticket)
 }
 for(const a of visitas){
   const c=cs.get(a.clienteId)
   agregar('Serviços · atribuído',a.nomeServico,a.atribuidoCent)
   agregar('Serviços · visitas',a.nomeServico,1)
   agregar('Frequência · visitas',dataBR(a.dataAtendimento),1)
   agregar('Clientes · visitas',c?c.nome+' · '+c.codigo:'Sem identificação',1)
   if(a.sessaoId)agregar('Pacotes usados · atribuído',a.nomeServico,a.atribuidoCent)
 }
 for(const [nome,rs] of clientes){
   const valores=m.caixa(rs,amplo)
   agregar('Clientes · recebido bruto',nome,valores.bruto)
   agregar('Clientes · devoluções',nome,valores.devolucoes)
   agregar('Clientes · pagamento líquido',nome,valores.liquido)
 }
 const producao=visitas.map(a=>[dataBR(a.dataAtendimento),a.nomeServico,cs.get(a.clienteId)?.nome||'Sem identificação',a.sessaoId?'Sessão':'Avulso',a.atribuidoCent/100])
 return {lista,ind,grupos,producao}
}
export function consultas(main,b,moeda){
 const filtros=menu('periodo','Período',{mes:'Mês',dia:'Dia',semana:'Semana',ano:'Ano',intervalo:'Intervalo'})+
 campo('inicio','Referência ou início','date',hoje(),'required')+campo('fim','Fim do intervalo','date',hoje(),'required')+
 menu('data','Data',{efeito:'Efeito financeiro',compra:'Compra',atendimento:'Atendimento',vencimento:'Vencimento'})+
 menu('tipo','Tipo',{'':'Todos',entrada:'Entradas',...tipos,visita:'Atendimentos',reposicao:'Reposições',recorrencia:'Recorrências'})+
 menu('estado','Situação',{'':'Todas',Realizado:'Realizado',Pendente:'Pendente',Previsto:'Previsto'})+
 Object.entries(rotulos).map(([k,n])=>escolher(k,n,k==='sub'?b.categorias.filter(x=>x.paiId):k==='categorias'?b.categorias.filter(x=>!x.paiId):b[k].map(x=>({...x,nome:x.codigo?x.nome+' · '+x.codigo:x.nome})),'Todos')).join('')+
 campo('min','Mínimo (R$)','text')+campo('max','Máximo (R$)','text')+campo('comparar','Comparar desde (opcional)','date')+campo('ate','Comparar até','date')+menu('ordem','Ordenar',{dia:'Data',valor:'Valor',nome:'Nome'})
 main.innerHTML=`<h1>Consultas</h1><form class="card painel consulta"><input type="search" name="busca" placeholder="Pesquisar nome, código ou descrição" aria-label="Pesquisa">
 <details><summary>Filtros e ordenação</summary><section class="grade">${filtros}</section></details>
 <div><button class="principal">Aplicar</button><button type="reset">Limpar tudo</button></div></form><div id="resultado"></div>`
 const form=main.querySelector('form'),out=main.querySelector('#resultado')
 function atualizar(){
  const f=Object.fromEntries(new FormData(form)),p=m.periodo(f.periodo,f.inicio,f.fim)
  const {lista,ind:i,grupos,producao}=apurar(b,f,p)
  const texto=[dataBR(p.inicio)+' – '+dataBR(p.fim),...Array.from(form.elements).filter(x=>x.name&&x.value&&!['inicio','fim'].includes(x.name)).map(x=>(x.labels?.[0]?.firstChild.textContent??'Busca')+': '+(x.selectedOptions?.[0]?.text??x.value))].join(' · ')
  const totais={'Receitas brutas':i.bruto,Despesas:i.despesas,Devoluções:i.devolucoes,Estornos:i.estornos,'Receita líquida':i.liquido,Saldo:i.saldo,'Crédito pendente':i.creditoPendente,Previsões:i.previsto,'Ticket médio':i.ticket,'Produção atribuída':i.atribuido,'Média por visita':i.media}
  const series=[['Receitas e despesas',new Map(Object.entries(totais).slice(0,3))],...grupos]
  if(f.comparar||f.ate){
    const anterior=apurar(b,f,m.periodo('intervalo',f.comparar,f.ate)).ind
    const delta=m.compararPeriodos(i,anterior)
    series.push(['Variação sobre o intervalo comparado',new Map([['Receitas',delta.bruto],['Despesas',delta.despesas],['Saldo',delta.saldo],['Ticket médio',delta.ticket]])])
  }
  const rows=[[b.preferencias[0].salao||'Studio Heloisa Gama'],['Relatório Lume · não é backup'],[texto],[lista.length+' lançamentos · '+i.atendimentos+' visitas'],...Object.entries(totais).map(([k,v])=>[k,v/100])]
  function grafico([titulo,g]){
    const n=titulo.endsWith('visitas'),max=Array.from(g.values()).reduce((a,v)=>Math.max(a,Math.abs(v)),1)
    rows.push([titulo,n?'Quantidade':'R$'])
    return bloco(titulo,Array.from(g,([k,v])=>{
     rows.push([k,n?v:v/100])
     return detalhe(k,n?v:moeda(v))+`<progress aria-label="${esc(k)}" max="${max}" value="${Math.abs(v)}"></progress>`
    }).join(''))
  }
  const charts=series.map(grafico)
  const tabela=[['Data','Lançamento','Tipo','Cliente','Pagamento','Situação','R$'],...lista.map(({dia,nome,r,cliente,estado})=>[dataBR(dia),nome,tipos[r.tipo],cliente,r.nomeMeio??'',estado,r.valorCent/100])]
  const visitas=[['Data','Serviço','Cliente','Tipo','Atribuído (R$)'],...producao]
  rows.push(...tabela,['Produção · não soma ao caixa'],...visitas)
  const tab=linhas=>'<table>'+linhas.map(row=>'<tr>'+row.map(v=>'<td>'+esc(typeof v==='number'?moeda(Math.round(v*100)):v)+'</td>').join('')+'</tr>').join('')+'</table>'
  out.innerHTML=`<p>${esc(texto)}</p><div class="colunas cadastros"><div class="pilha">${charts[0]}${bloco('Resultado · '+lista.length+' lançamentos',Object.entries(totais).map(([k,v])=>detalhe(k,moeda(v))).join(''))}</div>
  <div class="pilha">${bloco('Relatórios',`<p>${esc(rows[0][0])} · ${i.atendimentos} visitas</p><small>Caixa por lançamento integral. Produção por data do atendimento, sem nova receita. Confira os dados pessoais. Relatórios não restauram dados.</small><div>${['PDF','XLSX','CSV'].map(t=>botao('rel-'+t,t)).join('')}</div><small>Para PDF, escolha Salvar como PDF na impressão.</small>`)}
  ${charts.slice(1,3).join('')}</div></div>
  <details class="card painel"><summary>Gráficos por serviço, cliente e categoria</summary><div class="grade">${charts.slice(3).join('')||'Sem outras séries.'}</div></details>
  <section class="card painel tabela"><h2>Lançamentos</h2>${tab(tabela)}${lista.length?'':'Nenhum lançamento. Use Limpar tudo para remover os filtros.'}</section><section class="card painel tabela"><h2>Atendimentos · produção</h2>${tab(visitas)}</section>`
  out.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
    if(moeda(0)==='••••')return alert('Mostre os valores no início antes de exportar.')
    if(confirm('Exportar o relatório com os dados exibidos?'))exportar(btn.textContent.toLowerCase(),[['Gerado em '+new Date().toLocaleString('pt-BR')],...rows])
  })
 }
 function aplicar(){try{atualizar()}catch{out.textContent='Confira o intervalo e os valores.'}}
 form.onsubmit=e=>{e.preventDefault();form.querySelector('details').open=false;aplicar()}
 form.onreset=()=>setTimeout(aplicar)
 form.oninput=()=>out.textContent='Aplique os filtros para atualizar o relatório.'
 aplicar()
}
