# Agua: olas según la zona (las siete páginas; va al final de todo, después de edit_aguaprof.py).
# - Mete fuente/olaszona.js (carga vigo_olas.png, la exposición al mar de fondo) antes de function subePaso(){ (repetible).
# - En el shader GLSL (aguaSamil) y en el TSL (gpuAgua, también en fuente/gpu_tsl.js) multiplica la altura de cada tren de olas
#   según la exposición: el mar de fondo (3 trenes largos) de x0,2 en lo abrigado a x1,6 en mar abierto; la marejadilla de
#   viento de x0,65 a x1,15; y los borreguillos de x0,4 a x1,6. Repetible: si ya lo lleva, no lo vuelve a tocar.
import sys,os
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f+'.html') for f in ['index','webgl','indexm','gpu','gp','nav','navm']]
MOD=open(os.path.join(AQUI,'olaszona.js'),encoding='utf-8').read().strip()+'\n'
INI='// ---------- agua: olas según la zona (olaszona.js)';FIN='// ---------- fin de olaszona.js\n'
G=[("m.onBeforeCompile=sh=>{aguaProfTex();Object.assign(sh.uniforms,UW,UCO,aguaProfU(),","m.onBeforeCompile=sh=>{aguaProfTex();Object.assign(sh.uniforms,UW,UCO,aguaProfU(),olasZonaU(),"),
 ("'float vn(vec2 p){","'uniform sampler2D uOlas;uniform vec4 uOlR;uniform float uOlOn,uOlK;float gOlE=.5;\\n'+\n 'float olasExp(vec2 p){vec2 u=(p-uOlR.xy)/uOlR.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 1.;return texture2D(uOlas,u).r;}\\n'+\n 'float vn(vec2 p){"),
 ("float A=.075/k*smoothstep(2.,6.,L/fw)*(i>2?mix(.3,1.,calma):1.)*mix(.35,1.,aw);","float A=.075/k*smoothstep(2.,6.,L/fw)*(i>2?mix(.3,1.,calma):1.)*mix(.35,1.,aw)*mix(1.,(i<3?mix(.2,1.6,gOlE):mix(.65,1.15,gOlE))*uOlK,uOlOn);"),
 ("vec3 O=olas(p,uT,fw,calma,aw);","gOlE=olasExp(p);vec3 O=olas(p,uT,fw,calma,aw);"),
 ("*(1.-calma)*prof*.45;","*(1.-calma)*prof*.45*mix(1.,.4+1.2*gOlE,uOlOn);")]
T=[("const wp=GT.vn(p.mul(.45).add(uT.mul(.01))).mul(2).sub(1);","const uOlOn=GT.U(UOL.uOlOn),uOlK=GT.U(UOL.uOlK),uOlR=GT.U(UOL.uOlR),uoE=p.sub(uOlR.xy).div(uOlR.zw);   // olaszona: mar de fondo según la zona\n const oE=select(uoE.x.greaterThanEqual(0).and(uoE.y.greaterThanEqual(0)).and(uoE.x.lessThanEqual(1)).and(uoE.y.lessThanEqual(1)),texture(UOL.uOlas.value,uoE).r,float(1));\n const wp=GT.vn(p.mul(.45).add(uT.mul(.01))).mul(2).sub(1);"),
 ("if(i>2)A=A.mul(mix(.3,1,calma));","if(i>2)A=A.mul(mix(.3,1,calma));A=A.mul(mix(float(1),(i<3?mix(.2,1.6,oE):mix(.65,1.15,oE)).mul(uOlK),uOlOn));"),
 (".mul(calma.oneMinus()).mul(prof).mul(.45);",".mul(calma.oneMinus()).mul(prof).mul(.45).mul(mix(float(1),oE.mul(1.2).add(.4),uOlOn));")]
def aplica(s,L,f,qu):
 if L[-1][1] in s:print(' ',f,qu,'ya');return s
 for a,b in L:
  if s.count(a)!=1:raise SystemExit(f'{f} {qu}: no encuentro {a[:60]}')
  s=s.replace(a,b)
 print(' ',f,qu,'ok');return s
gt=os.path.join(AQUI,'gpu_tsl.js');s=open(gt,encoding='utf-8').read();s2=aplica(s,T,'gpu_tsl.js','TSL')
if s2!=s:open(gt,'w',encoding='utf-8').write(s2)
for f in PAGS:
 if not os.path.exists(f):continue
 s=open(f,encoding='utf-8').read();o=s;n=os.path.basename(f)
 if INI in s:i=s.find(INI);j=s.find(FIN,i);s=s[:i]+MOD+s[j+len(FIN):]
 else:k=s.find('function subePaso(){');s=s[:k]+MOD+s[k:]
 if 'function aguaSamil(' in s:s=aplica(s,G,n,'GLSL')
 if 'function gpuAgua(' in s:s=aplica(s,T,n,'TSL')
 if s!=o:open(f,'w',encoding='utf-8').write(s)
