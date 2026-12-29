"""Ensaio inteiramente fictício em diretório e perfil temporários."""
from pathlib import Path
import runpy
import secrets
import sqlite3
import tempfile

raiz = Path(__file__).resolve().parents[2]
ambiente = runpy.run_path(str(raiz/"tests/indexeddb/executar.py"))
converter = runpy.run_path(str(raiz/"ferramentas/converter.py"))["converter"]
senha = secrets.token_urlsafe()
with tempfile.TemporaryDirectory() as pasta:
    caminho = Path(pasta)/"teste.sqlite3"
    db = sqlite3.connect(caminho)
    db.executescript("""
        CREATE TABLE caixa(id INTEGER PRIMARY KEY AUTOINCREMENT,dia,categoria,descricao,pagamento,valor,compra);
        CREATE TABLE servicos(id INTEGER PRIMARY KEY,nome,ativo,base,precos);
        CREATE TABLE cartao(id INTEGER PRIMARY KEY,dia);
        INSERT INTO servicos VALUES(1,'Teste',0,3400,'{"Pix":3200}');
        INSERT INTO cartao VALUES(1,10);
        INSERT INTO caixa VALUES(1,'2024-04-02','Teste','','Pix',3200,NULL);
        INSERT INTO caixa VALUES(3,'2024-04-10','Materiais','Teste','Crédito',-200,'2024-04-02');
    """)
    db.close()
    resultado = converter(caminho, senha)
    repetido = converter(caminho, senha, resultado["mapa"])
    assert repetido["mapa"] == resultado["mapa"]

with ambiente["sync_playwright"]() as ferramenta:
    navegador = ferramenta.chromium.launch(executable_path=ambiente["which"]("chromium"))
    pagina = navegador.new_page()
    pagina.route("**/*", ambiente["responder"])
    pagina.goto("http://localhost/")
    print(navegador.version)
    print(pagina.evaluate("async args=>(await import('/tests/transferencia/verificar.mjs')).verificar(...args)",
                          [resultado["arquivo"], senha]))
    navegador.close()
