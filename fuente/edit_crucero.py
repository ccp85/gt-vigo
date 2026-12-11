# Trasatlántico del muelle de cruceros (crucero.js), inspirado en el Queen Mary 2: cambia el crucero de cajas de
# vigo_extras.json por un modelo con casco por cuadernas, cubiertas escalonadas, botes, chimenea roja y mástil.
# Va después de edit_barcos2.py (usa BARC2.kit), en las siete páginas. Repetible: si ya está, actualiza el bloque.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'crucero.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- trasatlántico del muelle de cruceros';FIN='// ---------- fin de crucero.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado crucero',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("// ---------- fin de barcos2.js\n","// ---------- fin de barcos2.js\n"+JS)
    r("trocear(j.cajas,BOX,","trocear(qm2Filtra(j.cajas),BOX,")
    r("trocear(j.cascos,HULL,","trocear(qm2Filtra(j.cascos),HULL,")
    open(f,'w',encoding='utf8').write(s);print('ok crucero',f)
