import sys,os
# ================= EL HAZ DE LOS FAROS YA NO SE HUNDE EN EL SUELO =================
# El haz de luz que los faros dibujan en la calzada era un plano recto delante del coche, a la altura de las ruedas.
# Los coches no se inclinan con la pendiente, así que cuesta arriba, al llegar a un cambio de rasante o a un bordillo,
# el plano quedaba por debajo del asfalto y el haz desaparecía «hundido» en el suelo (a ratos, según la calle).
# Ahora cada haz cercano lleva su propia malla de 7 filas y, antes de dibujarse, cada fila se apoya en el suelo que tiene
# debajo (la misma consulta de suelo que usa el coche, que no se sube a los puentes de encima). El del jugador se ajusta
# en cada imagen; los del tráfico, los que están cerca, con un tope de consultas por imagen (menos en el móvil), y los
# lejanos vuelven a la malla compartida. Solo trabaja de noche o con niebla, cuando los faros están encendidos.
# Va al final de la cadena, en las siete páginas.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
MARCA='// ---------- haz de los faros pegado al suelo (edit_farosuelo.py)'
JS=MARCA+r''' ----------
const HAZS={N:7,f:0,usados:0,st:new WeakMap()};
function hazGeoSuelo(){const g=new THREE.PlaneGeometry(.26,.15,HAZS.N-1,1);g.rotateX(-Math.PI/2);g.translate(.13,0,0);return g}
function hazSuelo(r,sc){const S=HAZS;if(sc!==scene||!HAZC_MAT.visible||HAZC_MAT.opacity<.01||!this.visible)return;
 let st=S.st.get(this);if(!st){st={f:-1,g:null};S.st.set(this,st)}if(st.f===S.f)return;st.f=S.f;
 const e=this.matrixWorld.elements,jug=this.parent===car;let fx,fz;
 try{fx=driving?P.x:ctl.target.x;fz=driving?P.y:ctl.target.z}catch(_){fx=e[12];fz=e[14]}
 const R=window.LITE?2.5:4,d2=(e[12]-fx)**2+(e[14]-fz)**2;
 if(!jug&&d2>R*R){if(st.g&&d2>R*R*1.7){if(this.geometry===st.g)this.geometry=HAZ_GEO_C;st.g.dispose();st.g=null}return}
 const N=S.N;if(!jug){if(S.usados+N>(window.LITE?35:84))return;S.usados+=N}
 if(!st.g||this.geometry!==st.g){if(st.g&&this.geometry!==st.g)st.g.dispose();st.g=hazGeoSuelo();this.geometry=st.g}
 const pos=st.g.attributes.position,ky=e[5]>1e-6?e[5]:1;
 for(let k=0;k<N;k++){const x=pos.getX(k),wx=e[0]*x+e[12],wy=e[1]*x+e[13],wz=e[2]*x+e[14];let h;
  try{h=sueloVeh(wx,wz,wy)}catch(_){h=wy}
  let dy=h+.0015-wy;if(!(dy>-.06&&dy<.09))dy=Math.min(.09,Math.max(-.06,dy||0));
  const ly=dy/ky;pos.setY(k,ly);pos.setY(k+N,ly)}
 pos.needsUpdate=true}
'''
for f in FILES:
    s=open(f,encoding='utf8').read()
    if MARCA in s: print('ya estaba',f); continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    # cada haz se ajusta al suelo antes de dibujarse
    r("m.renderOrder=4;m.frustumCulled=false;return m}\nconst FAROMATS=new Set();",
      "m.renderOrder=4;m.frustumCulled=false;m.onBeforeRender=hazSuelo;return m}\nconst FAROMATS=new Set();")
    # una vez por imagen: nuevo turno y tope de consultas
    r("function farosTick(){","function farosTick(){HAZS.f++;HAZS.usados=0;")
    # el coche del jugador copia el haz del vehículo que coge (clone no copia onBeforeRender)
    r('if(c.name==="haz"){m.material=HAZC_MAT}','if(c.name==="haz"){m.material=HAZC_MAT;m.onBeforeRender=hazSuelo}')
    r("const FAROMATS=new Set();\n","const FAROMATS=new Set();\n"+JS)
    open(f,'w',encoding='utf8').write(s); print('ok farosuelo',f)
