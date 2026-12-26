# Urzáiz y Colón, fachadas una a una (urzcolonfach.js), en las siete páginas; va al final de la cadena, después de
# edit_policarpofach.py y edit_urzaizcolon.py. Repetible: si ya está, solo cambia el bloque. ?urzcolonfach=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'urzcolonfach.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Urzáiz y Colón, fachadas una a una (urzcolonfach.js)'
FIN = '// ---------- fin de urzcolonfach.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = 'function subePaso(){'; assert s.count(k) == 1, f
        s = s.replace(k, JS + k)
    open(f, 'w', encoding='utf8').write(s); print('ok urzcolonfach', f)
