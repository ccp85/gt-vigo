# Coches del tráfico mejorados (cochesmejor.js): turismo, familiar, taxi, descapotable, pickup, deportivo y furgoneta con
# carrocería por secciones, pasos de rueda, cabina, faros, pilotos y ruedas con llanta. El mkVehiculo de siempre pasa a llamarse
# mkVehiculo0 (sigue haciendo la moto, la policía, las carrozas...) y el nuevo mkVehiculo va justo después.
# 2.ª pasada: interior (salpicadero, volante, asientos, banqueta) y conductor tras un cristal translúcido, juntas, limpias, llantas de radios,
# luces pequeñas, antena, Policía Local con carrocería nueva y piezas juntadas por material. Los aparcados de la autoescuela, sin conductor.
# 3.ª pasada: carrocería nueva por columnas y filas, faros y pilotos con hueco, habitáculo abierto, suciedad y suspensión (cm3Tick en
# updateTraffic, cm3Quieto en vestirCoche, sin sombra en cristal/interior/suciedad y, en WebGPU, aplanaVeh deja estos coches como están).
# Va al final de todo, en las siete páginas. Repetible: si ya está, actualiza el bloque.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'cochesmejor.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- coches del tráfico mejorados (cochesmejor.js)';FIN='// ---------- fin de cochesmejor.js\n'
ANCLA='// el coche del jugador toma la forma del vehículo que coge'
# los coches aparcados de la clase práctica de la autoescuela, sin conductor
AE=("g=mkVehiculo(t,cs[(Math.random()*cs.length)|0]);g.position.set(x,groundY(x,y),y);","g=cm2SinConductor(mkVehiculo(t,cs[(Math.random()*cs.length)|0]));g.position.set(x,groundY(x,y),y);")
# suspensión, piezas quietas al subirse, sombras y WebGPU: cada cambio se hace una sola vez
def ganchos(s,f):
    G=[("c.g.visible=F.vida&&Math.hypot(c.x-F.x,c.y-F.y)<F.R*1.1}","c.g.visible=F.vida&&Math.hypot(c.x-F.x,c.y-F.y)<F.R*1.1;if(c.g.visible)cm3Tick(c,c.g.rotation.y,dt,frameN+ci)}",1),
       ("function vestirCoche(src,tipo){const k=","function vestirCoche(src,tipo){cm3Quieto(src);const k=",1),
       ("g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.scale.multiplyScalar(VSC)","g.traverse(o=>{if(o.isMesh)o.castShadow=!o.userData.sinSombra});g.scale.multiplyScalar(VSC)",1),
       ("g.traverse(o=>{if(o.isMesh)o.castShadow=true});aplanaVeh(g);","g.traverse(o=>{if(o.isMesh)o.castShadow=!o.userData.sinSombra});aplanaVeh(g);",1),
       ("const g=mkVehiculo(t,col);g.traverse(o=>{if(o.isMesh)o.castShadow=true});","const g=mkVehiculo(t,col);g.traverse(o=>{if(o.isMesh)o.castShadow=!o.userData.sinSombra});",1),
       ("window.__COCHES_PIEZAS||g.userData.piezas)return g;","window.__COCHES_PIEZAS||g.userData.piezas||g.userData.cm3)return g;",1)]
    gpu='function aplanaVeh(' in s
    for k,(a,b,n) in enumerate(G):
        if b in s:continue
        if k==2 and gpu or k in(3,5) and not gpu:continue
        assert s.count(a)==n,(f,k,s.count(a));s=s.replace(a,b)
    return s
for f in FILES:
    s=open(f,encoding='utf8').read()
    if AE[0] in s:s=s.replace(AE[0],AE[1])
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=ganchos(s[:a]+JS+s[b:],f);open(f,'w',encoding='utf8').write(s);print('actualizado cochesmejor',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("function mkVehiculo(tipo,col){","function mkVehiculo0(tipo,col){")
    r(ANCLA,JS+ANCLA)
    s=ganchos(s,f)
    open(f,'w',encoding='utf8').write(s);print('ok cochesmejor',f)
