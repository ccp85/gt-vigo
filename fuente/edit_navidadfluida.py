# Minijuego de Navidad fluido (dic 2026; navidadfluida.js). Va al final de todo, en las siete páginas; se puede repetir.
# 1) nav.html no tenía los arreglos de rendimiento del ordenador que ya llevaban index y webgl: aquí se le pasan
#    (edit_arranque.py, edit_arranque3.py, edit_rendimiento.py y edit_lotespc.py).
# 2) Encendido de luces y casa: ya no añaden ni quitan luces a la escena (cada vez se rehacían todos los sombreadores).
# 3) Sombreadores y red del GPS, preparados en la pantalla de carga.
# 4) Rutas: mnvLarga busca hacia el destino (misma ruta, menos calles miradas), la línea azul guarda sus alturas y elegir la
#    entrega tiene un tope de tiempo.
# 5) Arcos: solo se dibujan los que entran en la cámara; los encendidos titilan a 1/4 de las imágenes y solo los cercanos; al
#    crearlos no se lanzan rayos para el suelo (se mide al tocarles).
# 6) Sombras del anochecer: se rehacen 4 veces menos durante la llegada.
# 7) Sin reflejo del mar en todo el minijuego (era volver a dibujar la ciudad); fuera de él, como siempre.
import sys,os,subprocess
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
if 'nav.html' in FILES:
    for e in ['edit_arranque.py','edit_arranque3.py','edit_rendimiento.py','edit_lotespc.py']:
        subprocess.run([sys.executable,os.path.join(D,e),'nav.html'],check=True)
JS=open(os.path.join(D,'navidadfluida.js'),encoding='utf8').read().strip('\n')
A,Z='// ---------- Navidad fluida ·','// ---------- fin de navidadfluida.js'
MNV0,MNV1='function mnvLarga(','function mnvLuces('
MIS=open(os.path.join(D,'misionesnav.js'),encoding='utf8').read()
R=[
 # luces fijas
 ("function navMundo(objs){NAV.on=true;","function navMundo(objs){nvfLuces(true);NAV.on=true;"),
 ("function salirReparto(menu=true){sonMotor(0,false);sonRotor(false);REP.rad=0;REP.muro=null;if(!REP.on)return;REP.on=false;",
  "function salirReparto(menu=true){sonMotor(0,false);sonRotor(false);REP.rad=0;REP.muro=null;if(!REP.on)return;REP.on=false;nvfLuces(false);"),
 ("if(!LUZ.pl){LUZ.pl=[];for(let k=0;k<4;k++){const l=new THREE.PointLight(0xffd690,0,1.6,1.4);l.position.set(0,-50,0);scene.add(l);LUZ.pl.push(l)}}for(const l of LUZ.pl)l.visible=true}",
  "LUZ.pl=NVF.L||[];for(const l of LUZ.pl)nvfLuz(l,0xffd690,1.6,1.4)}"),
 ("if(LUZ.pl)for(const l of LUZ.pl){l.intensity=0;l.position.y=-50;l.visible=false}","if(LUZ.pl)for(const l of LUZ.pl){l.intensity=0;l.position.y=-50}"),
 ("const l3=LUZ.pl&&LUZ.pl[3];","const l3=LUZ.pl&&LUZ.pl[1];"),
 ("if(CINE.on&&i===3)return;","if(CINE.on&&i===1)return;"),
 ("if(!CASM.luces){CASM.luces=[","if(NVF.L){CASM.luces=NVF.L;nvfLuz(NVF.L[0],0xff9a40,.55,2);nvfLuz(NVF.L[1],0xffd8a0,.45,2)}else if(!CASM.luces){CASM.luces=["),
 ("function repMision(dt){const m=REP.mis||{v:'coche'};","function repMision(dt){nvfTick();const m=REP.mis||{v:'coche'};"),
 # pantalla de carga
 ("window.__CAMV,tv=performance.now();try{nadPrepara(pcam.position)}","window.__CAMV;await nvfPrepara();const tv=performance.now();try{nadPrepara(pcam.position)}"),
 # rutas
 ("const za=groundY(ax,ay)+.022,zb=groundY(bx,by)+.022;","const za=nvfAlt(P_,i)+.022,zb=nvfAlt(P_,i+1)+.022;"),
 ("let d=null,bs=1e9;for(let q=0;q<16;q++){const c=repElegir(),","let d=null,bs=1e9;const tE=performance.now();for(let q=0;q<16;q++){if(d&&bs<20&&performance.now()-tE>6)break;const c=repElegir(),"),
 # arcos
 ("bm.instanceColor.needsUpdate=true;bm.frustumCulled=false;G.add(bm);","bm.instanceColor.needsUpdate=true;bm.computeBoundingSphere();G.add(bm);"),
 ("else{a.t+=dt;const prog=a.t*2.2;","else{a.t+=dt;a.nf=(a.nf===undefined?Math.floor(Math.abs(a.x)*97):a.nf)+1;if(a.t>2.5&&(a.nf&3||Math.abs(a.x-P.x)+Math.abs(a.y-P.y)>7))continue;const prog=a.t*2.2;"),
 ("function lsuLamina(x,y,ux,uy,a,b,nu,nv,mat){","function lsuLamina(x,y,ux,uy,a,b,nu,nv,mat,luego){"),
 ("m.castShadow=m.receiveShadow=false;lsuAltura(m);return m}","m.castShadow=m.receiveShadow=false;if(!luego)lsuAltura(m);return m}"),
 ("a.suelo=lsuLamina(a.x,a.y,-a.ty,a.tx,A,B,window.LITE?6:10,window.LITE?3:4,mat)","a.suelo=lsuLamina(a.x,a.y,-a.ty,a.tx,A,B,window.LITE?6:10,window.LITE?3:4,mat,true);a.suelo.visible=false"),
 # sombras del anochecer (llegada en trineo): cada 8 imágenes en vez de cada 2 (son 4.000 dibujos); de noche ya no se rehacían
 ("if(SOMB_F===0&&CIELO.nf<.7)R.shadowMap.needsUpdate=true;","if(SOMB_F===0&&CIELO.nf<.7&&(!REP.on||(REP.nvS=(REP.nvS||0)+1)%4===0))R.shadowMap.needsUpdate=true;"),
]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    # la ruta larga, siempre la de misionesnav.js
    i=s.index(MNV0);j=s.index(MNV1,i);s=s[:i]+MIS[MIS.index(MNV0):MIS.index(MNV1)]+s[j:]
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:];q='actualizado'
    else:
        for a,b in R:
            assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
        a='// ================= Misiones de Navidad: rutas y arreglos';assert s.count(a)==1,(f,'ancla');s=s.replace(a,JS+'\n'+a);q='ok'
    # sin reflejo del mar mientras se juega el reparto (REP.on)
    s=s.replace("if(ok&&nvfTapaMar())ok=false;","")
    if "if(REP.on||window.LITE||ARF.mal||" not in s:
        b="if(window.LITE||ARF.mal||!driving||";assert s.count(b)==1,(f,s.count(b),b);s=s.replace(b,"if(REP.on||window.LITE||ARF.mal||!driving||")
    open(f,'w',encoding='utf8',newline='').write(s);print(q,'navidad fluida',f)
