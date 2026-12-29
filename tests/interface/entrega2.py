"""Ensaio isolado da Entrega 2 em Chromium. Pasta opcional para capturas."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

public = Path(__file__).resolve().parents[2] / 'public'
saida = Path(sys.argv[1]) if len(sys.argv)>1 else None

def rota(r):
    arquivo = (public/(r.request.url.removeprefix('http://localhost/') or 'index.html')).resolve()
    if arquivo.is_relative_to(public) and arquivo.is_file():
        r.fulfill(path=arquivo)
    else:
        r.abort()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':390,'height':844},locale='pt-BR')
    page.set_default_timeout(2400)
    page.clock.set_fixed_time('2026-05-15T15:00:00Z')
    page.route('**/*',rota)
    page.on('dialog',lambda d:d.accept())
    erros=[]
    page.on('pageerror',lambda e:erros.append(str(e)))
    page.goto('http://localhost/')
    page.add_style_tag(content='#aviso{display:none!important}')
    def click(k):
        page.locator(f'[data-acao="{k}"]:visible').first.click()
    def item(texto):
        page.locator('main .linha').filter(has_text=texto).first.click()
    def field(k,i=0):
        return page.locator(f'dialog [name="{k}"]').nth(i)
    def fill(k,v,i=0):
        field(k,i).fill(v)
    def salvar(duplo=False):
        assert page.evaluate('document.querySelector("form").reportValidity()')
        page.evaluate('(duplo)=>{const f=document.querySelector("form"); f.requestSubmit();if(duplo)f.requestSubmit()}',duplo)
        try:
            page.wait_for_selector('dialog',state='hidden')
        except Exception:
            print(erros,page.locator('dialog').inner_text())
            raise
    def foto(nome):
        page.evaluate('scrollTo(0,0)')
        page.wait_for_timeout(200)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if saida:page.screenshot(path=saida/(nome+'.png'))
    def dados(loja):
        return page.evaluate("""async k=>{
          const x=await import('./js/dados/banco.mjs'),db=await x.abrir()
          try{return await x.consultar(db,k)}finally{db.close()}
        }""",loja)
    def corpo():
        return page.locator('main').inner_text()
    click('mais')
    click('area-clientes')
    for nome in ['Cláudia Lima','Marina Costa','Ana Beatriz','Laura Dias','Gabriela Reis']:
        click('cadastro')
        fill('nome',nome)
        if nome=='Laura Dias':fill('nascimento','1995-05-16')
        salvar()
    busca=page.locator('main input[type=search]')
    busca.fill('claudia')
    assert page.locator('.resultados .linha').count()==1
    busca.fill('CLI-000001')
    item('Cláudia')
    click('cadastro')
    fill('nome','Cláudia Lopes')
    salvar()
    assert 'Cláudia Lopes' in corpo()
    click('arquivar')
    page.get_by_text('Reativar cliente').wait_for()
    click('arquivar')
    page.get_by_text('Arquivar cliente').wait_for()
    click('cliente')
    click('modelo')
    fill('nome','Cuidados do mês')
    fill('qtd','3')
    click('mais-linha')
    field('servico',1).select_option(label='Pedicure')
    fill('total','180')
    salvar()
    item('Cláudia')
    click('contratar')
    field('modelo').select_option(label='Cuidados do mês')
    fill('preco','60')
    field('cortesia',1).check()
    fill('validade','2026-05-19')
    salvar(True)
    page.get_by_text('Usar sessão').click()
    salvar(True)
    assert len(dados('atendimentos'))==1 and len(dados('movimentos'))==1
    assert '2 restantes' in corpo() and 'vence em' in corpo()
    foto('ficha')
    click('cliente')
    assert 'Aniversário' in corpo()
    foto('clientes')
    item('Cláudia')
    page.get_by_text('Prorrogar').click()
    fill('fim','2026-06-17')
    salvar()
    page.get_by_text('Cancelar sessões').click()
    salvar()
    page.get_by_text('Devolver até').click()
    salvar()
    assert sorted(x['valorCent'] for x in dados('movimentos'))==[-12000,18000]
    page.get_by_text('Renovar',exact=True).click()
    salvar()
    assert len(dados('contratos'))==2
    click('novo')
    field('cliente').select_option(index=next(i+1 for i,x in enumerate(dados('clientes')) if x['codigo']=='CLI-000001'))
    page.locator('#pacotes button').click()
    salvar()
    assert len(dados('movimentos'))==3
    click('mais')
    click('area-caixa')
    for nome in ['Base em gel','Óleo de cutículas','Algodão','Esmalte rosé','Lixas']:
        click('cadastrar')
        fill('nome',nome)
        salvar()
    item('Base em gel')
    assert 'insuficiente' in corpo()
    click('cadastrar')
    fill('nota','Uso semanal')
    salvar()
    for dia,preco in [('2026-03-16','30'),('2026-04-05','35'),('2026-04-25','40')]:
        click('comprar')
        fill('compra',dia)
        fill('bruto',preco)
        salvar()
    assert '20 dias' in corpo() and '15/05/2026' in corpo() and '30,00' in corpo()
    click('material')
    click('comprar')
    field('material').select_option(label='Óleo de cutículas')
    fill('bruto','60')
    click('mais-linha')
    field('material',1).select_option(label='Algodão')
    fill('bruto','40',1)
    fill('desconto','10')
    fill('extras','5')
    salvar(True)
    pagos=[x for x in dados('movimentos') if x['valorCent']==-9500]
    assert len(pagos)==1
    assert len([x for x in dados('itens') if x['movimentoId']==pagos[0]['id']])==2
    click('comprar')
    field('material').select_option(label='Lixas')
    field('gratis').check()
    salvar()
    assert len(dados('movimentos'))==7 and len(dados('itens'))==6
    page.reload()
    page.add_style_tag(content='#aviso{display:none!important}')
    page.wait_for_selector('.saldo')
    # Maio inclui apenas a compra de R$ 95. As demais são de março e abril.
    assert page.locator('.saldo strong').inner_text()=='R$ 145,00'
    assert sum(x['valorCent'] for x in dados('movimentos'))==4000
    click('mais')
    click('area-caixa')
    foto('materiais-celular')
    page.set_viewport_size({'width':1366,'height':768})
    page.locator('#tema').click()
    page.wait_for_selector('html[data-tema=escuro]')
    foto('materiais-notebook')
    assert not erros,erros
    print('OK',browser.version)
    browser.close()
