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
(async()=>{try{const r=await fetch('peinador_celdas.png?v=2');if(!r.ok)return;const b=await r.blob();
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
  const nuevas=[];for(const p of [...PED.rutas.map(q=>({p:q,u:1})),...peiAccesos().map(q=>({p:q,u:0}))].map(o=>(o.p.u_=o.u,o.p))){let L=0;const acc=[0];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<p.length;i++){if(i)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(i)acc.push(L);x0=Math.min(x0,p[i][0]);y0=Math.min(y0,p[i][1]);x1=Math.max(x1,p[i][0]);y1=Math.max(y1,p[i][1])}
   const r={c:'P',b:false,u:p.u_||undefined,p,acc,L,bb:[x0,y0,x1,y1],ring:false,ends:[p[0],p[p.length-1]]};RUTAS.push(r);nuevas.push(r)}
  // grafo del tráfico (NODOS, ya construido): se enganchan los extremos y se recalcula qué tramos acaban en nada
  try{if(typeof NODOS!=='undefined'&&NODOS.size){for(const r of nuevas)for(let e=0;e<2;e++){const k=kN(...r.ends[e]);if(!NODOS.has(k))NODOS.set(k,[]);NODOS.get(k).push([r,e])}
   const tocar=new Set(nuevas);for(const r of nuevas)for(const e of r.ends)for(const[q]of conexiones(...e))tocar.add(q);for(const r of tocar)if(r.ends)r.dead=[0,1].some(e=>!conexiones(...r.ends[e]).some(([q])=>q!==r))}}catch(e){console.warn('peinador grafo',e)}
  try{GG=null}catch(e){}}catch(e){console.warn('peinador rutas',e)}}
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined')for(const d of PEI_DEST())if(!DESTINOS.some(q=>q[0]===d[0]))DESTINOS.push(d)}catch(e){}},0);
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
 // aviones aparcados que se pueden coger: un grupo por avión con sus piezas juntas por material (origen en el centro, ruedas en y = 0)
 const grupo=(piezas,cx)=>{const by=new Map();for(const[g,mat]of piezas){const q=prep(g,!!mat.map);q.translate(-cx,0,0);if(!by.has(mat))by.set(mat,[]);by.get(mat).push(q)}
  const G_=new THREE.Group();G_.name='peinador_avion';for(const[mat,gs]of by){const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name='piezas_avion';mm.castShadow=!LT;mm.receiveShadow=true;G_.add(mm)}return G_};
 PEI.grupo=grupo;PEI.piezas=(ty,col)=>avionPiezas(ty,col);
 const aparca=(piezas,cx,x,z,ry,info)=>{const g=grupo(piezas,cx);g.visible=false;scene.add(g);const v=Object.assign({tipo:'avion',g,x,y:z,a:ry,z:YA},info);
  g.position.set(x,YA,z);g.rotation.y=ry;g.traverse(o=>{if(o.isMesh)try{colaBVH(o,false)}catch(e){}});APARC.push(v);return v};
 const ponAvion=(ty,col,x,z,y,ry,solid)=>{const mt=MX(x,y,z,ry);if(!PEI.aparcHecho){const L=m(SPEC[ty].L);
   aparca(avionPiezas(ty,col),L/2,x+Math.cos(ry)*L/2,z-Math.sin(ry)*L/2,ry,{ty,col,r:L*.62,txt:ty==='ATR'?'Subir al ATR 72':'Subir al Airbus '+ty})}return mt};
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
  return out};
 PEI.avioneta=(col,alta)=>avioneta(0,0,0,col,alta);
 {const cols=['#c23a2a','#1f4e8c','#e0a21f','#2f8a4a','#7a2d82','#14324f'];if(!PEI.aparcHecho)for(let k=0;k<6;k++){if(k===2)continue;const p=P(D.ga[0]+.5+k*.42,-3.35+.03),h=[-D.E[0],-D.E[1]],ry=-Math.atan2(h[1],h[0])+(k%2?.06:-.04),L=m(8.3);
   aparca(avioneta(0,0,0,cols[k],k!==4),L*.55,p[0]+Math.cos(ry)*L*.55,p[1]-Math.sin(ry)*L*.55,ry,{ty:'avioneta',col:cols[k],alta:k!==4,r:.16,txt:'Subir a la avioneta'})}
  const p=P(-11.0,-4.2),h=[D.E[0],D.E[1]],mt=MX(p[0],YA,p[1],-Math.atan2(h[1],h[0]));for(const[g,mat]of avioneta(0,0,0,'#e07a1f',true))addM(g,mat,mt,true)}   // una dentro del hangar
 // helicópteros en la plataforma (con su H pintada) y en el aeroclub: se pueden coger como los demás
 {const H_=M(0xf0c419,{roughness:.6,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  for(const[t,s_]of[[-2.6,-4.45],[-2.55,-3.5],[D.ga[0]+.5+2*.42,-3.35]]){const p=P(t,s_);
   const an=new THREE.RingGeometry(m(7.5),m(8.3),32);an.rotateX(-Math.PI/2);add(an,H_,p[0],YA+.0025,p[1]);
   for(const[dx,w,dz]of[[-2.2,.9,6],[2.2,.9,6],[0,4.4,.9]]){const q=new THREE.PlaneGeometry(m(w),m(dz));q.rotateX(-Math.PI/2);q.rotateY(RYE);const o=[p[0]+D.E[0]*m(dx),p[1]+D.E[1]*m(dx)];add(q,H_,o[0],YA+.0026,o[1])}
   if(!PEI.aparcHecho&&typeof mkHeli==='function'&&!(window.__HELI_INI&&Math.hypot(p[0]-__HELI_INI[0],p[1]-__HELI_INI[1])<.2)){const g=mkHeli();g.visible=false;scene.add(g);APARC.push({tipo:'heli',g,x:p[0],y:p[1],a:RYE+Math.PI,z:YA})}}}
 PEI.aparcHecho=true;   // una dentro del hangar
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
  const INVC=M(0x000000);INVC.visible=false;const coche=(x,z,ry,mat)=>{if(apcPon(x,YA,z,ry,mat.color.getHex(),.58)){add(cub(m(4.3),m(.9),m(1.8)),INVC,x,YA+m(.75),z,ry,true);return}add(cub(m(4.3),m(.9),m(1.8)),mat,x,YA+m(.75),z,ry,true);add(cub(m(2.3),m(.6),m(1.6)),VI,x-Math.cos(ry)*m(.2),YA+m(1.45),z+Math.sin(ry)*m(.2),ry)};
  for(const[ta,tb]of[[.85,3.2],[-3.2,.15]])for(const sr of[-8.7,-7.9,-7.55,-6.75]){let t=ta+.0675;while(t<tb-.05){if(rn()<(LT?.35:.62)){const p=P(t,sr);coche(p[0],p[1],RYE+(rn()-.5)*.05,CC[Math.floor(rn()*CC.length)])}t+=2.5*K}}
  for(let k=0;k<6;k++){if(rn()<.3)continue;const p=P(-10.85+k*.25,-5.68);coche(p[0],p[1],RYE+Math.PI/2*0,CC[Math.floor(rn()*CC.length)])}}
 // ================================================================ 9) campo de golf del Real Aero Club (peiGolf, más abajo)
 try{peiGolf({G,P,m,gy,M,add,addM,cil,cub,cajaUV,cajaTS,lienzo,cartel,cuatroAguas,MX,barra,LT,RYE,RYD,rn,BLA,GRI,GRO,NEG,GOM,CRIS,TEJ,HOR2,tMURO})}catch(e){console.warn('golf',e);PEI.errGolf=String(e)+' '+String(e.stack).slice(0,600)}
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
// ================================================================ aviones manejables
// Al lado de un avión o una avioneta aparcados, «Subir». Va en el modo helicóptero (zonas, niebla, GPS en línea recta), pero
// con su propio vuelo: ↑ acelera (en tierra, ↓ frena y da marcha atrás despacio), ← → gira en tierra y alabea en el aire,
// Espacio/Q tira del morro (despega al pasar la velocidad de rotación), Z/Mayús lo baja. Se aterriza en cualquier suelo
// llano bajando despacio; parado en tierra, «Bajar» lo deja aparcado allí.
const AVT={A320:{vr:.95,vmax:2.6,acc:.2,giro:.32,cam:1.05,frena:.35},A321:{vr:1.0,vmax:2.6,acc:.18,giro:.3,cam:1.15,frena:.35},
 ATR:{vr:.7,vmax:1.9,acc:.2,giro:.42,cam:.85,frena:.4},avioneta:{vr:.42,vmax:1.15,acc:.2,giro:.8,cam:.42,frena:.5}};
const AVI={on:false,v:null,pt:0,rl:0,suelo:true};window.__AVI=AVI;
function aviSubir(v){const i=APARC.indexOf(v);if(i>=0)APARC.splice(i,1);
 try{const ms=[];v.g.traverse(o=>{if(o.isMesh)ms.push(o)});if(window.OBST)window.OBST=window.OBST.filter(o=>!ms.includes(o));for(let k=BVHQ.length-1;k>=0;k--)if(ms.includes(BVHQ[k]))BVHQ.splice(k,1)}catch(e){}
 try{EDR.clear()}catch(e){}
 Object.assign(AVI,{on:true,v,pt:0,rl:0,suelo:true});v.g.visible=true;Object.assign(P,{x:v.x,y:v.y,a:v.a,v:0,vz:0,z:groundY(v.x,v.y)});
 cambiarModo('heli');heli.visible=false;HELI.posado=true;HELI.suelo=true;camInit=false;try{if(GPS.on&&GPS.dest)campRuta(GPS.dest)}catch(e){}   // GPS en línea recta, como en el helicóptero

 mostrar(v.ty==='avioneta'?'🛩️ ¡A los mandos! ↑ acelera · Espacio/Q despega':'✈️ ¡A los mandos! ↑ acelera · ↓ marcha atrás · Espacio/Q despega')}
function aviAparca(){const v=AVI.v;if(!v)return;AVI.on=false;AVI.v=null;const gy=groundY(P.x,P.y);
 Object.assign(v,{x:P.x,y:P.y,a:P.a,z:gy});v.g.rotation.set(0,P.a,0);v.g.position.set(P.x,gy,P.y);APARC.push(v);v.g.traverse(o=>{if(o.isMesh)try{colaBVH(o,false)}catch(e){}})}
setInterval(()=>{try{if(AVI.on&&(MODO!=='heli'||!driving)){P.z=groundY(P.x,P.y);aviAparca()}}catch(e){}},500);
function aviUpdate(dt){const v=AVI.v,S=AVT[v.ty]||AVT.A320,g=v.g;heli.visible=false;g.visible=true;dt=Math.min(dt,.05);
 const steer=(keys.left?1:0)-(keys.right?1:0);let nx,ny;
 if(AVI.suelo){
  if(keys.up)P.v+=S.acc*dt*(P.v<0?3:1);else if(keys.down)P.v-=(P.v>.01?S.frena:.05)*dt;else P.v*=Math.pow(P.v>.3?.9:.6,dt);
  P.v=Math.max(-.07,Math.min(S.vmax*.75,P.v));
  const k=Math.min(1,Math.abs(P.v)/.12)*(P.v<0?-1:1)/(1+Math.abs(P.v)*2.5);P.a+=steer*S.giro*2.4*k*dt;
  AVI.rl+=(0-AVI.rl)*Math.min(1,dt*4);AVI.pt+=(0-AVI.pt)*Math.min(1,dt*3);
  if(keys.alt_up){if(P.v>=S.vr){AVI.suelo=false;AVI.pt=.1;mostrar('¡Despegue!')}else if(!AVI.av||performance.now()-AVI.av>2500){AVI.av=performance.now();mostrar('Aún no: hace falta más velocidad')}}
  nx=P.x+Math.cos(P.a)*P.v*dt;ny=P.y-Math.sin(P.a)*P.v*dt;const t=cell(nx,ny).t;
  if(t===-1||t===6||t===0||(t===3&&edifReal(nx,ny))){P.v=0;if(!AVI.ch||performance.now()-AVI.ch>2000){AVI.ch=performance.now();mostrar(t===0?'Al agua no':'¡Cuidado!')}}else{P.x=nx;P.y=ny}
  P.z=groundY(P.x,P.y)}
 else{
  const vt=keys.up?S.vmax:keys.down?S.vr*.7:S.vmax*.62;P.v+=(vt-P.v)*Math.min(1,dt*.35);P.v-=Math.sin(AVI.pt)*dt*.35;P.v=Math.max(S.vr*.45,P.v);
  const pt=keys.alt_up?.3:keys.alt_dn?-.26:0;AVI.pt+=(pt-AVI.pt)*Math.min(1,dt*1.6);
  if(P.v<S.vr*.8){AVI.pt-=dt*.35*(1-P.v/(S.vr*.8));if(!AVI.ent||performance.now()-AVI.ent>3000){AVI.ent=performance.now();mostrar('⚠️ Poca velocidad: acelera (↑)')}}
  AVI.pt=Math.max(-.45,Math.min(.4,AVI.pt));AVI.rl+=(steer*.65-AVI.rl)*Math.min(1,dt*2);P.a+=AVI.rl*S.giro*2.2*dt;
  // borde de la maqueta: media vuelta como el helicóptero
  const la=.6,tla=cell(P.x+Math.cos(P.a)*la,P.y-Math.sin(P.a)*la).t;if(tla===-1&&!AVI.vuelta){AVI.vuelta=1;mostrar('Fin del mapa: media vuelta')}if(AVI.vuelta){P.a+=dt*1.2;AVI.rl=.5;AVI.vuelta+=dt*1.2;if(AVI.vuelta>Math.PI+1)AVI.vuelta=0}
  P.x+=Math.cos(P.a)*Math.cos(AVI.pt)*P.v*dt;P.y-=Math.sin(P.a)*Math.cos(AVI.pt)*P.v*dt;P.z+=Math.sin(AVI.pt)*P.v*dt;P.z=Math.min(P.z,9);
  const gs=sueloHeli(P.x,P.y);
  if(P.z<=gs+.002){const llano=Math.abs(gs-groundY(P.x+.05,P.y))<.03&&Math.abs(gs-groundY(P.x,P.y+.05))<.03;
   if(AVI.pt>-.2&&llano){AVI.suelo=true;P.z=gs;P.v=Math.min(P.v,S.vmax*.7);AVI.pt=0;AVI.rl=0;mostrar(AVI.pt<-.12?'Aterrizaje duro, pero entero':'Aterrizaje 👍')}
   else{P.z=gs+.03;AVI.pt=.12;P.v*=.7;mostrar('¡Uf! Morro arriba')}}}
 HELI.posado=AVI.suelo&&Math.abs(P.v)<.02;HELI.suelo=AVI.suelo;HELI.techo=P.z;
 g.rotation.order='YXZ';g.position.set(P.x,P.z,P.y);g.rotation.set(-AVI.rl,P.a,AVI.pt);
 // cámara: detrás y por encima, más lejos cuanto más grande el avión
 const dx=Math.cos(P.a),dz=-Math.sin(P.a),dist=S.cam*(1+.25*Math.min(1,Math.abs(P.v)/S.vmax)),hgt=S.cam*(AVI.suelo?.32:.26);
 const want=new THREE.Vector3(P.x-dx*dist,P.z+hgt,P.y-dz*dist);want.y=Math.max(want.y,groundY(want.x,want.z)+.06);
 if(!camInit){pcam.position.copy(want);camInit=true}else pcam.position.lerp(want,Math.min(1,dt*(AVI.suelo?5:3)));
 look.set(P.x+dx*S.cam*.45,P.z+S.cam*.06,P.y+dz*S.cam*.45);pcam.lookAt(look);
 // como el helicóptero: niebla según la altura, campo de visión con la velocidad, velocímetro (km/h reales) con la altura y el botón de acción
 const alto=Math.max(0,P.z-groundY(P.x,P.y));{const W=TIEMPO.W;FOG.far=(16+Math.min(22,alto*7))*(.65+.35*QF)*(1-.7*W.fog)*(1-.3*W.rain);FOG.near=(5+alto*2)*(1-.85*W.fog)*(1-.4*W.rain)}
 pcam.fov=60+8*Math.min(1,Math.abs(P.v)/S.vmax);pcam.updateProjectionMatrix();
 const ve=document.getElementById('vel');if(ve){ve.firstChild.nodeValue=Math.round(Math.abs(P.v)/.0139*3.6);ve.querySelector('small').textContent='km/h · altura '+Math.round(alto/.0139)+' m'}
 hudAccion(dt)}
// accesos de la terminal y del aeroclub (tráfico y GPS) y destinos: las rutas se suman en cuanto el tráfico está listo
function peiAccesos(){const P_=(t,s)=>{const x=PED.RC[0]+t*PED.D[0]+s*PED.E[0],z=PED.RC[1]+t*PED.D[1]+s*PED.E[1];return[+x.toFixed(4),+z.toFixed(4)]};
 const rb=PED.rb,e0=[+(rb[0]+.29*PED.E[0]).toFixed(4),+(rb[1]+.29*PED.E[1]).toFixed(4)];
 const J=P_(.5,-6.16),A=P_(-2.85,-6.16),B=P_(2.85,-6.16),C=P_(-10.15,-6.16),Cl=P_(-10.15,-5.72);
 const R=[[e0,P_(.5,-8.3),P_(.5,-7.2),J],[J,P_(-1.2,-6.16),A],[J,P_(1.7,-6.16),B],[A,P_(-6.5,-6.16),C],[C,Cl]];
 if(typeof GOLF!=='undefined'&&GOLF.carretera)R.push([e0,...GOLF.carretera.slice(1).map(q=>P_(q[0],q[1]))]);return R}
const PEI_DEST=()=>{const P_=(t,s)=>[+(PED.RC[0]+t*PED.D[0]+s*PED.E[0]).toFixed(2),+(PED.RC[1]+t*PED.D[1]+s*PED.E[1]).toFixed(2)];const a=P_(0,-6.16),b=P_(-10.15,-5.75),c=P_(...GOLF.destino);
 return[['✈️ Aeroporto de Vigo (Peinador)',a[0],a[1]],['🛩️ Aeroclub de Vigo (Peinador)',b[0],b[1]],['⛳ Golf do Real Aero Club (Peinador)',c[0],c[1]]]};
const peiRutasT=setInterval(()=>{try{if(PEI.rutas){clearInterval(peiRutasT);return}if(typeof RUTAS==='undefined'||!RUTAS||typeof NODOS==='undefined'||!NODOS.size)return;peiRutas()}catch(e){}},1500);
setTimeout(()=>{try{const sel=document.getElementById('sLugar');if(sel&&!sel.querySelector('option[data-pei]'))for(const[n,x,z]of PEI_DEST()){const o=document.createElement('option');o.value=x+','+z+',40,pe';o.textContent=n;o.dataset.pei=1;sel.appendChild(o)}}catch(e){}},0);
// ================================================================ campo de golf del Real Aero Club de Vigo
// 9 hoyos (par 35 a una vuelta, 70 a dos), al norte de la terminal, entre la valla del aeropuerto y el Camiño Retorta, como el
// real. Greens, búnkeres, casa club, piscina, Laguna de Mol, cancha y aparcamiento salen de la vista de satélite (estirados un 35 %
// para que quepan las distancias de la tarjeta); salidas y orden de los hoyos, aproximados. Carretera de acceso desde la glorieta. El césped (rough, calle, antegreen, greens, salidas, búnkeres,
// lago, caminos, cancha de prácticas y aparcamiento) va pintado en una textura que se tiende sobre el terreno; aquí se
// ponen además banderas, marcas de salida y carteles, la cancha de prácticas con 12 puestos cubiertos y redes, la casa club
// con su terraza y los buggies. Datos en herramientas/golf_datos.json (el mismo archivo quita los árboles de las calles con
// herramientas/golf_hornear.py). En la consola, __PEI.golf.
const GOLF=__GOLF_DATOS__;
function peiGolf(c){const{G,P,m,gy,M,add,addM,cil,cub,cajaUV,lienzo,cartel,cuatroAguas,MX,barra,LT,RYE,RYD,rn,BLA,GRI,GRO,NEG,GOM,CRIS,TEJ,HOR2}=c;
 const D=PED,GF=GOLF,[T0,T1,S0,S1]=GF.caja,t0=performance.now();
 const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 const sobre=(t,s)=>{const p=P(t,s);return[p[0],gy(p[0],p[1]),p[1]]};
 // punto a una distancia d (en u) desde el principio de una polilínea (t, s), y su dirección
 const enLinea=(pts,d)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=len(a,b);if(d<=L||i===pts.length-2){const f=Math.min(1,Math.max(0,d/L));return[[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],[(b[0]-a[0])/L,(b[1]-a[1])/L]]}d-=L}};
 const largo=pts=>{let L=0;for(let i=1;i<pts.length;i++)L+=len(pts[i-1],pts[i]);return L};
 // ---------------- textura del campo: x = s (oeste→este), y = t (norte arriba)
 const PPU=LT?72:150,W=Math.round((S1-S0)*PPU),H=Math.round((T1-T0)*PPU);
 const X=s=>(s-S0)*PPU,Y=t=>(T1-t)*PPU,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const capa=()=>{const k=document.createElement('canvas');k.width=W;k.height=H;return[k,k.getContext('2d')]};
 const camino=(g,pts)=>{g.beginPath();g.moveTo(X(pts[0][1]),Y(pts[0][0]));for(const p of pts.slice(1))g.lineTo(X(p[1]),Y(p[0]))};
 const trazo=(g,pts,ancho,col)=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.lineWidth=ancho*PPU;camino(g,pts);g.stroke()};
 const disco=(g,t,s,r,col,ry=1)=>{g.fillStyle=col;g.beginPath();g.ellipse(X(s),Y(t),r*PPU,r*PPU*ry,0,0,Math.PI*2);g.fill()};
 const manchas=(g,n,cols,tam)=>{for(let k=0;k<n;k++){g.fillStyle=cols[k%cols.length];const r=(.3+Math.random())*tam;g.beginPath();g.arc(Math.random()*W,Math.random()*H,r,0,Math.PI*2);g.fill()}};
 // bandas de corte a lo largo de cada tramo de la calle (dentro de la capa ya pintada)
 const bandas=(g,pts,paso,c1,c2)=>{g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=len(a,b),ang=Math.atan2(-(b[0]-a[0]),b[1]-a[1]);
   g.save();g.translate(X(a[1]),Y(a[0]));g.rotate(ang);for(let k=-2,j=0;k*paso<L+.6;k++,j++){g.fillStyle=j%2?c1:c2;g.fillRect(k*paso*PPU,-PPU,paso*PPU,2*PPU)}g.restore()}g.restore()};
 const hoyos=GF.hoyos,R=GF.campo_practicas,CC=GF.casa_club,AP=GF.aparcamiento,PU=GF.putting;
 // 1) rough (lo que se ve del campo): pasillo ancho de cada hoyo, cancha, casa club y aparcamiento
 {const[k,g]=capa();for(const h of hoyos){trazo(g,h.p,1.12,'#5c8b41');disco(g,...h.p[h.p.length-1],h.g+.42,'#5c8b41')}
  g.fillStyle='#5c8b41';g.fillRect(X(R.s[1])-.12*PPU,Y(R.t[0])-.12*PPU,(R.s[0]-R.s[1]+.24)*PPU,(R.t[0]-R.t[1]+.24)*PPU);
  g.fillRect(X(Math.min(CC[3],AP[3],PU[1]-PU[2]))-.1*PPU,Y(Math.max(CC[0],AP[0]))-.08*PPU,(Math.max(AP[2],CC[2])-Math.min(CC[3],AP[3],PU[1]-PU[2])+.2)*PPU,(Math.max(CC[0],AP[0])-Math.min(CC[1],AP[1],PU[0]-PU[2])+.18)*PPU);
  for(const l of GF.lago)disco(g,l[0],l[1],l[3]+.2,'#5c8b41',l[2]/l[3]);
  if(GF.carretera)trazo(g,GF.carretera,.3,'#5c8b41');if(GF.piscina)disco(g,GF.piscina[0],GF.piscina[1],.35,'#5c8b41');
  // caminos de buggies: del green a la salida siguiente
  g.globalCompositeOperation='source-atop';manchas(g,LT?900:2600,['rgba(40,70,30,.10)','rgba(120,150,70,.10)','rgba(90,120,50,.08)'],PPU*.09);x.drawImage(k,0,0)}
 // 2) semirough, calles con bandas de corte y antegreens
 for(const h of hoyos){const pts=h.p,L=largo(pts),par3=h.par===3,ini=par3?Math.max(.2,L-.7):Math.min(1.55,L*.35),fin=L;
  const sub=[enLinea(pts,ini)[0]];{let d=0;for(let i=1;i<pts.length-1;i++){d+=len(pts[i-1],pts[i]);if(d>ini)sub.push(pts[i])}}sub.push(pts[pts.length-1]);
  const[k,g]=capa();trazo(g,sub,par3?.36:.6,'#699a44');g.globalCompositeOperation='source-atop';manchas(g,LT?120:400,['rgba(50,80,30,.08)','rgba(140,170,80,.08)'],PPU*.07);x.drawImage(k,0,0);
  const[k2,g2]=capa();trazo(g2,sub,par3?.24:.44,'#78ad4f');disco(g2,...pts[pts.length-1],h.g+.07,'#78ad4f');bandas(g2,sub,.16,'#80b655','#70a548');x.drawImage(k2,0,0)}
 // 3) lago (del hoyo 1): orilla, agua y reflejo
 for(const l of GF.lago){disco(x,l[0],l[1],l[3]+.035,'#4f6b3a',l[2]/l[3]);disco(x,l[0],l[1],l[3],'#3b6a7d',l[2]/l[3])}
 {const l=GF.lago[0],gr=x.createRadialGradient(X(l[1]),Y(l[0]),2,X(l[1]),Y(l[0]),l[2]*PPU);gr.addColorStop(0,'rgba(120,170,190,.35)');gr.addColorStop(1,'rgba(30,60,70,0)');x.fillStyle=gr;x.beginPath();x.ellipse(X(l[1]),Y(l[0]),l[3]*PPU,l[2]*PPU,0,0,Math.PI*2);x.fill()}
 // 4) salidas (amarillas y rojas), greens con su antegreen y el hoyo, búnkeres
 const salida=(t,s,dir,col)=>{x.save();x.translate(X(s),Y(t));x.rotate(Math.atan2(-dir[0],dir[1]));x.fillStyle='#5e8f40';x.fillRect(-.075*PPU,-.045*PPU,.15*PPU,.09*PPU);x.fillStyle=col;x.fillRect(-.065*PPU,-.037*PPU,.13*PPU,.074*PPU);
  x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<4;i+=2)x.fillRect((-.065+i*.0325)*PPU,-.037*PPU,.0325*PPU,.074*PPU);x.restore()};
 const HOYO=[];
 for(const h of hoyos){const pts=h.p,[a,dir]=enLinea(pts,0),gT=pts[pts.length-1];salida(a[0],a[1],dir,'#84bf58');const[r]=enLinea(pts,h.par===3?.25:.55);salida(r[0],r[1],dir,'#7fb955');
  disco(x,gT[0],gT[1],h.g+.04,'#76ad4d',.92);{const gr=x.createRadialGradient(X(gT[1]),Y(gT[0]),2,X(gT[1]),Y(gT[0]),h.g*PPU);gr.addColorStop(0,'#94d36a');gr.addColorStop(1,'#84c35c');x.fillStyle=gr;x.beginPath();x.ellipse(X(gT[1]),Y(gT[0]),h.g*PPU,h.g*.88*PPU,(h.n*.7)%3,0,Math.PI*2);x.fill()}
  const ag=h.n*2.3,hp=[gT[0]+Math.cos(ag)*h.g*.4,gT[1]+Math.sin(ag)*h.g*.4];HOYO.push({h,hp,tee:a,teeR:r,dir});
  x.fillStyle='#f4f4f0';x.beginPath();x.arc(X(hp[1]),Y(hp[0]),Math.max(1.5,.012*PPU),0,Math.PI*2);x.fill();x.fillStyle='#1d2a18';x.beginPath();x.arc(X(hp[1]),Y(hp[0]),Math.max(1,.007*PPU),0,Math.PI*2);x.fill();
  for(const b of [...h.b,...(h.n===1?(GF.bunker_calle||[]):[])]){const[bt,bs,br]=b,ry=.62+((h.n*7+bt*3)%1+1)%1*.3,an=bt*5%Math.PI;x.save();x.translate(X(bs),Y(bt));x.rotate(an);
   x.fillStyle='#c9b483';x.beginPath();x.ellipse(0,0,br*PPU+2,br*ry*PPU+2,0,0,Math.PI*2);x.fill();
   const gr=x.createLinearGradient(0,-br*ry*PPU,0,br*ry*PPU);gr.addColorStop(0,'#d9c799');gr.addColorStop(.45,'#efe3c0');gr.addColorStop(1,'#e6d6ae');x.fillStyle=gr;x.beginPath();x.ellipse(0,0,br*PPU,br*ry*PPU,0,0,Math.PI*2);x.fill();
   x.fillStyle='rgba(150,120,80,.18)';for(let i=0;i<14;i++)x.fillRect((Math.random()-.5)*br*PPU*1.4,(Math.random()-.5)*br*ry*PPU*1.2,1.2,1.2);x.restore()}}
 // carretera de acceso al club (desde la glorieta de la terminal) y piscina del club social
 if(GF.carretera){trazo(x,GF.carretera,.12,'#4f5154');trazo(x,GF.carretera,.104,'#5d5f62');x.setLineDash([.04*PPU,.05*PPU]);trazo(x,GF.carretera,.006,'rgba(255,255,255,.8)');x.setLineDash([])}
 if(GF.piscina){const[pt,ps,pa,pb]=GF.piscina;x.fillStyle='#e4e0d6';x.fillRect(X(ps-pb-.06),Y(pt+pa+.06),(pb+.06)*2*PPU,(pa+.06)*2*PPU);const gr=x.createLinearGradient(X(ps-pb),0,X(ps+pb),0);gr.addColorStop(0,'#3fa9d6');gr.addColorStop(1,'#62c4e6');x.fillStyle=gr;x.fillRect(X(ps-pb),Y(pt+pa),pb*2*PPU,pa*2*PPU)}
 // 5) caminos de buggies (sauló): del green a la salida siguiente, y de la casa club a la salida del 1 y desde el green del 9
 {const cc=[(CC[0]+CC[1])/2,CC[3]-.06];const tramos=[[cc,hoyos[0].p[0]],[hoyos[8].p[1],cc]];for(let i=0;i<8;i++){const a=hoyos[i].p[hoyos[i].p.length-1],b=hoyos[i+1].p[0],ga=hoyos[i].g+.06,d=len(a,b),sa=[a[0]+(b[0]-a[0])*ga/d,a[1]+(b[1]-a[1])*ga/d];
   const mid=[(sa[0]+b[0])/2+(b[1]-sa[1])*.12,(sa[1]+b[1])/2-(b[0]-sa[0])*.12];tramos.push([sa,mid,b])}
  for(const t of tramos){trazo(x,t,.052,'#b5a079');trazo(x,t,.036,'#cdb98f')}}
 // 6) cancha de prácticas: hierba con bandas, dianas con su green y zona de golpeo; putting green; aparcamiento y terraza
 {const[k,g]=capa();g.fillStyle='#74aa4d';g.fillRect(X(R.s[1]),Y(R.t[0]),(R.s[0]-R.s[1])*PPU,(R.t[0]-R.t[1])*PPU);bandas(g,[[(R.t[0]+R.t[1])/2,R.s[0]],[(R.t[0]+R.t[1])/2,R.s[1]]],.22,'#7db455','#6ea248');x.drawImage(k,0,0);
  for(const[dt,ds]of R.dianas){disco(x,dt,ds,.1,'#86c45d');x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.beginPath();x.arc(X(ds),Y(dt),.1*PPU,0,Math.PI*2);x.stroke()}
  x.fillStyle='#a9a69c';x.fillRect(X(R.marquesina_s[1]),Y(R.t[0]),(R.marquesina_s[0]-R.marquesina_s[1])*PPU,(R.t[0]-R.t[1])*PPU);
  x.fillStyle='#2f6b38';const n=R.puestos,dt=(R.t[0]-R.t[1])/n;for(let i=0;i<n;i++){const tc=R.t[0]-dt*(i+.5);x.fillRect(X(R.marquesina_s[1]+.02),Y(tc+dt*.32),.07*PPU,dt*.64*PPU)}}
 {const gr=x.createRadialGradient(X(PU[1]),Y(PU[0]),2,X(PU[1]),Y(PU[0]),PU[2]*PPU);gr.addColorStop(0,'#95d46b');gr.addColorStop(1,'#82c15a');disco(x,PU[0],PU[1],PU[2]+.03,'#76ad4d',.8);x.fillStyle=gr;x.beginPath();x.ellipse(X(PU[1]),Y(PU[0]),PU[2]*PPU,PU[2]*.8*PPU,.4,0,Math.PI*2);x.fill();
  for(let i=0;i<6;i++){const a=i*1.05,r=PU[2]*.55;x.fillStyle='#1d2a18';x.beginPath();x.arc(X(PU[1]+Math.sin(a)*r*.8),Y(PU[0]+Math.cos(a)*r),Math.max(1,.006*PPU),0,Math.PI*2);x.fill()}}
 {x.fillStyle='#55575a';x.fillRect(X(AP[3]),Y(AP[0]),(AP[2]-AP[3])*PPU,(AP[0]-AP[1])*PPU);x.fillStyle='rgba(255,255,255,.75)';const n=Math.floor((AP[0]-AP[1])/m(2.6));
  for(let i=0;i<=n;i++){const t=AP[0]-i*m(2.6);x.fillRect(X(AP[3]),Y(t),m(5)*PPU,1.5);x.fillRect(X(AP[2])-m(5)*PPU,Y(t),m(5)*PPU,1.5)}
  x.fillStyle='#cfc8b8';x.fillRect(X(CC[3])-.06*PPU,Y(CC[0])-.04*PPU,(CC[2]-CC[3]+.06)*PPU,(CC[0]-CC[1]+.08)*PPU)}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
 const alfa=x.getImageData(0,0,W,H).data,hay=(t,s)=>{const i=Math.round(X(s)),j=Math.round(Y(t));return i>=0&&j>=0&&i<W&&j<H&&alfa[(j*W+i)*4+3]>8};
 const GOLFM=new THREE.MeshStandardMaterial({map:tex,alphaTest:.5,roughness:.93,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 // ---------------- césped tendido sobre el terreno (las alturas se piden por tandas para no dar tirones)
 {const st=LT?.1:.06,nt=Math.ceil((T1-T0)/st),ns=Math.ceil((S1-S0)/st),NV=(nt+1)*(ns+1),pos=new Float32Array(NV*3),uv=new Float32Array(NV*2),usa=new Uint8Array(NV),idx=[];
  for(let i=0;i<nt;i++)for(let j=0;j<ns;j++){const tc=T0+(i+.5)*st,sc=S0+(j+.5)*st;let v=false;for(const[a,b]of[[0,0],[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])if(hay(tc+a*st,sc+b*st)){v=true;break}
   if(!v)continue;const a=i*(ns+1)+j,b=a+1,cc=a+ns+1,d=cc+1;idx.push(a,cc,b,b,cc,d);usa[a]=usa[b]=usa[cc]=usa[d]=1}
  const lista=[];for(let k=0;k<NV;k++)if(usa[k])lista.push(k);let q=0;
  const paso=()=>{if(!G.parent)return;const fin=Math.min(lista.length,q+(LT?900:1800));for(;q<fin;q++){const k=lista[q],i=Math.floor(k/(ns+1)),j=k%(ns+1),t=T0+i*st,s=S0+j*st,p=P(t,s);
    pos[k*3]=p[0];pos[k*3+1]=gy(p[0],p[1])+.0018;pos[k*3+2]=p[1];uv[k*2]=(s-S0)/(S1-S0);uv[k*2+1]=(t-T0)/(T1-T0)}
   if(q<lista.length){setTimeout(paso,16);return}
   {const k0=lista[0];for(let k=0;k<NV;k++)if(!usa[k]){pos[k*3]=pos[k0*3];pos[k*3+1]=pos[k0*3+1];pos[k*3+2]=pos[k0*3+2]}}   // los vértices sin usar, encima de uno usado (caja y esfera ajustadas)
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
   const mm=new THREE.Mesh(g,GOLFM);mm.name='piezas_peinador_golf';mm.receiveShadow=true;G.add(mm);if(PEI.golf)PEI.golf.cesped=mm};
  setTimeout(paso,50)}
 // lago: lámina de agua con brillo, apenas por encima del césped
 {const WAT=M(0x2f5f72,{roughness:.08,metalness:.25,transparent:true,opacity:.88,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  for(const l of GF.lago){const p=P(l[0],l[1]),g=new THREE.CircleGeometry(1,LT?20:36);g.rotateX(-Math.PI/2);g.scale(l[3],1,l[2]);add(g,WAT,p[0],gy(p[0],p[1])+.003,p[1],RYE)}}
 // ---------------- banderas, marcas de salida y carteles de cada hoyo
 const AMA_=M(0xf3d21a,{roughness:.6,side:THREE.DoubleSide}),ROJO=M(0xd23a2a,{roughness:.6}),AMAm=M(0xf3d21a,{roughness:.5}),MAD=M(0x7a5634,{roughness:.85});
 const tCART=lienzo(1024,768,(g,w,h)=>{const cw=w/4,ch=h/3;for(let i=0;i<12;i++){const ox=(i%4)*cw,oy=Math.floor(i/4)*ch;g.fillStyle='#1f4a2c';g.fillRect(ox,oy,cw,ch);g.strokeStyle='#e9e2c9';g.lineWidth=6;g.strokeRect(ox+8,oy+8,cw-16,ch-16);
   g.fillStyle='#f3efe2';g.textAlign='center';g.textBaseline='middle';if(i<9){const ho=hoyos[i];g.font='bold 30px Arial';g.fillText('HOIO',ox+cw/2,oy+44);g.font='bold 96px Arial';g.fillText(String(ho.n),ox+cw/2,oy+118);
    g.font='bold 34px Arial';g.fillText('PAR '+ho.par+' · '+ho.m+' m',ox+cw/2,oy+200)}else if(i===9){g.font='bold 30px Arial';g.fillText('REAL AERO CLUB',ox+cw/2,oy+70);g.fillText('DE VIGO',ox+cw/2,oy+110);g.font='bold 54px Arial';g.fillText('GOLF',ox+cw/2,oy+180)}}});
 const CART=M(0xffffff,{map:tCART,roughness:.6});CART.map.wrapS=CART.map.wrapT=THREE.ClampToEdgeWrapping;
 const placa=(i,w,h)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv,c=i%4,r=Math.floor(i/4);for(let k=0;k<u.count;k++)u.setXY(k,(c+u.getX(k))/4,1-(r+1-u.getY(k))/3);return g};
 const BAN=new THREE.Group();BAN.name='golf_banderas';G.add(BAN);
 for(const{h,hp,tee,teeR,dir}of HOYO){
  // bandera: palo blanco con la bandera amarilla
  // (sueltas, en BAN: el minijuego de golf las esconde y pone la suya, que ondea)
  {const p=sobre(...hp),o=new THREE.Mesh(cil(m(.025),m(.025),m(2.3),5),BLA);o.position.set(p[0],p[1]+m(1.15),p[2]);BAN.add(o);const f=new THREE.PlaneGeometry(m(.55),m(.36));f.translate(m(.275),0,0);const q=new THREE.Mesh(f,AMA_);q.position.set(p[0],p[1]+m(2.1),p[2]);q.rotation.y=rn()*6.28;BAN.add(q)}
  // marcas de salida (amarillas y rojas) y cartel con el número, el par y los metros
  const w0=-(D.D[0]*dir[0]+D.E[0]*dir[1]),w1=-(D.D[1]*dir[0]+D.E[1]*dir[1]),ry=Math.atan2(w0,w1);
  for(const[pt,mat]of[[tee,AMAm],[teeR,ROJO]])for(const sd of[-1,1]){const tt=pt[0]-dir[1]*sd*.04,ss=pt[1]+dir[0]*sd*.04,p=sobre(tt,ss);add(new THREE.SphereGeometry(m(.16),8,6),mat,p[0],p[1]+m(.14),p[2])}
  {const tt=tee[0]-dir[0]*.07-dir[1]*.085,ss=tee[1]-dir[1]*.07+dir[0]*.085,p=sobre(tt,ss);add(cil(m(.06),m(.06),m(1.1),5),MAD,p[0],p[1]+m(.55),p[2]);
   add(cub(m(.95),m(.72),m(.06)),MAD,p[0],p[1]+m(1.35),p[2],ry);add(placa(h.n-1,m(.86),m(.64)),CART,p[0]+w0*m(.04),p[1]+m(1.35),p[2]+w1*m(.04),ry);
   if(!LT){const bx=Math.cos(ry),bz=-Math.sin(ry);add(cub(m(1.6),m(.08),m(.4)),MAD,p[0]+bx*m(1.6),p[1]+m(.45),p[2]+bz*m(1.6),ry);
    for(const sd of[-1,1])add(cub(m(.08),m(.45),m(.36)),GRO,p[0]+bx*(m(1.6)+sd*m(.65)),p[1]+m(.22),p[2]+bz*(m(1.6)+sd*m(.65)),ry)}}}
 // ---------------- cancha de prácticas: marquesina con 12 puestos, separadores, redes altas y carteles de distancia
 {const[ta,tb]=R.t,[se,sw]=R.marquesina_s,Lt=ta-tb,hR=m(3.4),hF=m(2.7),n=R.puestos;
  const cen=P((ta+tb)/2,(se+sw)/2),y0=gy(cen[0],cen[1]);
  c.cajaTS(tb,ta,se-.012,se,y0,hR,M(0xe9e4d6,{map:c.tMURO}),true);                                 // muro del fondo (este)
  {const sh=new THREE.Shape(),Wd=(se-sw)+.03;sh.moveTo(-Wd/2,hF);sh.lineTo(Wd/2,hR);sh.lineTo(Wd/2,hR+m(.25));sh.lineTo(-Wd/2,hF+m(.25));sh.closePath();
   const g=new THREE.ExtrudeGeometry(sh,{depth:Lt+.02,bevelEnabled:false});g.translate(0,0,-(Lt+.02)/2);const p=P((ta+tb)/2,(se+sw)/2);add(g,GRO,p[0],y0,p[1],RYE,false)}
  for(let i=0;i<=n;i++){const tc=ta-i*Lt/n,p=P(tc,sw+.008);add(cil(m(.12),m(.12),hF,6),BLA,p[0],y0+hF/2,p[1],0,true);
   if(i>0&&i<n){const q=P(tc,(se+sw)/2+.02);add(cub((se-sw)*.7,m(1.3),m(.06)),GRI,q[0],y0+m(.65),q[1],RYE)}}
  {const g=placa(9,m(5),m(3.75));const p=P((ta+tb)/2,se-.014);g.rotateY(RYE-Math.PI/2);add(g,CART,p[0],y0+hR-m(1.4),p[1])}
  // redes: postes de 16 m a los lados y al fondo, malla verde muy transparente
  const RED=new THREE.MeshStandardMaterial({color:0x2c4a33,roughness:.8,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}),hN=m(16),pos=[];
  const lado=(A,B)=>{const a=P(...A),b=P(...B),L=len(A,B),k=Math.max(1,Math.round(L/.5));for(let i=0;i<k;i++){const f0=i/k,f1=(i+1)/k,x0=a[0]+(b[0]-a[0])*f0,z0=a[1]+(b[1]-a[1])*f0,x1=a[0]+(b[0]-a[0])*f1,z1=a[1]+(b[1]-a[1])*f1,y_0=gy(x0,z0),y_1=gy(x1,z1);
    pos.push(x0,y_0,z0,x1,y_1,z1,x1,y_1+hN,z1,x0,y_0,z0,x1,y_1+hN,z1,x0,y_0+hN,z0);add(cil(m(.15),m(.18),hN,6),GRI,x0,y_0+hN/2,z0)}
   add(cil(m(.15),m(.18),hN,6),GRI,b[0],gy(b[0],b[1])+hN/2,b[1])};
  lado([ta,sw-.3],[ta,R.s[1]]);lado([tb,R.s[1]],[tb,sw-.3]);lado([ta,R.s[1]],[tb,R.s[1]]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();const mm=new THREE.Mesh(g,RED);mm.name='piezas_peinador_golf_red';G.add(mm);
  // carteles de distancia (100, 150, 200, 250 m) con su bandera
  const tDIS=lienzo(512,128,(g,w,h)=>{const v=[100,150,200,250];for(let i=0;i<4;i++){g.fillStyle=['#ffffff','#f3d21a','#2a5aa0','#d23a2a'][i];g.fillRect(i*128,0,128,128);g.fillStyle=i===2||i===3?'#ffffff':'#1d2024';g.font='bold 62px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(String(v[i]),i*128+64,66)}});
  tDIS.wrapS=tDIS.wrapT=THREE.ClampToEdgeWrapping;const DIS=M(0xffffff,{map:tDIS,roughness:.6});
  R.dianas.forEach(([dt,ds,v],i)=>{const p=sobre(dt,ds);add(cil(m(.025),m(.025),m(2.3),5),BLA,p[0],p[1]+m(1.15),p[2]);const f=new THREE.PlaneGeometry(m(.55),m(.36));f.translate(m(.275),0,0);add(f,AMA_,p[0],p[1]+m(2.1),p[2],1.2);
   const q=sobre(dt+.13,ds+.03),gg=new THREE.PlaneGeometry(m(2.4),m(2.4)),u=gg.attributes.uv;for(let k=0;k<u.count;k++)u.setX(k,(i+u.getX(k))/4);gg.rotateY(RYE+Math.PI/2);add(gg,DIS,q[0],q[1]+m(1.6),q[2]);
   const bb=cub(m(2.5),m(2.5),m(.1));bb.rotateY(RYE-Math.PI/2);add(bb,GRO,q[0]-D.E[0]*m(.06),q[1]+m(1.6),q[2]-D.E[1]*m(.06));add(cil(m(.08),m(.08),m(1.6),5),GRO,q[0]-D.E[0]*m(.06),q[1]+m(.8),q[2]-D.E[1]*m(.06))})}
 // ---------------- casa club: dos plantas, planta baja acristalada hacia el campo, tejado a cuatro aguas, terraza y cartel
 {const[ta,tb,se,sw]=CC,cen=P((ta+tb)/2,(se+sw)/2),y0=gy(cen[0],cen[1]),h1=m(3.6),h2=m(3.3),MUR=M(0xf3efe6,{map:c.tMURO});
  c.cajaTS(tb,ta,sw,se,y0,h1,MUR,true);c.cajaTS(tb+.02,ta-.02,sw+.02,se-.02,y0+h1,h2,MUR,true);
  c.cajaTS(tb+.03,ta-.03,sw-.004,sw+.01,y0+m(.4),h1-m(.9),CRIS,false);                            // cristalera al campo (oeste)
  for(let k=0;k<7;k++){const tc=tb+.06+k*(ta-tb-.12)/6;for(const sx of[sw+.019,se-.019]){const p=P(tc,sx);add(cub(m(.14),m(1.4),m(1.6)),CRIS,p[0],y0+h1+m(1.7),p[1],RYE)}}
  {const g=cuatroAguas((ta-tb)-.04,(se-sw)-.04,m(2.6),m(.6));const p=P((ta+tb)/2,(se+sw)/2);add(g,TEJ,p[0],y0+h1+h2,p[1],RYD)}
  {const g=cartel('REAL AERO CLUB DE VIGO','GOLF · CLUB SOCIAL','#14324f','#f4f1e8');const mt=M(0xffffff,{map:g,roughness:.5});const p=P((ta+tb)/2,se+.004),pl=new THREE.PlaneGeometry(m(16),m(16)*160/1024);add(pl,mt,p[0],y0+h1-m(.5),p[1],RYE+Math.PI/2)}
  // terraza al oeste: tarima, barandilla, mesas con sombrillas
  {const p=P((ta+tb)/2,sw-.12);add(cub((ta-tb),m(.3),.2),M(0x9c7a56,{roughness:.8}),p[0],y0+m(.15),p[1],RYD);if(!LT)for(let k=0;k<4;k++){const q=P(tb+.08+k*(ta-tb-.16)/3,sw-.13);
    add(cil(m(.5),m(.5),m(.06),10),BLA,q[0],y0+m(1.05),q[1]);add(cil(m(.04),m(.04),m(2.4),5),GRI,q[0],y0+m(1.5),q[1]);add(new THREE.ConeGeometry(m(1.4),m(.5),10),k%2?M(0xf3efe6):M(0x1f4a2c),q[0],y0+m(2.7),q[1])}}
  // buggies junto a la casa club y alguno en el campo
  const BUG=M(0xf2f2ee,{roughness:.4}),TEC=M(0x1f4a2c,{roughness:.6});
  const buggy=(t,s,ry)=>{const p=sobre(t,s);add(cub(m(2.4),m(.6),m(1.2)),BUG,p[0],p[1]+m(.55),p[2],ry);add(cub(m(2.2),m(.06),m(1.25)),TEC,p[0],p[1]+m(1.95),p[2],ry);
   for(const dx of[-.9,.6])for(const dz of[-.5,.5]){const o=[Math.cos(ry)*m(dx)+Math.sin(ry)*m(dz),-Math.sin(ry)*m(dx)+Math.cos(ry)*m(dz)];if(dx>0||!LT)add(cil(m(.03),m(.03),m(1.1),4),GRI,p[0]+o[0],p[1]+m(1.4),p[2]+o[1]);
    const w=cil(m(.22),m(.22),m(.16),8);w.rotateX(Math.PI/2);add(w,GOM,p[0]+o[0],p[1]+m(.22),p[2]+o[1],ry)}};
  for(let k=0;k<(LT?3:5);k++)buggy(ta+.05+k*.05,se+.04,RYE+Math.PI);
  if(!LT)for(const i of[1,4,7]){const h=hoyos[i],a=h.p[0];buggy(a[0]+.12,a[1]-.12,RYE+i)}}
 PEI.golf={ms:Math.round(performance.now()-t0),banderas:BAN,tex,W,H,alfa,PPU,T1,S0,listo:true};   // alfa, PPU, T1, S0: el minijuego (golfjuego.js) mira ahí qué es campo y qué es fuera de límites
}
// ---------- fin de peinador.js
