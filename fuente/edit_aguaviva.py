# Agua viva: que se note qué es mar abierto, qué es orilla y qué es piscina (las siete páginas; va al final de todo).
# - Mete fuente/aguaviva.js (agua de las piscinas) antes de function subePaso(){ (si ya está, reemplaza el bloque).
# - Mar abierto y orilla: cambia el sombreado del mar en GLSL (aguaSamil) y en TSL (gpuAgua, también en fuente/gpu_tsl.js).
# - Conecta las piscinas de Samil, A Calzoa, Rúa do Redondo, Sabarís, el Parador de Baiona y el chalet de O Castro (en las páginas y en sus módulos).
# Repetible: el sombreado del mar va entre marcas y cada cambio se salta si ya está.
import sys,os
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f+'.html') for f in ['index','webgl','indexm','gpu','gp','nav','navm']]
MOD=open(os.path.join(AQUI,'aguaviva.js'),encoding='utf-8').read().strip()+'\n'
INI='// ---------- agua viva: mar abierto, orilla y piscina (aguaviva.js)';FIN='// ---------- fin de aguaviva.js\n'

# ---------------- GLSL ----------------
G=[]
# funciones: encaje de espuma (crestas de ruido) y cáusticas
G.append(("'float costa(){vec2 uv=","""'float avR(vec2 p){float n=vn(p+1.3*vn(p*.7+4.));n=1.-abs(2.*n-1.);return n*n*n;}\\n'+
 'float avC(vec2 u,float t){vec2 p=mod(u*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<3;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c=1.17-pow(c/3.,1.4);return clamp(pow(abs(c),8.),0.,2.5);}\\n'+
 'float costa(){vec2 uv="""))
G.append(("  aN=normalize(vec3(-gr.x,1.,-gr.y));\n","""  // aguaviva: mo = mar abierto (hondo), 0 = junto a la costa
  float dA=.48;{vec2 uA=(p-uCoR.xy)/uCoR.zw;if(uA.x>0.&&uA.y>0.&&uA.x<1.&&uA.y<1.){float rA=texture2D(uPf,uA).r;dA=rA*rA*.5;}}
  float mo=smoothstep(.06,.30,dA)*aw;gr*=mix(.75,1.45,mo);
  #ifndef AGUA_LITE
  {float r1=smoothstep(1.2,3.5,.06/fw),r2=smoothstep(1.2,3.5,.009/fw);mat2 M1=mat2(.8,.6,-.6,.8),M2=mat2(.28,.96,-.96,.28);float e=.3;   // rizo del viento de 6 m y de 1 m
   if(r1>.001){vec2 q=M1*p*17.+uT*vec2(.55,-.32);float n0=vn(q);gr+=(vec2(vn(q+vec2(e,0.)),vn(q+vec2(0.,e)))-n0)*M1/e*mix(.030,.125,mo)*mix(.45,1.,calma)*r1;}
   if(r2>.001){vec2 q=M2*p*112.+uT*vec2(-1.3,.9);float n0=vn(q);gr+=(vec2(vn(q+vec2(e,0.)),vn(q+vec2(0.,e)))-n0)*M2/e*mix(.035,.085,mo)*mix(.45,1.,calma)*r2;}}
  #endif
  // orilla: olitas que entran hacia la arena, una detrás de otra, cada una con su frente
  float cS=surfCos(p);vec2 dc=vec2(surfCos(p+vec2(.06,0.)),surfCos(p+vec2(0.,.06)))-cS;{float ld=length(dc);dc=ld>1e-4?dc/ld:vec2(0.);}
  float qo=cS/.07-uT/6.5+1.5*vn(p*1.1)+.45*vn(p*4.3+7.),fo=fract(qo);
  float eo=smoothstep(.80,.93,cS)*(1.-smoothstep(.985,1.,cs))*aw*(1.-min(surfMask(p),1.))*(.40+.60*h21(vec2(floor(qo),3.)));
  gr+=dc*eo*(.13*fo*fo*fo-.34*(1.-smoothstep(0.,.12,fo)));
  aN=normalize(vec3(-gr.x,1.,-gr.y));
"""))
G.append(("vec3 fondo=mix(vec3(.38,.34,.25),vec3(.14,.14,.10),tP.g)*(.85+.3*vn(p*9.));                       // arena o roca del fondo\n",
"""vec3 vF=normalize(vWp-cameraPosition);vec2 pf=p+vF.xz/max(ct,.4)*.75*min(dP,.12)+gr*min(dP,.06)*.9;     // aguaviva: el fondo se ve refractado y tiembla con las olas
   float rza=sin(dot(pf,vec2(.83,.55))*420.+5.*vn(pf*22.))*(1.-smoothstep(.0012,.004,fw));                       // rizos de la arena
   vec3 fondo=mix(vec3(.47,.41,.29)*(1.+.10*rza),vec3(.13,.14,.09),clamp(tP.g+.55*smoothstep(.62,.80,vn(pf*3.1+9.)),0.,1.))*(.80+.25*vn(pf*9.)+.15*vn(pf*60.));   // arena, algas o roca del fondo
   {float zc=smoothstep(.72,.86,cs)*(1.-smoothstep(.97,.995,cs))*aw*(1.-smoothstep(.0013,.0045,fw))*smoothstep(.02,.35,normalize(uSun).y)*(1.-uN);
    if(zc>.002)fondo+=vec3(.42,.46,.36)*avC(pf/.03,uT*.7)*zc*.8;}
"""))
G.append(("vec3 cinf=mix(mid,deep,smoothstep(.05,.22,dP)*(.7+.3*big));","vec3 cinf=mix(mid,mix(deep,vec3(.0035,.030,.074),mo),smoothstep(.05,.22,dP)*(.7+.3*big));"))
G.append(("  col+=vec3(.0,.018,.016)*smoothstep(.6,.95,O.x)*(1.-uN);\n","  col+=vec3(.0,.018,.016)*smoothstep(.6,.95,O.x)*(1.-uN);\n  col+=vec3(.001,.022,.026)*smoothstep(.45,1.,O.x)*mo*(1.-smoothstep(.004,.03,fw))*(1.-uN);   // aguaviva: la luz atraviesa las crestas\n"))
G.append(("  float foam=(smoothstep(.86,.975,cs)+smoothstep(.74,.94,cs)*smoothstep(.65,.97,fb)*.7)*tx*aw;\n",
"""  float en1=avR(p*23.+uT*vec2(.05,-.03)),en2=avR(p*67.-uT*.06),enc=clamp(smoothstep(.30,.85,en1)+.7*smoothstep(.35,.9,en2),0.,1.);enc=mix(.40,enc,(1.-smoothstep(.004,.02,fw)));   // aguaviva: encaje de espuma
  float frente=max(1.-smoothstep(.02,.13,fo),smoothstep(.93,1.,fo)),cola=smoothstep(.10,.95,fo);
  float foam=eo*(frente*(.45+.75*tx)+cola*cola*enc*.75)+smoothstep(.945,.985,cs)*aw*(.25*tx+.75*enc);
"""))
G.append(("*(1.-calma)*prof*.45;   // borreguillos mar adentro","*(1.-.6*calma)*prof*(.35+.9*enc)*mix(.35,1.,mo);   // borreguillos mar adentro"))
G.append(("   float F=min((.02+.98*pow(1.-nv,5.))*1.2+.07+.06*calma,mix(.58,.74,uRfOn))*(1.-max(aF,aS));                    // reflejo del cielo (Fresnel)\n",
"""   float sg=mix(.050,.170,mo)*mix(.75,1.15,calma),F=min(.02+.98*pow(1.-nv,5.*exp(-2.69*sg))/(1.+22.7*pow(sg,1.5)),.80)*(1.-max(aF,aS));   // aguaviva: Fresnel según lo picada que está la mar: abierta, honda y azul; al abrigo, espejo
"""))

# ---------------- TSL ----------------
T=[]
T.append((" const aN=normalize(vec3(gr.x.negate(),1,gr.y.negate()));\n",r""" // aguaviva: mo = mar abierto (hondo), 0 = junto a la costa
 const tA=texture(aguaProfTex(),uq);UPF.nodos.push(tA);const mo=smoothstep(.06,.30,select(dentro,tA.r.mul(tA.r).mul(.5),float(.48))).mul(aw).toVar();gr=gr.mul(mix(float(.75),float(1.45),mo));
 const avR=q=>{const n=GT.vn(q.add(GT.vn(q.mul(.7).add(4)).mul(1.3))).mul(2).sub(1).abs().oneMinus();return n.mul(n).mul(n)};
 if(!LT)for(const[c,s,f,vx,vz,a0,a1,L0]of[[.8,.6,17,.55,-.32,.030,.125,.06],[.28,.96,112,-1.3,.9,.035,.085,.009]]){   // rizo del viento de 6 m y de 1 m
  const q=vec2(p.x.mul(c).sub(p.y.mul(s)),p.x.mul(s).add(p.y.mul(c))).mul(f).add(vec2(uT.mul(vx),uT.mul(vz))).toVar(),e=.3,n0=GT.vn(q).toVar(),dx=GT.vn(q.add(vec2(e,0))).sub(n0),dz=GT.vn(q.add(vec2(0,e))).sub(n0);
  gr=gr.add(vec2(dx.mul(c).add(dz.mul(s)),dz.mul(c).sub(dx.mul(s))).div(e).mul(mix(float(a0),float(a1),mo)).mul(calma.mul(.55).add(.45)).mul(smoothstep(1.2,3.5,float(L0).div(fw))))}
 // orilla: olitas que entran hacia la arena, una detrás de otra, cada una con su frente
 const cS=GT.surfCos(p).toVar(),dc0=vec2(GT.surfCos(p.add(vec2(.06,0))).sub(cS),GT.surfCos(p.add(vec2(0,.06))).sub(cS)).toVar(),dc=dc0.div(max(length(dc0),1e-4)).mul(smoothstep(5e-5,2e-4,length(dc0)));
 const qo=cS.div(.07).sub(uT.div(6.5)).add(GT.vn(p.mul(1.1)).mul(1.5)).add(GT.vn(p.mul(4.3).add(7)).mul(.45)).toVar(),fo=TSL.fract(qo).toVar();
 const eo=smoothstep(.80,.93,cS).mul(smoothstep(.985,1,cs).oneMinus()).mul(aw).mul(min(GT.surfK(p),1).oneMinus()).mul(GT.h21(vec2(TSL.floor(qo),3)).mul(.6).add(.4)).toVar();
 gr=gr.add(dc.mul(eo).mul(fo.mul(fo).mul(fo).mul(.13).sub(smoothstep(0,.12,fo).oneMinus().mul(.34)))).toVar();
 const aN=normalize(vec3(gr.x.negate(),1,gr.y.negate()));
"""))
T.append((" const fondo=mix(vec3(.38,.34,.25),vec3(.14,.14,.10),select(dentro,tP.g,float(0))).mul(GT.vn(p.mul(9)).mul(.3).add(.85));\n",
r""" const vF=normalize(positionWorld.sub(cameraPosition)),pf=p.add(vF.xz.div(max(ct,.4)).mul(.75).mul(min(dP,.12))).add(gr.mul(min(dP,.06)).mul(.9)).toVar();   // aguaviva: el fondo se ve refractado y tiembla con las olas
 const rza=sin(dot(pf,vec2(.83,.55)).mul(420).add(GT.vn(pf.mul(22)).mul(5))).mul(smoothstep(.0012,.004,fw).oneMinus());   // rizos de la arena
 const fondo=mix(vec3(.47,.41,.29).mul(rza.mul(.10).add(1)),vec3(.13,.14,.09),clamp(select(dentro,tP.g,float(0)).add(smoothstep(.62,.80,GT.vn(pf.mul(3.1).add(9))).mul(.55)),0,1)).mul(GT.vn(pf.mul(9)).mul(.25).add(GT.vn(pf.mul(60)).mul(.15)).add(.80));
"""))
T.append(("const cinf=mix(cMid,cDeep,smoothstep(.05,.22,dP)","const cinf=mix(cMid,mix(cDeep,vec3(.0035,.030,.074),mo),smoothstep(.05,.22,dP)"))
T.append((" const cq=p.add(gr.mul(.006)).div(.028)"," const cq=pf.div(.028)"))
T.append((" col=col.add(vec3(0,.018,.016).mul(smoothstep(.6,.95,Ox)).mul(uN.oneMinus()));\n"," col=col.add(vec3(0,.018,.016).mul(smoothstep(.6,.95,Ox)).mul(uN.oneMinus()));\n col=col.add(vec3(.001,.022,.026).mul(smoothstep(.45,1,Ox)).mul(mo).mul(smoothstep(.004,.03,fw).oneMinus()).mul(uN.oneMinus()));   // aguaviva: la luz atraviesa las crestas\n"))
T.append((" const foam=smoothstep(.86,.975,cs).add(smoothstep(.74,.94,cs).mul(smoothstep(.65,.97,fb)).mul(.7)).mul(tx).mul(aw);\n",
r""" const enc0=clamp(smoothstep(.30,.85,avR(p.mul(23).add(vec2(uT.mul(.05),uT.mul(-.03))))).add(smoothstep(.35,.9,avR(p.mul(67).sub(uT.mul(.06)))).mul(.7)),0,1),enc=mix(enc0,float(.40),smoothstep(.004,.02,fw)).toVar();   // aguaviva: encaje de espuma
 const frente=max(smoothstep(.02,.13,fo).oneMinus(),smoothstep(.93,1,fo)),cola=smoothstep(.10,.95,fo);
 const foam=eo.mul(frente.mul(tx.mul(.75).add(.45)).add(cola.mul(cola).mul(enc).mul(.75))).add(smoothstep(.945,.985,cs).mul(aw).mul(tx.mul(.25).add(enc.mul(.75))));
"""))
T.append((".mul(calma.oneMinus()).mul(prof).mul(.45);",".mul(calma.mul(.6).oneMinus()).mul(prof).mul(enc.mul(.9).add(.35)).mul(mo.mul(.65).add(.35));"))
T.append((" const F=min(pow(nv.oneMinus(),5).mul(.98).add(.02).mul(1.2).add(.07).add(calma.mul(.06)),mix(.58,.74,uRfOn)).mul(aFS.oneMinus());\n",
r""" const sg=mix(float(.050),float(.170),mo).mul(calma.mul(.4).add(.75)),F=min(pow(nv.oneMinus(),exp(sg.mul(-2.69)).mul(5)).mul(.98).div(pow(sg,1.5).mul(22.7).add(1)).add(.02),.80).mul(aFS.oneMinus());   // aguaviva: Fresnel según lo picada que está la mar: abierta, honda y azul; al abrigo, espejo
"""))

# ---------------- piscinas (páginas y módulos): (módulo, antes, después) ----------------
P=[
 (None,"m.position.set(px,z+.0165,py);G.add(m)};","m.position.set(px,z+.0165,py);aguaPisc(m);G.add(m)};"),
 ('calzoa.js',"m.position.set(px,y+.0095,pz);m.rotation.y=ANG;G.add(m)}}","m.position.set(px,y+.0095,pz);m.rotation.y=ANG;aguaPisc(m,{libre:1});G.add(m)}}"),
 ('sabaris.js',"m.name='agua_'+nombre;m.receiveShadow=true;G.add(m);","m.name='agua_'+nombre;m.receiveShadow=true;aguaPisc(m);G.add(m);"),
 ('redondo.js',"AGUA.emissiveIntensity=.12+nf*1.1}}};","AGUA.emissiveIntensity=.12+nf*1.1};if(mat===AGUA)aguaPisc(mm)}};"),
 ('baiona2.js',"caja(l,.0006,w,ag,x,y+.0018,z,a);","{const pg=new THREE.PlaneGeometry(l,w);pg.rotateX(-Math.PI/2);const pm=new THREE.Mesh(pg,ag);pm.position.set(x,y+.0026,z);pm.rotation.y=-a;pm.name='agua_parador';aguaPisc(pm);G.add(pm)}"),
 ('chalet.js',"o.renderOrder=2;o.userData.cha=1;Q.add(o);C.agua=o}","o.renderOrder=2;o.userData.cha=1;aguaSup(o,CHA.m);Q.add(o);C.agua=o}"),   # la del chalet: vaso de verdad, solo se cambia la superficie
]
HECHO='aguaviva: mo = mar abierto'   # ya está (y puede que edit_mar3d.py haya cambiado algo encima): no se vuelve a tocar
def cambia(s,L,q):
 for a,b in L:
  if b in s:continue
  if s.count(a)!=1:raise SystemExit(f'{q}: {s.count(a)} veces: {a[:90]}')
  s=s.replace(a,b)
 return s
def lee(f):return open(f,encoding='utf-8').read()
def guarda(f,s,o):
 if s!=o:open(f,'w',encoding='utf-8').write(s)

f=os.path.join(AQUI,'gpu_tsl.js');o=lee(f);guarda(f,o if HECHO in o else cambia(o,T,'gpu_tsl.js'),o)
for mod,a,b in P:
 if mod:f=os.path.join(AQUI,mod);o=lee(f);guarda(f,cambia(o,[(a,b)],mod),o)
for f in PAGS:
 if not os.path.exists(f):continue
 q=os.path.basename(f);o=s=lee(f)
 if INI in s:
  i=s.find(INI);j=s.find(FIN,i)
  if j<0:raise SystemExit(q+': bloque de aguaviva.js sin final')
  s=s[:i]+MOD+s[j+len(FIN):]
 else:
  k=s.find('function subePaso(){')
  if k<0:raise SystemExit(q+': no encuentro function subePaso(){')
  s=s[:k]+MOD+s[k:]
 if HECHO not in s:
  s=cambia(s,G,q+' GLSL')
  if 'function gpuAgua(' in s:s=cambia(s,T,q+' TSL')
 np=0
 for mod,a,b in P:
  if b in s:np+=1
  elif s.count(a)==1:s=s.replace(a,b);np+=1
  else:print('  ',q,'sin piscina:',mod or 'samil',s.count(a))
 guarda(f,s,o);print(q,'ok · piscinas conectadas:',np)
