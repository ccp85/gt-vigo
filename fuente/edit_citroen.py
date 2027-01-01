# Citroën, Zona Franca y polígono de O Caramuxo (citroen.js), en las siete páginas; va al final de la cadena, después de edit_ribeira.py (usa ribListo de
# ribeira.js, srdDen de sardoma.js, savQuita de savaladares, apcCampa, vtGeo/vtMat y tzMonta/tzCede). Datos: citroen.json (herramientas/citroen_hornear.py, que
# se pasa después de ribeira_hornear.py N porque le quita lo que pisa). Repetible: si ya está, solo cambia el bloque. ?citroen=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'citroen.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Citroën, Zona Franca e polígono do Caramuxo, á beira da senda do Lagares (citroen.js)'
FIN = '// ---------- fin de citroen.js\n'
assert JS.startswith(INI)
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:a] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and 'function ribListo(' in s and 'function savQuita(' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok citroen', f)
