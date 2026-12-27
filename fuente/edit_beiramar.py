# Avenida de Beiramar (beiramar.js), en las siete páginas; va al final de la cadena, después de edit_gvenfrente.py (usa cinQ de
# corteingles.js, savQuita, uzcH y arbPon). Repetible: si ya está, solo cambia el bloque. ?beiramar=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'beiramar.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Avenida de Beiramar (beiramar.js)'
FIN = '// ---------- fin de beiramar.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert all(k in s for k in ('function cinQ(', 'function savQuita(', 'uzcH=', 'function arbPon(')) and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok beiramar', f)
