// ---------- Praza Elíptica / Praza Fernández del Riego (eliptica.js)
// La plaza tal como quedó con la reforma de 2023: pavimento policromado en anillos, lucernario del centro comercial
// en el centro, dos grandes pérgolas curvas (norte y sur) con placas solares, jardineras y vegetación colgante,
// bancos, dos zonas de gradas para conciertos (este y oeste), el busto de Fernández del Riego, farolas,
// fuentes para perros, aparcabicis y unos árboles. Quita las piezas genéricas que había en la elipse.
const ELI={C:[92.055,27.15],A:.665,B:.39,hecha:0,G:null,listo:0,oc:0,err:null};
function eliChk(){if(typeof sueloRap!=='function')return;
 if(ELI.hecha){if(ELI.listo&&(ELI.t=(ELI.t||0)+1)%40===0)eliOcultaZonas();return}
 const[cx,cz]=ELI.C;if(sueloRap(cx,cz)!=null&&sueloRap(cx+.5,cz)!=null&&sueloRap(cx-.5,cz)!=null&&sueloRap(cx,cz+.3)!=null){ELI.hecha=1;
  setTimeout(()=>{try{eliCrea()}catch(e){console.warn('eliptica',e);ELI.err=String(e);ELI.hecha=0}},700)}}
// lo genérico de la zona "centro" que asoma dentro de la elipse (pérgolas, pilares, jardineras y marcas horneadas): se vacían
// sus triángulos (vista y choques); dentro todo, en el borde solo lo que asoma por encima del suelo
// El suelo horneado (GROUND) de dentro tenía escalones: se recorta con la elipse (los triángulos que cruzan el borde se
// subdividen y se quedan solo los trocitos de fuera, en una malla aparte que entra en GROUND); lo sustituye el pavimento propio
function eliDentro(x,z){const[cx,cz]=ELI.C;return((x-cx)/ELI.A)**2+((z-cz)/ELI.B)**2}
function eliRecorta(o){const g=o.geometry,ix=g.index,pos=g.attributes.position,mw=o.matrixWorld,v=new THREE.Vector3();
 const at=Object.keys(g.attributes).filter(k=>typeof g.attributes[k].getComponent==='function'||typeof g.attributes[k].getX==='function');const out={};for(const k of at)out[k]=[];
 const vert=i=>{const r={};for(const k of at){const A=g.attributes[k],n=A.itemSize,a=[];for(let c=0;c<n;c++)a.push(A.getComponent?A.getComponent(i,c):[A.getX(i),A.getY(i),A.getZ(i),A.getW(i)][c]);r[k]=a}v.fromBufferAttribute(pos,i).applyMatrix4(mw);r.w=[v.x,v.z];return r};
 const mid=(p,q)=>{const r={};for(const k of at)r[k]=p[k].map((e,c)=>(e+q[k][c])/2);r.w=[(p.w[0]+q.w[0])/2,(p.w[1]+q.w[1])/2];return r};
 const dIn=p=>eliDentro(p.w[0],p.w[1]);
 const cruza=(a,b,c)=>{if(dIn(a)<1||dIn(b)<1||dIn(c)<1)return true;for(const[p,q]of[[a,b],[b,c],[c,a]])for(let k=1;k<8;k++){const f=k/8;if(eliDentro(p.w[0]+(q.w[0]-p.w[0])*f,p.w[1]+(q.w[1]-p.w[1])*f)<1)return true}
  const C=ELI.C,s=(p,q,r)=>(q.w[0]-p.w[0])*(r[1]-p.w[1])-(q.w[1]-p.w[1])*(r[0]-p.w[0]),d1=s(a,b,C),d2=s(b,c,C),d3=s(c,a,C);return(d1>=0&&d2>=0&&d3>=0)||(d1<=0&&d2<=0&&d3<=0)};
 const emite=(a,b,c)=>{for(const p of[a,b,c])for(const k of at)out[k].push(...p[k])};
 const sub=(a,b,c,d)=>{if(dIn(a)<1&&dIn(b)<1&&dIn(c)<1)return;if(!cruza(a,b,c)){emite(a,b,c);return}
  if(d<=0){if(eliDentro((a.w[0]+b.w[0]+c.w[0])/3,(a.w[1]+b.w[1]+c.w[1])/3)>=1)emite(a,b,c);return}
  const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);sub(a,ab,ca,d-1);sub(ab,b,bc,d-1);sub(ca,bc,c,d-1);sub(ab,bc,ca,d-1)};
 if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(mw),[cx,cz]=ELI.C;if(bb.max.x<cx-ELI.A||bb.min.x>cx+ELI.A||bb.max.z<cz-ELI.B||bb.min.z>cz+ELI.B)return 0;
 let k=0;for(let t=0;t<ix.count;t+=3){const i0=ix.getX(t),i1=ix.getX(t+1),i2=ix.getX(t+2);if(i0===i1&&i1===i2)continue;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const ii of[i0,i1,i2]){v.fromBufferAttribute(pos,ii).applyMatrix4(mw);if(v.x<x0)x0=v.x;if(v.x>x1)x1=v.x;if(v.z<z0)z0=v.z;if(v.z>z1)z1=v.z}
  if(x1<cx-ELI.A||x0>cx+ELI.A||z1<cz-ELI.B||z0>cz+ELI.B)continue;
  const a=vert(i0),b=vert(i1),c=vert(i2);if(!cruza(a,b,c))continue;
  const L=Math.max(Math.hypot(a.w[0]-b.w[0],a.w[1]-b.w[1]),Math.hypot(b.w[0]-c.w[0],b.w[1]-c.w[1]),Math.hypot(c.w[0]-a.w[0],c.w[1]-a.w[1]));
  sub(a,b,c,Math.min(7,Math.max(0,Math.ceil(Math.log2(L/.01)))));ix.setX(t+1,i0);ix.setX(t+2,i0);k++}
 if(!k)return 0;ix.needsUpdate=true;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}
 if(out.position.length){const ng=new THREE.BufferGeometry();for(const kk of at)ng.setAttribute(kk,new THREE.Float32BufferAttribute(out[kk],g.attributes[kk].itemSize));
  if(!ng.attributes.normal)ng.computeVertexNormals();const pm=new THREE.Mesh(ng,o.material);pm.name=o.name+'_eli';pm.matrixAutoUpdate=false;pm.matrix.copy(o.matrix);pm.receiveShadow=o.receiveShadow;
  pm.userData.eli=1;o.parent.add(pm);pm.updateMatrixWorld(true);try{ng.computeBoundsTree&&ng.computeBoundsTree()}catch(e){}GROUND.push(pm);(ELI.parches=ELI.parches||[]).push(pm)}
 return k}
function eliOcultaRaiz(rt){const[cx,cz]=ELI.C,A=ELI.A*1.07,B=ELI.B*1.07,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;const sue=[];
 rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.eli)return;let p=o;while(p){if(p===ELI.G)return;p=p.parent}
  if(typeof GROUND!=='undefined'&&GROUND.includes(o)){if(o.geometry.index&&o.geometry.attributes.position)sue.push(o);return}
  const g=o.geometry,ix=g.index,pos=g.attributes&&g.attributes.position;if(!ix||!pos)return;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);
  const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<cx-A||bb.min.x>cx+A||bb.max.z<cz-B||bb.min.z>cz+B)return;const mw=o.matrixWorld;let ch=0;
  for(let t=0;t<ix.count;t+=3){a.fromBufferAttribute(pos,ix.getX(t)).applyMatrix4(mw);b.fromBufferAttribute(pos,ix.getX(t+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,ix.getX(t+2)).applyMatrix4(mw);
   const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3,d2=((mx-cx)/A)**2+((mz-cz)/B)**2;if(d2>1)continue;let fuera=d2<.86;
   if(!fuera){const my=Math.max(a.y,b.y,c.y);let gy=null;try{gy=sueloRap(mx,mz)}catch(e){}fuera=gy!=null&&my>gy+.006}if(fuera){const i0=ix.getX(t);if(ix.getX(t+1)!==i0||ix.getX(t+2)!==i0){ix.setX(t+1,i0);ix.setX(t+2,i0);ch++}}}
  if(ch){ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}});
 // el suelo se recorta al final, para que lo de arriba se mida aún contra el suelo horneado
 for(const o of sue){o.updateMatrixWorld(true);try{k+=eliRecorta(o)}catch(e){console.warn('eliptica recorte',e)}}
 return k}
function eliOcultaZonas(){if(typeof ZROOTS==='undefined')return;for(const z of ZROOTS){const rt=z.root;if(!rt||rt.name!=='centro')continue;
  if(!rt.userData.eliOc){rt.userData.eliOc=1;ELI.oc+=eliOcultaRaiz(rt);setTimeout(()=>{try{ELI.oc+=eliOcultaRaiz(rt)}catch(e){}},4000)}}}
function eliRnd(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}
function eliTexRuido(base,seed,n,sz){const c=document.createElement('canvas');c.width=c.height=sz||128;const x=c.getContext('2d'),rn=eliRnd(seed),S=c.width;
 x.fillStyle=base;x.fillRect(0,0,S,S);for(let i=0;i<(n||900);i++){const v=rn();x.fillStyle=v<.5?`rgba(0,0,0,${.05+rn()*.14})`:`rgba(255,255,255,${.04+rn()*.12})`;const s=1+rn()*2.5;x.fillRect(rn()*S,rn()*S,s,s)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
// pavimento policromado: anillos concéntricos de losas de granito gris, rosa y crema con juntas
function eliTexSuelo(){const W=1024,H=640,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data;
 const pal=[[201,196,186],[185,167,156],[167,163,156],[216,210,196],[176,150,140],[150,146,141]];
 const hs=(a,b)=>{let h=(a*73856093)^(b*19349663);h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296};const rn=eliRnd(7);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=(i+.5)/W*2-1,v=(j+.5)/H*2-1,s=Math.hypot(u,v),t=(Math.atan2(v,u)+Math.PI*2)%(Math.PI*2);let r,g,b;
  if(s>.952){[r,g,b]=s>.968?[124,122,119]:[94,92,90]}
  else{const bs=s*13,band=Math.floor(bs),fb=bs-band,ns=Math.max(6,Math.round(10+band*7)),ts=t/(Math.PI*2)*ns,sl=Math.floor(ts),fs=ts-sl;
   const h=hs(band,sl);let k;if(band%3===2)k=h<.6?1:h<.85?4:0;else if(band%3===0)k=h<.5?0:h<.8?3:2;else k=h<.45?2:h<.75?0:h<.92?5:1;
   [r,g,b]=pal[k];const jw=.045/Math.max(.25,s);if(fb<.05||fs<jw){r*=.72;g*=.72;b*=.72}}
  const n=(rn()-.5)*16;const o=(j*W+i)*4;d[o]=r+n;d[o+1]=g+n;d[o+2]=b+n;d[o+3]=255}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// placa solar: celdas azul oscuro con marco de aluminio
function eliTexSolar(){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#c9ced3';x.fillRect(0,0,64,128);
 x.fillStyle='#1d2a4a';x.fillRect(3,3,58,122);x.strokeStyle='rgba(170,185,210,.55)';x.lineWidth=1;
 for(let i=1;i<6;i++){x.beginPath();x.moveTo(3+i*58/6,3);x.lineTo(3+i*58/6,125);x.stroke()}for(let j=1;j<10;j++){x.beginPath();x.moveTo(3,3+j*122/10);x.lineTo(61,3+j*122/10);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function eliCrea(){const[cx,cz]=ELI.C,A=ELI.A,B=ELI.B,m=1/64,G=new THREE.Group();G.name='prazaEliptica';ELI.G=G;
 let y00=sueloRap(cx,cz);if(y00==null)y00=groundY(cx,cz);
 // suelo propio y suave: el horneado tiene escalones dentro de la elipse. Se toma la altura del borde (acera y calzada de
 // alrededor), se ajusta un plano y se reparte la diferencia del borde con s² para que case por fuera sin escalones
 const NB=96,bh=[];for(let i=0;i<NB;i++){const t=i/NB*Math.PI*2,x=cx+A*1.04*Math.cos(t),z=cz+B*1.04*Math.sin(t);const v=sueloRap(x,z);bh.push(v==null?y00:v)}
 const bs=bh.map((_,i)=>{let a=0;for(let k=-3;k<=3;k++)a+=bh[(i+k+NB)%NB];return a/7});
 let pl=[y00,0,0];{let n=0,sx=0,sz=0,sy=0,sxx=0,szz=0,sxz=0,sxy=0,szy=0;for(let i=0;i<NB;i++){const t=i/NB*Math.PI*2,x=A*Math.cos(t),z=B*Math.sin(t),y=bs[i];n++;sx+=x;sz+=z;sy+=y;sxx+=x*x;szz+=z*z;sxz+=x*z;sxy+=x*y;szy+=z*y}
  const M=[[n,sx,sz],[sx,sxx,sxz],[sz,sxz,szz]],v=[sy,sxy,szy],det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  const D0=det(M);if(Math.abs(D0)>1e-12)pl=[0,1,2].map(c=>det(M.map((r,i)=>r.map((e,j)=>j===c?v[i]:e)))/D0)}
 const plano=(x,z)=>pl[0]+pl[1]*(x-cx)+pl[2]*(z-cz);
 const Y=(x,z)=>{const u=(x-cx)/A,w=(z-cz)/B,s2=Math.min(1.1,u*u+w*w),t=(Math.atan2(w,u)+Math.PI*2)%(Math.PI*2),f=t/(Math.PI*2)*NB,i0=Math.floor(f)%NB,i1=(i0+1)%NB,fr=f-Math.floor(f);
  const bt=bs[i0]*(1-fr)+bs[i1]*fr,pb=plano(cx+A*1.04*u/Math.sqrt(Math.max(s2,1e-9)),cz+B*1.04*w/Math.sqrt(Math.max(s2,1e-9)));return plano(x,z)+Math.min(1,s2/1.08)*(bt-pb)-.0012};
 ELI.Y=Y;
 const P=(s,t)=>[cx+A*s*Math.cos(t),cz+B*s*Math.sin(t)];
 const nrm=t=>{const nx=Math.cos(t)/A,nz=Math.sin(t)/B,l=Math.hypot(nx,nz);return[nx/l,nz/l]};
 const tan=t=>{const tx=-A*Math.sin(t),tz=B*Math.cos(t),l=Math.hypot(tx,tz);return[tx/l,tz/l]};
 const add=(o,sombra)=>{o.castShadow=!!sombra&&!window.LITE;o.receiveShadow=true;o.userData.eli=1;o.userData.pze=1;G.add(o);return o};
 const NI=g=>{const n=g.index?g.toNonIndexed():g;for(const k of Object.keys(n.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')n.deleteAttribute(k);if(!n.attributes.uv)n.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n.attributes.position.count*2),2));return n};
 const L={};const pon=(k,g)=>{(L[k]=L[k]||[]).push(NI(g))};
 // caja orientada: centro (x,y,z), medidas (largo a lo largo de dir, alto, ancho), giro en y
 const caja=(k,x,y,z,l,h,w,ry,rx)=>{const g=new THREE.BoxGeometry(l,h,w);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);pon(k,g)};
 const cil=(k,x,y,z,r1,r2,h,seg)=>{const g=new THREE.CylinderGeometry(r2,r1,h,seg||8);g.translate(x,y+h/2,z);pon(k,g)};
 const ang=(dx,dz)=>-Math.atan2(dz,dx);
 // ---- materiales
 const MT={
  gran:new THREE.MeshStandardMaterial({map:(()=>{const t=eliTexRuido('#bdb6aa',3,700);t.repeat.set(2,2);return t})(),roughness:.85}),
  granO:new THREE.MeshStandardMaterial({map:eliTexRuido('#7d7a76',5,700),roughness:.8}),
  acero:new THREE.MeshStandardMaterial({color:0xe4e7ea,roughness:.4,metalness:.55}),
  oscuro:new THREE.MeshStandardMaterial({color:0x34383d,roughness:.45,metalness:.7}),
  madera:new THREE.MeshStandardMaterial({map:eliTexRuido('#9a6b42',9,500),roughness:.75}),
  verde:new THREE.MeshStandardMaterial({map:eliTexRuido('#4f8a3c',11,1600),roughness:.9}),
  verde2:new THREE.MeshStandardMaterial({map:eliTexRuido('#3f7a37',13,1600),roughness:.9}),
  tierra:new THREE.MeshStandardMaterial({color:0x5b4632,roughness:1}),
  bronce:new THREE.MeshStandardMaterial({color:0x6a5434,roughness:.38,metalness:.75}),
  solar:new THREE.MeshStandardMaterial({map:eliTexSolar(),roughness:.25,metalness:.5}),
  vidrio:new THREE.MeshStandardMaterial({color:0x9cc4d9,roughness:.06,metalness:.35,transparent:true,opacity:.6,depthWrite:false}),
  luz:new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffd9a0,emissiveIntensity:.3}),
  led:new THREE.MeshStandardMaterial({color:0xf4f6f8,emissive:0xfff0d0,emissiveIntensity:.15})};
 ELI.MT=MT;
 // ---- 1) pavimento policromado (sigue la pendiente del terreno)
 {const NS=20,NT=160,pos=[],uv=[],idx=[];pos.push(cx,Y(cx,cz)+.0012,cz);uv.push(.5,.5);
  for(let i=1;i<=NS;i++){const s=i/NS;for(let j=0;j<NT;j++){const t=j/NT*Math.PI*2,[x,z]=P(s*1.04,t);pos.push(x,Y(x,z)+.0012,z);uv.push(.5+Math.cos(t)*s/2,.5+Math.sin(t)*s/2)}}
  for(let j=0;j<NT;j++)idx.push(0,1+(j+1)%NT,1+j);
  for(let i=1;i<NS;i++){const a=1+(i-1)*NT,b=1+i*NT;for(let j=0;j<NT;j++){const j2=(j+1)%NT;idx.push(a+j,a+j2,b+j,a+j2,b+j2,b+j)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  // la textura va en coordenadas (u,v) normalizadas: uv=(.5+u/2,.5+v/2); flipY para que v crezca hacia el sur
  const tx=eliTexSuelo();tx.flipY=false;
  const piso=add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:.82,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})));piso.name='eliptica_suelo';ELI.piso=piso}
 // ---- 2) lucernario del centro comercial: bordillo de granito, cúpula de vidrio y costillas de acero
 {const sL=.355,a=A*sL,b=B*sL,y=Y(cx,cz),hB=.0075,hC=.026,N=64;
  {const sh=new THREE.Shape();sh.absellipse(0,0,a+.012,b+.012,0,Math.PI*2);const ho=new THREE.Path();ho.absellipse(0,0,a,b,0,Math.PI*2,true);sh.holes.push(ho);
   const g=new THREE.ExtrudeGeometry(sh,{depth:hB,bevelEnabled:false,curveSegments:N});g.rotateX(-Math.PI/2);g.translate(cx,y-.002,cz);pon('granO',g)}
  {const g=new THREE.SphereGeometry(1,48,10,0,Math.PI*2,0,Math.PI/2);g.scale(a,hC,b);g.translate(cx,y-.002+hB,cz);add(new THREE.Mesh(g,MT.vidrio)).renderOrder=2}
  const ell=(k,ph)=>{const v=[];for(let i=0;i<=k;i++){const th=i/k*Math.PI/2,r=Math.sin(th);v.push(new THREE.Vector3(cx+a*r*Math.cos(ph),y-.002+hB+hC*Math.cos(th),cz+b*r*Math.sin(ph)))}return v};
  for(let i=0;i<16;i++){const ph=i/16*Math.PI*2,c=new THREE.CatmullRomCurve3(ell(12,ph));pon('oscuro',new THREE.TubeGeometry(c,12,.00065,4,false))}
  for(const f of[.45,.8]){const v=[];const th=Math.acos(f);for(let i=0;i<=N;i++){const ph=i/N*Math.PI*2;v.push(new THREE.Vector3(cx+a*Math.sin(th)*Math.cos(ph),y-.002+hB+hC*f,cz+b*Math.sin(th)*Math.sin(ph)))}
   pon('oscuro',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v,true),N,.0006,4,true))}
  {const v=[];for(let i=0;i<=N;i++){const ph=i/N*Math.PI*2;v.push(new THREE.Vector3(cx+a*Math.cos(ph),y-.002+hB+.0005,cz+b*Math.sin(ph)))}pon('oscuro',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v,true),N,.0011,4,true))}}
 // ---- 3) las dos pérgolas: pórticos de acero, vigas, placas solares, vegetación colgante, jardineras y bancos
 const LUCES=[];
 {const sI=.775,sO=.935,H=.072,dP=.0855;let nPan=0;
  for(const[t0,t1]of[[Math.PI+.42,Math.PI*2-.42],[.42,Math.PI-.42]]){
   // reparte los pórticos a distancia constante a lo largo del arco medio
   const sM=(sI+sO)/2,K=400,acc=[0];for(let i=1;i<=K;i++){const ta=t0+(t1-t0)*(i-1)/K,tb=t0+(t1-t0)*i/K,[xa,za]=P(sM,ta),[xb,zb]=P(sM,tb);acc.push(acc[i-1]+Math.hypot(xb-xa,zb-za))}
   const Ltot=acc[K],nB=Math.max(4,Math.round(Ltot/dP)),T=[];for(let q=0;q<=nB;q++){const want=Ltot*q/nB;let i=1;while(i<K&&acc[i]<want)i++;const f=(want-acc[i-1])/(acc[i]-acc[i-1]||1);T.push(t0+(t1-t0)*(i-1+f)/K)}
   const top=[];
   T.forEach((t,q)=>{const[xi,zi]=P(sI,t),[xo,zo]=P(sO,t),yi=Y(xi,zi),yo=Y(xo,zo),yT=Math.max(yi,yo)+H;top.push({t,xi,zi,xo,zo,yT});
    cil('acero',xi,yi,zi,.0026,.0021,yT-yi,10);cil('acero',xo,yo,zo,.0026,.0021,yT-yo,10);
    cil('granO',xi,yi-.001,zi,.0042,.0042,.003,10);cil('granO',xo,yo-.001,zo,.0042,.0042,.003,10);
    // viga transversal con vuelo a los dos lados
    const dx=xo-xi,dz=zo-zi,l=Math.hypot(dx,dz);caja('acero',(xi+xo)/2,yT+.002,(zi+zo)/2,l+.03,.0045,.0028,ang(dx,dz));
    // trepadoras en uno de cada dos pilares de fuera
    if(q%2===0){const rn=eliRnd(31+q*7+(t0>4?100:0));for(let h=.004;h<yT-yo-.004;h+=.0055){const g=new THREE.IcosahedronGeometry(.0042+rn()*.0018,0);g.translate(xo+(rn()-.5)*.003,yo+h,zo+(rn()-.5)*.003);pon(rn()<.5?'verde':'verde2',g)}}});
   for(let q=0;q<nB;q++){const a=top[q],b=top[q+1],yT=Math.max(a.yT,b.yT);
    // vigas longitudinales (dentro y fuera) y correas intermedias
    for(const[x0,z0,x1,z1]of[[a.xi,a.zi,b.xi,b.zi],[a.xo,a.zo,b.xo,b.zo]]){const dx=x1-x0,dz=z1-z0;caja('acero',(x0+x1)/2,(a.yT+b.yT)/2+.0045,(z0+z1)/2,Math.hypot(dx,dz)+.003,.0035,.0024,ang(dx,dz))}
    for(const f of[1/3,2/3]){const xi=a.xi+(b.xi-a.xi)*f,zi=a.zi+(b.zi-a.zi)*f,xo=a.xo+(b.xo-a.xo)*f,zo=a.zo+(b.zo-a.zo)*f,dx=xo-xi,dz=zo-zi;
     caja('acero',(xi+xo)/2,yT+.0058,(zi+zo)/2,Math.hypot(dx,dz)+.024,.0016,.0016,ang(dx,dz))}
    // tira de luz bajo la viga de dentro
    {const dx=b.xi-a.xi,dz=b.zi-a.zi;caja('led',(a.xi+b.xi)/2,(a.yT+b.yT)/2+.0024,(a.zi+b.zi)/2,Math.hypot(dx,dz)*.92,.0006,.0012,ang(dx,dz))}
    // tres placas solares por vano, algo inclinadas hacia el sur
    const tm=(a.t+b.t)/2,[tx,tz]=tan(tm),cxM=(a.xi+a.xo+b.xi+b.xo)/4,czM=(a.zi+a.zo+b.zi+b.zo)/4,lv=Math.hypot(b.xi-a.xi+b.xo-a.xo,b.zi-a.zi+b.zo-a.zo)/2,ancho=Math.hypot(a.xo-a.xi,a.zo-a.zi)+.026;
    for(let p=0;p<3;p++){const f=(p+.5)/3-.5,px=cxM+tx*lv*f,pz=czM+tz*lv*f;const g=new THREE.BoxGeometry(lv/3*.95,.0011,ancho);
     g.rotateX(tz>0?.12:-.12);g.rotateY(ang(tx,tz));g.translate(px,yT+.0078,pz);pon('solar',g);nPan++}
    // vegetación colgante del borde de fuera ("tapiz verde")
    {const rn=eliRnd(57+q*13+(t0>4?500:0));for(let k=0;k<7;k++){const f=(k+.5)/7,x=a.xo+(b.xo-a.xo)*f,z=a.zo+(b.zo-a.zo)*f,[nx,nz]=nrm(tm),yy=(a.yT+b.yT)/2-.004-rn()*.012;
      const g=new THREE.IcosahedronGeometry(.0045+rn()*.002,0);g.scale(1,1.6,1);g.translate(x+nx*.003,yy,z+nz*.003);pon(rn()<.5?'verde':'verde2',g)}}
    // jardinera de granito por fuera, bajo la pérgola, con arbustos
    {const sJ=sO-.012;const[x0,z0]=P(sJ,a.t+.012),[x1,z1]=P(sJ,b.t-.012),dx=x1-x0,dz=z1-z0,yj=Y((x0+x1)/2,(z0+z1)/2);
     caja('gran',(x0+x1)/2,yj+.0035,(z0+z1)/2,Math.hypot(dx,dz),.008,.02,ang(dx,dz));caja('tierra',(x0+x1)/2,yj+.0077,(z0+z1)/2,Math.hypot(dx,dz)*.96,.0006,.016,ang(dx,dz));
     const rn=eliRnd(91+q*17+(t0>4?300:0)),nA=window.LITE?3:6;for(let k=0;k<nA;k++){const f=(k+.5)/nA,x=x0+dx*f,z=z0+dz*f,g=new THREE.IcosahedronGeometry(.0058+rn()*.0025,1);g.scale(1,.75,1);g.translate(x+(rn()-.5)*.005,yj+.011,z+(rn()-.5)*.005);pon(rn()<.5?'verde':'verde2',g)}}
    // banco de madera por dentro, mirando al centro
    {const sb=sI+.022,[x,z]=P(sb,tm),[nx,nz]=nrm(tm),yb=Y(x,z),ry=ang(tx,tz),lB=lv*.55;
     caja('madera',x,yb+.0072,z,lB,.0012,.0075,ry);caja('madera',x+nx*.0038,yb+.0105,z+nz*.0038,lB,.0055,.0011,ry);
     for(const f of[-.4,.4])caja('oscuro',x+tx*lB*f,yb+.0035,z+tz*lB*f,.0012,.007,.0068,ry)}
    LUCES.push([cxM,yT,czM])}}
  ELI.paneles=nPan}
 // ---- 4) gradas para conciertos en los extremos este y oeste
 {const SEC=(k,s0,s1,t0,t1,h)=>{const n=28,pos=[],idx=[];const add4=(a,b,c,d)=>{const o=pos.length/3;pos.push(...a,...b,...c,...d);idx.push(o,o+1,o+2,o+1,o+3,o+2)};
   const pt=(s,t,up)=>{const[x,z]=P(s,t);const y=Y(x,z);return[x,up?y+h:y-.004,z]};
   for(let i=0;i<n;i++){const ta=t0+(t1-t0)*i/n,tb=t0+(t1-t0)*(i+1)/n;
    add4(pt(s0,ta,1),pt(s0,tb,1),pt(s1,ta,1),pt(s1,tb,1));add4(pt(s0,ta,0),pt(s0,tb,0),pt(s0,ta,1),pt(s0,tb,1));add4(pt(s1,tb,0),pt(s1,ta,0),pt(s1,tb,1),pt(s1,ta,1))}
   add4(pt(s1,t0,0),pt(s0,t0,0),pt(s1,t0,1),pt(s0,t0,1));add4(pt(s0,t1,0),pt(s1,t1,0),pt(s0,t1,1),pt(s1,t1,1));
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const n2=g.toNonIndexed();n2.computeVertexNormals();pon(k,n2)};
  for(const tc of[0,Math.PI]){const t0=tc-.3,t1=tc+.3;
   SEC('gran',.6,.68,t0,t1,.0068);SEC('gran',.68,.76,t0,t1,.0136);SEC('gran',.76,.84,t0,t1,.0204);SEC('granO',.84,.865,t0,t1,.026);
   // asientos de madera en el borde de cada peldaño
   for(const[s,h]of[[.635,.0068],[.715,.0136],[.795,.0204]]){const n=10;for(let i=0;i<n;i++){const t=t0+(t1-t0)*(i+.5)/n,[x,z]=P(s,t),[tx,tz]=tan(t),l=A*s*(t1-t0)/n*.86;caja('madera',x,Y(x,z)+h+.0006,z,l,.0012,.0085,ang(tx,tz))}}}}
 // ---- 5) busto de Francisco Fernández del Riego sobre pedestal, mirando al centro
 {const[x,z]=P(.5,Math.PI),y=Y(x,z);caja('granO',x,y+.0004,z,.024,.0018,.024);caja('gran',x,y+.0115,z,.012,.021,.012);caja('granO',x,y+.0226,z,.0145,.0012,.0145);
  const bz=new THREE.Group();bz.position.set(x,y+.0232,z);bz.rotation.y=0;
  const sp=(rx,ry,rz,px,py,pz)=>{const g=new THREE.SphereGeometry(1,16,12);g.scale(rx,ry,rz);g.translate(px,py,pz);return g};
  const pzs=[sp(.0058,.0034,.0078,0,.0026,0),sp(.0022,.003,.0022,.0002,.0066,0),sp(.0031,.0039,.0029,.0006,.0103,0),sp(.0008,.0011,.0009,.0034,.0098,0)];
  {const g=new THREE.TorusGeometry(.0011,.00022,4,10);g.rotateY(Math.PI/2);for(const zz of[-.0012,.0012]){const q=g.clone();q.translate(.0035,.0108,zz);pzs.push(q)}}
  const m2=mergeGeometries(pzs.map(NI));const mb=new THREE.Mesh(m2,MT.bronce);bz.add(mb);mb.castShadow=!window.LITE;bz.userData.eli=1;G.add(bz);ELI.busto=[+x.toFixed(3),+z.toFixed(3)]}
 // ---- 6) farolas, fuentes para perros, aparcabicis y árboles
 {for(const t of[Math.PI/2-.55,Math.PI/2+.55,Math.PI*1.5-.55,Math.PI*1.5+.55,.95,-.95,Math.PI-.95,Math.PI+.95]){const[x,z]=P(.58,t),y=Y(x,z);
   cil('oscuro',x,y,z,.0016,.0011,.068,8);cil('oscuro',x,y,z,.0028,.0028,.003,8);caja('oscuro',x,y+.0685,z,.0032,.0015,.0032);
   const g=new THREE.CylinderGeometry(.0026,.0018,.006,10);g.translate(x,y+.0655,z);pon('luz',g)}
  for(const[s,t]of[[.6,Math.PI/2],[.6,Math.PI*1.5]]){const[x,z]=P(s,t),y=Y(x,z);cil('oscuro',x,y,z,.0022,.0018,.0145,10);cil('oscuro',x,y+.0145,z,.0028,.0028,.0012,10);
   const[nx,nz]=nrm(t);const b=new THREE.CylinderGeometry(.0042,.0034,.0022,14);b.translate(x-nx*.006,y+.0011,z-nz*.006);pon('oscuro',b);
   const w=new THREE.CircleGeometry(.0036,14);w.rotateX(-Math.PI/2);w.translate(x-nx*.006,y+.0023,z-nz*.006);pon('vidrio',w)}
  // aparcabicis en "U" invertida junto a la pérgola norte
  for(let i=0;i<6;i++){const t=Math.PI*1.5-.16+i*.064,[x,z]=P(.72,t),[nx,nz]=nrm(t),y=Y(x,z);
   const c=new THREE.TorusGeometry(.0058,.0005,4,12,Math.PI);c.rotateY(ang(nx,nz));c.translate(x,y+.0058,z);pon('acero',c);
   for(const f of[-1,1]){const g=new THREE.CylinderGeometry(.0005,.0005,.0058,4);g.translate(x+nx*.0058*f,y+.0029,z+nz*.0058*f);pon('acero',g)}}
  // cuatro árboles en alcorque entre las gradas y las pérgolas
  for(const t of[.62,-.62,Math.PI-.62,Math.PI+.62]){const[x,z]=P(.84,t),y=Y(x,z),rn=eliRnd(Math.round(t*1000)+5000);
   const al=new THREE.RingGeometry(.006,.0085,12);al.rotateX(-Math.PI/2);al.translate(x,y+.0036,z);pon('oscuro',al);
   cil('madera',x,y,z,.0016,.0011,.045,7);for(let k=0;k<5;k++){const g=new THREE.IcosahedronGeometry(.011+rn()*.005,1);g.translate(x+(rn()-.5)*.014,y+.05+rn()*.016,z+(rn()-.5)*.014);pon(k%2?'verde':'verde2',g)}}}
 // ---- juntar por material
 for(const k of Object.keys(L)){const g=mergeGeometries(L[k]);if(!g)continue;g.computeBoundingSphere();const o=add(new THREE.Mesh(g,MT[k]),k!=='vidrio'&&k!=='led'&&k!=='tierra');if(k==='vidrio')o.renderOrder=2}
 scene.add(G);G.updateMatrixWorld(true);
 {const g=ELI.piso.geometry;try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}ELI.piso.updateMatrixWorld(true);if(typeof GROUND!=='undefined'&&!GROUND.includes(ELI.piso))GROUND.push(ELI.piso)}
 // farolas y luces de las pérgolas más fuertes de noche
 {const piso=ELI.piso;piso.onBeforeRender=()=>{let n=0;try{n=CIELO.nf||0}catch(e){}const f=THREE.MathUtils.smoothstep(n,.15,.6);MT.luz.emissiveIntensity=.3+3*f;MT.led.emissiveIntensity=.15+2.4*f}}
 try{eliOcultaZonas()}catch(e){console.warn('eliptica oculta',e)}
 ELI.listo=1}
// ---------- fin de eliptica.js
