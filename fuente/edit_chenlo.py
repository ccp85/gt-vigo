# Chenlo (chenlo.js), en las siete páginas; va al final de la cadena, después de edit_galineiro.py (usa bouzas.js, albSuelo de montealba.js,
# tzMonta/tzCede y el relieve de galineiro.js). Datos: chenlo_detalle.json, chenlo_jardin.json, chenlo_suelo.png y chenlo_monte.png
# (herramientas/chenlo_hornear.py). Repetible: si ya está, solo cambia el bloque de chenlo.js. ?chenlo=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
L = lambda n: open(os.path.join(D, n), encoding='utf8').read()
JS = L('chenlo.js').strip('\n') + '\n'
# suelo de las parcelas: bzSuelo con otros nombres
b = L('bouzas.js'); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'chnSueloGPU'), ('bzSuelo', 'chnSuelo'), ('BZT', 'CHNT'), ('uBz', 'uCh'), ('vWbz', 'vWch'), ('hBz', 'hCh'), ('nBz', 'nCh'), ('g_bzs', 'g_chs'), ('userData.bzs', 'userData.chs'), ("'|bzs'", "'|chs'")): q = q.replace(x, y)
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.20,.195,.18),vec3(.31,.30,.28)')
# suelo del monte: albSuelo con otros nombres, solo donde no llega el del Galiñeiro (x > 113)
a = L('montealba.js'); r = a[a.index('function albSuelo(m,D'):a.index('function albChk(')]
for x, y in (('albSuelo', 'chnMonte'), ('ALB.tx', 'CHN.txm'), ('montealba_suelo.png', 'chenlo_monte.png'), ('userData.albs', 'userData.chm'), ('uAl', 'uCm'), ('vWal', 'vWcm'), ('hAl', 'hCm'), ('nAl', 'nCm'), ("'|albs'", "'|chm'"), ('g_albs', 'g_chm'), ('montealba gpu', 'chenlo gpu')): r = r.replace(x, y)
for x, y in (('float bo=min(e.x,e.y);', 'float bo=min(min(e.x,e.y),q.x-112.7);'), ('bo=min(e.x,e.y),mk=texture(', 'bo=min(min(e.x,e.y),q.x.sub(112.7)),mk=texture(')):
    assert r.count(x) == 1, x; r = r.replace(x, y)
JS = JS.replace('/*__CHNSUELO__*/', 'const CHNT={};\n' + q.rstrip() + '\n' + r.rstrip())
INI = '// ---------- Chenlo: as aldeas do leste do Galiñeiro, igrexa, cruces, fontes e casas (chenlo.js)'
FIN = '// ---------- fin de chenlo.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        i = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:i] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and '// ---------- fin de galineiro.js' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok chenlo', f)
