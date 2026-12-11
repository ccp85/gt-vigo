// ---------- Aeropuerto de Peinador y aeroclub (peinador.js) ----------
// Zona nueva «peinador» (fuera del mapa de siempre, al este de Lavadores): el suelo (terreno, Avenida do Aeroporto, pista,
// rodaje, plataformas y marcas) viene en peinador_glb_1.png; los árboles y farolas en peinador_inst.json; las celdas
// (tipo de suelo y altura, como vigo_mapa) en peinador_celdas.png. Aquí se monta lo demás: terminal con pasarelas, torre de
// control, bomberos (SEI), hangar de carga, depósitos de combustible, aviones en sus puestos, el aeroclub (hangar, club y
// avionetas), mangas de viento, luces de pista y de aproximación, valla, casas de Cabral y Peinador y coches aparcados.
// Un avión aterriza y otro despega de vez en cuando. Modelos propios y genéricos (sin marcas de aerolíneas).
// Datos: herramientas/peinador_hornear.py (sale peinador_datos.json, que se mete aquí en la línea "const PED=").
const PED=__PEINADOR_DATOS__;
const PEI={root:null,cel:null,G:null,fondo:null,rutas:false};window.__PEI=PEI;
(async()=>{try{const r=await fetch('peinador_celdas.png?v=1');if(!r.ok)return;const b=await r.blob();
  const bm=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});const C=PED.celdas,c=document.createElement('canvas');c.width=C.w;c.height=C.h;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bm,0,0);PEI.cel=g.getImageData(0,0,C.w,C.h).data;c.width=c.height=1}catch(e){console.warn('peinador celdas',e)}})();
// celdas fuera de vigo_mapa: solo mientras la zona está puesta (si no, como antes: fuera del mapa)
window.__PEC=(x,y)=>{const D=PEI.cel;if(!D||!PEI.root||!PEI.root.parent)return null;const C=PED.celdas;const i=Math.round((x-C.ox)*C.res),j=Math.round((y-C.oy)*C.res);
 if(i<0||j<0||i>=C.w||j>=C.h)return null;const o=(j*C.w+i)*4;if(D[o+3]<128)return null;return{t:Math.round(D[o]/40),z:D[o+1]/255*C.zmax,c:false}};
function peiChk(){const z=ZROOTS.find(q=>q.root&&q.root.name==='peinador'&&q.root.parent);
 if(!z){if(PEI.root){PEI.root=null;peiFondo(false)}return}
 if(PEI.root===z.root){if(!PEI.fondo)peiFondo(true);peiRutas();return}
 const r=z.root,c=PED.RC;if(sueloRap(c[0],c[1])==null)return;PEI.root=r;peiFondo(true);peiRutas();
 setTimeout(()=>{if(!r.parent)return;try{peiCrea(r)}catch(e){console.warn('peinador',e);PEI.err=String(e)+' '+String(e.stack).slice(0,600)}},1200)}
// el relieve lejano (vigo_fondo.json) tenía montes donde ahora está la zona: mientras está puesta se hunden
function peiFondo(on){try{if(typeof FONDO==='undefined'||!FONDO.m)return;const g=FONDO.m.geometry,p=g.attributes.position;
  if(on){if(PEI.fondo||!PEI.cel)return;const [X0,X1,Z0,Z1]=PED.caja,sv=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(x<139.6||x>X1+.6||z<Z0-.6||z>Z1+.6)continue;
    if(p.getY(i)<-.03)continue;if(!window.__PEC(x,z)&&!window.__PEC(x+.6,z)&&!window.__PEC(x,z+.6)&&!window.__PEC(x,z-.6))continue;sv.push(i,p.getY(i));p.setY(i,-3)}PEI.fondo=sv}
  else{const sv=PEI.fondo;if(!sv)return;for(let k=0;k<sv.length;k+=2)p.setY(sv[k],sv[k+1]);PEI.fondo=null}
  p.needsUpdate=true;g.computeBoundingSphere()}catch(e){console.warn('peinador fondo',e)}}
// tráfico y GPS: la avenida, la glorieta y los destinos
function peiRutas(){if(PEI.rutas)return;try{if(typeof RUTAS==='undefined'||!RUTAS)return;PEI.rutas=true;
  const nuevas=[];for(const p of PED.rutas){let L=0;const acc=[0];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i++){if(i)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(i)acc.push(L);x0=Math.min(x0,p[i][0]);y0=Math.min(y0,p[i][1]);x1=Math.max(x1,p[i][0]);y1=Math.max(y1,p[i][1])}
   const r={c:'P',b:false,u:1,p,acc,L,bb:[x0,y0,x1,y1],ring:false,ends:[p[0],p[p.length-1]]};RUTAS.push(r);nuevas.push(r)}
  // grafo del tráfico (NODOS, ya construido): se enganchan los extremos y se recalcula qué tramos acaban en nada
  try{if(typeof NODOS!=='undefined'&&NODOS.size){for(const r of nuevas)for(let e=0;e<2;e++){const k=kN(...r.ends[e]);if(!NODOS.has(k))NODOS.set(k,[]);NODOS.get(k).push([r,e])}
   const tocar=new Set(nuevas);for(const r of nuevas)for(const e of r.ends)for(const[q]of conexiones(...e))tocar.add(q);for(const r of tocar)if(r.ends)r.dead=[0,1].some(e=>!conexiones(...r.ends[e]).some(([q])=>q!==r))}}catch(e){console.warn('peinador grafo',e)}
  try{GG=null}catch(e){}}catch(e){console.warn('peinador rutas',e)}}
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Peinador/.test(d[0]))){const P_=(t,s)=>[PED.RC[0]+t*PED.D[0]+s*PED.E[0],PED.RC[1]+t*PED.D[1]+s*PED.E[1]];
 const a=P_(0,-6.16),b=P_(-10.2,-5.68);DESTINOS.push(['✈️ Aeroporto de Vigo (Peinador)',+a[0].toFixed(2),+a[1].toFixed(2)],['🛩️ Aeroclub de Vigo',+b[0].toFixed(2),+b[1].toFixed(2)])}}catch(e){}},0);
function peiCrea(root){const t0=performance.now(),LT=!!window.LITE,D=PED,G=new THREE.Group();G.name='peinador_detalle';
 const K=D.K,m=v=>v*K,HA=D.HA,YA=HA+.015,YV=HA+.006;
 const P=(t,s)=>[D.RC[0]+t*D.D[0]+s*D.E[0],D.RC[1]+t*D.D[1]+s*D.E[1]];
 const RYE=-Math.atan2(D.E[1],D.E[0]),RYD=-Math.atan2(D.D[1],D.D[0]);      // eje x local a lo largo de E (través) o de D (pista)
 const T=(x,z)=>cell(x,z).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=2611;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 // ---------------- texturas
 const tMURO=lienzo(256,256,(x,W,H)=>{x.fillStyle='#ffffff';x.fillRect(0,0,W,H);for(let k=0;k<900;k++){const g=Math.random()-.5;x.fillStyle=`rgba(${g>0?255:60},${g>0?255:60},${g>0?255:60},${Math.abs(g)*.18})`;x.fillRect(Math.random()*W,Math.random()*H,2,2)}});
 // fachada de casa: dos huecos por planta (ventana con persiana y marco), 1 u de textura = 1 planta x 2 huecos
 const tCASA=lienzo(128,128,(x,W,H)=>{x.fillStyle='#ffffff';x.fillRect(0,0,W,H);for(let i=0;i<2;i++){const px=i*64+18;x.fillStyle='#d8d2c6';x.fillRect(px-3,30,34,52);x.fillStyle='#2b3440';x.fillRect(px,34,28,44);x.fillStyle='#e8e2d4';x.fillRect(px,34,28,16);
   x.fillStyle='rgba(0,0,0,.25)';for(let l=0;l<5;l++)x.fillRect(px,36+l*3,28,1);x.fillStyle='#9a9a96';x.fillRect(px-4,80,36,4)}x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,124,W,4)});
 const tTEJ=lienzo(128,128,(x,W,H)=>{x.fillStyle='#9a4a2c';x.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=(Math.random()-.5)*36;const gr=x.createLinearGradient(i*16,0,i*16+16,0);gr.addColorStop(0,`rgb(${120+v},${52+v/2},32)`);gr.addColorStop(.5,`rgb(${178+v},${84+v/2},52)`);gr.addColorStop(1,`rgb(${112+v},${48+v/2},30)`);x.fillStyle=gr;x.fillRect(i*16,j*16,16,15)}
  x.fillStyle='rgba(40,20,10,.45)';for(let j=0;j<8;j++)x.fillRect(0,j*16+14,W,2)});
 // muro cortina de la terminal: montantes, travesaños y luz dentro (de noche se enciende con emissiveMap)
 const tVID=lienzo(256,256,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5d7a8e');g.addColorStop(1,'#2c3d4c');x.fillStyle=g;x.fillRect(0,0,W,H);
   x.fillStyle='rgba(255,255,255,.10)';for(let k=0;k<6;k++)x.fillRect(Math.random()*W,0,10+Math.random()*30,H);x.fillStyle='#c9ced3';for(let i=0;i<=8;i++)x.fillRect(i*32-2,0,4,H);for(let j=0;j<=4;j++)x.fillRect(0,j*64-2,W,4)});
 const tVIDn=lienzo(256,256,(x,W,H)=>{x.fillStyle='#000';x.fillRect(0,0,W,H);for(let i=0;i<8;i++)for(let j=0;j<4;j++){if(Math.random()<.15)continue;x.fillStyle=`rgba(255,${226+Math.random()*20|0},${170+Math.random()*40|0},${.55+Math.random()*.4})`;x.fillRect(i*32+3,j*64+3,26,58)}});
 const tPANEL=lienzo(256,64,(x,W,H)=>{x.fillStyle='#e9ecef';x.fillRect(0,0,W,H);x.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<=16;i++)x.fillRect(i*16,0,1,H);x.fillRect(0,31,W,1)});
 const cartel=(txt,sub,fg='#ffffff',bg='#1d3f6e',w=1024,h=160)=>lienzo(w,h,(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`bold ${sub?72:92}px Arial,Helvetica,sans-serif`;x.fillText(txt,W/2,sub?H*.38:H/2);if(sub){x.font='44px Arial,Helvetica,sans-serif';x.fillText(sub,W/2,H*.78)}});
 const tROT=cartel('AEROPORTO DE VIGO','VIGO AIRPORT · VGO');
 const tCLUB=cartel('AEROCLUB DE VIGO','Escola de pilotos','#14324f','#f4f1e8');
 const tSEI=cartel('SEI · BOMBEIROS','','#ffffff','#b5201b',1024,120);
 const tHANG=lienzo(256,256,(x,W,H)=>{x.fillStyle='#b9c0c6';x.fillRect(0,0,W,H);x.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<W;i+=8)x.fillRect(i,0,2,H)});
 const tMANGA=lienzo(64,16,(x,W,H)=>{for(let i=0;i<5;i++){x.fillStyle=i%2?'#ffffff':'#f05a14';x.fillRect(i*W/5,0,W/5,H)}});
 // librea genérica: blanco arriba, panza gris, ventanillas, línea de color y cabina (u: alrededor; v: a lo largo, 0 = cola)
 const librea=(col,ventMin=.2,ventMax=.86)=>lienzo(1024,512,(x,W,H)=>{x.fillStyle='#f6f7f8';x.fillRect(0,0,W,H);x.fillStyle='#c9cdd2';x.fillRect(W*.06,0,W*.38,H);
  x.fillStyle=col;x.fillRect(W*.905,0,W*.012,H*.9);x.fillRect(W*.583,0,W*.012,H*.9);
  x.fillStyle='#2a3038';for(let v=ventMin;v<ventMax;v+=.0135){const yy=H*(1-v);if(Math.abs(v-.83)<.012||Math.abs(v-.27)<.012)continue;x.fillRect(W*.948,yy-3,W*.011,6);x.fillRect(W*.541,yy-3,W*.011,6)}
  x.strokeStyle='rgba(60,70,80,.55)';x.lineWidth=2;for(const v of[.84,.26])for(const u of[.94,.53])x.strokeRect(W*u,H*(1-v)-12,W*.03,22);
  x.fillStyle='#1b2129';for(const u of[.70,.72,.74,.76,.78,.80])x.fillRect(W*u,H*(1-.975),W*.016,H*.012);for(const u of[.77,.795])x.fillRect(W*u,H*(1-.975),W*.02,H*.012)});
 // ---------------- materiales
 const HOR=M(0xc9c6bf,{roughness:.9}),HOR2=M(0x9b9890,{roughness:.92}),BLA=M(0xf2f2ee,{roughness:.6}),GRI=M(0x7c838b,{metalness:.4,roughness:.5}),GRO=M(0x3a3f46,{metalness:.4,roughness:.55}),
  NEG=M(0x1d2024,{roughness:.6}),GOM=M(0x16181b,{roughness:.95}),ROJ=M(0xc22a22,{roughness:.55}),AMA=M(0xf0b928,{roughness:.6}),NAR=M(0xf05a14,{roughness:.6}),AZU=M(0x2a5aa0,{roughness:.6}),
  VID=M(0xffffff,{map:tVID,emissiveMap:tVIDn,emissive:0xffffff,emissiveIntensity:0,roughness:.12,metalness:.35}),PAN=M(0xffffff,{map:tPANEL,roughness:.45,metalness:.2}),
  CAB=M(0x2a3a48,{roughness:.08,metalness:.5}),CRIS=M(0x26313b,{roughness:.1,metalness:.6}),TEJ=M(0xffffff,{map:tTEJ,roughness:.82}),HANG=M(0xffffff,{map:tHANG,roughness:.5,metalness:.3}),
  ROT=M(0xffffff,{map:tROT,roughness:.5}),CLUB=M(0xffffff,{map:tCLUB,roughness:.5}),SEIc=M(0xffffff,{map:tSEI,roughness:.5}),MANGA=M(0xffffff,{map:tMANGA,roughness:.7,side:THREE.DoubleSide}),
  VALLA=new THREE.MeshStandardMaterial({color:0x8e959b,roughness:.6,metalness:.5,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide}),
  LB=M(0xfff6dc,{emissive:0xfff0c8,emissiveIntensity:.1}),LV=M(0x7cff9a,{emissive:0x3cff6a,emissiveIntensity:.1}),LR=M(0xff6a5a,{emissive:0xff2a1a,emissiveIntensity:.1}),
  LA=M(0x8fb6ff,{emissive:0x3a7aff,emissiveIntensity:.1}),LRB=M(0xff4030,{emissive:0xff2010,emissiveIntensity:.4}),LBA=M(0xfff2c0,{emissive:0xffe090,emissiveIntensity:.05});
 const CASAM=(D.cols||['#efe8da']).map(c=>M(c,{map:tCASA,roughness:.9}));
 const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const addM=(geo,mat,mtx,solid=false)=>{const g=prep(geo,!!(mat.map||mat.emissiveMap));g.applyMatrix4(mtx);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!(mat.map||mat.emissiveMap));if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 const cajaUV=(w,h,d,eu,ev)=>{const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<uv.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let u,v;if(ay>.5){u=x;v=z}else if(ax>.5){u=z;v=y}else{u=x;v=y}uv.setXY(i,u/eu,v/(ev||eu))}return g};
 const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 const tejado=(L,W,h,vuelo)=>{const L2=L/2+vuelo,W2=W/2+vuelo;const p=[-L2,0,-W2, L2,0,-W2, L2,h,0, -L2,0,-W2, L2,h,0, -L2,h,0,  -L2,0,W2, -L2,h,0, L2,h,0, -L2,0,W2, L2,h,0, L2,0,W2,
   -L2,0,-W2,-L2,h,0,-L2,0,W2, L2,0,-W2,L2,0,W2,L2,h,0];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const sl=Math.hypot(W2,h),e=m(2.2);
  g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,L/e,0,L/e,sl/e,0,0,L/e,sl/e,0,sl/e, 0,0,0,sl/e,L/e,sl/e,0,0,L/e,sl/e,L/e,0, 0,0,.5,1,1,0, 0,0,1,0,.5,1],2));g.computeVertexNormals();return g};
 const cuatroAguas=(L,W,h,vuelo)=>{const L2=L/2+vuelo,W2=W/2+vuelo,r=Math.max(0,L2-W2);const p=[-L2,0,-W2,L2,0,-W2,r,h,0, -L2,0,-W2,r,h,0,-r,h,0, L2,0,W2,-L2,0,W2,-r,h,0, L2,0,W2,-r,h,0,r,h,0, L2,0,-W2,L2,0,W2,r,h,0, -L2,0,W2,-L2,0,-W2,-r,h,0];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const e=m(2.2);const uv=[];for(let i=0;i<p.length;i+=3)uv.push((p[i]+p[i+2]*.3)/e,(p[i+1]*3+Math.abs(p[i+2]))/e);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g};
 const MX=(x,y,z,ry=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1));
 // caja alineada con el marco del aeropuerto: t (a lo largo de la pista) y s (de través), en u
 const cajaTS=(t0,t1,s0,s1,y0,h,mat,solid=true,uvE)=>{const c=P((t0+t1)/2,(s0+s1)/2),g=uvE?cajaUV(s1-s0,h,t1-t0,uvE[0],uvE[1]):cub(s1-s0,h,t1-t0);add(g,mat,c[0],y0+h/2,c[1],RYE,solid)};
 // ================================================================ 1) terminal
 {const [t0,t1,s0,s1]=D.edif.terminal,h1=m(6.5),h2=m(12.5);
  cajaTS(t0,t1,s0+.02,s1-.02,HA,h1,VID,true,[m(24),h1]);                                      // planta baja acristalada
  cajaTS(t0+.04,t1-.04,s0+.04,s1-.04,HA+h1,h2-h1,PAN,true,[m(40),h2-h1]);                     // planta alta con paneles
  cajaTS(t0+.1,t1-.1,s0-.003,s0+.01,HA+h1+m(.6),m(4.4),VID,false,[m(24),m(4.4)]);             // franja de vidrio arriba (lado tierra)
  cajaTS(t0+.1,t1-.1,s1-.01,s1+.003,HA+h1+m(.6),m(4.4),VID,false,[m(24),m(4.4)]);             // y lado aire
  // cubierta curva volada sobre el lado tierra (marquesina) con pilares
  {const Ls=t1-t0+.16,Ws=(s1-s0)+.42,n=10,pts=[];for(let i=0;i<=n;i++){const a=i/n;pts.push([-Ws/2+a*Ws,h2+m(2.2)*Math.sin(a*Math.PI)])}
   const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))sh.lineTo(p[0],p[1]);for(let i=n;i>=0;i--)sh.lineTo(pts[i][0],pts[i][1]+m(.9));sh.closePath();
   const g=new THREE.ExtrudeGeometry(sh,{depth:Ls,bevelEnabled:false});g.translate(0,0,-Ls/2);const c=P((t0+t1)/2,(s0+s1)/2-.16);add(g,BLA,c[0],HA,c[1],RYE,false);
   for(let t=t0+.05;t<=t1-.04;t+=.3){const p=P(t,s0-.3);add(cil(m(.45),m(.55),h2+m(1),8),BLA,p[0],HA+.028+(h2+m(1))/2,p[1])}}
  // cartel en la fachada de tierra
  {const c=P((t0+t1)/2,s0-.005);const g=new THREE.PlaneGeometry(m(70),m(70)*160/1024);add(g,ROT,c[0],HA+h1+m(2.6),c[1],RYE-Math.PI/2)}
}
 // ================================================================ 2) aviones (modelos genéricos de pocos polígonos)
 const SPEC={A320:{L:37.6,R:1.98,span:35.8,root:6.3,tip:1.6,sweep:.45,fin:6.3,eng:'turbo',y:3.4,col:'#1f4e8c'},A321:{L:44.5,R:1.98,span:35.8,root:6.3,tip:1.6,sweep:.45,fin:6.3,eng:'turbo',y:3.4,col:'#0f7f7a'},
  ATR:{L:27.2,R:1.4,span:27.1,root:2.6,tip:1.6,sweep:.05,fin:5.2,eng:'helice',y:2.5,col:'#c23a2a',alta:true}};
 const LIV={};const libreaMat=(col,ty)=>{const k=col+ty;if(!LIV[k])LIV[k]=M(0xffffff,{map:librea(col),roughness:.35,metalness:.1});return LIV[k]};
 const COLM={};const colMat=c=>COLM[c]||(COLM[c]=M(c,{roughness:.4,metalness:.1}));
 // devuelve [geometría, material] en el marco local del avión: x hacia delante (morro en x = L), y arriba, z a la derecha; ruedas en y = 0
 function avionPiezas(ty,col){const S=SPEC[ty],L=m(S.L),R=m(S.R),Y=m(S.y),out=[],lib=libreaMat(col,ty),CO=colMat(col);
  const n=42,pts=[];for(let i=0;i<=n;i++){const a=i/n;let r;if(a<.3)r=.16+.84*Math.pow(a/.3,.7);else if(a<.86)r=1;else r=Math.sqrt(Math.max(0,1-Math.pow((a-.86)/.14,2)))*.98+.02;pts.push(new THREE.Vector2(Math.max(r*R,1e-4),a*L))}
  const fu=new THREE.LatheGeometry(pts,18);fu.rotateZ(-Math.PI/2);{const p=fu.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);if(x<L*.3)p.setY(i,p.getY(i)+(L*.3-x)/(L*.3)*R*.45)}}
  fu.translate(0,Y,0);out.push([fu,lib]);
  // alas (trapecio en barrido, con diedro), una por lado
  const ala=(span,root,tip,sweep,th,x0,y0,dih,mat)=>{for(const sd of[-1,1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(-sweep*span/2,span/2*sd);sh.lineTo(-sweep*span/2-tip,span/2*sd);sh.lineTo(-root,0);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,th/2,0);g.rotateX(-sd*dih);g.translate(x0,y0,0);out.push([g,mat])}};
  const xw=L*(S.alta?.56:.6),yw=S.alta?Y+R*.95:Y-R*.55;
  ala(m(S.span),m(S.root),m(S.tip),S.sweep,m(.45),xw,yw,S.alta?-.02:.07,BLA);
  ala(m(S.span*.36),m(S.root*.55),m(S.tip*.8),S.sweep*1.1,m(.25),L*.08+m(S.root*.55)*.2,S.alta?Y+R*.2+m(S.fin)*.92:Y+R*.25,0,BLA);
  // deriva
  {const sh=new THREE.Shape(),h=m(S.fin),c=m(S.root*.95),a=m(.6);sh.moveTo(a,0);sh.lineTo(a+c,0);sh.lineTo(a+c-h*.75,h);sh.lineTo(a+c-h*.75-c*.45,h);sh.closePath();
   const g=new THREE.ExtrudeGeometry(sh,{depth:m(.35),bevelEnabled:false});g.translate(0,0,-m(.175));g.translate(0,Y+R*.55,0);out.push([g,CO])}
  // motores
  if(S.eng==='turbo'){for(const sd of[-1,1]){const g=cil(m(1.05),m(.85),m(4.3),12);g.rotateZ(Math.PI/2);g.translate(xw+m(1.6),yw-m(1.4),sd*m(5.75));out.push([g,BLA]);
    const e=cil(m(.98),m(.98),m(.1),12);e.rotateZ(Math.PI/2);e.translate(xw+m(3.76),yw-m(1.4),sd*m(5.75));out.push([e,NEG]);const pl=cub(m(2.4),m(.9),m(.3));pl.translate(xw+m(.4),yw-m(.6),sd*m(5.75));out.push([pl,BLA])}}
  else{for(const sd of[-1,1]){const g=cil(m(.7),m(.6),m(5.2),10);g.rotateZ(Math.PI/2);g.translate(xw+m(.2),yw-m(.4),sd*m(4.1));out.push([g,BLA]);
    const hub=new THREE.ConeGeometry(m(.35),m(.8),10);hub.rotateZ(-Math.PI/2);hub.translate(xw+m(3.2),yw-m(.4),sd*m(4.1));out.push([hub,NEG]);
    for(let b=0;b<6;b++){const bl=cub(m(.06),m(1.95),m(.28));bl.translate(0,m(.98),0);bl.rotateX(b*Math.PI/3+.3);bl.translate(xw+m(3.0),yw-m(.4),sd*m(4.1));out.push([bl,NEG])}}}
  // tren de aterrizaje
  const pata=(x,z,h)=>{const g=cil(m(.18),m(.18),h,6);g.translate(x,h/2+m(.5),z);out.push([g,GRI]);for(const dz of[-1,1]){const w=cil(m(.55),m(.55),m(.4),10);w.rotateX(Math.PI/2);w.translate(x,m(.55),z+dz*m(.35));out.push([w,GOM])}};
  pata(L*.87,0,Y-R-m(.5));for(const sd of[-1,1])pata(xw-m(S.root*.55),sd*(S.alta?R*1.4:m(3.8)),Y-R*.6-m(.5));
  return out}
 const PLANOS=[];   // guarda matriz y medidas para las pasarelas
 const ponAvion=(ty,col,x,z,y,ry,solid)=>{const mt=MX(x,y,z,ry);for(const[g,mat]of avionPiezas(ty,col))addM(g,mat,mt,solid);return mt};
 {const cols=['#1f4e8c','#0f7f7a','#c23a2a','#e07a1f','#5a2d82'],sn=D.ap[2]+.62+m(1.5),h=[-D.E[0],-D.E[1]],ry=-Math.atan2(h[1],h[0]);
  D.stands.forEach(([tc,ty],i)=>{const S=SPEC[ty],L=m(S.L),nose=P(tc,sn),o=[nose[0]-h[0]*L,nose[1]-h[1]*L];const mt=ponAvion(ty,cols[i%cols.length],o[0],o[1],YA,ry,true);PLANOS.push({ty,mt,tc,i});
   // vehículos de asistencia: tractor de empuje, cinta de equipajes y carritos
   const pa=(dt,ds)=>P(tc+dt,sn+ds);{const p=pa(0,-.03);add(cub(m(6),m(1.6),m(3)),AMA,p[0],YA+m(.8),p[1],RYE)}
   {const p=pa(.18,L*.75);add(cub(m(7.5),m(1.2),m(2.2)),GRI,p[0],YA+m(1.2),p[1],RYE+.25);add(cub(m(7),m(.25),m(1.2)),NEG,p[0],YA+m(2.2),p[1],RYE+.25)}
   for(let k=0;k<3;k++){const p=pa(.3+k*m(3.4),L*.82);add(cub(m(3),m(1.2),m(1.6)),k%2?AZU:GRI,p[0],YA+m(.8),p[1],RYE)}});}
 // pasarelas en los tres puestos junto a la terminal
 {const v=new THREE.Vector3(),sf=D.edif.terminal[3];
  for(const pl of PLANOS){if(Math.abs(pl.tc)>1.5)continue;const S=SPEC[pl.ty],L=m(S.L),R=m(S.R);v.set(L-m(5.5),m(S.y)+m(.2),-R-m(.25)).applyMatrix4(pl.mt);
   const dts=(()=>{const dx=v.x-D.RC[0],dz=v.z-D.RC[1];return[dx*D.D[0]+dz*D.D[1],dx*D.E[0]+dz*D.E[1]]})();
   const rt=P(dts[0]-.1,sf+.07),yh=YA+m(4.6),A=[rt[0],yh,rt[1]],B=[v.x-(v.x-rt[0])*.06,v.y+m(.4),v.z-(v.z-rt[1])*.06];
   add(cil(m(1.9),m(1.9),m(4.6)+m(3.6),12),HOR,rt[0],YA+(m(4.6)+m(3.6))/2,rt[1],0,true);add(cil(m(2.1),m(2.1),m(.4),12),GRO,rt[0],YA+m(8.4),rt[1]);
   const dx=B[0]-A[0],dz=B[2]-A[2],dy=B[1]-A[1],Lb=Math.hypot(dx,dz),ry=-Math.atan2(dz,dx),pitch=Math.atan2(dy,Lb);
   for(const[f0,f1,w,hh,mat]of[[0,.55,3.2,3.2,PAN],[.5,.97,2.8,2.9,GRI]]){const g=cub(Lb*(f1-f0),m(hh),m(w));g.translate(Lb*(f0+f1)/2,0,0);g.rotateZ(pitch);const mt=MX(A[0],A[1]+m(1),A[2],ry);addM(g,mat,mt,false)}
   {const g=cub(m(3.4),m(3.4),m(3.6));g.translate(Lb,m(1)+dy,0);addM(g,GRO,MX(A[0],A[1],A[2],ry))}
   const cpx=A[0]+dx*.62,cpz=A[2]+dz*.62,cy=A[1]+dy*.62;add(cil(m(.3),m(.3),cy-YA,6),GRI,cpx,(cy+YA)/2,cpz);add(cub(m(1.2),m(1),m(3.2)),GRO,cpx,YA+m(.5),cpz,ry);
   {const w=cil(m(.55),m(.55),m(1.6),10);w.rotateX(Math.PI/2);add(w,GOM,cpx,YA+m(.55),cpz,ry)}}}
 // ================================================================ 3) torre de control
 {const [t0,t1,s0,s1]=D.edif.torre,c=P((t0+t1)/2,(s0+s1)/2),H=m(34);
  add(cajaUV(m(16),m(7),m(16),m(16),m(7)),PAN,c[0],HA+m(3.5),c[1],RYE,true);
  add(cil(m(2.6),m(3),H,12),HOR,c[0],HA+H/2,c[1],0,true);
  add(cil(m(4.6),m(3.2),m(3),8),HOR2,c[0],HA+H+m(1.5),c[1],Math.PI/8);
  add(cil(m(5.4),m(4.8),m(4.2),8),CAB,c[0],HA+H+m(5.1),c[1],Math.PI/8);
  add(cil(m(5.9),m(5.9),m(.6),8),GRO,c[0],HA+H+m(7.5),c[1],Math.PI/8);
  add(cil(m(.12),m(.12),m(4),5),GRI,c[0]+m(2),HA+H+m(9.8),c[1]);add(cub(m(.6),m(.6),m(.6)),LRB,c[0]+m(2),HA+H+m(11.9),c[1]);
  add(cub(m(3.5),m(.3),m(.3)),GRI,c[0]-m(1.5),HA+H+m(8.6),c[1],.6)}
 // ================================================================ 4) bomberos, hangar de carga y combustible
 {const [t0,t1,s0,s1]=D.edif.sei,h=m(9);cajaTS(t0,t1,s0,s1,HA,h,HOR,true);
  for(let k=0;k<4;k++){const tc=t0+.12+k*(t1-t0-.24)/3,c=P(tc,s1+.003);add(cub(m(.2),m(6),m(12)),ROJ,c[0],HA+m(3),c[1],RYE)}
  {const c=P((t0+t1)/2,s1+.004);add(new THREE.PlaneGeometry(m(36),m(36)*120/1024),SEIc,c[0],HA+m(7.4),c[1],RYE+Math.PI/2)}
  for(let k=0;k<2;k++){const c=P(t0+.25+k*.45,s1+.22);add(cub(m(12),m(3.4),m(3)),ROJ,c[0],YA+m(2),c[1],RYE,true);add(cub(m(3),m(1.2),m(2.9)),BLA,c[0]+0,YA+m(3.9),c[1],RYE);
   for(const dw of[-4,0,4])for(const sd of[-1,1]){const p=[c[0]+D.E[0]*m(dw)+D.D[0]*sd*m(1.4),c[1]+D.E[1]*m(dw)+D.D[1]*sd*m(1.4)],w=cil(m(.6),m(.6),m(.5),10);w.rotateX(Math.PI/2);add(w,GOM,p[0],YA+m(.6),p[1],RYE)}}}
 {const [t0,t1,s0,s1]=D.edif.carga,Ls=t1-t0,Ws=s1-s0,h=m(10),n=12,sh=new THREE.Shape();sh.moveTo(-Ws/2,0);sh.lineTo(-Ws/2,h);for(let i=1;i<n;i++){const a=i/n;sh.lineTo(-Ws/2+a*Ws,h+m(5)*Math.sin(a*Math.PI))}sh.lineTo(Ws/2,h);sh.lineTo(Ws/2,0);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:Ls,bevelEnabled:false});g.translate(0,0,-Ls/2);const c=P((t0+t1)/2,(s0+s1)/2);add(g,HANG,c[0],HA,c[1],RYE,true);
  const cp=P((t0+t1)/2,s1+.003);add(cub(m(.2),m(8),Ls*.8),GRO,cp[0],HA+m(4),cp[1],RYE)}
 {const [t0,t1,s0,s1]=D.edif.combustible;for(let k=0;k<3;k++){const c=P(t0+.15+k*.3,(s0+s1)/2);add(cil(m(6),m(6),m(9),16),BLA,c[0],HA+m(4.5),c[1],0,true);add(cil(m(6.1),m(6.1),m(.8),16),ROJ,c[0],HA+m(6.5),c[1])}
  const c=P((t0+t1)/2,(s0+s1)/2);for(const[a,b]of[[[t0,s0],[t1,s0]],[[t1,s0],[t1,s1]],[[t1,s1],[t0,s1]],[[t0,s1],[t0,s0]]]){const A=P(...a),B=P(...b);barra([A[0],YV,A[1]],[B[0],YV,B[1]],m(.5),HOR2,4)}}
 // ================================================================ 5) aeroclub: hangar, club y avionetas
 {const [t0,t1,s0,s1]=D.edif.hangar_ac,Ls=t1-t0,Ws=s1-s0,h=m(7),n=10,sh=new THREE.Shape();sh.moveTo(-Ls/2,0);sh.lineTo(-Ls/2,h);for(let i=1;i<n;i++){const a=i/n;sh.lineTo(-Ls/2+a*Ls,h+m(4.5)*Math.sin(a*Math.PI))}sh.lineTo(Ls/2,h);sh.lineTo(Ls/2,0);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:Ws,bevelEnabled:false});g.translate(0,0,-Ws/2);const c=P((t0+t1)/2,(s0+s1)/2);add(g,HANG,c[0],HA,c[1],RYD,true);
  const pd=P((t0+t1)/2,s1+.004);add(cub(m(.2),m(6),Ls*.86),AZU,pd[0],HA+m(3),pd[1],RYE);
  const pc=P((t0+t1)/2,s1+.006);add(new THREE.PlaneGeometry(Ls*.7,Ls*.7*160/1024),CLUB,pc[0],HA+m(8.2),pc[1],RYE+Math.PI/2)}
 {const [t0,t1,s0,s1]=D.edif.club;cajaTS(t0,t1,s0,s1,HA,m(4.2),M(0xf4f1e8,{map:tMURO}),true);cajaTS(t0-.01,t1+.01,s0-.01,s1+.01,HA+m(4.2),m(.5),GRO,false);
  for(let k=0;k<6;k++){const c=P(t0+.06+k*(t1-t0-.12)/5,s0-.002);add(cub(m(.15),m(1.6),m(2.4)),CRIS,c[0],HA+m(2.2),c[1],RYE)}
  const c=P((t0+t1)/2,s0-.004);add(new THREE.PlaneGeometry(t1-t0-.08,(t1-t0-.08)*160/1024),CLUB,c[0],HA+m(3.4),c[1],RYE-Math.PI/2);
  // mástil con la bandera y manga de viento del aeroclub
  const mp=P(t1+.08,s1+.05);add(cil(m(.12),m(.15),m(9),6),BLA,mp[0],HA+m(4.5),mp[1])}
 // avionetas: ala alta (tipo escuela) y ala baja
 const avioneta=(x,z,ry,col,alta)=>{const out=[],L=m(8.3),R=m(.62),Y=m(1.5),pts=[];for(let i=0;i<=16;i++){const a=i/16;const r=a<.55?.25+.75*Math.pow(a/.55,.8):1-(a-.55)/.45*.45;pts.push(new THREE.Vector2(Math.max(r*R,1e-4),a*L))}
  const fu=new THREE.LatheGeometry(pts,10);fu.rotateZ(-Math.PI/2);fu.translate(0,Y,0);out.push([fu,BLA]);
  const ala=cub(m(1.6),m(.18),m(11));ala.translate(L*.62,alta?Y+R+m(.25):Y-R*.6,0);out.push([ala,BLA]);
  const fr=cub(m(.5),m(.19),m(11.05));fr.translate(L*.62+m(.55),alta?Y+R+m(.25):Y-R*.6,0);out.push([fr,colMat(col)]);
  if(alta)for(const sd of[-1,1]){const s=cil(m(.05),m(.05),m(2.2),4);s.rotateX(sd*.95);s.translate(L*.62,Y+m(.2),sd*m(1.6));out.push([s,GRI])}
  const est=cub(m(1),m(.1),m(3.4));est.translate(m(.6),Y+R*.3,0);out.push([est,BLA]);
  const der=cub(m(1.3),m(1.5),m(.1));der.translate(m(.5),Y+R*.3+m(.75),0);out.push([der,colMat(col)]);
  const cab=cub(m(1.4),m(.7),m(1.15));cab.translate(L*.7,Y+R*.65,0);out.push([cab,CRIS]);
  const hel=cub(m(.06),m(1.9),m(.16));hel.translate(L+m(.05),Y,0);out.push([hel,NEG]);
  for(const[xx,zz]of[[L*.86,0],[L*.58,-m(1.25)],[L*.58,m(1.25)]]){const w=cil(m(.28),m(.28),m(.15),8);w.rotateX(Math.PI/2);w.translate(xx,m(.28),zz);out.push([w,GOM]);const p=cil(m(.04),m(.04),Y-m(.35),4);p.translate(xx,(Y-m(.35))/2+m(.28),zz);out.push([p,GRI])}
  const mt=MX(x,YA,z,ry);for(const[g,mat]of out)addM(g,mat,mt,true)};
 {const cols=['#c23a2a','#1f4e8c','#e0a21f','#2f8a4a','#7a2d82','#14324f'];for(let k=0;k<6;k++){if(k===2)continue;const p=P(D.ga[0]+.5+k*.42,-3.35+.03),h=[-D.E[0],-D.E[1]];avioneta(p[0],p[1],-Math.atan2(h[1],h[0])+(k%2?.06:-.04),cols[k],k!==4)}
  const p=P(-11.0,-4.2),h=[D.E[0],D.E[1]];avioneta(p[0],p[1],-Math.atan2(h[1],h[0]),'#e07a1f',true)}   // una dentro del hangar
 // ================================================================ 6) mangas de viento, luces y aproximación
 const manga=(t,s)=>{const p=P(t,s),y=gy(p[0],p[1]);add(cil(m(.12),m(.16),m(7),6),BLA,p[0],y+m(3.5),p[1]);const g=cil(m(.45),m(.18),m(3.6),10,1,true);g.rotateZ(Math.PI/2+.25);g.translate(m(1.8),0,0);add(g,MANGA,p[0],y+m(6.6),p[1],.9)};
 manga(-14.8,.9);manga(14.6,.9);manga(-9.0,-2.95);
 {const lp=(mat,t,s,y=YA,sz=m(.7))=>{const p=P(t,s);add(cub(sz,sz*.6,sz),mat,p[0],y+sz*.3,p[1])};const rw=D.rw[0],hw=D.rw[1]/2+m(1.2);
  for(let t=-rw/2;t<=rw/2+1e-6;t+=m(60))for(const sd of[-1,1])lp(LB,t,sd*hw);
  for(const sg of[-1,1])for(let s=-hw;s<=hw;s+=m(3)){lp(LV,sg*rw/2,s,YA,m(.6));lp(LR,sg*(rw/2+m(3)),s,YA,m(.6))}
  for(let t=-rw/2+m(30);t<rw/2-m(300);t+=m(30))lp(LV,t,0,YA,m(.35));
  const tw=D.tw;for(let t=-tw[2];t<=tw[2];t+=m(45))for(const sd of[-1,1])lp(LA,t,tw[0]+sd*(tw[1]/2+m(1)),YA,m(.45));
  // PAPI a la izquierda de cada cabecera
  for(const[tt,dir]of[[-rw/2+m(320),1],[rw/2-m(320),-1]])for(let k=0;k<4;k++)lp(k<2?LB:LR,tt,-dir*(D.rw[1]/2+m(15+k*9)),YA,m(1.4));
  // luces de aproximación (cabecera 01, sur): barras cada 30 m sobre postes
  for(const[sg,n]of[[-1,14],[1,5]])for(let k=1;k<=n;k++){const t=sg*(rw/2+m(30*k)),pc=P(t,0),y0=gy(pc[0],pc[1]),yl=Math.max(YV,y0)+m(1.5);
   if(yl-y0>m(.6))add(cil(m(.15),m(.2),yl-y0,5),GRI,pc[0],(yl+y0)/2,pc[1]);
   const w=k===10&&sg<0?m(30):m(4);const a=P(t,-w/2),b=P(t,w/2);barra([a[0],yl,a[1]],[b[0],yl,b[1]],m(.12),GRI,4);for(let s=-w/2;s<=w/2+1e-6;s+=m(1.2))lp(LB,t,s,yl,m(.45))}}
 // ================================================================ 7) valla del perímetro (malla con postes)
 {const V=D.valla,hgt=m(2.6),hueco=(x,z)=>{const dx=x-D.RC[0],dz=z-D.RC[1],t=dx*D.D[0]+dz*D.D[1];return D.vallaHueco.some(([a,b])=>t>a&&t<b)&&Math.abs(dx*D.E[0]+dz*D.E[1]+5.1)<.2};
  const pos=[],uv=[];for(let i=0;i<V.length-1;i++){const a=V[i],b=V[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/m(3)));
   for(let k=0;k<n;k++){const f0=k/n,f1=(k+1)/n,x0=a[0]+(b[0]-a[0])*f0,z0=a[1]+(b[1]-a[1])*f0,x1=a[0]+(b[0]-a[0])*f1,z1=a[1]+(b[1]-a[1])*f1;if(hueco((x0+x1)/2,(z0+z1)/2))continue;
    const y0=YV,y1=YV;pos.push(x0,y0,z0,x1,y1,z1,x1,y1+hgt,z1,x0,y0,z0,x1,y1+hgt,z1,x0,y0+hgt,z0);uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
    if(k%2===0||LT)continue;add(cil(m(.06),m(.06),hgt+m(.3),4),GRI,x0,y0+(hgt+m(.3))/2,z0)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,VALLA);mm.name='piezas_peinador_valla';G.add(mm)}
 // ================================================================ 8) glorieta con el cartel, casas y coches aparcados
 {const [x,z]=D.rb;add(cub(m(30),m(3),m(1.2)),HOR,x,HA+m(1.5),z,RYE+Math.PI/2,true);const g=new THREE.PlaneGeometry(m(28),m(28)*160/1024);add(g,ROT,x-D.E[0]*m(.62),HA+m(1.7),z-D.E[1]*m(.62),RYE-Math.PI/2);add(g.clone(),ROT,x+D.E[0]*m(.62),HA+m(1.7),z+D.E[1]*m(.62),RYE+Math.PI/2)}
 for(const c of D.casas){const [x,z,y,w,d,fl,rot,,ci,tipo]=c,hh=fl*m(3.1)+m(.6),ry=-rot,mat=CASAM[ci%CASAM.length];
  add(cajaUV(w,hh,d,m(7),m(3.1)),mat,x,y-.02+hh/2,z,ry,true);
  const rh=Math.min(w,d)*.38;if(tipo===2)add(cub(w+m(.3),m(.6),d+m(.3)),HOR2,x,y-.02+hh+m(.3),z,ry);else add(tipo===1?cuatroAguas(w,d,rh,m(.5)):tejado(w,d,rh,m(.5)),TEJ,x,y-.02+hh,z,ry)}
 {const CC=['#d7d9dc','#1d2228','#8a1f22','#2c4f7c','#f2f2ef','#5f6a72','#b8b9bb','#2e5c45'].map(c=>M(c,{roughness:.35,metalness:.4}));const VI=M(0x1b232b,{roughness:.1,metalness:.6});
  const coche=(x,z,ry,mat)=>{add(cub(m(4.3),m(.9),m(1.8)),mat,x,YA+m(.75),z,ry,true);add(cub(m(2.3),m(.6),m(1.6)),VI,x-Math.cos(ry)*m(.2),YA+m(1.45),z+Math.sin(ry)*m(.2),ry)};
  for(const[ta,tb]of[[.85,3.2],[-3.2,.15]])for(const sr of[-8.7,-7.9,-7.55,-6.75]){let t=ta+.0675;while(t<tb-.05){if(rn()<(LT?.35:.62)){const p=P(t,sr);coche(p[0],p[1],RYE+(rn()-.5)*.05,CC[Math.floor(rn()*CC.length)])}t+=2.5*K}}
  for(let k=0;k<6;k++){if(rn()<.3)continue;const p=P(-10.85+k*.25,-5.68);coche(p[0],p[1],RYE+Math.PI/2*0,CC[Math.floor(rn()*CC.length)])}}
 // ===================== juntar por material
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_peinador_solidas':'piezas_peinador';mm.castShadow=!LT&&mat!==VALLA;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===LB||mat===LV||mat===LR||mat===LA||mat===LBA)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;mat.emissiveIntensity=.08+nf*3};
   if(mat===LRB)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LRB.emissiveIntensity=(.4+nf*3)*((performance.now()/700|0)%2?1:.25)};
   if(mat===VID)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;VID.emissiveIntensity=nf*1.4}}};
 junta(PARTS,false);root.add(G);junta(SOLID,true);PEI.G=G;
 // ===================== tráfico aéreo: un aterrizaje (pista 01) y un despegue, por turnos
 try{peiVuelos(G,avionPiezas,P,m,YA)}catch(e){console.warn('peinador vuelos',e)}
 PEI.ms=Math.round(performance.now()-t0)}
function peiVuelos(G,piezas,P,m,YA){const D=PED,LT=!!window.LITE;const mk=(ty,col)=>{const g=new THREE.Group();g.name='peinador_vuelo';for(const[geo,mat]of piezas(ty,col)){const o=new THREE.Mesh(geo,mat);o.castShadow=!LT;g.add(o)}g.visible=false;G.add(g);return g};
 const A=mk('A320','#1f4e8c'),B=mk('ATR','#c23a2a'),rw=D.rw[0];
 // tramos [segundo, t, s, altura sobre la meseta, curva]: t a lo largo de la pista (pista 01: de sur a norte), curva 1 = frenando, 2 = acelerando
 const LAND=[[0,-rw/2-14,0,.95],[9,-rw/2-5.2,0,.42],[15,-rw/2+m(380),0,0,1],[47,5.0,0,0],[55,5.6,-.3,0],[62,5.6,-2.6,0]];
 const TOFF=[[0,-15.6,-2.6,0],[10,-15.6,-.15,0],[13,-15.3,0,0],[16,-15.3,0,0,2],[46,-1.3,0,0],[52,4.5,0,.25],[68,22,0,1.6],[82,38,0,3.0]];
 const at=(K,tt)=>{let i=0;while(i<K.length-2&&tt>K[i+1][0])i++;const a=K[i],b=K[i+1];let f=Math.min(1,Math.max(0,(tt-a[0])/(b[0]-a[0])));if(a[4]===1)f=1-(1-f)*(1-f);else if(a[4]===2)f=f*f;
  return[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f]};
 const pon=(o,K,tt)=>{const p=at(K,tt),q=at(K,tt+.35),pp=P(p[0],p[1]),qq=P(q[0],q[1]);let dx=qq[0]-pp[0],dz=qq[1]-pp[1];const hz=Math.hypot(dx,dz);if(hz<1e-4){dx=D.D[0];dz=D.D[1]}
  o.position.set(pp[0],YA+p[2],pp[1]);const pitch=p[2]>.005?Math.atan2(q[2]-p[2],hz+1e-4)+.05:0;o.rotation.set(0,-Math.atan2(dz,dx),0);o.rotateZ(Math.max(-.1,Math.min(.22,pitch)));o.visible=true};
 const CIC=160;PEI.vuelo={A,B};
 const tick=()=>{if(!G.parent||!G.parent.parent)return;requestAnimationFrame(tick);const tt=(performance.now()/1000)%CIC;
  if(tt<LAND[LAND.length-1][0])pon(A,LAND,tt);else A.visible=false;
  const t2=tt-72;if(t2>=0&&t2<TOFF[TOFF.length-1][0])pon(B,TOFF,t2);else B.visible=false};
 tick()}
// ---------- fin de peinador.js
