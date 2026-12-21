# Moto de agua realista y espuma (las siete páginas; va al final de todo, después de edit_mar3d.py). Repetible.
# - Mete fuente/motoagua.js justo antes de la mkMoto de siempre, que pasa a llamarse mkMoto_v1 (?motoagua=0).
# - espTick() se llama al dibujar, después de mvPon(). La espuma vieja (ESP) se esconde.
# - Minijuego de motos de agua (página y fuente/motosria.js): colores de los rivales, espuma, salpicaduras y sin el cono de popa.
import sys,os
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f+'.html') for f in ['index','webgl','indexm','gpu','gp','nav','navm']]
MOD=open(os.path.join(AQUI,'motoagua.js'),encoding='utf-8').read().strip()+'\n'
INI='// ---------- moto de agua realista y espuma (motoagua.js)';FIN='// ---------- fin de motoagua.js\n'
H=[("try{aguaReflejo()}catch(e){ARF.mal=true;URF.uRfOn.value=0;console.warn('reflejo agua',e)}","espVer(false);try{aguaReflejo()}catch(e){ARF.mal=true;URF.uRfOn.value=0;console.warn('reflejo agua',e)}espVer(true);"),
 ("catch(e){MAR3.off=true;mvQuita();if(MAR3.m)MAR3.m.visible=false;MAR3.err=String(e);console.warn('mar3d',e)}","catch(e){MAR3.off=true;mvQuita();if(MAR3.m)MAR3.m.visible=false;MAR3.err=String(e);console.warn('mar3d',e)}try{espTick(dt)}catch(e){ESPA.off=true;ESPA.err=String(e);console.warn('espuma',e)}"),
 ("const g=new THREE.Group();g.name='motoNav';","const g=new THREE.Group();g.name='motoNav';if(!ESPA.off)g.position.y=-.005;")]
MR=[("const g=mkMoto(true);g.traverse(","const g=mkMoto(true,col);g.traverse("),("const m=mkMoto(false);m.position.set(xp","const m=mkMoto(false,i?MR_RIV[i].c:null);m.position.set(xp"),
 ("function mrEstela(x,z,a,sz){","function mrEstela(x,z,a,sz){if(!ESPA.off)return;"),
 ("function mrSalpica(o,k=1){if(!MR.G)return;","function mrSalpica(o,k=1){if(!MR.G)return;if(espGolpe(o.wx||0,o.wz||0,k,Math.cos(o.phi||0)*(o.v||0),Math.sin(o.phi||0)*(o.v||0)))return;"),
 ("fl.visible=sobre&&o.v>.15&&!o.caida;","fl.visible=ESPA.off&&sobre&&o.v>.15&&!o.caida;")]
def cambia(s,L,q,obl=True):
 for a,b in L:
  if b in s:continue
  if s.count(a)!=1:
   if obl:raise SystemExit(f'{q}: {s.count(a)} veces: {a[:90]}')
   continue
  s=s.replace(a,b)
 return s
def lee(f):return open(f,encoding='utf-8').read()
f=os.path.join(AQUI,'motosria.js');o=lee(f);s=cambia(o,MR,'motosria.js')
if s!=o:open(f,'w',encoding='utf-8').write(s)
for f in PAGS:
 if not os.path.exists(f):continue
 q=os.path.basename(f);o=s=lee(f)
 if INI in s:i=s.find(INI);j=s.index(FIN,i);s=s[:i]+MOD+s[j+len(FIN):]
 else:
  a='function mkMoto(conPiloto){'
  if s.count(a)!=1:raise SystemExit(q+': mkMoto')
  k=s.index(a);s=s[:k]+MOD+'function mkMoto_v1(conPiloto){'+s[k+len(a):]
 s=cambia(s,H,q)
 if 'function mrMoto(' in s:s=cambia(s,MR,q)
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(q,'ok')
