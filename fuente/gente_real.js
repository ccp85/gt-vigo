function mkGeoGente(L){   // gente de la calle y de la playa con proporciones de adulto (edit_realista.py): mide .066 (1,78 m), cabeza esculpida con ojos, cejas, nariz y labios, pelo corto o melena
 const S=.066/1.78,HIP=.92,SH=.5,ZL=.09,ZA=.2;   // en metros: cadera, hombro sobre la cadera, separación de piernas y de brazos
 const T=(geo,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{if(rx||ry||rz)geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));geo.scale(sx,sy,sz);geo.translate(x,y,z);return geo};
 const vc=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k in g.attributes)if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3),C=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const J=(...gs)=>{const r=mergeGeometries(gs);r.scale(S,S,S);return r};
 const TOR=(pf,seg=L?6:9)=>{const p=[new THREE.Vector2(0,pf[pf.length-1][0])];for(let i=pf.length-1;i>=0;i--)p.push(new THREE.Vector2(pf[i][1],pf[i][0]));p.push(new THREE.Vector2(0,pf[0][0]));return new THREE.LatheGeometry(p,seg)};
 const ESF=(r,a=8,b=6)=>new THREE.SphereGeometry(r,a,b),CAP=(r,l,s=6)=>new THREE.CapsuleGeometry(r,l,2,s);
 // pierna entera desde la cadera (pantalón, tintado por persona) y zapato oscuro
 const pierna=J(vc(TOR(L?[[.03,.07],[0,.078],[-.42,.058],[-.86,.05]]:[[.03,.084],[0,.088],[-.15,.08],[-.42,.06],[-.5,.056],[-.8,.051],[-.86,.05]]),0xffffff),
  vc(T(CAP(.045,.13,L?5:6),.05,-.9,0,0,0,Math.PI/2,1,.78,1.04),0x24242a));
 // cadera (pantalón)
 const cad=J(vc(T(TOR([[.13,.15],[.1,.158],[.04,.17],[-.02,.168],[-.06,.14],[-.075,.06]],L?8:10),0,HIP,0,0,0,0,.62,1,1.07),0xffffff));
 // tronco con camiseta (ropa) y hombros
 const torso=J(vc(T(TOR(L?[[.585,.07],[.53,.165],[.46,.192],[.32,.176],[.17,.167],[.005,.186]]:[[.585,.07],[.56,.12],[.52,.172],[.47,.192],[.40,.188],[.32,.176],[.24,.165],[.17,.167],[.10,.174],[.03,.182],[.005,.184]],L?8:10),0,HIP,0,0,0,0,.6,1,1),0xffffff),
  ...(L?[]:[-1,1]).map(k=>vc(T(ESF(.056,7,5),0,HIP+SH-.016,k*ZA,0,0,0,.92,1,1),0xffffff)));
 // brazo: manga corta (ropa) desde el hombro; antebrazo y mano aparte (piel)
 const brz=J(vc(TOR([[.01,.05],[0,.064],[-.09,.062],[-.17,.058],[-.19,.057]],L?6:7),0xffffff));
 const ante=J(vc(TOR(L?[[-.15,.046],[-.33,.038],[-.56,.027]]:[[-.15,.046],[-.28,.04],[-.33,.038],[-.42,.04],[-.52,.031],[-.56,.027]],L?5:7),0xffffff),vc(T(ESF(.045,6,4),0,-.62,0,0,0,0,.95,1.2,.5),0xffffff));
 // cabeza esculpida, orejas, cuello, ojos, cejas y labios (los colores de la cara se multiplican por el tono de piel)
 const CY=HIP+.605,cab=geoCabeza(()=>1,true,L?10:18,L?7:13).toNonIndexed();for(const k in cab.attributes)if(k!=='position'&&k!=='normal')cab.deleteAttribute(k);cab.translate(.006,CY,0);
 const cabeza=J(vc(cab,0xffffff),...(L?[]:[-1,1].map(k=>vc(T(ESF(.031,6,4),-.004,CY+.12,k*.078,0,0,0,.6,1,.27),0xffffff))),
  vc(T(new THREE.CylinderGeometry(.05,.058,.13,7,1,true),.004,HIP+.6,0,0,0,-.08,1,1,1.05),0xffffff),
  ...[-1,1].map(k=>vc(T(ESF(.011,5,4),.08,CY+.1215,k*.0335,0,0,0,.6,1,1),0x14100c)),                 // ojos
  ...[-1,1].map(k=>vc(T(CAP(.005,.03,4),.09,CY+.147,k*.035,Math.PI/2,k*.25,0,.55,1,1),0x3a2a20)),     // cejas
  ...(L?[]:[vc(T(CAP(.0068,.024,4),.083,CY+.056,0,Math.PI/2,0,0,.7,1,1),0xc07a6c)]));                              // labios
 // pelo corto y melena
 const pc=geoCabeza(relPelo,false,L?10:13,L?7:9).toNonIndexed();for(const k in pc.attributes)if(k!=='position'&&k!=='normal')pc.deleteAttribute(k);pc.translate(.006,CY,0);
 const pelo=J(pc);
 const pm=geoCabeza((dx,dy,dz)=>{const thr=.2+.26*dx-(dx<0?.9:0),d=dy-thr;if(d<0)return .9;const n=Math.sin(dx*23+dz*11)*Math.cos(dz*19-dy*7)*.015;return 1.06+Math.min(1,d*5)*(.05+.06*Math.max(0,dy)+n)},false,L?10:13,L?7:9).toNonIndexed();
 for(const k in pm.attributes)if(k!=='position'&&k!=='normal')pm.deleteAttribute(k);pm.translate(.006,CY,0);
 const melena=J(pm,T(new THREE.SphereGeometry(.1,L?7:9,L?5:6,Math.PI*.15,Math.PI*1.7,Math.PI*.3,Math.PI*.7),-.022,CY+.06,0,0,0,0,.95,1.55,1.18).toNonIndexed().deleteAttribute('uv'));   // caída por detrás y a los lados, hasta los hombros
 return {pierna,torso,brz,ante,cabeza,pelo,melena,cad,S,HIP,SH,ZL,ZA}}
// peatones con más detalle (en el móvil LITE, el ligero); la gente de la playa y del paseo, que puede ser mucha, siempre con el ligero
const GEO_G=mkGeoGente(!!window.LITE);let GEO_GL=null;
function crearGente(N,nombre){const GG=nombre==='peatones'?GEO_G:(GEO_GL||(GEO_GL=mkGeoGente(true)));const mk=(geo,vcol,c)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.7,vertexColors:vcol,color:c||0xffffff}),N);m.frustumCulled=false;m.castShadow=true;m.name=nombre;return m};
 const G={pi:mk(GG.pierna,true),pd:mk(GG.pierna,true),cad:mk(GG.cad,true),to:mk(GG.torso,true),bi:mk(GG.brz,true),bd:mk(GG.brz,true),mi:mk(GG.ante,true),md:mk(GG.ante,true),ca:mk(GG.cabeza,true),pe:mk(GG.pelo,false),pl:mk(GG.melena,false),N};
 G.pl.material.side=THREE.DoubleSide;G.pe.material.roughness=G.pl.material.roughness=.9;
 G.all=[G.pi,G.pd,G.cad,G.to,G.bi,G.bd,G.mi,G.md,G.ca,G.pe,G.pl];G.larga=[];
 for(let i=0;i<N;i++){const pc=new THREE.Color(PANT_C[(i*5+1)%PANT_C.length]),rc=new THREE.Color(ROPA_C[(i*7+3)%ROPA_C.length]),piel=new THREE.Color(PIEL_C[(i*3)%PIEL_C.length]),pelo=new THREE.Color(PELO_C[(i*11+2)%PELO_C.length]);
  G.pi.setColorAt(i,pc);G.pd.setColorAt(i,pc);G.cad.setColorAt(i,pc);G.to.setColorAt(i,rc);G.bi.setColorAt(i,rc);G.bd.setColorAt(i,rc);
  G.mi.setColorAt(i,piel);G.md.setColorAt(i,piel);G.ca.setColorAt(i,piel);G.pe.setColorAt(i,pelo);G.pl.setColorAt(i,pelo);G.larga[i]=(i*13+5)%5<2}   // dos de cada cinco, con melena
 const E=GG.S,HIP=GG.HIP*E,SH=(GG.HIP+GG.SH)*E,ZL=GG.ZL*E,ZA=GG.ZA*E;
 const qT=new THREE.Quaternion(),MB=new THREE.Matrix4(),ML=new THREE.Matrix4(),MR=new THREE.Matrix4(),Z0=new THREE.Matrix4().makeScale(0,0,0),q=new THREE.Quaternion(),V=new THREE.Vector3(),S1=new THREE.Vector3(1,1,1),Y=new THREE.Vector3(0,1,0),Zx=new THREE.Vector3(0,0,1);
 const PART=[[G.pi,-ZL,HIP,1,1],[G.pd,ZL,HIP,-1,1],[G.bi,-ZA,SH,-1,.7],[G.bd,ZA,SH,1,.7],[G.mi,-ZA,SH,-1,.7],[G.md,ZA,SH,1,.7]];
 G.set=(i,x,z,y,ang,sw,esc=1,tilt=0)=>{q.setFromAxisAngle(Y,ang);if(tilt){qT.setFromAxisAngle(Zx,tilt);q.multiply(qT)}MB.compose(V.set(x,z,y),q,S1.set(esc,esc,esc));G.cad.setMatrixAt(i,MB);G.to.setMatrixAt(i,MB);G.ca.setMatrixAt(i,MB);
  if(G.larga[i]){G.pl.setMatrixAt(i,MB);G.pe.setMatrixAt(i,Z0)}else{G.pe.setMatrixAt(i,MB);G.pl.setMatrixAt(i,Z0)}
  for(const [m,zz,h,sg,k] of PART){ML.makeTranslation(0,h,zz);MR.makeRotationAxis(Zx,sw*sg*k);ML.multiply(MR);ML.premultiply(MB);m.setMatrixAt(i,ML)}};
 G.hide=i=>{for(const m of G.all)m.setMatrixAt(i,Z0)};
 G.vis=on=>{for(const m of G.all)m.visible=on};G.done=()=>{for(const m of G.all)m.instanceMatrix.needsUpdate=true};G.count=n=>{for(const m of G.all)m.count=n};
 return G}
// público de la carrera (edit_realista.py): muy ligero porque son muchos (cuerpo, cabeza y brazos en alto con instancias; mide .0465 sin escalar)
function geoPublico(){const S=.0465/1.78,HIP=.92;
 const vc=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k in g.attributes)if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3),C=new THREE.Color(c);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const T=(g,x,y,z,sx=1,sy=1,sz=1)=>{g.scale(sx,sy,sz);g.translate(x,y,z);return g};
 const tor=(pf,seg)=>{const p=[new THREE.Vector2(0,pf[pf.length-1][0])];for(let i=pf.length-1;i>=0;i--)p.push(new THREE.Vector2(pf[i][1],pf[i][0]));p.push(new THREE.Vector2(0,pf[0][0]));return new THREE.LatheGeometry(p,seg)};
 const J=(...gs)=>{const r=mergeGeometries(gs);r.scale(S,S,S);return r};
 const pierna=z=>vc(T(tor([[HIP+.02,.085],[HIP-.42,.06],[.06,.048]],5),0,0,z),0x34343c),zap=z=>vc(T(new THREE.CapsuleGeometry(.045,.12,1,5).rotateZ(Math.PI/2),.05,.03,z,1,.75,1),0x1c1c20);
 const cuerpo=J(pierna(-.09),pierna(.09),zap(-.09),zap(.09),vc(T(tor([[HIP+.585,.07],[HIP+.5,.19],[HIP+.3,.175],[HIP+.1,.17],[HIP-.02,.18]],6),0,0,0,.6,1,1),0xffffff));
 const cab=geoCabeza(()=>1,true,10,8).translate(.006,HIP+.6,0),pel=geoCabeza(relPelo,false,9,7).translate(.006,HIP+.6,0);
 const cabeza=J(vc(cab,0xffffff),vc(pel,0x3a2a20),vc(T(new THREE.CylinderGeometry(.05,.056,.12,5),.004,HIP+.6,0),0xffffff));
 const brazo=s=>{const A=new THREE.Vector3(0,HIP+.48,s*.2),B=new THREE.Vector3(.04,HIP+.98,s*.31),d=B.clone().sub(A),q=new THREE.CapsuleGeometry(.045,d.length(),1,5);
  q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));q.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return vc(q,0xffffff)};
 const brazos=J(brazo(-1),brazo(1));
 return {cuerpo,cabeza,brazos}}
