from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from app import create_app


class Caixa(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.path = Path(temp.name) / "teste.db"
        self.client = create_app(self.path).test_client()

    def inserir(self, tipo, valor, categoria="Manicure", dia="2026-01-01"):
        return self.client.post("/" + tipo, data=dict(
            dia=dia, descricao="Teste", categoria=categoria,
            pagamento="Pix", valor=valor))

    def test_resumo_persistente(self):
        for valor in ["100", "50,01"]:
            self.assertEqual(self.inserir("atendimento", valor).status_code, 303)
        for valor in ["5", "10.01"]:
            self.inserir("gasto", valor, "Materiais")
        self.inserir("gasto", "20", "Limpeza")
        self.inserir("atendimento", "900", dia="2026-02-01")
        html = create_app(self.path).test_client().get("/?mes=2026-01").text
        for valor in ["115,00", "150,01", "35,01", "75,01", "15,01"]:
            self.assertIn("R$ " + valor, html)
        self.assertNotIn("900,00", html)

    def test_validacao(self):
        for valor in ["-1", "0", "1,234", "abc"]:
            self.assertEqual(self.inserir("atendimento", valor).status_code, 400)
        self.assertEqual(self.inserir("gasto", "1").status_code, 400)

    def test_excluir(self):
        self.inserir("gasto", "10", "Aluguel")
        resposta = self.client.post("/excluir/1", follow_redirects=True)
        self.assertNotIn("R$ 10,00", resposta.text)
        self.assertEqual(self.client.post("/excluir/1").status_code, 404)

    def test_dia_e_semana_na_virada_do_ano(self):
        self.inserir("atendimento", "500", dia="2025-12-28")
        self.inserir("atendimento", "100", dia="2025-12-29")
        self.inserir("atendimento", "60")
        self.inserir("gasto", "10", "Materiais")
        self.inserir("gasto", "15", "Limpeza", "2026-01-04")
        self.inserir("atendimento", "700", dia="2026-01-05")
        dia = self.client.get("/?periodo=dia&data=2026-01-01").text
        self.assertIn("<strong>R$ 50,00</strong>", dia)
        self.assertEqual(dia.count('data-tipo='), 2)
        semana = self.client.get("/?periodo=semana&data=2026-01-01").text
        self.assertIn("29/12/2025 a 04/01/2026", semana)
        self.assertEqual(semana.count('data-tipo='), 4)
        for valor in ["135", "160", "25", "80"]:
            self.assertIn(f"<strong>R$ {valor},00</strong>", semana)
