# O Morrazo de poñente (hio.js), en las siete páginas; va al final de la cadena, después de edit_chenlo.py. Vuelve a meter baionanucleo.js (que levanta
# hio_nucleo.json y aldan_nucleo.json). Usa bzCrea de bouzas.js, BARC de barcas.js, tzMonta/tzCede y arbPon. Datos: hio_detalle.json, hio_jardin.json,
# hio_malla.bin, hio_suelo.jpg, hio_nucleo.json, aldan_nucleo.json y ria_inst.json (herramientas/hio_hornear.py). Repetible. ?hio=0 compara.
import sys, os, subprocess
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
subprocess.check_call([sys.executable, os.path.join(D, 'edit_baionanucleo.py')] + FILES)
JS = open(os.path.join(D, 'hio.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- O Morrazo de poñente: Cabo Home, Donón, Barra, Nerga, O Hío e Aldán (hio.js)'
FIN = '// ---------- fin de hio.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        i = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:i] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and '// ---------- fin de chenlo.js' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok hio', f)
