// ---------- Imagen final (imagenfinal.js)
// Tres cosas del acabado de la imagen, solo con WebGPU (index.html y gpu.html):
//  1) TAA: cada imagen se dibuja con la cámara movida menos de un píxel y se acumula con las anteriores (reproyectadas con la
//     cámara y con el movimiento de tu vehículo). Sustituye al multimuestreo x4 y al SMAA en la calidad alta. ?taa=0 lo quita.
//  2) Nubes con volumen: se recorren por dentro (ruido 3D, luz del sol a través de la nube) y se guardan en un mapa del cielo
//     que se rehace por tiras, unas pocas por imagen; el cielo, los reflejos del mar y de los coches leen ese mapa. ?nubes=0 las quita.
//  3) Color menos saturado: va en el tono final, y baja más lo que más chilla. ?color=antes vuelve al de antes; window.__IMF.uDes lo regula.
const IMF=(()=>{const q=(n,v)=>new RegExp('[?&]'+n+'='+v+'(&|$)').test(location.search);
 const gpu=!window.LITE&&!!(R.backend&&R.backend.isWebGPUBackend);   // con el motor de reserva (?webgl=1), el suavizado y las nubes de antes
 return{taa:gpu&&!q('taa',0),nub:gpu&&!q('nubes',0),col:!window.LITE&&!q('color','antes'),uDes:null,k:0,err:0}})();window.__IMF=IMF;
// ---- 3) color: el tono ACES de siempre y, encima, menos saturación
if(IMF.col)try{const T=TSL;IMF.uDes=T.uniform(1);
 R.library.addToneMapping(T.Fn(([c,e])=>{const x=T.acesFilmicToneMapping(c,e).toVar(),l=T.luminance(x),mx=T.max(x.r,T.max(x.g,x.b)),mn=T.min(x.r,T.min(x.g,x.b)),s=mx.sub(mn).div(T.max(mx,1e-4));
  return T.mix(T.vec3(l),x,T.mix(T.float(1),T.mix(.9,.7,T.smoothstep(.25,.9,s)),IMF.uDes))}),THREE.CustomToneMapping);
 R.toneMapping=THREE.CustomToneMapping}catch(e){IMF.col=false;console.warn('color final',e)}
// ---- 2) nubes con volumen
// Espacio de las nubes en km. El mapa es rumbo (x) por altura sobre el horizonte (y, con más filas cerca del horizonte).
const NVB={W:2560,H:640,N:52,B:1.15,G:1.9,R:6371,L:1.75,km:.0719,rt:null,i:0,n:0,t0:0,tC:1,o:null,ruido:null,z:0,O:null,V:null};window.__NVB=NVB;
// ruido 3D que se repite (64³): R nube grande (Perlin roto con Worley), G y B Worley fino para los bordes, A cobertura suave. Se calcula por rodajas
function nvbRuido(){const S=64;if(!NVB.ruido){const h=(x,y,z,s)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647)^Math.imul(s,1274126177);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
   const celdas=(c,s)=>{const a=new Float32Array(c*c*c*3);let k=0;for(let z=0;z<c;z++)for(let y=0;y<c;y++)for(let x=0;x<c;x++)for(let j=0;j<3;j++)a[k++]=h(x,y,z,s+j);return{c,a}};
   NVB.ruido={d:new Uint8Array(S*S*S*4),w:[4,8,16,24].map((c,i)=>celdas(c,11+i*7)),v:[3,6,12].map((c,i)=>{const a=new Float32Array(c*c*c);let k=0;for(let z=0;z<c;z++)for(let y=0;y<c;y++)for(let x=0;x<c;x++)a[k++]=h(x,y,z,71+i);return{c,a}})}}
 const D=NVB.ruido,m=(a,c)=>a<0?a+c:a>=c?a-c:a,
  wor=(g,x,y,z)=>{const c=g.c,X=x*c,Y=y*c,Z=z*c,ix=Math.floor(X),iy=Math.floor(Y),iz=Math.floor(Z);let b=9;
   for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const o=((m(iz+k,c)*c+m(iy+j,c))*c+m(ix+i,c))*3,dx=ix+i+g.a[o]-X,dy=iy+j+g.a[o+1]-Y,dz=iz+k+g.a[o+2]-Z,d=dx*dx+dy*dy+dz*dz;if(d<b)b=d}
   return 1-Math.min(1,Math.sqrt(b))},
  val=(g,x,y,z)=>{const c=g.c,X=x*c,Y=y*c,Z=z*c,ix=Math.floor(X),iy=Math.floor(Y),iz=Math.floor(Z),s=t=>t*t*(3-2*t),fx=s(X-ix),fy=s(Y-iy),fz=s(Z-iz),
   A=(i,j,k)=>g.a[(m(iz+k,c)*c+m(iy+j,c))*c+m(ix+i,c)],l=(a,b,t)=>a+(b-a)*t;
   return l(l(l(A(0,0,0),A(1,0,0),fx),l(A(0,1,0),A(1,1,0),fx),fy),l(l(A(0,0,1),A(1,0,1),fx),l(A(0,1,1),A(1,1,1),fx),fy),fz)};
 const u8=v=>Math.max(0,Math.min(255,Math.round(v*255)));
 for(const fin=Math.min(S,NVB.z+3);NVB.z<fin;NVB.z++){const z=NVB.z/S;let k=NVB.z*S*S*4;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=i/S,y=j/S,w0=wor(D.w[0],x,y,z),w1=wor(D.w[1],x,y,z),w2=wor(D.w[2],x,y,z),w3=wor(D.w[3],x,y,z),
    p=val(D.v[0],x,y,z)*.55+val(D.v[1],x,y,z)*.3+val(D.v[2],x,y,z)*.15,wf=w0*.625+w1*.25+w2*.125;
   D.d[k++]=u8((p-(wf-1)*.62)/(1-(wf-1)*.62)*.95);D.d[k++]=u8(w1*.625+w2*.25+w3*.125);D.d[k++]=u8(w2*.65+w3*.35);D.d[k++]=u8((p-.2)/.6)}}
 if(NVB.z<S)return false;
 const t=new THREE.Data3DTexture(D.d,S,S,S);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;NVB.tex=t;NVB.ruido=null;return true}
// uniformes del mapa: se crean al montar el cielo (las tres texturas rotan: anterior, actual y la que se está haciendo)
function nvbU(){if(NVB.rt)return;const mk=()=>{const r=new THREE.RenderTarget(NVB.W,NVB.H,{type:THREE.HalfFloatType,depthBuffer:false});r.texture.wrapS=THREE.RepeatWrapping;r.texture.generateMipmaps=false;r.scissorTest=true;return r};
 const T=TSL,v=()=>T.uniform(new THREE.Vector2());NVB.rt=[mk(),mk(),mk()];NVB.of=[new THREE.Vector2(),new THREE.Vector2(),new THREE.Vector2()];
 NVB.O=new THREE.Vector2();NVB.V=new THREE.Vector2();
 Object.assign(NVB,{uA:v(),uB:v(),uO:v(),uMz:T.uniform(1),uOn:T.uniform(0),uCob:T.uniform(.4),uLl:T.uniform(0),uJ:T.uniform(0),uL:T.uniform(new THREE.Vector3(0,1,0)),
  nA:T.texture(NVB.rt[0].texture),nB:T.texture(NVB.rt[1].texture)})}
// el material que hornea: (luz del sol, luz del cielo, distancia, opacidad), las tres primeras ya multiplicadas por la opacidad
function nvbMat(){const T=TSL,{float,vec2,vec3,vec4,Fn,If,Loop,Break,texture3D,exp,max,min,mix,clamp,smoothstep,sqrt,sin,cos}=T,N3=texture3D(NVB.tex),n3=p=>N3.sample(p).level(0);
 const re=(v,a,b)=>clamp(v.sub(a).div(max(b.sub?b.sub(a):float(b).sub(a),1e-4)),0,1);
 // densidad en un punto (km sobre el mar, h 0..1 dentro de la capa); fino: recorta los bordes con el ruido pequeño
 const den=(p,h,fino)=>{const cz=n3(vec3(p.x.div(38),.37,p.z.div(38))).a,c2=n3(vec3(p.x.div(13),.71,p.z.div(13))).a,cob=clamp(NVB.uCob.add(cz.sub(.5).mul(.62)).add(c2.sub(.5).mul(.34)),0,1);
  const techo=mix(float(.42),float(1),smoothstep(.3,.8,cz)),forma=smoothstep(0,.09,h).mul(smoothstep(techo.mul(.45),techo,h).oneMinus());
  const b=n3(vec3(p.x.div(5.6),p.y.div(4.4),p.z.div(5.6))).r.mul(forma);let d=re(b,cob.oneMinus(),float(1)).mul(cob).toVar();
  const w1=n3(p.div(vec3(2.3,1.9,2.3)).add(.31)).g;d.assign(clamp(d.sub(w1.oneMinus().mul(.3).mul(d.mul(1.25).oneMinus().max(0))).mul(1.35),0,1));   // bultos de coliflor
  if(fino){const w=n3(p.div(.83)).g,e=mix(w,w.oneMinus(),clamp(h.mul(5),0,1));d.assign(clamp(d.sub(e.mul(.3).mul(d.mul(1.6).oneMinus().max(0))).mul(1.15),0,1))}
  return d.mul(mix(float(.55),float(1.25),h))};
 const m=new THREE.NodeMaterial();m.depthTest=m.depthWrite=false;
 m.fragmentNode=Fn(()=>{const uv=T.uv(),az=uv.x.mul(6.2831853),el=uv.y.mul(uv.y).mul(1.5707963),ce=cos(el),se=sin(el),d=vec3(cos(az).mul(ce),se,sin(az).mul(ce));
  const E=float(NVB.R),b=E.mul(se),dist=a=>sqrt(b.mul(b).add(E.mul(2*a)).add(a*a)).sub(b),t0=dist(NVB.B),t1=min(dist(NVB.B+NVB.G),t0.add(16)),N=NVB.N;
  const dt=t1.sub(t0).div(N),tr=float(1).toVar(),sol=float(0).toVar(),amb=float(0).toVar(),dm=float(0).toVar(),wt=float(0).toVar(),t=t0.add(dt.mul(T.interleavedGradientNoise(uv.mul(vec2(NVB.W,NVB.H)).add(NVB.uJ)).mul(.45))).toVar(),L=NVB.uL,sig=mix(float(9),float(13),NVB.uLl);
  // altura sobre el mar con la curva de la Tierra: y + (x²+z²)/2R
  const alt=p=>p.y.add(p.x.mul(p.x).add(p.z.mul(p.z)).div(2*NVB.R)),sitio=p=>vec3(p.x.add(NVB.uO.x),p.y,p.z.add(NVB.uO.y));
  Loop(N,()=>{const p=d.mul(t),h=alt(p).sub(NVB.B).div(NVB.G).toVar(),de=den(sitio(p),h,true).toVar();
   If(de.greaterThan(.004),()=>{
    const od=float(0).toVar();                                           // cuánta nube hay hacia el sol (5 pasos cada vez más largos)
    for(const[a,g]of[[.05,.1],[.16,.13],[.34,.24],[.66,.4],[1.25,.75]]){const q=p.add(L.mul(a));od.addAssign(den(sitio(q),alt(q).sub(NVB.B).div(NVB.G),a<.3).mul(g))}
    const x=od.mul(sig),luz=exp(x.negate()).mul(.74).add(exp(x.mul(-.25)).mul(.22)).add(exp(x.mul(-.06)).mul(.04)),polvo=exp(de.mul(-7)).oneMinus().mul(.45).add(.55);
    const pa=exp(de.mul(sig).mul(dt).negate()),w=tr.mul(pa.oneMinus());
    sol.addAssign(w.mul(luz).mul(polvo));const q2=p.add(vec3(0,.32,0)),enc=den(sitio(q2),h.add(.32/NVB.G),false);                            // nube que hay encima: panza más oscura
    amb.addAssign(w.mul(mix(float(.42),float(1),smoothstep(0,.8,h))).mul(exp(enc.mul(-1.5)).mul(.75).add(.25)));dm.addAssign(w.mul(t));wt.addAssign(w);tr.mulAssign(pa);
    If(tr.lessThan(.015),()=>{Break()})});
   t.addAssign(dt)});
  const a=tr.oneMinus();return vec4(sol,amb,dm.div(max(wt,1e-4)).mul(.02).mul(a),a)})();return m}
// una pasada: unas pocas tiras del mapa que se está haciendo; al terminar rotan y se funde el anterior con el nuevo
function nubesVolTick(dt){if(!IMF.nub||!NVB.rt||!driving)return;
 if(!NVB.tex){if(!nvbRuido())return}
 if(!NVB.q){NVB.q=new THREE.QuadMesh(nvbMat())}
 const W=TIEMPO.W,ll=Math.max(W.rain,W.cov*.35);
 NVB.V.x+=dt*(.011+.02*W.rain);NVB.V.y+=dt*(.004+.006*W.rain);                                     // viento de mar (las nubes van hacia el este)
  NVB.O.set(pcam.position.x*NVB.km+NVB.V.x,pcam.position.z*NVB.km+NVB.V.y);
 const K=40,j=(NVB.i+2)%3;                                                                          // 40 tiras: el mapa entero en 40 imágenes
 if(NVB.n===0){NVB.uCob.value=Math.min(.93,.46+.42*W.cov+.05*W.oro+.12*W.fog);NVB.uLl.value=ll;NVB.uJ.value=(NVB.k||0)%7*3.7;NVB.of[j].copy(NVB.O);NVB.uO.value.copy(NVB.O);const s=SKYU.uSun.value,g=s.y<-.06?-1:1;NVB.uL.value.set(s.x*g,Math.max(s.y*g,.07),s.z*g).normalize();NVB.tI=performance.now()}
 const nt=NVB.uOn.value===0?8:1,rt=NVB.rt[j],w=NVB.W/K,prev=R.getRenderTarget(),ac=R.autoClear,x0=NVB.n*w;
 rt.scissor.set(x0,0,w*nt,NVB.H);R.autoClear=false;R.setRenderTarget(rt);try{NVB.q.render(R)}finally{R.setRenderTarget(prev);R.autoClear=ac}
 NVB.n+=nt;
 if(NVB.n>=K){NVB.n=0;NVB.i=(NVB.i+1)%3;NVB.k=(NVB.k||0)+1;const a=NVB.i,b=(NVB.i+1)%3;NVB.nA.value=NVB.rt[a].texture;NVB.nB.value=NVB.rt[b].texture;NVB.a=a;NVB.b=b;if(NVB.k>=2)NVB.uOn.value=Math.max(NVB.uOn.value,.01)}
 if(NVB.k>=2){NVB.uMz.value=NVB.n/K;NVB.uOn.value=Math.min(1,NVB.uOn.value+dt*1.2);
  // cuánto se ha movido el cielo desde que se hizo cada mapa (viento y viaje); un salto grande (teletransporte) no se corrige
  for(const[u,k]of[[NVB.uA,NVB.a],[NVB.uB,NVB.b]]){u.value.copy(NVB.O).sub(NVB.of[k]);if(u.value.length()>.6)u.value.set(0,0)}}}
// en el cielo: mezcla las nubes sobre col (d: dirección; cs: coseno con el sol; uSunC: color del sol)
function nvbCielo(d,col,cs,U){nvbU();const T=TSL,{float,vec2,vec3,max,min,mix,pow,exp,smoothstep,normalize,atan,asin,sqrt,clamp}=T;
 const lee=(n,o)=>{const s=float(NVB.L).div(d.y.add(.03)),q=normalize(vec3(d.x.mul(s).add(o.x),d.y.mul(s),d.z.mul(s).add(o.y)));
  return n.sample(vec2(atan(q.z,q.x).div(6.2831853),sqrt(asin(clamp(q.y,0,1)).div(1.5707963)))).level(0)};
 const m=mix(lee(NVB.nA,NVB.uA),lee(NVB.nB,NVB.uB),NVB.uMz).mul(NVB.uOn),a=min(m.a.mul(1.04),1),dia=U.uNight.oneMinus(),km=m.b.div(max(a,1e-3)).mul(50);
 // brillo al mirar hacia el sol (borde de plata) y algo al lado contrario
 const hg=(c,g)=>float(1-g*g).div(pow(max(float(1+g*g).sub(c.mul(2*g)),1e-3),1.5)),c0=T.dot(d,normalize(U.uSun)),fase=hg(c0,.72).mul(.12).add(hg(c0,.25).mul(.42)).add(hg(c0,-.2).mul(.46)).min(3.2);
 const cub=U.uCov,sc=mix(vec3(1,.97,.93),U.uSunC,.8).mul(mix(1.8,1.2,cub)).mul(smoothstep(-.1,.16,normalize(U.uSun).y)).mul(mix(vec3(1),vec3(1.05,.78,.66),U.uDusk.mul(.6)));
 const cielo=mix(U.uHor,U.uZen,.45),lc=T.luminance(cielo),ac=mix(vec3(lc),cielo,.55).mul(mix(.92,1.05,cub));
 const luna=vec3(.055,.065,.1).mul(U.uNight);
 const nube=sc.mul(fase).mul(m.r).mul(dia).add(ac.mul(m.g)).add(luna.mul(m.r));
 const aire=exp(km.div(-46)),v=aire.mul(smoothstep(.004,.05,d.y));                                    // lo lejano se funde con el aire del horizonte
 return col.mul(a.mul(v).oneMinus()).add(nube.mul(v))}
// ---- 1) TAA
// Las bicis se mueven por su cuenta: la tuya en la Senda do Lagares (donde P no lleva ni su postura ni su altura) y en el mundo abierto, y las de
// los rivales. Cada una se reproyecta con su propio movimiento; si no, las ruedas, los radios y los brazos se mezclan con el camino y parecen transparentes.
const IMFB=6,IMFC={L:[],yo:false,m:new Map(),n:new Map()};
// bicis que se ven, la tuya primero: {k: la bici, M: su matriz en el mundo, en metros de bici}
function imfBicis(){IMFC.L.length=0;IMFC.yo=false;if(window.__TAABICIS_OFF)return IMFC.L;const pon=W=>{if(!W||IMFC.L.length>=IMFB)return;W.updateWorldMatrix(true,false);const M=W.userData.mT||(W.userData.mT=new THREE.Matrix4());M.copy(W.matrixWorld).multiply(IMFC.E||(IMFC.E=new THREE.Matrix4().makeScale(LGR_E,LGR_E,LGR_E)));IMFC.L.push({k:W,M})};
 try{if(LGR.on&&LGR.yo){pon(LGR.yo.g);IMFC.yo=true;const s=LGR.yo.s;for(const b of LGR.bicis)if(b!==LGR.yo&&b.s>s-.6&&b.s<s+5)pon(b.g)}else if(MODO==='bici'&&BCM.W){pon(BCM.W);IMFC.yo=true}}catch(e){}return IMFC.L}
const _hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r},IMFJ=Array.from({length:16},(_,i)=>[_hal(i+1,2)-.5,_hal(i+1,3)-.5]);
// entra: imagen de la escena (HDR) y su profundidad; sale: nodo de textura con la imagen acumulada
function imfTAA(ent,dep,vz){const T=TSL,{float,vec2,vec3,vec4,Fn,If,max,min,mix,clamp,abs,texture,uniform,step,smoothstep}=T;
 const U={mez:uniform(0),rep:uniform(new THREE.Matrix4()),veh:uniform(new THREE.Matrix4()),aVeh:uniform(new THREE.Matrix4()),p00:uniform(1),p11:uniform(1),px:uniform(new THREE.Vector2(1,1)),r:uniform(.06),on:uniform(0),off:uniform(new THREE.Vector2()),
  ras:uniform(1),bN:uniform(0,'int'),bI:T.uniformArray(Array.from({length:IMFB},()=>new THREE.Matrix4()),'mat4'),bR:T.uniformArray(Array.from({length:IMFB},()=>new THREE.Matrix4()),'mat4')};   // bicis: a sus ejes y a la imagen anterior
 const op={type:THREE.HalfFloatType,depthBuffer:false},hist=new THREE.RenderTarget(1,1,op),sal=new THREE.RenderTarget(1,1,op),H=texture(hist.texture);
 let vp=null,va=null,pa=null,da=null,ma='',ji=0,sig=null;const n_={n:0,a:0};   // sig: lo de esta imagen, que solo pasa a «anterior» cuando de verdad se ha acumulado
 const mat=new THREE.NodeMaterial();mat.depthTest=mat.depthWrite=false;const q=new THREE.QuadMesh(mat);
 class Nodo extends THREE.Node{static get type(){return'GtvTAA'}constructor(){super('vec4');this.updateBeforeType=THREE.NodeUpdateType.FRAME;this.texS=T.passTexture(this,sal.texture)}
  getTextureNode(){return this.texS}
  updateBefore({renderer:r}){const s=r.getDrawingBufferSize(new THREE.Vector2()),w=s.x|0,h=s.y|0;
   if(sal.width!==w||sal.height!==h){sal.setSize(w,h);hist.setSize(w,h);U.on.value=0}U.px.value.set(1/w,1/h);
   this.guarda=THREE.RendererUtils.resetRendererState(r,this.guarda);r.setRenderTarget(sal);q.render(r);r.setRenderTarget(null);r.copyTextureToTexture(sal.texture,hist.texture);THREE.RendererUtils.restoreRendererState(r,this.guarda);if(sig){[vp,va,pa,da,ma,IMFC.m]=sig;sig=null}n_.n++}
  setup(b){ent.build(b);dep.build(b);
   mat.contextNode=T.context(b.getSharedContext());
   // los colores se comparan comprimidos (sin que un brillo aislado mande) y en YCoCg
   const luz=c=>max(c.r,max(c.g,c.b)),com=c=>c.div(luz(c).add(1)),des=c=>c.div(max(luz(c).oneMinus(),1e-3)),
    ycc=c=>vec3(c.r.mul(.25).add(c.g.mul(.5)).add(c.b.mul(.25)),c.r.sub(c.b).mul(.5),c.g.mul(.5).sub(c.r.mul(.25)).sub(c.b.mul(.25))),
    rgb=c=>vec3(c.x.add(c.y).sub(c.z),c.x.add(c.z),c.x.sub(c.y).sub(c.z));
   const lee=u=>{const c=ent.sample(u);return vec4(ycc(com(clamp(c.rgb,0,200))),c.a)};
   mat.fragmentNode=Fn(()=>{const s0=T.uv(),px=U.px,c0=lee(s0).toVar(),m1=c0.xyz.toVar(),m2=c0.xyz.mul(c0.xyz).toVar(),mn=c0.xyz.toVar(),mx=c0.xyz.toVar(),cerca=float(1e6).toVar(),uc=s0.toVar();
    for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const u=s0.add(px.mul(vec2(x,y)));if(x||y){const c=lee(u).xyz.toVar();m1.addAssign(c);m2.addAssign(c.mul(c));mn.assign(min(mn,c));mx.assign(max(mx,c))}
     const z=vz(dep.sample(u).r).toVar();If(z.lessThan(cerca),()=>{cerca.assign(z);uc.assign(u)})}
    // dónde estaba este punto en la imagen anterior: con la cámara, o con tu vehículo si pertenece a él
    const z=cerca,ndc=vec2(uc.x.mul(2).sub(1),float(1).sub(uc.y.mul(2))),pv=vec4(ndc.x.mul(z).div(U.p00),ndc.y.mul(z).div(U.p11),z.negate(),1),
     lv=U.aVeh.mul(pv).xyz,esVeh=step(lv.xz.length(),U.r).mul(step(-.004,lv.y)).mul(step(lv.y,U.r.mul(1.6))),pc=mix(U.rep.mul(pv),U.veh.mul(pv),esVeh).toVar(),esBi=float(0).toVar();
    // y si es de una bici, con la suya (caja de 2,1 × 1 × 2 m, sin el suelo)
    T.Loop({start:T.int(0),end:U.bN,type:'int',condition:'<'},({i})=>{const q=U.bI.element(i).mul(pv).xyz.toVar();If(abs(q.x.sub(.12)).lessThan(1.05).and(abs(q.z).lessThan(.5)).and(q.y.greaterThan(.012)).and(q.y.lessThan(2)),()=>{pc.assign(U.bR.element(i).mul(pv));esBi.assign(1)})});
    const ua=vec2(pc.x.div(pc.w).mul(.5).add(.5),float(.5).sub(pc.y.div(pc.w).mul(.5))),mov=ua.sub(uc),hu=s0.add(mov).toVar();
    // ¿en la imagen anterior se veía aquí una bici? (el rayo de ese punto cruza su caja y este punto está detrás): es camino que acaba de quedar
    // al descubierto y su historia son ruedas y piernas. Si se guardara, saldrían repetidas bajo la bici como un reflejo en el suelo
    const ras=float(0).toVar();If(U.ras.greaterThan(.5).and(esBi.lessThan(.5)),()=>{const dv=vec3(hu.x.mul(2).sub(1).div(U.p00),float(1).sub(hu.y.mul(2)).div(U.p11),-1);
     T.Loop({start:T.int(0),end:U.bN,type:'int',condition:'<'},({i})=>{const o=U.bI.element(i).mul(vec4(0,0,0,1)).xyz,d=U.bI.element(i).mul(vec4(dv,0)).xyz.toVar(),di=vec3(1).div(d.add(T.select(abs(d).lessThan(1e-5),vec3(2e-5),vec3(0)))).toVar(),
       a=vec3(-1.03,-.05,-.58).sub(o).mul(di).toVar(),b=vec3(1.27,2.1,.58).sub(o).mul(di).toVar(),m0=min(a,b).toVar(),m1_=max(a,b).toVar(),tn=max(m0.x,max(m0.y,m0.z)),tf=min(m1_.x,min(m1_.y,m1_.z));
      If(tf.greaterThan(max(tn,0)).and(tn.lessThan(z)),()=>{ras.assign(1)})})});
    // historia con filtro Catmull-Rom (5 lecturas): no se emborrona al moverse
    const sz=vec2(1).div(px),sp=hu.mul(sz),t1=T.floor(sp.sub(.5)).add(.5),f=sp.sub(t1),w0=f.mul(f.mul(f.mul(-.5).add(1)).sub(.5)),w1=f.mul(f).mul(f.mul(1.5).sub(2.5)).add(1),w2=f.mul(f.mul(f.mul(-1.5).add(2)).add(.5)),w3=f.mul(f).mul(f.mul(.5).sub(.5)),
     w12=w1.add(w2),a0=t1.sub(1).mul(px),a3=t1.add(2).mul(px),a12=t1.add(w2.div(w12)).mul(px);
    const k=[[a12.x,a0.y,w12.x.mul(w0.y)],[a0.x,a12.y,w0.x.mul(w12.y)],[a12.x,a12.y,w12.x.mul(w12.y)],[a3.x,a12.y,w3.x.mul(w12.y)],[a12.x,a3.y,w12.x.mul(w3.y)]];
    let hs=vec4(0),ws=float(0);for(const[x,y,w]of k){hs=hs.add(H.sample(vec2(x,y)).mul(w));ws=ws.add(w)}const h0=max(hs.div(ws),0).toVar();
    const hc=ycc(com(h0.rgb)).toVar();
    // la historia se recorta a los colores de alrededor (así no quedan fantasmas de coches y peatones)
    const pix=mov.mul(sz).length(),me=m1.div(9),de=max(m2.div(9).sub(me.mul(me)),0).sqrt().mul(mix(1.25,.9,smoothstep(0,12,pix))),lo=max(mn,me.sub(de)),hi=min(mx,me.add(de)),ce=lo.add(hi).mul(.5),ex=hi.sub(lo).mul(.5).add(1e-4),
     v=hc.sub(ce),r=abs(v.div(ex)),mr=max(r.x,max(r.y,r.z)),// lo muy fino (farolas, cables, barandillas) a veces cae entre dos píxeles: si en la historia es una raya (a sus dos lados ya
     // se ve el fondo de ahora) casi no se recorta y no parpadea; algo ancho que se mueve (un coche) sí se recorta y no deja estela
     fuera=(x,y)=>{const w=ycc(com(max(H.sample(hu.add(px.mul(vec2(x,y)))).rgb,0))),e=abs(w.sub(ce)).sub(ex);return smoothstep(.015,.06,max(e.x,max(e.y,e.z)))},
     fino=max(max(fuera(-2,0),fuera(2,0)).oneMinus(),max(fuera(0,-2),fuera(0,2)).oneMinus()),
     hr=mix(ce.add(v.div(max(mr,1))),hc,fino.mul(mix(float(.7),float(.25),smoothstep(0,5,pix))).mul(smoothstep(8,16,pix).mul(U.ras).oneMinus()).mul(esBi.oneMinus()).mul(ras.oneMinus()));   // en las bicis no: radios, piernas y manillar giran y dejarían rastro; ni en lo que pasa deprisa (el suelo de cerca), donde los postes dejaban su copia
    const den=step(0,hu.x).mul(step(hu.x,1)).mul(step(0,hu.y)).mul(step(hu.y,1)).mul(step(1e-6,pc.w)).mul(U.on);
    const pe=mix(float(1),max(mix(float(.07),float(.2),smoothstep(3,50,pix)),max(U.mez.mul(esVeh.oneMinus()),max(esBi.mul(.16),ras.mul(.22)))),den);   // mez: con agua que corre (surf) se fía menos de lo anterior
    const o=mix(hr,c0.xyz,pe),res=des(clamp(rgb(o),0,.996));
    return vec4(res,mix(h0.a,c0.a,pe))})();
   return this.texS}}
 const n=new Nodo();
 const _a=new THREE.Matrix4(),_b=new THREE.Matrix4(),_c=new THREE.Matrix4(),_v=new THREE.Vector3(),_d=new THREE.Vector3();
 return{node:n,tex:n.getTextureNode(),U,hist,sal,n_,
  // antes de dibujar: matrices de la imagen anterior y el pequeño desplazamiento de la cámara
  antes(foc){pcam.clearViewOffset();pcam.updateProjectionMatrix();pcam.updateMatrixWorld();const e=pcam.projectionMatrix.elements;U.p00.value=e[0];U.p11.value=e[5];
   pcam.getWorldDirection(_d);const vpA=_a.multiplyMatrices(pcam.projectionMatrix,pcam.matrixWorldInverse).clone(),y=UCUT.uCar.value.y-.03,yv=MODO==='heli'?(P.z||0):y;
   // window.__TAAFOC={m,r,y,mez,id}: lo que sigue la cámara no es tu vehículo sino otra cosa (el surfista); m es su matriz en el mundo
   const F_=window.__TAAFOC||null,M=F_?F_.m.clone():new THREE.Matrix4().makeRotationY(P.a||0).setPosition(P.x,yv,P.y),cab=typeof CAB!=='undefined'&&CAB.on,md=MODO+cab+(F_?F_.id:'');U.mez.value=F_?F_.mez||0:0;
   const corte=!vp||pcam.position.distanceTo(pa)>Math.max(.4,foc*3)||_d.dot(da)<.8||ma!==md;U.on.value=corte?0:1;
   if(!corte){U.rep.value.multiplyMatrices(vp,pcam.matrixWorld);U.veh.value.multiplyMatrices(vp,_b.multiplyMatrices(va,_c.copy(M).invert())).multiply(pcam.matrixWorld)}
   // bicis: la que no estaba en la imagen anterior (o ha saltado de sitio) va como el fondo
   {const B=imfBicis();let n=0;IMFC.n.clear();for(const b of B){const M0=IMFC.m.get(b.k);if(!corte){const sal=!M0||Math.hypot(M0.elements[12]-b.M.elements[12],M0.elements[13]-b.M.elements[13],M0.elements[14]-b.M.elements[14])>.2;
      _b.copy(b.M).invert();U.bI.array[n].multiplyMatrices(_b,pcam.matrixWorld);if(sal)U.bR.array[n].copy(U.rep.value);else U.bR.array[n].multiplyMatrices(vp,_c.multiplyMatrices(M0,_b)).multiply(pcam.matrixWorld);n++}IMFC.n.set(b.k,b.M.clone())}U.bN.value=n;U.ras.value=window.__TAARASTRO_OFF?0:1}
   if(F_){const e_=F_.m.elements;U.aVeh.value.makeTranslation(-e_[12],-e_[13]-(F_.y||0),-e_[14])}else U.aVeh.value.makeTranslation(-P.x,-yv,-P.y);U.aVeh.value.multiply(pcam.matrixWorld);U.r.value=F_?F_.r:cab||IMFC.yo?0:MODO==='pie'?.012:MODO==='heli'?.13:MODO==='coche'?.045:.03;
   sig=[vpA,M,pcam.position.clone(),_d.clone(),md,new Map(IMFC.n)];n_.a++;
   const s=R.getDrawingBufferSize(new THREE.Vector2()),j=IMFJ[ji=(ji+1)%IMFJ.length];pcam.setViewOffset(s.x,s.y,j[0],j[1],s.x,s.y)},
  despues(){pcam.clearViewOffset()}}}
// imagen acumulada con un toque de nitidez (el TAA ablanda un poco); no se pasa de los colores vecinos, así que no deja halos
function imfNitida(tx){const T=TSL,px=T.vec2(1).div(T.vec2(T.textureSize(tx))),s0=T.screenUV,c=tx.sample(s0).rgb,l=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>tx.sample(s0.add(px.mul(T.vec2(x,y)))).rgb);
 const mn=T.min(c,T.min(T.min(l[0],l[1]),T.min(l[2],l[3]))),mx=T.max(c,T.max(T.max(l[0],l[1]),T.max(l[2],l[3])));
 return T.clamp(c.add(c.sub(l[0].add(l[1]).add(l[2]).add(l[3]).mul(.25)).mul(.55)),mn,mx)}
// calidad alta de entrada (antes había que pulsar G en cada partida); si el equipo no llega, se quita sola y avisa
function imfVigila(dt){if(!POST.on||!driving||RACE.on||document.hidden||window.__TRAILER||POST.fijo||window.__CALFIJA&&__CALFIJA())return;IMF.t=(IMF.t||0)+dt;if(IMF.t<25)return;IMF.ft=(IMF.ft||dt)+(dt-(IMF.ft||dt))*.03;
 IMF.k=IMF.ft>1/(FPSLIM.on?22:27)&&prAct<=.75?IMF.k+dt:Math.max(0,IMF.k-dt*2);
 if(IMF.k>8){POST.on=false;IMF.k=0;mostrar('⚡ Gráficos en modo rendimiento (G para volver a calidad alta)')}}
// ---------- fin de imagenfinal.js
