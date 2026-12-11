import sys,os
# ================= SEMÁFOROS EN SU SITIO REAL =================
# Las luces de "semaforos" de vigo_mobiliario.json salen ahora de OpenStreetMap (herramientas/semaforos_hornear.py con
# herramientas/semaforos_osm.csv): cada semáforo real de Vigo que cae en una calle del juego, con una luz en el bordillo de la
# derecha por cada sentido que regula. Los coches siguen parando en rojo con la misma lógica de siempre (cruces y fases).
# Este script les pone poste y caja: hasta ahora la luz era un cubito de color flotando. Poste gris oscuro desde el suelo y
# caja negra detrás de la luz, mirando a los coches que llegan. Dos mallas instanciadas más (todas las luces de golpe), que
# solo se recalculan cuando se carga o descarga una zona. Va al final de la cadena, en las siete páginas.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
MARCA='/*semaforosreales*/'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if MARCA in s: print('ya estaba',f); continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    # al cargar: poste y caja de cada luz
    r("im.frustumCulled=false;im.name='semaforos';scene.add(im);SEMA.luces=im}",
      "im.frustumCulled=false;im.name='semaforos';scene.add(im);SEMA.luces=im;"+MARCA+"try{semPostes()}catch(e){console.warn('semaforos postes',e)}}\n"
      "function semPostes(){const n=SEMA.list.length;if(!n)return;\n"
      " const gP=new THREE.CylinderGeometry(.0011,.0014,1,5);gP.translate(0,.5,0);const gC=new THREE.BoxGeometry(.011,.026,.006);\n"
      " const mP=new THREE.InstancedMesh(gP,new THREE.MeshLambertMaterial({color:0x2c2f35}),n),mC=new THREE.InstancedMesh(gC,new THREE.MeshLambertMaterial({color:0x15171a}),n);\n"
      " mP.name='semaforos_postes';mC.name='semaforos_cajas';for(const m of [mP,mC]){m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;scene.add(m)}\n"
      " SEMA.postes=mP;SEMA.cajas=mC;SEMA.visKey='';semPostesPon()}\n"
      "function semPostesPon(vis){const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),Sc=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);\n"
      " SEMA.list.forEach((e,i)=>{const s=e.s,dl=Math.hypot(s[3],s[4])||1,dx=s[3]/dl,dz=s[4]/dl,ok=!vis||vis[i];\n"
      "  // la luz mira a los coches que llegan; la caja y el poste quedan detrás de ella\n"
      "  Q.setFromAxisAngle(Y,Math.atan2(dx,dz));\n"
      "  V.set(s[0]+dx*.006,s[2]-.065,s[1]+dz*.006);Sc.set(1,ok?.065+.006:0,1);if(!ok)Sc.set(0,0,0);M4.compose(V,Q,Sc);SEMA.postes.setMatrixAt(i,M4);\n"
      "  V.set(s[0]+dx*.0035,s[2]-.003,s[1]+dz*.0035);Sc.set(ok?1:0,ok?1:0,ok?1:0);M4.compose(V,Q,Sc);SEMA.cajas.setMatrixAt(i,M4)});\n"
      " SEMA.postes.instanceMatrix.needsUpdate=true;SEMA.cajas.instanceMatrix.needsUpdate=true}")
    # al cargar o descargar zonas: los postes siguen a las luces
    r("im.instanceColor.needsUpdate=true;im.instanceMatrix.needsUpdate=true;im.visible=any}",
      "im.instanceColor.needsUpdate=true;im.instanceMatrix.needsUpdate=true;im.visible=any;\n"
      " if(SEMA.postes){const vis=SEMA.list.map(e=>!e.zona||zon.has(e.zona)),k=vis.map(v=>v?1:0).join('');if(k!==SEMA.visKey){SEMA.visKey=k;semPostesPon(vis)}SEMA.postes.visible=SEMA.cajas.visible=any}}")
    open(f,'w',encoding='utf8').write(s); print('ok',f)
