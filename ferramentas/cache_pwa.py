"""Atualize o inventário do Lume após modificar arquivos públicos."""
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path


def gerar(raiz):
    arquivos = ['index.html', 'lume.css', 'lume.webmanifest', 'img/marcas.svg',
                'img/ramo.svg', 'img/lume-180.png', 'img/lume-192.png', 'img/lume-512.png']
    arquivos += sorted(p.relative_to(raiz).as_posix() for p in (raiz/'js').glob('*/*.mjs'))
    hashes = {k: 'sha256-'+b64encode(sha256((raiz/k).read_bytes()).digest()).decode()
              for k in arquivos}
    lista = json.dumps(hashes, indent=2)
    versao = sha256(lista.encode()+(raiz/'sw.js').read_bytes()).hexdigest()[:20]
    (raiz/'arquivos.js').write_text(
        '// Gerado por ferramentas/cache_pwa.py\n'
        f'const versao="{versao}", arquivos={lista}\n', encoding='utf8')


if __name__ == '__main__':
    gerar(Path(__file__).resolve().parents[1]/'public')
