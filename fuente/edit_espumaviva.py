#!/usr/bin/env python3
"""Espuma que dura en mar abierto (las siete páginas, en GLSL y en TSL; en LITE queda la de antes). Va al final de todo, después de
edit_mar3d.py y edit_aguaclara.py; también cambia fuente/gpu_tsl.js. Repetible.
Las olas grandes son una fórmula del tiempo (MAR3_O), así que se puede preguntar dónde rompía el mar hace 1, 2… 5 segundos sin guardar
nada: cada píxel mira las últimas ESP_N roturas, las arrastra con el viento y las va deshaciendo en encaje hasta que desaparecen.
Solo rompen las crestas altas; con lluvia (más MAR3.uA) rompen más. ?espumaviva=0 la quita en las páginas WebGPU, para comparar.
uso: python3 fuente/edit_espumaviva.py"""
import os,re,sys
D=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(D)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f+'.html') for f in ['index','webgl','indexm','gpu','gp','nav','navm']]
A,Z='/*esv*/','/*fin esv*/'
# ---- TSL
TA=".mul(prof).mul(enc.mul(.9).add(.35)).mul(mo.mul(.65).add(.35));\n"
TN=TA+" "+A+r"""let eV=float(0);if(!LT&&!/[?&]espumaviva=0/.test(location.search)){const O4=MAR3_O.slice(0,4),S4=O4.reduce((s,o)=>s+o.A,0),um=GT.U(MAR3.uA).sub(1.1).mul(-.15).add(.53).toVar(),DT=.9,N_=6,t0=TSL.floor(uT.div(DT)).mul(DT).toVar(),vx=.94,vz=.34;
  // ¿rompía aquí el mar en el instante T? (crestas altas, a rodales)
  const rompe=(q,T)=>{let h=float(0);for(const o of O4)h=h.add(sin(dot(q,vec2(o.gx,o.gz)).add(T.mul(.05)).add(o.f*2)).mul(.38).add(.62).mul(o.A/S4).mul(exp(sin(dot(q,vec2(o.x*o.k,o.z*o.k)).sub(T.mul(o.w)).add(o.f)).sub(1))));
   return smoothstep(um.sub(.05),um.add(.13),h).mul(smoothstep(.34,.66,GT.vn(q.mul(1.9).add(vec2(T.mul(.1),T.mul(.04)))))).mul(smoothstep(.40,.74,GT.vn(vec2(q.x.mul(vx).add(q.y.mul(vz)).mul(9),q.y.mul(vx).sub(q.x.mul(vz)).mul(5)).add(T.mul(.13)))))};
  const ahora=rompe(p,uT).toVar();let vida=ahora;
  for(let k=0;k<N_;k++){const T=t0.sub(k*DT).toVar(),ed=uT.sub(T).toVar(),q=p.sub(vec2(vx,vz).mul(ed.mul(.022)));   // la espuma vieja se va con el viento
   vida=max(vida,TSL.sqrt(rompe(q,T)).mul(smoothstep(0,DT*.8,ed)).mul(ed.div(-N_*DT).add(1)))}
  vida=vida.mul(mo).mul(select(dentro,tA.b,float(1))).toVar();
  const pw=vec2(p.x.mul(vx).add(p.y.mul(vz)).mul(.45),p.y.mul(vx).sub(p.x.mul(vz))),l0=clamp(avR(pw.mul(17).sub(uT.mul(.02))).mul(.75).add(avR(pw.mul(53).add(uT.mul(.05))).mul(.5)).add(GT.vn(p.mul(150)).mul(.15)),0,1),lz=mix(l0,float(.34),smoothstep(.004,.02,fw));   // encaje estirado por el viento
  eV=clamp(lz.add(vida.mul(1.05)).sub(.78).mul(1.7),0,1).mul(lz.mul(.5).add(.62)).mul(TSL.sqrt(vida)).mul(mix(float(.78),float(.95),ahora)).toVar();
  col=mix(col,vec3(.035,.17,.18),vida.mul(.42).mul(uN.mul(.85).oneMinus()));   // burbujas bajo la espuma: el agua se aclara
  whc=max(whc.mul(.45),eV.div(max(tx,.08)))}"""+Z+"\n"
# ---- GLSL
GA="*(1.-.6*calma)*prof*(.35+.9*enc)*mix(.35,1.,mo);   // borreguillos mar adentro\n"
GN=GA+"  "+A+"""
  #ifndef AGUA_LITE
  {float um=.53-.15*(uMv-1.1),t0=floor(uT/.9)*.9,aho=rompeM(p,uT,um),vida=aho;vec2 vi=vec2(.94,.34);
   for(int k=0;k<6;k++){float T=t0-float(k)*.9,ed=uT-T;vida=max(vida,sqrt(rompeM(p-vi*ed*.022,T,um))*smoothstep(0.,.72,ed)*(1.-ed/5.4));}   // espuma vieja, llevada por el viento
   vec2 uA=(p-uCoR.xy)/uCoR.zw;vida*=mo*((uA.x>0.&&uA.y>0.&&uA.x<1.&&uA.y<1.)?kM:1.);
   vec2 pw=vec2(dot(p,vi)*.45,dot(p,vec2(-vi.y,vi.x)));float lz=mix(clamp(avR(pw*17.-uT*.02)*.75+avR(pw*53.+uT*.05)*.5+vn(p*150.)*.15,0.,1.),.34,smoothstep(.004,.02,fw));
   float eV=clamp((lz+vida*1.05-.78)*1.7,0.,1.)*(.62+.5*lz)*sqrt(vida)*mix(.78,.95,aho);
   col=mix(col,vec3(.035,.17,.18),vida*.42*(1.-.85*uN));whc=max(whc*.45,eV/max(tx,.08));}
  #endif
  """+Z+"\n"
GF=" mvGLSL()+"
GG=GF+A+"(()=>{const O=MAR3_O.slice(0,4),S=O.reduce((s,o)=>s+o.A,0),f=v=>v.toFixed(5);return 'float rompeM(vec2 q,float T,float um){float h=0.;\\n'+O.map(o=>` h+=${f(o.A/S)}*(.62+.38*sin(dot(q,vec2(${f(o.gx)},${f(o.gz)}))+T*.05+${f(o.f*2)}))*exp(sin(dot(q,vec2(${f(o.x*o.k)},${f(o.z*o.k)}))-T*${f(o.w)}+${f(o.f)})-1.);\\n`).join('')+' return smoothstep(um-.05,um+.13,h)*smoothstep(.34,.66,vn(q*1.9+T*vec2(.1,.04)))*smoothstep(.40,.74,vn(vec2((q.x*.94+q.y*.34)*9.,(q.y*.94-q.x*.34)*5.)+T*.13));}\\n'})()+"+Z
def quita(s):return re.sub(r'(?: |  )?/\*esv\*/(?!\(\(\)).*?/\*fin esv\*/\n','',re.sub(r'/\*esv\*/\(\(\).*?/\*fin esv\*/','',s),flags=re.S)
def uno(s,a,b,f):assert s.count(a)==1,(f,s.count(a),a[:70]);return s.replace(a,b)
def tsl(s,f):
    s=uno(s,TA,TN,f)
    return uno(s," const whc=smoothstep("," let whc=smoothstep(",f) if ' let whc=' not in s else s
for f in PAGS:
    s=quita(open(f,encoding='utf8').read());s=uno(s,GA,GN,f);s=uno(s,'\n'+GF,'\n'+GG,f)
    if 'function gpuAgua(' in s:s=tsl(s,f)
    open(f,'w',encoding='utf8').write(s);print('ok',os.path.basename(f))
f=D+'/gpu_tsl.js';s=quita(open(f,encoding='utf8').read());open(f,'w',encoding='utf8').write(tsl(s,f))
