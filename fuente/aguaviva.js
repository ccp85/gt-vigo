// ---------- agua viva: mar abierto, orilla y piscina (aguaviva.js)
// Tres aguas distintas. El mar abierto y la orilla van dentro del propio sombreado del mar (edit_aguaviva.py lo cambia en
// aguaSamil y en gpuAgua); aquí está el agua de las piscinas: aguaPisc(malla,{libre:1}).
// Piscina: el rayo de la vista se refracta en la superficie y llega al fondo o a las paredes de verdad (se ve el vaso, con
// su gresite, la cenefa en la línea de flotación y las calles pintadas si es larga), el agua se come el rojo según los metros
// que recorre, las cáusticas bailan en el fondo, la superficie solo tiene rizos pequeños y refleja el cielo, y de noche se
// enciende por dentro. El vaso de cada piscina se mide en la propia malla (rectángulo o redonda).
// ?aguaviva=0 o window.__AGV_OFF=true antes de cargar: el agua de piscina de antes.
window.__AGV=window.__AGV||{off:!!window.__AGV_OFF||/[?&]aguaviva=0/.test(location.search),n:0,mat:null};
// mide cada piscina de la malla: centro, medio largo, medio ancho, giro y si es redonda; lo guarda por vértice (en el mundo)
function aguaPiscMide(me,libre){me.updateMatrix();const g=me.geometry.index?me.geometry.toNonIndexed():me.geometry.clone(),P=g.attributes.position,n=P.count,v=new THREE.Vector3(),X=[],Z=[],id=new Int32Array(n),pa=[],mapa=new Map();
 const raiz=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i};
 for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(me.matrix);X.push(v.x);Z.push(v.z);const k=Math.round(v.x*5e4)+'_'+Math.round(v.z*5e4);if(!mapa.has(k)){mapa.set(k,pa.length);pa.push(pa.length)}id[i]=mapa.get(k)}
 for(let i=0;i<n;i+=3){const a=raiz(id[i]);pa[raiz(id[i+1])]=a;pa[raiz(id[i+2])]=raiz(a)}
 const G=new Map();for(let i=0;i<n;i++){const r=raiz(id[i]);if(!G.has(r))G.set(r,[]);G.get(r).push(i)}
 const A=new Float32Array(n*4),B=new Float32Array(n*4);
 for(const L of G.values()){let best=null;const pru=c=>{const co=Math.cos(c),si=Math.sin(c);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const i of L){const u=X[i]*co+Z[i]*si,w=-X[i]*si+Z[i]*co;a0=Math.min(a0,u);a1=Math.max(a1,u);b0=Math.min(b0,w);b1=Math.max(b1,w)}
   const ar=(a1-a0)*(b1-b0);if(!best||ar<best.ar*.9995)best={ar,co,si,a0,a1,b0,b1}};
  pru(0);for(let q=0;q<L.length;q+=3)for(let e=0;e<3;e++){const i=L[q+e],j=L[q+(e+1)%3],dx=X[j]-X[i],dz=Z[j]-Z[i];if(dx*dx+dz*dz>1e-9)pru(Math.atan2(dz,dx))}
  let{co,si,a0,a1,b0,b1,ar}=best;let S=0;for(let q=0;q<L.length;q+=3){const[i,j,k]=[L[q],L[q+1],L[q+2]];S+=Math.max(0,((Z[j]-Z[i])*(X[k]-X[i])-(X[j]-X[i])*(Z[k]-Z[i]))/2)}
  let hu=(a1-a0)/2,hv=(b1-b0)/2;const cu=(a0+a1)/2,cv=(b0+b1)/2;const cx=cu*co-cv*si,cz=cu*si+cv*co;if(hv>hu){[hu,hv]=[hv,hu];[co,si]=[-si,co]}
  const red=ar>0&&S/ar<.86;for(const i of L){A.set([cx,cz,hu,hv],i*4);B.set([co,si,libre?2:red?1:0,hu*2/.0139],i*4)}}
 g.setAttribute('aPr',new THREE.BufferAttribute(A,4));g.setAttribute('aPg',new THREE.BufferAttribute(B,4));return g}
function aguaPisc(me,o={}){const AV=window.__AGV;if(AV.off||!me||me.userData.avi)return me;
 try{const g=aguaPiscMide(me,!!o.libre),m=AV.mat||(AV.mat=(typeof TSL!=='undefined'&&typeof GT!=='undefined')?aguaPiscTSL():aguaPiscGLSL());
  me.geometry=g;me.material=m;me.userData.avi=1;me.userData.noLote=1;me.castShadow=false;me.receiveShadow=true;AV.n++;try{npReg(me)}catch(e){console.warn('nadopro',e)}}catch(e){AV.err=String(e);console.warn('aguaviva',e)}
 return me}
// ---- motor clásico (GLSL)
function aguaPiscGLSL(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});m.name='agua_piscina';m.userData.noMate=true;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uT:UW.uT,uN:UW.uN,uSun:SKYU.uSun,uZen:SKYU.uZen,uHor:SKYU.uHor});
  sh.vertexShader='attribute vec4 aPr,aPg;varying vec4 vPr,vPg;varying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.0)).xyz;vPr=aPr;vPg=aPg;');
  sh.fragmentShader=`uniform float uT,uN;uniform vec3 uSun,uZen,uHor;varying vec4 vPr,vPg;varying vec3 vWp;vec3 pN;float pLz;
float pH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float pV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pH(i),pH(i+vec2(1,0)),f.x),mix(pH(i+vec2(0,1)),pH(i+vec2(1,1)),f.x),f.y);}
float pC(vec2 u,float t){vec2 p=mod(u*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}
 c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,2.5);}
`+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 pm=(vWp.xz-vPr.xy)/.0139;pm=vec2(dot(pm,vPg.xy),dot(pm,vec2(-vPg.y,vPg.x)));                       // metros en los ejes de la piscina
  vec2 hm=vPr.zw/.0139;float fm=max(length(fwidth(pm)),1e-4);
  vec2 gp=vec2(0.);{float kk=(1.-smoothstep(.12,.9,fm));for(int i=0;i<3;i++){float a=float(i)*2.1+.4,f=1.1+float(i)*1.5;vec2 d=vec2(cos(a),sin(a));vec2 q=pm*f+d*uT*(.55+.25*float(i));float e=.25,n0=pV(q);
    gp+=vec2(pV(q+vec2(e,0.))-n0,pV(q+vec2(0.,e))-n0)/e*(.075-.015*float(i))*kk;}}                             // rizos pequeños, sin oleaje
  pN=normalize(vec3(-(gp.x*vPg.x-gp.y*vPg.y),1.,-(gp.x*vPg.y+gp.y*vPg.x)));
  vec3 V0=normalize(vWp-cameraPosition),rr=refract(V0,pN,.75);vec3 rd=vec3(dot(rr.xz,vPg.xy),min(rr.y,-.2),dot(rr.xz,vec2(-vPg.y,vPg.x)));
  float hondo=clamp(vPg.w*.12,.7,1.9);hondo*=1.+.22*clamp(pm.x/max(hm.x,.1),-1.,1.);                       // más honda hacia un extremo
  float tf=hondo/-rd.y,tw=1e4;
  if(vPg.z<.5){vec2 s=max(hm-pm*sign(rd.xz),0.)/max(abs(rd.xz),1e-4);tw=min(s.x,s.y);}
  else if(vPg.z<1.5){vec2 a=pm/hm,b=rd.xz/hm;float A=max(dot(b,b),1e-5),B=dot(a,b),C=min(dot(a,a)-1.,0.);tw=(-B+sqrt(max(B*B-A*C,0.)))/A;}
  float pared=step(tw,tf),tt=min(tf,tw);vec3 q3=vec3(pm.x,0.,pm.y)+rd*tt;float prf=-q3.y;
  vec2 g2=pared>.5?vec2(abs(q3.x)>hm.x-.02?q3.z:q3.x,q3.y):q3.xz;
  vec2 tl=g2/.15,ft=abs(fract(tl)-.5);float junta=smoothstep(.43,.48,max(ft.x,ft.y))*(1.-smoothstep(.02,.09,fm));
  vec3 vaso=mix(vec3(.34,.62,.72),vec3(.44,.72,.80),pH(floor(tl))*(1.-smoothstep(.03,.12,fm))+.5*(1.-(1.-smoothstep(.03,.12,fm))));vaso=mix(vaso,vec3(.62,.78,.80),junta*.55);
  vaso=mix(vaso,vec3(.05,.20,.42),pared*(1.-smoothstep(.28,.34,prf)));                                            // cenefa azul en la línea de flotación
  if(vPg.w>18.&&pared<.5&&vPg.z<.5){float an=hm.y*2./max(floor(hm.y*2./2.5),1.),l=abs(fract((q3.z+hm.y)/an)-.5)*an;vaso=mix(vaso,vec3(.04,.12,.28),(1.-smoothstep(.12,.12+fm*2.,l))*step(abs(q3.x),hm.x-2.));}   // calles pintadas
  float sol=smoothstep(.02,.35,normalize(uSun).y)*(1.-uN);
  float ca=(pC(q3.xz*.55,uT*.75)*.6+pC(q3.xz*.75+.41,uT*.6+5.)*.45)*(1.-smoothstep(.08,.45,fm));
  vaso*=.80+sol*ca*.75*mix(1.,.45,pared);vaso*=mix(1.,.80,pared);
  vec3 Tp=exp(-vec3(.42,.060,.022)*(tt+prf*.8));                                                             // el agua se come el rojo
  vec3 cp=mix(vec3(.006,.17,.30),vaso,Tp)*mix(vec3(1.),vec3(.72,.98,1.04),.6);
  diffuseColor.rgb=cp;pLz=uN*(.55+.45*exp(-prf*.4));`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  normal=normalize((viewMatrix*vec4(normalize(mix(pN,vec3(0.,1.,0.),.6)),0.)).xyz);`).replace('#include <opaque_fragment>',`{vec3 V=normalize(cameraPosition-vWp);float nv=max(dot(pN,V),0.),F=.02+.98*pow(1.-nv,5.);F=min(F,.8);
   vec3 Rf=reflect(-V,pN);Rf.y=abs(Rf.y);vec3 sky=mix(uHor,uZen,.35+.65*smoothstep(.0,.5,Rf.y))*.82;
   outgoingLight+=diffuseColor.rgb*vec3(.45,.95,1.1)*pLz;                                                   // de noche, focos bajo el agua
   outgoingLight=mix(outgoingLight,sky,F);vec3 Ls=normalize(uSun);float sd=max(dot(Rf,Ls),0.);
   outgoingLight+=mix(vec3(1.,.5,.25),vec3(1.,.95,.86),smoothstep(.05,.4,Ls.y))*(pow(sd,900.)*9.+pow(sd,90.)*.18)*smoothstep(-.02,.12,Ls.y)*(1.-uN);}
  #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'aguapiscina';return m}
// ---- motor nuevo (TSL): el mismo dibujo
function aguaPiscTSL(){GT.ini();const{vec2,vec3,float,normalize,max,min,mix,pow,dot,smoothstep,step,sqrt,exp,abs,clamp,select,length,fwidth,fract,floor,sign,reflect,refract,attribute,varying,positionWorld,cameraPosition,transformNormalToView}=TSL;
 const uT=GT.U(UW.uT),uN=GT.U(UW.uN),uSun=GT.U(SKYU.uSun),uZen=GT.U(SKYU.uZen),uHor=GT.U(SKYU.uHor),A=varying(attribute('aPr','vec4')),B=varying(attribute('aPg','vec4'));
 const ej=B.xy,ek=vec2(B.y.negate(),B.x),w0=positionWorld.xz.sub(A.xy).div(.0139),pm=vec2(dot(w0,ej),dot(w0,ek)).toVar(),hm=A.zw.div(.0139),fm=max(length(fwidth(pm)),1e-4).toVar();
 const kk=smoothstep(.12,.9,fm).oneMinus();let gp=vec2(0,0);for(let i=0;i<3;i++){const a=i*2.1+.4,q=pm.mul(1.1+i*1.5).add(vec2(Math.cos(a),Math.sin(a)).mul(uT).mul(.55+.25*i)).toVar(),e=.25,n0=GT.vn(q).toVar();
  gp=gp.add(vec2(GT.vn(q.add(vec2(e,0))).sub(n0),GT.vn(q.add(vec2(0,e))).sub(n0)).div(e).mul(.075-.015*i).mul(kk))}
 gp=gp.toVar();const gw=ej.mul(gp.x).add(ek.mul(gp.y)),N=normalize(vec3(gw.x.negate(),1,gw.y.negate())).toVar(),V=normalize(cameraPosition.sub(positionWorld)).toVar();
 const rr=refract(V.negate(),N,float(.75)).toVar(),rd=vec3(dot(rr.xz,ej),min(rr.y,-.2),dot(rr.xz,ek)).toVar();
 const hondo=clamp(B.w.mul(.12),.7,1.9).mul(clamp(pm.x.div(max(hm.x,.1)),-1,1).mul(.22).add(1)),tf=hondo.div(rd.y.negate()).toVar();
 const s=max(hm.sub(pm.mul(sign(rd.xz))),0).div(max(abs(rd.xz),1e-4)),tRec=min(s.x,s.y),a_=pm.div(hm),b_=rd.xz.div(hm),qa=max(dot(b_,b_),1e-5),qb=dot(a_,b_),qc=min(dot(a_,a_).sub(1),0),tRed=qb.negate().add(sqrt(max(qb.mul(qb).sub(qa.mul(qc)),0))).div(qa);
 const tw=select(B.z.lessThan(.5),tRec,select(B.z.lessThan(1.5),tRed,float(1e4))).toVar(),esP=tw.lessThanEqual(tf),pared=select(esP,float(1),float(0)).toVar(),tt=min(tf,tw).toVar();
 const q3=vec3(pm.x,0,pm.y).add(rd.mul(tt)).toVar(),prf=q3.y.negate().toVar();
 const g2=select(esP,vec2(select(abs(q3.x).greaterThan(hm.x.sub(.02)),q3.z,q3.x),q3.y),q3.xz),tl=g2.div(.15).toVar(),ft=abs(fract(tl).sub(.5));
 const junta=smoothstep(.43,.48,max(ft.x,ft.y)).mul(smoothstep(.02,.09,fm).oneMinus()),cer=smoothstep(.03,.12,fm).oneMinus();
 let vaso=mix(vec3(.34,.62,.72),vec3(.44,.72,.80),GT.h21(floor(tl)).mul(cer).add(cer.oneMinus().mul(.5)));vaso=mix(vaso,vec3(.62,.78,.80),junta.mul(.55));
 vaso=mix(vaso,vec3(.05,.20,.42),pared.mul(smoothstep(.28,.34,prf).oneMinus()));                              // cenefa azul en la línea de flotación
 const an=hm.y.mul(2).div(max(floor(hm.y.mul(2).div(2.5)),1)),l=abs(fract(q3.z.add(hm.y).div(an)).sub(.5)).mul(an);
 vaso=mix(vaso,vec3(.04,.12,.28),smoothstep(float(.12),fm.mul(2).add(.12),l).oneMinus().mul(step(abs(q3.x),hm.x.sub(2))).mul(step(18,B.w)).mul(pared.oneMinus()).mul(step(B.z,.5)));   // calles pintadas
 const sol=smoothstep(.02,.35,normalize(uSun).y).mul(uN.oneMinus()).mul(GT.U(SKYU.uCov).mul(.85).oneMinus());
 const ca=GT.caus(q3.xz.mul(.55),uT.mul(.75)).mul(.6).add(GT.caus(q3.xz.mul(.75).add(.41),uT.mul(.6).add(5)).mul(.45)).mul(smoothstep(.08,.45,fm).oneMinus());
 vaso=vaso.mul(sol.mul(ca).mul(.75).mul(mix(float(1),float(.45),pared)).add(.80)).mul(mix(float(1),float(.80),pared));
 const Tp=exp(vec3(.42,.060,.022).mul(tt.add(prf.mul(.8))).negate()),cp=mix(vec3(.006,.17,.30),vaso,Tp).mul(mix(vec3(1,1,1),vec3(.72,.98,1.04),.6)).toVar();
 const F=min(pow(max(dot(N,V),0).oneMinus(),5).mul(.98).add(.02),.8),R0=reflect(V.negate(),N),Rf=vec3(R0.x,abs(R0.y),R0.z);
 const sky=mix(uHor,uZen,smoothstep(0,.5,Rf.y).mul(.65).add(.35)).mul(.82),Ls=normalize(uSun),sd=max(dot(Rf,Ls),0);
 const glint=mix(vec3(1,.5,.25),vec3(1,.95,.86),smoothstep(.05,.4,Ls.y)).mul(pow(sd,900).mul(9).add(pow(sd,90).mul(.18))).mul(smoothstep(-.02,.12,Ls.y)).mul(uN.oneMinus());
 const m=new THREE.MeshStandardNodeMaterial({roughness:.5,metalness:0});m.name='agua_piscina';m.userData.noMate=true;m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1;
 m.colorNode=cp.mul(F.oneMinus());m.normalNode=transformNormalToView(normalize(mix(N,vec3(0,1,0),.6)));
 m.emissiveNode=sky.mul(F).add(glint).add(cp.mul(vec3(.45,.95,1.1)).mul(uN.mul(exp(prf.mul(-.4)).mul(.45).add(.55))));return m}
// ---- piscina con vaso y nadador de verdad (la del chalet): solo la superficie, transparente, con rizos, cáusticas y reflejo
// e = lo que mide un metro en el mundo
function aguaSup(me,e){const AV=window.__AGV;if(AV.off||!me||me.userData.avi)return me;
 try{me.material=(typeof TSL!=='undefined'&&typeof GT!=='undefined')?aguaSupTSL(e):aguaSupGLSL(e);me.userData.avi=1;me.userData.noLote=1;me.castShadow=false;AV.n++}catch(err){AV.err=String(err);console.warn('aguaviva',err)}
 return me}
function aguaSupGLSL(e){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:0,transparent:true,depthWrite:false});m.name='agua_superficie';m.userData.noMate=true;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uT:UW.uT,uN:UW.uN,uSun:SKYU.uSun,uZen:SKYU.uZen,uHor:SKYU.uHor,uE:{value:e}});
  sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.0)).xyz;');
  sh.fragmentShader=`uniform float uT,uN,uE;uniform vec3 uSun,uZen,uHor;varying vec3 vWp;vec3 pN;
float pH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float pV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(pH(i),pH(i+vec2(1,0)),f.x),mix(pH(i+vec2(0,1)),pH(i+vec2(1,1)),f.x),f.y);}
float pC(vec2 u,float t){vec2 p=mod(u*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}
 c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,2.5);}
`+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 pm=vWp.xz/uE;float fm=max(length(fwidth(pm)),1e-4);vec2 gp=vec2(0.);{float kk=1.-smoothstep(.12,.9,fm);for(int i=0;i<3;i++){float a=float(i)*2.1+.4,f=1.1+float(i)*1.5;vec2 q=pm*f+vec2(cos(a),sin(a))*uT*(.55+.25*float(i));float n0=pV(q);gp+=vec2(pV(q+vec2(.25,0.))-n0,pV(q+vec2(0.,.25))-n0)*4.*(.075-.015*float(i))*kk;}}
  pN=normalize(vec3(-gp.x,1.,-gp.y));vec3 V0=normalize(vWp-cameraPosition);vec2 q3=pm+V0.xz*.9+gp*.8;
  float sol=smoothstep(.02,.35,normalize(uSun).y)*(1.-uN),ca=(pC(q3*.55,uT*.75)*.6+pC(q3*.75+.41,uT*.6+5.)*.45)*(1.-smoothstep(.08,.45,fm))*sol;
  diffuseColor=vec4(mix(vec3(.03,.34,.46),vec3(.75,.95,.95),clamp(ca*.6,0.,1.)),clamp(.30+.25*(1.-abs(V0.y))+ca*.22,0.,.85));`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  normal=normalize((viewMatrix*vec4(normalize(mix(pN,vec3(0.,1.,0.),.6)),0.)).xyz);`).replace('#include <opaque_fragment>',`{vec3 V=normalize(cameraPosition-vWp);float F=min(.02+.98*pow(1.-max(dot(pN,V),0.),5.),.8);vec3 Rf=reflect(-V,pN);Rf.y=abs(Rf.y);
   vec3 sky=mix(uHor,uZen,.35+.65*smoothstep(.0,.5,Rf.y))*.82,Ls=normalize(uSun);float sd=max(dot(Rf,Ls),0.),al=diffuseColor.a,g=(pow(sd,900.)*9.+pow(sd,90.)*.18)*smoothstep(-.02,.12,Ls.y)*(1.-uN);
   outgoingLight+=vec3(.01,.16,.22)*uN;diffuseColor.a=clamp(al+(1.-al)*F+g,0.,1.);outgoingLight=mix(outgoingLight,sky,F/max(diffuseColor.a,.05))+mix(vec3(1.,.5,.25),vec3(1.,.95,.86),smoothstep(.05,.4,Ls.y))*g;}
  #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'aguasuperficie';return m}
function aguaSupTSL(e){GT.ini();const{vec2,vec3,float,normalize,max,min,mix,pow,dot,smoothstep,abs,clamp,length,fwidth,reflect,positionWorld,cameraPosition,transformNormalToView}=TSL;
 const uT=GT.U(UW.uT),uN=GT.U(UW.uN),uSun=GT.U(SKYU.uSun),uZen=GT.U(SKYU.uZen),uHor=GT.U(SKYU.uHor),pm=positionWorld.xz.div(e).toVar(),fm=max(length(fwidth(pm)),1e-4).toVar(),kk=smoothstep(.12,.9,fm).oneMinus();
 let gp=vec2(0,0);for(let i=0;i<3;i++){const a=i*2.1+.4,q=pm.mul(1.1+i*1.5).add(vec2(Math.cos(a),Math.sin(a)).mul(uT).mul(.55+.25*i)).toVar(),n0=GT.vn(q).toVar();gp=gp.add(vec2(GT.vn(q.add(vec2(.25,0))).sub(n0),GT.vn(q.add(vec2(0,.25))).sub(n0)).mul(4*(.075-.015*i)).mul(kk))}
 gp=gp.toVar();const N=normalize(vec3(gp.x.negate(),1,gp.y.negate())).toVar(),V=normalize(cameraPosition.sub(positionWorld)).toVar(),q3=pm.sub(V.xz.mul(.9)).add(gp.mul(.8)).toVar();
 const Ls=normalize(uSun),sol=smoothstep(.02,.35,Ls.y).mul(uN.oneMinus()),ca=GT.caus(q3.mul(.55),uT.mul(.75)).mul(.6).add(GT.caus(q3.mul(.75).add(.41),uT.mul(.6).add(5)).mul(.45)).mul(smoothstep(.08,.45,fm).oneMinus()).mul(sol).toVar();
 const al=clamp(abs(V.y).oneMinus().mul(.25).add(.30).add(ca.mul(.22)),0,.85),F=min(pow(max(dot(N,V),0).oneMinus(),5).mul(.98).add(.02),.8),R0=reflect(V.negate(),N),Rf=vec3(R0.x,abs(R0.y),R0.z);
 const sky=mix(uHor,uZen,smoothstep(0,.5,Rf.y).mul(.65).add(.35)).mul(.82),sd=max(dot(Rf,Ls),0),g=pow(sd,900).mul(9).add(pow(sd,90).mul(.18)).mul(smoothstep(-.02,.12,Ls.y)).mul(uN.oneMinus());
 const at=clamp(al.add(al.oneMinus().mul(F)).add(g),0,1).toVar(),k=F.div(max(at,.05));
 const m=new THREE.MeshStandardNodeMaterial({roughness:.5,metalness:0});m.name='agua_superficie';m.userData.noMate=true;m.transparent=true;m.depthWrite=false;
 m.colorNode=mix(vec3(.03,.34,.46),vec3(.75,.95,.95),clamp(ca.mul(.6),0,1)).mul(k.oneMinus());m.opacityNode=at;m.normalNode=transformNormalToView(normalize(mix(N,vec3(0,1,0),.6)));
 m.emissiveNode=sky.mul(k).add(vec3(.01,.16,.22).mul(uN)).add(mix(vec3(1,.5,.25),vec3(1,.95,.86),smoothstep(.05,.4,Ls.y)).mul(g));return m}
// ---------- fin de aguaviva.js
