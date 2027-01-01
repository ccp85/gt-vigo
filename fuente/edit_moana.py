# Moaña: Alameda, porto deportivo e esculturas do paseo (moana.js), en las siete páginas; va al final de la cadena (usa barcas.js, morrazo.js y
# baionanucleo.js). Repetible: si ya está, solo cambia el bloque. ?moana=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'moana.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Moaña: Alameda, porto deportivo e esculturas do paseo (moana.js)'
FIN = '// ---------- fin de moana.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert s.count('function subePaso(){') == 1 and all(k in s for k in ('const MRZ=', 'const BNU=', 'const BARC=')), f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok moana', f)
