# Jacinto Benavente, Marqués de Valterra y Tomás Alonso (benavente.js), en las siete páginas; va al final de la cadena, después de
# edit_beiramar.py (usa su motor) y de edit_torrecedeira.py (usa sus pisos y sus farolas). Repetible: si ya está, solo cambia el bloque. ?benavente=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'benavente.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Rúas de Jacinto Benavente, Marqués de Valterra y Tomás Alonso (benavente.js)'
FIN = '// ---------- fin de benavente.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert all(k in s for k in ('function bmrUtil(', 'function ctdPisos(', 'function ctdFern(')) and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok benavente', f)
