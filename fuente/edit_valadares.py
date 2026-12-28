# Valadares (valadares.js), en las siete páginas; va al final de la cadena, después de edit_montatrozos.py (usa bouzas.js, el gancho de
# color de edit_teis2.py y tzMonta/tzCede). Datos: valadares_detalle.json, valadares_jardin.json y valadares_suelo.png
# (herramientas/valadares_hornear.py). Repetible: si ya está, solo cambia el bloque de valadares.js. ?valadares=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'valadares.js'), encoding='utf8').read().strip('\n') + '\n'
b = open(os.path.join(D, 'bouzas.js'), encoding='utf8').read(); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'vldSueloGPU'), ('bzSuelo', 'vldSuelo'), ('BZT', 'VLDT'), ('uBz', 'uVl'), ('vWbz', 'vWvl'), ('hBz', 'hVl'), ('nBz', 'nVl'), ('g_bzs', 'g_vls'), ('userData.bzs', 'userData.vls'), ("'|bzs'", "'|vls'")): q = q.replace(x, y)
# solado de patios: cemento gastado, no blanco
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.20,.195,.18),vec3(.31,.30,.28)')
JS = JS.replace('/*__VLDSUELO__*/', 'const VLDT={};\n' + q.rstrip())
INI = '// ---------- Valadares: suelo, casas, igrexa, colexio, Pedregal e Centro Veciñal (valadares.js)'
FIN = '// ---------- fin de valadares.js\n'
A = '{const te=teiColor(gx,gz);if(te){zc.set(c,te);continue}}'
G = '{const va=vldColor(gx,gz);if(va){zc.set(c,va);continue}}'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and 'function tzMonta(' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    if G not in s:
        assert s.count(A) == 1, (f, s.count(A)); s = s.replace(A, G + A)
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok valadares', f)
