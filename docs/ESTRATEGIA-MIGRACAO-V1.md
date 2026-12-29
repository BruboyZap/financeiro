# Lume · Conversão e evolução

## Diagnóstico somente leitura

Referência d35b71e, Python 3.12, Flask, Jinja2 e SQLite em instance/financeiro.sqlite3. Estrutura observada pelo catálogo SQLite e regras conferidas no código. Sem consultar linhas financeiras, converter arquivos ou executar comparações de saldos. Três tabelas de negócio e uma interna, sem chaves estrangeiras. Valores, sinal e textos fazem o papel de relações. O programa atual exclui fisicamente. Linhas já apagadas não podem ser reconstruídas por este modelo.

## Matriz de conversão

PK significa identificador da tabela. Campos obrigatórios salvo indicação de nulo ou particularidade interna. X remete ao [dicionário](DICIONARIO-DADOS-V1.md). Todos os destinos derivados recebem origem com fonteId estável, tabela, chave decimal antiga e papel. Papéis distintos para movimento e visita. Campos técnicos novos seguem o dicionário e datam a conversão.

| Tabela.campo e tipo SQLite | Destino | Transformação e validação | Falta ou ambiguidade |
| --- | --- | --- | --- |
| caixa.id INTEGER PK AUTOINCREMENT | X13 e X12 quando entrada, origem.chave | preservar decimal exato e ordem numérica, gerar UUIDs ligados | rejeitar repetição, nunca usar número como código de cliente |
| caixa.dia TEXT | X13.efeito | validar data civil ISO e copiar sem recálculo | em entrada também referência histórica de X12.dataAtendimento e cálculo por dia legado. Não prova hora nem pagamento independente |
| caixa.categoria TEXT | X13.classe ou X12.nomeServico | negativo identifica raiz de gasto, positivo conserva serviço literal | subcategoria nula, servicoId nulo sem vínculo comprovado. Mesmo texto não prova identidade |
| caixa.descricao TEXT | X13.descricao | preservar literal e proteger como pessoal, até 120 após aparar no formulário | vazio opcional vira null em entrada, vazio em gasto requer revisão. Não extrair nomes |
| caixa.pagamento TEXT | X06.nome, X13.meioId e nomeMeio | mapear pela lista oficial exata, Crédito tem tipo credito | desconhecido exige revisão, nunca inferir cartão pessoal |
| caixa.valor INTEGER CHECK diferente de zero | X13.valorCent e tipo, X12.atribuidoCent para positivo | manter inteiro assinado seguro, positivo avulso, negativo despesa, sem multiplicar por 100 | bloquear zero, fração ou estouro |
| caixa.compra TEXT nulo permitido | X13.compra e ciclo | quando presente exigir despesa Crédito, data válida até efeito, fechamento igual a dia | ausente manter null, sem inventar aquisição separada. Crédito imediato usa regra compra histórica |
| servicos.id INTEGER PK | X04.origem.chave | uma identidade por linha, papel cadastro | não unir homônimos por normalização |
| servicos.nome TEXT UNIQUE COLLATE NOCASE | X04.nome | preservar literal, validar nome não vazio até 60 e unicidade original | divergência ou colisão exige revisão |
| servicos.ativo INTEGER DEFAULT 1 | X04.ativo | 0 falso e 1 verdadeiro, preservar inativos | outro valor bloqueia |
| servicos.base INTEGER anulável | X04.baseCent | preço positivo seguro em centavos | null sem sugestão padrão |
| servicos.precos TEXT DEFAULT '{}' anulável | X04.tarifas | objeto JSON por nome de meio, validar chave única e inteiro positivo, trocar chave por meioId | objeto vazio sem tarifas, null revisar, JSON inválido ou chave estranha bloqueia |
| cartao.id INTEGER PK | X07.origem.chave | configuração esperada em 1, referência técnica inativa | ausência indica sem corte atual, outras linhas revisar |
| cartao.dia INTEGER anulável CHECK 1 a 31 | X07.diaCorte e regra | dia válido sugere fechamento, null compra | diaVencimento nulo, não aplicar retrospectivamente. Solicitar dados antes de ativar |
| sqlite_sequence.name interno sem tipo declarado | X01.fonteId e contexto de sequenciaCaixa | selecionar somente a sequência de caixa | outras tabelas fora do escopo exigem inspeção |
| sqlite_sequence.seq interno sem tipo declarado | X01.sequenciaCaixa | guardar decimal textual exato mesmo acima do último ID existente | null se nunca iniciada, inconsistência com máximo exige revisão |

Catálogos de referência do código incluem Pix, Dinheiro, Crédito, Débito, Transferência e Outro. Raízes Materiais, Equipamentos, Aluguel, Água e luz, Comissões, Limpeza, Marketing, Taxas, Impostos e Outros. Criar uma vez por base usando mapa de valores oficiais. Validar tarifa específica, depois base, depois manual. Rótulos antigos divergentes precisam de correspondência confirmada. Conservar texto histórico.

Estado legado conserva a seleção original por efeito dentro do período e compra ausente ou efeito até hoje em São Paulo. Pendências globais com compra presente e efeito posterior a hoje. Em gasto no crédito usar referência técnica inativa “Cartão legado” para agrupar, sem afirmar qual cartão físico foi usado. Se faltar configuração, criar marcador técnico sem origem de linha e dias nulos. Datas do ciclo desconhecidas ficam nulas, inclusive corte configurado na época. Compra programada conserva fechamento conhecido. Pagamento real separado fica nulo quando desconhecido. Não criar clientes, contratos, itens, sessões, recorrências ou cadastros pessoais por suposição. Preservar ordenação antiga por dia e chave numérica decrescentes nos empates entre legados.

## Procedimento de migração

1. Preservar original e cópia consistente SQLite verificada fora do Git. Trabalhar localmente só sobre cópia privada, com versão do esquema e integridade verificadas. Congelar novas edições na transferência final.
2. Identificar o instantâneo por resumo de conteúdo e UUID de fonte persistido no manifesto privado de conversão. Associar a cada tabela, chave e papel um UUID de destino estável. Guardar também mapas de catálogos e decisões de revisão. Não registrar texto pessoal em logs. Mesma fonte e mapa repetem a conversão em destino isolado vazio. Se já aplicada, conferir correspondência e não reinserir. Sem mapa recuperável, fonte alterada ou colisão, interromper e reconciliar antes de qualquer substituição.
3. Preparar catálogos e cartão, depois entradas com visitas e despesas. Validar todas as linhas, inclusive inativas. Manter pendências em relatório privado por chave e motivo. Nenhuma omissão silenciosa ou corte de texto. Resolver inconsistências antes de prosseguir.
4. Para a mesma data de referência conferir contagem de caixa igual à de movimentos migrados, positivos igual à de visitas, negativos igual à de despesas. Comparar somas positivas, negativas, saldo assinado, ticket original com arredondamento de meio para cima, quantidade e soma pendentes globalmente e por ciclo. Repetir por dia, semana, mês, categoria e meio, incluindo viradas. Comparar datas e textos campo a campo, mapa completo sem órfãos, nomes, preços, disponibilidade, corte e sequência. Exigir diferenças zero ou nova análise.
5. Validar arquivo e restauração isolada conforme [contrato](ESTRUTURA-BACKUP-V1.md). Só substituir após cópia preventiva e autorização. Falha antes da conclusão mantém destino anterior. Divergência posterior exige parar edições, preservar evidências e restaurar cópia verificada por nova operação autorizada. Manter versão original e SQLite independentes até validação.

## Versões independentes

| Camada | Referência proposta | Controle |
| --- | --- | --- |
| Aplicativo | versão semântica, por exemplo 1.0.0 | identificar código e recursos em cache |
| IndexedDB | inteiro inicial 1 | comparar versão física e base.bancoVersao |
| Registro | versao 1 por coleção | selecionar leitor e conversor. rev é edição |
| Arquivo | formato 1 | leitor do envelope independente da versão física |

Manter tabela de compatibilidade explícita por versão do aplicativo, formatos, bancos e registros suportados. Inicialmente aceitar apenas formatos conhecidos 1. Versão desconhecida, divergência física ou banco mais novo bloqueia gravação e orienta atualizar. Abrir com versão explícita, nunca apagar ou recriar para contornar erro. Distinguir primeira instalação de abertura de uma base existente.

Em evolução futura, conferir espaço e cópia recuperável antes de atualizar. Encerrar transações antigas e fechar conexões ao receber versionchange. Se blocked pedir fechamento das abas, sem forçar perda de trabalho. Usar onupgradeneeded com etapas sequenciais auditáveis da versão anterior à próxima em uma transação de mudança de versão. Transformar registros, reconstruir índices, conferir contagens, vínculos e saldos antes de aceitar. Abortar em erro. Testar caminhos suportados e saltos em cópia. Reler versão e geração antes de permitir uso. Coordenar atualização da PWA com recarga integral após salvar trabalho, sem misturar módulos antigos com novos ou limpar dados ao renovar cache. Sem downgrade destrutivo.

## Salvaguardas aprovadas na Fase 04

Na conversão, manter X12.situacao legado, dataPrevista e X13.recebimentoPrevisto nulos quando desconhecidos. Sinalizar datas futuras legadas para revisão manual antes de ativar o destino. Preservar a comparação histórica em separado. Não converter previsão em recebimento ou visita realizada por passagem do tempo. Permitir associação manual posterior por ID confirmado, com histórico, sem alterar a descrição, o identificador ou o valor de origem. D11–D18 não autorizam recalcular ciclos, preços, devoluções ou estimativas antigas por suposição.

Se faltar espaço ou houver versão de arquivo incompatível, não iniciar alteração estrutural. Em interrupção conferir versão e totais antes de retomar. Conservar cópia preventiva e aplicativo compatível para recuperação em ambiente separado. Cache novo não autoriza apagar IndexedDB.

## Conversor preparado na Fase 07

Ensaio apenas fictício com `python3 tests/transferencia/executar.py`. O utilitário `python3 ferramentas/converter.py COPIA_SQLITE PASTA_PRIVADA` requer Python 3.12 e Node 24, pasta privada existente fora do Git e cópia consistente isolada. Recusa o original do projeto. Lê com mode=ro, verifica esquema e integridade, solicita senha no terminal e cria JSON protegido e manifesto privado sem sobrescrever arquivos. Guardar o manifesto com segurança e reutilizar a mesma pasta para repetir com a mesma fonte. Sem manifesto anterior uma nova execução cria outra identidade. Não usar esse caminho para atualizar uma base já convertida.

A conversão não grava no IndexedDB. Examinar primeiro em consulta isolada. A conferência detalhada por período, a resolução manual de ambiguidades e a autorização para migrar dados reais continuam pendentes.
