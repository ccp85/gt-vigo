# Agua: color según la profundidad (Beer-Lambert) en todo el mar de GT Vigo (las siete páginas; va al final de todo).
# - Mete fuente/aguaprof.js (textura de profundidad y roca del fondo, la misma del fondo marino de fondomar.js)
#   antes de function subePaso(){ (si ya está, solo reemplaza el bloque).
# - Cambia el color del agua en el shader GLSL (aguaSamil, todas las páginas) y en el TSL (gpuAgua, index y gpu,
#   y también en fuente/gpu_tsl.js para que las páginas que se generen después ya lo lleven).
# Repetible: si el shader ya lleva el cambio, no lo vuelve a tocar.
# ?aguaprof=0 en la dirección deja el color de antes.
import sys,os,re
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f+'.html') for f in ['index','webgl','indexm','gpu','gp','nav','navm']]
MOD=open(os.path.join(AQUI,'aguaprof.js'),encoding='utf-8').read().strip()+'\n'
INI='// ---------- agua: color según la profundidad (aguaprof.js)';FIN='// ---------- fin de aguaprof.js\n'

# ---- GLSL (aguaSamil)
G_UNI=("m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UW,UCO,","m.onBeforeCompile=sh=>{aguaProfTex();Object.assign(sh.uniforms,UW,UCO,aguaProfU(),")
G_DEC=("'uniform float uT;uniform float uN;uniform sampler2D uCos;","'uniform sampler2D uPf;uniform float uPfOn,uPfK;uniform float uT;uniform float uN;uniform sampler2D uCos;")
G_OLD_A="  float prof=1.-smoothstep(.12,.8,cs);"
G_OLD_B="col=mix(col,vec3(.04,.10,.09),(1.-aw)*.6);"
G_NEW=r'''  float prof=1.-smoothstep(.12,.8,cs);                                             // 1 = ría honda, 0 = orilla
  vec3 deep=vec3(.008,.042,.072),mid=vec3(.012,.080,.100),shal=vec3(.030,.200,.195),arena=vec3(.13,.36,.29);
  float big=vn(p*.12+uT*.004);
  vec3 col=mix(mid,deep,smoothstep(.0,.6,prof)*(.7+.3*big));
  col=mix(col,shal,smoothstep(.3,.7,cs));col=mix(col,arena,smoothstep(.7,.9,cs)*aw);
  if(uPfOn>.5){   // aguaprof: color según la profundidad (Beer-Lambert): la luz baja al fondo y vuelve; el rojo se apaga primero
   vec2 uqP=(p-uCoR.xy)/uCoR.zw;vec4 tP=(uqP.x<0.||uqP.y<0.||uqP.x>1.||uqP.y>1.)?vec4(.98,0.,0.,1.):texture2D(uPf,uqP);
   float dP=max(min(tP.r*tP.r*.5,(1.-cs)*2.8*mix(1./8.,1./35.,aw)+(1.-smoothstep(0.,.2,cs))*.5),0.);   // profundidad (1 u = 100 m)
   prof=smoothstep(.04,.3,dP);
   float vA=abs(normalize(cameraPosition-vWp).y),ct=sqrt(max(1.-(1.-vA*vA)/1.77,.01));               // rayo refractado
   vec3 Tp=exp(-vec3(.40,.10,.095)*dP*100.*(1.+1./max(ct,.3))*uPfK);                                // transmisión ida y vuelta
   vec3 fondo=mix(vec3(.38,.34,.25),vec3(.14,.14,.10),tP.g)*(.85+.3*vn(p*9.));                       // arena o roca del fondo
   vec3 cinf=mix(mid,deep,smoothstep(.05,.22,dP)*(.7+.3*big));                                          // color del agua honda
   col=mix(cinf,fondo,Tp);}
  col=mix(col,vec3(.04,.10,.09),(1.-aw)*.6);                                      // dársenas y charcas: agua más turbia'''
G_MARCA='// aguaprof: color según la profundidad'

# ---- TSL (gpuAgua)
T_OLD_A=" // color: ría honda, media, poco hondo turquesa y arena bajo el agua junto a la playa\n const prof=smoothstep(.12,.8,cs).oneMinus(),big="
T_OLD_B="col=mix(col,vec3(.04,.10,.09),aw.oneMinus().mul(.6));"
T_NEW=r''' // color según la profundidad (aguaprof.js, Beer-Lambert): la luz baja al fondo y vuelve; el rojo se apaga primero, así lo poco
 // hondo deja ver la arena o la roca del fondo y lo hondo queda del color del agua. Sin la textura (o con ?aguaprof=0), el de antes.
 const uPfOn=GT.U(UPF.uPfOn),uPfK=GT.U(UPF.uPfK),tP=texture(aguaProfTex(),uq);UPF.nodos.push(tP);
 const dP=max(min(select(dentro,tP.r.mul(tP.r).mul(.5),float(.48)),cs.oneMinus().mul(2.8).mul(mix(1/8,1/35,aw)).add(smoothstep(0,.2,cs).oneMinus().mul(.5))),0);
 const prof=mix(smoothstep(.12,.8,cs).oneMinus(),smoothstep(.04,.3,dP),uPfOn),big=GT.vn(p.mul(.12).add(uT.mul(.004)));
 const cDeep=vec3(.008,.042,.072),cMid=vec3(.012,.080,.100);
 let col=mix(cMid,cDeep,smoothstep(0,.6,smoothstep(.12,.8,cs).oneMinus()).mul(big.mul(.3).add(.7)));
 col=mix(col,vec3(.030,.200,.195),smoothstep(.3,.7,cs));col=mix(col,vec3(.13,.36,.29),smoothstep(.7,.9,cs).mul(aw));
 const vA=abs(normalize(cameraPosition.sub(positionWorld)).y),ct=TSL.sqrt(max(vA.mul(vA).oneMinus().div(1.77).oneMinus(),.01));
 const Tp=exp(vec3(.40,.10,.095).mul(dP.mul(100).mul(float(1).div(max(ct,.3)).add(1)).mul(uPfK)).negate());
 const fondo=mix(vec3(.38,.34,.25),vec3(.14,.14,.10),select(dentro,tP.g,float(0))).mul(GT.vn(p.mul(9)).mul(.3).add(.85));
 const cinf=mix(cMid,cDeep,smoothstep(.05,.22,dP).mul(big.mul(.3).add(.7)));
 col=mix(col,mix(cinf,fondo,Tp),uPfOn);
 col=mix(col,vec3(.04,.10,.09),aw.oneMinus().mul(.6));'''
T_MARCA='// color según la profundidad (aguaprof.js'

def corta(s,a,b,nuevo,marca,qu):
 if marca in s:return s,'ya'
 i=s.find(a)
 if i<0:return s,'no'
 j=s.find(b,i)
 if j<0 or j-i>3000:raise SystemExit(f'{qu}: no encuentro el final del bloque de color')
 j=s.find('\n',j);j=len(s) if j<0 else j
 return s[:i]+nuevo+s[j:],'ok'

def glsl(s,f):
 if 'function aguaSamil(' not in s:return s
 s,r=corta(s,G_OLD_A,G_OLD_B,G_NEW,G_MARCA,f+' GLSL')
 if r=='no':raise SystemExit(f+': no encuentro el color del agua (GLSL)')
 if G_UNI[1] not in s:
  if s.count(G_UNI[0])!=1:raise SystemExit(f+': uniforms de aguaSamil')
  s=s.replace(G_UNI[0],G_UNI[1])
 if G_DEC[1] not in s:
  if s.count(G_DEC[0])!=1:raise SystemExit(f+': cabecera de aguaSamil')
  s=s.replace(G_DEC[0],G_DEC[1])
 print(' ',f,'GLSL',r);return s

def tsl(s,f):
 if 'function gpuAgua(' not in s:return s
 s,r=corta(s,T_OLD_A,T_OLD_B,T_NEW,T_MARCA,f+' TSL')
 if r=='no':raise SystemExit(f+': no encuentro el color del agua (TSL)')
 print(' ',f,'TSL',r);return s

# fuente/gpu_tsl.js
gt=os.path.join(AQUI,'gpu_tsl.js');s=open(gt,encoding='utf-8').read();s2=tsl(s,'gpu_tsl.js')
if s2!=s:open(gt,'w',encoding='utf-8').write(s2)

for f in PAGS:
 if not os.path.exists(f):continue
 s=open(f,encoding='utf-8').read();o=s
 if INI in s:
  i=s.find(INI);j=s.find(FIN,i)
  if j<0:raise SystemExit(f+': bloque de aguaprof.js sin final')
  s=s[:i]+MOD+s[j+len(FIN):]
 else:
  k=s.find('function subePaso(){')
  if k<0:raise SystemExit(f+': no encuentro function subePaso(){')
  s=s[:k]+MOD+s[k:]
 s=glsl(s,os.path.basename(f));s=tsl(s,os.path.basename(f))
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(os.path.basename(f),'ok')
