# Repaso de los recortes al volver a cargarse una zona (recarga.js), en las siete páginas; va al final de la cadena, después de
# edit_balaidosb.py (usa PZE, PAM, PES, GVE, GVF_S, CIN, VLA, NIC, BOV, SBV, PZF y tzMonta). Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'recarga.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Repaso al recargar una zona (recarga.js)'
FIN = '// ---------- fin de recarga.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert all(k in s for k in ('const PZE=', 'const PES=', 'function gvenOculta(', 'const GVF=', 'const PZF=', 'function tzMonta(')) and s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok recarga', f)
