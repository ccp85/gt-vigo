# El Corte Inglés de Vigo (corteingles.js), en las siete páginas; va después de edit_vzfachadas.py (usa las utilidades de
# policarpo.js). Repetible: si ya está, solo cambia el bloque de corteingles.js.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'corteingles.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- El Corte Inglés de Vigo (corteingles.js)'
FIN = '// ---------- fin de corteingles.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado corteingles', f); continue
    assert 'fin de policarpo.js' in s or 'pgbMuro' in s, (f, 'falta policarpo.js')
    assert s.count('function subePaso(){') == 1, f
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok corteingles', f)
