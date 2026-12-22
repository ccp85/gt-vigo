# Praza de España, la plaza y sus bordes (plazaespana.js), en las siete páginas; va al final de la cadena, después de edit_espana.py
# (el monumento), edit_policarpo.py (utilidades pgb…), edit_bolivar.py (gancho de color) y edit_arbolreal.py (arbPon).
# Repetible: si ya está, solo cambia el bloque de plazaespana.js.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'plazaespana.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Praza de España, la plaza y sus bordes (plazaespana.js)'
FIN = '// ---------- fin de plazaespana.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado plazaespana', f); continue
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    r('{const vb=vblColor(gx,gz', '{const pe=pesColor(gx,gz);if(pe){zc.set(c,pe);continue}}{const vb=vblColor(gx,gz')
    r('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok plazaespana', f)
