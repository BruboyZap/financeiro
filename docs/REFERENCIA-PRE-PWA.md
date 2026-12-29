# Lume antes da migração

A tag local `v0.1-pre-pwa` marca o código de referência no commit `d35b71e`.
O banco fica fora do Git. Para recuperar o sistema completo são necessários tanto o código quanto uma cópia independente do SQLite.

## Caixa e histórico

- Cada atendimento pago corresponde a uma entrada. Informe serviço ativo, pagamento, valor e data. O campo de cliente ou observação é opcional.
- Cada gasto exige categoria, descrição, pagamento, valor e data. Os dois formulários aceitam até 120 caracteres de descrição após retirar espaços externos.
- Categorias fixas de gasto incluem Materiais, Equipamentos, Aluguel, Água e luz, Comissões, Limpeza, Marketing, Taxas, Impostos e Outros.
- O painel mostra saldo, total e quantidade de atendimentos, total de gastos, número de categorias com gastos e ticket médio. Exibe também a soma e a proporção de cada categoria nas saídas, da maior soma para a menor.
- O histórico mostra primeiro a data de efeito mais recente e, em caso de empate, o maior identificador. Inclui descrição, categoria ou serviço, pagamento, valor e data de compra quando programada.
- Todas, Atendimentos e Gastos filtram visualmente a lista sem recalcular os totais do período. O seletor atual também alcança linhas de crédito pendente, o que pode ocultá-las e interferir na mensagem de lista vazia.
- Excluir pelo botão × pede confirmação e remove definitivamente o registro, inclusive uma compra pendente. Para corrigir, exclua e cadastre novamente. Não existe edição direta nem lixeira.

## Valores e cálculo

O formulário recebe um valor positivo, com até dez dígitos inteiros e uma ou duas casas decimais opcionais, usando ponto ou vírgula e sem separador de milhar. Zero e valores negativos são recusados. O banco usa centavos inteiros. As entradas são positivas e os gastos negativos. A tela usa reais, ponto de milhar e vírgula decimal.

| Indicador | Regra no período selecionado |
| --- | --- |
| Receitas | Soma das entradas |
| Despesas | Soma dos valores absolutos das saídas efetivadas |
| Saldo | Receitas menos despesas, sem acumular períodos anteriores |
| Ticket médio | Receitas divididas pelo número de atendimentos. Arredondar ao centavo mais próximo, com meio centavo para cima. Sem atendimentos, mostrar zero. |

Exemplo fictício para conferência. Dois atendimentos de R$ 100,00 e R$ 50,01 e gastos de R$ 35,01 resultam em receita de R$ 150,01, saldo de R$ 115,00 e ticket médio de R$ 75,01.

## Datas

O servidor determina hoje pelo fuso `America/Sao_Paulo`. O banco usa datas de calendário no formato AAAA-MM-DD. Os limites dos períodos são inclusivos.

- Dia corresponde somente à data escolhida.
- Semana começa na segunda e termina no domingo, inclusive se atravessar mês ou ano.
- Mês é a visão inicial e abrange do primeiro ao último dia, incluindo fevereiro bissexto.
- Na escolha mensal, a referência é hoje para o mês corrente ou o primeiro dia para os demais. Os formulários começam com a data de referência, que pode ser alterada.
- O filtro usa a data de efeito no caixa. Lançamentos comuns com datas futuras entram nos totais do período que contém essas datas. O tratamento especial de pendências vale para gastos programados no crédito.

## Serviços e preços

O catálogo inicial inclui Manicure, Pedicure, Mão e pé, Esmaltação em gel, Alongamento, Manutenção, Nail art e Outro serviço. Em Configurações é possível criar, renomear, ativar e desativar procedimentos. O nome é obrigatório, único segundo a comparação NOCASE do SQLite e limitado a 60 caracteres. Só serviços ativos aparecem no caixa. Quando todos estão inativos, o caixa oferece um link para ativá-los.

Cada serviço pode ter preço padrão e preços por Pix, Dinheiro, Crédito, Débito, Transferência e Outro. Ao trocar o serviço ou o pagamento, o formulário sugere o preço específico, depois o padrão e, se ambos faltarem, deixa o campo vazio. É possível ajustar o valor manualmente antes de salvar. Mudar preços, nomes ou disponibilidade preserva o nome e o valor registrados nos atendimentos anteriores.

## Cartão e pendências

Há um único ciclo de fechamento para despesas no crédito. Recebimentos de clientes no crédito continuam sendo entradas na data do atendimento.

1. Sem dia configurado, o gasto entra na compra. Os outros meios também têm efeito imediato na data informada.
2. Com fechamento de 1 a 31, compras até o dia escolhido, inclusive, entram nesse fechamento. Compras posteriores entram no fechamento seguinte. Se o dia não existir, usa-se o último dia do mês correspondente.
3. Com fechamento dia 10, uma compra em 10/12 entra em 10/12. Uma compra em 11/12 entra em 10/01 do ano seguinte.
4. A lista de pendentes abrange todos os próximos fechamentos, independentemente do período consultado. Mostra compra, débito, descrição, categoria, valor e total pendente. O gasto fica fora do saldo até a data de efeito.
5. Ao abrir ou atualizar o painel a partir do fechamento, o mesmo registro entra nos gastos do período do débito. Não há segunda movimentação. Trocar a configuração não recalcula compras salvas.
6. O aplicativo não paga a fatura ao banco. Lançar novamente o pagamento integral duplicaria despesas já contabilizadas.

## Preservação e conferência

Python 3.12, Flask, Jinja2 e SQLite compõem a versão original. Os dados de `instance/financeiro.sqlite3` ficam nas tabelas `caixa` (incluindo `dia` de efeito e `compra` original quando programada), `servicos` (preços específicos em JSON, preço base e disponibilidade) e `cartao` (dia de fechamento). Preserve também os identificadores e a sequência de lançamentos.

Para conferir a versão, siga o README e execute `.venv/bin/python -B -m unittest -v` na raiz. Os seis testes usam bancos temporários. Verificam persistência e totais, validação, exclusão, períodos na virada do ano, serviços e fechamento.

Para recuperação, use a versão marcada em uma pasta separada e vazia. Com o servidor parado, coloque uma cópia do backup em `instance/financeiro.sqlite3` nessa pasta, sem substituir um banco existente. Mantenha o backup original guardado. Inicie em ambiente privado conforme o README e confira saldos, pendências e configurações antes de voltar a lançar dados. Não publique arquivos financeiros.
