// ---------- Modo realista (realista.js)
// Texturas fotográficas (Poly Haven, CC0) y fachadas horneadas con relieve (herramientas/realista_hornear.py), luz de día neutra
// y gradación de cámara. Solo en la versión WebGPU de ordenador. Encendido por defecto: se quita en 🎨 Calidad o con ?realista=0 (se recuerda).
// Escala del juego: 1 m = 0,0139 en horizontal y 0,025 en vertical.
const RL={on:!window.LITE&&(()=>{let v='1';try{const q=/[?&]realista=([01])/.exec(location.search);if(q)localStorage.setItem('gtvigo_realista',q[1]);v=q?q[1]:localStorage.getItem('gtvigo_realista')||'1'}catch(e){}return v!=='0'})(),T:{},MH:.0139,MV:.025,err:0};window.__RL=RL;
// media lineal de cada foto: se divide por ella para que la foto dé el detalle y el juego siga mandando en el color
RL.media={losa:[.2308,.2193,.1968],sillar:[.2984,.282,.257],revoco:[.385,.3811,.3794],asfalto:[.237,.2289,.2225],teja:[.2523,.0902,.0375],hormigon:[.1767,.1643,.1408],hierba:[.2586,.2228,.1577]};
RL.tex=n=>{if(RL.T[n])return RL.T[n];const t=new THREE.TextureLoader().load('realista/'+n+'.webp',undefined,undefined,()=>{RL.err++;console.warn('realista: falta',n)});
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.colorSpace=/_c$/.test(n)?THREE.SRGBColorSpace:THREE.NoColorSpace;return RL.T[n]=t};
// foto repetida: detalle de color (media 1), normal XY y rugosidad. La segunda muestra, girada y más grande, rompe la repetición
RL.foto=(n,p,var_=.35)=>{const{texture,vec2,vec3,float,mix,luminance}=TSL,m=RL.media[n],a=texture(RL.tex(n+'_c'),p).rgb.div(vec3(...m)),b=luminance(texture(RL.tex(n+'_c'),vec2(p.y.negate(),p.x).mul(.137).add(.37)).rgb).div((m[0]+m[1]+m[2])/3),N=texture(RL.tex(n+'_n'),p);
 return{c:a.mul(mix(float(1),b,var_)),n:N.rg.mul(2).sub(1),r:N.b}};
// base de una pared: normal hacia la cámara, derecha (u crece) y arriba (planta crece)
RL.marco=(u,pl)=>{const{dFdx,dFdy,cross,normalize,select,dot,vec3,cameraPosition,positionWorld:W}=TSL,px=dFdx(W),py=dFdy(W);let N=normalize(cross(px,py));N=select(dot(N,W.sub(cameraPosition)).greaterThan(0),N.negate(),N).toVar();
 const a=cross(py,N),b=cross(N,px);return{N,T:normalize(a.mul(dFdx(u)).add(b.mul(dFdy(u))).add(vec3(1e-9))).toVar(),B:normalize(a.mul(dFdx(pl)).add(b.mul(dFdy(pl))).add(vec3(1e-9))).toVar()}};
// sombra propia del relieve: solo quita luz directa (sol), no la del cielo
RL.sombraDirecta=(m,s)=>{m.setupLightingModel=function(){const L=THREE.MeshStandardNodeMaterial.prototype.setupLightingModel.call(this),d0=L.direct.bind(L);L.direct=(o,b)=>d0(Object.assign({},o,{lightColor:o.lightColor.mul(s)}),b);return L}};
// fachadas de granito y de galería (antes, una textura de 64 px sin filtrar): huecos con recercado, balcones de forja, bajos con arco
function rlFachada(m,uvF,uLuz){const gal=/galeria/.test(m.name||''),gra=/granito/.test(m.name||'');if(!RL.on||!(gal||gra))return false;
 const{vec2,vec3,float,floor,fract,mix,smoothstep,select,texture,positionWorld:W,Fn,If,Loop,dot,max,clamp,length,fwidth,normalize,transformNormalToView,cameraPosition,pow,luminance}=TSL;
 const u=uvF.x,pl=uvF.y.oneMinus().mul(18),K=gal?'galeria':'planta',b=pl.lessThan(1),uP=gal?vec2(u,pl):vec2(u.mul(.5),pl.add(1).mul(.5)),uB=vec2(u.mul(.5),pl);
 const S=k=>select(b,texture(RL.tex('bajo_'+k),uB),texture(RL.tex(K+'_'+k),uP)),tc=S('c').rgb,tn=S('n'),tm=S('m'),M=RL.marco(u,pl);
 const muro=smoothstep(.62,.88,tm.b),gla=smoothstep(.12,.32,tm.b).oneMinus(),q=vec2(u.mul(3.6/2.5),W.y.div(RL.MV*2.5));
 const f=gal?RL.foto('revoco',q,.3):RL.foto('sillar',q,.3),vn=GT.vn,pf=fract(pl);
 // suciedad: humedad al pie, chorretones bajo cornisas y alféizares, manchas grandes
 const cho=vn(vec2(u.mul(26),W.y.mul(5))).mul(vn(vec2(u.mul(7),W.y.mul(9).add(3)))),man=vn(vec2(u.mul(1.3),W.y.mul(12)));
 const suc=cho.mul(smoothstep(.35,1,pf)).mul(.55).add(man.sub(.5).mul(.28)).add(smoothstep(.55,0,pl).mul(vn(vec2(u.mul(9),W.y.mul(60))).mul(.4).add(.15)));
 const uC=RL.color(),g=luminance(uC),pie=mix(vec3(g),uC,.62).mul(gal?.7:.6),wall=pie.mul(f.c).mul(clamp(suc.oneMinus(),.35,1.15)),otro=tc.mul(gal?.86:.95).mul(clamp(suc.mul(.45).oneMinus(),.6,1.08));
 m.colorNode=mix(otro,wall,muro).mul(mix(float(1),tm.r,.45));m.aoNode=tm.r;
 m.roughnessNode=mix(mix(tm.g,f.r.mul(.35).add(.6),muro),.07,gla);
 const nx=tn.rg.mul(2).sub(1).add(f.n.mul(muro).mul(.9)).add(vec2(vn(q.mul(1.7)),vn(q.mul(1.7).add(9))).sub(.5).mul(.035).mul(gla));
 m.normalNode=transformNormalToView(normalize(M.N.add(M.T.mul(nx.x)).add(M.B.mul(nx.y))));
 // sombra del sol dentro del relieve: se camina hacia el sol por el campo de alturas (0,9 m de recorrido)
 const sun=normalize(GT.U(SKYU.uSun)),fw=max(length(fwidth(W)),1e-7);
 const som=Fn(()=>{const r=float(1).toVar();If(fw.lessThan(.0011),()=>{const sz=max(dot(sun,M.N),.12),d=vec2(dot(sun,M.T),dot(sun,M.B)).div(sz).mul(RL.MH).toVar(),h0=tn.b.mul(.9).toVar(),oc=float(0).toVar();
   const du=d.x.div(.05),dp=d.y.div(.085);
   Loop(12,({i})=>{const t=float(i).add(1).div(12);const s=t.mul(t).mul(.62),U1=u.add(du.mul(s)),P1=pl.add(dp.mul(s));
    const h=select(P1.lessThan(1),texture(RL.tex('bajo_n'),vec2(U1.mul(.5),P1)).level(0).b,texture(RL.tex(K+'_n'),gal?vec2(U1,P1):vec2(U1.mul(.5),P1.add(1).mul(.5))).level(0).b).mul(.9);
    oc.assign(max(oc,smoothstep(.015,.05,h.sub(h0.add(s)))))});r.assign(oc.mul(.92).oneMinus())});return r})();
 RL.sombraDirecta(m,som);
 const cel=vec3(floor(u.mul(2)),floor(pl),0).add(floor(W.mul(3)).mul(vec3(1.7,0,2.3))),V=normalize(cameraPosition.sub(W)),fr=pow(clamp(dot(V,M.N),0,1).oneMinus(),4).mul(.5).add(.04);
 const cielo=mix(GT.U(SKYU.uHor),GT.U(SKYU.uZen),.35).mul(GT.U(SKYU.uNight).mul(.75).oneMinus());
 m.emissiveNode=GT.ventanaCol(cel).mul(GT.ventanaOn(cel)).mul(gla).mul(uLuz).mul(tc.mul(1.6).add(.22)).mul(.62).add(cielo.mul(fr).mul(gla).mul(.6));if(EDF.on){const c=vec2(u.mul(gal?1:2),pl),Mk=EDF.nFino(EDF.nMarco(u,pl)),C=vec3(floor(c),floor(W.x.mul(3)));EDF.capaRl(m,gla.mul(TSL.step(1,pl)),{M:Mk,c2:fract(c).add(Mk.dv.mul(vec2(gal?1:2,1)).mul(.003)),dv:Mk.dv.mul(vec2(gal?1:2,1)),C,Rw:TSL.vec4(gal?.04:.2,0,gal?.96:.8,1),tie:pl.lessThan(-1),lam:GT.ventanaCol(C).mul(GT.ventanaOn(C)).mul(uLuz)})}m.customProgramCacheKey=()=>'rl_'+K;m.needsUpdate=true;return true}   // clave propia: si no, el motor reutiliza el programa de otra fachada
// color propio de cada material (los programas se comparten entre fachadas)
RL.color=()=>TSL.uniform(new THREE.Color(1,1,1)).onObjectUpdate(({material:o},n)=>{if(o&&o.color)n.value.copy(o.color)});
// viviendas y bloques: atlas horneado de 4 huecos x 2 filas; pared con foto de revoco o de sillería (fcol.a>2,5)
function rlVivienda(m,k,{u,pl,fcol,bay,fl,sd,var_,fila,cu,at,dx,dy,uLuz,edf}){
 const{vec2,vec3,float,mix,smoothstep,select,texture,positionWorld:W,Fn,If,Loop,dot,max,clamp,length,fwidth,normalize,transformNormalToView,cameraPosition,pow,luminance}=TSL,vn=GT.vn;
 const N_='viv'+k+'_',tc0=texture(RL.tex(N_+'c'),at).grad(dx,dy).rgb,tn=texture(RL.tex(N_+'n'),at).grad(dx,dy),tm=texture(RL.tex(N_+'m'),at).grad(dx,dy),M=RL.marco(u,pl);
 // rótulos y toldos de los bajos: tres familias de color
 const hr=GT.hF(vec3(bay,21,0).add(sd)),rot=k==='b'?fl.lessThan(.5).and(cu.y.greaterThan(.6)):float(0).greaterThan(1),tc=select(rot,select(hr.lessThan(.34),tc0,select(hr.lessThan(.67),tc0.gbr,tc0.brg)),tc0);
 const muro=smoothstep(.62,.88,tm.b),gla=smoothstep(.12,.32,tm.b).oneMinus(),q=vec2(u.mul(3.6/2.5),W.y.div(RL.MV*2.5)),pie=fcol.a.greaterThan(2.5),A=RL.foto('sillar',q,.3),B=RL.foto('revoco',q,.45);
 const c=select(pie,A.c,B.c),n=select(pie,A.n,B.n),r=select(pie,A.r,B.r),pf=TSL.fract(pl);
 const suc=vn(vec2(u.mul(24),W.y.mul(5))).mul(vn(vec2(u.mul(6),W.y.mul(9)))).mul(smoothstep(.2,1,pf)).mul(.4).add(vn(vec2(u.mul(1.1),W.y.mul(10))).sub(.5).mul(.2)).add(smoothstep(.45,0,pl).mul(.22));
 const uC=RL.color(),base=select(fcol.a.greaterThan(1.5),fcol.rgb,uC),g=luminance(base),tono=GT.hF(sd.add(5)).mul(.12).add(.94);
 const wall=mix(vec3(g),base,.86).mul(.78).mul(tono).mul(c).mul(clamp(suc.oneMinus(),.45,1.1));
 m.colorNode=mix(tc.mul(.95).mul(clamp(suc.mul(.4).oneMinus(),.65,1.06)),wall,muro).mul(mix(float(1),tm.r,.45));m.aoNode=tm.r;
 m.roughnessNode=mix(mix(tm.g,r.mul(.35).add(.6),muro),.07,gla);
 const nx=tn.rg.mul(2).sub(1).add(n.mul(muro).mul(.8)).add(vec2(vn(q.mul(1.7)),vn(q.mul(1.7).add(9))).sub(.5).mul(.035).mul(gla));
 m.normalNode=transformNormalToView(normalize(M.N.add(M.T.mul(nx.x)).add(M.B.mul(nx.y))));
 const sun=normalize(GT.U(SKYU.uSun)),fw=max(length(fwidth(W)),1e-7),org=vec2(var_,fila);
 const som=Fn(()=>{const r=float(1).toVar();If(fw.lessThan(.0009),()=>{const sz=max(dot(sun,M.N),.12),d=vec2(dot(sun,M.T).div(.05),dot(sun,M.B).div(.075)).div(sz).mul(RL.MH).toVar(),h0=tn.b.mul(.9).toVar(),oc=float(0).toVar();
   Loop(10,({i})=>{const t=float(i).add(1).div(10),s=t.mul(t).mul(.62),c2=cu.add(d.mul(s)),den=TSL.step(0,c2.x).mul(TSL.step(c2.x,1)).mul(TSL.step(0,c2.y)).mul(TSL.step(c2.y,1));
    const h=texture(RL.tex(N_+'n'),org.add(clamp(c2,.004,.996)).div(vec2(4,2))).level(0).b.mul(.9);oc.assign(max(oc,smoothstep(.015,.05,h.sub(h0.add(s))).mul(den)))});r.assign(oc.mul(.92).oneMinus())});return r})();
 RL.sombraDirecta(m,som);
 const cel=vec3(bay,fl,0).add(sd),V=normalize(cameraPosition.sub(W)),fr=pow(clamp(dot(V,M.N),0,1).oneMinus(),4).mul(.5).add(.04),cielo=mix(GT.U(SKYU.uHor),GT.U(SKYU.uZen),.35).mul(GT.U(SKYU.uNight).mul(.75).oneMinus());
 m.emissiveNode=GT.ventanaCol(cel).mul(GT.ventanaOn(cel)).mul(gla).mul(uLuz).mul(tc.mul(1.6).add(.22)).mul(.62).add(cielo.mul(fr).mul(gla).mul(.6));if(edf)EDF.capaRl(m,gla,edf);m.customProgramCacheKey=()=>'rl_fr'+k;m.needsUpdate=true}
// naves y demás fachadas sencillas: revoco encima de su textura
function rlRev(m,uvF){const{vec2,positionWorld:W}=TSL,f=RL.foto('revoco',vec2(uvF.x.mul(3.6/2.5),W.y.div(RL.MV*2.5)),.5);GT.cadena(m,b=>b.mul(f.c).mul(.85));const pk=m.customProgramCacheKey;m.customProgramCacheKey=()=>pk.call(m)+'|rl'}
// tejas de foto a favor de la pendiente (a) y a lo ancho (bb); azoteas de hormigón
function rlTeja(c,roj,a,bb){const{vec2,vec3,mix,luminance,positionWorld:W}=TSL,t=RL.foto('teja',vec2(bb,a).div(RL.MH*2.5),.5),h=RL.foto('hormigon',W.xz.div(RL.MH*3),.5),g=luminance(c);
 return mix(mix(vec3(g),c,.7).mul(mix(vec3(1),h.c,.45)).mul(.74),mix(c,vec3(.36,.17,.10).mul(g.mul(2.2).add(.45)),.65).mul(mix(vec3(luminance(t.c)),t.c,.5)).mul(.85),roj)}
// suelos con baldosa en el centro y hormigón fuera (patios y solares), aceras y césped
RL.centro=()=>{const{positionWorld:W,smoothstep}=TSL,x=W.x,z=W.z;return smoothstep(83.6,84,x).mul(smoothstep(103,102.6,x)).mul(smoothstep(13,13.4,z)).mul(smoothstep(24.6,24.2,z))};
function rlMo(m,k){const n=m.name||'';if(k===.4){const f=RL.centro(),a=SL.on?slLosas(m,true,f):rlSuelo(m,'losa',3,f.mul(.9),TSL.mix(.72,.55,f)),b=rlSuelo(m,'hormigon',3,f.oneMinus().mul(.8),1);m.userData.gpuRough=TSL.mix(b,a,f)}
 else if(k===.8)m.userData.gpuRough=SL.on?slLosas(m,false):rlSuelo(m,'losa',2.6,.85,.62);else return;const pk=m.customProgramCacheKey;m.customProgramCacheKey=()=>pk.call(m)+'|rl'+k}
function rlCesped(m){rlSuelo(m,'hierba',2.4,.75,.92);const pk=m.customProgramCacheKey;m.customProgramCacheKey=()=>pk.call(m)+'|rl'}
// suelos: la foto se pega en planta (coordenadas del mundo)
function rlSuelo(m,foto,met,k=1,niv=1){if(!RL.on)return;if(SL.on&&foto==='asfalto')return slAsfalto(m);const{vec3,normalize,transformNormalToView,positionWorld:W,cross,dFdx,dFdy,select,mix,float,smoothstep,length,fwidth}=TSL,f=RL.foto(foto,W.xz.div(RL.MH*met),.55),vn=GT.vn;
 const man=vn(W.xz.mul(9)).mul(.6).add(vn(W.xz.mul(31)).mul(.4)),e=man.sub(.5).mul(.5).add(1);
 GT.cadena(m,b=>b.mul(mix(vec3(1),f.c,k)).mul(e).mul(niv));
 if(!m.normalNode){const N0=normalize(cross(dFdx(W),dFdy(W))),N=select(N0.y.lessThan(0),N0.negate(),N0);m.normalNode=transformNormalToView(normalize(N.add(vec3(f.n.x,0,f.n.y.negate()).mul(TSL.float(k).mul(.9)))))}
 return f.r.mul(.4).add(.5).sub(man.mul(.12))}
function rlLosas(){GT.ini();const m=new THREE.MeshStandardMaterial({color:0xb9b5ac,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.roughnessNode=SL.on?slLosas(m,true):rlSuelo(m,'losa',3.4,1,.6);return m}
// luz de día: sol más fuerte y casi blanco, menos relleno y con el rebote cálido del suelo; la foto de 6 caras pone el resto
function rlLuz(el,day,dusk){if(!RL.on)return;const w=THREE.MathUtils.smoothstep(el,-.05,.2);sun.color.lerp(_c2.set(0xfff1df),.75*THREE.MathUtils.smoothstep(el,.12,.5));sun.intensity*=1+.5*w;
 hemi.groundColor.lerp(_c2.set(0x8d8372),.8*day);hemi.color.lerp(_c2.set(0xc9d6ea),.5*day);hemi.intensity*=(1-.18*day)*(.95+.05*day);scene.environmentIntensity=.75+.25*day}
function rlGrado(U,b,nf,du,oro){if(!RL.on)return;const d=1-nf;U.uWarm.value.set(1.015+.04*du+.04*oro+.03*nf,1+.01*du,.985-.05*du-.05*oro);U.uCool.value.set(.985-.03*nf,.995,1.01+.05*nf);
 U.uSat.value=1.04-.04*nf+.05*oro;U.uCon.value=1.13+.03*du;b.strength.value*=.6-.22*d;b.threshold.value=Math.max(b.threshold.value,.95*d);U.uAO.value*=1.15}
// ---------- fin de realista.js
