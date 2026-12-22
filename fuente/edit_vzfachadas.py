# Rúa de Venezuela, edificio a edificio, las dos aceras (vzfachadas.js), en las siete páginas; va después de edit_bolivar.py
# (usa su eje VBL_L y vblEn). Repetible: si ya está, solo cambia el bloque de vzfachadas.js.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'vzfachadas.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Rúa de Venezuela, fachadas una a una (vzfachadas.js)'
FIN = '// ---------- fin de vzfachadas.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado vzfachadas', f); continue
    assert 'fin de bolivar.js' in s, (f, 'falta bolivar.js')
    assert s.count('function subePaso(){') == 1, f
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok vzfachadas', f)
