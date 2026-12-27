# Rúa de Tomás A. Alonso, de Eugenio Fadrique a Bouzas (tomasalonso.js), en las siete páginas; va al final de la cadena, después de
# edit_beiramaroeste.py, edit_torrecedeira.py y edit_benavente.py (usa sus ayudas). Repetible: si ya está, solo cambia el bloque.
# ?tomasalonso=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'tomasalonso.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Rúa de Tomás A. Alonso, de Eugenio Fadrique a Bouzas (tomasalonso.js)'
FIN = '// ---------- fin de tomasalonso.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert all(k in s for k in ('const BMO_L=', 'function ctdPisos(', 'function bnvUtil(')) and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok tomasalonso', f)
