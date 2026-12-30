# Lume 1.0 — matriz de funcionalidades

Os 37 itens foram aprovados. A coluna Decisões remete aos cenários adicionais obrigatórios do [registro oficial](DECISOES-V1.md). Situação descreve a versão original. RF identifica o requisito funcional e CA o teste de aceitação futuro. Prioridade técnica A indica fundamento ou proteção crítica, B indica complemento obrigatório. Complexidade estimada B baixa, M média, A alta. Base indica função atual, Parcial indica cobertura incompleta e Novo indica ausência do fluxo integrado.

A fase é a entrega principal. Dependências indicam números de RF necessários ao fluxo completo, inclusive em fases posteriores. A coluna Cópia indica o impacto nos backups. Offline pressupõe navegador compatível e preparação prévia.

## Situação local após 08.5 e 08.6

Avaliação da interface por fluxo disponível. O aceite e os testes físicos permanecem separados deste levantamento.

| Estado | Requisitos | Observação |
|---|---|---|
| Implementados (28) | RF01–04, RF07–14, RF16, RF18–20, RF22–25, RF28–35 | Inclui impressão em PDF pelo navegador, XLSX e CSV nativos, consulta isolada, histórico e recuperação de lotes em até 30 dias |
| Parciais (5) | RF05, RF06, RF15, RF17, RF21 | Edição de vínculos complexos, correção manual de ciclo, sugestões durante o lançamento, correção de usos e edição conjunta de compras ainda não têm todos os controles na interface |
| Parciais (2) | RF36, RF37 | Central interna e vistos disponíveis. Aviso de atualização depende da etapa PWA. A anonimização cobre o cadastro arquivado, não textos livres em outros registros ou backups. Política definitiva de retenção pendente, sem descarte automático |
| Pendentes (2) | RF26 e RF27 | Funcionamento offline após fechar o navegador e instalação pertencem à Fase 09 |

## Financeiro e configurações

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF01 | Dashboard financeiro | Consolidar o período e atalhos | B | A | 06,11,17,36 | Datas de efeito | Saldo, ticket e contagens | Cartões de resumo | Recalcular totais | Sim | 08 | CA01 — Receber pacote em janeiro e usar em fevereiro separa os dois indicadores, sem divisão por zero ou receita alheia | Parcial | D01, D03, D04, D05, D06, D07, D08, D11, D17 |
| RF02 | Personalização de serviços e preços | Sugerir tarifa editável | A | M | 04 | Catálogo e preços vigentes | Congelar valor cobrado | Editor e seleção | Incluir inativos | Sim | 05 | CA02 — Reajustes preservam atendimentos e pesos de pacotes já vendidos | Base | D02, D14 |
| RF03 | Categorias e subcategorias de despesas | Organizar despesas em dois níveis | A | M | — | Hierarquia e nomes históricos | Agrupar uma vez | Cadastro e filtro | Manter hierarquia | Sim | 05 | CA03 — Desativar categoria impede novo uso e mantém busca histórica | Parcial | D05, D06 |
| RF04 | Formas de pagamento personalizáveis | Gerir meios ativos e antigos | A | M | — | Meio e comportamento no crédito | Determinar preço e efeito | Lista configurável | Preservar meios antigos | Sim | 05 | CA04 — Renomear ou desativar mantém filtros e pagamentos prévios | Parcial | D04, D05 |
| RF05 | Edição de lançamentos | Corrigir movimento vinculado | A | A | 33 | Revisão e vínculos | Substituir efeito original | Revisão antes de salvar | Guardar alterações | Sim | 05 | CA05 — Editar gasto com três itens recalcula todos os custos ou rejeita a operação inteira | Novo | D01, D03, D04, D05, D06, D07, D11, D12, D16, D17 |
| RF06 | Múltiplos cartões | Separar compras e ciclos por cartão | A | A | 04 | ID, estado, três modos e datas | Débito único | Seletor e faturas | Incluir ciclos antigos | Sim | 05 | CA06 — Testar compra, fechamento e vencimento em cartões distintos, corte inclusivo, fevereiro e correção manual rastreável | Parcial | D04, D12 |
| RF07 | Despesas recorrentes | Controlar previsões e confirmação | A | A | 03,04 | Série e ocorrência única | Só realizado afeta saldo | Lista de vencidas | Preservar confirmações | Sim | 05 | CA07 — Validar semana, mês e ano, dia 31 após fevereiro e reabertura sem duplicar ou debitar previsão | Novo | D04, D05, D08, D13 |
| RF08 | Duplicação de lançamentos | Reaproveitar formulário | B | M | 05 | Novo ID | Sem efeito até salvar | Rascunho revisável | Salvar apenas confirmado | Sim | 08 | CA08 — Cancelar cópia mantém contagem e confirmar não repete consumo de pacote | Novo | D05, D06, D11 |

## Consultas e relatórios

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF09 | Pesquisa avançada | Localizar por texto ou código | B | M | 14,20 | Referências pesquisáveis | Respeitar universo encontrado | Campo de busca | Recriar índices | Sim | 08 | CA09 — Buscar joao encontra João e buscar código isola o cadastro | Novo | D04, D07 |
| RF10 | Combinação de filtros | Cruzar critérios e ordenar | A | A | 09 | Datas distintas e estados | Somar só correspondências | Chips e limpar | Derivar resultados | Sim | 08 | CA10 — Filtrar período e cartão ajusta contagem e totais, limpar recupera conjunto | Parcial | D01, D04, D05, D06, D11, D12 |
| RF11 | Gráficos financeiros | Visualizar distribuição e tendência | B | M | 10 | Séries derivadas | Conciliar pontos e totais | Gráfico e tabela | Regenerar séries | Sim | 08 | CA11 — Soma das categorias bate com despesas filtradas inclusive em período vazio | Parcial | D01, D04, D06, D09, D17 |
| RF12 | Relatórios de serviços e clientes | Analisar produção e pagamentos | B | A | 10,16,17 | Sessões e recebimentos | Separar rateio de caixa | Relatório por dimensão | Recalcular indicadores | Sim | 08 | CA12 — Quatro usos de pacote mostram quatro serviços e um recebimento | Novo | D01, D02, D09, D11, D15, D17 |
| RF13 | Exportação em PDF e Excel | Gerar PDF, XLSX e CSV localmente | B | A | 10,12 | Metadados do relatório | Repetir totais filtrados | Prévia e salvar | Relatório não restaura | Com recursos locais | 08 | CA13 — Sem rede, abrir os três arquivos e comparar filtros, acentos e valores com a tela | Novo | D09 |

## Clientes

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF14 | Cadastro e código exclusivo | Identificar homônimas | A | M | — | Identidade e código distintos | Permitir vínculo sem receita | Cadastro mínimo | Validar unicidade | Sim | 06 | CA14 — Homônimas têm IDs distintos. Avulso anônimo conta e pacote sem cliente é recusado | Novo | D03, D07, D10 |
| RF15 | Busca automática de clientes | Sugerir durante atendimento | B | M | 14 | Vínculo pelo ID | Evitar associação errada | Sugestões e cadastro rápido | Preservar seleção confirmada | Sim | 08 | CA15 — Digitar nome sem acento oferece nome e código e não cria sem confirmar | Novo | D07 |
| RF16 | Ficha individual e histórico | Derivar histórico individual | B | A | 14,17 | Eventos por pessoa | Somar pagamentos reais | Ficha com períodos | Recalcular ficha | Sim | 08 | CA16 — Corrigir uso atualiza visitas e não altera total pago pela cliente | Novo | D01, D02, D03, D07, D08, D10, D11, D15, D17 |
| RF17 | Sistema de pacotes | Vender e consumir sessões | A | A | 02,14,33 | Contrato, pagamento e usos | Receber uma vez | Venda e uso compatível | Validar saldo de sessões | Sim | 05 | CA17 — Cotas separadas, rateio exato e uma receita. Cancelar sugere devolução dos usos restantes sem pagá-la automaticamente | Novo | D01, D02, D03, D07, D08, D14, D15, D17 |
| RF18 | Avisos de renovação | Acompanhar limite, validade e renovação | B | M | 17 | Estado por contrato | Renovar separadamente | Ação na ficha | Manter anterior e leitura | Sim | 08 | CA18 — Mostrar limite individual e total, avisar sete dias antes, bloquear vencido e registrar prorrogação | Novo | D02, D03, D08 |
| RF19 | Lembretes de aniversário | Lembrar datas opcionais | B | M | 14 | Nascimento e antecedência | Nenhum | Hoje e próximos | Incluir preferência | Sim | 08 | CA19 — Avisar sete dias antes e ajustar 29/02 para 28/02 só em ano comum | Novo | D07, D08 |

## Materiais

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF20 | Cadastro de materiais | Identificar insumo e unidade | A | M | 03 | Material e unidade | Base dos custos | Catálogo | Incluir inativos | Sim | 06 | CA20 — Desativar item mantém histórico e impede nova seleção | Novo | D06, D18 |
| RF21 | Reposição vinculada às despesas | Registrar compra e reposição juntas | A | A | 20,06 | Uma despesa, várias linhas | Uma única saída | Campos condicionais | Validar vínculo | Sim | 05 | CA21 — Três itens de R$ 30, R$ 45 e R$ 15 geram uma despesa de R$ 90. Rejeitar diferença após ajustes | Novo | D04, D06, D12, D16, D18 |
| RF22 | Histórico de reposições | Exibir ciclos e compras | B | M | 21 | Eventos datados | Distinguir compra e débito | Linha do tempo | Recuperar datas reais | Sim | 08 | CA22 — Antecipação aparece entre compras sem encerrar ciclo anterior | Novo | D06, D16, D18 |
| RF23 | Estimativa de duração | Estimar intervalos comparáveis | B | A | 22 | Quantidade, unidade e ciclos | Sem débito | Média e extremos | Derivar amostra | Sim | 05 | CA23 — Um intervalo não basta. Dois comparáveis permitem estimativa distinta da duração manual | Novo | D06, D18 |
| RF24 | Previsão de próximas reposições | Projetar reposição provável | B | M | 23 | Último ciclo e preferência | Sem baixa financeira | Data estimada | Recalcular projeções | Sim | 05 | CA24 — Nova reposição válida atualiza a previsão e desligar aviso a oculta da central | Novo | D06, D08, D18 |
| RF25 | Evolução de preços dos materiais | Comparar custo por unidade | B | M | 21 | Valores e quantidades | Custo separado do caixa | Curva e tabela | Recriar série | Sim | 08 | CA25 — Duas unidades por R$ 20 e três por R$ 30 mostram mesmo preço unitário | Novo | D06, D16 |

## Experiência e segurança

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF26 | Funcionamento offline | Operar após preparação inicial | A | A | 28 | Dados separados do cache | Gravar sem rede | Estado offline | Exportar sem rede | Após preparação | 09 | CA26 — Em modo avião reabrir, lançar, fechar e conferir saldo e dados após atualização | Novo | D09, D10 |
| RF27 | Instalação no celular | Instalar em dispositivo compatível | B | M | 26 | Origem e contexto de uso | Nenhum | Ícone e instruções | Orientar transferência | Primeiro acesso online | 09 | CA27 — Iniciar pelo ícone em Android e iOS e conferir persistência no contexto instalado | Novo | D09, D10 |
| RF28 | Backup e restauração | Exportar e substituir com segurança | A | A | 32,33,37 | Versão e conjunto completo | Conciliar saldos | Prévia e confirmação | JSON integral | Sim | 07 | CA28 — Validar cópia preventiva e confirmação. Falha preserva destino e sucesso preserva IDs, vínculos e totais | Novo | D07, D10 |
| RF29 | Backup criptografado | Proteger arquivo por senha | A | A | 28 | Parâmetros públicos do formato | Nenhum | Senha e alerta de perda | Cópia autenticada | Com Web Crypto | 07 | CA29 — Oferecer proteção por padrão e avisar antes de JSON simples. Senha incorreta não grava | Novo | D09, D10 |
| RF30 | Lembretes de backup | Avisar atraso e alterações | B | M | 28 | Data e revisão exportada | Nenhum | Estado e frequência | Distinguir origem e destino | Sim | 07 | CA30 — Lembrar após sete dias por padrão, aceitar ajuste e indicar mudanças desde a última cópia | Novo | D08, D10 |
| RF31 | Bloqueio por PIN | Restringir acesso local | A | A | 28 | Verificador local e inatividade | Bloquear ações | Tela de desbloqueio | Sem segredo no arquivo | Sim | 08 | CA31 — Bloquear após cinco minutos por padrão. Recuperação exige cópia protegida válida e preserva base sem confirmação | Novo | D10 |
| RF32 | Lixeira e recuperação | Excluir e restaurar vínculos | A | A | 33 | Estado recuperável | Excluir do saldo e reintegrar | Lixeira e confirmação | Incluir recuperáveis | Sim | 06 | CA32 — Recuperar dentro da janela padrão de 30 dias sem duplicar lançamentos ou exceder cota. Sem expurgo legal automático | Novo | D03, D05, D06, D07, D10 |
| RF33 | Histórico de alterações | Registrar operações relevantes | A | M | — | Evento e referência mínima | Rastrear correções | Histórico local | Incluir eventos minimizados | Sim | 06 | CA33 — Edição e restauração deixam evento sem PIN ou contato pessoal | Novo | D03, D04, D05, D07, D10, D11, D12, D17 |
| RF34 | Tema claro e escuro | Oferecer claro, escuro e automático | B | B | — | Preferência visual | Nenhum | Contraste nos três modos | Incluir escolha | Sim | 08 | CA34 — Automático acompanha sistema e escolha explícita persiste após reabrir | Parcial | D10 |
| RF35 | Consulta de backups no computador | Abrir cópia sem importar | A | A | 28,29,10,13 | Contexto temporário isolado | Totais só da cópia | Faixa somente leitura | Original intocado | Com arquivo local | 07 | CA35 — Filtrar, exportar e fechar sem modificar arquivo ou dados locais | Novo | D09, D10 |
| RF36 | Central de avisos | Reunir alertas locais | B | A | 06,07,18,19,24,30 | Identidade do aviso e leitura | Nenhum lançamento automático | Prioridade e atalhos | Preferências e estados | Ao abrir ou retomar | 08 | CA36 — Atualizar avisos por serviço e pacote sem repetição. Permitir configurar e marcar como visto | Novo | D04, D05, D06, D08, D10, D13, D18 |
| RF37 | Gerenciamento de dados pessoais | Consultar, corrigir, exportar e minimizar | A | A | 14,32,33 | Retenção e anonimização | Preservar comprovantes necessários | Controles na ficha | Respeitar remoções | Sim | 06 | CA37 — Exportar só a titular solicitada e anonimizar sem alterar totais ou reexpor contato pelo histórico | Novo | D03, D07, D09, D10 |

## Fase 04 · Rastreabilidade aprovada

Cada número retoma o RF e o CA completos acima. X identifica simultaneamente a entidade do [dicionário](DICIONARIO-DADOS-V1.md) e o plano de índices e chaves da [arquitetura](ARQUITETURA-DADOS-V1.md). O identifica a [operação crítica](INTEGRIDADE-DADOS-V1.md). O intervalo X01–19 corresponde ao escopo total, com as exclusões de portabilidade do [backup](ESTRUTURA-BACKUP-V1.md). Em consulta de arquivo os caminhos equivalentes operam em memória. Cobertura documental aprovada.

| RF nº | Critério | Entidades e índices | Campos e vínculos principais | Operações |
| --- | --- | --- | --- | --- |
| 01 | CA01 | X11, X12, X13 | recebimentoPrevisto, pagamento e efeito por atendimentoId, dataPrevista, situacao, dataAtendimento e atribuidoCent por contrato | O01, O08, O16 |
| 02 | CA02 | X04, X06, X11, X12 | tarifas por meioId, baseCent e preço congelado em cotas | O14, O01, O02 |
| 03 | CA03 | X05, X13 | paiId e classe.subcategoriaId da saída | O14, O07 |
| 04 | CA04 | X06, X13 | ativo e nomeMeio por meioId | O14, O08 |
| 05 | CA05 | X13, X17, X19 | valorCent e ajusteCent por movimentoId, mudancas | O08 |
| 06 | CA06 | X07, X13, X19 | cartaoId liga diaCorte e regra ao ciclo e efeito | O07, O08 |
| 07 | CA07 | X14, X15, X13 | inicio e frequencia geram competencia por serieId, quitação por ocorrenciaId | O13, O11 |
| 08 | CA08 | X12, X13, X17 | novo id para valorCent e itens, sem reutilizar sessaoId | O21 |
| 09 | CA09 | X09, X12, X13 | nomeBusca e codigo via clienteId, descricao da entrada | O16 |
| 10 | CA10 | X05, X06, X07, X09, X12, X13, X17 | efeito e valorCent por cartaoId, classe, meioId, clienteId e materialId via itens | O16 |
| 11 | CA11 | X05, X13 | classe.categoriaId agrupa valorCent por efeito | O16 |
| 12 | CA12 | X09, X11, X12, X13 | clienteId e servicoId ligam entregas a recebimentos por contratoId | O16 |
| 13 | CA13 | X03, X12, X13 | salao e recorte de movimentos por atendimentoId e efeito | O16 |
| 14 | CA14 | X01, X09, X11, X12 | proximaCliente gera codigo para clienteId opcional no avulso | O14, O01, O02 |
| 15 | CA15 | X09, X12 | nomeBusca e codigo selecionam clienteId | O16, O14 |
| 16 | CA16 | X09, X11, X12, X13 | clienteId reúne dataAtendimento, sessaoId e pagamento | O16, O04 |
| 17 | CA17 | X04, X09, X10, X11, X12, X13 | modeloId, cotas e sessaoId, contratoId no recebimento e originalId na reversão | O02, O03, O04, O05, O06 |
| 18 | CA18 | X03, X11, X12, X18, X19 | validade e limiteSessoes por contratoId, alvoId e ciclo | O15, O14 |
| 19 | CA19 | X03, X09, X18 | nascimento, diaBissexto e aniversarioDias por alvoId | O15 |
| 20 | CA20 | X05, X08, X16, X17 | unidadeId, classe e ativo no material ligado por materialId | O14 |
| 21 | CA21 | X13, X16, X17 | movimentoId reúne materialId, brutoCent e ajusteCent | O07, O08 |
| 22 | CA22 | X13, X16, X17 | compra da despesa por movimentoId, tipo da linha por materialId | O16 |
| 23 | CA23 | X08, X16, X17 | inicioUso, fimUso, quantidade e unidadeId por materialId, duracaoDias manual | O16 |
| 24 | CA24 | X03, X16, X17, X18 | avisar e avisoDias por materialId ligado ao alvoId | O15, O16 |
| 25 | CA25 | X08, X13, X16, X17 | brutoCent, ajusteCent e quantidade por unidadeId e compra | O16 |
| 26 | CA26 | X01, X12, X13 | bancoVersao e marca abrangem visita e valorCent local | O01, O16, O19 |
| 27 | CA27 | X01, X02 | id da base e geracao no contexto da origem instalada, ícone externo ao banco | O16, O19 |
| 28 | CA28 | X01–19 | base.id, marca e referências por id no manifesto, local separado | O17, O12 |
| 29 | CA29 | X01–19 | marca identifica conteúdo protegido, verificador excluído | O17, O12 |
| 30 | CA30 | X01, X02, X03, X18 | backupDias e ultimaCopia, marcaExportada ligada à base | O15, O17 |
| 31 | CA31 | X02, X03 | verificador e ultimaAtividade aplicam inatividadeMin localmente | O18, O12 |
| 32 | CA32 | X01–19 | excluidoEm e loteId no conjunto elegível, conferir sessaoId | O09, O10 |
| 33 | CA33 | X01, X19 | marca une ação, alvos e mudancas à revisão | O08, O12 |
| 34 | CA34 | X01, X03 | tema por baseId | O14, O16 |
| 35 | CA35 | X01–19 | manifesto por baseId e marca, relações portáteis em memória sem local | O16 |
| 36 | CA36 | X03, X09, X11, X12, X13, X15, X16, X18 | silenciados, alvoId e ciclo por tipo, vistoEm e resolvidoEm | O15 |
| 37 | CA37 | X09, X11, X12, X13, X19 | contato, nomeBusca, notas e vínculos por clienteId e alvos | O16, O20 |

Casos complementares em [integridade](INTEGRIDADE-DADOS-V1.md) com vínculos adicionais aos CA existentes. Para D11 a D18 aplicar respectivamente 26 a 33 aos RF indicados em [decisões](DECISOES-V1.md), incluindo as coleções X e O01–O08, O11, O13–O16 e O21 conforme o evento. Para RF14/17/28–31/35 verificar 34–37, para gravações RF01/05/07/17/21/32–33 verificar 38, para RF14/28 verificar 39 e para RF26–29 verificar 40. Usar O12, O17–O19 para proteção, restauração e atualização.

## Fase 05 · Implementação por critério

P indica funcionalidade parcial com regra implementada e testada em memória. N indica entrega ainda não implementada. Os números finais indicam dependências principais, 06 para persistência e transações, 07 para cópias, 08 para telas e arquivos, 09 para PWA e 12 para validação legal. Nenhum CA de ponta a ponta foi homologado. Letras A–J remetem aos [fluxos integrados](TESTES-FASE-05.md) e nomes de módulo aos arquivos unitários. Para N a coluna de alcance identifica o trabalho futuro.

| Referência | Decisões | Módulo e funções | Testes | Alcance do critério e limitações | Estado e fases |
| --- | --- | --- | --- | --- | --- |
| RF01 / CA01 | D01, D03, D04, D05, D06, D07, D08, D11, D17 | indicadores.indicadores e caixa.caixa | A–D, J | separação de médias, caixa e pendências | P · 06/08 |
| RF02 / CA02 | D02, D14, D20 | caixa.preco, pacotes.contratar | caixa e pacotes | tarifa e referências históricas | P · 06/08 |
| RF03 / CA03 | D05, D06 | validacoes.classe e caixa.caixa | caixa | raiz e filtro, falta gestão da hierarquia | P · 06/08 |
| RF04 / CA04 | D04, D05 | caixa.entrada e indicadores.indicadores | J | vínculo e agrupamento, falta gestão | P · 06/08 |
| RF05 / CA05 | D01, D03, D04, D05, D06, D07, D11, D12, D16, D17, D22, D23 | materiais.adquirir e integridade.propor | integridade, E | reconciliação e revisões | P · 06/08 |
| RF06 / CA06 | D04, D12, D24 | cartoes.cicloCartao e corrigirCiclo | cartoes, H | três efeitos, datas e correção | P · 06/08 |
| RF07 / CA07 | D04, D05, D08, D13 | recorrencias.gerar e quitar | recorrencias, G | competências, confirmação e limites | P · 06/08 |
| RF08 / CA08 | D05, D06, D11 | integridade.propor | integridade | somente prevenção de repetição, falta duplicação assistida | P · 06/08 |
| RF09 / CA09 | D04, D07 | — | — | busca textual | N · 06/08 |
| RF10 / CA10 | D01, D04, D05, D06, D11, D12 | caixa.caixa e datas.periodo | caixa e regressão | filtros escalares sem chips nem ordenação de tela | P · 06/08 |
| RF11 / CA11 | D01, D04, D06, D09, D17 | indicadores.compararPeriodos | indicadores, J | grupos e diferenças sem gráficos | P · 06/08 |
| RF12 / CA12 | D01, D02, D09, D11, D15, D17, D19 | indicadores.indicadores | C, J | produção separada de vendas, sem relatório por titular completo | P · 06/08 |
| RF13 / CA13 | D09 | — | — | PDF, XLSX e CSV | N · 06/08 |
| RF14 / CA14 | D03, D07, D10 | validacoes.id e pacotes.contratar | validacoes e pacotes | identidade e titular, falta emissão de código | P · 06/08 |
| RF15 / CA15 | D07 | — | — | sugestões de clientes | N · 06/08 |
| RF16 / CA16 | D01, D02, D03, D07, D08, D10, D11, D15, D17, D19 | pacotes.corrigirUso e indicadores.indicadores | pacotes, C | uso e média, falta ficha individual | P · 06/08 |
| RF17 / CA17 | D01, D02, D03, D07, D08, D14, D15, D17, D19, D20 | pacotes.contratar, utilizar e devolucoes.reverter | pacotes, devolucoes, C–D | rateio, cotas e devolução | P · 06/08 |
| RF18 / CA18 | D02, D03, D08 | pacotes.situacao, prorrogar e renovar | pacotes | limites e vencimento sem central | P · 06/08 |
| RF19 / CA19 | D07, D08 | — | — | aniversários | N · 06/08 |
| RF20 / CA20 | D06, D18, D21 | materiais.validarMaterial | materiais | validação de cadastro | P · 06/08 |
| RF21 / CA21 | D04, D06, D12, D16, D18, D21, D22, D23, D24 | materiais.adquirir e custo | materiais, E–F | gratuidade e pagamento único | P · 06/08 |
| RF22 / CA22 | D06, D16, D18, D21 | materiais.historico | materiais, F | antecipação e preços | P · 06/08 |
| RF23 / CA23 | D06, D18, D21 | materiais.estimar | materiais | intervalos válidos e duração manual | P · 06/08 |
| RF24 / CA24 | D06, D08, D18, D21 | materiais.estimar | materiais | previsão, falta gestão de avisos | P · 06/08 |
| RF25 / CA25 | D06, D16, D21, D22, D23 | materiais.historico | materiais | custo por unidade | P · 06/08 |
| RF26 / CA26 | D09, D10 | — | — | offline e atualização | N · 06/09 |
| RF27 / CA27 | D09, D10 | — | — | instalação | N · 06/09 |
| RF28 / CA28 | D07, D10 | — | — | backup e restauração | N · 06/07/08 |
| RF29 / CA29 | D09, D10 | — | — | criptografia | N · 06/07/08 |
| RF30 / CA30 | D08, D10 | — | — | lembrete de cópia | N · 06/07/08 |
| RF31 / CA31 | D10 | — | — | PIN | N · 06/08 |
| RF32 / CA32 | D03, D05, D06, D07, D10 | integridade.lixeira e validarConjunto | integridade, I | recuperação e conflito de cota | P · 06/08 |
| RF33 / CA33 | D03, D04, D05, D07, D10, D11, D12, D17 | integridade.propor | integridade | recibo mínimo em memória, falta trilha persistente | P · 06/08 |
| RF34 / CA34 | D10 | — | — | tema | N · 06/08 |
| RF35 / CA35 | D09, D10 | — | — | consulta de arquivos | N · 06/07/08 |
| RF36 / CA36 | D04, D05, D06, D08, D10, D13, D18 | pacotes.situacao, cartoes.pendente e materiais.estimar | pacotes, H, materiais | condições calculáveis, falta central | P · 06/08 |
| RF37 / CA37 | D03, D07, D09, D10 | — | — | gestão de dados pessoais | N · 06/08/12 |
