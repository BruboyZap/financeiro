"""Preparar backup protegido de uma cópia SQLite isolada, sem abrir o original."""
import getpass
import hashlib
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
from contextlib import closing

PASTA = Path(__file__).resolve().parent
COLUNAS = dict(caixa="id dia categoria descricao pagamento valor compra",
               cartao="id dia", servicos="id nome ativo base precos",
               sqlite_sequence="name seq")


def tarifas(pares):
    if len(dict(pares)) != len(pares) or any(type(n) is not int for _, n in pares):
        raise ValueError("Tarifas inválidas")
    return dict(pares)


def converter(copia, senha, mapa=None):
    caminho = Path(copia).resolve(strict=True)
    original = PASTA.parent / "instance/financeiro.sqlite3"
    if original.exists() and caminho.samefile(original):
        raise ValueError("Use somente uma cópia privada consistente")
    with closing(sqlite3.connect(caminho.as_uri()+"?mode=ro", uri=True)) as db:
        db.execute("PRAGMA trusted_schema=OFF")
        db.execute("BEGIN")
        tabelas = {r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        if tabelas != set(COLUNAS) or db.execute("PRAGMA integrity_check").fetchall() != [('ok',)]:
            raise ValueError("Estrutura ou integridade inválida")
        dados = {}
        for tabela, nomes in COLUNAS.items():
            if [r[1] for r in db.execute(f"PRAGMA table_info({tabela})")] != nomes.split():
                raise ValueError("Colunas incompatíveis")
            linhas = [dict(zip(nomes.split(), r)) for r in db.execute(f"SELECT * FROM {tabela} ORDER BY 1")]
            for r in linhas:
                if 'id' in r:
                    r['id'] = str(r['id'])
                if tabela == 'servicos':
                    if not isinstance(r['precos'], str):
                        raise ValueError("Revisar preços")
                    r['precos'] = json.loads(r['precos'], object_pairs_hook=tarifas)
                if tabela == 'sqlite_sequence':
                    r['seq'] = str(r['seq'])
            dados[tabela] = linhas
        digest = hashlib.sha256(db.serialize()).hexdigest()
    entrada = json.dumps(dict(dados=dados, digest=digest, mapa=mapa, senha=senha)).encode()
    processo = subprocess.run(["node", PASTA/"converter.mjs"], input=entrada, capture_output=True)
    if processo.returncode:
        raise ValueError("Conversão rejeitada. Confira a origem, o mapa e os campos obrigatórios.")
    return json.loads(processo.stdout)


if __name__ == "__main__":
    copia, pasta = map(Path, sys.argv[1:])
    manifesto = pasta/"manifesto-privado.json"
    mapa = json.loads(manifesto.read_bytes()) if manifesto.exists() else None
    senha = getpass.getpass("Senha da cópia protegida: ")
    if not senha or senha != getpass.getpass("Repita a senha: "):
        sys.exit("Confira a senha")
    resultado = converter(copia, senha, mapa)
    if mapa is None:
        with manifesto.open("x", encoding="utf8") as f:
            json.dump(resultado["mapa"], f)
    with (pasta/resultado["nome"]).open("x", encoding="utf8") as f:
        f.write(resultado["arquivo"])
