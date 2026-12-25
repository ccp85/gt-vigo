# Porta do Sol, plaza entera (plazasol.js), en las siete páginas; va al final de la cadena, después de edit_corteluces.py. Usa el
# constructor de fachadas de policarpofach.js (con gal: 3 y galK), así que antes hay que pasar edit_policarpofach.py.
# Datos del suelo: herramientas/plazasol_hornear.py. Repetible: si ya está, solo cambia el bloque. ?plazasol=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'plazasol.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Porta do Sol, plaza entera (plazasol.js)'
FIN = '// ---------- fin de plazasol.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert s.count('function subePaso(){') == 1, f; s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok plazasol', f)
