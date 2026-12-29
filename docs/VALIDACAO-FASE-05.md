# Lume 1.0 · Validação da Fase 05

## Objetivo e autorização

O proprietário autorizou revisar o motor e os testes, corrigir defeitos no escopo das decisões D01–D24, melhorar compatibilidade, documentar e enviar somente a pwa-local. Encerramento condicionado à verificação remota em duas etapas. Nenhum desenvolvimento da Fase 06, migração, publicação do aplicativo, dependência nova ou custo adicional.

## Ponto de partida e escopo

Repositório limpo na pwa-local, 363385b, oito commits à frente de 0b9e699 no GitHub, nenhum atrás. Sequência preservada 0a15cc0, b610482, 4cd097f, 05f2f7a, 80607c4, f79a134, a04a217 e 363385b. A implementação inicial alterou oito arquivos e criou 30. As referências remotas main e v0.1-pre-pwa apontavam para d35b71e.

Revisados os 12 módulos, index, testes, dados fictícios e contratos documentais. Conferidas 71 funções exportadas, dependências locais sem ciclo, ausência de DOM, armazenamento, rede, relógio implícito e APIs Node no motor. As operações em memória devolvem propostas. Tratar referências compartilhadas como imutáveis. A [matriz](MATRIZ-FUNCIONALIDADES.md) preserva RF01–37 e CA01–37, 24 funções do produto parciais, 13 futuras, nenhuma homologada de ponta a ponta. Mantidos 13 grupos RN, 21 operações e 40 cenários conceituais.

## Revisão das regras

- Dinheiro e rateios preservam centavos inteiros, intermediários BigInt, limites seguros, JSON e maiores restos em ordem original. Datas civis, viradas e instantes paulistas foram conferidos separadamente.
- Caixa e indicadores separam pagamentos, execução, projeção, crédito pendente e devoluções. As médias comerciais excluem entradas alheias aos serviços. Conferidos os três efeitos do cartão, corte inclusivo, ajustes e correções com histórico congelado. D24 avança ao mês seguinte em coincidência ou anterioridade após ajuste.
- Recorrências preservam âncora, competência e confirmações. Pacotes e devoluções preservam pagamento único, cotas, prorrogação, reversões por período e limites. D19–20 mantêm a cortesia expressa com peso zero. Contratos inteiramente gratuitos permanecem fora do escopo.
- D21–23 preservam recebimentos gratuitos sem despesa, descontos antes de acréscimos e rateio pelo líquido, depois bruto e por fim manual sem pesos. X17 continua com 26 campos, inclusive recebimentoId, compra, gratuito, descontoCent e acrescimoCent. Mantidas 19 coleções planejadas.
- Integridade valida propostas, revisões e conjuntos de recuperação. Ver [contratos e limites](MOTOR-FINANCEIRO-V1.md). A camada futura deverá repetir as validações na transação. Não há garantia entre abas ou aparelhos.

## Problemas e correções

| Gravidade | Módulo, causa e risco | Correção e evidência aprovada |
| --- | --- | --- |
| Alto | caixa somava previsão antiga e quitação da mesma ocorrência. Reprodução de 1000 centavos projetou saída de 2000 | Reconhecer quitação antes do filtro. A01–02 confirmam saída única, inclusive cartão e outro mês |
| Alto | caixa e devolucoes podiam aceitar IDs distintos para o mesmo recebimento em consultas diretas | Checar vínculo além do ID. A03, A05 e integridade verificam duplicação e repetição de comandos |
| Alto | integridade permitia substituir vínculos de movimentos confirmados ou retirar reversão por proposta genérica. Faltavam referências de serviço da cota e categoria | Preservar vínculos, impedir retirada isolada, conferir pais e validar sessão antes do limite financeiro. A04–07, A15. A04 inicialmente sinalizou INTEIRO antes de SESSAO, corrigido sem relaxar o teste |
| Médio | pacotes e integridade não revalidavam em todos os caminhos o limite e as identidades de sessões | Reutilizar validação de modelo, verificar colisões na criação e renovação. A06 e A12 |
| Médio | soma e listas esparsas podiam omitir posições. Frete manual e marcador gratuito admitiam dados malformados antes da conciliação | Conferir posições, tipo e sinal. A08, A09, A15 |
| Médio | recorrencias aceitava cancelamento sem fuso e projeções de competências repetidas | Exigir instante explícito e competência única. A01 e A10 |
| Baixo | indicadores e integridade exigiam Object.groupBy, limitando versões de navegador | Usar objeto sem protótipo e Map. Retirar também at e replaceAll do motor. Equivalência por resultados fixos em compatibilidade, dinheiro, materiais e fluxo J |
| Baixo | 38 verificações de erro aceitavam qualquer exceção | Especificar códigos esperados. Confirmadas nas três zonas |

Sem falha crítica ou alta conhecida remanescente nos casos revisados. A falha de ordenação de restos identificada na primeira implementação já estava corrigida nos oito commits originais.

## Execução reproduzível

Node v24.22.3 e Python 3.12.14. Os 100 testes iniciais passaram antes das mudanças. Na revisão final passaram 102 unitários, 10 fluxos A–J e 4 regressões. Total de 116 testes JS distintos, 0 falhos, ignorados, cancelados ou pendentes. Resultado idêntico nos três fusos. Os 6 testes Flask passaram com bases temporárias. Fora da contagem, 40 pares de conversão e apresentação e 432 fechamentos conferidos diretamente com o Python, sem divergências. A suíte inclui 500 combinações de rateio com soma exata, peso zero e repetibilidade.

```sh
node --test
TZ=America/Sao_Paulo node --test
TZ=UTC node --test
TZ=Pacific/Auckland node --test
node --test tests/integracao/*.mjs tests/regressao/*.mjs
node --test --experimental-test-coverage --test-coverage-include='public/js/core/*.mjs'
.venv/bin/python -B -m unittest -v
.venv/bin/python -B -m tests.regressao.comparar
```

| Arquivo do motor | Linhas % | Funções % | Ramos % |
| --- | ---: | ---: | ---: |
| caixa | 100 | 100 | 97,65 |
| cartoes | 100 | 100 | 100 |
| datas | 100 | 100 | 100 |
| devolucoes | 100 | 100 | 95,65 |
| dinheiro | 100 | 100 | 100 |
| index | 100 | 100 | 100 |
| indicadores | 100 | 100 | 100 |
| integridade | 100 | 100 | 98,85 |
| materiais | 100 | 100 | 95,52 |
| pacotes | 100 | 100 | 94,74 |
| rateios | 100 | 100 | 100 |
| recorrencias | 100 | 100 | 95,45 |
| validacoes | 100 | 100 | 100 |
| Total nativo | 100 | 100 | 97,75 |

Meta de 90% de linhas superada. A cobertura anterior de ramos de 96,71% mudou com as verificações e os novos caminhos. Percentuais não demonstram ausência de defeitos.

## Correspondência dos 25 casos adicionais

A identifica o teste em [auditoria](../tests/core/auditoria.test.mjs). Outros nomes remetem aos [testes por módulo e aos fluxos](TESTES-FASE-05.md).

| Caso | Evidência |
| --- | --- |
| 1 e 2 · centavo e pesos mistos | rateios, rateio 1 e 500 distribuições |
| 3 · desconto integral e frete | materiais, desconto integral sem débito e com frete pelo bruto |
| 4 e 5 · brindes com frete e manual inválido | materiais, brindes com frete e A08 |
| 6 e 7 · máximo e estouro agregado | A09 e dinheiro, operações exatas |
| 8 e 9 · preços distintos, cortesia e sobra | A06, 3000 + 3000 + 4001 + 0 |
| 10 · correção após devolução parcial | A04, direito cancelado indisponível |
| 11 · recuperar acima da cota | integridade, liberar e bloquear recuperação com sessão ocupada |
| 12 e 13 · devoluções sucessivas e repetição com IDs diferentes | A03, A05 e A01 |
| 14 e 15 · alteração do cartão e fevereiro | fluxo H e cartoes, ciclos 2027 e 2028 |
| 16 e 17 · anual bissexta e repetição | recorrencias, anual 29/02, fluxo G e A01 |
| 18 · antecipação | materiais, histórico insuficiente por tipo |
| 19 e 20 · compra excluída e vínculo inválido | A07 e A15 |
| 21 e 22 · vazio e antecipação | A14 e fluxo B |
| 23 · preservação de entradas | A10, pacotes e caixa |
| 24 · repetição determinística | rateios, produtos além da precisão |
| 25 · total conciliado | fluxos E e J, integridade, rateio adulterado |

A11–13 exercitam seis e sete casas decimais, limite de 10000 sessões pela validação de quantidade e rejeição de 10001 também na revalidação, geração de 10000 ocorrências e bloqueio da seguinte. Nenhum ensaio de desempenho em dispositivo.

## Compatibilidade e limites

Análise estática das APIs para Chrome Android e desktop, Edge e Safari iOS e desktop. Versões modernas com módulos ES, BigInt, Intl.DateTimeFormat, formatToParts, dados de fuso de São Paulo, Map, Set, flatMap, Object.fromEntries, encadeamento opcional e coalescência nula são candidatas. BigInt é necessário à exatidão. Instantes têm zona explícita e a aritmética civil usa dias UTC. Sem testes em aparelhos, navegador real ou Cloudflare. Não se fixa versão mínima homologada.

A tabela MIME do Python local reconheceu index.mjs como text/javascript. Na hospedagem futura em Pages servir a pasta pública, verificar URL e Content-Type JavaScript de cada módulo, código HTTP e corpo, evitando fallback HTML. Se necessário ajustar cabeçalhos de arquivos estáticos em _headers e testar importação antes do lançamento. Não houve publicação nem verificação HTTP de Pages.

## Privacidade, preservação e pendências

Revisão por commit dos caminhos, diffs e versões completas alteradas, inclusive intermediárias, com conferência de dados fictícios e padrões de informações privadas. Nenhum banco, exportação, dado pessoal real de teste, segredo ou arquivo temporário identificado no conjunto. .gitignore mantém proteção de instance, bancos, backups, credenciais e exportações. Aplicação Flask, testes Python originais, requisitos, modelos, CSS e configuração conferidos com v0.1-pre-pwa. SQLite ignorado e fora do Git, tamanho e horário de alteração estáveis. Não houve leitura de registros reais nem comparação de conteúdo com backup externo.

- P01 antes da estrutura persistente avaliar minimização, retenção, anonimização, histórico e descarte, inclusive recuperação de dados de backups antigos. Sem prazo legal definido.
- P02 resolvida no escopo D19–24 com as três respostas complementares. Não autoriza contratos inteiramente gratuitos.
- P03 validar navegadores reais, espaço, proteção e recuperação nas fases próprias. P04 permanece aberta para avisos, persistência, consulta e transferência.
- O controle de repetição exige reusar o identificador do comando. Um novo comando com todos os identificadores trocados não é distinguível de uma venda legítima apenas por valor e data.

## Parecer e publicação

Correções 084b1fd e e1aedc1, testes 196ed42. Critérios técnicos atingidos para o motor em memória. Primeiro envio normal confirmado no GitHub na branch `pwa-local` em `33866c0ad703fb9340f1e9969b3235b2249adaa8`. Os oito commits originais e quatro complementares estavam presentes, com 13 arquivos do motor, 18 arquivos em tests e 15 documentos. Histórico local e remoto idênticos. Nenhum arquivo privado identificado no conjunto enviado. A main e a referência de recuperação permaneceram em `d35b71e`.

Segundo envio documental confirmado na mesma branch em `15f34a7528a292701c77a208809b99f074554902`, com histórico local e remoto idênticos. Fase 05 oficialmente concluída. Fase 06 não iniciada.
