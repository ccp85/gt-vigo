# Ribeiras do Lagares (ribeira.js), en las siete páginas; va al final de la cadena, después de edit_beade.py y edit_lagares.py (usa srdDen y srdAtlas de
# sardoma.js, bouzas.js, repAltura/repMallas y tzMonta/tzCede). Datos: ribeira_{l,n}.json, ribeira_{l,n}_jardin.json y ribeira_{l,n}_suelo.png
# (herramientas/ribeira_hornear.py). El color de los bloques entra el último, solo donde ninguna otra zona pinta. Repetible. ?ribeira=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'ribeira.js'), encoding='utf8').read().strip('\n') + '\n'
b = open(os.path.join(D, 'bouzas.js'), encoding='utf8').read(); q0 = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
assert q0.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q0 = q0.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.20,.195,.18),vec3(.31,.30,.28)')
S = 'const RIBT={};\n'
for z in 'LN':
    q = q0
    for x, y in (('bzSueloGPU', 'rib%sGPU' % z), ('bzSuelo', 'ribSuelo' + z), ('BZT', 'RIBT'), ('uBz', 'uR' + z), ('vWbz', 'vWr' + z), ('hBz', 'hR' + z), ('nBz', 'nR' + z), ('g_bzs', 'g_ri' + z), ('userData.bzs', 'userData.ri' + z), ("'|bzs'", "'|ri%s'" % z)): q = q.replace(x, y)
    S += q.rstrip() + '\n'
JS = JS.replace('/*__RIBSUELO__*/', S.rstrip())
INI = '// ---------- Ribeiras do Lagares: Lavadores, Cabral, Balaídos, Navia e Comesaña, o que se ve dende a senda (ribeira.js)'
FIN = '// ---------- fin de ribeira.js\n'
A = 'else if(!enZonaC(V.x,V.z))continue}'
G = 'else if(!enZonaC(V.x,V.z)){const rb=ribColor(gx,gz);if(rb)zc.set(c,rb);continue}}'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and 'function tzMonta(' in s and 'function srdAtlas(' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    if G not in s:
        assert s.count(A) == 1, (f, s.count(A)); s = s.replace(A, G)
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok ribeira', f)
