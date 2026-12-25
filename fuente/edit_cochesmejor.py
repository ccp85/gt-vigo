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
       ("function vestirCoche(src,tipo){","function vestirCoche(src,tipo){cm3Quieto(src);",1),
       ("g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.scale.multiplyScalar(VSC)","g.traverse(o=>{if(o.isMesh)o.castShadow=!o.userData.sinSombra});g.scale.multiplyScalar(VSC)",1),
       ("g.traverse(o=>{if(o.isMesh)o.castShadow=true});aplanaVeh(g);","g.traverse(o=>{if(o.isMesh)o.castShadow=!o.userData.sinSombra});aplanaVeh(g);",1),
       ("const g=mkVehiculo(t,col);g.traverse(o=>{if(o.isMesh)o.castShadow=true});","const g=mkVehiculo(t,col);g.traverse(o=>{if(o.isMesh)o.castShadow=!o.userData.sinSombra});",1),
       ("window.__COCHES_PIEZAS||g.userData.piezas)return g;","window.__COCHES_PIEZAS||g.userData.piezas||g.userData.cm3)return g;",1)]
    # el coche que conduces, los rivales y, en los coches oficiales, las ruedas sueltas para que giren y viren
    H=[("*Math.min(1,dt*6);car.rotation.x=car.userData.lean}","*Math.min(1,dt*6);car.rotation.x=car.userData.lean;cmYoTick(dt)}"),
       ("car.rotation.y=P.a+RACE.yawD;","car.rotation.y=P.a+RACE.yawD;cmYoTick(dt); "),
       ("r.g.rotation.y=r.a;r.g.visible=lejos<9;","r.g.rotation.y=r.a;r.g.visible=lejos<9;if(r.g.visible)cm3Rival(r,dt,frameN+ri); ")]
    # el Tesla va dentro de una caja: sin silueta naranja, que asomaba por debajo del suelo en las cuestas
    H+=[("m.name!=='haz'&&m.geometry.type!=='CylinderGeometry'){const c=new THREE.Mesh(m.geometry,ghost)","m.name!=='haz'&&m.name!=='teslaCaja'&&m.geometry.type!=='CylinderGeometry'){const c=new THREE.Mesh(m.geometry,ghost)")]
    # autobuses con ruedas, carrozas con las ruedas sueltas, Cinquecento con las ruedas fuera de la malla y Tesla con el mismo muelle
    H+=[("g.add(manchaSombra(.06,.22))}else{","g.add(manchaSombra(.06,.22));try{cm3Bus(g)}catch(e){console.warn('cm3Bus',e)}}else{"),
        ("const B=new Map(),put=(geo,m)=>{if(!B.has(m))","let ZR=null;const B=new Map(),put=(geo,m)=>{if(ZR){ZR.push([geo,m]);return geo}if(!B.has(m))"),
        ("const rueda=(x,z,r,a,LL,RAD,nr=0,cubo=ORO)=>{const s=Math.sign(z);","const rueda=(x,z,r,a,LL,RAD,nr=0,cubo=ORO)=>{const s=Math.sign(z);ZR=[];"),
        ("cil(r*.24,r*.24,a+.0018,cubo,x,r,z,PI/2,0,0,10)};","cil(r*.24,r*.24,a+.0018,cubo,x,r,z,PI/2,0,0,10);const L_=ZR;ZR=null;cm3RuedaZ(g,L_,x,r,z)};"),
        ("aro(.0062,.0007,AZ,x,.0102,s*.0283,0,0,0,2*PI,18)}","{ZR=[];aro(.0062,.0007,AZ,x,.0102,s*.0283,0,0,0,2*PI,18);const L_=ZR;ZR=null;cm3RuedaZ(g,L_,x,.0102,s*.0245)}}"),
        ("R.cuerpo.rotation.set(R.pitch,0,R.roll);","{const yo=e.isPlayerInside&&window.__YOSUSP&&window.__YOSUSP.s;if(yo&&yo.tesla)R.cuerpo.rotation.set(-yo.p,0,yo.r);else R.cuerpo.rotation.set(R.pitch,0,R.roll)}")]
    # Vitrasa: las ruedas, sueltas (los mismos cambios están en vitrasa.js)
    if 'function vtBus(' in s:H+=[('for(const x of[.0605,-.067])for(const s of[1,-1]){const c=(r,w,z,k,n)=>', "if(typeof cm3Bus!=='function')for(const x of[.0605,-.067])for(const s of[1,-1]){const c=(r,w,z,k,n)=>"),
        ("g.userData.vt={f,t};g.userData.tipo='bus';return g}", "g.userData.vt={f,t};g.userData.tipo='bus';if(typeof cm3Bus==='function')cm3Bus(g,[.0605,-.067],.0288,false);return g}")]
    if "mod.name='modelo'" in s:H+=[
        ("const mod=new THREE.Mesh(src.geometry,m);","const R5=cm3Suelta500(src.geometry,m),mod=new THREE.Mesh(R5.cuerpo,m);"),
        ("CAR0.add(mod);","CAR0.add(mod,...R5.ruedas);")]
    if 'const plano=(g,f,dy,sombra,haz)=>' in s:H+=[
       ("const plano=(g,f,dy,sombra,haz)=>{g.updateMatrixWorld(true);","const plano=(g,f,dy,sombra,haz)=>{g.updateMatrixWorld(true);const RU=(g.userData.amg?Object.values(g.userData.amg.userData.ruedas).map(w=>w.spinPivot):g.userData.wheels||[]).filter(w=>w&&w.isObject3D),deR=o=>{for(;o;o=o.parent){const i=RU.indexOf(o);if(i>=0)return i}return -1};"),
       ("if(!L.has(o.material))L.set(o.material,{gs:[],n:o.name});const e=L.get(o.material);","const ir=haz?deR(o):-1,kr=ir<0?o.material:o.material.uuid+ir;if(!L.has(kr))L.set(kr,{gs:[],n:o.name,mat:o.material,ir});const e=L.get(kr);"),
       ("for(const [mat,e] of L){let n=0;","for(const e of L.values()){const mat=e.mat;let n=0;"),
       ("const m=new THREE.Mesh(geo,mat);m.name=e.n;m.castShadow=!mat.transparent;","const m=new THREE.Mesh(geo,mat);m.name=e.n;if(e.ir>=0){const c=RU[e.ir].getWorldPosition(new THREE.Vector3()).applyMatrix4(S);geo.translate(-c.x,-c.y,-c.z);geo.computeBoundingSphere();geo.type='CylinderGeometry';m.position.copy(c);m.name='rueda'}m.castShadow=!mat.transparent;")]
    CZ='edit_carrozascartoon.py' in s   # las carrozas cartoon ya traen sus ruedas sueltas
    for a,b in H:
        if b in s:continue
        if CZ and s.count(a)==0 and ('ZR=' in b or 'cm3RuedaZ' in b):continue
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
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
