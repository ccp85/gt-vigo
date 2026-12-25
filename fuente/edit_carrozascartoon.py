# Vehículos cartoon del minijuego de Navidad (las siete páginas; va al final de todo, después de edit_carganavidad.py; se puede repetir).
# Lee carrozascartoon.js y cambia los modelos, no el juego: mismas medidas de choque, misma conducción y mismas misiones.
#  - Carrozas: cada una es un animal con ruedas. Sleigh GT = reno, Aurum = león, Mirra = elefante, Esmeralda = camello.
#    Formas gordas, ojos grandes, ruedas de caramelo, conductores de dibujos y mucho detalle atrás, que es lo que se ve al conducir.
#  - Helicóptero: de juguete, con cabina burbuja, aspas y cola de bastón de caramelo, patines de trineo y el saco atado detrás.
#    (el helicóptero de siempre se esconde mientras dura el minijuego y vuelve al salir)
#  - Llegada volando: tira la carroza del personaje, con cuatro renos de dibujos.
#  - Moto de agua: astas, nariz roja y regalos gordos.
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'carrozascartoon.js'),encoding='utf8').read().strip('\n')
A,Z='// ---------- las cuatro carrozas de serie','\n// ---------- luces LED'
HELI='''function heliVestir(spec,ci){const u=heli.userData;heliDesvestir(true);   // edit_carrozascartoon.py
 if(!u.navVis){u.navVis=new Map(heli.children.map(o=>[o,o.visible]));u.navRot=[u.rotor,u.rcola];for(const o of u.navVis.keys())o.visible=false}
 const c=czHeli(spec.t,spec.col[ci%spec.col.length]);c.visible=true;heli.add(c);u.rotor=c.userData.rotor;u.rcola=c.userData.rcola;heli.add(czPiloto(spec.t))}
function heliDesvestir(soloPiloto){const u=heli.userData;for(const n of['navPiloto','navHeli']){const g=heli.getObjectByName(n);if(g)heli.remove(g)}
 if(!soloPiloto&&u.navVis){for(const[o,v]of u.navVis)o.visible=v;[u.rotor,u.rcola]=u.navRot;u.navVis=u.navRot=null}}'''
RENOS='''function introRenos(spec){const g=new THREE.Group();g.name='introTrineo';   // edit_carrozascartoon.py
 // la carroza del personaje, sin él (va suelto en navPiloto para poder saltar), y cuatro renos con sus riendas
 const tr=new THREE.Group(),ren=[];carroza(tr,spec.t,pintura(spec.col[(RACE.sel.col||0)%spec.col.length]),null,null,null,{sinFig:1});tr.scale.setScalar(CZ_VUELO.e);tr.position.x=CZ_VUELO.x;g.add(tr);
 [[.168,.03,0],[.168,-.03,0],[.268,.03,1],[.268,-.03,1]].forEach(([x,z,guia],k)=>{const{R,legs}=czReno(guia,k);R.position.set(x,.03,z);R.scale.setScalar(.92);g.add(R);ren.push({R,legs,ph:x*30+(z>0?1.3:0)})});
 {const K=czTaller(pintura(0xe8202a)),CU=K.mt(0x8a3a1c);for(const z of[.03,-.03]){K.tubo([[.05,.052,z*.75],[.11,.05,z*.9],[.165,.066,z*1.5],[.262,.066,z*1.5]],.0013,CU,{n:24,m:6});for(const x of[.12,.143,.205,.232])K.bola(.0026,K.ORO,x,.053+(x>.15?.012:.003),z*(x>.15?1.5:1.2),1,1,1,10)}
  for(const x of[.166,.266]){K.tubo([[x,.066,-.03],[x,.0635,0],[x,.066,.03]],.0021,K.ORO,{n:10,m:8});K.bola(.0042,K.ORO,x,.0605,0,1,1.05,1,12)}K.tubo([[.07,.045,0],[.12,.05,0],[.268,.0635,0]],.0024,K.st(0xffffff),{n:60,m:8,rayas:[0xffffff,0xe8202a],vuelta:170});K.junta(g)}
'''
VEST='''function introVestir(){heliVestir(REP.spec,RACE.sel.col);const u=heli.userData;u.introVis=heli.children.map(o=>o.visible);for(const o of heli.children)if(o.name!=='navPiloto')o.visible=false;
 const g=introRenos(REP.spec);heli.add(g);scene.add(g.userData.est);INTRO.trineo=g;const pil=heli.getObjectByName('navPiloto');if(pil){const q=CZ_SITIO[REP.spec.t]||CZ_SITIO.sleigh,e=CZ_VUELO.e;pil.scale.setScalar(e);pil.position.set(q[0]*e+CZ_VUELO.x,q[1]*e,0);INTRO.pil0=pil.position.clone()}}'''
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    def corta(a,b,nuevo):   # cambia desde a (incluido) hasta b (sin incluir)
        global s
        assert s.count(a)==1,(f,s.count(a),a[:70]);i=s.index(a);j=s.index(b,i);s=s[:i]+nuevo+s[j:]
    corta(A,Z,JS)
    corta('function heliVestir(spec,ci){','\nfunction repCalleCerca',HELI)
    corta('function introRenos(spec){',' // estela de polvo de estrellas',RENOS)
    corta('function introVestir(){','\nfunction introDesvestir',VEST)
    if 'czMotoAdorno(extra)' not in s:corta(" const CR=[0xd51f1f,0x1fae4a,0xf2c230,0x1f6fd0,0xc23fd0],O=new THREE.MeshStandardMaterial({color:0xffd24a,emissive:0x8a6000","\nfunction motoNavQuita"," g.add(czMotoAdorno(extra));moto.add(g)}")
    # Gaspar: el elefante, en azul cielo, lila o plata
    s=s.replace("masa:.8,col:[0xc9d2de,0xaab8cc,0xe6ebf2]","masa:.8,col:[0x8fb0ee,0xb592ea,0xd3dbe8]")
    assert "masa:.8,col:[0x8fb0ee" in s,f
    open(f,'w',encoding='utf8',newline='').write(s);print('ok carrozascartoon',f)
