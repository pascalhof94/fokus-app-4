#!/usr/bin/env python3
# Fokus App 4.6.0 · Etappe 4 §1 · bettet die Formel-Datei kennzahlen.js aus FocusSystem als Rückfall-Kopie in index.html ein.
# Die Kopie steht unverändert zwischen den Markierungen direkt nach 'use strict'; im Skript der App. Die App lädt zusätzlich die Fassung
# des Dienstes (/app/kennzahlen.js); fällt der Dienst aus, gilt diese Kopie (gleiche Version).
# Aufruf aus der Repo-Wurzel: python3 tools/kennzahlen_einbetten.py [Pfad zu kennzahlen.js]
#   Standard: ~/Desktop/DFM Workflow/FocusSystem-460/kennzahlen/kennzahlen.js
# Prüfen ohne Schreiben: python3 tools/kennzahlen_einbetten.py --pruefen  (Exit 1, wenn die Kopie abweicht)
import os, re, sys

ANFANG = '/* ══ kennzahlen.js · eingebettete Kopie (4.6.0 Etappe 4 §1, tools/kennzahlen_einbetten.py) · Anfang ══ */\n'
ENDE = '/* ══ kennzahlen.js · eingebettete Kopie · Ende ══ */\n'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
pruefen = '--pruefen' in sys.argv
quelle = args[0] if args else os.path.expanduser('~/Desktop/DFM Workflow/FocusSystem-460/kennzahlen/kennzahlen.js')
code = open(quelle, encoding='utf-8').read()
if not code.endswith('\n'):
    code += '\n'
html = open('index.html', encoding='utf-8').read()
block = ANFANG + code + ENDE
if ANFANG in html:
    a = html.index(ANFANG); e = html.index(ENDE, a) + len(ENDE)
    alt = html[a:e]
    neu = html[:a] + block + html[e:]
else:
    alt = ''
    m = re.search(r"<script>\n'use strict';\n", html)
    if not m:
        sys.exit("Skriptanfang <script>\\n'use strict'; nicht gefunden")
    neu = html[:m.end()] + block + html[m.end():]
version = re.search(r"^// kennzahlen\.js · Version (\d+\.\d+\.\d+)", code)
if pruefen:
    print('gleich' if alt == block else 'abweichend', version.group(1) if version else '?')
    sys.exit(0 if alt == block else 1)
open('index.html', 'w', encoding='utf-8').write(neu)
print('eingebettet', version.group(1) if version else '?', len(code), 'Zeichen', '(ersetzt)' if alt else '(neu)')
