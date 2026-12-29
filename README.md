# Lume — Caixa do salão

Aplicação Flask para registrar recebimentos de serviços e gastos por categoria.
Selecione Dia, Semana (segunda a domingo) ou Mês e escolha uma data para consultar o saldo, o ticket médio e o histórico.
Cada entrada representa um atendimento pago. Registre as despesas como valores positivos.
Para corrigir um lançamento, exclua-o com o botão × e registre novamente.

## Desenvolvimento com Python 3.12

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest -v
.venv/bin/python -m flask --app app run --port 5000
```

Acesse a porta local 5000. A data padrão segue o horário de São Paulo.
O SQLite grava os valores em centavos em `instance/financeiro.sqlite3`.
Com o servidor parado, copie esse arquivo para um local seguro para fazer backup.
O banco fica fora do Git e não acompanha novos clones.

Uso local e individual. O servidor de desenvolvimento não tem autenticação.
Não o exponha à internet. Antes de usar dados reais em nuvem, configure controle
de acesso, armazenamento persistente e backups.

## Configurações

Abra **Configurações** e selecione um serviço ou **Novo serviço**.
O preço da forma de pagamento prevalece sobre o preço padrão. Deixe ambos
em branco para digitação manual. O preço sugerido pode ser editado no caixa.
Desmarque **Disponível nos atendimentos** para ocultar um serviço sem apagar o histórico.

O cartão tem um único ciclo para gastos no crédito. Por padrão, a saída é imediata.
Ao escolher o dia, novas compras até essa data entram no fechamento do mesmo mês.
Depois dessa data, entram no próximo mês. Em meses curtos, vale o último dia.
O painel mostra as compras pendentes separadas e recalcula o saldo ao abrir ou
atualizar a página. O fechamento segue o horário de São Paulo. Alterações não
recalculam compras anteriores. Não lance o pagamento da fatura novamente.
