# Beiramar oeste, de la Rúa da Coruña a Bouzas (beiramaroeste.js), en las siete páginas; va al final de la cadena, después de
# edit_beiramar.py (usa su motor). Repetible: si ya está, solo cambia el bloque. ?beiramaroeste=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'beiramaroeste.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Avenida de Beiramar, tramo oeste (beiramaroeste.js)'
FIN = '// ---------- fin de beiramaroeste.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert all(k in s for k in ('function bmrUtil(', 'function bmrCrea(ES')) and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok beiramaroeste', f)
