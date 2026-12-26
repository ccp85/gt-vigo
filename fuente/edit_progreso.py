# Rúa do Progreso y Ronda de Don Bosco (progreso.js), en las siete páginas; va al final de la cadena, después de edit_urzaizcolon.py
# (tramos P1 y P2), edit_urzcolonfach.py y edit_lepantofach.py, de los que usa las plantas y los cuerpos. Repetible: si ya está, solo
# cambia el bloque. ?progreso=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'progreso.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Rúa do Progreso y Ronda de Don Bosco (progreso.js)'
FIN = '// ---------- fin de progreso.js\n'
TEJ = '{const pt=pgbTejado(V.x,V.z);if(pt!=null)'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = 'function subePaso(){'; assert s.count(k) == 1, f
        s = s.replace(k, JS + k)
    if 'prgTejado(V.x' not in s:
        assert s.count(TEJ) == 1, (f, s.count(TEJ))
        s = s.replace(TEJ, '{const pr=prgTejado(V.x,V.z);if(pr!=null){if(pr)tip.set(c,1);continue}}' + TEJ)
    open(f, 'w', encoding='utf8').write(s); print('ok progreso', f)
