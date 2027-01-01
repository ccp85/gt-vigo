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
// Segunda pasada (dic 2026), con los colores y manchas de la ortofoto del IGN como referencia:
// · Suelo dibujado (cies_suelo.jpg) con grano de cerca (cies_grano.jpg): granito tostado en toda la costa, matorral, prado,
//   pinocha bajo las masas de pinar, duna con barrón y sendas y pista de tierra. Fuera las manchas amarillas y el asfalto.
// · Playas de la cara este con arena que baja al agua; fuera el muro, los cubos de escollera y las calas de la cara oeste.
// · 4.200 bolos de granito, islotes, matorral nuevo y el pinar en masas (el del paquete PNG era el antiguo).
// · Centro de visitantes de San Estevo, restaurante de Rodas, caseta de información y el barco de la ría en el muelle.
// · El mar sigue hacia el oeste y el sur, más allá del borde del mapa.
// Datos en cies_detalle.json (fuente/herramientas/cies_hornear.py) y cies2_detalle.json (cies2_hornear.py).
const CIE={root:null,datos:null,carga:null};window.__CIE=CIE;
function ciesChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='cies'&&q.root.parent);if(!z||CIE.root===z.root)return;
 const r=z.root;CIE.root=r;
 (CIE.carga||(CIE.carga=Promise.all(['cies_detalle.json','cies2_detalle.json'].map(f=>fetch(f).then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(([a,b])=>(a.b=b,a)))).then(d=>{CIE.datos=d;if(CIE.root!==r||!r.parent)return;
  setTimeout(()=>{if(!r.parent)return;try{ciesCrea(r,d)}catch(e){console.warn('cies',e);CIE.err=String(e)+' '+String(e.stack).slice(0,600)}},1100)}).catch(e=>{CIE.carga=null;CIE.root=null;console.warn('cies json',e)})}
// suelo dibujado de las islas: lámina vista desde arriba y grano (hierba, granito con grietas, arena) que en lo empinado va por las paredes
function ciesTex(f,rep){const t=new THREE.TextureLoader().load(f,q=>{q.needsUpdate=true});t.flipY=false;t.colorSpace=rep?THREE.NoColorSpace:THREE.SRGBColorSpace;t.wrapS=t.wrapT=rep?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=window.LITE?2:8;return t}
function ciesSuelo(m,R){if(m.userData.cie)return m;m.userData.cie=1;const T=CIE.tx||(CIE.tx=[ciesTex('cies_suelo.jpg',false),ciesTex('cies_grano.jpg',true)]);
 const U={uCiM:{value:T[0]},uCiG:{value:T[1]},uCiR:{value:new THREE.Vector4(R[0],R[1],R[2],R[3])},uCiA:{value:ORI.tx('arena_c')}},prev=m.onBeforeCompile;
 m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);Object.assign(sh.uniforms,U);
  sh.vertexShader='varying vec3 vWci;varying vec3 vNci;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWci=(modelMatrix*vec4(transformed,1.)).xyz;vNci=mat3(modelMatrix)*objectNormal;');
  sh.fragmentShader='uniform sampler2D uCiM,uCiG,uCiA;uniform vec4 uCiR;varying vec3 vWci;varying vec3 vNci;\nfloat hCi(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat nCi(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hCi(i),hCi(i+vec2(1,0)),f.x),mix(hCi(i+vec2(0,1)),hCi(i+vec2(1,1)),f.x),f.y);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 cn=abs(normalize(vNci+vec3(0.,1e-5,0.)));float cl=(1.-smoothstep(.05,.6,cn.y))*4.;   // en las paredes, la lámina borrosa: sin rayas verticales
    vec3 cb=texture2D(uCiM,(vWci.xz-uCiR.xy)/uCiR.zw,cl).rgb;vec3 cw=pow(cn,vec3(4.));cw/=cw.x+cw.y+cw.z;
    vec3 cg=vec3(0.);for(int k=0;k<2;k++){float e=k==0?1.1:7.3;cg+=.5*(texture2D(uCiG,vWci.zy*e).rgb*cw.x+texture2D(uCiG,vWci.xz*e).rgb*cw.y+texture2D(uCiG,vWci.xy*e).rgb*cw.z);}
    float kr=smoothstep(-.01,.035,cb.r-cb.g),ka=smoothstep(.42,.6,cb.g),dt=mix(mix(cg.r,cg.g,kr),cg.b,ka)*2.;
    diffuseColor.rgb*=cb*mix(1.,dt,mix(1.15,.8,ka));
    // arena: la misma que la de la playa (orilla.js), con sus manchas y su grano
    float ar=smoothstep(.50,.66,cb.g)*(1.-smoothstep(.16,.30,cb.r-cb.b))*smoothstep(.72,.9,cn.y);
    if(ar>.003){vec2 q=vWci.xz;vec3 ac=mix(vec3(.47,.355,.215),vec3(.60,.48,.315),smoothstep(.22,.78,nCi(q*1.7)*.55+nCi(q*6.3+3.1)*.45))*vec3(${ORI.TONO[0].slice(3).map(v=>v.toFixed(3)).join(',')})*(.93+.12*nCi(q*23.+9.7));
     float fa=max(length(fwidth(q)),1e-6);vec2 qa=q*19.,qb=vec2(q.y,-q.x)*5.3+.31;vec3 ba=textureLod(uCiA,qa,max(6.,log2(fa*13760.))).rgb,bb=textureLod(uCiA,qb,max(6.,log2(fa*3838.))).rgb;
     if(ba.g>.01)ac*=clamp(texture2D(uCiA,qa).rgb/max(ba,vec3(.01)),.72,1.24)*mix(1.,clamp(dot(texture2D(uCiA,qb).rgb/max(bb,vec3(.01)),vec3(.33)),.84,1.14),.8);
     diffuseColor.rgb=mix(diffuseColor.rgb,ac,ar);}}`)};
 m.customProgramCacheKey=()=>'cieSuelo2';m.needsUpdate=true;
 // lo mismo en TSL para las páginas con WebGPU
 if(typeof gpuFx==='function'&&typeof GT!=='undefined'&&typeof TSL!=='undefined')try{const{vec2,vec3,float,texture,positionWorld:W,normalWorld,abs,pow,mix,smoothstep}=TSL;
  GT.cadena(m,b=>{const cb=texture(T[0],W.xz.sub(vec2(R[0],R[1])).div(vec2(R[2],R[3]))).bias(smoothstep(.05,.6,abs(normalWorld.y)).oneMinus().mul(4)).rgb,p4=pow(abs(normalWorld),vec3(4)),cw=p4.div(p4.x.add(p4.y).add(p4.z).max(1e-4));let cg=vec3(0);
   for(const e of[1.1,7.3])cg=cg.add(texture(T[1],W.zy.mul(e)).rgb.mul(cw.x).add(texture(T[1],W.xz.mul(e)).rgb.mul(cw.y)).add(texture(T[1],W.xy.mul(e)).rgb.mul(cw.z)).mul(.5));
   const kr=smoothstep(-.01,.035,cb.r.sub(cb.g)),ka=smoothstep(.42,.6,cb.g),dt=mix(mix(cg.r,cg.g,kr),cg.b,ka).mul(2);
   const q=W.xz,vn=GT.vn,ar=smoothstep(.50,.66,cb.g).mul(smoothstep(.16,.30,cb.r.sub(cb.b)).oneMinus()).mul(smoothstep(.72,.9,abs(normalWorld.y))),tA=ORI.tx('arena_c'),qa=q.mul(19),qb=vec2(q.y,q.x.negate()).mul(5.3).add(.31),fa=TSL.max(TSL.length(TSL.fwidth(q)),1e-6);
   const ba=texture(tA,qa).level(TSL.max(6,TSL.log2(fa.mul(13760)))).rgb,bb=texture(tA,qb).level(TSL.max(6,TSL.log2(fa.mul(3838)))).rgb,tk=TSL.step(.01,ba.g),mn=vec3(.01,.01,.01);   // arena: la misma que la de la playa (orilla.js)
   const ac=mix(vec3(.47,.355,.215),vec3(.60,.48,.315),smoothstep(.22,.78,vn(q.mul(1.7)).mul(.55).add(vn(q.mul(6.3).add(3.1)).mul(.45)))).mul(vec3(...ORI.TONO[0].slice(3))).mul(vn(q.mul(23).add(9.7)).mul(.12).add(.93))
    .mul(mix(vec3(1,1,1),TSL.clamp(texture(tA,qa).rgb.div(TSL.max(ba,mn)),.72,1.24),tk)).mul(mix(float(1),TSL.clamp(TSL.dot(texture(tA,qb).rgb.div(TSL.max(bb,mn)),vec3(.33,.33,.33)),.84,1.14),tk.mul(.8)));
   return mix(b.mul(cb).mul(mix(float(1),dt,mix(1.15,.8,ka))),ac,ar)})}catch(e){console.warn('cies gpu',e)}
 return m}
// mar más allá del borde oeste y sur del mapa (antes, desde el Monte Faro, el agua se cortaba en línea recta)
function ciesMar(){if(CIE.mar||typeof MARG==='undefined'||!MARG||!MAPA)return;const m=new THREE.MeshStandardMaterial({color:0x2a3f9a});aguaSamil(m);WATERS.push(m);const x0=MAPA.ox,z0=MAPA.oy,z1=z0+MAPA.h/MAPA.res,L=[];
 for(const[a,b,c,d]of[[x0-170,x0,z0-60,z1+60]]){const g=new THREE.PlaneGeometry(b-a,d-c,1,1);g.rotateX(-Math.PI/2);g.translate((a+b)/2,0,(c+d)/2);L.push(g)}
 const q=new THREE.Mesh(L[0],m);q.name='mar_cies';q.position.y=MARG.position.y;q.renderOrder=-1;q.receiveShadow=false;scene.add(q);CIE.mar=q;
 // en los últimos 130 m del mapa el fondo baja hasta lo hondo, para que no se vea la costura entre los dos mares
 let n=0;const iv=setInterval(()=>{if(++n>240||window.__APF&&window.__APF.off){clearInterval(iv);return}if(!window.__APF||!window.__APF.listo)return;clearInterval(iv);
  const t=UPF.uPf.value,W=t.image.width,H=t.image.height,d=t.image.data,k=Math.max(2,Math.round(1.7/(UCO.uCoR.value.z/W)));
  for(let j=0;j<H;j++)for(let i=0;i<k&&i<W;i++){const a=1-i/k,f=a*a*(3-2*a),o=(j*W+i)*4;d[o]=Math.round(d[o]+(255-d[o])*f);d[o+1]=Math.round(d[o+1]*(1-f))}t.needsUpdate=true},500)}
function ciesCrea(root,D){const N=D.b;try{ciesMar()}catch(e){console.warn('mar cies',e)}
 const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='cies_detalle';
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
 // ---------- 1) suelo: las superficies de la propia maqueta, con el suelo dibujado (sin triángulos de más) ----------
 {const mats=new Map();let nv=0;const fuera=[];
  root.traverse(o=>{if(!o.isMesh)return;
   if(o.name==='orilla_arena'||o.name==='vida_playa'){                       // las calas y bañistas de la cara oeste no existen: cantil
    if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere();if(o.boundingSphere.center.x<-79.3)fuera.push(o)}
    else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(o.geometry.boundingBox.max.x<-79.3)fuera.push(o)}return}
   if(o.isInstancedMesh||Array.isArray(o.material)||!/^(verde|tierra|playa|roca|muro_costa|calzada|aceras|faldon)/.test(o.name))return;
   // también las que ya van juntas en un lote o en trozos: al cambiarles el material, el lote se rehace solo (firma)
   const g=o.geometry;nv+=g.attributes.position.count;
   const viejo=o.userData.materialReal||o.material;let m=mats.get(viejo);
   if(!m){m=LT?new THREE.MeshLambertMaterial({color:0xffffff,side:viejo.side}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,side:viejo.side});
    m.name='suelo_cies';m.flatShading=!g.attributes.normal;if(viejo.polygonOffset){m.polygonOffset=true;m.polygonOffsetFactor=viejo.polygonOffsetFactor;m.polygonOffsetUnits=viejo.polygonOffsetUnits}ciesSuelo(m,N.suelo);mats.set(viejo,m)}
   o.material=m});
  for(const o of fuera)o.parent.remove(o);CIE.vertices=nv}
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
 // ---------- 3) playas del este: la arena baja suave al agua y tapa el muro de la orilla ----------
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(N.playas.p,3));g.setIndex(N.playas.i);g.computeVertexNormals();
  const mt=new THREE.MeshStandardMaterial({color:0xfffaf0,roughness:.9,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});try{arenaReal(mt)}catch(e){}
  const p=new THREE.Mesh(g,mt);p.name='playa_cies';p.receiveShadow=true;p.userData.noLote=1;G.add(p);SUELOS.push(p)}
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
 // ---------- 12) islotes y agujas de granito frente a la cara oeste ----------
 N.islotes.forEach(([x,z,r,s])=>{const g=new THREE.IcosahedronGeometry(r,LT?1:2);g.scale(1+s*.4,.75+s*.55,1.25-s*.4);roca(g,s*40,.42,x,-.03,z,s*6.28)});
 // ---------- juntar las rocas (un solo dibujo) ----------
 if(ROC.length){const g=mergeGeometries(ROC);const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));mm.name='rocas_cies';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);try{colaBVH(mm)}catch(e){}}
 // ---------- 13) bolos, toxo, xesta, brezo y barrón: por instancias, en franjas para no dibujar lo que no se ve ----------
 {const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3(),FR=[];
  const siembra=(L_,geo,mat,nom,pon,lejos)=>{const K_=new Map();for(const it of L_){const k=Math.floor(it[1]/8);(K_.get(k)||K_.set(k,[]).get(k)).push(it)}
   for(const L of K_.values()){const im=new THREE.InstancedMesh(geo,mat,L.length);im.name=nom;L.forEach((it,i)=>pon(im,it,i));im.castShadow=!LT&&nom==='bolos_cies';im.receiveShadow=true;im.computeBoundingSphere();G.add(im);if(lejos)FR.push([im,lejos])}};
  const bulto=(n,amp,seed,det)=>{const L=[];for(let k=0;k<n;k++){let g=new THREE.IcosahedronGeometry(1,det);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+amp*(Math.sin(x*3.7+seed+k)*Math.cos(z*4.3-seed)+.5*Math.sin(y*6.1+k*2+seed));p.setXYZ(i,x*f,y*f,z*f)}
    g.computeVertexNormals();if(k){const a=k*2.4+seed,s=.55+.2*Math.sin(k*5);g.scale(s,s*.9,s);g.translate(Math.cos(a)*.75,-.1,Math.sin(a)*.75)}L.push(prep(g))}const g=mergeGeometries(L);
   // más oscuro por debajo
   const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const f=.6+.4*Math.min(1,Math.max(0,p.getY(i)*.7+.55));c[i*3]=c[i*3+1]=c[i*3+2]=f}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
  const CB=['#a79c88','#b8ad97','#958a77','#c2b8a2','#8a8371'].map(c=>new THREE.Color(c)),gB=[bulto(1,.13,1.3,LT?0:1),bulto(2,.16,4.1,LT?0:1)],mB=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
  for(const t of[0,1])siembra((LT?N.bolos.filter((b,i)=>i%3===0):N.bolos).filter((b,i)=>i%2===t),gB[t],mB,'bolos_cies',(im,[x,z,y,r,s],i)=>{e.set(s*.5-.25,s*6.28,(s*7%1)*.5-.25);q.setFromEuler(e);M4.compose(v.set(x,y,z),q,sc.set(r*(1+s*.5),r*(.6+(s*13%1)*.4),r*(1.15-s*.3)));im.setMatrixAt(i,M4);im.setColorAt(i,CB[(s*97|0)%5])});
  const CO=['#5d6a34','#6b7540','#7d8148','#565f30','#87864e'].map(c=>new THREE.Color(c)),FL=[new THREE.Color('#8f8440'),new THREE.Color('#857c42')],BR=new THREE.Color('#7d5a63'),gM=bulto(3,.2,2.2,LT?0:1),mM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
  // en el ordenador, matas de hoja como las de los barrios (arbolreal.js); en el móvil, o si no están, el bulto sencillo
  let RM=LT?N.matas.filter((b,i)=>i%4===0):N.matas;const CH=[0x6b7a3a,0x7a8444,0x5b6b32,0x868a4c];
  if(!LT&&typeof arbPon==='function')for(const[x,z,y,s,h]of RM)arbPon(x,y-s*.2,z,s*1.25,s*(1.5+(h%5)*.12),'ma',h<11?0xa89a45:h<15?0x80686a:CH[h%4]);   // el bulto queda dentro, de relleno
  siembra(RM,gM,mM,'toxos_cies',(im,[x,z,y,s,h],i)=>{e.set(0,h*.0628,0);q.setFromEuler(e);M4.compose(v.set(x,y+s*.12,z),q,sc.set(s*(1+(h%7)*.07),s*.55,s));im.setMatrixAt(i,M4);im.setColorAt(i,h<9?FL[h%2]:h<14?BR:CO[h%5])},LT?14:30);
  // barrón de la duna: penachos de hojas finas
  const hj=[];for(let k=0;k<9;k++){const a=k*2.4,l=.5+.5*((k*37)%10)/10,g=new THREE.BufferGeometry(),cx=Math.cos(a),sz=Math.sin(a),w=.07;g.setAttribute('position',new THREE.Float32BufferAttribute([-sz*w,0,cx*w,sz*w,0,-cx*w,cx*l*.7,1.1+l*.6,sz*l*.7],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));hj.push(g)}
  siembra(LT?N.barron.filter((b,i)=>i%3===0):N.barron,mergeGeometries(hj),new THREE.MeshStandardMaterial({color:0xa9ab6c,roughness:1,side:THREE.DoubleSide}),'barron_cies',(im,[x,z,y,s,h],i)=>{e.set(0,h*.0628,0);q.setFromEuler(e);M4.compose(v.set(x,y,z),q,sc.set(s*1.4,s*1.6,s*1.4));im.setMatrixAt(i,M4)},9);
  let tv=0;CIE.lejos=()=>{const t=performance.now();if(t-tv<400||!window.pcam)return;tv=t;const c=(window.__CAMV&&window.__CAMV.p)||pcam.position.toArray();for(const[im,d]of FR){const b=im.boundingSphere;im.visible=Math.hypot(b.center.x-c[0],b.center.z-c[2])-b.radius<d}}}
 // ---------- 13 b) edificios: San Estevo, el restaurante de Rodas, la caseta y el barco en el muelle ----------
 {const TEJ=M(0x7a4636,{roughness:.95}),TOL=M(0xf3efe4,{roughness:.8}),MV=1/40;               // 1 m de alto = 0,025
  for(const o of root.children.flatMap(c=>c.name==='edificios'?c.children:[c]))if(o.isMesh&&!Array.isArray(o.material)&&/^#(e0553a|e8743f|dc653c|f08a4b)$/.test(o.material.name)){o.material=o.material.clone();o.material.color.set('#7a4636')}
  const casa=([x0,z0,ya,yb],ang)=>{const L=LOC(x0,z0,ang),y0=yb-.02;return{y:ya+.004,L,ang,
   B:(w,h,l,mat,u,v,y,sol=true)=>{const[x,z]=L(u*m,v*m);caja(w*m,h*MV,l*m,mat,x,ya+.004+y*MV,z,ang,sol)},
   plinto:(w,l,u=0,v=0)=>{const[x,z]=L(u*m,v*m);caja(w*m,ya+.004-y0,l*m,GRA2,x,y0,z,ang,true)},
   tejado:(w,h,l,u,v,y)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);g.scale(m,MV,m);const[x,z]=L(u*m,v*m);pon(g,TEJ,x,ya+.004+y*MV,z,ang,true)}}};
  // antiguo monasterio de San Estevo: cuerpo largo de piedra de dos alturas con teja, ala baja y patio con cruceiro
  {const c=casa(N.centro,.25);c.plinto(20,31);c.B(9,5.6,24,GRA,-3,0,0);c.tejado(10.4,2.8,25,-3,0,5.6);c.B(8,3.2,8,GRA,5.4,-8,0);c.tejado(9.2,2,9,5.4,-8,3.2);
   for(let k=-4;k<=4;k++){c.B(.12,1.1,1.1,GRAO,1.56,k*2.6,3.7,false);c.B(.1,.2,1.5,BLA2,1.6,k*2.6,3.45,false);c.B(.12,1.1,1.1,GRAO,-7.56,k*2.6,3.7,false);if(k%2)c.B(.12,1.1,1.1,GRAO,1.56,k*2.6,1.2,false)}
   c.B(.14,2.4,1.7,MAD2,1.58,2.6,0,false);c.B(.12,1.1,1.2,GRAO,9.46,-8,1.2,false);
   c.B(1.8,.4,1.8,GRA2,6,6,0);c.B(1.1,.4,1.1,GRA2,6,6,.4);c.B(.32,3,.32,GRA,6,6,.8);c.B(.3,.28,1.3,GRA,6,6,3.2);c.B(.1,1.3,2.2,PAN,3.6,10,.7,false);c.B(.14,2,.14,MAD2,3.6,9,0,false);c.B(.14,2,.14,MAD2,3.6,11,0,false)}
  // restaurante de Rodas: planta baja blanca con teja y terraza de madera con parasoles mirando a la playa
  {const c=casa(N.restaurante,0);c.plinto(20,19);c.B(7.5,3.3,15,BLA,-5,0,0);c.B(7.7,.5,15.2,GRA,-5,0,0,false);c.tejado(8.9,2,16.2,-5,0,3.3);
   for(let k=-2;k<=2;k++)c.B(.12,k===0?2.3:1.4,2,k===0?MAD2:GRAO,-1.2,k*2.9,k===0?0:.9,false);
   c.B(10.5,.12,16,MAD,4.2,0,.02);for(const u of[1.8,5,8])for(const v of[-6,-2,2,6]){c.B(1.5,.07,1.5,MAD2,u,v,.8,false);c.B(.12,2.4,.12,HIE,u,v,.1,false);for(const s of[-1,1])c.B(.5,.5,1.2,MAD,u+s*1.1,v,.1,false);
    const[x,z]=c.L(u*m,v*m);pon(new THREE.ConeGeometry(1.75*m,.7*MV,8),TOL,x,c.y+2.75*MV,z)}
   for(let k=-4;k<=4;k++)c.B(.12,1,.12,MAD2,9.4,k*2,0,false);c.B(.1,.1,16,MAD,9.4,0,1,false)}
  // caseta de información del Parque, de madera, al salir del muelle
  {const c=casa(N.caseta,0);c.plinto(5.6,6.6);c.B(4,2.7,5,MAD,0,0,0);c.tejado(5.2,1.1,6,0,0,2.7);c.B(.1,1.1,2.6,GRAO,2.03,0,1.1,false);c.B(.5,.1,3,MAD2,2.2,0,1,false);c.B(.1,1.5,2.4,PAN,3.2,4.6,.6,false);c.B(.1,1.4,1.6,VER,3.2,-4.6,.7,false)}
  // barco de la ría (Vigo–Cangas–Cíes), amarrado en la punta del muelle
  {const F=new THREE.Group(),x=-74.79,z=40.78,hu=[[-13,-2.4],[-13.4,0],[-13,2.4],[-9,3.1],[4,3.1],[9.5,2.1],[13.5,0],[9.5,-2.1],[4,-3.1],[-9,-3.1]];const PF=new Map(),pf=(g,mt)=>{g=prep(g);if(!PF.has(mt))PF.set(mt,[]);PF.get(mt).push(g)};
   const casco=(k,y,h,mt)=>{const s=new THREE.Shape();hu.forEach(([u,v],i)=>s[i?'lineTo':'moveTo'](u*k,v*k));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y,0);g.scale(m,MV,m);pf(g,mt)},AZ=M(0x1f4f8f,{roughness:.5});
   const b=(w,h,l,u,y,v,mt)=>{const g=new THREE.BoxGeometry(w,h,l);g.translate(u,y+h/2,v);g.scale(m,MV,m);pf(g,mt)};
   casco(.95,-1,1.5,AZ);casco(1,.5,1.1,BLA);b(18,2.1,5,-2,1.6,0,BLA);b(16.5,.9,5.06,-2,2.35,0,VID);b(18.6,.15,5.4,-2,3.7,0,BLA2);b(3.2,1.8,3.6,4.6,3.8,0,BLA);b(3.3,.75,3.7,4.7,4.5,0,VID);
   for(let k=0;k<6;k++)for(const s of[-1,1])b(.6,.5,1.8,-9.5+k*2.2,3.85,s*1.3,AZ);for(const s of[-1,1]){b(15,.07,.07,-3.6,4.9,s*2.6,HIE);for(let k=0;k<8;k++)b(.07,1.1,.07,-11+k*2.1,3.85,s*2.6,HIE)}
   b(.1,2.6,.1,4,5.6,0,HIE);b(.6,.7,.6,-10.5,1.6,1.8,ROJ);
   for(const[mt,gs]of PF){const q=new THREE.Mesh(mergeGeometries(gs),mt);q.castShadow=!LT;q.receiveShadow=true;F.add(q)}
   F.name='barco_cies';F.rotation.y=Math.PI/2;F.position.set(x,-.03,z);G.add(F);CIE.barco=F}}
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
 {const ref=lamparas[0].m;ref.frustumCulled=false;ref.onBeforeRender=()=>{CIE.lejos&&CIE.lejos();const t=performance.now()/1000;if(CIE.barco){CIE.barco.position.y=-.03+Math.sin(t*.9)*.0022;CIE.barco.rotation.x=Math.sin(t*.7)*.012}const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0,on=THREE.MathUtils.smoothstep(nf,.25,.6);
   if(CIE.haz){CIE.haz.rotation.y=-t*.42;CIE.hazMat.opacity=(LT?.16:.22)*on;CIE.haz.visible=on>.01}
   for(const L of lamparas){let k=1;if(L.tipo==='porta')k=(t%8)<.6||((t%8)>1.4&&(t%8)<2)?1:.05;else if(L.tipo==='peito')k=(t%5)<.5?1:.05;else if(L.tipo==='bicos')k=(t%4)<.4||((t%4)>1&&(t%4)<1.4)?1:.05;
    L.m.material.emissiveIntensity=.3+on*4*k}}}
 root.add(G);junta(SOLID,'piezas_cies_solidas',true);for(const mm of SUELOS)try{colaBVH(mm,true)}catch(e){}
 CIE.G=G;CIE.ms=Math.round(performance.now()-t0)}
// ---------- fin de cies.js
