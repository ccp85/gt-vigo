# Interior propio de cada coche oficial en la vista interior (cabestilo.js), en las siete páginas; va después de edit_cabina.py
# (y de edit_cochescalle.py). Se mete justo antes de camCambia(), detrás del código de cabina.js. Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'cabestilo.js'), encoding='utf8').read().strip('\n') + '\n// ---------- fin de cabestilo.js\n'
INI = '// ---------- interior propio de cada coche oficial'
FIN = '// ---------- fin de cabestilo.js\n'
assert '</script' not in JS
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'function cabCam(' not in s: print('sin vista interior', f); continue
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = '\nfunction camCambia(){CAMC=CAMC===0'
        assert s.count(k) == 1, f
        s = s.replace(k, '\n' + JS + k[1:], 1)
    open(f, 'w', encoding='utf8').write(s); print('ok cabestilo', f)
