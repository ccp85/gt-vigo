# Mar con volumen (las siete páginas; va al final de todo, después de edit_aguaviva.py). Repetible.
# - Mete fuente/mar3d.js antes de function subePaso(){ (si ya está, reemplaza el bloque).
# - El sombreado del mar (GLSL y TSL, también fuente/gpu_tsl.js) usa las olas de mar3d.js en vez de los tres trenes más largos.
# - Antes de dibujar, mvPon() sube lo que flota; después, mvQuita() lo deja como estaba. La espuma de la estela va sobre la ola.
import sys,os
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f+'.html') for f in ['index','webgl','indexm','gpu','gp','nav','navm']]
MOD=open(os.path.join(AQUI,'mar3d.js'),encoding='utf-8').read().strip()+'\n'
INI='// ---------- mar con volumen: olas de verdad y barcos que las suben y bajan (mar3d.js)';FIN='// ---------- fin de mar3d.js\n'
G=[("aguaProfU(),USURF,URF,{","aguaProfU(),USURF,URF,{uMv:MAR3.uA,"),
 (" 'vec3 olas(vec2 p,float t,float fw,float calma,float aw){"," mvGLSL()+\n 'vec3 olas(vec2 p,float t,float fw,float calma,float aw){"),
 ("vec2 d=vec2(cos(ang),sin(ang));float k=6.2832/L;","if(i<3){ang+=2.39996;L*=.66;continue;}vec2 d=vec2(cos(ang),sin(ang));float k=6.2832/L;"),
 ("  float dA=.48;{vec2 uA=(p-uCoR.xy)/uCoR.zw;","  float dA=.48,kM=0.;{vec2 uA=(p-uCoR.xy)/uCoR.zw;"),
 ("float rA=texture2D(uPf,uA).r;dA=rA*rA*.5;}}","vec4 tA=texture2D(uPf,uA);dA=tA.r*tA.r*.5;kM=tA.b;}}"),
 ("gr*=mix(.75,1.45,mo);\n","gr*=mix(.75,1.45,mo);\n  {vec3 VM=mvO(p,uT,fw);gr+=VM.yz*uMv*mix(.35,1.,kM)*mix(.35,1.,aw);O.x=mix(O.x,VM.x*1.35,.7);}   // mar3d: las olas con volumen\n"),
 ("  col+=vec3(.0,.018,.016)*smoothstep(.6,.95,O.x)*(1.-uN);\n","  col*=mix(1.,.62+.95*O.x,mo);   // mar3d: valles oscuros, crestas claras\n  col+=vec3(.0,.018,.016)*smoothstep(.6,.95,O.x)*(1.-uN);\n"),
 ("float whc=smoothstep(.9,.99,O.x)*smoothstep(.72,.9,","float whc=smoothstep(.66,.88,O.x+.10*(uMv-1.))*smoothstep(.50,.78,"),
 ("vRfUv.xy/vRfUv.w+N.xz*.06","vRfUv.xy/vRfUv.w+N.xz*mix(.06,.20,mo)")]
T=[("function gpuAgua(glob,surfM){","function gpuAgua(glob,surfM,mar3){"),
 (" for(let i=0;i<(LT?5:8);i++){const dx="," for(let i=0;i<(LT?5:8);i++){if(i<3){ang+=2.39996;L*=.66;continue}const dx="),
 (" const Ox=select(sa.greaterThan(0),"," let Ox=select(sa.greaterThan(0),"),
 ("gr=gr.mul(mix(float(.75),float(1.45),mo));\n","gr=gr.mul(mix(float(.75),float(1.45),mo));\n {const VM=mvTSL(p,uT,fw);gr=gr.add(VM.yz.mul(GT.U(MAR3.uA)).mul(mix(float(.35),float(1),select(dentro,tA.b,float(0)))).mul(mix(float(.35),float(1),aw)));Ox=mix(Ox,VM.x.mul(1.35),.7)}   // mar3d: las olas con volumen\n"),
 (" col=col.add(vec3(0,.018,.016).mul(smoothstep(.6,.95,Ox)).mul(uN.oneMinus()));\n"," col=col.mul(mix(float(1),Ox.mul(.95).add(.62),mo));   // mar3d: valles oscuros, crestas claras\n col=col.add(vec3(0,.018,.016).mul(smoothstep(.6,.95,Ox)).mul(uN.oneMinus()));\n"),
 ("const whc=smoothstep(.9,.99,Ox).mul(smoothstep(.72,.9,","const whc=smoothstep(.66,.88,Ox.add(GT.U(MAR3.uA).sub(1).mul(.10))).mul(smoothstep(.50,.78,"),
 (".add(N.xz.mul(.06))",".add(N.xz.mul(mix(float(.06),float(.20),mo)))"),
 ("rcp=uRfM.mul(TSL.vec4(positionWorld,1))","rcp=uRfM.mul(TSL.vec4(positionWorld.x,mar3?float(MAR3.BY):positionWorld.y,positionWorld.z,1))"),
 (" if(surfM){m.alphaTest=.5;",""" if(mar3){m.alphaTest=.5;m.opacityNode=select(dentro.and(tA.b.greaterThan(.012)),float(1),float(0));   // mar3d: la malla que sigue al jugador
  const{positionLocal,modelWorldMatrix,vec4}=TSL,wp=modelWorldMatrix.mul(vec4(positionLocal,1)).xz,uv=wp.sub(uCoR.xy).div(uCoR.zw),tV=texture(aguaProfTex(),uv);UPF.nodos.push(tV);
  m.positionNode=positionLocal.add(vec3(0,mvTSLv(wp,uT,length(positionLocal.xz)).mul(select(uv.x.greaterThan(0).and(uv.y.greaterThan(0)).and(uv.x.lessThan(1)).and(uv.y.lessThan(1)),tV.b,float(0))).mul(GT.U(MAR3.uA)),0))}
 if(surfM){m.alphaTest=.5;""")]
H=[("URF.uRfOn.value=0;ctl.update();R.render(scene,cam)}else{","URF.uRfOn.value=0;ctl.update();R.render(scene,cam)}else{try{mvPon(dt)}catch(e){MAR3.off=true;mvQuita();if(MAR3.m)MAR3.m.visible=false;MAR3.err=String(e);console.warn('mar3d',e)}"),
 ("else if(POST.on)postRender();else R.render(scene,pcam)}","else if(POST.on)postRender();else R.render(scene,pcam);mvQuita()}"),
 ("_V.set(d.x,-.026+k*.001,d.y)","_V.set(d.x,-.026+k*.001+mvH(d.x,d.y),d.y)")]
def cambia(s,L,q):
 for a,b in L:
  if b in s:continue
  if s.count(a)!=1:raise SystemExit(f'{q}: {s.count(a)} veces: {a[:90]}')
  s=s.replace(a,b)
 return s
def lee(f):return open(f,encoding='utf-8').read()
f=os.path.join(AQUI,'gpu_tsl.js');o=lee(f);s=cambia(o,T,'gpu_tsl.js')
if s!=o:open(f,'w',encoding='utf-8').write(s)
for f in PAGS:
 if not os.path.exists(f):continue
 q=os.path.basename(f);o=s=lee(f)
 if INI in s:i=s.find(INI);j=s.index(FIN,i);s=s[:i]+MOD+s[j+len(FIN):]
 else:k=s.index('function subePaso(){');s=s[:k]+MOD+s[k:]
 s=cambia(s,G,q+' GLSL')
 if 'function gpuAgua(' in s:s=cambia(s,T,q+' TSL')
 s=cambia(s,H,q)
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(q,'ok')
