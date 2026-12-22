"""Zet ?v=<inhoudshash> achter elk lokaal script en stylesheet in index.html en g3x/index.html.

GitHub Pages laat browsers bestanden tot 10 minuten cachen. Zonder versie kan een nieuwe index.html
samen met een oude js/app.js geladen worden. Met de hash verandert de URL zodra het bestand verandert.
Wordt automatisch uitgevoerd door tools/build.py; los te gebruiken met: python3 tools/stamp.py
"""
import hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ["index.html", "g3x/index.html"]
TAG = re.compile(r'((?:src|href)=")((?:js|css)/[^"?]+\.(?:js|css))(?:\?v=[0-9a-f]+)?(")')


def stamp():
    for page in PAGES:
        path = os.path.join(ROOT, page)
        base = os.path.dirname(path)
        html = open(path, encoding="utf-8").read()

        def repl(m):
            f = os.path.join(base, m.group(2))
            if not os.path.exists(f):
                return m.group(0)
            h = hashlib.md5(open(f, "rb").read()).hexdigest()[:10]
            return f"{m.group(1)}{m.group(2)}?v={h}{m.group(3)}"

        new = TAG.sub(repl, html)
        if new != html:
            open(path, "w", encoding="utf-8").write(new)


if __name__ == "__main__":
    stamp()
