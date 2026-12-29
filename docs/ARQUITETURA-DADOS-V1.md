# Lume 1.0 · Arquitetura aprovada na Fase 04

A unidade de trabalho é uma base de um salão por origem e perfil de navegador. GitHub guarda código e documentação. Cloudflare Pages serviria HTML, CSS e JavaScript nativo estáticos por HTTPS. No primeiro acesso preparar recursos locais da PWA. Depois disso as operações dependem apenas do navegador. Sem conta remota, transmissão de registros, sincronização ou custo obrigatório. Priorizar iPhone 13 e Windows, inclusive instalação e isolamento entre navegador e app instalado.

```mermaid
flowchart LR
  GitHub -->|arquivos públicos| Pages -->|HTTPS| Interface
  Cache[Cache da aplicação] --> Interface
  Interface --> Regras --> Transacao[Transação local] --> IndexedDB
  IndexedDB -->|instantâneo| Arquivo[Backup manual]
  Arquivo --> Validador --> Consulta[Leitura isolada]
  Validador -->|confirmação| Transacao
```

## Por que separar

Cada caixa no [dicionário](DICIONARIO-DADOS-V1.md) é uma coleção consultável. Separar controles do dispositivo da base transferível. Isolar catálogos mutáveis de fatos históricos. Uma tarifa só existe dentro de um serviço, uma cota e seus direitos só dentro do contrato, um ciclo histórico só dentro da compra. Ler e revisar juntos esses conjuntos pequenos evita tabelas auxiliares. Atendimento, ocorrência e item têm histórico e consultas próprias. D06 resolve a dúvida anterior sobre cardinalidade de materiais. A movimentação é a única fonte de caixa. Não persistir saldo, médias, gráficos, previsões calculadas, sessões livres, texto de avisos ou uma segunda cópia dos excluídos.

## Mapa das relações

O lado com círculo aceita zero, a barra representa um e o pé de galinha representa vários. Linhas pontilhadas indicam referências e linhas contínuas incluem composição. A tabela seguinte restringe os casos opcionais por tipo.

```mermaid
erDiagram
  base ||--|| preferencias : define
  local o|..o| base : lembra_exportacao
  servicos ||--o{ tarifas : oferece
  meios ||..o{ tarifas : diferencia
  categorias o|..o{ categorias : agrupa
  categorias ||..o{ classe : raiz
  categorias o|..o{ classe : filha
  movimentos ||--o| classe : classifica
  series ||--|| classe : classifica
  ocorrencias ||--|| classe : congela
  materiais ||--|| classe : sugere
  clientes o|..o{ atendimentos : recebe
  clientes ||..o{ contratos : assina
  modelos ||--|{ componentes : inclui
  servicos ||..o{ componentes : compoe
  modelos o|..o{ contratos : inspira
  contratos o|..o{ contratos : antecede
  contratos ||--|{ cotas : garante
  servicos ||..o{ cotas : identifica
  cotas ||--|{ sessoes : divide
  sessoes o|..o| atendimentos : ocupa_ativa
  contratos o|..o{ atendimentos : utiliza
  servicos o|..o{ atendimentos : executa
  atendimentos o|..o| movimentos : avulso
  contratos o|..|| movimentos : recebimento
  movimentos o|..o{ movimentos : reverte
  meios ||..o{ movimentos : liquida
  cartoes o|..o{ movimentos : financia
  movimentos ||--o| ciclo : congela
  meios ||..o{ series : sugere
  meios ||..o{ ocorrencias : preve
  cartoes o|..o{ series : sugere
  cartoes o|..o{ ocorrencias : preve
  series ||..o{ ocorrencias : gera
  ocorrencias o|..o| movimentos : quita
  movimentos o|..o{ itens : compra
  materiais ||..o{ itens : detalha
  unidades ||..o{ itens : mede
  unidades ||..o{ materiais : padroniza
  base ||--o{ registro : contem_dominio
  lote o|..|{ registro : recupera
  registro ||..o{ avisos : motiva
  registro }o..o{ historico : referencia
```

Registro representa qualquer alvo permitido, inclusive a raiz para alertas técnicos. Lote representa o mesmo loteId, sem coleção própria. Cada classe pertence a exatamente um dos quatro donos alternativos. Toda coleção portátil pertence implicitamente à única base aberta. Origem incorporada liga zero ou uma linha antiga a cada destino, podendo produzir vários destinos com papéis distintos. Local pode recordar a última base exportada mesmo se ela já saiu do aparelho.

## Plano de acesso

Chave primária id em todas. Cada X identifica o conjunto completo de acessos da linha. ! significa índice único, colchetes combinam campos na ordem indicada. Demais caminhos são índices simples. PK significa acesso direto por id. Validar unicidades condicionais na [transação](INTEGRIDADE-DADOS-V1.md), inclusive ao restaurar. Os índices também encontram excluídos.

| Grupo e coleção | Índices além da PK | Dependência e consulta |
| --- | --- | --- |
| X01 base | nenhum | conferir exatamente uma raiz |
| X02 local | perfil! | uma instalação, sem dependência portátil |
| X03 preferencias | baseId! | uma por raiz |
| X04 servicos | nome | tarifas únicas por meio em cada lista |
| X05 categorias | paiId | raiz ou filho direto, sem ciclos |
| X06 meios | nenhum | pequeno catálogo por PK |
| X07 cartoes | nenhum | selecionar por PK inclusive inativos históricos |
| X08 unidades | sigla! | unidade estável |
| X09 clientes | codigo!, nomeBusca, [estado,nomeBusca] | prefixo normalizado e homônimas |
| X10 modelos | nome | validar componentes internamente |
| X11 contratos | codigo!, [clienteId,contratacao], validade, anteriorId | uma cliente, direitos e recebimento obrigatórios |
| X12 atendimentos | dataPrevista, dataAtendimento, [clienteId,dataAtendimento], [servicoId,dataAtendimento], contratoId, sessaoId | pacote exige cliente, contrato e sessão juntos, avulso exige um movimento único, que pode ser previsto sem efeito. Serviço opcional apenas no legado |
| X13 movimentos | efeito, recebimentoPrevisto, pagamento, compra, valorCent, [estado,efeito], [classe.categoriaId,efeito], [classe.subcategoriaId,efeito], [meioId,efeito], [cartaoId,efeito], atendimentoId, contratoId, ocorrenciaId, originalId | um meio, cartão do salão só em despesa a crédito, original só na reversão. Uma quitação ativa por ocorrência |
| X14 series | inicio | percorrer vigentes, parar em fim |
| X15 ocorrencias | [serieId,competencia]!, vencimento | previsão ligada ao modelo até quando paga |
| X16 materiais | nome | uma classe e unidade padrão |
| X17 itens | [recebimentoId,ordem]!, movimentoId, materialId, [materialId,inicioUso] | um material por linha, data própria, uma despesa compartilhada somente quando houver pagamento (D21) |
| X18 avisos | [tipo,alvoId,ciclo]!, alteradoEm | um estado por evento |
| X19 historico | criadoEm, marca | localizar alterações por intervalo e conferir alvos internos |

Não indexar booleanos ou null. Chaves opcionais ausentes do índice exigem outra porta de entrada. Para busca remover diacríticos após decompor Unicode, uniformizar espaços e minúsculas pt-BR, preservar nome original. Para trecho interno, notas, homônimas e múltiplos filtros começar pelo menor intervalo estimado, cruzar IDs relacionados e testar demais condições nos candidatos. Ordenar com desempate por id, paginar pelo par chave e id. Em valores absolutos pesquisar as duas faixas de sinais. Unir receitas a visitas ou contratos para cliente, sem multiplicar caixa pelas sessões. Para pendentes percorrer efeitos futuros e conferir ciclo. Para lixeira ou proveniência rara percorrer coleções por lote ou origem. Medir com volume representativo na Fase 06 antes de acrescentar índices que aumentam espaço e custo de escrita.

## Identificação sem rede

Gerar UUID v4 por crypto.randomUUID em contexto seguro, também para sessões, operações, lotes e marcas. Se indisponível exigir gerador nativo seguro equivalente ou bloquear criação. Nunca derivar do relógio ou nome. Conferir colisões no conjunto e gravar por inclusão exclusiva. Em criação genuína repetir com nova chave antes de vincular. Em importação rejeitar conflito, conservar IDs. IndexedDB não impõe chaves estrangeiras. Conferir tipo, existência, estado, base e vínculo inverso de cada referência no mesmo escopo de escrita. Impedir descarte com dependentes.

CLI-000001 e PAC-000001 são etiquetas sequenciais, no mínimo seis algarismos, únicas por tipo na linhagem. Reservar contador e gravar cadastro no mesmo ato. Nunca reduzir na exclusão, anonimização ou expurgo. Na conversão só numerar cadastros confirmados. Ao transferir a mesma base tomar o maior entre próximos contadores conhecidos e maior código encontrado mais um, inclusive lixeira. Comparar números como inteiros seguros. Uma cópia antiga em aparelho vazio não conhece emissões posteriores. Exigir confirmação da última sequência confiável ou bloquear nova numeração até recuperar o máximo. Sem coordenação externa não há garantia entre cópias divergentes. D10 prevê um editor principal e transferência manual.

Se houver indícios de cópia antiga, comparar primeiro marcas e os dois contadores com metadados locais confiáveis, inclusive arquivados. Se o máximo não for recuperável, manter emissão suspensa até o proprietário confirmar recuperação ou nova faixa documentada acima dos códigos conhecidos. Registrar a decisão em X19. Não prometer unicidade histórica de etiquetas perdidas. O UUID permanece definitivo.

## Pontos de decisão

| Momento | Pendência preservada |
| --- | --- |
| Agora | Agrupamentos e códigos aprovados. Validar precisão técnica na Fase 06. P01 exige separar dados pessoais, P02 exige representar datas e resíduos, P03 e P04 exigem versões e marcas. Exceções comerciais pendentes constam em P02 |
| Fase 05 | D11–D24 aprovadas. P02 resolvida no escopo pago, contratos totalmente gratuitos fora da fase conforme [decisões](DECISOES-V1.md) |
| Fase 06 | P03 validar capacidade, compatibilidade, concorrência, proteção local e recuperação do PIN |
| Fase 07 | P03 validar proteção, versões e recuperação. P04 definir espaço e conciliação manual entre aparelhos |
| Fase 08 | P04 definir horários, agrupamento de alertas simultâneos e fluxo de divergência. P03 avaliar exportadores sob D09 |
| Antes do lançamento | P01 definir com orientação adequada bases legais, prazos por classe, descarte e cópias antigas. P03 rever segurança, licenças e termos gratuitos. Revalidar P04 em dispositivos reais |

Nenhuma instalação autorizada por D09. Avaliar PDF, XLSX e CSV quanto a licença comercial, versão, segurança, tamanho, desempenho e uso offline empacotado sem CDN. Validar todos os critérios da [matriz](MATRIZ-FUNCIONALIDADES.md) antes de publicar.

## Persistência local na Fase 06

Em `public/js/dados/banco.mjs`, `abrir()` abre lume versão 1. O primeiro acesso cria X01–X19 e os índices da tabela, raiz, perfil e preferências. Catálogos começam vazios. Atualização aditiva transacional preserva registros. Outras conexões fecham ao mudar a versão. Em FECHAR_OUTRAS_ABAS fechar abas antigas e tentar novamente. Versão superior impede abertura antiga, sem apagar dados.

`consultar(db, loja, {indice, chave, incluirExcluidos})` retorna uma lista, por padrão ativa. Sem índice busca pela chave primária. Índices compostos usam nomes separados por vírgula e chave em lista ou IDBKeyRange. Exemplo de gravação com a revisão lida antes da edição:

```js
const [base] = await consultar(db, 'base')
const comando = {
  operacaoId: novoId(), revisao: base.revisao,
  alteracoes: [{loja:'clientes', registro:{nome:'Exemplo fictício'}}]
}
const resultado = await gravar(db, comando)
```

Para editar, enviar registro completo atualizado e `rev` anterior ao lado de `registro`. Criar IDs relacionados com `novoId()` antes do cálculo. Enviar juntos os resultados do motor, por exemplo atendimento e movimento de avulso, contrato com nome e pagamento ou itens e despesa de adquirir. Informar cadastros antes dos dependentes. Para excluir substituir alteracoes por `lixeira: {id, loteId: novoId()}`. Para recuperar usar o mesmo lote com `recuperar: true` em novo comando. Janela de 30 dias, sem descarte automático enquanto P01 estiver aberta. Desativar cadastros e arquivar clientes sem direitos pendentes.

`operacoes.mjs` valida o conjunto dentro da escrita, em conjunto com o motor e o formato de `esquema.mjs`. Uma transação abrange as 19 coleções, relê os registros e apenas as chaves do histórico. Escolha para o volume pequeno do salão. Cada comando avança revisão, marca e contadores aplicáveis e inclui X19 sem textos pessoais. Aguardar complete. Em dúvida consultar historico por operacaoId antes de repetir. Reusar o ID na tentativa. Em CONFLITO reler e revisar. Em SEM_ESPACO liberar espaço sem limpar dados do site. Se indisponível, interromper a gravação.

`solicitarPersistencia()` tenta obter proteção contra descarte quando suportada. Mesmo concedida, limpeza do navegador ou perda do aparelho pode apagar dados. Validar Chrome e Safari no iPhone e Opera GX no Windows antes de dados reais. Navegadores, perfis e PWA instalada podem ter bases distintas. Sem sincronização.

Testes na raiz com `node --test` e, no ambiente com Chromium e Playwright Python disponíveis, `python3 tests/indexeddb/executar.py`. O segundo usa perfil temporário, IndexedDB real e dados fictícios. Nenhuma biblioteca é necessária em produção.
