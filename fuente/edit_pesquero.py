# Pesquero de bajura / cerco de ~19 m (pesquero.js), en las siete páginas; va al final de la cadena (necesita barcas.js y el puerto).
# Uno amarrado de costado en el Berbés (con dos marineros en cubierta) y otro navegando despacio por la ría.
# Volver a ejecutarlo actualiza el bloque ya puesto.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'indexm.html', 'webgl.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'pesquero.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- pesquero de bajura / cerco (pesquero.js)'
FIN = '// ---------- fin de pesquero.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]
        open(f, 'w', encoding='utf8').write(s); print('actualizado pesquero', f); continue
    assert s.count('function subePaso(){') == 1, f
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok pesquero', f)
