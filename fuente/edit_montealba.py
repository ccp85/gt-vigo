# Monte Alba e O Cepudo (montealba.js), en las siete páginas; va al final de la cadena, después de edit_valadares.py (usa tzMonta/tzCede y
# arbPon). Datos: montealba_detalle.json, montealba_suelo.png y vincios_inst.json (herramientas/montealba_hornear.py).
# Repetible: si ya está, solo cambia el bloque de montealba.js. ?montealba=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'montealba.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Monte Alba e O Cepudo: ermida, castro, penedos, pistas e miradoiro (montealba.js)'
FIN = '// ---------- fin de montealba.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and '// ---------- fin de valadares.js' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok montealba', f)
