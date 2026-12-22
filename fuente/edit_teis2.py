# Teis (teis.js), en las siete páginas; va al final de la cadena, después de edit_granviafach.py (motor de fachadas), edit_coruxo.py
# (gancho de color) y edit_arbolreal.py. Datos: teis2_detalle.json, teis2_jardin.json y teis2_suelo.png (herramientas/teis_hornear.py).
# Repetible: si ya está, solo cambia el bloque de teis.js. ?teis=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'teis.js'), encoding='utf8').read().strip('\n') + '\n'
b = open(os.path.join(D, 'bouzas.js'), encoding='utf8').read(); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'teSueloGPU'), ('bzSuelo', 'teSuelo'), ('BZT', 'TET'), ('uBz', 'uTe'), ('vWbz', 'vWte'), ('hBz', 'hTe'), ('nBz', 'nTe'), ('g_bzs', 'g_tes'), ('userData.bzs', 'userData.tes'), ("'|bzs'", "'|tes'")): q = q.replace(x, y)
# solado de patios, aparcamientos y explanadas: gris de asfalto gastado y hormigón, no blanco
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.17,.168,.16),vec3(.27,.262,.245)')
JS = JS.replace('/*__TESUELO__*/', 'const TET={};\n' + q.rstrip())
INI = '// ---------- Teis: suelo, fachadas, A Guía, San Salvador y Punta Lagoa (teis.js)'
FIN = '// ---------- fin de teis.js\n'
A = '{const cx=corColor(gx,gz);if(cx){zc.set(c,cx);continue}}'
G = '{const te=teiColor(gx,gz);if(te){zc.set(c,te);continue}}'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    if G not in s:
        assert s.count(A) == 1, (f, s.count(A)); s = s.replace(A, G + A)
    open(f, 'w', encoding='utf8').write(s); print('ok teis2', f)
