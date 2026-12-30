"""Chromium temporário, servidor restrito ao loopback e dados fictícios."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from runpy import run_path
from shutil import copytree, which
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright

raiz = Path(__file__).resolve().parents[2]
gerar = run_path(str(raiz/'ferramentas/cache_pwa.py'))['gerar']


class Site(SimpleHTTPRequestHandler):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass  # O Chromium interrompe downloads quando um arquivo falha.

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


with TemporaryDirectory() as tmp, sync_playwright() as pw:
    pasta = copytree(raiz/'public', Path(tmp)/'site')
    lista = (pasta/'arquivos.js').read_bytes()
    gerar(pasta)
    assert lista == (pasta/'arquivos.js').read_bytes(), 'Execute python3 ferramentas/cache_pwa.py'
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Site, directory=tmp))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/site/index.html'
    ctx = pw.chromium.launch_persistent_context(str(Path(tmp)/'perfil'), executable_path=which('chromium'))
    ctx.set_default_timeout(6000)

    def abrir():
        pg = ctx.new_page()
        pg.goto(url)
        pg.wait_for_selector('.saldo')
        return pg

    def registro(pg):
        return pg.evaluate("""async()=>{
         const d=await import('./js/dados/banco.mjs'),db=await d.abrir()
         try{return await d.consultar(db,'movimentos')}finally{db.close()}
        }""")

    # Observador fora do escopo do Lume, sem manter a versão antiga em uso.
    (Path(tmp)/'observador.html').write_text('<title>Ensaio</title>')
    monitor = ctx.pages[0]
    monitor.goto(url.replace('site/index.html','observador.html'))
    page = abrir()
    page.wait_for_function("!!navigator.serviceWorker.controller")
    cdp = ctx.new_cdp_session(page)
    manifest = cdp.send('Page.getAppManifest')
    assert not manifest['errors'], manifest['errors']
    assert not cdp.send('Page.getInstallabilityErrors')['installabilityErrors']
    page.locator('#lateral [data-acao=area-ajustes]').click()
    page.locator('[data-acao=cfg-instalar]').click()
    page.get_by_text('Pronto para uso offline',exact=False).wait_for()
    print('Manifesto, elegibilidade e orientações de instalação')
    page.evaluate("async()=>await caches.open('outra-aplicacao')")
    ctx.set_offline(True)
    page.close()
    page = abrir()
    page.locator('[data-acao=novo]:visible').first.click()
    page.locator('dialog [name=valor]').fill('48,50')
    page.locator('dialog form').evaluate('f=>f.requestSubmit()')
    page.wait_for_selector('dialog', state='hidden')
    dados = registro(page)
    assert len(dados)==1 and dados[0]['valorCent']==4850
    for area in ['lista','clientes','caixa','consulta','ajustes','inicio']:
        page.locator('#lateral [data-acao=area-'+area+']').click()
        page.wait_for_selector('main h1')
    page.reload()
    page.wait_for_selector('.saldo')
    assert registro(page)==dados
    print('Seis áreas e persistência offline')
    ctx.set_offline(False)
    html = pasta/'index.html'
    html.write_text(html.read_text().replace('<title>', '<title>Nova versão · '))
    gerar(pasta)
    css = pasta/'lume.css'
    original = css.read_bytes()
    css.write_bytes(b'incompleto')
    atualizar = """async()=>{
      const r=await navigator.serviceWorker.ready
      await r.update()
      const w=r.installing
      if(w)await new Promise(ok=>{
        w.onstatechange=()=>{if(w.state!=='installing')ok()}
      })
      return !!r.waiting
    }"""
    assert not page.evaluate(atualizar)
    ctx.set_offline(True)
    page.reload()
    page.wait_for_selector('.saldo')
    assert 'Nova versão' not in page.title() and registro(page)==dados
    print('Versão incompleta rejeitada')
    ctx.set_offline(False)
    css.write_bytes(original)
    gerar(pasta)
    assert page.evaluate(atualizar)
    page.wait_for_selector('#nova-versao')
    assert 'Nova versão' not in page.title()
    ctx.set_offline(True)
    page.close()
    monitor.wait_for_function('''async url=>{
      const r=await navigator.serviceWorker.getRegistration(url)
      return !r.waiting && r.active?.state==='activated'
    }''',arg=url)
    ctx.close()
    ctx = pw.chromium.launch_persistent_context(str(Path(tmp)/'perfil'), executable_path=which('chromium'),offline=True)
    ctx.set_default_timeout(6000)
    page = abrir()
    assert 'Nova versão' in page.title() and registro(page)==dados
    assert page.evaluate("caches.has('outra-aplicacao')")
    print('Atualização offline com registro intacto')
    ctx.close()
    server.shutdown()
