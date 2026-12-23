// ---------- luz rebotada y reflejos de la escena (luzrebote.js) ----------
// Solo en las páginas con WebGPU (index y gpu), al conducir, con calidad alta (✨, tecla G).
// 1) LUZ QUE REBOTA: cada punto mira a su alrededor en la propia imagen (hasta ~30 m) y recoge la luz de las superficies que
//    tiene enfrente: la calle al sol aclara los bajos y las fachadas en sombra, una fachada de color tiñe la acera, y los
//    rincones dejan de ser planos. Se calcula a media resolución, se suaviza sin cruzar bordes y se suma en el posprocesado.
// 2) REFLEJOS DE LA ESCENA: charcos, escaparates, ventanas, pintura y cristales de los coches lanzan un rayo de reflejo contra la
//    imagen anterior (color y distancia a media resolución). Si toca algo, eso es lo que se ve reflejado, en su sitio exacto; si
//    se sale de la pantalla, sigue la foto de 6 caras de siempre (y, si no la hay, el cielo).
// Si el juego va lento varios segundos seguidos se quitan solos; si aún va lento, se quita la calidad alta en esa partida.
// ?rebote=0 o window.__GI_OFF=true quitan la luz rebotada; ?ssr=0 o window.__SSR_OFF=true, los reflejos. Estado en __LRB.
function lrb(){let L=window.__LRB;if(L)return L;const T=TSL,q=location.search,b=R.backend;
 L=window.__LRB={gi:!/[?&]rebote=0/.test(q),ssr:!window.LITE&&!!(b&&b.isWebGPUBackend)&&!/[?&]ssr=0/.test(q),fuerza:1,nivel:0,t:0,mal:0,listo:false,mats:0,
  on:{value:0},vp:{value:new THREE.Matrix4()},tam:{value:new THREE.Vector2(16,16)}};
 L.rt=new THREE.RenderTarget(16,16,{type:THREE.HalfFloatType,depthBuffer:false});L.rt.texture.generateMipmaps=false;L.rt.texture.name='lrb_anterior';
 return L}
// rayo de reflejo contra la imagen anterior: P punto, N normal, D dirección → rgb = color reflejado, a = cuánto vale (0 = no toca nada)
function lrbRayo(P,N,D,si){const L=lrb(),T=TSL,{Fn,If,Loop,Break,vec2,vec3,vec4,float,int,ivec2,min,max,smoothstep,abs,dot,normalize,select}=T;
 const uOn=GT.U(L.on),uVP=GT.U(L.vp),uT=GT.U(L.tam),tx=T.texture(L.rt.texture);
 return Fn(()=>{const r=vec4(0).toVar();
  If(uOn.greaterThan(.5).and(si),()=>{
   const d=normalize(D).toVar(),cm=T.cameraPosition.sub(P),V=normalize(cm),o=P.add(N.mul(cm.length().mul(.004).add(.0015))).toVar();   // un poco separado de la superficie: que no se toque a sí misma
   const t0=float(.0008).toVar(),t1=float(.0038).toVar(),toca=float(0).toVar(),uvh=vec2(0).toVar();
   const pr=t=>{const c=uVP.mul(vec4(o.add(d.mul(t)),1));return vec3(c.x.div(c.w).mul(.5).add(.5),float(.5).sub(c.y.div(c.w).mul(.5)),c.w)};   // uv y distancia
   const prof=u=>T.textureLoad(L.rt.texture,ivec2(u.mul(uT))).a;
   Loop(30,()=>{const s=pr(t1).toVar();
    If(s.z.lessThan(.004).or(s.x.lessThan(0)).or(s.x.greaterThan(1)).or(s.y.lessThan(0)).or(s.y.greaterThan(1)),()=>{Break()});
    const df=s.z.sub(prof(s.xy)).toVar();
    If(df.greaterThan(s.z.mul(.002)).and(df.lessThan(t1.sub(t0).mul(1.6).add(.004))),()=>{
     const a=t0.toVar(),b=t1.toVar();                                   // afinar el punto donde toca
     Loop(5,()=>{const m=a.add(b).mul(.5).toVar(),q=pr(m).toVar();If(q.z.greaterThan(prof(q.xy)),()=>{b.assign(m)}).Else(()=>{a.assign(m)})});
     const h=pr(b).toVar(),e=abs(h.z.sub(prof(h.xy)));
     toca.assign(smoothstep(h.z.mul(.03).add(.008),h.z.mul(.06).add(.025),e).oneMinus());uvh.assign(h.xy);t1.assign(b);Break()});
    t0.assign(t1);t1.assign(t1.mul(1.2).add(.0012))});
   If(toca.greaterThan(.01),()=>{
    const bo=smoothstep(0,.07,uvh.x).mul(smoothstep(0,.07,uvh.x.oneMinus())).mul(smoothstep(0,.07,uvh.y)).mul(smoothstep(0,.05,uvh.y.oneMinus()));   // se apaga hacia el borde
    r.assign(vec4(tx.sample(uvh).level(0).rgb,toca.mul(bo).mul(smoothstep(.55,.9,dot(d,V)).oneMinus())))})});
  return r})()}
// lo que refleja un cristal o un charco: la escena donde el rayo la encuentra y, si no, lo que ya reflejaba (la foto o el cielo)
function lrbMezcla(resto,P,N,D,si){const L=lrb();if(!L.ssr)return resto;try{const h=lrbRayo(P,N,D,si).toVar();return TSL.mix(resto,h.rgb,h.a)}catch(e){console.warn('reflejos escena',e);return resto}}
// ventanas y escaparates: reflejo de la escena (cerca) sobre la foto de 6 caras, y el cielo a lo lejos
function lrbCristal(cielo,W,gla){const L=lrb();if(!L.ssr)return cielo;const T=TSL,{vec3,float,normalize,select,dot,smoothstep,length,mix,cross,dFdx,dFdy}=T;
 try{const v=W.sub(T.cameraPosition),V=normalize(v),N0=normalize(cross(dFdx(W),dFdy(W))),N=select(dot(N0,V).greaterThan(0),N0.negate(),N0).toVar();
  // cada hoja de cristal cuelga un poco distinta: el reflejo se parte de una ventana a otra
  const D=T.reflect(V,N).toVar(),di=length(v),cerca=smoothstep(1.6,3.4,di).oneMinus();
  if(!RCUBO.rt)RCUBO.rt=new THREE.CubeRenderTarget(128,{type:THREE.HalfFloatType,generateMipmaps:false});
  const uE=GT.U(UENV.uEnvOn),uP=GT.U(UENV.uEnvP),cu=rcuboReg(T.cubeTexture(RCUBO.rt.texture,normalize(D.add(W.sub(uP).div(1.6))))).rgb;
  const resto=mix(cielo,cu,uE.mul(cerca).mul(.75));
  return lrbMezcla(resto,W,N,D,gla.greaterThan(.3).and(di.lessThan(3.4)))}catch(e){console.warn('cristales',e);return cielo}}
// pintura, cristales y cromados de los coches, escaparates y galerías con material propio (todo lo que se apunta en REFLEJAN)
function lrbCoche(m){try{if(!m||m.outputNode||m.userData.lrb||!m.isMeshStandardMaterial)return m;const L=lrb();if(!L.ssr)return m;m.userData.lrb=1;L.mats++;
 const T=TSL,{vec3,vec4,float,normalize,dot,clamp,pow,mix,smoothstep,luminance}=T,W=T.positionWorld,N=normalize(T.normalWorld),V=normalize(T.cameraPosition.sub(W));
 const nv=clamp(dot(N,V),0,1),fr=pow(nv.oneMinus(),4),metal=m.metalness>.8,pint=!!m.userData.pintura,co=m.isMeshPhysicalMaterial;
 const F0=metal?.65:pint?.2:co?.26:m.map?.34:.28;let k=mix(float(F0),float(metal?.9:.85),fr);
 if(m.map&&!pint)k=k.mul(mix(1,.2,smoothstep(.3,.65,luminance(T.diffuseColor.rgb))));   // en escaparates y galerías, solo el cristal (los marcos claros, no)
 if(m.transparent)k=k.mul(.8);
 const di=T.cameraPosition.sub(W).length(),h=lrbRayo(W,N,T.reflect(V.negate(),N),di.lessThan(3)).toVar();
 const tin=metal?vec3(m.color.r,m.color.g,m.color.b):vec3(1);
 const a=h.a.mul(k).mul(smoothstep(2,3,di).oneMinus());
 m.outputNode=vec4(mix(T.output.rgb,h.rgb.mul(tin),a),m.transparent?T.max(T.output.a,a):T.output.a)}catch(e){console.warn('reflejo coche',e)}return m}
// luz rebotada: textura a media resolución con rgb = luz que llega de las superficies de alrededor y a = distancia
function lrbLuz(T,col,dep,vz,U){const L=lrb();if(!L.gi)return null;const{Fn,If,Loop,vec2,vec3,vec4,float,min,max,cross,dot,length,normalize,select,abs,sin,cos,mod,floor}=T;
 L.uGI=T.uniform(0);const uR=T.uniform(.55),px=vec2(2).div(T.screenSize);L.uR=uR;
 const cie=d=>R.reversedDepthBuffer?d.lessThanEqual(1e-7):d.greaterThanEqual(.99999);
 const VP=u=>{const w=vz(dep.sample(u).r);return vec3(u.x.mul(2).sub(1).mul(w).div(U.uP00),float(1).sub(u.y.mul(2)).mul(w).div(U.uP11),w.negate())};
 const nodo=Fn(()=>{const s0=T.uv(),o=vec4(0,0,0,1000).toVar(),d0=dep.sample(s0).r.toVar();
  If(cie(d0).not(),()=>{const p=VP(s0).toVar(),w=p.z.negate().toVar();o.a.assign(w);
   If(L.uGI.greaterThan(.01).and(w.lessThan(9)),()=>{
    const pa=VP(s0.add(vec2(px.x,0))).toVar(),pb=VP(s0.sub(vec2(px.x,0))).toVar(),pc=VP(s0.add(vec2(0,px.y))).toVar(),pe=VP(s0.sub(vec2(0,px.y))).toVar();
    const dx=select(abs(pa.z.sub(p.z)).lessThan(abs(p.z.sub(pb.z))),pa.sub(p),p.sub(pb)),dy=select(abs(pc.z.sub(p.z)).lessThan(abs(p.z.sub(pe.z))),pc.sub(p),p.sub(pe));
    const n0=normalize(cross(dy,dx)),n=select(dot(n0,p).greaterThan(0),n0.negate(),n0).toVar();   // normal hacia la cámara
    const rp=min(uR.mul(U.uP11).div(w).mul(.5),.5).toVar();
    // giro que se repite cada 4 x 4 puntos: el suavizado de 4 x 4 lo borra del todo
    const c=floor(mod(T.uv().mul(T.screenSize).mul(.5),4)).toVar(),g=mod(c.x.mul(5).add(c.y.mul(11)).add(c.x.mul(c.y).mul(3)),16).add(.5).div(16).toVar(),s=vec3(0).toVar();
    Loop(14,({i})=>{const f=float(i).add(g).div(14),an=float(i).mul(2.39996).add(g.mul(6.2832)),r=f.mul(f.mul(.5).add(.5)).mul(rp);
     const u=s0.add(vec2(cos(an).div(U.uAsp),sin(an)).mul(r));
     If(u.x.greaterThan(0).and(u.x.lessThan(1)).and(u.y.greaterThan(0)).and(u.y.lessThan(1)),()=>{const dq=dep.sample(u).r;
      If(cie(dq).not(),()=>{const v=VP(u).sub(p).toVar(),l=length(v).add(1e-5),nl=max(dot(n,v).div(l).sub(.06),0);
       const k=nl.mul(float(1).div(l.div(uR).mul(l.div(uR)).mul(1.4).add(1)));
       s.addAssign(min(col.sample(u).rgb,vec3(2.5)).mul(k))})})});
    o.rgb.assign(s.div(14).mul(L.uGI))})});
  return o})();
 L.tex=T.rtt(nodo,null,null,{type:THREE.HalfFloatType,depthBuffer:false,resolutionScale:.5});
 // suavizado de 4 x 4 sin cruzar bordes y suma teñida con el color de la superficie que la recibe
 return base=>Fn(()=>{const s0=T.screenUV,b=base.toVar();
  If(L.uGI.greaterThan(.01),()=>{const d=vz(dep.sample(s0).r).toVar(),s=vec3(0).toVar(),ws=float(1e-4).toVar();
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){const q=L.tex.sample(s0.add(vec2(x-1.5,y-1.5).mul(px))),k=T.exp(abs(q.a.sub(d)).negate().div(d.mul(.04).add(.004)));s.addAssign(q.rgb.mul(k));ws.addAssign(k)}
   const c=col.sample(s0).rgb,lum=T.luminance(c),alb=c.div(lum.add(.16)).div(lum.mul(lum).mul(7).add(1));   // y lo que ya está al sol, casi nada
     // color de la superficie, sin su luz (lo muy oscuro recibe menos)
   const lejos=T.smoothstep(U.uFn,U.uFf,d).oneMinus();
   b.addAssign(alb.mul(s.div(ws)).mul(lejos).mul(T.smoothstep(6,9,d).oneMinus()))});
  return b})()}
// guarda la imagen recién dibujada (color y distancia) para los reflejos de la siguiente
function lrbPrepara(sp,T,vz){const L=lrb();if(!L.ssr)return;const c=T.texture(sp.renderTarget.texture),d=T.texture(sp.renderTarget.depthTexture),u=T.uv();
 const m=new THREE.NodeMaterial();m.depthTest=m.depthWrite=false;const z=d.sample(u).r,cie=R.reversedDepthBuffer?z.lessThanEqual(1e-7):z.greaterThanEqual(.99999);
 m.fragmentNode=T.vec4(T.min(c.sample(u).rgb,T.vec3(6)),T.select(cie,T.float(1000),vz(z)));L.quad=new THREE.QuadMesh(m)}
function lrbGuarda(){const L=lrb();if(!L.quad||!L.ssr||L.nivel>0||window.__SSR_OFF){L.listo=false;return}
 const c=R.domElement,w=Math.max(16,c.width>>1),h=Math.max(16,c.height>>1);if(L.rt.width!==w||L.rt.height!==h){L.rt.setSize(w,h)}L.tam.value.set(w,h);
 const pt=R.getRenderTarget(),tm=R.toneMapping,cs=R.outputColorSpace;
 try{R.setRenderTarget(L.rt);L.quad.render(R);L.vp.value.multiplyMatrices(pcam.projectionMatrix,pcam.matrixWorldInverse);L.listo=true}
 catch(e){console.warn('reflejos escena',e);L.ssr=false;L.listo=false}
 finally{R.setRenderTarget(pt)}}
// antes de dibujar: fuerza de la luz rebotada según la hora y el clima, y protección si el equipo no puede
function lrbAntes(dt,nf,pla){const L=lrb();L.on.value=L.listo&&L.ssr&&!L.nivel&&!window.__SSR_OFF?1:0;
 if(L.uGI)L.uGI.value=window.__GI_OFF||L.nivel?0:L.fuerza*(4.2+.5*pla-1.3*nf);
 const ok=!document.hidden&&dt<.099&&performance.now()-(L.ini||(L.ini=performance.now()))>20000;
 if(ok){L.t+=dt;L.n=(L.n||0)+1;if(L.t>=2){L.mal=L.n/L.t<(FPSLIM.on?22:28)?L.mal+1:0;L.fps=L.n/L.t;L.t=0;L.n=0;
  if(L.mal>=3&&!L.nivel&&!POST.fijo&&!(window.__CALFIJA&&__CALFIJA())){L.nivel=1;IMF.k=0;IMF.ft=0;console.info('luz rebotada y reflejos apagados: equipo justo')}}}}   // si aun así no llega, imfVigila quita la calidad alta
// ---------- fin de luzrebote.js
