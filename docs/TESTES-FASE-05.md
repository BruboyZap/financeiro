# Lume · Evidências da Fase 05

Node v24.22.3, node:test e node:assert/strict. Python 3.12.14 no ambiente existente. Executar na raiz do repositório com dados fictícios de tests/fixtures/dados.mjs e bancos temporários de test_app.py. Nenhuma dependência nova.

```sh
.venv/bin/python -B -m unittest -v
node --test
TZ=Pacific/Auckland node --test
TZ=America/Sao_Paulo node --test --experimental-test-coverage --test-coverage-include='public/js/core/*.mjs'
```

Para isolar um módulo usar, por exemplo, node --test tests/core/rateios.test.mjs. Os arquivos unitários em tests/core seguem o nome do módulo. Os fluxos A–J estão em [integração](../tests/integracao/fluxos-financeiros.test.mjs). Comparações com as expectativas dos testes Python em [regressão](../tests/regressao/regras-legadas.test.mjs).

## Resultados da primeira implementação, antes da auditoria

Antes da implementação e novamente após os blocos, 6 de 6 testes Flask passaram. A cada bloco a suíte JS acumulada passou com 24, 38, 49, 74 e finalmente 100 testes. O primeiro ensaio de 05.3 falhou em dois casos. A ordenação de restos estava invertida e podia beneficiar peso zero. Corrigida a comparação sem mudar os resultados esperados. Incluída conferência de conservação, repetibilidade e erro inferior a um centavo para 500 distribuições. Na revisão final foram reforçadas as validações de ciclos, sobreposição, vínculos, revisão e rateio.

Execução inicial em cada fuso com 86 testes unitários, 10 de integração e 4 de regressão. 100 aprovados, 0 reprovados, ignorados, cancelados ou pendentes. A repetição em dois fusos não dobra a contagem. Cobertura nativa restrita a public/js/core, meta de linhas 90%.

| Módulo | Unitários | Linhas % | Funções % | Ramos % |
| --- | ---: | ---: | ---: | ---: |
| dinheiro | 15 | 100 | 100 | 94,44 |
| datas | 8 | 100 | 100 | 100 |
| validacoes | 2 | 100 | 100 | 95 |
| caixa | 5 | 100 | 100 | 96,92 |
| indicadores | 1 | 100 | 100 | 100 |
| cartoes | 6 | 100 | 100 | 100 |
| recorrencias | 5 | 100 | 100 | 93,02 |
| rateios | 6 | 100 | 100 | 100 |
| pacotes | 10 | 100 | 100 | 94,34 |
| devolucoes | 4 | 100 | 100 | 100 |
| materiais | 13 | 100 | 100 | 95,16 |
| integridade | 11 | 100 | 100 | 97,47 |
| index | entrada pelos fluxos | 100 | 100 | 100 |
| Motor | 86 | 100 | 100 | 96,71 |

## Regressão e diferenças intencionais

| Regra e teste original | Referência do Flask | Novo comportamento e resultado esperado | Compatibilidade e teste JS |
| --- | --- | --- | --- |
| Receitas e despesas, test_resumo_persistente | 15001 e 3501 centavos | mesma soma e saldo 11500 | Igual, Flask test_resumo_persistente |
| Ticket e quantidade | 15001 por duas visitas | 7501 após meio para cima, duas visitas | Igual nos avulsos, mesmo teste mensal |
| Dia em 01/01/2026 | saldo 5000 | 6000 menos 1000 | Igual, Flask dia |
| Semana na virada | 29/12 a 04/01 | 16000 menos 2500, ticket 8000 | Igual, Flask semana |
| Mês | ignora entrada de fevereiro | exclui 90000 do recorte de janeiro | Igual, teste mensal |
| Crédito, test_fechamento | 3210 em 11/12, corte 10 | pendente até 10/01 inclusive como dia do débito, após entrar sai das pendências | Igual, Flask fechamento e cartoes |
| Preço, test_servicos | tarifa ou base | preservar sugestão e ajuste manual | Igual, caixa |
| Entrada decimal, test_validacao | positivo sem milhares | mantém regra básica, admite 1.234,56 explícito | Ampliação intencional, dinheiro |
| Futuro avulso | dia futuro podia entrar no recorte | D11 exige confirmação. Visita independente | Alteração intencional, B |
| Exclusão, test_excluir | remoção física | lixeira com validação do lote | Alteração intencional, I |
| Pacotes e reversões | sem equivalente | um recebimento e desempenho por visita, devolução em data própria | Extensão D01–03 e D17, C e D |

Conferência direta adicional em memória com Python e Node executada à parte, sem aumentar o total de testes. Os resultados de moeda(ler_valor(texto)) e reais(centavos(texto)) coincidiram nos 40 textos de 0,01 a 39,01 com parte inteira consecutiva. fechamento e cicloCartao na regra fechamento coincidiram em 432 combinações de 2026 e 2028, doze meses, compras nos dias 1, 10 e 28 e cortes 1, 10, 28, 29, 30 e 31. Sem divergência nos casos equivalentes verificados. O problema visual do filtro legado de pendências segue para a interface.

## Integração em memória

A avulso pago, B antecipação e execução em meses diferentes, C quatro sessões pagas e cortesia, D cancelamento e devolução, E desconto e frete, F brinde, G geração repetida e quitação, H alteração posterior do cartão, I exclusão e recuperação, J fechamento conjunto. O oráculo de J é independente do algoritmo. Bruto de 21000 menos devolução 5000 e gastos 1000 + 2000 + 1000 + 10500 deixam 1500. Dois recebimentos dão ticket 10500. Três entregas de 5000, 4000 e zero dão média 3000. Verificados grupos, contagens, pendências e projeção. Todos os valores em centavos.

Os 40 cenários documentais da fase anterior incluem tarefas futuras. Cobertura de linhas não comprova persistência, transações, concorrência entre abas, navegador real, exportação, PIN, backup, migração ou PWA. Contratos inteiramente gratuitos só têm teste de bloqueio.

## Resultado vigente após a auditoria

Ver [relatório final e cobertura por módulo](VALIDACAO-FASE-05.md). Aos 86 testes unitários foram acrescentados 15 de [auditoria](../tests/core/auditoria.test.mjs) e um de [compatibilidade](../tests/core/compatibilidade.test.mjs). Total de 116 com integração e regressão, todos aprovados. Também executar TZ=UTC node --test e .venv/bin/python -B -m tests.regressao.comparar a partir da raiz. Este último comando reproduz as 472 comparações [sem abrir banco](../tests/regressao/comparar.py). O teste de produtos elevados em rateios.test.mjs executa as 500 distribuições em cada rodada.
