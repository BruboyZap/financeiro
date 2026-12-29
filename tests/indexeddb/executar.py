"""Verificação opcional em Chromium com Playwright disponível no ambiente."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

raiz = Path(__file__).resolve().parents[2]


def responder(rota):
    # Origem local simulada. Sem servidor, tráfego externo ou arquivos privados.
    nome = rota.request.url.removeprefix("http://localhost/")
    if not nome:
        return rota.fulfill(body="<title>Teste</title>", content_type="text/html")
    if (nome.startswith(("public/js/", "tests/")) and nome.endswith(".mjs")
            and ".." not in nome):
        return rota.fulfill(body=(raiz / nome).read_text(encoding="utf8"),
                            content_type="text/javascript")
    rota.abort()


if __name__ == "__main__":
    with sync_playwright() as ferramenta:
        navegador = ferramenta.chromium.launch(executable_path=which("chromium"))
        pagina = navegador.new_page()
        pagina.route("**/*", responder)
        pagina.goto("http://localhost/")
        print(navegador.version)
        print(pagina.evaluate("async()=> (await import('/tests/indexeddb/verificar.mjs')).verificar()"))
        navegador.close()
