# Gran Vía, acera sureste (granviaeste.js), en las siete páginas; va después de edit_plazaespana.py y edit_granviafach.py (usa pesMats, pesOculta,
# gvfMats y gvfMonta). Repetible: si ya está, solo cambia el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'granviaeste.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Gran Vía, acera sureste (granviaeste.js)'
FIN = '// ---------- fin de granviaeste.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado granviaeste', f); continue
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    r('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok granviaeste', f)
