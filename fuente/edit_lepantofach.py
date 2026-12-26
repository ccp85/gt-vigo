# Lepanto y Vía Norte, fachadas una a una (lepantofach.js), en las siete páginas; va después de edit_urzcolonfach.py, del que usa las
# plantas. Repetible: si ya está, solo cambia el bloque. ?lepantofach=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'lepantofach.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Lepanto y Vía Norte, fachadas una a una (lepantofach.js)'
FIN = '// ---------- fin de lepantofach.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = 'function subePaso(){'; assert s.count(k) == 1, f
        s = s.replace(k, JS + k)
    open(f, 'w', encoding='utf8').write(s); print('ok lepantofach', f)
