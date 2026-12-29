import json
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


def ler_valor(texto):
    valor = texto.strip().replace(",", ".")
    if not re.fullmatch(r"[0-9]{1,10}(?:\.[0-9]{1,2})?", valor):
        abort(400)
    reais, _, fracao = valor.partition(".")
    centavos = int(reais) * 100 + int(fracao.ljust(2, "0"))
    if not centavos:
        abort(400)
    return centavos


def fechamento(compra, dia):
    limite = min(dia, monthrange(compra.year, compra.month)[1])
    if compra.day <= limite:
        return compra.replace(day=limite)
    proximo = compra.replace(day=28) + timedelta(days=4)
    return proximo.replace(day=min(dia, monthrange(proximo.year, proximo.month)[1]))


def hoje_local():
    return datetime.now(ZoneInfo("America/Sao_Paulo")).date()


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

        with db:
            if "compra" not in [c["name"] for c in db.execute("PRAGMA table_info(caixa)")]:
                db.execute("ALTER TABLE caixa ADD COLUMN compra TEXT")
            db.execute("""CREATE TABLE IF NOT EXISTS servicos (
                id INTEGER PRIMARY KEY, nome TEXT UNIQUE COLLATE NOCASE NOT NULL,
                ativo INTEGER NOT NULL DEFAULT 1, base INTEGER, precos TEXT DEFAULT '{}')""")
            db.execute("""CREATE TABLE IF NOT EXISTS cartao (
                id INTEGER PRIMARY KEY, dia INTEGER CHECK(dia BETWEEN 1 AND 31))""")
            if not db.execute("SELECT 1 FROM servicos LIMIT 1").fetchone():
                db.executemany("INSERT INTO servicos(nome) VALUES (?)",
                               [(nome,) for nome in grupos["atendimento"]])

    def catalogo(db):
        return [dict(dict(row), precos=json.loads(row["precos"]))
                for row in db.execute("SELECT * FROM servicos ORDER BY id")]

    def dia_cartao(db):
        row = db.execute("SELECT dia FROM cartao WHERE id=1").fetchone()
        return row["dia"] if row else None

    @app.get("/configuracoes")
    def configuracoes(erro=None):
        with closing(conectar()) as db:
            return render_template("config.html", servicos=catalogo(db),
                                   fechamento=dia_cartao(db), pagamentos=pagamentos,
                                   erro=erro)

    @app.post("/configuracoes/cartao")
    def configurar_cartao():
        valor = request.form.get("fechamento", "")
        if valor and valor not in map(str, range(1, 32)):
            abort(400)
        with closing(conectar()) as db, db:
            db.execute("INSERT OR REPLACE INTO cartao VALUES (1, ?)", (valor or None,))
        return redirect(url_for("configuracoes", salvo="cartao"), 303)

    @app.post("/configuracoes/servicos/<int:codigo>")
    def configurar_servico(codigo):
        nome = request.form.get("nome", "").strip()
        if not 1 <= len(nome) <= 60:
            return configuracoes("Informe um nome válido."), 400
        base = request.form.get("base")
        precos = {p: ler_valor(request.form[p]) for p in pagamentos if request.form.get(p)}
        campos = (nome, int("ativo" in request.form), ler_valor(base) if base else None,
                  json.dumps(precos))
        try:
            with closing(conectar()) as db, db:
                if codigo:
                    if not db.execute("""UPDATE servicos SET nome=?, ativo=?, base=?, precos=?
                                         WHERE id=?""", (*campos, codigo)).rowcount:
                        abort(404)
                else:
                    db.execute("INSERT INTO servicos(nome,ativo,base,precos) VALUES (?,?,?,?)", campos)
        except sqlite3.IntegrityError:
            return configuracoes("Já existe um serviço com esse nome."), 409
        return redirect(url_for("configuracoes", salvo="servico"), 303)

    @app.get("/")
    def painel():
        hoje = hoje_local()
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
            servicos = [s for s in catalogo(db) if s["ativo"]]
            opcoes = dict(grupos, atendimento=[s["nome"] for s in servicos])
            corte = dia_cartao(db)
            pendentes = db.execute("""SELECT * FROM caixa WHERE compra IS NOT NULL
                                      AND dia > ? ORDER BY dia,id""", (hoje.isoformat(),)).fetchall()
            itens = db.execute(
                """SELECT * FROM caixa WHERE dia BETWEEN ? AND ?
                   AND (compra IS NULL OR dia <= ?) ORDER BY dia DESC, id DESC""",
                (inicio.isoformat(), fim.isoformat(), hoje.isoformat())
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
            "index.html", periodo=periodo, itens=itens, grupos=opcoes, pagamentos=pagamentos,
            servicos=servicos, fechamento=corte, pendentes=pendentes,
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
        if pagamento not in pagamentos or (tipo == "gasto" and categoria not in grupos[tipo]):
            abort(400)
        if len(descricao) > 120 or (tipo == "gasto" and not descricao):
            abort(400)
        try:
            dia = date.fromisoformat(dados.get("dia", "")).isoformat()
        except ValueError:
            abort(400)
        centavos = ler_valor(dados.get("valor", ""))
        if tipo == "gasto":
            centavos = -centavos
        with closing(conectar()) as db, db:
            compra = None
            debito = dia
            if tipo == "atendimento":
                if not db.execute("SELECT 1 FROM servicos WHERE ativo=1 AND nome=?",
                                  (categoria,)).fetchone():
                    abort(400)
            elif pagamento == "Crédito":
                corte = dia_cartao(db)
                if corte:
                    compra = dia
                    try:
                        debito = fechamento(date.fromisoformat(dia), corte).isoformat()
                    except OverflowError:
                        abort(400)
            db.execute("""INSERT INTO caixa (dia,categoria,descricao,pagamento,valor,compra)
                          VALUES (?,?,?,?,?,?)""",
                       (debito, categoria, descricao, pagamento, centavos, compra))
            if compra and debito <= hoje_local().isoformat():
                dia = debito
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
