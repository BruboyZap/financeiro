# Lume 1.0 — matriz de funcionalidades

Os 37 itens foram aprovados. A coluna Decisões remete aos cenários adicionais obrigatórios do [registro oficial](DECISOES-V1.md). Situação descreve a versão original. RF identifica o requisito funcional e CA o teste de aceitação futuro. Prioridade técnica A indica fundamento ou proteção crítica, B indica complemento obrigatório. Complexidade estimada B baixa, M média, A alta. Base indica função atual, Parcial indica cobertura incompleta e Novo indica ausência do fluxo integrado.

A fase é a entrega principal. Dependências indicam números de RF necessários ao fluxo completo, inclusive em fases posteriores. A coluna Cópia indica o impacto nos backups. Offline pressupõe navegador compatível e preparação prévia.

## Financeiro e configurações

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF01 | Dashboard financeiro | Consolidar o período e atalhos | B | A | 06,11,17,36 | Datas de efeito | Saldo, ticket e contagens | Cartões de resumo | Recalcular totais | Sim | 08 | CA01 — Receber pacote em janeiro e usar em fevereiro separa os dois indicadores, sem divisão por zero ou receita alheia | Parcial | D01, D03, D04, D05, D06, D07, D08 |
| RF02 | Personalização de serviços e preços | Sugerir tarifa editável | A | M | 04 | Catálogo e preços vigentes | Congelar valor cobrado | Editor e seleção | Incluir inativos | Sim | 05 | CA02 — Reajustes preservam atendimentos e pesos de pacotes já vendidos | Base | D02 |
| RF03 | Categorias e subcategorias de despesas | Organizar despesas em dois níveis | A | M | — | Hierarquia e nomes históricos | Agrupar uma vez | Cadastro e filtro | Manter hierarquia | Sim | 05 | CA03 — Desativar categoria impede novo uso e mantém busca histórica | Parcial | D05, D06 |
| RF04 | Formas de pagamento personalizáveis | Gerir meios ativos e antigos | A | M | — | Meio e comportamento no crédito | Determinar preço e efeito | Lista configurável | Preservar meios antigos | Sim | 05 | CA04 — Renomear ou desativar mantém filtros e pagamentos prévios | Parcial | D04, D05 |
| RF05 | Edição de lançamentos | Corrigir movimento vinculado | A | A | 33 | Revisão e vínculos | Substituir efeito original | Revisão antes de salvar | Guardar alterações | Sim | 05 | CA05 — Editar gasto com três itens recalcula todos os custos ou rejeita a operação inteira | Novo | D01, D03, D04, D05, D06, D07 |
| RF06 | Múltiplos cartões | Separar compras e ciclos por cartão | A | A | 04 | ID, estado, três modos e datas | Débito único | Seletor e faturas | Incluir ciclos antigos | Sim | 05 | CA06 — Testar compra, fechamento e vencimento em cartões distintos, corte inclusivo, fevereiro e correção manual rastreável | Parcial | D04 |
| RF07 | Despesas recorrentes | Controlar previsões e confirmação | A | A | 03,04 | Série e ocorrência única | Só realizado afeta saldo | Lista de vencidas | Preservar confirmações | Sim | 05 | CA07 — Validar semana, mês e ano, dia 31 após fevereiro e reabertura sem duplicar ou debitar previsão | Novo | D04, D05, D08 |
| RF08 | Duplicação de lançamentos | Reaproveitar formulário | B | M | 05 | Novo ID | Sem efeito até salvar | Rascunho revisável | Salvar apenas confirmado | Sim | 08 | CA08 — Cancelar cópia mantém contagem e confirmar não repete consumo de pacote | Novo | D05, D06 |

## Consultas e relatórios

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF09 | Pesquisa avançada | Localizar por texto ou código | B | M | 14,20 | Referências pesquisáveis | Respeitar universo encontrado | Campo de busca | Recriar índices | Sim | 08 | CA09 — Buscar joao encontra João e buscar código isola o cadastro | Novo | D04, D07 |
| RF10 | Combinação de filtros | Cruzar critérios e ordenar | A | A | 09 | Datas distintas e estados | Somar só correspondências | Chips e limpar | Derivar resultados | Sim | 08 | CA10 — Filtrar período e cartão ajusta contagem e totais, limpar recupera conjunto | Parcial | D01, D04, D05, D06 |
| RF11 | Gráficos financeiros | Visualizar distribuição e tendência | B | M | 10 | Séries derivadas | Conciliar pontos e totais | Gráfico e tabela | Regenerar séries | Sim | 08 | CA11 — Soma das categorias bate com despesas filtradas inclusive em período vazio | Parcial | D01, D04, D06, D09 |
| RF12 | Relatórios de serviços e clientes | Analisar produção e pagamentos | B | A | 10,16,17 | Sessões e recebimentos | Separar rateio de caixa | Relatório por dimensão | Recalcular indicadores | Sim | 08 | CA12 — Quatro usos de pacote mostram quatro serviços e um recebimento | Novo | D01, D02, D09 |
| RF13 | Exportação em PDF e Excel | Gerar PDF, XLSX e CSV localmente | B | A | 10,12 | Metadados do relatório | Repetir totais filtrados | Prévia e salvar | Relatório não restaura | Com recursos locais | 08 | CA13 — Sem rede, abrir os três arquivos e comparar filtros, acentos e valores com a tela | Novo | D09 |

## Clientes

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF14 | Cadastro e código exclusivo | Identificar homônimas | A | M | — | Identidade e código distintos | Permitir vínculo sem receita | Cadastro mínimo | Validar unicidade | Sim | 06 | CA14 — Homônimas têm IDs distintos. Avulso anônimo conta e pacote sem cliente é recusado | Novo | D03, D07, D10 |
| RF15 | Busca automática de clientes | Sugerir durante atendimento | B | M | 14 | Vínculo pelo ID | Evitar associação errada | Sugestões e cadastro rápido | Preservar seleção confirmada | Sim | 08 | CA15 — Digitar nome sem acento oferece nome e código e não cria sem confirmar | Novo | D07 |
| RF16 | Ficha individual e histórico | Derivar histórico individual | B | A | 14,17 | Eventos por pessoa | Somar pagamentos reais | Ficha com períodos | Recalcular ficha | Sim | 08 | CA16 — Corrigir uso atualiza visitas e não altera total pago pela cliente | Novo | D01, D02, D03, D07, D08, D10 |
| RF17 | Sistema de pacotes | Vender e consumir sessões | A | A | 02,14,33 | Contrato, pagamento e usos | Receber uma vez | Venda e uso compatível | Validar saldo de sessões | Sim | 05 | CA17 — Cotas separadas, rateio exato e uma receita. Cancelar sugere devolução dos usos restantes sem pagá-la automaticamente | Novo | D01, D02, D03, D07, D08 |
| RF18 | Avisos de renovação | Acompanhar limite, validade e renovação | B | M | 17 | Estado por contrato | Renovar separadamente | Ação na ficha | Manter anterior e leitura | Sim | 08 | CA18 — Mostrar limite individual e total, avisar sete dias antes, bloquear vencido e registrar prorrogação | Novo | D02, D03, D08 |
| RF19 | Lembretes de aniversário | Lembrar datas opcionais | B | M | 14 | Nascimento e antecedência | Nenhum | Hoje e próximos | Incluir preferência | Sim | 08 | CA19 — Avisar sete dias antes e ajustar 29/02 para 28/02 só em ano comum | Novo | D07, D08 |

## Materiais

| ID | Nome | Descrição | Prioridade | Complexidade | Depende de | Dados | Financeiro | Interface | Cópia | Offline | Fase | Aceitação | Situação | Decisões |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| RF20 | Cadastro de materiais | Identificar insumo e unidade | A | M | 03 | Material e unidade | Base dos custos | Catálogo | Incluir inativos | Sim | 06 | CA20 — Desativar item mantém histórico e impede nova seleção | Novo | D06 |
| RF21 | Reposição vinculada às despesas | Registrar compra e reposição juntas | A | A | 20,06 | Uma despesa, várias linhas | Uma única saída | Campos condicionais | Validar vínculo | Sim | 05 | CA21 — Três itens de R$ 30, R$ 45 e R$ 15 geram uma despesa de R$ 90. Rejeitar diferença após ajustes | Novo | D04, D06 |
| RF22 | Histórico de reposições | Exibir ciclos e compras | B | M | 21 | Eventos datados | Distinguir compra e débito | Linha do tempo | Recuperar datas reais | Sim | 08 | CA22 — Antecipação aparece entre compras sem encerrar ciclo anterior | Novo | D06 |
| RF23 | Estimativa de duração | Estimar intervalos comparáveis | B | A | 22 | Quantidade, unidade e ciclos | Sem débito | Média e extremos | Derivar amostra | Sim | 05 | CA23 — Um intervalo não basta. Dois comparáveis permitem estimativa distinta da duração manual | Novo | D06 |
| RF24 | Previsão de próximas reposições | Projetar reposição provável | B | M | 23 | Último ciclo e preferência | Sem baixa financeira | Data estimada | Recalcular projeções | Sim | 05 | CA24 — Nova reposição válida atualiza a previsão e desligar aviso a oculta da central | Novo | D06, D08 |
| RF25 | Evolução de preços dos materiais | Comparar custo por unidade | B | M | 21 | Valores e quantidades | Custo separado do caixa | Curva e tabela | Recriar série | Sim | 08 | CA25 — Duas unidades por R$ 20 e três por R$ 30 mostram mesmo preço unitário | Novo | D06 |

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
| RF33 | Histórico de alterações | Registrar operações relevantes | A | M | — | Evento e referência mínima | Rastrear correções | Histórico local | Incluir eventos minimizados | Sim | 06 | CA33 — Edição e restauração deixam evento sem PIN ou contato pessoal | Novo | D03, D04, D05, D07, D10 |
| RF34 | Tema claro e escuro | Oferecer claro, escuro e automático | B | B | — | Preferência visual | Nenhum | Contraste nos três modos | Incluir escolha | Sim | 08 | CA34 — Automático acompanha sistema e escolha explícita persiste após reabrir | Parcial | D10 |
| RF35 | Consulta de backups no computador | Abrir cópia sem importar | A | A | 28,29,10,13 | Contexto temporário isolado | Totais só da cópia | Faixa somente leitura | Original intocado | Com arquivo local | 07 | CA35 — Filtrar, exportar e fechar sem modificar arquivo ou dados locais | Novo | D09, D10 |
| RF36 | Central de avisos | Reunir alertas locais | B | A | 06,07,18,19,24,30 | Identidade do aviso e leitura | Nenhum lançamento automático | Prioridade e atalhos | Preferências e estados | Ao abrir ou retomar | 08 | CA36 — Atualizar avisos por serviço e pacote sem repetição. Permitir configurar e marcar como visto | Novo | D04, D05, D06, D08, D10 |
| RF37 | Gerenciamento de dados pessoais | Consultar, corrigir, exportar e minimizar | A | A | 14,32,33 | Retenção e anonimização | Preservar comprovantes necessários | Controles na ficha | Respeitar remoções | Sim | 06 | CA37 — Exportar só a titular solicitada e anonimizar sem alterar totais ou reexpor contato pelo histórico | Novo | D03, D07, D09, D10 |
