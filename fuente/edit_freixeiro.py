# Freixeiro (freixeiro.js), en las siete páginas; va al final de la cadena, después de edit_moana.py (usa bouzas.js, savQuita de
# samilavenida.js, las piezas de policarpo.js, el gancho de color de edit_teis2.py y tzMonta/tzCede). Datos: freixeiro_datos.json,
# freixeiro_jardin.json y freixeiro_suelo.png (herramientas/freixeiro_hornear.py). Repetible: si ya está, solo cambia el bloque. ?freixeiro=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'freixeiro.js'), encoding='utf8').read().strip('\n') + '\n'
b = open(os.path.join(D, 'bouzas.js'), encoding='utf8').read(); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'fxSueloGPU'), ('bzSuelo', 'fxSuelo'), ('BZT', 'FXT'), ('uBz', 'uFx'), ('vWbz', 'vWfx'), ('hBz', 'hFx'), ('nBz', 'nFx'), ('g_bzs', 'g_fxs'), ('userData.bzs', 'userData.fxs'), ("'|bzs'", "'|fxs'")): q = q.replace(x, y)
# solado de patios: cemento gastado, no blanco
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.20,.195,.18),vec3(.31,.30,.28)')
assert '/*__FXSUELO__*/' in JS
# aceras de cemento gastado con algo de verdín, en vez de blancas: la misma función que en Valadares, con otra caja
v = open(os.path.join(D, 'valadares.js'), encoding='utf8').read(); v = v[v.index('function vldAcera(m)'):v.index('function vldDen(')]
for x, y in (('vldAcera', 'fxAcera'), ('vWva', 'vWfa'), ('hVa', 'hFa'), ('nVa', 'nFa'), ('g_vla', 'g_fxa'), ('userData.vla', 'userData.fxa'), ("'|vla'", "'|fxa'"), ("'valadares gpu'", "'freixeiro gpu'"),
             ('vec2(78.,70.)', 'vec2(81.7,44.6)'), ('vec2(94.5,87.5)', 'vec2(91.,52.2)'), ('vec2(78,70)', 'vec2(81.7,44.6)'), ('.50,.485,.45', '.60,.585,.55')): assert x in v or x.startswith('vec2(78'), x; v = v.replace(x, y)
assert v.count('81.7,44.6') == 2 and v.count('.60,.585,.55') == 2
q = q.rstrip() + '\n' + v
JS = JS.replace('/*__FXSUELO__*/', 'const FXT={};\n' + q.rstrip())
INI = '// ---------- Freixeiro: casas, Pazo da Pastora, igrexas de San Tomé, cemiterio, viveiro e rúas (freixeiro.js)'
FIN = '// ---------- fin de freixeiro.js\n'
A = '{const te=teiColor(gx,gz);if(te){zc.set(c,te);continue}}'
G = '{const fx=fxColor(gx,gz);if(fx){zc.set(c,fx);continue}}'
ZA, ZB = "['Freixeiro',89.5,51,4.5]", "['Freixeiro',85.3,47.9,4.2]"      # el rótulo del barrio, sobre el barrio (zonanombre.js)
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and 'function tzMonta(' in s and 'function savQuita(' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    if G not in s:
        assert s.count(A) == 1, (f, s.count(A)); s = s.replace(A, G + A)
    s = s.replace(ZA, ZB)
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok freixeiro', f)
