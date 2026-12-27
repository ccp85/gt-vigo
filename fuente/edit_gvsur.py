# Gran Vía de Venezuela a España (gvsur.js), en las siete páginas; va al final de la cadena, después de
# edit_gvurzaiz.py (usa gvenTaller, de gvenfrente.js, y las plantas de pergolasgv.js). Repetible: si ya está, solo cambia el bloque.
# ?gvsur=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'gvsur.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Gran Vía de Venezuela a España (gvsur.js)'
FIN = '// ---------- fin de gvsur.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert 'const GVU=' in s and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok gvsur', f)
