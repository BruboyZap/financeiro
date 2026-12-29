"""Execute da raiz com .venv/bin/python -B -m tests.regressao.comparar."""
import json
import subprocess
from datetime import date

from app import fechamento, ler_valor, moeda


def comparar():
    valores = [f"{i},01" for i in range(40)]
    ciclos = [(date(ano, mes, dia).isoformat(), corte)
              for ano in (2026, 2028) for mes in range(1, 13)
              for dia in (1, 10, 28) for corte in (1, 10, 28, 29, 30, 31)]
    script = """
    import {centavos, reais, cicloCartao} from './public/js/core/index.mjs'
    import {cartao} from './tests/fixtures/dados.mjs'
    const [valores, ciclos] = JSON.parse(process.argv[1])
    const resultado = [
      valores.map(s => [centavos(s), reais(centavos(s))]),
      ciclos.map(([d,diaCorte]) => cicloCartao(d,{...cartao,diaCorte}).efeito)
    ]
    process.stdout.write(JSON.stringify(resultado))
    """
    resposta = subprocess.check_output(
        ["node", "--input-type=module", "-e", script, json.dumps([valores, ciclos])])
    esperado = [
        [[ler_valor(v), moeda(ler_valor(v))] for v in valores],
        [fechamento(date.fromisoformat(d), corte).isoformat() for d, corte in ciclos],
    ]
    for grupo, (original, novo) in enumerate(zip(esperado, json.loads(resposta), strict=True)):
        for indice, (a, b) in enumerate(zip(original, novo, strict=True)):
            if a != b:
                raise AssertionError((grupo, indice, a, b))
        print(f"Grupo {grupo + 1} — {len(original)} comparações sem divergências")


if __name__ == "__main__":
    comparar()
