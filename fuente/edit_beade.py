# Beade (beade.js), en las siete páginas; va al final de la cadena, después de edit_sardoma.py (usa srdDen y srdAtlas de sardoma.js, bouzas.js, el
# gancho de color de edit_teis2.py y tzMonta/tzCede). Datos: beade_detalle.json, beade_jardin.json, beade_casas.json y beade_suelo.png
# (herramientas/beade_hornear.py y beade_casas_hornear.py). Repetible: si ya está, solo cambia el bloque de beade.js. ?beade=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'beade.js'), encoding='utf8').read().strip('\n') + '\n'
b = open(os.path.join(D, 'bouzas.js'), encoding='utf8').read(); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'bedSueloGPU'), ('bzSuelo', 'bedSuelo'), ('BZT', 'BEDT'), ('uBz', 'uBe'), ('vWbz', 'vWbe'), ('hBz', 'hBe'), ('nBz', 'nBe'), ('g_bzs', 'g_bes'), ('userData.bzs', 'userData.bes'), ("'|bzs'", "'|bes'")): q = q.replace(x, y)
# solado de patios: cemento gastado, no blanco
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.20,.195,.18),vec3(.31,.30,.28)')
JS = JS.replace('/*__BEDSUELO__*/', 'const BEDT={};\n' + q.rstrip())
INI = '// ---------- Beade: suelo, casas, igrexa de Santo Estevo, cemiterio, IES, CEIP, Centro Cultural e Hospital Álvaro Cunqueiro (beade.js)'
FIN = '// ---------- fin de beade.js\n'
A = '{const te=teiColor(gx,gz);if(te){zc.set(c,te);continue}}'
G = '{const bd=bedColor(gx,gz);if(bd){zc.set(c,bd);continue}}'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and 'function tzMonta(' in s and 'function srdAtlas(' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    if G not in s:
        assert s.count(A) == 1, (f, s.count(A)); s = s.replace(A, G + A)
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok beade', f)
