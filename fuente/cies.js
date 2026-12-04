// ---------- Illas Cíes con detalle (cies.js) ----------
// Las tres islas como en el Parque Nacional das Illas Atlánticas (guías del parque, fotos y satélite solo como
// referencia; toda la geometría es propia). La planta de la maqueta está acercada a la ría y simplificada, así que cada
// sitio va en su lugar relativo dentro de ella:
// · Suelo: vertiente este suave con pinar y eucalipto (pinocha, helecho, musgo) y la cara oeste de acantilados con
//   toxo, xesta y brezo, granito con líquenes en cumbres y cantiles y roca mojada en la orilla. Fuera el césped de parque.
// · Playas en la cara este, mirando a la ría: el arenal blanquísimo de Rodas con su cordón de dunas y pasarelas de madera,
//   Figueiras, Muxieiro, Nosa Señora, Os Viños y San Martiño. Las «calas» de arena de la cara oeste pasan a cantil.
// · O Paredón: la escollera de granito que cierra el lago dos Nenos por el oeste, con su pretil.
// · Faro de Cíes (1853) en la cima del Monte Faro: recinto con muro de piedra, casa del torrero blanca con esquinas de
//   granito, torre con galería y linterna, mirador sobre el cantil, placas solares y el vértice geodésico; de noche gira
//   el haz de luz. Faros pequeños de A Porta, O Peito (Monteagudo) y Bicos (San Martiño), con su destello.
// · Pedra da Campá (la roca perforada por el viento), observatorio de aves del Alto da Campá y la Silla da Raíña en el
//   Alto do Príncipe, con barandillas y paneles.
// · Las cuatro rutas señalizadas en sauló (Faro, Faro da Porta, Alto do Príncipe y Faro do Peito) con postes de madera
//   en los cruces, el camping de O Faro entre los pinos y el socorrista de Rodas.
// · Unos 900 bolos de granito en la costa, ~3.200 matas de toxo (algunas en flor), y colonias de gaivota patiamarela
//   planeando sobre los acantilados. El arbolado nuevo (pino marítimo y eucalipto) va en cies_inst.json.
// Datos en cies_detalle.json (fuente/herramientas/cies_hornear.py).
const CIE={root:null,datos:null,carga:null};window.__CIE=CIE;
function ciesChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='cies'&&q.root.parent);if(!z||CIE.root===z.root)return;
 const r=z.root;CIE.root=r;
 (CIE.carga||(CIE.carga=fetch('cies_detalle.json').then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{CIE.datos=d;if(CIE.root!==r||!r.parent)return;
  setTimeout(()=>{if(!r.parent)return;try{ciesCrea(r,d)}catch(e){console.warn('cies',e);CIE.err=String(e)+' '+String(e.stack).slice(0,600)}},1100)}).catch(e=>{CIE.carga=null;CIE.root=null;console.warn('cies json',e)})}
function ciesCrea(root,D){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='cies_detalle';
 let rs=53;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
 const C3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
 const MT=1/78;                                     // 1 unidad del mapa ≈ 78 m
 const PARTS=new Map(),SOLID=new Map(),SUELOS=[];
 const prep=g=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const pon=(g,mat,x,y,z,ang=0,solido=false)=>{g=prep(g);if(ang)g.rotateY(-ang);g.translate(x,y,z);const P_=solido?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const caja=(w,h,l,mat,x,y,z,ang=0,solido=false)=>pon(new THREE.BoxGeometry(w,h,l),mat,x,y+h/2,z,ang,solido);
 const LOC=(x0,z0,a)=>{const ca=Math.cos(a),sa=Math.sin(a);return(u,v)=>[x0+u*ca-v*sa,z0+u*sa+v*ca]};
 const ns=(x,z)=>.5+.25*Math.sin(x*23.1+Math.sin(z*17.3)*1.7)+.25*Math.sin(z*19.7+Math.cos(x*13.9)*2.3);
 const S=D.suelo,kv=(x,z)=>{const i=Math.floor((x-S.x0)/S.s),j=Math.floor((z-S.z0)/S.s);if(i<0||j<0||i>=S.w||j>=S.h)return 0;return S.k.charCodeAt(j*S.w+i)-48};
 // ---------- 1) suelo: se repintan las superficies de la propia maqueta (sin triángulos de más) ----------
 {const PAL={1:['#4b5a2e','#55613a','#3f512b','#5e5a38','#4a4a2c','#566b34'],2:['#8f897d','#a19b8e','#7b766c','#9a9474','#a39a6a'],3:['#4a5230','#565a34','#43492b','#5f5c3a','#50553a','#5b5040'],
   4:['#ece5d2','#f1ebdb','#e4dac3'],5:['#cfc39a','#b9b17f','#a8a56d','#c2b98a'],6:['#5e5a52','#4f4b45','#67625a'],7:['#9c8461','#8d7656','#a68e6a']};
  const P={};for(const k in PAL)P[k]=PAL[k].map(C3);const FLOR=C3('#b9982c'),LIQ=C3('#b4ad86');
  const POR={verde:1,tierra:1,playa:4,roca:2};
  const color=(x,y,z,k)=>{const n=ns(x,z),n2=ns(x*2.7+5,z*2.7-3),p=P[k];let c=p[(n*2.3+n2*3.1|0)%p.length];
   if(k===3&&n2>.86)c=FLOR;if(k===2&&n2>.82)c=LIQ;
   if(k===4&&y<.03)c=c.map(v=>v*.86);                         // arena mojada junto al agua
   const f=.9+n2*.2;return[c[0]*f,c[1]*f,c[2]*f]};
  const mats=new Map(),v=new THREE.Vector3();let nv=0;
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;const nm=(o.name.match(/^(verde|tierra|playa|roca)/)||[])[1];if(!nm)return;
   if(o.layers.mask!==1)return;                                 // las que el móvil ya junta en lotes se quedan como están
   o.updateMatrixWorld(true);const g=o.geometry,p=g.attributes.position,col=new Float32Array(p.count*3),mw=o.matrixWorld;
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mw);let k=kv(v.x,v.z);if(!k)k=POR[nm];const c=color(v.x,v.y,v.z,k);col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2]}
   g.setAttribute('color',new THREE.BufferAttribute(col,3));nv+=p.count;
   const viejo=o.userData.materialReal||o.material;let m=mats.get(viejo);
   if(!m){m=LT?new THREE.MeshLambertMaterial({vertexColors:true,side:viejo.side}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,side:viejo.side});
    m.name=viejo.name;m.flatShading=!!viejo.flatShading||!g.attributes.normal;if(viejo.polygonOffset){m.polygonOffset=true;m.polygonOffsetFactor=viejo.polygonOffsetFactor;m.polygonOffsetUnits=viejo.polygonOffsetUnits}mats.set(viejo,m)}
   o.material=m});
  CIE.vertices=nv}
 // ---------- 2) fuera la torre vieja de la cima (va el faro nuevo) ----------
 {const[fx,fz,r,ymin]=D.faro_viejo,v=new THREE.Vector3(),inv=new THREE.Matrix4();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^piezas/.test(o.name))return;o.updateMatrixWorld(true);inv.copy(o.matrixWorld).invert();
   const p=o.geometry.attributes.position;let n=0;
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(Math.hypot(v.x-fx,v.z-fz)<r&&v.y>ymin){v.set(fx,ymin-.05,fz).applyMatrix4(inv);p.setXYZ(i,v.x,v.y,v.z);n++}}
   if(n){p.needsUpdate=true;o.geometry.computeBoundingSphere();CIE.torreVieja=n}})}
 // materiales
 const GRA=M(0x9d978b,{roughness:.95}),GRA2=M(0x837d72,{roughness:.95}),GRAO=M(0x2e2c29,{roughness:1}),BLA=M(0xf1efe8,{roughness:.8}),BLA2=M(0xe2dfd6,{roughness:.85}),
  NEG=M(0x24272b,{roughness:.5,metalness:.5}),ROJ=M(0xa8322a,{roughness:.6,metalness:.2}),VID=M(0x2c3b44,{roughness:.1,metalness:.5}),
  MAD=M(0x8a6a48,{roughness:.9}),MAD2=M(0x5e4632,{roughness:.9}),VER=M(0x2f5a3a,{roughness:.7}),PAN=M(0x1c2a44,{roughness:.25,metalness:.6}),
  HIE=M(0x6d7277,{roughness:.6,metalness:.6}),AMA=M(0xe9c234,{roughness:.7}),CRZ=M(0xc8352b,{roughness:.7});
 const LUZ=new THREE.MeshStandardMaterial({color:0xfff4d8,emissive:0xffe6a8,emissiveIntensity:.3,roughness:.3});
 const m=MT;
 // ---------- rocas con color de granito y líquenes (Pedra da Campá, Silla da Raíña, bolos) ----------
 const ROC=[];const GR=['#9a9488','#8b8579','#a7a193','#7d786e'].map(C3),LQ=C3('#b8b27f'),MU=C3('#5f6a3a');
 const roca=(g,seed,amp,x,y,z,ang=0)=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');const p=g.attributes.position,col=new Float32Array(p.count*3);const b=new THREE.Box3().setFromBufferAttribute(p),cy=(b.min.y+b.max.y)/2;
  for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),L=Math.hypot(px,py,pz)||1,ux=px/L,uy=py/L,uz=pz/L;
   const n=1+amp*(.55*Math.sin(ux*4.1+seed)*Math.cos(uz*3.7-seed)+.3*Math.sin(uy*6.3+seed*2)+.15*Math.sin((ux+uz)*11+seed));p.setXYZ(i,px*n,py*n,pz*n);
   const q=.5+.5*Math.sin(px*91+pz*37+seed),c=GR[(q*3.9|0)%4],k=py>cy?1.06:.9;let cc=[c[0]*k,c[1]*k,c[2]*k];if(py>cy&&q>.83)cc=LQ;if(py<b.min.y+(b.max.y-b.min.y)*.12&&q<.25)cc=MU;col.set(cc,i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();if(ang)g.rotateY(-ang);g.translate(x,y,z);ROC.push(g)};
 // ---------- 3) sendas de sauló ----------
 {const pos=[],col=[],SA=['#b8a27c','#ad976f','#c2ad86','#a48f6a'].map(C3);
  const cinta=(L,w)=>{for(let i=0;i+1<L.length;i++){const[a,b]=[L[i],L[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;
    const A1=[a[0]+nx,a[2]+.005,a[1]+nz],A2=[a[0]-nx,a[2]+.005,a[1]-nz],B1=[b[0]+nx,b[2]+.005,b[1]+nz],B2=[b[0]-nx,b[2]+.005,b[1]-nz];
    for(const q of[A1,B1,A2,A2,B1,B2]){pos.push(...q);const c=SA[(ns(q[0]*3,q[2]*3)*3.9|0)%4];col.push(...c)}}};
  for(const k in D.sendas)cinta(D.sendas[k],k==='campa'?.028:.04);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));
  const ms=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));ms.name='sendas_cies';ms.receiveShadow=true;G.add(ms)}
 // ---------- 4) Faro de Cíes ----------
 const lamparas=[];
 {const[x0,z0,yt,ang]=D.faro,y0=yt-.002,L=LOC(x0,z0,ang);
  // local: +u hacia el mar (el cantil), v a la derecha. B(w,h,l,mat,u,v,y)
  const B=(w,h,l,mat,u,v,y,sol=true)=>{const[x,z]=L(u*m,v*m);caja(w*m,h*m,l*m,mat,x,y0+y*m,z,ang,sol)};
  const Cy=(r1,r2,h,mat,u,v,y,seg=20,sol=true)=>{const[x,z]=L(u*m,v*m);pon(new THREE.CylinderGeometry(r1*m,r2*m,h*m,seg),mat,x,y0+(y+h/2)*m,z,0,sol)};
  // explanada de losas y muro de piedra del recinto (abierto hacia el camino)
  B(34,.4,26,GRA2,-4,0,-.35,false);
  for(const[u,v,w,l]of[[-17,0,.8,26],[9,-13,26,.8],[9,13,26,.8],[13,0,.8,26]]){if(u===-17){B(w,1.3,9.5,GRA,u,-8.25,0);B(w,1.3,9.5,GRA,u,8.25,0);B(1.2,1.7,1.2,GRA2,u,-3.2,0);B(1.2,1.7,1.2,GRA2,u,3.2,0)}else B(w,1.3,l,GRA,u,v,0);B(w+.3,.2,(u===-17?26:l)+.3,GRA2,u,v,1.3,false)}
  // casa del torrero: una planta, encalada, esquinas y zócalo de granito, ventanas y puertas
  B(9,4.4,16,BLA,-6,0,0);B(9.4,.6,16.4,GRA2,-6,0,0);B(9.6,.5,16.6,GRA2,-6,0,4.4);
  for(const s of[-1,1])for(const t of[-1,1])B(.7,4.4,.7,GRA,-6+s*4.3,t*7.8,0);
  for(const v of[-5.5,-2,2,5.5]){B(.15,1.6,1.1,GRAO,-10.55,v,1.3,false);B(.15,1.9,1.4,GRA,-10.6,v,1.15,false)}
  B(.15,2.4,1.3,VER,-10.55,0,0,false);for(const v of[-5,5]){B(1.1,1.6,.15,GRAO,-6,v>0?8.05:-8.05,1.3,false)}
  for(const v of[-5.5,5.5])B(.2,1.6,1.1,GRAO,-1.45,v,1.3,false);
  B(1,1.4,1,GRA,-9,-5.5,4.9);B(1,1.4,1,GRA,-9,5.5,4.9);                                     // chimeneas
  // torre: base cuadrada de granito y fuste cilíndrico blanco
  const HT=-6;                                                                // todo lo de arriba baja 6 m
  B(5.2,3,5.2,GRA,0,0,0);B(5.6,.4,5.6,GRA2,0,0,3);
  Cy(1.8,2,5.6,BLA,0,0,3.4);Cy(2.1,2.1,.5,GRA2,0,0,14.4+HT);
  for(const k of[0,1])B(.15,1.2,.7,GRAO,k?1.9:-1.9,0,4.6+k*1.8,false);
  // galería con barandilla, linterna acristalada, cúpula y veleta
  Cy(2.7,2.7,.35,GRA2,0,0,14.9+HT);
  {const[x,z]=L(0,0),g=new THREE.TorusGeometry(2.6*m,.06*m,4,28);g.rotateX(Math.PI/2);pon(g,NEG,x,y0+(16.25+HT)*m,z);
   for(let k=0;k<16;k++){const a=k/16*6.283;pon(new THREE.CylinderGeometry(.05*m,.05*m,1*m,4),NEG,x+Math.cos(a)*2.6*m,y0+(15.75+HT)*m,z+Math.sin(a)*2.6*m)}}
  Cy(1.6,1.6,.9,ROJ,0,0,15.25+HT);
  {const[x,z]=L(0,0);pon(new THREE.CylinderGeometry(1.6*m,1.6*m,2.4*m,12,1,true),VID,x,y0+(17.35+HT)*m,z);
   for(let k=0;k<8;k++){const a=k/8*6.283;pon(new THREE.BoxGeometry(.12*m,2.4*m,.12*m),ROJ,x+Math.cos(a)*1.62*m,y0+(17.35+HT)*m,z+Math.sin(a)*1.62*m)}
   pon(new THREE.CylinderGeometry(1.8*m,1.8*m,.25*m,16),ROJ,x,y0+(18.65+HT)*m,z);
   pon(new THREE.ConeGeometry(1.8*m,1.5*m,16),ROJ,x,y0+(19.5+HT)*m,z);pon(new THREE.SphereGeometry(.3*m,8,6),NEG,x,y0+(20.4+HT)*m,z);pon(new THREE.CylinderGeometry(.04*m,.04*m,1.6*m,4),NEG,x,y0+(21.2+HT)*m,z);
   // la lámpara (se enciende de noche) y el haz que gira
   const lam=new THREE.Mesh(new THREE.SphereGeometry(.75*m,12,8),LUZ.clone());lam.position.set(x,y0+(17.35+HT)*m,z);G.add(lam);lamparas.push({m:lam,tipo:'giro'});
   const c=document.createElement('canvas');c.width=4;c.height=64;const cx=c.getContext('2d'),gr=cx.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(255,240,200,1)');gr.addColorStop(.35,'rgba(255,240,200,.35)');gr.addColorStop(1,'rgba(255,240,200,0)');cx.fillStyle=gr;cx.fillRect(0,0,4,64);
   const tx=new THREE.CanvasTexture(c),hm=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
   const hz=new THREE.Group();hz.position.copy(lam.position);
   for(const s of[0,Math.PI]){const g=new THREE.ConeGeometry(.16,LT?2.2:3.2,16,1,true);g.translate(0,-(LT?1.1:1.6),0);g.rotateZ(Math.PI/2);g.rotateY(s);const b=new THREE.Mesh(g,hm);b.frustumCulled=false;b.renderOrder=3;hz.add(b)}
   G.add(hz);CIE.haz=hz;CIE.hazMat=hm}
  // mirador sobre el cantil: barandilla de madera y paneles
  for(let k=-6;k<=6;k++){const a=k/6*.9,u=12+Math.cos(a)*6,v=Math.sin(a)*12;B(.18,1.1,.18,MAD2,u,v,0,false)}
  for(let k=-6;k<6;k++){const a0=k/6*.9,a1=(k+1)/6*.9,u0=12+Math.cos(a0)*6,v0=Math.sin(a0)*12,u1=12+Math.cos(a1)*6,v1=Math.sin(a1)*12;
   const[xa,za]=L(u0*m,v0*m),[xb,zb]=L(u1*m,v1*m),l=Math.hypot(xb-xa,zb-za);for(const h of[.55,1])caja(l,.1*m,.1*m,MAD,(xa+xb)/2,y0+h*m,(za+zb)/2,Math.atan2(zb-za,xb-xa))}
  B(.15,1.2,2,MAD2,9,-9,0,false);B(.12,1.1,1.9,PAN,9,-9.08,.6,false);
  // placas solares y el vértice geodésico en la esquina del muro
  for(const v of[-4,0,4]){B(2.4,.12,3.4,PAN,-22,v,1.4,false);B(.15,1.4,.15,HIE,-21,v,0,false);B(.15,1.9,.15,HIE,-23,v,0,false)}
  Cy(.45,.55,1.2,BLA2,-17.5,-13.5,1.3,10);Cy(.2,.2,.15,HIE,-17.5,-13.5,2.5,8)}
 // ---------- 5) faros pequeños: A Porta, O Peito y Bicos ----------
 const faroPeq=(F,h,col)=>{const[x0,z0,y,ang]=F,y0=y-.002,L=LOC(x0,z0,ang);const[x,z]=L(0,0);
  caja(4.4*m,.5*m,4.4*m,GRA2,x,y0-.2*m,z,ang,true);
  pon(new THREE.CylinderGeometry(1.5*m,1.9*m,1.6*m,8),GRA,x,y0+1*m,z,0,true);
  pon(new THREE.CylinderGeometry(.9*m,1.1*m,h*m,16),BLA,x,y0+(1.8+h/2)*m,z,0,true);
  pon(new THREE.CylinderGeometry(1.4*m,1.4*m,.2*m,16),NEG,x,y0+(1.8+h)*m,z);
  {const g=new THREE.TorusGeometry(1.3*m,.05*m,4,20);g.rotateX(Math.PI/2);pon(g,NEG,x,y0+(2.5+h)*m,z)}
  pon(new THREE.CylinderGeometry(.7*m,.7*m,1.1*m,10,1,true),VID,x,y0+(2.45+h)*m,z);pon(new THREE.ConeGeometry(.8*m,.7*m,10),col,x,y0+(3.35+h)*m,z);
  const[sx,sz]=L(-2.2*m,0);caja(1.6*m,.1*m,1.1*m,PAN,sx,y0+.9*m,sz,ang);caja(.1*m,.9*m,.1*m,HIE,sx,y0,sz,ang);    // placa solar
  const lam=new THREE.Mesh(new THREE.SphereGeometry(.45*m,10,6),LUZ.clone());lam.position.set(x,y0+(2.45+h)*m,z);G.add(lam);return lam};
 lamparas.push({m:faroPeq(D.porta,6.5,ROJ),tipo:'porta'},{m:faroPeq(D.peito,5,VER),tipo:'peito'},{m:faroPeq(D.bicos,3.5,ROJ),tipo:'bicos'});
 // ---------- 6) Pedra da Campá y observatorio de aves del Alto da Campá ----------
 {const[x,z,y,a]=D.campa;
  // la roca perforada: un aro de granito de unos 7 m con el hueco mirando al mar (por él se pone el sol)
  const g=new THREE.TorusGeometry(2.7*m,2*m,LT?7:10,LT?12:18);g.scale(1.3,1,.75);g.rotateY(Math.PI/2);
  roca(g,3.1,.3,x,y+3.6*m,z,a);
  {const g2=new THREE.IcosahedronGeometry(3.4*m,1);g2.scale(1.1,.55,1.5);roca(g2,7.7,.25,x,y+.6*m,z,a)}
  for(const[u,v,r]of[[-.9,2.6,1.6],[.6,-2.7,1.3],[-2.2,-1,1.1],[1.8,1.6,.9]]){const[bx,bz]=LOC(x,z,a)(u*m,v*m);roca(new THREE.IcosahedronGeometry(r*m,1),u*7+v,.3,bx,y+r*.45*m,bz,a)}
  const[px,pz]=LOC(x,z,a)(-4.5*m,3*m);caja(.15*m,1.1*m,1.8*m,MAD2,px,y,pz,a);caja(.1*m,1*m,1.7*m,PAN,px+.001,y+.55*m,pz,a)}
 {const[x0,z0,y,a]=D.observatorio,y0=y-.002,L=LOC(x0,z0,a);const B=(w,h,l,mat,u,v,yy,sol=true)=>{const[x,z]=L(u*m,v*m);caja(w*m,h*m,l*m,mat,x,y0+yy*m,z,a,sol)};
  B(4,.3,5.4,MAD2,0,0,-.1);B(.25,2.4,5,MAD,-1.8,0,.2);B(3.6,2.4,.25,MAD,0,-2.5,.2);B(3.6,2.4,.25,MAD,0,2.5,.2);
  B(.25,.9,5,MAD,1.8,0,.2);B(.25,.55,5,MAD,1.8,0,2.05);B(.05,.75,4.6,GRAO,1.82,0,1.25,false);       // frente con la mirilla corrida
  {const s=new THREE.Shape();s.moveTo(-2.3,0);s.lineTo(2.3,0);s.lineTo(2.3,.25);s.lineTo(-2.3,.95);s.lineTo(-2.3,0);const g=new THREE.ExtrudeGeometry(s,{depth:5.8,bevelEnabled:false});g.translate(0,0,-2.9);g.scale(m,m,m);const[x,z]=L(0,0);pon(g,MAD2,x,y0+2.6*m,z,a,true)}
  for(let k=-2;k<=2;k++)B(.15,1.1,.15,MAD2,3.4,k*1.6,0,false);B(.12,.12,6.6,MAD,3.4,0,1,false);B(.15,1.2,2,MAD2,-3.2,3.6,0,false)}
 // ---------- 7) Silla da Raíña (Alto do Príncipe) ----------
 {const[x,z,y,a]=D.silla,L=LOC(x,z,a);
  // asiento, respaldo alto y los dos «brazos» de granito, mirando al océano; barandilla de madera detrás
  const bx=(w,h,l,u,v,yy,s)=>{w*=1.25;h*=1.25;l*=1.25;u*=1.25;v*=1.25;yy*=1.25;const g=new THREE.BoxGeometry(w*m,h*m,l*m,3,3,3);const[px,pz]=L(u*m,v*m);roca(g,s,.2,px,y+yy*m,pz,a)};
  bx(5,2.6,7,0,0,1.1,1.3);bx(2.4,7.5,8,-3.4,0,3.4,2.7);bx(4.2,3.6,1.8,.4,-4.3,1.8,4.1);bx(4.2,3.4,1.8,.4,4.3,1.7,5.3);bx(7,1.6,10,-1,0,.4,6.2);
  for(let k=-3;k<=3;k++){const[px,pz]=L(-7*m,k*2*m);caja(.18*m,1.1*m,.18*m,MAD2,px,y,pz,a)}
  {const[px,pz]=L(-7*m,0);for(const h of[.55,1])caja(.1*m,.1*m,12.4*m,MAD,px,y+h*m,pz,a)}
  {const[px,pz]=L(-8.5*m,5*m);caja(.15*m,1.2*m,2*m,MAD2,px,y,pz,a);caja(.1*m,1*m,1.9*m,PAN,px,y+.6*m,pz,a)}}
 // ---------- 8) O Paredón ----------
 {const[[ax,az],[bx_,bz_]]=D.paredon,dx=bx_-ax,dz=bz_-az,l=Math.hypot(dx,dz),an=Math.atan2(dz,dx),cx=(ax+bx_)/2,cz=(az+bz_)/2;
  caja(l+.03,.11,7*m,GRA2,cx,-.07,cz,an,true);
  const top=new THREE.Mesh(prep(new THREE.BoxGeometry(l+.03,.004,6.2*m)).rotateY(-an).translate(cx,.04+.002,cz),GRA);top.name='paredon_cies';top.receiveShadow=true;G.add(top);SUELOS.push(top);
  for(const s of[-1,1])caja(l+.03,.9*m,.6*m,GRA,cx-Math.sin(an)*s*3.2*m,.042,cz+Math.cos(an)*s*3.2*m,an,true);
  for(let k=0;k<26;k++){const t=k/25,r=(.6+rn()*1.2)*m;roca(new THREE.IcosahedronGeometry(r,0),k*1.7,.3,ax+dx*t+(rn()-.5)*.01-Math.sin(an)*(rn()<.5?-1:1)*4.4*m,-.03,az+dz*t+Math.cos(an)*(rn()<.5?-1:1)*4.4*m)}}
 // ---------- 9) Rodas: pasarelas sobre la duna y el socorrista ----------
 for(const[x0,z,x1,y]of D.pasarelas){const l=x1-x0,cx=(x0+x1)/2;caja(l,.003,2*m,MAD,cx,y+.004,z,0);for(let t=0;t<=l;t+=.04)for(const s of[-1,1])caja(.12*m,.6*m,.12*m,MAD2,x0+t,y,z+s*1*m,0)}
 {const[x,z,y]=D.socorrista,y0=y-.002;for(const s of[-1,1])for(const t of[-1,1])caja(.14*m,3*m,.14*m,BLA,x+s*.6*m,y0,z+t*.6*m,0);
  caja(1.6*m,.15*m,1.6*m,BLA,x,y0+3*m,z,0);caja(.9*m,.8*m,.15*m,CRZ,x,y0+3.15*m,z+.65*m,0);caja(.8*m,.12*m,.8*m,CRZ,x,y0+3.4*m,z,0);
  pon(new THREE.CylinderGeometry(.04*m,.04*m,4*m,4),HIE,x+.8*m,y0+5*m,z+.8*m);caja(.05*m,.8*m,1.2*m,CRZ,x+.8*m,y0+6.4*m,z+1.4*m,0)}
 // ---------- 10) camping de O Faro ----------
 {const TC=['#e2572b','#2f6fb5','#3f8a3c','#e8c23a','#9b3fb0','#d8d4c4','#2b4c7a'].map(c=>M(c,{roughness:.7}));
  for(const[x,z,y,a,c,s]of(LT?D.tiendas.filter((t,i)=>i%2===0):D.tiendas)){const g=new THREE.SphereGeometry(1,10,5,0,Math.PI*2,0,Math.PI/2);const w=(1.4+s*.9)*m;g.scale(w*1.1,w*.75,w*.85);pon(g,TC[c],x,y-.001,z,a);
   if(s>.6){const[px,pz]=LOC(x,z,a)(2.6*m,0);caja(1.6*m,.06*m,.7*m,MAD,px,y+.7*m,pz,a);caja(1.6*m,.06*m,.25*m,MAD,px,y+.4*m,pz+.5*m,a)}}}
 // ---------- 11) postes de madera con las flechas de las rutas ----------
 {const FL=[AMA,VER,M(0x2f6fd6,{roughness:.7}),BLA];for(const[x,z,y]of D.postes){caja(.22*m,2.2*m,.22*m,MAD2,x,y,z,0,true);FL.forEach((f,k)=>caja(1.2*m,.22*m,.06*m,f,x,y+(1.3+k*.25)*m,z,k*.8))}}
 // ---------- 12) bolos de granito en la costa ----------
 {const L_=LT?D.bolos.filter((b,i)=>i%2===0):D.bolos;for(const[x,z,y,r,s]of L_){const g=new THREE.IcosahedronGeometry(1,LT?0:1);g.scale(r*(1+s*.5),r*(.55+s*.35),r*(1.1-s*.3));g.rotateY(s*6.28);roca(g,s*40,.2,x,y,z)}}
 // ---------- juntar las rocas (un solo dibujo) ----------
 if(ROC.length){const g=mergeGeometries(ROC);const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));mm.name='rocas_cies';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);try{colaBVH(mm)}catch(e){}}
 // ---------- 13) toxo, xesta y brezo ----------
 {const L_=LT?D.toxos.filter((t,i)=>i%3===0):D.toxos;const g=new THREE.IcosahedronGeometry(1,0);g.scale(1,.55,1);g.translate(0,.3,0);
  const im=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:1}),L_.length);im.name='toxos_cies';
  const CO=['#3c4a26','#46532c','#53602f','#4a4f2a','#6f7a3a'].map(c=>new THREE.Color(c)),FL=[new THREE.Color('#c9a82a'),new THREE.Color('#b8962c')],BR=new THREE.Color('#6b4a5a');
  const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  L_.forEach(([x,z,y,s,h],i)=>{e.set(0,h*.0628,0);q.setFromEuler(e);M4.compose(v.set(x,y-.001,z),q,sc.set(s*(1+(h%7)*.06),s*.8,s));im.setMatrixAt(i,M4);im.setColorAt(i,h<22?FL[h%2]:h<30?BR:CO[h%5])});
  im.castShadow=false;im.receiveShadow=true;im.computeBoundingSphere();G.add(im)}
 // ---------- 14) gaviotas patiamarelas sobre los acantilados ----------
 if(typeof GAV!=='undefined'&&GAV.im){const B_=[];let n=0;for(const[x,z,y,k]of D.gaviotas){const kk=LT?Math.ceil(k/2):k,bd=[];for(let i=0;i<kk;i++)bd.push({r:.25+rn()*.9,w:(.2+rn()*.25)*(rn()<.5?-1:1),a:rn()*6.28,h:.15+rn()*.7,hp:rn()*6.28});B_.push({x,z,y,bd});n+=kk}
  const im=new THREE.InstancedMesh(GAV.im.geometry,GAV.im.material,n);im.name='gaviotas_cies';im.frustumCulled=false;im.castShadow=false;
  const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3(.7,.7,.7);let tA=performance.now();
  im.onBeforeRender=()=>{const t=performance.now(),dt=Math.min(.1,(t-tA)/1000);tA=t;let i=0;
   for(const B of B_)for(const g of B.bd){g.a+=g.w*dt;const r=g.r*(1+.25*Math.sin(g.a*.7+g.hp)),x=B.x+Math.cos(g.a)*r,z=B.z+Math.sin(g.a)*r,y=B.y+g.h+.08*Math.sin(g.a*1.3+g.hp);
    const hd=g.a+(g.w>0?Math.PI/2:-Math.PI/2);e.set((g.w>0?-1:1)*.35,-hd,0,'YXZ');q.setFromEuler(e);M4.compose(v.set(x,y,z),q,sc);im.setMatrixAt(i++,M4)}
   im.instanceMatrix.needsUpdate=true};
  G.add(im);CIE.gav=im}
 // ---------- juntar por material ----------
 const junta=(P_,nombre,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=nombre;mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}}};
 junta(PARTS,'piezas_cies',false);
 // ---------- noche: lámparas y el haz del Faro de Cíes ----------
 {const ref=lamparas[0].m;ref.frustumCulled=false;ref.onBeforeRender=()=>{const t=performance.now()/1000,nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0,on=THREE.MathUtils.smoothstep(nf,.25,.6);
   if(CIE.haz){CIE.haz.rotation.y=-t*.42;CIE.hazMat.opacity=(LT?.16:.22)*on;CIE.haz.visible=on>.01}
   for(const L of lamparas){let k=1;if(L.tipo==='porta')k=(t%8)<.6||((t%8)>1.4&&(t%8)<2)?1:.05;else if(L.tipo==='peito')k=(t%5)<.5?1:.05;else if(L.tipo==='bicos')k=(t%4)<.4||((t%4)>1&&(t%4)<1.4)?1:.05;
    L.m.material.emissiveIntensity=.3+on*4*k}}}
 root.add(G);junta(SOLID,'piezas_cies_solidas',true);for(const mm of SUELOS)try{colaBVH(mm,true)}catch(e){}
 CIE.G=G;CIE.ms=Math.round(performance.now()-t0)}
// ---------- fin de cies.js
