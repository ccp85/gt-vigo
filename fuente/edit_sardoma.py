# Sárdoma (sardoma.js), en las siete páginas; va al final de la cadena, después de edit_moana.py (usa bouzas.js, el gancho de color de
# edit_teis2.py y tzMonta/tzCede). Datos: sardoma_detalle.json, sardoma_jardin.json, sardoma_casas.json y sardoma_suelo.png
# (herramientas/sardoma_hornear.py y sardoma_casas_hornear.py). Repetible: si ya está, solo cambia el bloque de sardoma.js. ?sardoma=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'sardoma.js'), encoding='utf8').read().strip('\n') + '\n'
b = open(os.path.join(D, 'bouzas.js'), encoding='utf8').read(); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'srdSueloGPU'), ('bzSuelo', 'srdSuelo'), ('BZT', 'SRDT'), ('uBz', 'uSr'), ('vWbz', 'vWsr'), ('hBz', 'hSr'), ('nBz', 'nSr'), ('g_bzs', 'g_srs'), ('userData.bzs', 'userData.srs'), ("'|bzs'", "'|srs'")): q = q.replace(x, y)
# solado de patios: cemento gastado, no blanco
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.20,.195,.18),vec3(.31,.30,.28)')
JS = JS.replace('/*__SRDSUELO__*/', 'const SRDT={};\n' + q.rstrip())
# texturas de fachada y teja: las de baionanucleo.js (atlas de 8 vanos por tipo), en una función propia
n = open(os.path.join(D, 'baionanucleo.js'), encoding='utf8').read(); i = n.index(' const tex=(w,h,f,rep=true)=>'); j = n.index(' const tAsf=tex(64,64'); k = n.index(' const MW=(t,o={})=>'); l = n.index('\n', n.index(' const MAT=[['))
JS = JS.replace('/*__SRDATLAS__*/', 'function srdAtlas(){\n' + n[i:j] + n[k:l] + '\n return{MAT,tTeja,tZoc}}')
INI = '// ---------- Sárdoma: suelo, casas, igrexa de San Pedro, colexio, Relfas, centro de saúde, pavillón e pazo (sardoma.js)'
FIN = '// ---------- fin de sardoma.js\n'
A = '{const te=teiColor(gx,gz);if(te){zc.set(c,te);continue}}'
G = '{const sr=srdColor(gx,gz);if(sr){zc.set(c,sr);continue}}'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and 'function tzMonta(' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    if G not in s:
        assert s.count(A) == 1, (f, s.count(A)); s = s.replace(A, G + A)
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok sardoma', f)
