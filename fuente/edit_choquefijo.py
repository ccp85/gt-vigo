# Choque con las paredes de verdad (choquefijo.js), en las siete páginas; va al final de todo (después de edit_cascopaso.py y
# edit_proporcion.py, porque envuelve CPS.en y proLibre). Repetible: si ya está, solo cambia el bloque. ?choquefijo=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'choquefijo.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Choque con las paredes de verdad (choquefijo.js)'
FIN = '// ---------- fin de choquefijo.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        r('const qf=CPS.en(P.x-dx*s_,P.y-dz*s_)', 'const qf=CPS.cam(P.x-dx*s_,P.y-dz*s_)')
    open(f, 'w', encoding='utf8').write(s); print('ok choquefijo', f)
