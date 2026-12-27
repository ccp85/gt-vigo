# Pérgolas y parterres de la Gran Vía (pergolasgv.js), en las siete páginas; va al final de la cadena, con edit_corteingles.py y
# edit_corteluces.py (comparten utilidades: cinQ, cinUG, pgvAcera). Repetible: si ya está, solo cambia el bloque.
# La primera vez engancha rampaGV (edit_rampas2.py): cintas y paseo por tramos entre cruces, y pórticos y jardineras nuevos.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'pergolasgv.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Pérgolas y parterres de la Gran Vía (pergolasgv.js)'
FIN = '// ---------- fin de pergolasgv.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert 'function cinQ(' in s, (f, 'antes hay que pasar edit_corteingles.py')
        r('function subePaso(){', JS + 'function subePaso(){')
        r('const TR=[];for(let t0=RPZ.T0;', 'const TR=[];if(PGV.on)TR.push(...pgvCintas(L));else for(let t0=RPZ.T0;')
        r('tira(-.05,L+.05,0,.085,0,.002,PAV);', 'if(PGV.on)for(const[a,b]of PGV_S)tira(a,Math.min(b,L+.05),0,.085,0,.002,PAV);else tira(-.05,L+.05,0,.085,0,.002,PAV);')
        r(' // pérgolas poligonales: un bloque de color por tramo', ' if(PGV.on)pgvMonta(G,{at,gy,angT});else{\n // pérgolas poligonales: un bloque de color por tramo')
        r(' // la cinta se mueve hacia arriba\n', ' }\n // la cinta se mueve hacia arriba\n')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok pergolasgv', f)
