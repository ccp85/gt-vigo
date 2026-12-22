# Fondo del mar realista (las siete páginas; va al final de todo, después de edit_buceocalma.py; se puede repetir).
# Mete fondoreal.js antes de «el mundo bajo el agua» (fondomar.js) y engancha en él: materiales, bolos y arrecifes, algas, gorgonias,
# esponjas, peces, medusas, pecios, cúpula de agua, relieve y color de la niebla al bucear. Texturas: herramientas/fondoreal_hornear.py
# Solo ordenador (en el móvil, LITE, sigue el fondo de antes); ?fondoreal=0 compara.
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f) for f in ('index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html')]
MOD=open(os.path.join(AQUI,'fondoreal.js'),encoding='utf-8').read().strip('\n')+'\n'
INI='// ---------- fondo del mar realista (fondoreal.js)';FIN='// ---------- fin de fondoreal.js\n';ANC='// ---------- el mundo bajo el agua: fondo atlántico'
H=[
 ("function nadoEntra(x,y){const B=BUC;","function nadoEntra(x,y){const B=BUC;if(FR.on)for(const n of FR.TX)FR.tex(n);"),
 ("function fmMat(B,kind,op){const m=","function fmMat(B,kind,op){if(FR.on&&kind!=='pulpo')return frMat(B,kind,op);const m="),
 # relieve con más fuerza y afloramientos de roca
 ("  return Math.min(WY-.012,WY-pr+dun*(.4+.6*k)+rr)};","  if(FR.on)return Math.min(WY-.014,WY-pr+(dun*(.5+.9*k)+rr*.9)*FR.llano(x,y));\n  return Math.min(WY-.012,WY-pr+dun*(.4+.6*k)+rr)};"),
 (" // ---- cuadrados del fondo (TS × TS), cargados alrededor del nadador"," if(FR.on){FR.sol();frGeos(B,K)}\n // ---- cuadrados del fondo (TS × TS), cargados alrededor del nadador"),
 ("inst=(ge,m,n)=>{const im=new THREE.InstancedMesh(ge,m,n)","inst=(ge,m,n)=>{const im=new THREE.InstancedMesh(FR.on?frClon(ge,m,n):ge,m,n)"),
 ("g.add(bg)}}}\n  return T}","g.add(bg)}}}\n  if(FX)frCierra(T);\n  return T}"),
 ("{const N=LT?14:22,pg=","{const N=LT?14:FR.on?30:22,pg="),
 ("pg.deleteAttribute('uv');const m=new THREE.Mesh(own(pg),K.arena)","pg.deleteAttribute('uv');if(FR.on){const aR=new Float32Array(pa.count);for(let q=0;q<pa.count;q++)aR[q]=roc(pa.getX(q),pa.getZ(q));pg.setAttribute('aR',new THREE.BufferAttribute(aR,1))}const m=new THREE.Mesh(own(pg),K.arena)"),
 ("const ROC=[];{const L=[];for(let k=0;k<(LT?6:10);k++)","const ROC=[],FX=FR.on?{g,ROC,r,sitio,prof,roc,WY,enAgua,inst,du,TS,x0,y0}:null;if(FX){frRocas(B,K,FX);frFlora(B,K,FX);T.roc=ROC.filter(o=>o.g&&o.r>.03)}else{const L=[];for(let k=0;k<(LT?6:10);k++)"),
 ("{const n0=LT?10:26,im=inst(K.canto","if(!FX){const n0=LT?10:26,im=inst(K.canto"),
 ("{const base=ROC.filter(o=>WY-o.z>.06&&WY-o.z<.3)","if(!FX){const base=ROC.filter(o=>WY-o.z>.06&&WY-o.z<.3)"),
 ("{const n0=LT?70:180,im=inst(K.zost","{const n0=LT?70:FX?460:180,im=inst(K.zost"),
 (" {const b1=new THREE.SphereGeometry(1,14,8);b1.scale(1,.26,.17)"," if(FR.on)frFauna(B,G);else{const b1=new THREE.SphereGeometry(1,14,8);b1.scale(1,.26,.17)"),
 ("const sp=new THREE.Mesh(new THREE.CircleGeometry(RZ*1.4,64),sm)","const sp=new THREE.Mesh(new THREE.CircleGeometry(RZ*1.4,64),FR.on?frSuperficie(B):sm)"),
 ("B.rayos=[];for(let k=0;k<(LT?8:16);k++)","B.rayos=[];for(let k=0;k<(LT?8:FR.on?0:16);k++)"),
 ("{const fm=new THREE.MeshBasicMaterial({color:0x0b3f44,","{const fm=FR.on?frCupula(B):new THREE.MeshBasicMaterial({color:0x0b3f44,"),
 (" if(B.stream)B.stream(B,1);"," if(B.stream)B.stream(B,1);if(FR.on)try{frTick(dt)}catch(e){if(!FR.err){FR.err=String(e);console.warn('fondoreal',e)}}"),
 ("FOG.near=.03;FOG.far=1.15-.4*pr}else{FOG.near=5;FOG.far=20}","FOG.near=.03;FOG.far=1.15-.4*pr;if(FR.on){FR.agua(FOG.color,.02,B.WY-pcam.position.y);FOG.near=.05;FOG.far=1.3}}else{FOG.near=5;FOG.far=20}"),
]
for f in PAGS:
 if not os.path.exists(f):continue
 q=os.path.basename(f);o=s=open(f,encoding='utf-8').read()
 if INI in s:i=s.find(INI);j=s.index(FIN,i);s=s[:i]+MOD+s[j+len(FIN):]
 else:
  if s.count(ANC)!=1:raise SystemExit(f'{q}: sin ancla')
  k=s.index(ANC);s=s[:k]+MOD+s[k:]
 for a,b in H:
  if b in s:continue
  if s.count(a)!=1:raise SystemExit(f'{q}: {s.count(a)} veces: {a[:90]}')
  s=s.replace(a,b)
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(q,'ok')
