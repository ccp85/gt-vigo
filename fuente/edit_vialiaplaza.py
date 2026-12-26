# Vialia, la plaza y la estación (vialia.js y vigo_vialia.json), en las siete páginas; va después de edit_halo.py y edit_policarpo.py.
# Repetible: si ya está, solo cambia el bloque. ?vialia=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'vialia.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Vialia, la plaza y la estación (vialia.js)'
FIN = '// ---------- fin de vialia.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = 'function subePaso(){'; assert s.count(k) == 1, f
        s = s.replace(k, JS + k)
    open(f, 'w', encoding='utf8').write(s); print('ok vialia', f)
