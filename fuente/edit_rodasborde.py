# Rodas y demás arenales de las Cíes: la arena pintada en el suelo de la isla (cies_suelo.jpg) se ve igual que la arena nueva de la playa
# (orilla.js), sin el borde escalonado entre las dos. Toca fuente/cies.js y las siete páginas (GLSL y TSL). Va después de edit_arenafina.py;
# se puede repetir.
import os,sys
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
F=[os.path.join(AQUI,'cies.js')]+[os.path.join(RAIZ,f) for f in ('index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html')]
H=[
("uCiR:{value:new THREE.Vector4(R[0],R[1],R[2],R[3])}},prev=m.onBeforeCompile;","uCiR:{value:new THREE.Vector4(R[0],R[1],R[2],R[3])},uCiA:{value:ORI.tx('arena_c')}},prev=m.onBeforeCompile;"),
("sh.fragmentShader='uniform sampler2D uCiM,uCiG;uniform vec4 uCiR;varying vec3 vWci;varying vec3 vNci;\\n'+","sh.fragmentShader='uniform sampler2D uCiM,uCiG,uCiA;uniform vec4 uCiR;varying vec3 vWci;varying vec3 vNci;\\nfloat hCi(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\\nfloat nCi(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hCi(i),hCi(i+vec2(1,0)),f.x),mix(hCi(i+vec2(0,1)),hCi(i+vec2(1,1)),f.x),f.y);}\\n'+"),
("    diffuseColor.rgb*=cb*mix(1.,dt,mix(1.15,.8,ka));}`)};","""    diffuseColor.rgb*=cb*mix(1.,dt,mix(1.15,.8,ka));
    // arena: la misma que la de la playa (orilla.js), con sus manchas y su grano
    float ar=smoothstep(.50,.66,cb.g)*(1.-smoothstep(.16,.30,cb.r-cb.b))*smoothstep(.72,.9,cn.y);
    if(ar>.003){vec2 q=vWci.xz;vec3 ac=mix(vec3(.47,.355,.215),vec3(.60,.48,.315),smoothstep(.22,.78,nCi(q*1.7)*.55+nCi(q*6.3+3.1)*.45))*vec3(${ORI.TONO[0].slice(3).map(v=>v.toFixed(3)).join(',')})*(.93+.12*nCi(q*23.+9.7));
     float fa=max(length(fwidth(q)),1e-6);vec2 qa=q*19.,qb=vec2(q.y,-q.x)*5.3+.31;vec3 ba=textureLod(uCiA,qa,max(6.,log2(fa*13760.))).rgb,bb=textureLod(uCiA,qb,max(6.,log2(fa*3838.))).rgb;
     if(ba.g>.01)ac*=clamp(texture2D(uCiA,qa).rgb/max(ba,vec3(.01)),.72,1.24)*mix(1.,clamp(dot(texture2D(uCiA,qb).rgb/max(bb,vec3(.01)),vec3(.33)),.84,1.14),.8);
     diffuseColor.rgb=mix(diffuseColor.rgb,ac,ar);}}`)};"""),
("   return b.mul(cb).mul(mix(float(1),dt,mix(1.15,.8,ka)))})}catch(e){console.warn('cies gpu',e)}","""   const q=W.xz,vn=GT.vn,ar=smoothstep(.50,.66,cb.g).mul(smoothstep(.16,.30,cb.r.sub(cb.b)).oneMinus()).mul(smoothstep(.72,.9,abs(normalWorld.y))),tA=ORI.tx('arena_c'),qa=q.mul(19),qb=vec2(q.y,q.x.negate()).mul(5.3).add(.31),fa=TSL.max(TSL.length(TSL.fwidth(q)),1e-6);
   const ba=texture(tA,qa).level(TSL.max(6,TSL.log2(fa.mul(13760)))).rgb,bb=texture(tA,qb).level(TSL.max(6,TSL.log2(fa.mul(3838)))).rgb,tk=TSL.step(.01,ba.g),mn=vec3(.01,.01,.01);   // arena: la misma que la de la playa (orilla.js)
   const ac=mix(vec3(.47,.355,.215),vec3(.60,.48,.315),smoothstep(.22,.78,vn(q.mul(1.7)).mul(.55).add(vn(q.mul(6.3).add(3.1)).mul(.45)))).mul(vec3(...ORI.TONO[0].slice(3))).mul(vn(q.mul(23).add(9.7)).mul(.12).add(.93))
    .mul(mix(vec3(1,1,1),TSL.clamp(texture(tA,qa).rgb.div(TSL.max(ba,mn)),.72,1.24),tk)).mul(mix(float(1),TSL.clamp(TSL.dot(texture(tA,qb).rgb.div(TSL.max(bb,mn)),vec3(.33,.33,.33)),.84,1.14),tk.mul(.8)));
   return mix(b.mul(cb).mul(mix(float(1),dt,mix(1.15,.8,ka))),ac,ar)})}catch(e){console.warn('cies gpu',e)}"""),
("customProgramCacheKey=()=>'cieSuelo'","customProgramCacheKey=()=>'cieSuelo2'"),
]
for f in F:
 s=o=open(f,encoding='utf-8').read();q=os.path.basename(f)
 for a,b in H:
  if b in s:continue
  if s.count(a)!=1:raise SystemExit(f'{q}: {s.count(a)} veces: {a[:70]}')
  s=s.replace(a,b)
 if s!=o:open(f,'w',encoding='utf-8').write(s)
 print(q,'ok')
