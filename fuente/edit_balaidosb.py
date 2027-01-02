# Barrio de Balaídos: Avenida do Fragoso (segundo tramo), Avenida de Balaídos y Alcalde Portanet (balaidosb.js), en las siete páginas; va al final de la
# cadena, después de edit_travesas.py (usa beiramar.js, torrecedeira.js y benavente.js, y sus ejes van detrás de los de travesas.js). Repetible: si ya está,
# solo cambia el bloque. ?balaidosb=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'balaidosb.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Barrio de Balaídos: o Fragoso, a Avenida de Balaídos e Alcalde Portanet (balaidosb.js)'
FIN = '// ---------- fin de balaidosb.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert all(k in s for k in ('// ---------- fin de travesas.js', 'function ctdPisos(', 'function bnvUtil(')) and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok balaidosb', f)
