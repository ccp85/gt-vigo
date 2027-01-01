# Zamáns (zamans.js), en las siete páginas; va al final de la cadena, después de edit_montealba.py (usa bouzas.js, albSuelo de montealba.js, el
# gancho de color de edit_teis2.py y tzMonta/tzCede). Datos: zamans_detalle.json, zamans_jardin.json, zamans_suelo.png y zamans_monte.png
# (herramientas/zamans_hornear.py). Repetible: si ya está, solo cambia el bloque de zamans.js. ?zamans=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
L = lambda n: open(os.path.join(D, n), encoding='utf8').read()
JS = L('zamans.js').strip('\n') + '\n'
# suelo de las parcelas: bzSuelo con otros nombres
b = L('bouzas.js'); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'zmnSueloGPU'), ('bzSuelo', 'zmnSuelo'), ('BZT', 'ZMNT'), ('uBz', 'uZm'), ('vWbz', 'vWzm'), ('hBz', 'hZm'), ('nBz', 'nZm'), ('g_bzs', 'g_zms'), ('userData.bzs', 'userData.zms'), ("'|bzs'", "'|zms'")): q = q.replace(x, y)
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.20,.195,.18),vec3(.31,.30,.28)')
# suelo del monte: albSuelo con otros nombres y sin deshacer el borde del este (sigue en el monte nuevo)
a = L('montealba.js'); r = a[a.index('function albSuelo(m,D'):a.index('function albChk(')]
for x, y in (('albSuelo', 'zmnMonte'), ('ALB.tx', 'ZMN.txm'), ('montealba_suelo.png', 'zamans_monte.png'), ('userData.albs', 'userData.zmm'), ('uAl', 'uZn'), ('vWal', 'vWzn'), ('hAl', 'hZn'), ('nAl', 'nZn'), ("'|albs'", "'|zmm'"), ('g_albs', 'g_zmm'), ('montealba gpu', 'zamans gpu')): r = r.replace(x, y)
for x, y in (('uZnR.xy+uZnR.zw-q', 'uZnR.xy+uZnR.zw+vec2(2.,0.)-q'), ('vec2(R[2],R[3]).sub(a)', 'vec2(R[2]+2,R[3]).sub(a)')):
    assert r.count(x) == 1, x; r = r.replace(x, y)
JS = JS.replace('/*__ZMNSUELO__*/', 'const ZMNT={};\n' + q.rstrip() + '\n' + r.rstrip())
INI = '// ---------- Zamáns: encoro, aldea, igrexa, casas, cemiterio e monte (zamans.js)'
FIN = '// ---------- fin de zamans.js\n'
A = '{const va=vldColor(gx,gz);if(va){zc.set(c,va);continue}}'
G = '{const zz=zmnColor(gx,gz);if(zz){zc.set(c,zz);continue}}'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        i = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:i] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and '// ---------- fin de montealba.js' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    if G not in s:
        assert s.count(A) == 1, (f, s.count(A)); s = s.replace(A, G + A)
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok zamans', f)
