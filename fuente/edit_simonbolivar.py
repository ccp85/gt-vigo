# Rúa Simón Bolívar y Rúa do Padre Don Rúa (simonbolivar.js), en las siete páginas; va al final de la cadena, después de edit_bolivia.py (usa
# su lámina de bajos y se suma a sus coches), edit_nicaragua.py y edit_padredonrua.py. Repetible: si ya
# está, solo cambia el bloque. ?simonbolivar=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'simonbolivar.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Rúa Simón Bolívar y Rúa do Padre Don Rúa (simonbolivar.js)'
FIN = '// ---------- fin de simonbolivar.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = 'function subePaso(){'; assert s.count(k) == 1, f
        s = s.replace(k, JS + k)
    open(f, 'w', encoding='utf8').write(s); print('ok simonbolivar', f)
