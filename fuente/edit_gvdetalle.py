# Gran Vía con detalle de Praza de España a Urzaiz (gvdetalle.js), en las siete páginas; va al final de la cadena.
# Marcas viales como en Google Earth (pasos elevados con cuadrados y dientes de dragón, detención, flechas, «30», zigzag de bus,
# paso de bicis y carril bici en Venezuela, tapas) y detalle en los tejados de las dos aceras (placas solares, casetones...).
# Repetible: si ya está, solo cambia el bloque de gvdetalle.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'gvdetalle.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Gran Vía con detalle, de Praza de España a Urzaiz (gvdetalle.js)'
FIN='// ---------- fin de gvdetalle.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado gvdetalle',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("await lineasRectas(root,id);mk('lineas');","await lineasRectas(root,id);try{gvMarcas(root,id)}catch(e){console.warn('gvMarcas',e)}mk('lineas');")
    r("function subeZonas(){","function subeZonas(){try{gvtChk()}catch(e){console.warn('gvtejados',e)}")
    r("if(hh<(enFocoT(V.x,V.z)?.17:.5))tip.set(c,1)","if(hh<(enFocoT(V.x,V.z)?.17:gvEnTramo(V.x,V.z)?.1:.5))tip.set(c,1)")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok gvdetalle',f)
