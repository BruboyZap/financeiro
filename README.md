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
