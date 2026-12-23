# Arredores do Monte do Castro (arredor.js), en las siete páginas; va al final de la cadena, después de edit_teis2.py y edit_samilavenida.py (usa
# savQuita, bzCrea, el motor de granviafach.js y las piezas de policarpo.js). Datos: arredor_datos.json, arredor_jardin.json y arredor_suelo.png
# (herramientas/arredor_hornear.py). Repetible: si ya está, solo cambia el bloque. ?arredor=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'arredor.js'), encoding='utf8').read().strip('\n') + '\n'
b = open(os.path.join(D, 'bouzas.js'), encoding='utf8').read(); q = b[b.index('function bzSuelo(m,D,id'):b.index('function bzDique(')]
for x, y in (('bzSueloGPU', 'acSueloGPU'), ('bzSuelo', 'acSuelo'), ('BZT', 'ACT'), ('uBz', 'uAc'), ('vWbz', 'vWac'), ('hBz', 'hAc'), ('nBz', 'nAc'), ('g_bzs', 'g_acs'), ('userData.bzs', 'userData.acs'), ("'|bzs'", "'|acs'")): q = q.replace(x, y)
# solado de patios: losa y hormigón gastado, más claro que en Teis
assert q.count('vec3(.42,.42,.4),vec3(.55,.54,.52)') == 2
q = q.replace('vec3(.42,.42,.4),vec3(.55,.54,.52)', 'vec3(.24,.235,.215),vec3(.36,.35,.32)')
assert '/*__ACSUELO__*/' in JS
JS = JS.replace('/*__ACSUELO__*/', 'const ACT={};\n' + q.rstrip())
INI = '// ---------- Arredores do Monte do Castro (arredor.js)'
FIN = '// ---------- fin de arredor.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok arredor', f)
