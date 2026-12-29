# Lume 1.0 — requisitos oficiais aprovados

Fases 03 a 05 · Escopo de 37 funcionalidades aprovado pelo proprietário. As decisões D01–D24 foram aprovadas. Estimativas e opções técnicas permanecem sujeitas à validação. Este texto descreve o produto pretendido. A [referência original](REFERENCIA-PRE-PWA.md) descreve o sistema que existe hoje.

## Objetivo e rastreabilidade

Permitir que uma pessoa sem experiência técnica gerencie o caixa e a operação de um salão de manicure e pedicure pelo celular, mesmo sem rede após preparação inicial. No computador, permitir consulta segura, relatórios e transferência deliberada do trabalho. Preservar recursos, histórico e identidade visual do Lume.

A [matriz](MATRIZ-FUNCIONALIDADES.md) integra esta especificação. Cada RF corresponde ao CA de mesmo número. Exigir o cenário mínimo da matriz, os detalhes abaixo, as [regras de negócio](REGRAS-DE-NEGOCIO-V1.md) aplicáveis e a validação nas [telas planejadas](PLANEJAMENTO-INTERFACE.md). Nenhum teste futuro é apresentado como executado.

| Escopo | Quantidade | Resultado verificável |
| --- | ---: | --- |
| RF01–08 · Financeiro e configurações | 8 | Caixa explicável por lançamentos sem contagem repetida |
| RF09–13 · Consultas e relatórios | 5 | Lista, gráficos e arquivos conciliados |
| RF14–19 · Clientes | 6 | Identificação, histórico, pacotes e avisos |
| RF20–25 · Materiais | 6 | Reposições, duração e custos por unidade comparável |
| RF26–37 · Experiência e segurança | 12 | Uso local, recuperação, consulta isolada e privacidade |

## Requisitos não funcionais e aceitação transversal

| ID | Compromisso | Como verificar nas fases de testes |
| --- | --- | --- |
| RNF01 | HTML, CSS e JavaScript nativo, IndexedDB, PWA, GitHub e hospedagem estática gratuita no Cloudflare Pages. Sem backend obrigatório, banco remoto, Firebase, Supabase, API paga ou assinatura | Conferir inventário, artefatos públicos, rede, termos e limites antes da publicação |
| RNF02 | Android, iOS e computadores, em português brasileiro, com identidade original e acessibilidade | Testar toque, teclado, zoom, leitores de tela, temas e instalação disponível por plataforma |
| RNF03 | Centavos inteiros, BRL, datas DD/MM/AAAA e calendário de São Paulo | Comparar com a referência em virada de ano, fevereiro e arredondamento. Rejeitar totais fora da precisão segura |
| RNF04 | Operação offline após preparação e preservação nas atualizações | Em modo avião reabrir as seis áreas, alterar, consultar e exportar. Simular atualização interrompida sem apagar registros |
| RNF05 | Privacidade desde a concepção, sem rastreadores ou transmissão automática de dados financeiros ou pessoais | Conferir solicitações online e offline, endereços, relatórios, histórico e registros de erro com dados fictícios |
| RNF06 | Integridade de operações relacionadas e recuperação | Simular toque duplo, gravações simultâneas, falta de espaço e interrupção da restauração. Verificar estado completo anterior ou novo, nunca parcial |
| RNF07 | Escala local e resposta em celular | Medir abertura, busca, gráficos e exportação com anos de dados sintéticos em aparelho modesto. Acordar limites mensuráveis antes do aceite |
| RNF08 | Recuperação entre versões e dispositivos | Testar ida e volta, IDs, referências, valores e preferências, inclusive inativos e lixeira. Bloquear formato incompatível com mensagem útil |

## Riscos, viabilidade e alternativas gratuitas

**Viabilidade condicionada.** O controle financeiro e operacional pode funcionar localmente. A complexidade geral é alta por causa dos vínculos, restauração integral, formatos de relatório e diferenças de navegador. Os riscos a seguir são previsões de engenharia. Não houve nesta fase instalação, medição, consulta comercial nem homologação de biblioteca.

| ID | Limitação e consequência | Mitigação proposta e condição de aceite |
| --- | --- | --- |
| R01 | IndexedDB depende da origem, navegador e perfil. Quota variável, limpeza, modo privado, desinstalação ou mudança de endereço podem tornar dados inacessíveis | Solicitar persistência quando possível, mostrar estimativa de espaço, avisar de falhas e exigir cópia independente antes de trocar endereço ou aparelho. Não prometer retenção |
| R02 | Histórico, lixeira, cópias, anos de gráficos e planilhas grandes elevam memória e tempo | Paginar, filtrar antes de agregar, limitar pontos desenhados sem perder totais, processar em lotes e medir memória. Para restauração sem espaço, interromper antes de substituir. Não apagar histórico silenciosamente |
| R03 | Instalação, compartilhamento, impressão e execução em segundo plano variam em Safari, Chromium e outros navegadores | Detectar recursos, oferecer instruções por aparelho, download local e uso no navegador. Revalidar o contexto instalado. Avisos garantidos apenas ao abrir ou retomar com dados disponíveis |
| R04 | Atualização parcial pode misturar versões de telas e dados | Preparar arquivos locais versionados antes de ativar, avisar antes de recarregar formulários, testar atualização e recuperação. Nunca limpar IndexedDB ao renovar cache |
| R05 | Dois aparelhos editados em paralelo divergem. Identificadores únicos não resolvem conflitos | Um editor principal por vez, comparação de revisões e consulta isolada por padrão. Interromper substituição se houver divergência não esclarecida |
| R06 | Perda de aparelho, senha ou arquivo, PIN fraco, extensão maliciosa ou código injetado | Bloqueio do aparelho, cópia externa protegida, Web Crypto, exibição de textos como dados, validação de importações, política restritiva de conteúdo e revisão de dependências. Testar senha errada e corrupção |
| R07 | Alterações em pacotes, baixas, recorrências, estornos e exclusões podem multiplicar caixa e deixar vínculos órfãos | Aplicar regras RN01–RN13, validar conjunto, testar falhas e repetir a operação sem efeito extra. Não reconstruir caixa a partir de relatórios |
| R08 | Arquivos exportados, observações e backups antigos podem identificar clientes | Minimizar, restringir acesso e retenção, conferir titular, revisar exportação, controlar cópias externas e impedir reintrodução inadvertida após anonimização |
| R09 | Relógio incorreto pode afetar vencimentos e métricas offline | Exibir data de referência, recalcular ao retomar e permitir conferência. Sem fonte externa não há garantia de hora confiável |

### Formatos e licenças

- Gráficos locais com SVG ou Canvas e tabela acessível reduzem dependências. Testar contraste, textos longos e impressão.
- PDF via folha de impressão e opção local de salvar onde disponível. Quando o dispositivo não oferecer essa opção, avaliar geração local com jsPDF (licença MIT a confirmar na versão escolhida), incluindo acentuação, paginação e licença de fontes.
- Excel exige XLSX verdadeiro. Avaliar ExcelJS (MIT a confirmar) em versão para navegador e medir tamanho e memória. CSV em UTF-8 com delimitadores e aspas tratados é complementar. Não renomear CSV para XLSX. Em todos os formatos, impedir interpretação de texto livre como fórmula e preservar valores numéricos.
- Se a exigência de JavaScript nativo excluir bibliotecas empacotadas, avaliar geração própria dos formatos públicos PDF e Office Open XML, incluindo o contêiner ZIP. Tem custo de desenvolvimento e teste alto. D09 autoriza somente avaliação futura. Não usar conversores remotos.
- Para qualquer biblioteca candidata, documentar versão e licenças diretas e transitivas, verificar compatibilidade comercial, avisos de atribuição, manutenção, procedência, vulnerabilidades, tamanho, execução sem CDN e funcionamento sem rede. Verificar suporte nos navegadores previstos e ausência de transmissão pessoal ou financeira. Instalação depende de aprovação prévia do proprietário.
- Meta de R$ 0,00 adicional, condicionada a planos gratuitos e aparelhos disponíveis. Usar subdomínio gratuito e testes locais se a cota de automação acabar. Domínio próprio, expansão de cotas, serviços externos e distribuição paga não são necessários. Se os limites mudarem, suspender publicação até validar alternativa gratuita.

## Preparação conceitual para a Fase 04

Estas relações descrevem o negócio. A [arquitetura aprovada](ARQUITETURA-DADOS-V1.md) detalha essas relações.

| Conceitos | Relações e dependências a preservar |
| --- | --- |
| Salão, preferências, aviso | A preferência determina antecedência e leitura por evento. Alertas dependem do estado real, sem criar recebimentos |
| Cliente, atendimento, serviço | Uma cliente pode ter várias visitas. Um atendimento preserva o serviço histórico. Separar identidade interna, código visível e texto legado sem associação comprovada |
| Serviço, preço, forma de pagamento | Um serviço admite tarifas por meio e preço padrão. Um recebimento preserva o valor negociado |
| Modelo, contrato, direito de uso, sessão | Uma cliente pode ter vários contratos. Distinguir limite por serviço, utilização, correção e atendimento. Renovação referencia o anterior |
| Movimento, pagamento, estorno, cartão, ciclo | Relacionar origem e seus efeitos, inclusive reversões. Preservar compra, vencimento, fechamento e data financeira, sem multiplicar lançamentos por vínculo |
| Categoria, subcategoria, série, ocorrência | Subcategoria pertence à categoria. Uma série produz várias ocorrências distinguíveis e cada quitação referencia o gasto correspondente |
| Material, unidade, reposição e despesa | Uma reposição liga custo e evento de compra. Não pressupor conversão entre unidades. Uma despesa admite vários itens conforme D06 |
| Histórico, lixeira e gestão pessoal | Restaurar conjuntos coerentes, identificar o que deve permanecer anônimo e impedir restauração de segredos |
| Cópia, revisão e contexto de consulta | Preservar identidade entre dispositivos, procedência e compatibilidade. Separar base ativa e consulta temporária. Derivar indicadores, nunca importá-los como fatos |

## Registro funcional aprovado

O [registro de decisões](DECISOES-V1.md) complementa os requisitos e separa as pendências P01–P04. Aplicar RN13 em qualquer operação vinculada. Os critérios de cada RF incluem os casos CA da matriz e os cenários das decisões associadas.

| Requisito | Funcionalidade | Decisões |
| --- | --- | --- |
| RF01 | Dashboard financeiro | D01, D03, D04, D05, D06, D07, D08, D11, D17 |
| RF02 | Personalização de serviços e preços | D02, D14 |
| RF03 | Categorias e subcategorias de despesas | D05, D06 |
| RF04 | Formas de pagamento personalizáveis | D04, D05 |
| RF05 | Edição de lançamentos | D01, D03, D04, D05, D06, D07, D11, D12, D16, D17 |
| RF06 | Múltiplos cartões | D04, D12 |
| RF07 | Despesas recorrentes | D04, D05, D08, D13 |
| RF08 | Duplicação de lançamentos | D05, D06, D11 |
| RF09 | Pesquisa avançada | D04, D07 |
| RF10 | Combinação de filtros | D01, D04, D05, D06, D11, D12 |
| RF11 | Gráficos financeiros | D01, D04, D06, D09, D17 |
| RF12 | Relatórios de serviços e clientes | D01, D02, D09, D11, D15, D17 |
| RF13 | Exportação em PDF e Excel | D09 |
| RF14 | Cadastro e código exclusivo | D03, D07, D10 |
| RF15 | Busca automática de clientes | D07 |
| RF16 | Ficha individual e histórico | D01, D02, D03, D07, D08, D10, D11, D15, D17 |
| RF17 | Sistema de pacotes | D01, D02, D03, D07, D08, D14, D15, D17 |
| RF18 | Avisos de renovação | D02, D03, D08 |
| RF19 | Lembretes de aniversário | D07, D08 |
| RF20 | Cadastro de materiais | D06, D18 |
| RF21 | Reposição vinculada às despesas | D04, D06, D12, D16, D18 |
| RF22 | Histórico de reposições | D06, D16, D18 |
| RF23 | Estimativa de duração | D06, D18 |
| RF24 | Previsão de próximas reposições | D06, D08, D18 |
| RF25 | Evolução de preços dos materiais | D06, D16 |
| RF26 | Funcionamento offline | D09, D10 |
| RF27 | Instalação no celular | D09, D10 |
| RF28 | Backup e restauração | D07, D10 |
| RF29 | Backup criptografado | D09, D10 |
| RF30 | Lembretes de backup | D08, D10 |
| RF31 | Bloqueio por PIN | D10 |
| RF32 | Lixeira e recuperação | D03, D05, D06, D07, D10 |
| RF33 | Histórico de alterações | D03, D04, D05, D07, D10, D11, D12, D17 |
| RF34 | Tema claro e escuro | D10 |
| RF35 | Consulta de backups no computador | D09, D10 |
| RF36 | Central de avisos | D04, D05, D06, D08, D10, D13, D18 |
| RF37 | Gerenciamento de dados pessoais | D03, D07, D09, D10 |

## Detalhamento funcional aprovado

### RF01 · Início e movimentações

O painel deve dar acesso rápido a atendimento, gasto e central de avisos. Preservar o histórico ordenado e os filtros diário, semanal e mensal. Mostrar saldo, entradas, despesas, quantidade de visitas, ticket médio, distribuição por categoria, evolução e gráfico de entradas e saídas. Derivar os resultados dos eventos válidos. D01 separa ticket por recebimento comercial e média por atendimento realizado. Excluir receitas alheias a serviços de ambos. Aplicar RN08 para estornos e divisores nulos. Manter pendências de cartão, alertas operacionais, situação e data da última cópia acessíveis pelo Início.

Os lançamentos cobrem atendimentos avulsos, recebimentos de pacotes, outras receitas, despesas comuns ou recorrentes, reposições, compras no crédito e pendências. Aceitar observações. Distinguir movimento financeiro, evento operacional e previsão conforme RN01–RN04.

### RF02–08 · Personalização e operações

- Cadastrar, editar, renomear, ativar e desativar serviços, categorias, subcategorias e meios de pagamento. Manter os catálogos da [versão original](REFERENCIA-PRE-PWA.md) como ponto de partida. Admitir, por exemplo, Luvas e Esmaltes sob Materiais, sem limitar combinações futuras. Preservar inativos nos filtros históricos.
- Sugerir valor por meio de pagamento com preço padrão e ajuste manual. Usar o valor efetivamente confirmado e preservar o preço histórico.
- Cadastrar vários cartões por nome de identificação, fechamento e vencimento individuais. Selecionar nas compras e consultar por cartão, período de fechamento e situação. Cada cartão tem identidade única, situação ativa ou inativa e efeito na compra, fechamento ou vencimento. Corte inclusivo, ajuste para meses curtos e preservação de datas anteriores. Possível divergência bancária admite correção confirmada e registrada. Proibir número completo, CVV, senha ou credencial bancária.
- Cadastrar séries semanais, mensais e anuais de despesas como aluguel, energia e internet. Nome, classificação, previsão, forma, frequência, início, fim opcional, próxima ocorrência e ativação compõem o fluxo. Ajustar o dia mensal inexistente sem perder a referência original. Preservar histórico de séries alteradas. Identificar próximas e atrasadas na abertura e no retorno, editar ocorrência individual e confirmar pagamento sem gerar duplicidade.
- Corrigir lançamentos mantendo vínculos e trilha. Recalcular relatórios. Duplicar com revisão, confirmação e identificação nova sem reutilizar eventos operacionais. Excluir com recuperação conforme RN05.

### RF09–13 · Pesquisa, análises e arquivos

| Recurso | Cobertura obrigatória |
| --- | --- |
| Busca sem distinção de acentos ou caixa | Descrição, cliente por nome ou código, serviço, material, categoria, subcategoria, observações e identificadores pertinentes |
| Tempo | Dia, semana, mês, ano e intervalo livre. Seleção por compra, atendimento, movimentação financeira ou vencimento aplicável |
| Tipo e estado | Entradas, despesas, atendimentos, pacotes, reposições, recorrências e situações dos lançamentos |
| Combinações adicionais | Forma de pagamento, cartão, categoria, subcategoria, cliente, serviço, material, valor mínimo e máximo |
| Resultados | Ordenar por data, valor ou nome quando aplicável, limpar filtros, exibir quantidade, totais e seleção aplicada |
| Gráficos financeiros | Entradas e despesas, saldo ao longo do tempo, despesas por categoria e subcategoria, meios, cartões, evolução do ticket e comparação entre períodos |
| Gráficos operacionais | Serviços mais realizados, receita por serviço distinguindo atribuição, frequência dos atendimentos, venda e uso de pacotes separadamente, custos e evolução dos preços de materiais |
| Relatórios por cliente e serviço | Mesmos filtros da lista, com bases de cálculo identificadas conforme RN08–RN10 |
| PDF, Excel XLSX e CSV complementar | Gerar offline com nome do salão, título, período, filtros, registros, totais e data de geração. Identificar como relatório sem função de restauração |

### RF14–19 · Clientes e pacotes

- Manter avulsos sem cadastro nos indicadores e exigir cliente para contratar pacote. No cadastro, exigir apenas nome. Gerar data de cadastro, código exclusivo legível e identidade interna independente. Nascimento, telefone ou WhatsApp e observações são opcionais. Distinguir ativa e arquivada. Editar, arquivar, recuperar, sinalizar duplicidades e permitir homônimas. Preservar identidade nas transferências.
- Sugerir nomes e códigos ao digitar, inclusive sem acentos. Vincular pela identidade escolhida. Oferecer cadastro rápido confirmado quando não houver correspondência.
- A ficha inclui dados cadastrais, contagem e histórico completo de visitas, datas, serviços, valores, meios, total efetivamente pago, ticket, último atendimento, contratos ativos e finalizados, compras e renovações. Derivar resultados dos vínculos. Avisar aniversário do dia e próximo com antecedência ajustável, sem envio de mensagens.
- Oferecer modelos em Configurações e pacotes personalizados, com um ou vários serviços. Registrar código exclusivo, cliente, nome, serviços, sessões contratadas, utilizadas e restantes, total, meio, datas de contratação e pagamento, validade opcional, notas e situação.
- Oferecer sessão compatível no atendimento, registrar data, serviço e uso vinculado. Impedir excesso e permitir correção rastreável. Preservar contrato anterior ao renovar. Avisos configuráveis de limite, término e validade com marcação de leitura. Controlar cotas por serviço e rateio proporcional em centavos pelos preços congelados. Bloquear vencidos, permitir prorrogação registrada, exigir confirmação de devolução e impedir arquivamento com direitos ativos. Observar RN07–RN08.

### RF20–25 · Materiais

- Identificação única, nome, categoria, subcategoria, unidade, observações, estado ativo ou inativo, duração esperada opcional e preferências individuais de aviso.
- Uma despesa admite vários materiais. Conciliar itens com total após descontos e acréscimos. Para cada linha registrar material, quantidade, unidade, total, compra, pagamento, cartão aplicável, observações e tipo inicial, antecipada ou por término ou proximidade. Admitir início do uso ou término real para refinar ciclos. Uma operação atualiza ambos os históricos.
- Ficha com compras e reposições, última reposição, dias transcorridos, intervalos, duração média, mínimo e máximo, custo médio, evolução dos preços, gasto no período, frequência e previsão seguinte. Exigir dois intervalos válidos e separar duração manual da histórica. Mostrar insuficiência de dados e separar unidades incompatíveis. A previsão não determina quantidade física restante.
- Recalcular após reposição. Permitir ajustar antecedência e desligar aviso por material. Aplicar RN09.

### RF26–37 · Experiência, segurança e recuperação

- Instalar e operar localmente em dispositivos compatíveis. Usar as seis áreas planejadas, temas claro, escuro e automático, formulários rápidos, acessíveis, com confirmação, mensagens de erro e prevenção de envio repetido.
- Personalizar informações básicas do salão, unidades, materiais, modelos de pacotes, temas, segurança, bloqueio automático, frequência de backup e antecedência de avisos sem editar código.
- Recomendar cópia protegida por senha como padrão. JSON simples mediante aviso. Um aparelho editor por vez. Lembrete ajustável a cada sete dias inicialmente. Incluir movimentações, serviços e tarifas, categorias e subcategorias, meios, cartões, recorrências e ocorrências, clientes, atendimentos, pacotes, usos, materiais, reposições, configurações, preferências, histórico de alterações, lixeira recuperável, metadados e versão. Preservar vínculos e identificadores.
- Validar arquivo, integridade e compatibilidade, visualizar resumo, proteger destino com cópia preventiva e restaurar integralmente em operação única. Manter consulta no computador isolada, com filtros e relatórios sem importar. Transferência manual sem sincronização. Avisar sobre última exportação e mudanças posteriores. Solicitar persistência quando disponível. Seguir RN11.
- Exigir proteção local conforme RN12. PIN configurável sem texto puro, recuperação mediante backup protegido válido, bloqueio inicial em cinco minutos, controle de tentativas e inatividade ajustável. Usar mecanismos reconhecidos de criptografia. Não guardar a senha dentro do backup. Informar risco de perda por esquecimento.
- Adotar 30 dias para recuperação por padrão sem dispensa de retenção legal. Manter lixeira consultável, recuperação coerente e histórico mínimo de operações conforme RN05. Permitir consultar, corrigir, exportar, excluir ou anonimizar dados pessoais quando aplicável, observando retenção e minimização. Não prometer conformidade integral com a LGPD.
- Central pelo painel com pacote no limite, finalizado ou próximo do vencimento, aniversário, reposição estimada, recorrência próxima ou atrasada, compras pendentes, backups, armazenamento e atualização. Distinguir informação de ação, evitar duplicidade e reavaliar ao abrir.

D08 define avisos configuráveis de aniversário e validade com sete dias, 28/02 para 29/02 em ano comum e uma sessão restante, com saldos totais e individuais.

## Fora da versão 1.0

Ficam como possibilidades futuras sujeitas a nova aprovação as compras parceladas, identificação automática de clientes inativas, sincronização automática, banco remoto, agenda, envio automático de WhatsApp, integrações bancárias e estoque por unidade consumida.

## Complementos aprovados na Fase 04

D11 separa realização, previsão e confirmação financeira, inclusive em antecipações. D12 e D13 fixam o vencimento no mês seguinte para dias configurados iguais e o retorno a 29/02 nas anuais. D14–D15 exigem referências válidas e rateio exato com ordem congelada. D16–D18 determinam descontos proporcionais, devoluções por data com bruto preservado e previsão pela média arredondada para cima. Aplicar os [critérios adicionais](DECISOES-V1.md) e os casos 26–40 de [integridade](INTEGRIDADE-DADOS-V1.md) aos RF relacionados. Manter o escopo de 37 funções.

## Alcance da Fase 05

D19 e D20 incorporam cortesias identificadas sem receita. D21–23 incluem recebimentos gratuitos e rateio sequencial de desconto e acréscimo. D24 resolve o vencimento nos meses curtos. O [motor](MOTOR-FINANCEIRO-V1.md) trabalha em memória. Consultar a seção da Fase 05 da [matriz](MATRIZ-FUNCIONALIDADES.md) para os vínculos atualizados e a parte efetivamente testada de cada critério.
