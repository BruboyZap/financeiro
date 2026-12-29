from calendar import monthrange
from collections import Counter
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from flask import abort
import re
import sqlite3
from contextlib import closing
from datetime import date
from pathlib import Path

from flask import Flask, redirect, render_template, request, url_for


def moeda(centavos):
    reais, resto = divmod(abs(centavos), 100)
    inteiro = f"{reais:,}".replace(",", ".")
    return f"{'-' if centavos < 0 else ''}R$ {inteiro},{resto:02}"


def create_app(database=None):
    app = Flask(__name__)
    app.add_template_filter(moeda)
    banco = Path(database or Path(app.instance_path) / "financeiro.sqlite3")
    banco.parent.mkdir(parents=True, exist_ok=True)
    grupos = {
        "atendimento": ["Manicure", "Pedicure", "Mão e pé", "Esmaltação em gel",
                        "Alongamento", "Manutenção", "Nail art", "Outro serviço"],
        "gasto": ["Materiais", "Equipamentos", "Aluguel", "Água e luz", "Comissões",
                  "Limpeza", "Marketing", "Taxas", "Impostos", "Outros"],
    }
    pagamentos = ["Pix", "Dinheiro", "Crédito", "Débito", "Transferência", "Outro"]

    def conectar():
        db = sqlite3.connect(banco)
        db.row_factory = sqlite3.Row
        return db

    with closing(conectar()) as db:
        db.execute("""CREATE TABLE IF NOT EXISTS caixa (
            id INTEGER PRIMARY KEY AUTOINCREMENT, dia TEXT NOT NULL,
            categoria TEXT NOT NULL, descricao TEXT NOT NULL,
            pagamento TEXT NOT NULL, valor INTEGER NOT NULL CHECK(valor != 0)
        )""")

    @app.get("/")
    def painel():
        hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date()
        periodo = request.args.get("periodo", "mes")
        if periodo not in ("dia", "semana", "mes"):
            abort(400)
        try:
            if "mes" in request.args:
                referencia = date.fromisoformat(request.args["mes"] + "-01")
                if referencia == hoje.replace(day=1):
                    referencia = hoje
            else:
                referencia = date.fromisoformat(request.args.get("data", hoje.isoformat()))
            inicio = fim = referencia
            if periodo == "semana":
                inicio = referencia - timedelta(days=referencia.weekday())
                fim = inicio + timedelta(days=6)
            elif periodo == "mes":
                inicio = referencia.replace(day=1)
                fim = referencia.replace(day=monthrange(inicio.year, inicio.month)[1])
        except (ValueError, OverflowError):
            abort(400)
        with closing(conectar()) as db:
            itens = db.execute(
                "SELECT * FROM caixa WHERE dia BETWEEN ? AND ? ORDER BY dia DESC, id DESC",
                (inicio.isoformat(), fim.isoformat())
            ).fetchall()
        gastos = Counter()
        receitas = []
        for item in itens:
            if item["valor"] < 0:
                gastos[item["categoria"]] -= item["valor"]
            else:
                receitas.append(item["valor"])
        total = sum(receitas)
        n = len(receitas)
        return render_template(
            "index.html", periodo=periodo, itens=itens, grupos=grupos, pagamentos=pagamentos,
            dia=referencia, inicio=inicio, fim=fim,
            gastos=gastos.most_common(), saidas=sum(gastos.values()), entradas=total,
            quantidade=n, media=(total + n // 2) // n if n else 0,
        )

    @app.post("/<tipo>")
    def salvar(tipo):
        if tipo not in grupos:
            abort(404)
        dados = request.form
        descricao = dados.get("descricao", "").strip()
        categoria = dados.get("categoria")
        pagamento = dados.get("pagamento")
        if categoria not in grupos[tipo] or pagamento not in pagamentos:
            abort(400)
        if len(descricao) > 120 or (tipo == "gasto" and not descricao):
            abort(400)
        try:
            dia = date.fromisoformat(dados.get("dia", "")).isoformat()
        except ValueError:
            abort(400)
        valor = dados.get("valor", "").strip().replace(",", ".")
        if not re.fullmatch(r"[0-9]{1,10}(?:\.[0-9]{1,2})?", valor):
            abort(400)
        reais, _, fracao = valor.partition(".")
        centavos = int(reais) * 100 + int(fracao.ljust(2, "0"))
        if not centavos:
            abort(400)
        if tipo == "gasto":
            centavos = -centavos
        with closing(conectar()) as db, db:
            db.execute("""INSERT INTO caixa (dia,categoria,descricao,pagamento,valor)
                          VALUES (?,?,?,?,?)""",
                       (dia, categoria, descricao, pagamento, centavos))
        return redirect(url_for("painel", periodo=request.form.get("periodo", "mes"), data=dia), code=303)

    @app.post("/excluir/<int:codigo>")
    def excluir(codigo):
        with closing(conectar()) as db, db:
            item = db.execute("SELECT dia FROM caixa WHERE id=?", (codigo,)).fetchone()
            if not item:
                abort(404)
            db.execute("DELETE FROM caixa WHERE id=?", (codigo,))
        return redirect(url_for("painel", periodo=request.form.get("periodo", "mes"),
                                data=request.form.get("data", item["dia"])), code=303)

    return app
