"""Ensaio do painel em Chromium com perfil temporário e lançamentos fictícios."""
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
    page.set_default_timeout(2400)
    page.route("**/*",rota)
    page.on("pageerror",lambda e:print("Erro",e))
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
        page.wait_for_timeout(200)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.evaluate("!document.querySelector('dialog').open || document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
        if saida:
            page.screenshot(path=saida/(nome+'.png'))
    def saldo(valor):
        page.locator('.saldo strong').wait_for()
        assert page.locator('.saldo strong').inner_text()==valor,page.locator('main').inner_text()
    page.goto("http://localhost/")
    saldo('R$ 0,00')
    click('mais')
    click('area-clientes')
    click('area-inicio')
    # Tarifa e cliente já cadastrados em base fictícia.
    page.evaluate("""async()=>{
      const db=await import('./js/dados/banco.mjs'),con=await db.abrir()
      const servicos=['Manicure','Pedicure','Mão e pé','Esmaltação em gel','Alongamento','Manutenção','Nail art']
      await db.gravar(con,{revisao:0,operacaoId:db.novoId(),alteracoes:[
        ...servicos.map(nome=>({loja:'servicos',registro:{nome,baseCent:6500}})),
        {loja:'clientes',registro:{nome:'Marina Lopes'}}]})
      con.close()
    }""")
    page.reload()
    click('novo')
    assert field('valor').input_value()=='65,00'
    fill('valor','-1')
    page.locator('dialog form button:not([type])').click()
    page.locator('dialog [role=alert]').wait_for()
    assert field('valor').input_value()=='-1'
    fill('valor','55')
    page.evaluate("""()=>{const f=document.querySelector('form'); f.requestSubmit(); f.requestSubmit()}""")
    page.wait_for_selector('dialog',state='hidden')
    saldo('R$ 55,00')
    page.locator('.painel .linha').first.click()
    click('editar')
    fill('valor','80')
    salvar()
    saldo('R$ 80,00')
    page.locator('.painel .linha').first.click()
    click('duplicar')
    salvar()
    saldo('R$ 160,00')
    page.locator('.painel .linha').first.click()
    click('excluir')
    click('sim')
    page.wait_for_selector('dialog',state='hidden')
    saldo('R$ 80,00')
    def registro(nome,valor,dia,meio="Pix",gasto=False,pendente=False):
        click('novo')
        if gasto:
            click('tipo-despesa')
            fill('descricao',nome)
        else:
            select('servico',nome)
        select('meio',meio)
        fill('valor',valor)
        fill('data','2026-05-'+dia)
        if not gasto:
            if pendente:field("pago").uncheck()
            fill('pagamento','2026-05-'+dia)
        elif meio=='Crédito':
            fill('apelido','Salão')
            fill('Corte','23')
            fill('Vencimento','30')
        salvar()
    registro('Produtos','120','12',gasto=True)
    saldo('-R$ 40,00')
    registro('Esmaltes','185','14','Crédito',True)
    saldo('-R$ 40,00')
    for k in ('dia','semana','mes'):
        click(k)
        saldo('R$ 80,00' if k=='dia' else '-R$ 40,00')
    click('antes')
    saldo('R$ 0,00')
    click('depois')
    registro('Pedicure','60','14',pendente=True)
    click('pend-tempo')
    page.locator('dialog .linha').first.click()
    salvar()
    saldo('R$ 20,00')
    click('novo')
    click('tipo-despesa')
    fill('descricao','Aluguel')
    fill('valor','350')
    field('repetir').check()
    salvar()
    click('pend-lista')
    page.locator('dialog .linha').first.click()
    salvar()
    saldo('-R$ 330,00')
    for i in range(12):
        registro('Alongamento','225',f'{i+1:02}')
    registro('Mão e pé','110','13','Dinheiro')
    registro('Manutenção','150','14','Débito')
    registro('Esmaltação em gel','95','15',pendente=True)
    page.reload()
    saldo('R$ 2.630,00')
    page.locator('#aviso').wait_for(state='hidden')
    foto('inicio-celular')
    click('novo')
    select('servico','Esmaltação em gel')
    field('cliente').select_option(index=1)
    fill('valor','95,00')
    field('valor').blur()
    foto('lancamento-celular')
    click('fechar')
    page.set_viewport_size({"width":1366,"height":768})
    foto('inicio-notebook')
    page.locator('#tema').click()
    page.wait_for_selector('html[data-tema=escuro]')
    page.reload()
    page.wait_for_selector('html[data-tema=escuro]')
    foto('inicio-escuro')
    click('area-lista')
    page.locator('.recorrentes button').click()
    fill('fim','2026-08-15')
    salvar()
    click('novo')
    click('tipo-outra')
    fill('descricao','Venda de teste')
    fill('valor','5,00')
    salvar()
    click('area-inicio')
    saldo('R$ 2.635,00')
    print('OK',browser.version)
    browser.close()
