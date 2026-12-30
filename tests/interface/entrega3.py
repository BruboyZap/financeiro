"""Ensaio isolado de consultas, preferências e proteção do Lume."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

public = Path(__file__).resolve().parents[2] / "public"
saida = Path(sys.argv[1]) if len(sys.argv)>1 else None

def rota(r):
    nome = r.request.url.removeprefix("http://localhost/") or "index.html"
    arquivo = (public/nome).resolve()
    if arquivo.is_relative_to(public) and arquivo.is_file():
        r.fulfill(path=arquivo)
    else:
        r.abort()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width":390,"height":844},locale="pt-BR")
    page.clock.set_fixed_time("2026-05-15T15:00:00Z")
    page.set_default_timeout(6000)
    page.route("**/*",rota)
    erros=[]
    page.on("pageerror",lambda e:erros.append(str(e)))
    page.on("console",lambda e:print(e.text) if e.type=="error" else None)
    def click(k):
        page.locator(f'[data-acao="{k}"]:visible').first.click()
    def field(k):
        return page.locator(f'dialog [name="{k}"]')
    def fill(k,v):
        field(k).fill(v)
    def select(k,v):
        field(k).select_option(label=v)
    def salvar():
        page.locator('dialog form button:not([type])').click()
        try:
            page.wait_for_selector('dialog',state='hidden')
        except Exception:
            print(page.locator("dialog").inner_text())
            raise
    def foto(nome):
        page.evaluate("scrollTo(0,0)")
        page.wait_for_timeout(200)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.evaluate("!document.querySelector('dialog').open || document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
        if saida:
            page.screenshot(path=saida/(nome+'.png'))
    def saldo(valor):
        page.locator('.saldo strong').wait_for()
        assert page.locator('.saldo strong').inner_text()==valor,page.locator('main').inner_text()
    page.goto("http://localhost/")
    page.add_style_tag(content='#aviso{display:none!important}')
    from zipfile import ZipFile
    page.on('dialog',lambda d:d.accept())
    def txt(t):
        page.get_by_text(t,exact=True).first.click()
    def ajustes():
        if page.viewport_size['width']<800:click('mais')
        click('area-ajustes')
        page.locator('#seg button').first.wait_for()
    def download(fn):
        with page.expect_download() as d:fn()
        return d.value.path()
    def submit():
        page.locator('dialog form .principal').click()
    def fechado():
        page.wait_for_selector('dialog',state='hidden')
    ajustes()
    click('cfg-servicos')
    page.locator('dialog .linha').first.click()
    fill('base','70')
    page.locator('dialog input[inputmode=decimal]').nth(1).fill('65')
    salvar()
    for n,v in [('Manicure','65'),('Pedicure','85'),('Manicure','65')]:
        click('novo')
        select('servico',n)
        if n=='Manicure':assert field('valor').input_value()=='65,00'
        fill('valor',v)
        salvar()
    click('novo')
    click('tipo-despesa')
    fill('descricao','Insumos')
    fill('valor','40')
    salvar()
    click('area-consulta')
    assert '175,00' in page.locator('#resultado').inner_text(),page.locator('main').inner_text()
    foto('consultas')
    page.locator('summary').first.click()
    page.locator('[name=servicos]').select_option(label='Manicure')
    page.locator('[name=meios]').select_option(label='Pix')
    page.locator('[name=max]').fill('70')
    txt('Aplicar')
    assert '130,00' in page.locator('#resultado').inner_text()
    with ZipFile(download(lambda:click('rel-XLSX'))) as z:
        assert z.testzip() is None and b'<v>130</v>' in z.read('xl/worksheets/sheet1.xml')
    assert 'Pedicure' not in download(lambda:click('rel-CSV')).read_text()
    page.evaluate('void (window.print=()=>window.prova=document.querySelector("#impressao").textContent)')
    click('rel-PDF')
    assert '130,00' in page.evaluate('window.prova')
    assert page.pdf().startswith(b'%PDF')
    page.evaluate('window.onafterprint()')
    txt('Limpar tudo')
    page.set_viewport_size({'width':1366,'height':850})
    page.wait_for_timeout(250)
    foto('relatorios')
    click('area-inicio')
    saldo('R$ 175,00')
    page.locator('.painel .linha').first.click()
    click('excluir')
    click('sim')
    fechado()
    ajustes()
    click('cfg-lixo')
    txt('Recuperar conjunto')
    fechado()
    click('area-inicio')
    saldo('R$ 175,00')
    ajustes()
    click('cfg-historico')
    page.wait_for_selector('dialog[open] section fieldset')
    assert 'recuperar' in page.locator('dialog').inner_text()
    click('fechar')
    click('cfg-central')
    page.locator('dialog .linha').first.click()
    fechado()
    page.set_viewport_size({'width':390,'height':844})
    foto('configuracoes')
    page.set_viewport_size({'width':1366,'height':950})
    page.locator('#tema').click()
    page.wait_for_selector('html[data-tema=escuro]')
    page.wait_for_selector('#seg button')
    foto('seguranca')
    for k,n in [('meios','Vale'),('categorias','Diversos'),('cartoes','Pessoal'),('cartoes','Salão')]:
        click('cfg-'+k)
        click('adicionar-item')
        fill('nome',n)
        if k=='cartoes':
            fill('corte','15')
            fill('vence','22')
        salvar()
    click('cfg-preferencias')
    fill('salao','Salão de teste')
    import base64
    png=page.evaluate('document.createElement("canvas").toDataURL().split(",")[1]')
    field('imagem').set_input_files(dict(name='teste.png',mimeType='image/png',buffer=base64.b64decode(png)))
    salvar()
    page.wait_for_selector('header img.personalizada')
    click('cfg-preferencias')
    field('original').check()
    salvar()
    secret='teste de navegador'
    click('seg0')
    fill('senha',secret)
    fill('repetir',secret)
    copia=download(submit)
    fechado()
    def enviar(arquivo):
        field('arquivo').set_input_files(arquivo)
        fill('senha',secret)
        submit()
    click('seg1')
    enviar(copia)
    fechado()
    click('seg0')
    field('simples').check()
    import json
    simples=json.loads(download(submit).read_text())
    assert simples['modo']=='simples' and 'verificador' not in str(simples)
    fechado()
    click('seg2')
    enviar(copia)
    page.wait_for_selector('#isolado')
    assert page.locator('#isolado .tabela').first.is_visible()
    assert '175,00' in page.locator('#isolado').inner_text()
    click('fechar')
    click('cfg-servicos')
    page.locator('dialog .linha').first.click()
    fill('nome','Novo nome')
    salvar()
    click('area-consulta')
    assert 'Manicure' in page.locator('.tabela').first.inner_text()
    ajustes()
    click('seg3')
    enviar(copia)
    field('preventiva').fill(secret)
    preventiva=download(lambda:click('prevenir'))
    field('prova').set_input_files(preventiva)
    page.locator('dialog input[type=checkbox]').check()
    submit()
    saldo('R$ 175,00')
    ajustes()
    click('seg0')
    fill('senha',secret)
    fill('repetir',secret)
    atual=download(submit)
    fechado()
    def definir(k,v):
        click(k)
        fill('novo',v)
        fill('repetir',v)
        enviar(atual)
        page.wait_for_selector('#acesso input')
    def entrar(v):
        page.locator('#acesso input').fill(v)
        txt('Desbloquear')
        saldo('R$ 175,00')
    definir('seg4','654321')
    page.locator('#acesso input').fill('111111')
    txt('Desbloquear')
    page.get_by_text('PIN incorreto.',exact=False).wait_for()
    page.clock.set_fixed_time('2026-05-15T15:00:05Z')
    entrar('654321')
    page.clock.set_fixed_time('2026-05-15T15:06:00Z')
    page.wait_for_selector('#acesso input')
    definir('recuperar','123456')
    page.wait_for_selector('dialog',state='hidden')
    entrar('123456')
    assert not erros,erros
    print('OK • entrega 3')
