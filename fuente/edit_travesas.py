# As Travesas: Avenida de Castrelos, Avenida do Fragoso y complejo deportivo (travesas.js), en las siete páginas; va al final de la cadena,
# después de edit_tomasalonso.py (usa beiramar.js, torrecedeira.js y benavente.js). Repetible: si ya está, solo cambia el bloque.
# ?travesas=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'travesas.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- As Travesas: Avenida de Castrelos, Avenida do Fragoso e complexo deportivo (travesas.js)'
FIN = '// ---------- fin de travesas.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert all(k in s for k in ('const BMO_L=', 'function ctdPisos(', 'function bnvUtil(', 'const TLZ_L=')) and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok travesas', f)
