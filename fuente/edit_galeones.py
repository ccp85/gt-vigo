# Buceo: tres vistas (buceovistas.js, las siete páginas) y misión «🤿 Galeones hundidos» del GPS (galeones.js, las cuatro del mundo
# abierto: index, webgl, indexm y gpu; en el móvil no sale porque allí no están los pecios). Va después de edit_fondoreal.py y de
# edit_motosria.py; se puede repetir.
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f) for f in ('index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html')]
def lee(n):return open(os.path.join(AQUI,n),encoding='utf-8').read().strip('\n')+'\n'
V,G=lee('buceovistas.js'),lee('galeones.js')
HV=[("function camCambia(){CAMC=","function camCambia(){if(MODO==='nado'){nviCambia();return}CAMC="),
 ("dist=bajo?.24:.32,hg=bajo?.05:.12;const want=","NC=nviDat(bajo),dist=NC.d,hg=NC.h;const want="),
 ("else pcam.position.lerp(want,Math.min(1,dt*4));{const wy=B.WY;","else pcam.position.lerp(want,Math.min(1,dt*NC.k));const ojos=nviOjos(dt,bajo,N_,tnow);{const wy=B.WY;"),
 ("look.set(P.x+dx*.12,P.z-(bajo?.01:.03),P.y+dz*.12);pcam.lookAt(look);pcam.fov=62;","if(ojos)nviMira(tnow);else{look.set(P.x+dx*.12,P.z-(bajo?.01:.03),P.y+dz*.12);pcam.lookAt(look)}pcam.fov=ojos?74:62;"),
 ("function buceoLimpia(sube){const B=BUC;","function buceoLimpia(sube){const B=BUC;pcam.near=.01;NVI.o=null;"),
 ("'m de profundidad · Z bucea · Q sube'","'m de profundidad · Z bucea · Q sube · C vista'")]
HG=[("try{motosTick(dt)}catch(e)","try{galTick(dt)}catch(e){if(!window.__galErr){window.__galErr=1;console.error(e)}}try{motosTick(dt)}catch(e)"),
 ("if(!on&&window.motosSalir)window.motosSalir();","if(!on&&window.motosSalir)window.motosSalir();if(!on&&window.galeonSalir)window.galeonSalir();"),
 ("'gpsMenu','sgFicha',","'gpsMenu','galFicha','sgFicha',")]
def mete(s,mod,ini,fin,ancla,q):
 if ini in s:i=s.find(ini);j=s.index(fin,i);return s[:i]+mod+s[j+len(fin):]
 if s.count(ancla)!=1:raise SystemExit(f'{q}: ancla {s.count(ancla)} veces: {ancla}')
 k=s.index(ancla);return s[:k]+mod+s[k:]
def cambia(s,H,q):
 for a,b in H:
  if b in s:continue
  if s.count(a)!=1:raise SystemExit(f'{q}: {s.count(a)} veces: {a[:90]}')
  s=s.replace(a,b)
 return s
for f in PAGS:
 if not os.path.exists(f):continue
 q=os.path.basename(f);o=s=open(f,encoding='utf-8').read()
 s=mete(s,V,'// ---------- vistas al nadar y bucear (buceovistas.js)','// ---------- fin de buceovistas.js\n','// ---------- nado libre: meterse al mar',q);s=cambia(s,HV,q)
 if 'const MISIONES=' in s and 'function motosTick(' in s:
  # al final de todo, justo antes del bucle: usa cosas de fondoreal.js (FR) y del GPS
  s=mete(s,G,'// ================= Misión: Galeones hundidos (buceo)','// ---------- fin de galeones.js\n','R.setAnimationLoop(()=>{if(FPSLIM.on)',q);s=cambia(s,HG,q)
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(q,'ok')
