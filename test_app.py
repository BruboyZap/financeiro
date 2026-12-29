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
