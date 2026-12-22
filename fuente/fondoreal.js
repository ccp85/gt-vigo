// ---------- fondo del mar realista (fondoreal.js)
// Rehace el aspecto del fondo marino (fondomar.js sigue poniendo la profundidad, los cuadrados y el pulpo). Solo en ordenador.
//  · agua: la luz que dispersa el agua cambia con la dirección (oscura hacia abajo, clara hacia arriba y hacia el sol) y con la
//    hondura; cada color se apaga a su ritmo. La misma cuenta sirve para el fondo, las rocas y la cúpula: todo se funde sin cortes.
//  · rayos de sol de verdad: el dibujo de luz de la superficie se prolonga hacia abajo en la dirección del sol refractado.
//  · cáusticas sacadas de una simulación de luz a través de olas (realista/mar_caus.webp), que se desenfocan con la hondura.
//  · arena, granito y vida incrustada con texturas propias y relieve (herramientas/fondoreal_hornear.py).
//  · arrecifes de bolos, bosques de laminarias, algas rojas y verdes, gorgonias, esponjas, medusas y peces con su forma y sus aletas;
//    bola de sardinas que gira y se abre al acercarte; tres pecios de galeón (Rande, Samil y Cíes).
// ?fondoreal=0 o window.__FONDOREAL_OFF=true antes de cargar: el fondo de antes.
const FR={on:!window.LITE&&!window.__FONDOREAL_OFF&&!/[?&]fondoreal=0/.test(location.search),T:{},pecios:[[142.5,-36.1,.5],[-5.7,81.5,2.2],[-71.8,24.2,1.1]]};window.__FR=FR;
FR.gpu=()=>typeof GT!=='undefined'&&typeof TSL!=='undefined';
FR.tex=n=>{if(FR.T[n])return FR.T[n];const t=new THREE.TextureLoader().load('realista/mar_'+n+'.webp',undefined,undefined,()=>console.warn('fondoreal: falta',n));
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.colorSpace=/_c$/.test(n)?THREE.SRGBColorSpace:THREE.NoColorSpace;return FR.T[n]=t};
FR.TX=['arena_c','arena_n','roca_c','roca_n','vida_c','vida_n','caus'];
if(FR.on)setTimeout(()=>{for(const n of FR.TX)FR.tex(n)},9000);   // se piden pronto para que estén al zambullirse
FR.CAPAS=[.05,.1,.17,.26,.37,.5,.66];
// sol dentro del agua (refractado, siempre bastante vertical) y color del agua en una dirección (para la niebla del juego)
FR.uS={value:new THREE.Vector3(0,1,0)};
FR.sol=()=>{const s=SKYU.uSun.value,l=Math.hypot(s.x,s.y,s.z)||1,k=1/(1.333*l),x=s.x*k,z=s.z*k;FR.uS.value.set(x,Math.sqrt(Math.max(.2,1-x*x-z*z)),z)};
FR.agua=(c,vy,zc)=>{const d=1-.94*SKYU.uNight.value,a=FMN.ss(vy,-.75,.05),b=FMN.ss(vy,0,.95)*.75,k=(p,q,e,u)=>{const x=p+(q-p)*a;return(x+(e-x)*b)*Math.exp(-u*Math.max(0,zc))*d};
 return c.setRGB(k(.003,.010,.055,3.2),k(.045,.150,.42,1.25),k(.072,.205,.50,.95))};
// ---- motor clásico (GLSL)
FR.GL=`uniform float uT,uWY,uNf;uniform vec3 uSol;uniform sampler2D tCau;
vec3 frAgua(vec3 V,float zc){float a=smoothstep(-.75,.05,V.y),b=smoothstep(0.,.95,V.y)*.75;
 vec3 c=mix(mix(vec3(.003,.045,.072),vec3(.010,.150,.205),a),vec3(.055,.42,.50),b);
 c+=vec3(.10,.30,.29)*pow(max(dot(V,uSol),0.),7.)*.9;return c*exp(-vec3(3.2,1.25,.95)*max(zc,0.))*(1.-.94*uNf);}
vec2 frSup(vec3 p){return p.xz-uSol.xz/uSol.y*(p.y-uWY);}
float frRayos(vec3 V,float d){float s=0.;
${FR.CAPAS.map((t,i)=>` {vec3 p=cameraPosition+V*${t.toFixed(3)};float g=texture2D(tCau,frSup(p)*${(1.9+.13*i).toFixed(3)}+vec2(uT*.006,-uT*.004)+${(i*.137).toFixed(3)}).g;s+=smoothstep(.34,.95,g)*smoothstep(${(t*.8).toFixed(3)},${(t*1.1).toFixed(3)},d)*step(p.y,uWY)*exp(-max(uWY-p.y,0.)*3.2)*${Math.exp(-1.6*t).toFixed(3)};}`).join('\n')}
 return s*(.09+.5*pow(max(dot(V,uSol),0.),3.))*(1.-.97*uNf);}
vec3 frMar(vec3 L,vec3 W,float ra){vec3 q=W-cameraPosition;float d=length(q);vec3 V=q/max(d,1e-5);float zc=uWY-cameraPosition.y;
 vec3 t=exp(-vec3(4.4,1.75,1.5)*d)*(1.-smoothstep(.75,1.3,d));return L*t+frAgua(V,zc)*(1.-t)+(ra>.5?vec3(.35,.86,.80)*frRayos(V,d)*.42:vec3(0.));}
float frCaus(vec3 W,float z){vec2 p=frSup(W);float b=z*7.;float a=texture2D(tCau,p*7.5+vec2(uT*.021,uT*.013),b).r,c=texture2D(tCau,vec2(p.y,-p.x)*6.1+vec2(-uT*.017,uT*.019)+.4,b).r;a*=a;c*=c;return min(a,c)*6.;}
`;
FR.GLK={
 arena:`vec2 p=vW.xz;float rk=smoothstep(.42,.72,vR+(texture2D(tCau,p*1.7).b-.5)*.5);
  vec4 n1=texture2D(tAn,p*19.),n2=texture2D(tAn,vec2(p.y,-p.x)*5.3+.31);vec3 c=mix(texture2D(tAc,p*19.).rgb,texture2D(tAc,vec2(p.y,-p.x)*5.3+.31).rgb,.42);
  float g1=texture2D(tCau,p*.9+.2).b,g2=texture2D(tCau,p*3.1+.6).b,ho=smoothstep(.16,.36,z);
  c*=mix(vec3(1.),vec3(.56,.60,.56),ho*(.45+.55*g2));c=mix(c,c*vec3(1.02,.62,.60),smoothstep(.66,.82,g1)*.75);c*=.78+.5*g2;
  vec2 dr=normalize(vec2(.8,.6)+(vec2(g1,texture2D(tCau,p*.8+.7).b)-.5)*1.5);float fz=dot(p,dr)*235.+g2*9.+texture2D(tCau,p*9.).b*3.2,ff=length(fwidth(p));
  float ri=(1.-ho*.6)*smoothstep(.25,.6,texture2D(tCau,p*1.3+.45).b)*(1.-smoothstep(.003,.0095,ff))*(1.-rk);
  float ond=sin(fz)*.5+sin(fz*2.+.9)*.16;c*=1.+ond*.36*ri;vec2 g=dr*(cos(fz)+.62*cos(fz*2.+.9))*.42*ri;
  g-=(n1.rg*2.-1.)*.75+(n2.rg*2.-1.)*.55;c*=.55+.7*mix(n1.b,n2.b,.35);
  vec4 rn=texture2D(tRn,p*9.);vec3 rc=texture2D(tRc,p*9.).rgb*.62;vec4 vn=texture2D(tVn,p*23.);float vk=smoothstep(.38,.62,g2+.12);vec3 v3=texture2D(tVc,p*23.).rgb;rc=mix(rc,mix(vec3(dot(v3,vec3(.33))),v3,.72)*.62,vk);
  c=mix(c,rc,rk);g=mix(g,-(mix(rn.rg,vn.rg,vk)*2.-1.)*1.2,rk);diffuseColor.rgb=c;nn=normalize(vN+vec3(-g.x,0.,-g.y)*max(vN.y,.25));`,
 roca:`vec3 w=pow(abs(vN),vec3(4.));w/=w.x+w.y+w.z;vec3 q=vW*9.5,q2=vW*23.+.3;float m1=texture2D(tCau,vW.xz*2.3+vW.y*3.).b,m2=texture2D(tCau,vW.zy*4.1+.4).b;
  #define TP(T,q) (texture2D(T,q.zy)*w.x+texture2D(T,q.xz)*w.y+texture2D(T,q.xy)*w.z)
  vec3 c=TP(tRc,q).rgb*.72;float vk=smoothstep(.42,.64,m1*.55+m2*.45+.10*vN.y+.02);vec3 vc=TP(tVc,q2).rgb;vc=mix(vec3(dot(vc,vec3(.33))),vc,.78);
  vc=mix(vc,vec3(.16,.17,.055)*(.6+.9*vc.g*2.),smoothstep(.35,.9,vN.y)*(1.-smoothstep(.12,.32,z))*.7);c=mix(c,vc,vk);
  vec3 nx=mix(texture2D(tRn,q.zy).rgb,texture2D(tVn,q2.zy).rgb,vk),ny=mix(texture2D(tRn,q.xz).rgb,texture2D(tVn,q2.xz).rgb,vk),nz=mix(texture2D(tRn,q.xy).rgb,texture2D(tVn,q2.xy).rgb,vk);
  float ao=nx.b*w.x+ny.b*w.y+nz.b*w.z;vec3 a=nx*2.-1.,b=ny*2.-1.,d=nz*2.-1.;c*=.5+.8*ao;
  c=mix(c,texture2D(tAc,vW.xz*19.).rgb*.8,smoothstep(.72,.95,vN.y)*smoothstep(.5,.7,m2)*.6);diffuseColor.rgb*=c;
  nn=normalize(vN+1.25*(w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(d.x,d.y,0.)));`,
 alga:`diffuseColor.rgb*=mix(.45,1.25,smoothstep(0.,.9,vL.y))*(.75+.5*texture2D(tCau,vW.xz*9.+vL.y*.9).b);`,
 vida:`diffuseColor.rgb*=.7+.6*texture2D(tVn,vL.xz*.31+vL.y*.23).b;`,
 pecio:`vec3 w=abs(vN);w/=w.x+w.y+w.z;vec3 q=vW*17.;vec4 vc=texture2D(tVc,q.zy)*w.x+texture2D(tVc,q.xz)*w.y+texture2D(tVc,q.xy)*w.z,vn=texture2D(tVn,q.zy)*w.x+texture2D(tVn,q.xz)*w.y+texture2D(tVn,q.xy)*w.z;
  float vk=smoothstep(.42,.7,texture2D(tCau,vW.xz*5.+vW.y*7.).b+.12*vN.y);diffuseColor.rgb*=.6+.9*texture2D(tCau,vec2(vW.x+vW.z,vW.y*9.)*6.).b;diffuseColor.rgb=mix(diffuseColor.rgb,vc.rgb*.8,vk)*(.5+.8*vn.b);nn=normalize(vN+vec3(vn.r-.5,0.,vn.g-.5)*1.1);`,
 pez:`float y=vL.y,x=vL.x;vec3 lomo=vC;float lado=1.-smoothstep(-.02,.13,y);
  vec3 pl=mix(vec3(.80,.84,.86),vec3(.55,.62,.68),smoothstep(-.2,.05,y))*(.92+.06*sin(x*70.+y*40.)*sin(x*70.-y*40.));diffuseColor.rgb=mix(lomo*(.8+.4*sin(x*31.+y*17.)*.4),pl,lado);
  RAYAS
  diffuseColor.rgb*=1.-.45*smoothstep(-.86,-1.05,x);diffuseColor.rgb*=1.-.3*smoothstep(.02,.0,abs(x-.55-.12*y*y*20.))*step(-.2,y);
  float oj=length(vec2(x-.76,(y-OJO)*1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.80,.55),smoothstep(.062,.052,oj));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01),smoothstep(.036,.028,oj));`,
 medusa:``};
FR.GLV={alga:`{float hh=max(position.y,0.),s=hh*hh,ph=uT*1.05+ip.x*9.+ip.z*7.;transformed.x+=(sin(ph+hh*2.2)*.30+.2)*s*.5+sin(uT*2.6+hh*5.+ip.z*90.)*.05*s;transformed.z+=cos(ph*.8+hh*3.1)*.2*s*.5;}`,
 pez:`{float ph=uT*11.+ip2,cs=smoothstep(.45,-1.45,position.x);transformed.z+=sin(ph+position.x*2.1)*.2*cs*cs;}`,
 medusa:`{float ph=uT*2.3+modelMatrix[3].x*50.,pu=sin(ph),b=smoothstep(.75,-.1,position.y);transformed.xz*=1.-(.17*pu+.05)*b;transformed.y+=.10*pu*b*step(-.15,position.y);
   float co=max(-position.y-.1,0.);transformed.x+=sin(uT*1.4+co*3.2+ip2)*.12*co;transformed.z+=cos(uT*1.1+co*2.7+ip2)*.12*co;}`};
function frMat(B,kind,op){const duro=op&&op.duro;if(op&&op.duro){op=Object.assign({},op);delete op.duro}const al=kind==='medusa',m=new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0,fog:false},op||{}));m.fog=false;m.userData.fr=kind;m.userData.duro=duro;
 const sar=kind==='sargo',k0=sar?'pez':kind;if(al){m.transparent=true;m.depthWrite=false;m.side=THREE.DoubleSide}
 if(FR.gpu()){frTSL(B,m,k0,sar);return m}
 m.onBeforeCompile=sh=>{const X=FR.tex;Object.assign(sh.uniforms,{uT:B.FU.uT,uWY:B.FU.uWY,uNf:B.FU.uNf,uSol:FR.uS,tCau:{value:X('caus')},tAc:{value:X('arena_c')},tAn:{value:X('arena_n')},tRc:{value:X('roca_c')},tRn:{value:X('roca_n')},tVc:{value:X('vida_c')},tVn:{value:X('vida_n')}});
  const ar=kind==='arena',usa=ar||kind==='roca'||kind==='pecio'||kind==='vida';
  sh.vertexShader='uniform float uT;varying vec3 vW,vN,vL;varying float vR;'+(ar?'attribute float aR;':'')+(k0==='pez'?'attribute vec3 aL;varying vec3 vC;':'')+'\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 ip=vec3(0.);float ip2=0.;
#ifdef USE_INSTANCING
   ip=instanceMatrix[3].xyz;ip2=float(gl_InstanceID)*2.3;
#endif
   ${(duro?'{float s=max(position.y,0.);s*=s;transformed.x+=sin(uT*.9+ip.x*9.+ip.z*7.)*.06*s;}':FR.GLV[k0])||''}`).replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 w4=vec4(transformed,1.);vec3 n3=objectNormal;
#ifdef USE_INSTANCING
    w4=instanceMatrix*w4;mat3 im=mat3(instanceMatrix);n3/=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]));n3=im*n3;
#endif
    w4=modelMatrix*w4;vW=w4.xyz;vN=normalize(mat3(modelMatrix)*n3);vL=position;vR=${ar?'aR':'0.'};${k0==='pez'?'vC=aL;':''}}`);
  let cu=FR.GLK[k0]||'';if(k0==='pez')cu=cu.replace(/OJO/g,sar?'.10':'.045').replace('RAYAS',sar?'diffuseColor.rgb*=1.-.72*smoothstep(.45,.8,sin(x*13.+.6))*smoothstep(-.34,-.1,y)*step(-.8,x);diffuseColor.rgb*=1.-.8*smoothstep(.05,.0,abs(x+.80)-.05);':'');
  sh.fragmentShader='varying vec3 vW,vN,vL;varying float vR;'+(k0==='pez'?'varying vec3 vC;':'')+(usa?'uniform sampler2D tAc,tAn,tRc,tRn,tVc,tVn;':'')+'\n'+FR.GL+sh.fragmentShader
   .replace('void main() {','void main() {\n vec3 nn=normalize(vN);float z=max(uWY-vW.y,0.);')
   .replace('#include <color_fragment>','#include <color_fragment>\n{'+cu+'}')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(ar||kind==='roca'||kind==='pecio'?'normal=normalize((viewMatrix*vec4(nn,0.)).xyz);':''))
   .replace('#include <opaque_fragment>',`{vec3 V=normalize(vW-cameraPosition);float dia=1.-.94*uNf;vec3 baja=exp(-vec3(2.3,.75,.6)*z*1.25);
     float so=smoothstep(-.1,.9,dot(nn,uSol));
     outgoingLight=outgoingLight*.72+diffuseColor.rgb*vec3(.10,.17,.18)*dia+diffuseColor.rgb*vec3(.9,1.,.96)*frCaus(vW,z)*so*2.1*exp(-z*1.9)*dia;
     ${k0==='alga'?'outgoingLight+=diffuseColor.rgb*vec3(1.,.95,.6)*(.22+1.5*pow(max(dot(V,uSol),0.),2.))*dia*(.3+.7*vL.y);':''}
     ${k0==='pez'?'{float bri=pow(max(0.,sin(vW.x*150.+uT*2.1)*sin(vW.z*130.-uT*1.7)),6.),fr=pow(1.-abs(dot(nn,V)),2.);outgoingLight+=vec3(.6,.85,.9)*(bri*.9+fr*.3)*(1.-smoothstep(-.02,.13,vL.y))*dia;}':''}
     ${al?'{float fr=pow(1.-abs(dot(nn,V)),1.6),bo=smoothstep(.12,.0,vL.y)*step(-.05,vL.y);outgoingLight=diffuseColor.rgb*vec3(.8,.62,.66)*(.18+.75*fr+.5*bo)*(dia+.25);diffuseColor.a=clamp(.16+.7*fr+.35*bo,0.,.92);}':''}
     outgoingLight=frMar(outgoingLight*baja,vW,${ar||kind==='roca'||kind==='pecio'?'1.':'0.'});}
    #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'fr_'+kind+(duro||'');return m}
// ---- motor nuevo (TSL): lo mismo con nudos
function frNodos(B){if(FR.N)return FR.N;const T=TSL,{vec2,vec3,float,mix,smoothstep,exp,max,min,pow,dot,length,step,texture,cameraPosition}=T;GT.ini();
 const uT=GT.U(B.FU.uT),uWY=GT.U({get value(){return BUC.FU.uWY.value}}),uNf=GT.U(SKYU.uNight),uS=GT.U(FR.uS),tC=(uv)=>texture(FR.tex('caus'),uv),dia=k=>uNf.mul(k).oneMinus();
 const agua=(V,zc)=>{const a=smoothstep(-.75,.05,V.y),b=smoothstep(0,.95,V.y).mul(.75);return mix(mix(vec3(.003,.045,.072),vec3(.010,.150,.205),a),vec3(.055,.42,.50),b).add(vec3(.10,.30,.29).mul(pow(max(dot(V,uS),0),7)).mul(.9)).mul(exp(vec3(-3.2,-1.25,-.95).mul(max(zc,0)))).mul(dia(.94))};
 const sup=p=>p.xz.sub(uS.xz.div(uS.y).mul(p.y.sub(uWY)));
 const rayos=(V,d)=>{let s=float(0);FR.CAPAS.forEach((t,i)=>{const p=cameraPosition.add(V.mul(t)),g=tC(sup(p).mul(1.9+.13*i).add(vec2(uT.mul(.006),uT.mul(-.004))).add(i*.137)).g;
   s=s.add(smoothstep(.34,.95,g).mul(smoothstep(t*.8,t*1.1,d)).mul(step(p.y,uWY)).mul(exp(max(uWY.sub(p.y),0).mul(-3.2))).mul(Math.exp(-1.6*t)))});return s.mul(pow(max(dot(V,uS),0),3).mul(.5).add(.09)).mul(dia(.97))};
 const mar=(L,W,ra)=>{const q=W.sub(cameraPosition),d=length(q).toVar(),V=q.div(max(d,1e-5)).toVar(),t=exp(vec3(-4.4,-1.75,-1.5).mul(d)).mul(smoothstep(.75,1.3,d).oneMinus()).toVar();
  const C=L.mul(t).add(agua(V,uWY.sub(cameraPosition.y)).mul(t.oneMinus()));return ra?C.add(vec3(.35,.86,.80).mul(rayos(V,d)).mul(.42)):C};
 const caus=(W,z)=>{const p=sup(W),b=z.mul(7),a=tC(p.mul(7.5).add(vec2(uT.mul(.021),uT.mul(.013)))).bias(b).r,c=tC(vec2(p.y,p.x.negate()).mul(6.1).add(vec2(uT.mul(-.017),uT.mul(.019))).add(.4)).bias(b).r;return min(a.mul(a),c.mul(c)).mul(6)};
 return FR.N={uT,uWY,uNf,uS,tC,dia,agua,rayos,mar,caus}}
// vaivén con el mar de fondo; al pasar nadando las hojas se apartan un poco (duro = gorgonias, que casi no ceden)
function frVaiven(m,N){const T=TSL,{vec2,vec3,float,sin,exp,max,smoothstep,length,dot,sqrt,min,positionLocal:p,positionGeometry:L,instanceIndex}=T,{uT,uWY}=N;if(!ALG.u)ALG.u={uN:T.uniform(new THREE.Vector4(0,-99,0,0)),uV:T.uniform(0)};
 const I=T.attribute('aI','vec4'),h=I.w,b=I.xyz,hh=max(L.y,0),be=hh.mul(hh).mul(h).mul(m.userData.duro||1),ph=float(instanceIndex).mul(1.37),dir=vec2(.82,.57),pe=vec2(-.57,.82),ol=exp(max(uWY.sub(b.y),0).mul(-5)).mul(.7).add(.3),fa=uT.mul(.85).sub(dot(b.xz,dir).mul(9));
 const v=sin(fa).mul(.42).add(sin(fa.mul(2.1).add(1.3)).mul(.1)).mul(ol).add(.12),al=sin(uT.mul(1.9).add(ph.mul(2)).add(hh.mul(5))).mul(.1).add(sin(uT.mul(3.7).add(ph.mul(5)).add(hh.mul(10))).mul(.035));
 const d=p.sub(ALG.u.uN.xyz),dl=max(length(d.xz),1e-4),ce=smoothstep(.012,.05,dl).oneMinus().mul(smoothstep(.01,.04,d.y.abs()).oneMinus()).mul(ALG.u.uN.w).mul(.45);
 const o=dir.mul(v).add(pe.mul(al)).add(d.xz.div(dl).mul(ce)).mul(be),l=dot(o,o).div(max(h.mul(1.7),1e-5));m.positionNode=p.add(vec3(o.x,l.negate(),o.y))}
function frTSL(B,m,k,sar){const T=TSL,{vec2,vec3,vec4,float,normalize,max,min,mix,pow,dot,smoothstep,step,sin,cos,abs,clamp,length,fwidth,exp,texture,positionWorld,positionGeometry,positionLocal,normalWorld,cameraPosition,instanceIndex,output,diffuseColor,transformNormalToView,materialColor}=T,N=frNodos(B),{uT,uWY,uNf,uS,tC}=N;
 const X=(n,uv)=>texture(FR.tex(n),uv),W=positionWorld,vN=normalize(normalWorld),L=positionGeometry,z=max(uWY.sub(W.y),0),ip2=float(instanceIndex).mul(2.3);let nn=null;
 if(k==='alga')frVaiven(m,N);
 else if(k==='pez'){const cs=smoothstep(.45,-1.45,L.x);m.positionNode=positionLocal.add(T.attribute('aD','vec3').mul(sin(uT.mul(11).add(ip2).add(L.x.mul(2.1))).mul(.2).mul(cs).mul(cs)))}
 else if(k==='medusa'){const pu=sin(uT.mul(2.3).add(T.modelWorldMatrix.element(3).x.mul(50))),b=smoothstep(.75,-.1,L.y),co=max(L.y.negate().sub(.1),0),e=pu.mul(.17).add(.05).mul(b).oneMinus();
  m.positionNode=vec3(L.x.mul(e).add(sin(uT.mul(1.4).add(co.mul(3.2))).mul(.12).mul(co)),L.y.add(pu.mul(.1).mul(b).mul(step(-.15,L.y))),L.z.mul(e).add(cos(uT.mul(1.1).add(co.mul(2.7))).mul(.12).mul(co)))}
 if(k==='arena'){const p=W.xz,pg=vec2(p.y,p.x.negate()).mul(5.3).add(.31),rk=smoothstep(.42,.72,T.attribute('aR','float').add(tC(p.mul(1.7)).b.sub(.5).mul(.5))).toVar();
  const n1=X('arena_n',p.mul(19)),n2=X('arena_n',pg),g1=tC(p.mul(.9).add(.2)).b,g2=tC(p.mul(3.1).add(.6)).b,ho=smoothstep(.16,.36,z);let c=mix(X('arena_c',p.mul(19)).rgb,X('arena_c',pg).rgb,.42);
  c=c.mul(mix(vec3(1),vec3(.56,.60,.56),ho.mul(g2.mul(.55).add(.45))));c=mix(c,c.mul(vec3(1.02,.62,.60)),smoothstep(.66,.82,g1).mul(.75)).mul(g2.mul(.5).add(.78));
  const dr=normalize(vec2(.8,.6).add(vec2(g1,tC(p.mul(.8).add(.7)).b).sub(.5).mul(1.5))),fz=dot(p,dr).mul(235).add(g2.mul(9)).add(tC(p.mul(9)).b.mul(3.2)),ff=length(fwidth(p));
  const ri=ho.mul(.6).oneMinus().mul(smoothstep(.25,.6,tC(p.mul(1.3).add(.45)).b)).mul(smoothstep(.003,.0095,ff).oneMinus()).mul(rk.oneMinus());
  c=c.mul(sin(fz).mul(.5).add(sin(fz.mul(2).add(.9)).mul(.16)).mul(.36).mul(ri).add(1));let g=dr.mul(cos(fz).add(cos(fz.mul(2).add(.9)).mul(.62))).mul(.42).mul(ri).sub(n1.rg.mul(2).sub(1).mul(.75).add(n2.rg.mul(2).sub(1).mul(.55)));
  c=c.mul(mix(n1.b,n2.b,.35).mul(.7).add(.55));const vk=smoothstep(.38,.62,g2.add(.12)),v3=X('vida_c',p.mul(23)).rgb,rc=mix(X('roca_c',p.mul(9)).rgb.mul(.62),mix(vec3(dot(v3,vec3(.33))),v3,.72).mul(.62),vk);
  m.colorNode=mix(c,rc,rk);g=mix(g,mix(X('roca_n',p.mul(9)).rg,X('vida_n',p.mul(23)).rg,vk).mul(2).sub(1).mul(-1.2),rk);nn=normalize(vN.add(vec3(g.x.negate(),0,g.y.negate()).mul(max(vN.y,.25))))}
 else if(k==='roca'){const w0=pow(abs(vN),vec3(4)),w=w0.div(w0.x.add(w0.y).add(w0.z)).toVar(),q=W.mul(9.5),q2=W.mul(23).add(.3),m1=tC(W.xz.mul(2.3).add(W.y.mul(3))).b,m2=tC(W.zy.mul(4.1).add(.4)).b;
  const tp=(n,u)=>X(n,u.zy).rgb.mul(w.x).add(X(n,u.xz).rgb.mul(w.y)).add(X(n,u.xy).rgb.mul(w.z)),vk=smoothstep(.42,.64,m1.mul(.55).add(m2.mul(.45)).add(vN.y.mul(.10)).add(.02)).toVar();let vc=tp('vida_c',q2);vc=mix(vec3(dot(vc,vec3(.33))),vc,.78);
  vc=mix(vc,vec3(.16,.17,.055).mul(vc.g.mul(1.8).add(.6)),smoothstep(.35,.9,vN.y).mul(smoothstep(.12,.32,z).oneMinus()).mul(.7));let c=mix(tp('roca_c',q).mul(.72),vc,vk);
  const mz=(a,b)=>mix(X('roca_n',a).rgb,X('vida_n',b).rgb,vk).toVar(),nx=mz(q.zy,q2.zy),ny=mz(q.xz,q2.xz),nz=mz(q.xy,q2.xy);c=c.mul(nx.b.mul(w.x).add(ny.b.mul(w.y)).add(nz.b.mul(w.z)).mul(.8).add(.5));
  m.colorNode=mix(c,X('arena_c',W.xz.mul(19)).rgb.mul(.8),smoothstep(.72,.95,vN.y).mul(smoothstep(.5,.7,m2)).mul(.6));
  const a=nx.mul(2).sub(1),b=ny.mul(2).sub(1),d=nz.mul(2).sub(1);nn=normalize(vN.add(vec3(0,a.y,a.x).mul(w.x).add(vec3(b.x,0,b.y).mul(w.y)).add(vec3(d.x,d.y,0).mul(w.z)).mul(1.25)))}
 else if(k==='alga')m.colorNode=materialColor.mul(mix(.45,1.25,smoothstep(0,.9,L.y))).mul(tC(W.xz.mul(9).add(L.y.mul(.9))).b.mul(.5).add(.75));
 else if(k==='vida')m.colorNode=materialColor.mul(X('vida_n',L.xz.mul(.31).add(L.y.mul(.23))).b.mul(.6).add(.7));
 else if(k==='pecio'){const w0=abs(vN),w=w0.div(w0.x.add(w0.y).add(w0.z)).toVar(),q=W.mul(17),tp=n=>X(n,q.zy).rgb.mul(w.x).add(X(n,q.xz).rgb.mul(w.y)).add(X(n,q.xy).rgb.mul(w.z)),n=tp('vida_n').toVar(),vk=smoothstep(.42,.7,tC(W.xz.mul(5).add(W.y.mul(7))).b.add(vN.y.mul(.12)));
  m.colorNode=mix(materialColor.mul(tC(vec2(W.x.add(W.z),W.y.mul(9)).mul(6)).b.mul(.9).add(.6)),tp('vida_c').mul(.8),vk).mul(n.b.mul(.8).add(.5));nn=normalize(vN.add(vec3(n.r.sub(.5),0,n.g.sub(.5)).mul(1.1)))}
 else if(k==='pez'){const x=L.x,y=L.y,lado=smoothstep(-.02,.13,y).oneMinus(),oy=sar?.10:.045,ojo=length(vec2(x.sub(.76),y.sub(oy)));
  let f=float(1);if(sar)f=smoothstep(.45,.8,sin(x.mul(13).add(.6))).mul(smoothstep(-.34,-.1,y)).mul(step(-.8,x)).mul(.72).oneMinus().mul(smoothstep(.05,0,abs(x.add(.80)).sub(.05)).mul(.8).oneMinus());
  f=f.mul(smoothstep(-.86,-1.05,x).mul(.45).oneMinus());const pl=mix(vec3(.80,.84,.86),vec3(.55,.62,.68),smoothstep(-.2,.05,y)).mul(sin(x.mul(70).add(y.mul(40))).mul(sin(x.mul(70).sub(y.mul(40)))).mul(.06).add(.92));
  m.colorNode=mix(mix(mix(T.attribute('aL','vec3').mul(sin(x.mul(31).add(y.mul(17))).mul(.16).add(.8)),pl,lado).mul(f),vec3(.85,.80,.55),smoothstep(.062,.052,ojo)),vec3(.02),smoothstep(.036,.028,ojo))}
 if(nn)m.normalNode=transformNormalToView(nn);const nv=nn||vN;
 const V=normalize(W.sub(cameraPosition)),dia=N.dia(.94),D=diffuseColor.rgb,baja=exp(vec3(-2.3,-.75,-.6).mul(z).mul(1.25)),so=smoothstep(-.1,.9,dot(nv,uS));
 let C=output.rgb.mul(.72).add(D.mul(vec3(.10,.17,.18)).mul(dia)).add(D.mul(vec3(.9,1,.96)).mul(N.caus(W,z)).mul(so).mul(2.1).mul(exp(z.mul(-1.9))).mul(dia)),A=output.a;
 if(k==='alga')C=C.add(D.mul(vec3(1,.95,.6)).mul(pow(max(dot(V,uS),0),2).mul(1.5).add(.22)).mul(dia).mul(L.y.mul(.7).add(.3)));
 if(k==='pez'){const bri=pow(max(0,sin(W.x.mul(150).add(uT.mul(2.1))).mul(sin(W.z.mul(130).sub(uT.mul(1.7))))),6),fr=pow(abs(dot(nv,V)).oneMinus(),2);C=C.add(vec3(.6,.85,.9).mul(bri.mul(.9).add(fr.mul(.3))).mul(smoothstep(-.02,.13,L.y).oneMinus()).mul(dia))}
 if(k==='medusa'){const fr=pow(abs(dot(nv,V)).oneMinus(),1.6),bo=smoothstep(.12,0,L.y).mul(step(-.05,L.y));C=D.mul(vec3(.8,.62,.66)).mul(fr.mul(.75).add(bo.mul(.5)).add(.18)).mul(dia.add(.25));A=clamp(fr.mul(.7).add(bo.mul(.35)).add(.16),0,.92)}
 m.outputNode=vec4(N.mar(C.mul(baja),W,k==='arena'||k==='roca'||k==='pecio'),A)}
// cúpula de agua: el mismo color que la dispersión, para que lo lejano se pierda en ella
function frCupula(B){let m;if(FR.gpu()){const N=frNodos(B),{normalize,positionWorld,cameraPosition,vec4,vec3,float}=TSL,V=normalize(positionWorld.sub(cameraPosition));
  m=new THREE.MeshBasicNodeMaterial({side:THREE.BackSide,depthWrite:false,fog:false});m.colorNode=vec4(N.agua(V,N.uWY.sub(cameraPosition.y)).add(vec3(.35,.86,.80).mul(N.rayos(V,float(2))).mul(.42)),1)}
 else{m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uT:B.FU.uT,uWY:B.FU.uWY,uNf:B.FU.uNf,uSol:FR.uS,tCau:{value:FR.tex('caus')}},vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec3 vW;\n'+FR.GL+'void main(){vec3 V=normalize(vW-cameraPosition);gl_FragColor=vec4(frAgua(V,uWY-cameraPosition.y)+vec3(.35,.86,.80)*frRayos(V,2.)*.42,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'})}
 if(!m.color)m.color=new THREE.Color();return m}
// superficie vista desde abajo: ventana de Snell con olas (el cielo dentro del cono) y, fuera, el agua reflejada; lejos se funde con la cúpula
function frSuperficie(B){const u={uZen:SKYU.uZen,uHor:SKYU.uHor,uSun:SKYU.uSun};if(FR.gpu()){const T=TSL,N=frNodos(B),{vec2,vec3,vec4,float,normalize,mix,smoothstep,pow,max,dot,length,refract,reflect,positionWorld:W,cameraPosition}=T,{uT,tC,uWY}=N,zen=GT.U(u.uZen),hor=GT.U(u.uHor),sol=normalize(GT.U(u.uSun));
  const al=p=>tC(p.mul(2.3).add(vec2(uT.mul(.021),uT.mul(.013)))).b.mul(.6).add(tC(vec2(p.y,p.x.negate()).mul(6.7).add(vec2(uT.mul(-.03),uT.mul(.027)))).b.mul(.24)).add(tC(p.mul(17).add(vec2(uT.mul(.05),uT.mul(-.06)))).b.mul(.085)),q=W.xz,e=.004,h=al(q).toVar(),g=vec2(al(q.add(vec2(e,0))).sub(h),al(q.add(vec2(0,e))).sub(h)).div(e).mul(.05).mul(smoothstep(1.1,.1,length(q.sub(cameraPosition.xz))));
  const V=normalize(W.sub(cameraPosition)).toVar(),n=normalize(vec3(g.x,-1,g.y)).toVar(),c=dot(V,n).negate(),k=c.mul(c).oneMinus().mul(1.777).oneMinus(),t=refract(V,n,1.333).toVar(),d=length(W.sub(cameraPosition));
  const s=max(dot(t,sol),0),cielo=mix(hor,zen,smoothstep(0,.7,t.y)).mul(1.1).add(vec3(1,.97,.9).mul(pow(s,260).mul(14).add(pow(s,14).mul(.5)))).mul(N.dia(.9)),rf=reflect(V,n),x=N.agua(V,uWY.sub(cameraPosition.y)),ag=mix(N.agua(rf,uWY.sub(cameraPosition.y)),x,.45).mul(h.mul(.45).add(.8));
  const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}),tr=vec3(d.mul(-1.6).exp(),d.mul(-.6).exp(),d.mul(-.5).exp());m.colorNode=vec4(mix(ag,cielo.mul(tr).add(x.mul(.25)),smoothstep(-.02,.34,k)),smoothstep(.45,1.25,d).oneMinus());return m}
 return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:Object.assign({uT:B.FU.uT,uWY:B.FU.uWY,uNf:B.FU.uNf,uSol:FR.uS,tCau:{value:FR.tex('caus')}},u),vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform vec3 uZen,uHor,uSun;varying vec3 vW;\n'+FR.GL+`float al(vec2 p){return texture2D(tCau,p*2.3+vec2(uT*.021,uT*.013)).b*.6+texture2D(tCau,vec2(p.y,-p.x)*6.7+vec2(-uT*.03,uT*.027)).b*.24+texture2D(tCau,p*17.+vec2(uT*.05,-uT*.06)).b*.085;}
   void main(){vec2 q=vW.xz;float e=.004,h=al(q);vec2 g=vec2(al(q+vec2(e,0.))-h,al(q+vec2(0.,e))-h)/e*.05*(1.-smoothstep(.1,1.1,length(q-cameraPosition.xz)));vec3 D=vW-cameraPosition,V=normalize(D),n=normalize(vec3(g.x,-1.,g.y));float d=length(D),c=-dot(V,n),k=1.-1.777*(1.-c*c),zc=uWY-cameraPosition.y;
    vec3 t=refract(V,n,1.333);float s=max(dot(t,normalize(uSun)),0.);vec3 ci=(mix(uHor,uZen,smoothstep(0.,.7,t.y))*1.1+vec3(1.,.97,.9)*(pow(s,260.)*14.+pow(s,14.)*.5))*(1.-.9*uNf);
    vec3 co=mix(mix(frAgua(reflect(V,n),zc),frAgua(V,zc),.45)*(.8+.45*h),ci*exp(-vec3(1.6,.6,.5)*d)+frAgua(V,zc)*.25,smoothstep(-.02,.34,k));gl_FragColor=vec4(co,1.-smoothstep(.45,1.25,d));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})}
// ---- formas
function frCinta(o){const S=o.s||12,A=o.a||4,P=[],I=[];for(let i=0;i<=S;i++){const t=i/S,w=o.w(t),c=o.c(t);for(let k=0;k<=A;k++){const u=k/A*2-1,on=o.o?o.o(t,u):0,q=o.g||0;P.push(c[0]+(Math.cos(q)*u*w-Math.sin(q)*on),c[1],c[2]+(Math.sin(q)*u*w+Math.cos(q)*on))}
  if(i<S)for(let k=0;k<A;k++){const a=i*(A+1)+k,b=a+A+1;I.push(a,b,a+1,a+1,b,b+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
function frPez(al,an,tail){const S=16,C=10,P=[],I=[];for(let i=0;i<=S;i++){const t=i/S,x=1-1.86*t,f=Math.pow(Math.sin(Math.PI*Math.min(1,.035+.93*Math.pow(t,.72))),.8),h=al*Math.max(f,.16*(t>.5?1:0)),w=an*Math.max(f*(1-.35*t),.05);
   for(let k=0;k<C;k++){const a=k/C*6.2832;P.push(x,Math.sin(a)*h*(Math.sin(a)<0?1.08:1),Math.cos(a)*w)}if(i<S)for(let k=0;k<C;k++){const a=i*C+k,b=i*C+(k+1)%C;I.push(a,b,a+C,b,b+C,a+C)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const h=al,T_=tail,F=[-.8,.05,0,-1.42,T_,0,-1.12,0,0,-.8,-.05,0,-1.12,0,0,-1.42,-T_,0,-.8,.05,0,-1.12,0,0,-.8,-.05,0,
   .3,h*.86,0,-.02,h*1.42,0,-.12,h*.9,0,-.12,h*.9,0,-.02,h*1.42,0,-.5,h*.62,0,-.2,-h*.86,0,-.42,-h*1.22,0,-.58,-h*.5,0,.42,-h*.2,an*.95,.02,-h*.75,an*2.2,.2,-h*.35,an,.42,-h*.2,-an*.95,.2,-h*.35,-an,.02,-h*.75,-an*2.2];
 const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(F,3));f.computeVertexNormals();g.computeVertexNormals();return mergeGeometries([g.toNonIndexed(),f])}
function frGeos(B,K){const R=(()=>{let s=91;return()=>(s=(s*16807)%2147483647)/2147483647})(),{vn3}=FMN,G=(L)=>mergeGeometries(L.map(g=>{const q=g.index?g.toNonIndexed():g;if(q.attributes.uv)q.deleteAttribute('uv');return q}));
 // bolos de granito: bulto redondeado, partido por diaclasas (planos que lo recortan) y con entrantes
 const bolo=(det,sx,pl)=>{const ge=new THREE.IcosahedronGeometry(1,det),pa=ge.attributes.position,PL=[];for(let k=0;k<pl;k++){const u=R()*2-1,a=R()*6.28,q=Math.sqrt(1-u*u);PL.push([Math.cos(a)*q,u*.8,Math.sin(a)*q,.62+R()*.25])}
  for(let q=0;q<pa.count;q++){let x=pa.getX(q),y=pa.getY(q),z=pa.getZ(q);const f=.74+.52*vn3(x*1.2+sx,y*1.2,z*1.2)+.16*vn3(x*3+sx,y*3,z*3)-.10*Math.pow(1-Math.abs(vn3(x*2.1,y*2.1+sx,z*2.1)*2-1),6)+.05*vn3(x*7,y*7,z*7+sx);x*=f;y*=f;z*=f;
   for(const p of PL){const d=x*p[0]+y*p[1]+z*p[2]-p[3];if(d>0){x-=p[0]*d*.86;y-=p[1]*d*.86;z-=p[2]*d*.86}}pa.setXYZ(q,x,y<-.3?-.3+(y+.3)*.3:y,z)}
  ge.deleteAttribute('uv');ge.computeVertexNormals();fmSuaviza(ge);return ge};
 K.frB=[0,1,2,3,4,5].map(i=>bolo(10,i*3.7+1.3,5));K.frb=[0,1,2].map(i=>bolo(5,i*5.1+9,4));K.canto=bolo(2,4.4,2);
 // laminaria: tallo y fronda en cintas onduladas, más ancha por el medio
 const lam=(n,ab,an,sg)=>{const L=[frCinta({s:4,a:1,g:.4,w:()=>.0055,c:t=>[0,t*.3,0]}),frCinta({s:4,a:1,g:2,w:()=>.0055,c:t=>[0,t*.3,0]})];for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,f=R()*6,l=.62+.12*R()-.12*u*u;
   L.push(frCinta({s:sg,a:4,g:u*.7+R()*.5,w:t=>an*Math.pow(Math.sin(Math.PI*Math.min(.97,.06+t*.93)),.7)+.002,c:t=>[u*ab*Math.sin(t*1.9)+.03*Math.sin(t*5+f),.28+t*l-.05*u*u*t,.05*Math.sin(t*4+f)*t+u*u*.05*t],o:(t,v)=>(Math.sin(t*17+f+v*1.5)*v*v*.028+Math.sin(t*9+f)*.012)*(t+.2)}))}return G(L)};
 K.frLam=[lam(7,.17,.022,13),lam(1,0,.062,22)];
 // mata de alga corta (roja, parda o lechuga de mar)
 {const L=[];for(let i=0;i<15;i++){const a=i*2.4,r=.12+.5*R(),h=.45+.55*R(),f=R()*6;L.push(frCinta({s:6,a:1,g:a+1.57+R()*1.5,w:t=>.022+.045*t*(1.25-t),c:t=>[Math.cos(a)*(.05+r*t*t)+.05*Math.sin(t*7+f),t*h*(1-.18*t*t),Math.sin(a)*(.05+r*t*t)+.05*Math.cos(t*6+f)]}))}K.frMata=G(L)}
 // gorgonia: abanico de ramas en un plano
 {const L=[],ra=(x,y,a,l,w,n)=>{const X=x+Math.sin(a)*l,Y=y+Math.cos(a)*l,z0=(R()-.5)*.05,c=new THREE.CylinderGeometry(w*.72,w,l*1.06,n?4:3,1,true);c.translate(0,l/2,0);c.rotateZ(-a);c.translate(x,y,z0*.3);L.push(c);if(n<=0)return;const k=n>3?3:2;for(let i=0;i<k;i++)ra(X,Y,a+(i-(k-1)/2)*.62+(R()-.5)*.35-a*.12,l*(.74+R()*.16),w*.74,n-1)};ra(0,0,0,.2,.024,5);K.frGor=G(L)}
 // esponja de tubos
 {const L=[];for(let i=0;i<6;i++){const a=i*2.4,r=i?.38+.12*R():0,h=.6+.6*R(),w=.16+.08*R();const g=new THREE.LatheGeometry([[w*1.15,0],[w*.95,h*.3],[w*1.2,h*.75],[w,h],[w*.72,h*1.01],[w*.55,h*.7]].map(p=>new THREE.Vector2(...p)),10);g.rotateZ(-Math.cos(a)*.25*(i?1:0));g.rotateX(Math.sin(a)*.25*(i?1:0));g.translate(Math.cos(a)*r,-.05,Math.sin(a)*r);L.push(g)}K.frEsp=G(L)}
 // medusa: campana, reborde y brazos rizados
 {const L=[new THREE.LatheGeometry([[0,.78],[.3,.75],[.62,.58],[.86,.3],[.98,.04],[.93,-.04],[.8,.06],[.5,.3],[0,.4]].map(p=>new THREE.Vector2(...p)),28)];
  for(let i=0;i<8;i++){const a=i*.785;L.push(frCinta({s:12,a:2,g:a,w:t=>.13*(1-t)*(1+.4*Math.sin(t*30))+.01,c:t=>[Math.cos(a)*.24*(1-t*.4),.2-t*1.9,Math.sin(a)*.24*(1-t*.4)],o:(t,v)=>Math.sin(t*24+i)*v*.09}))}
  for(let i=0;i<20;i++){const a=i*.314;L.push(frCinta({s:8,a:1,g:a,w:()=>.006,c:t=>[Math.cos(a)*(.93-.1*t),-t*(1.2+.5*Math.sin(i*7)),Math.sin(a)*(.93-.1*t)]}))}K.frMed=G(L)}
 K.frSar=frPez(.235,.13,.34);K.frSrg=frPez(.44,.16,.36);
 const M=(k,o)=>frMat(B,k,o),D=THREE.DoubleSide;K.mAlga=M('alga',{side:D,roughness:.95,envMapIntensity:.25});K.mGor=M('alga',{side:D,roughness:.95,envMapIntensity:.25,duro:.25});K.mVida=M('vida',{roughness:.8,side:D});K.mPez=M('pez',{roughness:.28,metalness:.35,side:D});K.mSrg=M('sargo',{roughness:.35,metalness:.25,side:D});K.mMed=M('medusa',{roughness:.4});
 K.mMad=M('pecio',{color:0x4a3626});K.mHie=M('pecio',{color:0x5b3a26,roughness:.8})}
// el motor nuevo comparte el shader entre todas las matas iguales y no se le puede pedir la matriz de cada una sin que se mezclen (salían
// hojas estiradísimas): cada grupo lleva su copia de la forma con el sitio y el alto de cada planta en un atributo (aI)
function frClon(ge,m,n){if(!FR.gpu()||m.userData.fr!=='alga')return ge;const g=ge.clone();g.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*4),4));return g}
function frCierra(T){T.g.traverse(o=>{const a=o.isInstancedMesh&&o.geometry.attributes.aI;if(!a)return;T.own.push(o.geometry);const e=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const k=i*16;a.setXYZW(i,e[k+12],e[k+13],e[k+14],Math.hypot(e[k+4],e[k+5],e[k+6]))}})}
// alrededor de un pecio el fondo es llano (0 = en el pecio, 1 = lejos)
FR.llano=(x,y)=>{let k=1;for(const p of FR.pecios){const d=Math.hypot(p[0]-x,p[1]-y);if(d<.6)k=Math.min(k,.12+.88*FMN.ss(d,.3,.6))}return k};
const frLejosPecio=(x,y)=>FR.pecios.every(p=>Math.hypot(p[0]-x,p[1]-y)>.34);
// ---- un cuadrado: bolos y arrecifes (devuelve en ROC lo que usan pulpos, erizos y estrellas)
function frRocas(B,K,X){const{g,ROC,r,sitio,prof,roc,WY,enAgua,inst,du,TS,x0,y0}=X,ig=Math.floor(r()*6),ip=Math.floor(r()*3),A=[inst(K.frB[ig],K.roca,24),inst(K.frB[(ig+1+Math.floor(r()*5))%6],K.roca,24),inst(K.frb[ip],K.roca,60)],cc=new THREE.Color();
 const pon=(x,y,s,al,k,dz)=>{if(!enAgua(x,y)||!frLejosPecio(x,y))return;const z=B.hB(x,y),pr=WY-z;let sy=s*al;sy=Math.min(sy,(pr-.03)*.95);if(sy<s*.15)return;const im=A[k];if(im.count>=im.instanceMatrix.count)return;
   du.position.set(x,z+sy*(.12+(dz||0)),y);du.rotation.set((r()-.5)*.5,r()*6.28,(r()-.5)*.5);du.scale.set(s*(.85+r()*.5),sy,s*(.85+r()*.5));du.updateMatrix();const i=im.count++;im.setMatrixAt(i,du.matrix);const t=.82+r()*.36;im.setColorAt(i,cc.setRGB(t,t*(.95+r()*.06),t*(.9+r()*.1)));
   ROC.push({x,y,z:du.position.y+sy*.75,r:s,sy,cy:du.position.y,g:k<2})};
 const c=[x0+TS*(.3+.4*r()),y0+TS*(.3+.4*r())],rq=enAgua(...c)?roc(...c):0,pc=enAgua(...c)?prof(...c):0;
 // arrecife: un grupo de bolos grandes apoyados unos en otros, con pasillos
 if(rq>.3&&pc>.09||r()<.16&&pc>.16){const n=4+Math.floor(r()*6),a0=r()*6.28,E=.6+r()*.6;for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,x=c[0]+Math.cos(a0)*t*.17+(r()-.5)*.09,y=c[1]+Math.sin(a0)*t*.17+(r()-.5)*.09,s=(.05+r()*.06)*(1.15-.5*Math.abs(t));pon(x,y,s*1.05,(.75+r()*1.0)*E,i&1,r()*.12)}}
 for(let k=0;k<8;k++){const p=sitio((x,y)=>r()<.12+roc(x,y)*.9);if(p)pon(p[0],p[1],.018+Math.pow(r(),2.2)*.07,.55+r()*.45,k&1)}
 const ns=ROC.length;for(let k=0;k<46;k++){let x,y;if(ns&&r()<.72){const o=ROC[Math.floor(r()*ns)],a=r()*6.28,d=o.r*(.85+r()*.9);x=o.x+Math.cos(a)*d;y=o.y+Math.sin(a)*d}else{const p=sitio((x,y)=>r()<.2+roc(x,y));if(!p)continue;[x,y]=p}pon(x,y,.004+Math.pow(r(),2.4)*.02,.5+r()*.4,2)}
 ROC.length=Math.min(ROC.length,ns);   // las piedras pequeñas no cuentan para poner cosas encima
 for(const im of A)if(im.count){im.castShadow=im.receiveShadow=true;g.add(im)}}
// ---- un cuadrado: lo que crece
function frFlora(B,K,X){const{g,ROC,r,sitio,prof,roc,WY,inst,du,x0,y0,TS}=X,cc=new THREE.Color(),GR=ROC.filter(o=>o.g),{fbm,ss}=FMN;if(!GR.length)return;
 const sobre=(o,bajo)=>{const a=r()*6.28,e=bajo?.15+r()*.7:.55+r()*.95,ce=Math.cos(e)*o.r*.86,x=o.x+Math.cos(a)*ce,y=o.y+Math.sin(a)*ce,z=o.cy+Math.sin(e)*o.sy*.80;return[x,y,Math.max(z,B.hB(x,y)),a,e]};
 const pl=(im,o,h,incl,col,bajo)=>{if(im.count>=im.instanceMatrix.count)return;const[x,y,z,a,e]=sobre(o,bajo),pr=WY-z;h=Math.min(h,pr*.82);if(h<.004||pr<.03)return;const t=incl*Math.cos(e);du.position.set(x,z-h*.03,y);du.rotation.set(0,0,0);du.rotateOnWorldAxis(FR.ejeY,r()*6.28);du.rotateOnWorldAxis(FR.eje.set(Math.sin(a),0,-Math.cos(a)),t);du.scale.setScalar(h);du.updateMatrix();const i=im.count++;im.setMatrixAt(i,du.matrix);im.setColorAt(i,col(cc))};
 const cx=x0+TS/2,cy=y0+TS/2,bos=ss(fbm(cx*.9+31,cy*.9-12,2),.42,.6),mete=im=>{if(im.count){im.receiveShadow=true;g.add(im)}};
 // bosque de laminarias
 {const n=Math.round(8+58*bos),L=[inst(K.frLam[0],K.mAlga,n),inst(K.frLam[1],K.mAlga,n)],H=GR.filter(o=>WY-o.z>.05&&WY-o.z<.33);if(H.length)for(let k=0;k<n;k++)pl(L[r()<.62?0:1],H[Math.floor(Math.pow(r(),1.4)*H.length)],.07+r()*.11,.35,c=>c.setRGB(.13+r()*.08,.08+r()*.045,.012+r()*.01));L.forEach(i=>{i.castShadow=true;mete(i)})}
 {const im=inst(K.frMata,K.mAlga,64);for(let k=0;k<64;k++){const o=GR[Math.floor(r()*GR.length)],u=r(),hd=WY-o.z;if(hd>.3&&r()<.7)continue;pl(im,o,.008+r()*.017,.9,c=>u<.42?c.setRGB(.17+r()*.09,.022,.035+r()*.02):u<.8?c.setRGB(.10+r()*.05,.08+r()*.03,.016):c.setRGB(.05,.16+r()*.07,.022),r()<.5)}mete(im)}
 {const im=inst(K.frGor,K.mGor,9);for(let k=0;k<9;k++){const o=GR[Math.floor(r()*GR.length)],u=r();if(WY-o.z<.13)continue;pl(im,o,.028+r()*.035,.8,c=>u<.35?c.setRGB(.55,.28,.03):u<.6?c.setRGB(.42,.05,.13):u<.85?c.setRGB(.50,.13,.03):c.setRGB(.42,.38,.33),true)}mete(im)}
 {const im=inst(K.frEsp,K.mVida,7);for(let k=0;k<7;k++){const o=GR[Math.floor(r()*GR.length)],u=r();pl(im,o,.007+r()*.010,1,c=>u<.55?c.setRGB(.50,.16,.03):u<.92?c.setRGB(.50,.34,.07):c.setRGB(.24,.12,.22),true)}mete(im)}}
FR.eje=new THREE.Vector3();FR.ejeY=new THREE.Vector3(0,1,0);
// ---- pecio: lo que queda de un galeón (cuadernas, quilla, tablas, palo caído, cañones y ancla)
function frPecio(B,x,y,ry){const K=B.K,g=new THREE.Group(),L=[],H=[];let s=Math.abs(Math.round(x*97+ry*31))+5;   // siempre positivo: con x negativa el azar salía negativo y el pecio no se montaba
 const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<6;i++)r();
 const LA=.56,MG=.085,AL=.105,sec=u=>{const e=Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.6)),.7);return MG*(.12+.88*e)},qui=u=>.022*Math.pow(Math.abs(u),3),pt=(u,t,l)=>new THREE.Vector3(u*LA/2,qui(u)+AL*(1+.35*u*u)*Math.pow(t,1.5),l*sec(u)*Math.pow(Math.sin(Math.min(1,t*1.12)*1.57),.62));
 const viga=(P,w,h)=>{const c=new THREE.CatmullRomCurve3(P),q=new THREE.TubeGeometry(c,Math.max(3,P.length*2),w,5,false);L.push(q)};
 const caja=(a,b,c,p,ro)=>{const q=new THREE.BoxGeometry(a,b,c,Math.max(1,Math.round(a/.03)),1,1);if(ro)q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...ro)));q.translate(...p);return q};
 {const P=[];for(let i=0;i<=16;i++){const u=i/8-1;P.push(new THREE.Vector3(u*LA/2,qui(u)-.002,0))}viga(P,.0055)}
 for(let i=0;i<27;i++){const u=-.95+i*1.9/26;for(const l of[-1,1]){const fin=l<0?.62+.38*r():.3+.55*r()*(1-.4*Math.abs(u+.2)),P=[];for(let k=0;k<=6;k++)P.push(pt(u,k/6*fin,l));viga(P,.0031+.0008*r())}}
 for(const l of[-1,1])for(let f=1;f<9;f++){const t=f/9.5;let i=0;while(i<20){const n=2+Math.floor(r()*5);if(t<(l<0?.62:.3)&&r()<(l<0?.8:.6)*(1.15-t*.6)){const P=[];for(let k=0;k<=n;k++){const u=-.95+(i+k)*1.9/20;if(u>.95)break;P.push(pt(u,t,l).multiply(FR.eje.set(1,1,1.05)))}
     if(P.length>2){const c=new THREE.CatmullRomCurve3(P),S=P.length*2,V=[],I=[];for(let k=0;k<=S;k++){const p=c.getPoint(k/S),h=.0048;for(const[dy,dz]of[[-h,0],[h,.002*l],[h,-.002*l],[-h,-.003*l]])V.push(p.x,p.y+dy,p.z+dz);if(k<S)for(let e=0;e<4;e++){const a=k*4+e,b=k*4+(e+1)%4;I.push(a,b,a+4,b,b+4,a+4)}}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(V,3));q.setIndex(I);q.computeVertexNormals();L.push(q)}}i+=n}}
 for(let i=0;i<7;i++){const u=-.7+i*.2+.03*r();if(r()<.75){const a=pt(u,.62,-1),b=pt(u,.62,1);viga([a,a.clone().lerp(b,.5).add(new THREE.Vector3(0,.004,0)),a.clone().lerp(b,.55+.4*r())],.0035)}}
 {const p=new THREE.CylinderGeometry(.0045,.0085,.40,9,6);p.rotateZ(1.43);p.rotateY(.5);p.translate(.05,.045,.07);L.push(p);const q=new THREE.CylinderGeometry(.0095,.011,.10,9,3);q.rotateZ(.12);q.translate(-.04,.06,0);L.push(q);viga([new THREE.Vector3(LA/2,.02,0),new THREE.Vector3(LA/2+.03,.07,0),new THREE.Vector3(LA/2+.075,.11,0)],.006)}
 for(let i=0;i<9;i++)L.push(caja(.05+.08*r(),.003,.010,[(r()-.5)*LA*1.2,.004+.006*r(),(r()<.5?-1:1)*(MG+.03+.09*r())],[r()*.3,r()*6,r()*.2]));
 const can=(px,py,pz,a,e)=>{const c=new THREE.LatheGeometry([[0,0],[.0048,0],[.0062,.003],[.0056,.012],[.0050,.013],[.0044,.030],[.0036,.044],[.0050,.047],[.0046,.050],[.0022,.050],[.0020,.03]].map(p=>new THREE.Vector2(...p)),12);c.rotateZ(1.57+e);c.rotateY(a);c.translate(px,py,pz);H.push(c)};
 for(let i=0;i<5;i++)can(-.18+i*.075,.046,-.045,1.57+(r()-.5)*.5,.05);for(let i=0;i<6;i++)can((r()-.5)*LA*1.1,.007,(r()<.5?-1:1)*(MG+.03+.1*r()),r()*6,(r()-.5)*.2);
 {const A=[new THREE.CylinderGeometry(.0022,.003,.075,7),new THREE.TorusGeometry(.03,.0027,6,16,2.2),new THREE.TorusGeometry(.007,.0014,6,14),new THREE.CylinderGeometry(.0026,.0026,.05,6)];A[1].rotateZ(-1.1-1.57);A[1].translate(0,-.008,0);A[2].translate(0,.045,0);A[3].rotateX(1.57);A[3].translate(0,.032,0);const q=mergeGeometries(A.map(a=>{const b=a.toNonIndexed();return b}));q.rotateX(.95);q.rotateY(.8);q.translate(LA*.62,.034,.085);H.push(q)}
 const une=(L,m)=>{const q=new THREE.Mesh(mergeGeometries(L.map(a=>{const b=a.index?a.toNonIndexed():a;if(b.attributes.uv)b.deleteAttribute('uv');return b})),m);q.castShadow=q.receiveShadow=true;g.add(q)};une(L,K.mMad);une(H,K.mHie);
 const e=.12,hx=(B.hB(x+Math.cos(ry)*e,y-Math.sin(ry)*e)-B.hB(x-Math.cos(ry)*e,y+Math.sin(ry)*e))/(2*e);g.rotation.order='YZX';g.rotation.set(-.24,ry,Math.atan(hx));g.position.set(x,B.hB(x,y)-.021,y);return g}
// ---- peces y medusas
function frFauna(B,G){const K=B.K,WY=B.WY,rn=Math.random,cc=new THREE.Color(),mk=(ge,m,n)=>{const im=new THREE.InstancedMesh(ge,m,n);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;ge.setAttribute('aL',new THREE.InstancedBufferAttribute(new Float32Array(n*3),3));if(FR.gpu())ge.setAttribute('aD',new THREE.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));G.add(im);return im},lom=(im,i,c)=>im.geometry.attributes.aL.setXYZ(i,c.r,c.g,c.b),F=B.fauna={du:new THREE.Object3D(),n:0};
 const NS=560,NJ=130,NG=22;F.bola={im:mk(K.frSar,K.mPez,NS+NJ),c:null,L:[]};
 for(let i=0;i<NS+NJ;i++){const j=i>=NS;F.bola.L.push({j,a:rn()*6.28,r:.22+.78*Math.sqrt(rn()),h:rn()*2-1,w:.75+rn()*.5,ph:rn()*6.28,s:j?.0088+rn()*.003:.0062+rn()*.0018,o:[(rn()-.5)*.34,(rn()-.5)*.07,(rn()-.5)*.12],pa:0});lom(F.bola.im,i,j?cc.setRGB(.10,.20,.16+rn()*.05):cc.setRGB(.04+rn()*.03,.14+rn()*.05,.22+rn()*.06))}
 F.srg={im:mk(K.frSrg,K.mSrg,NG),L:[]};for(let i=0;i<NG;i++){const mar=i>14;F.srg.L.push({x:0,y:0,z:0,ph:rn()*6.28,R:.05+rn()*.13,w:(rn()<.5?1:-1)*(.25+rn()*.3),s:mar?.011+rn()*.004:.012+rn()*.007,ok:false});lom(F.srg.im,i,mar?cc.setRGB(.42,.20,.06):cc.setRGB(.42,.44,.42))}
 F.med=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(K.frMed,K.mMed);m.frustumCulled=false;m.renderOrder=3;m.scale.setScalar(.012+rn()*.022);m.userData={ph:rn()*6.28,ok:false};G.add(m);F.med.push(m)}
 F.pec=new Map()}
// hacia dónde queda el costado de cada pez (para que coleen de lado en el motor nuevo)
function frCosta(im,i,a,s){const d=im.geometry.attributes.aD;if(d)d.setXYZ(i,-Math.sin(a)*s,0,Math.cos(a)*s)}
function frSitio(B,d0,d1,pm){for(let q=0;q<14;q++){const a=Math.random()*6.28,d=d0+Math.random()*(d1-d0),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(cell(x,y).t===0){const h=B.hB(x,y);if(B.WY-h>pm)return[x,y,h]}}return null}
function frTick(dt){const B=BUC,F=B.fauna;if(!F)return;const t=B.uT.value,du=F.du,WY=B.WY,pz=P.z||0;FR.sol();dt=Math.min(dt,.05);
 // bola de sardinas que gira; se aparta de ti y se abre
 {const Q=F.bola,L=Q.L;if(!Q.c||Math.hypot(Q.c[0]-P.x,Q.c[1]-P.y)>1.05){const s=frSitio(B,Q.c?.6:.3,Q.c?.85:.42,.14);if(s)Q.c=[s[0],s[1],0,s[2]];else if(!Q.c)Q.c=[P.x,P.y,0,B.hB(P.x,P.y)];Q.v=Math.random()*6.28}
  const c=Q.c;Q.v+=Math.sin(t*.13)*.12*dt;const nx=c[0]+Math.cos(Q.v)*.014*dt,ny=c[1]+Math.sin(Q.v)*.014*dt;if(cell(nx,ny).t===0){c[0]=nx;c[1]=ny}else Q.v+=1.2*dt;c[3]=B.hB(c[0],c[1]);
  const al=WY-c[3],H=Math.min(.10,al*.36),R0=.115+.02*Math.sin(t*.31),cz=c[3]+al*.54+Math.sin(t*.23)*.012,dn=Math.hypot(c[0]-P.x,c[1]-P.y),tt=t*.09;let ab=MODO==='nado'?Math.max(0,1-dn/.22):0;Q.ab=(Q.ab||0)+(ab-(Q.ab||0))*Math.min(1,dt*1.5);
  const jx=c[0]+Math.sin(tt)*.42,jy=c[1]+Math.sin(tt*2)*.22,jd=Math.atan2(Math.cos(tt*2)*.44,Math.cos(tt)*.42),jc=Math.cos(jd),js=Math.sin(jd),jh=cell(jx,jy).t===0?B.hB(jx,jy):WY-.1,jz=Math.max(jh+.05,Math.min(WY-.04,cz+.03*Math.sin(tt*3)));
  for(let i=0;i<L.length;i++){const f=L[i];let x,y,z,a,pi=0;
   if(f.j){const o=f.o;x=jx+o[0]*jc-o[2]*js+Math.sin(t*.9+f.ph)*.005;y=jy+o[0]*js+o[2]*jc+Math.cos(t*.8+f.ph)*.005;z=jz+o[1]*Math.min(1,al*3)+Math.sin(t*1.3+f.ph)*.003;a=jd+Math.sin(t*.7+f.ph)*.12}
   else{f.a+=f.w*dt*(.55+.9*Q.ab)/(.45+f.r*.55);const k=Math.sqrt(Math.max(.08,1-f.h*f.h*.85)),rr=R0*(f.r*k+.9*Q.ab)*(1+.12*Math.sin(f.a*2+t*.5+f.h*3)),in_=.35*Math.sin(t*.4+f.h*2.2);x=c[0]+Math.cos(f.a)*rr;y=c[1]+Math.sin(f.a)*rr;z=cz+f.h*H*(1-.35*Q.ab)+Math.sin(f.a+t*.37)*.012+Math.sin(t*1.9+f.ph)*.002;a=f.a+1.57+in_*.4;pi=Math.cos(f.a+t*.37)*.12}
   const ex=x-P.x,ey=y-P.y,ez=z-pz,d=Math.hypot(ex,ey,ez);if(d<.085){const q=(.085-d)/Math.max(d,.01);x+=ex*q;y+=ey*q;z+=ez*q*.6}
   z=Math.max((f.j?jh:c[3])+.012,Math.min(WY-.012,z));du.position.set(x,z,y);du.rotation.set(Math.sin(t*1.1+f.ph)*.16,-a,pi);du.scale.setScalar(f.s);du.updateMatrix();Q.im.setMatrixAt(i,du.matrix);frCosta(Q.im,i,a,f.s)}Q.im.instanceMatrix.needsUpdate=true;if(Q.im.geometry.attributes.aD)Q.im.geometry.attributes.aD.needsUpdate=true}
 // sargos (rayados) y maragotas junto a las rocas
 {const Q=F.srg;Q.L.forEach((f,i)=>{if(!f.ok||Math.hypot(f.x-P.x,f.y-P.y)>.95){const s=frSitio(B,f.ok?.55:.12,.85,.07);if(!s){du.scale.setScalar(0);du.updateMatrix();Q.im.setMatrixAt(i,du.matrix);return}f.x=s[0];f.y=s[1];f.al=.02+Math.random()*.07;f.h=null;f.ok=true}
   const a=t*f.w*.55+f.ph;let x=f.x+Math.cos(a)*f.R,y=f.y+Math.sin(a)*f.R*.7;if((F.n+i)%6===0||f.h==null)f.hn=B.hB(x,y);f.h=f.h==null?f.hn:f.h+(f.hn-f.h)*Math.min(1,dt*3);let z=Math.min(WY-.015,f.h+f.al+Math.sin(t*.5+f.ph)*.006);
   const ex=x-P.x,ey=y-P.y,d=Math.hypot(ex,ey,z-pz);if(d<.08){const q=(.08-d)/Math.max(d,.01);x+=ex*q;y+=ey*q}const rb=Math.atan2(Math.cos(a)*.7*Math.sign(f.w),-Math.sin(a)*Math.sign(f.w));frCosta(Q.im,i,rb,f.s);du.position.set(x,z,y);du.rotation.set(0,-rb,Math.sin(t*.8+f.ph)*.06);du.scale.setScalar(f.s);du.updateMatrix();Q.im.setMatrixAt(i,du.matrix)});Q.im.instanceMatrix.needsUpdate=true;if(Q.im.geometry.attributes.aD)Q.im.geometry.attributes.aD.needsUpdate=true}
 for(const m of F.med){const u=m.userData;if(!u.ok||Math.hypot(m.position.x-P.x,m.position.z-P.y)>1){const s=frSitio(B,u.ok?.5:.2,.85,.12);if(!s){m.visible=false;continue}m.visible=true;u.ok=true;u.b=s[2]+(WY-s[2])*(.45+Math.random()*.35);m.position.set(s[0],u.b,s[1])}
  m.position.y=Math.min(WY-.045,u.b+Math.sin(t*.16+u.ph)*.025);m.position.x+=Math.cos(u.ph)*.004*dt;m.position.z+=Math.sin(u.ph)*.004*dt;m.rotation.set(Math.sin(t*.3+u.ph)*.22,u.ph,Math.cos(t*.23+u.ph)*.22)}
 // pecios: se montan al acercarse
 if(F.n++%30===0)FR.pecios.forEach((p,i)=>{const d=Math.hypot(p[0]-P.x,p[1]-P.y),g=F.pec.get(i);if(d<2&&!g&&cell(p[0],p[1]).t===0){const q=frPecio(B,...p);F.pec.set(i,q);B.W.add(q)}else if(d>2.6&&g){B.W.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});F.pec.delete(i)}});
 // las rocas grandes ya no se atraviesan
 if(MODO==='nado'){const ts=B.TS,ix=Math.floor(P.x/ts),iy=Math.floor(P.y/ts);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const T=B.tiles.get((ix+i)+','+(iy+j));if(!T||!T.roc)continue;for(const o of T.roc){const dx=P.x-o.x,dy=P.y-o.y,R=o.r*.86+.012,V=o.sy*.8+.012;if(Math.abs(dx)>R||Math.abs(dy)>R)continue;const dz=(P.z||0)-o.cy,q=Math.sqrt((dx*dx+dy*dy)/(R*R)+dz*dz/(V*V));
    if(q<1&&q>.01){const k=(1/q-1)*Math.min(1,dt*9),x=P.x+dx*k,y=P.y+dy*k;if(cell(x,y).t===0){P.x=x;P.y=y}P.z=Math.min(WY-.02,(P.z||0)+Math.max(0,dz)*k+.02*dt)}}}}}
// ---------- fin de fondoreal.js
