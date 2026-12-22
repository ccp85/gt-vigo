# Gran Vía entera, bulevar y fachadas (granviafach.js), en las siete páginas; va al final de la cadena, después de edit_policarpo.py,
# edit_bolivar.py (vblEn, vblSuelo), edit_vzfachadas.py y edit_plazaespana.py. Repetible: si ya está, solo cambia el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'granviafach.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Gran Vía entera, bulevar y fachadas (granviafach.js)'
FIN = '// ---------- fin de granviafach.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado granviafach', f); continue
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    r('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok granviafach', f)
