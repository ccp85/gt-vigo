// ---------- Praza Elíptica / Praza Fernández del Riego (eliptica.js)
// La plaza tal como quedó con la reforma de 2023, mirada en Street View (agosto de 2025): pavimento de losas gris claro
// con bandas gris oscuro; en el centro la entrada de arriba al centro comercial (pabellón con zócalo de mosaico blanco,
// cúpula de vidrio y marquesina blanca); dos pérgolas blancas curvas de pilares en V con lamas y placas solares encima,
// parterres de césped, olivos y bancos blancos; el monumento de tubos de acero; gradas, busto, farolas, fuentes y
// aparcabicis. En la punta noreste, el mirador con barandilla y la escalinata que baja a Simón Bolívar, con la entrada
// de abajo al centro comercial. Quita las piezas genéricas que había en la elipse.
const ELI={C:[92.055,27.15],A:.665,B:.39,hecha:0,G:null,listo:0,oc:0,err:null};
function eliChk(){if(typeof sueloRap!=='function')return;
 if(ELI.hecha){if(ELI.listo&&(ELI.t=(ELI.t||0)+1)%40===0)eliOcultaZonas();return}
 const[cx,cz]=ELI.C;if(sueloRap(cx,cz)!=null&&sueloRap(cx+.5,cz)!=null&&sueloRap(cx-.5,cz)!=null&&sueloRap(cx,cz+.3)!=null){ELI.hecha=1;
  setTimeout(async ()=>{try{await tzMonta(()=>eliCrea())}catch(e){console.warn('eliptica',e);ELI.err=String(e);ELI.hecha=0}},700)}}
// lo genérico de la zona "centro" que asoma dentro de la elipse (pérgolas, pilares, jardineras y marcas horneadas): se vacían
// sus triángulos (vista y choques); dentro todo, en el borde solo lo que asoma por encima del suelo
// El suelo horneado (GROUND) de dentro tenía escalones: se recorta con la elipse (los triángulos que cruzan el borde se
// subdividen y se quedan solo los trocitos de fuera, en una malla aparte que entra en GROUND); lo sustituye el pavimento propio
function eliDentro(x,z){const[cx,cz]=ELI.C;return((x-cx)/ELI.A)**2+((z-cz)/ELI.B)**2}
function eliRecorta(o,fD,CC,BX){fD=fD||eliDentro;CC=CC||[ELI.C];BX=BX||[ELI.C[0]-ELI.A,ELI.C[0]+ELI.A,ELI.C[1]-ELI.B,ELI.C[1]+ELI.B];const g=o.geometry,ix=g.index,pos=g.attributes.position,mw=o.matrixWorld,v=new THREE.Vector3();
 const at=Object.keys(g.attributes).filter(k=>typeof g.attributes[k].getComponent==='function'||typeof g.attributes[k].getX==='function');const out={};for(const k of at)out[k]=[];
 const vert=i=>{const r={};for(const k of at){const A=g.attributes[k],n=A.itemSize,a=[];for(let c=0;c<n;c++)a.push(A.getComponent?A.getComponent(i,c):[A.getX(i),A.getY(i),A.getZ(i),A.getW(i)][c]);r[k]=a}v.fromBufferAttribute(pos,i).applyMatrix4(mw);r.w=[v.x,v.z];return r};
 const mid=(p,q)=>{const r={};for(const k of at)r[k]=p[k].map((e,c)=>(e+q[k][c])/2);r.w=[(p.w[0]+q.w[0])/2,(p.w[1]+q.w[1])/2];return r};
 const dIn=p=>fD(p.w[0],p.w[1]);
 const cruza=(a,b,c)=>{if(dIn(a)<1||dIn(b)<1||dIn(c)<1)return true;for(const[p,q]of[[a,b],[b,c],[c,a]])for(let k=1;k<8;k++){const f=k/8;if(fD(p.w[0]+(q.w[0]-p.w[0])*f,p.w[1]+(q.w[1]-p.w[1])*f)<1)return true}
  const s=(p,q,r)=>(q.w[0]-p.w[0])*(r[1]-p.w[1])-(q.w[1]-p.w[1])*(r[0]-p.w[0]);for(const C of CC){const d1=s(a,b,C),d2=s(b,c,C),d3=s(c,a,C);if((d1>=0&&d2>=0&&d3>=0)||(d1<=0&&d2<=0&&d3<=0))return true}return false};
 const emite=(a,b,c)=>{for(const p of[a,b,c])for(const k of at)out[k].push(...p[k])};
 const sub=(a,b,c,d)=>{if(dIn(a)<1&&dIn(b)<1&&dIn(c)<1)return;if(!cruza(a,b,c)){emite(a,b,c);return}
  if(d<=0){if(fD((a.w[0]+b.w[0]+c.w[0])/3,(a.w[1]+b.w[1]+c.w[1])/3)>=1)emite(a,b,c);return}
  const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);sub(a,ab,ca,d-1);sub(ab,b,bc,d-1);sub(ca,bc,c,d-1);sub(ab,bc,ca,d-1)};
 if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(mw);if(bb.max.x<BX[0]||bb.min.x>BX[1]||bb.max.z<BX[2]||bb.min.z>BX[3])return 0;
 let k=0;for(let t=0;t<ix.count;t+=3){const i0=ix.getX(t),i1=ix.getX(t+1),i2=ix.getX(t+2);if(i0===i1&&i1===i2)continue;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const ii of[i0,i1,i2]){v.fromBufferAttribute(pos,ii).applyMatrix4(mw);if(v.x<x0)x0=v.x;if(v.x>x1)x1=v.x;if(v.z<z0)z0=v.z;if(v.z>z1)z1=v.z}
  if(x1<BX[0]||x0>BX[1]||z1<BX[2]||z0>BX[3])continue;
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
 const H=ELI.HUNDE;if(H){rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.eli||(typeof GROUND!=='undefined'&&GROUND.includes(o)))return;let p=o;while(p){if(p===ELI.G)return;p=p.parent}
  const g=o.geometry,ix=g.index,pos=g.attributes&&g.attributes.position;if(!ix||!pos)return;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);
  const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<H.BB[0]||bb.min.x>H.BB[1]||bb.max.z<H.BB[2]||bb.min.z>H.BB[3])return;const mw=o.matrixWorld;let ch=0;
  for(let t=0;t<ix.count;t+=3){a.fromBufferAttribute(pos,ix.getX(t)).applyMatrix4(mw);b.fromBufferAttribute(pos,ix.getX(t+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,ix.getX(t+2)).applyMatrix4(mw);
   if(H.f((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3)<.97){const i0=ix.getX(t);if(ix.getX(t+1)!==i0||ix.getX(t+2)!==i0){ix.setX(t+1,i0);ix.setX(t+2,i0);ch++}}}
  if(ch){ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}})}
 // el suelo se recorta al final, para que lo de arriba se mida aún contra el suelo horneado
 const fC=H?(x,z)=>Math.min(eliDentro(x,z),H.f(x,z)):null,BXe=[ELI.C[0]-ELI.A,ELI.C[0]+ELI.A,ELI.C[1]-ELI.B,ELI.C[1]+ELI.B],BXu=H?[Math.min(BXe[0],H.BB[0]),Math.max(BXe[1],H.BB[1]),Math.min(BXe[2],H.BB[2]),Math.max(BXe[3],H.BB[3])]:BXe;
 for(const o of sue){o.updateMatrixWorld(true);try{k+=H?eliRecorta(o,fC,[ELI.C,H.C],BXu):eliRecorta(o)}catch(e){console.warn('eliptica recorte',e)}}
 return k}
// el edificio genérico que tapaba el paso entre la plaza y Simón Bolívar (huella dentro de esta caja) se quita entero:
// se buscan las piezas conectadas de las mallas de edificios y se vacían las que caben en la caja
const ELI_EDQ=[92.355,92.715,26.455,26.825];
function eliQuitaEdif(rt){const[x0,x1,z0,z1]=ELI_EDQ,v=new THREE.Vector3();let k=0;
 rt.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.parent||!/^edificios/.test(m.parent.name))return;const g=m.geometry,p=g.attributes.position,ix=g.index;if(!p||!ix)return;
  if(!g.boundingBox)g.computeBoundingBox();m.updateMatrixWorld(true);const bb=g.boundingBox.clone().applyMatrix4(m.matrixWorld);if(bb.max.x<x0||bb.min.x>x1||bb.max.z<z0||bb.min.z>z1)return;
  const mw=m.matrixWorld,par=new Map(),f=a=>{let r=a;while(par.get(r)!==r)r=par.get(r);while(par.get(a)!==r){const n=par.get(a);par.set(a,r);a=n}return r},key=i=>{v.fromBufferAttribute(p,i).applyMatrix4(mw);return Math.round(v.x*2e3)+','+Math.round(v.z*2e3)+','+Math.round(v.y*2e3)};
  const tk=[];for(let t=0;t<ix.count;t+=3){let cerca=false;const ks=[];for(let j=0;j<3;j++){const i=ix.getX(t+j);v.fromBufferAttribute(p,i).applyMatrix4(mw);if(v.x>x0-.05&&v.x<x1+.05&&v.z>z0-.05&&v.z<z1+.05)cerca=true;ks.push(Math.round(v.x*2e3)+','+Math.round(v.z*2e3)+','+Math.round(v.y*2e3))}
   if(!cerca)continue;tk.push([t,ks]);for(const q of ks)if(!par.has(q))par.set(q,q);par.set(f(ks[1]),f(ks[0]));par.set(f(ks[2]),f(ks[0]))}
  const C=new Map();for(const[t,ks]of tk){const r=f(ks[0]);if(!C.has(r))C.set(r,[]);C.get(r).push(t)}let ch=0;
  for(const ts of C.values()){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const t of ts)for(let j=0;j<3;j++){v.fromBufferAttribute(p,ix.getX(t+j)).applyMatrix4(mw);a0=Math.min(a0,v.x);a1=Math.max(a1,v.x);b0=Math.min(b0,v.z);b1=Math.max(b1,v.z)}
   if(a0<x0||a1>x1||b0<z0||b1>z1)continue;for(const t of ts){const i0=ix.getX(t);ix.setX(t+1,i0);ix.setX(t+2,i0);ch++}}
  if(ch){ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}});
 if(k){try{EDR.clear()}catch(e){}}return k}
// las celdas del paso de la escalinata pasan a zona peatonal (como el bulevar de las rampas de Gran Vía)
function eliCeldas(){if(ELI.celdas||typeof MAPA==='undefined'||!MAPA||typeof MI==='undefined'||!ELI.ESC)return;ELI.celdas=1;const D=ELI.ESC.d,F=ELI.ESC.F,n=[D[1],-D[0]];let c=0;
 const W=ELI.ESC.W;for(let u=-W/2;u<=W/2;u+=.5/MAPA.res)for(let k=ELI.ESC.kS-.01;k<=.25;k+=.5/MAPA.res){const x=F[0]+n[0]*u+D[0]*k,y=F[1]+n[1]*u+D[1]*k,i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((y-MAPA.oy)*MAPA.res);
  if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);if(t===3||t===6){MI[o]=200;c++}}ELI.nCeldas=c;try{EDR.clear()}catch(e){}}
function eliOcultaZonas(){if(typeof ZROOTS==='undefined')return;for(const z of ZROOTS){const rt=z.root;if(!rt||rt.name!=='centro')continue;
  if(!rt.userData.eliOc){rt.userData.eliOc=1;ELI.oc+=eliOcultaRaiz(rt);setTimeout(()=>{try{ELI.oc+=eliOcultaRaiz(rt)}catch(e){}},4000)}}
 for(const z of ZROOTS){const rt=z.root;if(!rt||rt.userData.eliEd)continue;rt.userData.eliEd=1;try{ELI.ed=(ELI.ed||0)+eliQuitaEdif(rt);setTimeout(()=>{try{ELI.ed+=eliQuitaEdif(rt)}catch(e){}},4000)}catch(e){console.warn('eliptica edificio',e)}}
 try{eliCeldas()}catch(e){}}
function eliRnd(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}
function eliTexRuido(base,seed,n,sz){const c=document.createElement('canvas');c.width=c.height=sz||128;const x=c.getContext('2d'),rn=eliRnd(seed),S=c.width;
 x.fillStyle=base;x.fillRect(0,0,S,S);for(let i=0;i<(n||900);i++){const v=rn();x.fillStyle=v<.5?`rgba(0,0,0,${.05+rn()*.14})`:`rgba(255,255,255,${.04+rn()*.12})`;const s=1+rn()*2.5;x.fillRect(rn()*S,rn()*S,s,s)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
// pavimento: losas grandes de granito gris claro con bandas anchas gris oscuro que salen del pabellón, filetes blancos y un anillo oscuro
function eliTexSuelo(){const W=1024,H=640,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data,A=ELI.A*1.04,B=ELI.B*1.04;
 const hs=(a,b)=>{let h=(a*73856093)^(b*19349663);h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296};const rn=eliRnd(7);
 const RAY=[.32,1.18,1.95,2.62,3.46,4.3,4.98,5.72].map(a=>[Math.cos(a),Math.sin(a)]),hw=.021,lb=.0028,L=.0234;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=(i+.5)/W*2-1,v=(j+.5)/H*2-1,s=Math.hypot(u,v),X=u*A,Z=v*B;let r,g,b;
  if(s>.952){[r,g,b]=s>.968?[150,150,147]:[92,94,97]}
  else{const gx=X/L+50,gz=Z/(L*1.5)+50,ix=Math.floor(gx),iz=Math.floor(gz),h=hs(ix,iz),t0=192+h*12;[r,g,b]=[t0,t0,t0-4];
   if(gx-ix<.035||gz-iz<.025){r*=.86;g*=.86;b*=.86}
   const se=s/1.04;let banda=0,filete=0;
   if(se>.385&&se<.43)banda=1;else if(Math.abs(se-.385)<.006||Math.abs(se-.43)<.006)filete=1;
   if(se>.43)for(const[cs,sn]of RAY){const p=X*cs+Z*sn;if(p<=0)continue;const dd=Math.abs(-X*sn+Z*cs);if(dd<hw)banda=1;else if(dd<hw+lb)filete=1}
   if(banda){const t1=86+h*10;[r,g,b]=[t1,t1+3,t1+7];if(gx-ix<.035||gz-iz<.025){r*=.85;g*=.85;b*=.85}}else if(filete)[r,g,b]=[232,232,228]}
  const n=(rn()-.5)*12;const o=(j*W+i)*4;d[o]=r+n;d[o+1]=g+n;d[o+2]=b+n;d[o+3]=255}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// mosaico blanco con triángulos grises del zócalo del pabellón
function eliTexMosaico(){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d'),rn=eliRnd(23);x.fillStyle='#f1f1ee';x.fillRect(0,0,256,64);
 for(let i=0;i<300;i++){const px=rn()*256,py=Math.pow(rn(),.6)*64,s=2+rn()*3.5,v=Math.floor(150+rn()*80);x.fillStyle=`rgb(${v},${v},${v+4})`;x.beginPath();x.moveTo(px,py);x.lineTo(px+s,py+s*.3);x.lineTo(px+s*.3,py+s);x.closePath();x.fill()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
// rótulos: texto blanco sobre fondo de color
function eliTexRotulo(fondo,l1,l2,W,H){const c=document.createElement('canvas');c.width=W||1024;c.height=H||128;const x=c.getContext('2d');x.fillStyle=fondo;x.fillRect(0,0,c.width,c.height);
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`600 ${Math.round(c.height*(l2?.34:.56))}px Georgia,serif`;
 if(l2){x.fillText(l1,c.width/2,c.height*.3);x.font=`600 ${Math.round(c.height*.4)}px Georgia,serif`;x.fillText(l2,c.width/2,c.height*.72)}else x.fillText(l1,c.width/2,c.height*.53);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
// placa solar: celdas azul oscuro con marco de aluminio
function eliTexSolar(){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#c9ced3';x.fillRect(0,0,64,128);
 x.fillStyle='#1d2a4a';x.fillRect(3,3,58,122);x.strokeStyle='rgba(170,185,210,.55)';x.lineWidth=1;
 for(let i=1;i<6;i++){x.beginPath();x.moveTo(3+i*58/6,3);x.lineTo(3+i*58/6,125);x.stroke()}for(let j=1;j<10;j++){x.beginPath();x.moveTo(3,3+j*122/10);x.lineTo(61,3+j*122/10);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
async function eliCrea(){const[cx,cz]=ELI.C,A=ELI.A,B=ELI.B,m=1/64,G=new THREE.Group();await tzCede();G.name='prazaEliptica';await tzCede();ELI.G=G;
 let y00=sueloRap(cx,cz);if(y00==null)y00=groundY(cx,cz);
 // suelo propio y suave: el horneado tiene escalones dentro de la elipse. Se toma la altura del borde (acera y calzada de
 // alrededor), se ajusta un plano y se reparte la diferencia del borde con s² para que case por fuera sin escalones
 const NB=96,bh=[];await tzCede();for(let i=0;i<NB;i++){await tzCede();const t=i/NB*Math.PI*2,x=cx+A*1.04*Math.cos(t),z=cz+B*1.04*Math.sin(t);const v=sueloRap(x,z);bh.push(v==null?y00:v)}
 await tzCede();const bs=bh.map((_,i)=>{let a=0;for(let k=-3;k<=3;k++)a+=bh[(i+k+NB)%NB];return a/7});
 let pl=[y00,0,0];await tzCede();{let n=0,sx=0,sz=0,sy=0,sxx=0,szz=0,sxz=0,sxy=0,szy=0;await tzCede();for(let i=0;i<NB;i++){await tzCede();const t=i/NB*Math.PI*2,x=A*Math.cos(t),z=B*Math.sin(t),y=bs[i];n++;sx+=x;sz+=z;sy+=y;sxx+=x*x;szz+=z*z;sxz+=x*z;sxy+=x*y;szy+=z*y}
  await tzCede();const M=[[n,sx,sz],[sx,sxx,sxz],[sz,sxz,szz]],v=[sy,sxy,szy],det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  const D0=det(M);if(Math.abs(D0)>1e-12)pl=[0,1,2].map(c=>det(M.map((r,i)=>r.map((e,j)=>j===c?v[i]:e)))/D0)}
 await tzCede();const plano=(x,z)=>pl[0]+pl[1]*(x-cx)+pl[2]*(z-cz);
 const Y=(x,z)=>{const u=(x-cx)/A,w=(z-cz)/B,s2=Math.min(1.1,u*u+w*w),t=(Math.atan2(w,u)+Math.PI*2)%(Math.PI*2),f=t/(Math.PI*2)*NB,i0=Math.floor(f)%NB,i1=(i0+1)%NB,fr=f-Math.floor(f);
  const bt=bs[i0]*(1-fr)+bs[i1]*fr,pb=plano(cx+A*1.04*u/Math.sqrt(Math.max(s2,1e-9)),cz+B*1.04*w/Math.sqrt(Math.max(s2,1e-9)));return plano(x,z)+Math.min(1,s2/1.08)*(bt-pb)-.0012};
 await tzCede();ELI.Y=Y;
 // eje de la escalinata de Simón Bolívar: sube desde el final peatonal de la calle hacia la punta noreste de la plaza.
 // El final de la calle se hunde en una placita para que quepan las dos alturas de la entrada de abajo (tiendas a pie de
 // placita, galería con barandilla a media altura y el rótulo arriba, bajo el mirador)
 await tzCede();{const d=[-.34,.94],l=Math.hypot(...d),D=[d[0]/l,d[1]/l],F=[92.483,26.64],n=[D[1],-D[0]],W=.15,T=.0047,Lf=.15,kG=.03;
  const at=(u,k)=>[F[0]+n[0]*u+D[0]*k,F[1]+n[1]*u+D[1]*k],g0=(x,z)=>{const v=sueloRap(x,z);return v==null?y00:v};
  const NU=14,FR=[],BK=[];await tzCede();for(let i=0;i<=NU;i++){await tzCede();const u=-W/2+W*i/NU;let k=0;await tzCede();while(k<.5&&eliDentro(...at(u,k))>.985)k+=.002;await tzCede();FR.push(at(u,0));BK.push(at(u,k))}
  await tzCede();let Yt=0;await tzCede();for(const p of BK){await tzCede();Yt+=Y(p[0],p[1])+.0012;}await tzCede();Yt/=BK.length;
  const Yf=Yt-.085,Yg=Yf+.05,N1=Math.round((Yg-Yf)/.0026),N3=Math.round((Yt-Yg)/.0026);
  let N2=14,kS=-Lf-N2*T;await tzCede();for(let it=0;it<5;it++){await tzCede();const gS=g0(...at(0,kS-.004));N2=Math.max(6,Math.min(26,Math.round((gS-Yf)/.0026)));kS=-Lf-N2*T}
  await tzCede();const h2=(g0(...at(0,kS-.004))-Yf)/N2,kU=kG+N3*T,k1=.23;
  const fH=(x,z)=>{const dx=x-F[0],dz=z-F[1],u=dx*n[0]+dz*n[1],k=dx*D[0]+dz*D[1];return Math.max(Math.abs(u)/(W/2),Math.abs(k-(kS+k1)/2)/((k1-kS)/2))};
  const C=at(0,(kS+k1)/2),xs=[],zs=[];await tzCede();for(const[u,k]of[[-W/2,kS],[W/2,kS],[-W/2,k1],[W/2,k1]]){await tzCede();const q=at(u,k);xs.push(q[0]);zs.push(q[1])}
  await tzCede();ELI.HUNDE={f:fH,C,BB:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]};
  await tzCede();ELI.ESC={d:D,n,F,W,T,Lf,kG,Yt,Yf,Yg,N1,N2,N3,h2,kS,kU,NU,FR,BK};
  const bx=F[0]+D[0]*.21,bz=F[1]+D[1]*.21;await tzCede();ELI.tMir=(Math.atan2((bz-cz)/B,(bx-cx)/A)+Math.PI*2)%(Math.PI*2)}
 await tzCede();const P=(s,t)=>[cx+A*s*Math.cos(t),cz+B*s*Math.sin(t)];
 const nrm=t=>{const nx=Math.cos(t)/A,nz=Math.sin(t)/B,l=Math.hypot(nx,nz);return[nx/l,nz/l]};
 const tan=t=>{const tx=-A*Math.sin(t),tz=B*Math.cos(t),l=Math.hypot(tx,tz);return[tx/l,tz/l]};
 const add=(o,sombra)=>{o.castShadow=!!sombra&&!window.LITE;o.receiveShadow=true;o.userData.eli=1;o.userData.pze=1;G.add(o);return o};
 const NI=g=>{const n=g.index?g.toNonIndexed():g;for(const k of Object.keys(n.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')n.deleteAttribute(k);if(!n.attributes.uv)n.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n.attributes.position.count*2),2));return n};
 const L={};const pon=(k,g)=>{(L[k]=L[k]||[]).push(NI(g))};
 // caja orientada: centro (x,y,z), medidas (largo a lo largo de dir, alto, ancho), giro en y
 await tzCede();const caja=(k,x,y,z,l,h,w,ry,rx)=>{const g=new THREE.BoxGeometry(l,h,w);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);pon(k,g)};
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
  led:new THREE.MeshStandardMaterial({color:0xf4f6f8,emissive:0xfff0d0,emissiveIntensity:.15}),
  blanco:new THREE.MeshStandardMaterial({color:0xf2f2ef,roughness:.55,metalness:.15}),
  mosaico:new THREE.MeshStandardMaterial({map:eliTexMosaico(),roughness:.6,side:THREE.DoubleSide}),
  puerta:new THREE.MeshStandardMaterial({color:0x2a3540,roughness:.1,metalness:.6}),
  placa:new THREE.MeshStandardMaterial({color:0xb08d4a,roughness:.35,metalness:.8}),
  cesped:new THREE.MeshStandardMaterial({map:(()=>{const t=eliTexRuido('#5d9440',17,2200);t.repeat.set(1,1);return t})(),roughness:.95,side:THREE.DoubleSide}),
  bordillo:new THREE.MeshStandardMaterial({color:0x55585c,roughness:.8,side:THREE.DoubleSide}),
  tronco:new THREE.MeshStandardMaterial({color:0x6f6152,roughness:.9}),
  olivo:new THREE.MeshStandardMaterial({map:eliTexRuido('#7d8f62',19,1400),roughness:.9}),
  hormigon:new THREE.MeshStandardMaterial({color:0xecebe7,roughness:.7}),
  inox:new THREE.MeshStandardMaterial({color:0xd7dbdf,roughness:.18,metalness:.9}),
  escal:new THREE.MeshStandardMaterial({map:(()=>{const t=eliTexRuido('#b3b1ab',29,900);t.repeat.set(3,3);return t})(),roughness:.85}),
  terraza:new THREE.MeshStandardMaterial({map:eliTexRuido('#55585d',31,1500),roughness:.9,side:THREE.DoubleSide}),
  muro:new THREE.MeshStandardMaterial({map:eliTexRuido('#b7b5af',37,900),roughness:.85,side:THREE.DoubleSide}),
  gris:new THREE.MeshStandardMaterial({color:0x8a8e93,roughness:.5,metalness:.5}),
  grava:new THREE.MeshStandardMaterial({map:eliTexRuido('#a9a49a',41,2500),roughness:1}),
  gram:new THREE.MeshStandardMaterial({color:0x8d9a52,roughness:.95}),
  escaparate:new THREE.MeshStandardMaterial({color:0x6f8796,roughness:.08,metalness:.55,emissive:0x1a2228,emissiveIntensity:.4}),
  rotuloCC:new THREE.MeshStandardMaterial({map:eliTexRotulo('#8d8f92','PLAZA ELÍPTICA','CENTRO COMERCIAL',1024,160),roughness:.6}),
  rotuloA:new THREE.MeshStandardMaterial({map:eliTexRotulo('#e06a2a','GIMNASIO',null,512,96),roughness:.6}),
  rotuloB:new THREE.MeshStandardMaterial({map:eliTexRotulo('#c9302c','SUPERMERCADO',null,512,96),roughness:.6}),
  losa:new THREE.MeshStandardMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),rn=eliRnd(51);x.fillStyle='#b9b8b2';x.fillRect(0,0,128,128);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=176+rn()*18|0;x.fillStyle=`rgb(${v},${v},${v-4})`;x.fillRect(i*32+1,j*32+1,30,30)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t})(),roughness:.85,side:THREE.DoubleSide}),
  chapa:new THREE.MeshStandardMaterial({color:0x4c5156,roughness:.55,metalness:.6}),
  fascia:new THREE.MeshStandardMaterial({color:0x9a9c9e,roughness:.7}),
  letrasA:new THREE.MeshStandardMaterial({map:eliTexRotulo('#9a9c9e','PLAZA ELÍPTICA',null,1024,128),roughness:.5,metalness:.3}),
  letrasB:new THREE.MeshStandardMaterial({map:eliTexRotulo('#9a9c9e','CENTRO COMERCIAL',null,1024,128),roughness:.5,metalness:.3}),
  negro:new THREE.MeshStandardMaterial({color:0x2a2c2e,roughness:.5,metalness:.5}),
  entrada:new THREE.MeshStandardMaterial({map:eliTexRotulo('#2c3a4a','ENTRADA',null,512,80),roughness:.5,emissive:0x223344,emissiveIntensity:.3}),
  banderola:new THREE.MeshStandardMaterial({map:eliTexRotulo('#f1efe8','PLAZA','ELÍPTICA',256,384),roughness:.8,side:THREE.DoubleSide})};
 await tzCede();ELI.MT=MT;
 // ---- 1) pavimento policromado (sigue la pendiente del terreno)
 await tzCede();{const NS=20,NT=160,S0=.355,pos=[],uv=[],idx=[];
  // empieza en el borde del pabellón (s=.355): dentro queda el hueco del atrio del centro comercial
  await tzCede();for(let i=0;i<=NS;i++){await tzCede();const sr=S0+(1.04-S0)*i/NS;await tzCede();for(let j=0;j<NT;j++){await tzCede();const t=j/NT*Math.PI*2,[x,z]=P(sr,t);pos.push(x,Y(x,z)+.0012,z);uv.push(.5+Math.cos(t)*sr/1.04/2,.5+Math.sin(t)*sr/1.04/2)}}
  await tzCede();for(let i=1;i<=NS;i++){await tzCede();const a=(i-1)*NT,b=i*NT;await tzCede();for(let j=0;j<NT;j++){await tzCede();const j2=(j+1)%NT;idx.push(a+j,a+j2,b+j,a+j2,b+j2,b+j)}}
  await tzCede();const g=new THREE.BufferGeometry();await tzCede();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));await tzCede();g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));await tzCede();g.setIndex(idx);await tzCede();g.computeVertexNormals();
  // la textura va en coordenadas (u,v) normalizadas: uv=(.5+u/2,.5+v/2); flipY para que v crezca hacia el sur
  const tx=eliTexSuelo();await tzCede();tx.flipY=false;
  const piso=add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:.82,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})));await tzCede();piso.name='eliptica_suelo';await tzCede();piso.castShadow=!window.LITE;await tzCede();ELI.piso=piso}
 // barra recta entre dos puntos (pilares inclinados, tirantes, barandillas)
 await tzCede();const barra=(k,x0,y0,z0,x1,y1,z1,r,seg)=>{const v=new THREE.Vector3(x1-x0,y1-y0,z1-z0),l=v.length(),g=new THREE.CylinderGeometry(r,r,l,seg||6);g.translate(0,l/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));g.translate(x0,y0,z0);pon(k,g)};
 // tira de cuadriláteros a partir de dos polilíneas (abajo/arriba o dentro/fuera), con uv a lo largo
 const tira=(k,A0,A1,ur,vr)=>{const pos=[],uv=[];let acc=0;for(let i=0;i<A0.length-1;i++){const a=A0[i],b=A0[i+1],c=A1[i],d=A1[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]);
   const u0=acc*(ur||1),u1=(acc+l)*(ur||1);acc+=l;pos.push(...a,...b,...c,...b,...d,...c);uv.push(u0,0,u1,0,u0,vr||1,u1,0,u1,vr||1,u0,vr||1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();pon(k,g)};
 // ---- 2) entrada de arriba al centro comercial: pabellón elíptico con zócalo de mosaico blanco, cúpula de vidrio
 //         con arcos de acero blanco y, en la punta este, la puerta bajo una marquesina blanca volada
 await tzCede();{const sL=.355,a=A*sL,b=B*sL,y=Y(cx,cz)+.0012,hB=.018,hC=.034,N=96,eW=.005,pA=.17;
  // zócalo (se abre en la punta este para la puerta)
  const O=[],I=[],OT=[],IT=[];await tzCede();for(let i=0;i<=N;i++){await tzCede();const ph=pA+(Math.PI*2-2*pA)*i/N,c=Math.cos(ph),s=Math.sin(ph);
   O.push([cx+a*c,y-.003,cz+b*s]);OT.push([cx+a*c,y+hB,cz+b*s]);I.push([cx+(a-eW)*c,y-.003,cz+(b-eW)*s]);IT.push([cx+(a-eW)*c,y+hB,cz+(b-eW)*s])}
  await tzCede();tira('mosaico',OT,O,28,1);await tzCede();tira('mosaico',I,IT,28,1);await tzCede();tira('blanco',IT,OT,1,1);
  await tzCede();for(const i of[0,N]){await tzCede();const o=O[i],ot=OT[i],ii=I[i],it=IT[i];tira('blanco',[o,ii],[ot,it])}
  // cúpula y arcos transversales
  await tzCede();{const g=new THREE.SphereGeometry(1,64,12,0,Math.PI*2,0,Math.PI/2);await tzCede();g.scale(a-eW*.5,hC,b-eW*.5);await tzCede();g.translate(cx,y+hB,cz);await tzCede();add(new THREE.Mesh(g,MT.vidrio)).renderOrder=2}
  await tzCede();for(let i=-6;i<=6;i++){await tzCede();const fx=i/7,k=Math.sqrt(1-fx*fx),v=[];await tzCede();for(let j=0;j<=14;j++){await tzCede();const fz=-1+2*j/14,hh=Math.max(0,1-fx*fx-(fz*k)**2);v.push(new THREE.Vector3(cx+a*fx,y+hB+hC*Math.sqrt(hh)+.0004,cz+b*k*fz*.995))}
   await tzCede();pon('acero',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v),18,.00055,4,false))}
  await tzCede();{const v=[];await tzCede();for(let j=0;j<=24;j++){await tzCede();const fx=-1+2*j/24;v.push(new THREE.Vector3(cx+a*fx*.995,y+hB+hC*Math.sqrt(Math.max(0,1-fx*fx))+.0004,cz))}await tzCede();pon('acero',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v),30,.0007,4,false))}
  // puerta de vidrio oscuro con marco blanco, marquesina volada en forma de ala y bloque de granito con la placa
  await tzCede();{const xd=cx+a*Math.cos(pA),zw=b*Math.sin(pA);await tzCede();ELI.PAB={y,a,b,xd,zw,hB,hC};await tzCede();caja('blanco',xd,y+.031,cz,.003,.004,zw*2+.004);
   await tzCede();for(const f of[-1,1]){await tzCede();caja('blanco',xd+.0006,y+.0145,cz+f*zw*.98,.0042,.033,.0016);}
   await tzCede();const sh=new THREE.Shape();await tzCede();sh.absellipse(0,0,.034,.031,0,Math.PI*2);const g=new THREE.ExtrudeGeometry(sh,{depth:.0018,bevelEnabled:false,curveSegments:28});await tzCede();g.rotateX(-Math.PI/2);await tzCede();g.translate(xd+.018,y+.0335,cz);await tzCede();pon('blanco',g);
   await tzCede();for(const f of[-1,1]){await tzCede();cil('blanco',xd+.04,y,cz+f*.017,.0011,.0009,.0335,8);}
   await tzCede();caja('gran',xd+.012,y+.0125,cz+.046,.024,.025,.012);await tzCede();caja('placa',xd+.012,y+.016,cz+.0521,.008,.006,.0003)}}
 // ---- 3) las dos pérgolas: estructura blanca de pilares inclinados en V, vigas y lamas, placas solares encima;
 //         debajo, parterres de césped con arbustos y olivos, y bancos blancos de hormigón
 await tzCede();const LUCES=[];await tzCede();ELI.huecos=[];
 await tzCede();{const sI=.78,sO=.94,H=.082,dP=.0855;let nPan=0;
  await tzCede();for(const[t0,t1]of[[Math.PI+.42,Math.PI*2-.42],[.42,Math.PI-.42]]){await tzCede();
   const sM=(sI+sO)/2,K=400,acc=[0];await tzCede();for(let i=1;i<=K;i++){await tzCede();const ta=t0+(t1-t0)*(i-1)/K,tb=t0+(t1-t0)*i/K,[xa,za]=P(sM,ta),[xb,zb]=P(sM,tb);acc.push(acc[i-1]+Math.hypot(xb-xa,zb-za))}
   await tzCede();const Ltot=acc[K],nB=Math.max(4,Math.round(Ltot/dP)),T=[];await tzCede();for(let q=0;q<=nB;q++){await tzCede();const want=Ltot*q/nB;let i=1;await tzCede();while(i<K&&acc[i]<want)i++;await tzCede();const f=(want-acc[i-1])/(acc[i]-acc[i-1]||1);T.push(t0+(t1-t0)*(i-1+f)/K)}
   await tzCede();let yT=-1e9;await tzCede();for(const t of T){await tzCede();const[xi,zi]=P(sI,t),[xo,zo]=P(sO,t);yT=Math.max(yT,Y(xi,zi),Y(xo,zo))}
   await tzCede();const top=T.map(t=>{const[xi,zi]=P(sI,t),[xo,zo]=P(sO,t),[xm,zm]=P(sM,t);return{t,xi,zi,xo,zo,xm,zm,ym:Y(xm,zm),yT:Math.max(Y(xi,zi),Y(xo,zo))+H}});
   top.forEach((p,q)=>{cil('blanco',p.xm,p.ym-.001,p.zm,.0034,.0034,.0028,10);
    barra('blanco',p.xm,p.ym+.001,p.zm,p.xi,p.yT,p.zi,.0016,7);barra('blanco',p.xm,p.ym+.001,p.zm,p.xo,p.yT,p.zo,.0016,7);
    // uno de cada dos pies lleva además un tirante en diagonal hacia el vano siguiente
    const r=top[q+(q<top.length-1?1:-1)];if(q%2===0){const mx=(p.xi+p.xo+r.xi+r.xo)/4,mz=(p.zi+p.zo+r.zi+r.zo)/4;barra('blanco',p.xm,p.ym+.001,p.zm,mx,(p.yT+r.yT)/2,mz,.0013,6)}
    const dx=p.xo-p.xi,dz=p.zo-p.zi;caja('blanco',(p.xi+p.xo)/2,p.yT+.0015,(p.zi+p.zo)/2,Math.hypot(dx,dz)+.026,.0042,.0026,ang(dx,dz))});
   await tzCede();for(let q=0;q<nB;q++){await tzCede();const a=top[q],b=top[q+1],yv=(a.yT+b.yT)/2,tm=(a.t+b.t)/2,[tx,tz]=tan(tm);
    await tzCede();for(const[x0,z0,x1,z1,o]of[[a.xi,a.zi,b.xi,b.zi,-.013],[a.xo,a.zo,b.xo,b.zo,.013]]){const[nx,nz]=nrm(tm),dx=x1-x0,dz=z1-z0;caja('blanco',(x0+x1)/2+nx*o,yv+.002,(z0+z1)/2+nz*o,Math.hypot(dx,dz)+.002,.005,.0026,ang(dx,dz))}
    // lamas transversales
    await tzCede();const nL=13;await tzCede();for(let k=1;k<nL;k++){const f=k/nL,xi=a.xi+(b.xi-a.xi)*f,zi=a.zi+(b.zi-a.zi)*f,xo=a.xo+(b.xo-a.xo)*f,zo=a.zo+(b.zo-a.zo)*f,dx=xo-xi,dz=zo-zi;
     caja('blanco',(xi+xo)/2,yv+.0048,(zi+zo)/2,Math.hypot(dx,dz)+.024,.0022,.0011,ang(dx,dz))}
    await tzCede();{const dx=b.xi-a.xi,dz=b.zi-a.zi,[nx,nz]=nrm(tm);caja('led',(a.xi+b.xi)/2-nx*.013,yv-.0006,(a.zi+b.zi)/2-nz*.013,Math.hypot(dx,dz)*.92,.0006,.0012,ang(dx,dz))}
    // placas solares encima (no se ven desde abajo, sí desde el aire)
    await tzCede();const cxM=(a.xi+a.xo+b.xi+b.xo)/4,czM=(a.zi+a.zo+b.zi+b.zo)/4,lv=Math.hypot(b.xi-a.xi+b.xo-a.xo,b.zi-a.zi+b.zo-a.zo)/2,ancho=Math.hypot(a.xo-a.xi,a.zo-a.zi)+.02;
    await tzCede();for(let p=0;p<3;p++){const f=(p+.5)/3-.5,g=new THREE.BoxGeometry(lv/3*.95,.0011,ancho);g.rotateX(tz>0?.1:-.1);g.rotateY(ang(tx,tz));g.translate(cxM+tx*lv*f,yv+.0082,czM+tz*lv*f);pon('solar',g);nPan++}
    await tzCede();LUCES.push([cxM,yv,czM]);
    // parterre de césped bajo la pérgola (con pasos libres cada cuatro vanos y en el camino al mirador de Simón Bolívar)
    const paso=q%4===3||Math.abs(((tm-ELI.tMir+Math.PI*3)%(Math.PI*2))-Math.PI)<.1;if(paso){ELI.huecos.push(+tm.toFixed(3));continue}
    await tzCede();{const n=6,Ai=[],Ao=[],Bi=[],Bo=[];await tzCede();for(let i=0;i<=n;i++){const t=a.t+.006+(b.t-a.t-.012)*i/n,[x1,z1]=P(.795,t),[x2,z2]=P(.925,t);Ai.push([x1,Y(x1,z1)+.0026,z1]);Ao.push([x2,Y(x2,z2)+.0026,z2]);Bi.push([x1,Y(x1,z1)-.001,z1]);Bo.push([x2,Y(x2,z2)-.001,z2])}
     await tzCede();tira('cesped',Ai,Ao,14,2);tira('bordillo',Ai,Bi,1,1);tira('bordillo',Bo,Ao,1,1)}
    await tzCede();{const rn=eliRnd(91+q*17+(t0>4?300:0)),nA=window.LITE?2:4;await tzCede();for(let k=0;k<nA;k++){const t=a.t+(b.t-a.t)*(.15+.7*rn()),[x,z]=P(.83+rn()*.07,t),g=new THREE.IcosahedronGeometry(.0042+rn()*.0022,1);g.scale(1,.7,1);g.translate(x,Y(x,z)+.0045,z);pon(rn()<.5?'verde':'verde2',g)}
     await tzCede();if(q%3===1){const[x,z]=P(.86,tm),y=Y(x,z);cil('tronco',x,y,z,.0016,.001,.024,6);if(!arbPon(x,y,z,.014,.043,'fr',0x7b8a63))for(let k=0;k<5;k++){const g=new THREE.IcosahedronGeometry(.0075+rn()*.003,1);g.scale(1,.75,1);g.translate(x+(rn()-.5)*.012,y+.027+rn()*.008,z+(rn()-.5)*.012);pon('olivo',g)}}}
    // banco blanco de hormigón, de formas redondeadas, en el borde del parterre
    await tzCede();if(q%2===0){const[x,z]=P(.772,tm),y=Y(x,z),g=new THREE.CapsuleGeometry(.0034,.02,4,10);g.rotateZ(Math.PI/2);g.scale(1,.95,1.25);g.rotateY(ang(tx,tz));g.translate(x,y+.0034,z);pon('hormigon',g)}}}
  await tzCede();ELI.paneles=nPan}
 // ---- monumento de tubos de acero inoxidable sobre un parterre redondo, al sureste del pabellón
 await tzCede();{const[x,z]=P(.5,.62),y=Y(x,z);await tzCede();{const g=new THREE.CylinderGeometry(.03,.031,.003,28);await tzCede();g.translate(x,y+.0015,z);await tzCede();pon('bordillo',g);const c=new THREE.CircleGeometry(.0285,28);await tzCede();c.rotateX(-Math.PI/2);await tzCede();c.translate(x,y+.0031,z);await tzCede();pon('cesped',c)}
  await tzCede();const rn=eliRnd(4242);await tzCede();for(let k=0;k<5;k++){await tzCede();const g=new THREE.IcosahedronGeometry(.006+rn()*.003,1);g.scale(1,.65,1);const an=rn()*6.3,r=.012+rn()*.012;g.translate(x+Math.cos(an)*r,y+.006,z+Math.sin(an)*r);pon(k%2?'verde':'verde2',g)}
  await tzCede();for(const[ox,oz,r,h]of[[0,0,.0058,.17],[-.009,.006,.0042,.15],[.008,-.005,.0036,.135]]){await tzCede();cil('inox',x+ox,y+.002,z+oz,r,r,h,18);}
  await tzCede();for(const[ox,oz,h,ry]of[[.011,.008,.13,.6],[-.012,-.007,.12,2.4]]){await tzCede();cil('inox',x+ox,y+.002,z+oz,.0022,.0022,h,12);const t=new THREE.TorusGeometry(.006,.0022,8,14,Math.PI);t.rotateY(ry);t.translate(x+ox+Math.cos(ry)*.006,y+.002+h,z-Math.sin(ry)*.006);pon('inox',t)}}
 // ---- 4) gradas para conciertos en los extremos este y oeste
 await tzCede();{const SEC=(k,s0,s1,t0,t1,h)=>{const n=28,pos=[],idx=[];const add4=(a,b,c,d)=>{const o=pos.length/3;pos.push(...a,...b,...c,...d);idx.push(o,o+1,o+2,o+1,o+3,o+2)};
   const pt=(s,t,up)=>{const[x,z]=P(s,t);const y=Y(x,z);return[x,up?y+h:y-.004,z]};
   for(let i=0;i<n;i++){const ta=t0+(t1-t0)*i/n,tb=t0+(t1-t0)*(i+1)/n;
    add4(pt(s0,ta,1),pt(s0,tb,1),pt(s1,ta,1),pt(s1,tb,1));add4(pt(s0,ta,0),pt(s0,tb,0),pt(s0,ta,1),pt(s0,tb,1));add4(pt(s1,tb,0),pt(s1,ta,0),pt(s1,tb,1),pt(s1,ta,1))}
   add4(pt(s1,t0,0),pt(s0,t0,0),pt(s1,t0,1),pt(s0,t0,1));add4(pt(s0,t1,0),pt(s1,t1,0),pt(s0,t1,1),pt(s1,t1,1));
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const n2=g.toNonIndexed();n2.computeVertexNormals();pon(k,n2)};
  await tzCede();for(const tc of[0,Math.PI]){await tzCede();const t0=tc-.3,t1=tc+.3;
   SEC('gran',.6,.68,t0,t1,.0068);SEC('gran',.68,.76,t0,t1,.0136);SEC('gran',.76,.84,t0,t1,.0204);SEC('granO',.84,.865,t0,t1,.026);
   // asientos de madera en el borde de cada peldaño
   await tzCede();for(const[s,h]of[[.635,.0068],[.715,.0136],[.795,.0204]]){await tzCede();const n=10;await tzCede();for(let i=0;i<n;i++){const t=t0+(t1-t0)*(i+.5)/n,[x,z]=P(s,t),[tx,tz]=tan(t),l=A*s*(t1-t0)/n*.86;caja('madera',x,Y(x,z)+h+.0006,z,l,.0012,.0085,ang(tx,tz))}}}}
 // ---- 5) busto de Francisco Fernández del Riego sobre pedestal, mirando al centro
 await tzCede();{const[x,z]=P(.5,Math.PI),y=Y(x,z);await tzCede();caja('granO',x,y+.0004,z,.024,.0018,.024);await tzCede();caja('gran',x,y+.0115,z,.012,.021,.012);await tzCede();caja('granO',x,y+.0226,z,.0145,.0012,.0145);
  const bz=new THREE.Group();await tzCede();bz.position.set(x,y+.0232,z);await tzCede();bz.rotation.y=0;
  const sp=(rx,ry,rz,px,py,pz)=>{const g=new THREE.SphereGeometry(1,16,12);g.scale(rx,ry,rz);g.translate(px,py,pz);return g};
  const pzs=[sp(.0058,.0034,.0078,0,.0026,0),sp(.0022,.003,.0022,.0002,.0066,0),sp(.0031,.0039,.0029,.0006,.0103,0),sp(.0008,.0011,.0009,.0034,.0098,0)];
  await tzCede();{const g=new THREE.TorusGeometry(.0011,.00022,4,10);await tzCede();g.rotateY(Math.PI/2);await tzCede();for(const zz of[-.0012,.0012]){await tzCede();const q=g.clone();q.translate(.0035,.0108,zz);pzs.push(q)}}
  await tzCede();const m2=mergeGeometries(pzs.map(NI));const mb=new THREE.Mesh(m2,MT.bronce);await tzCede();bz.add(mb);await tzCede();mb.castShadow=!window.LITE;await tzCede();bz.userData.eli=1;await tzCede();G.add(bz);await tzCede();ELI.busto=[+x.toFixed(3),+z.toFixed(3)]}
 // ---- 6) farolas, fuentes para perros, aparcabicis y árboles
 await tzCede();{for(const t of[Math.PI/2-.55,Math.PI/2+.55,Math.PI*1.5-.55,Math.PI*1.5+.55,.95,-.95,Math.PI-.95,Math.PI+.95]){await tzCede();const[x,z]=P(.58,t),y=Y(x,z);
   cil('gris',x,y,z,.0016,.0011,.075,8);cil('gris',x,y,z,.0028,.0028,.003,8);caja('gris',x,y+.0755,z,.0032,.0015,.0032);
   const g=new THREE.CylinderGeometry(.0026,.0018,.006,10);g.translate(x,y+.0725,z);pon('luz',g)}
  await tzCede();for(const[s,t]of[[.6,Math.PI/2],[.6,Math.PI*1.5]]){await tzCede();const[x,z]=P(s,t),y=Y(x,z);cil('oscuro',x,y,z,.0022,.0018,.0145,10);cil('oscuro',x,y+.0145,z,.0028,.0028,.0012,10);
   const[nx,nz]=nrm(t);const b=new THREE.CylinderGeometry(.0042,.0034,.0022,14);b.translate(x-nx*.006,y+.0011,z-nz*.006);pon('oscuro',b);
   const w=new THREE.CircleGeometry(.0036,14);w.rotateX(-Math.PI/2);w.translate(x-nx*.006,y+.0023,z-nz*.006);pon('vidrio',w)}
  // aparcabicis en "U" invertida junto a la pérgola norte
  await tzCede();for(let i=0;i<6;i++){await tzCede();const t=Math.PI*1.5-.16+i*.064,[x,z]=P(.72,t),[nx,nz]=nrm(t),y=Y(x,z);
   const c=new THREE.TorusGeometry(.0058,.0005,4,12,Math.PI);c.rotateY(ang(nx,nz));c.translate(x,y+.0058,z);pon('acero',c);
   await tzCede();for(const f of[-1,1]){await tzCede();const g=new THREE.CylinderGeometry(.0005,.0005,.0058,4);g.translate(x+nx*.0058*f,y+.0029,z+nz*.0058*f);pon('acero',g)}}
  // cuatro árboles en alcorque entre las gradas y las pérgolas
  await tzCede();for(const t of[.62,-.62,Math.PI-.62,Math.PI+.62]){await tzCede();const[x,z]=P(.84,t),y=Y(x,z),rn=eliRnd(Math.round(t*1000)+5000);
   const al=new THREE.RingGeometry(.006,.0085,12);al.rotateX(-Math.PI/2);al.translate(x,y+.0036,z);pon('oscuro',al);
   cil('madera',x,y,z,.0016,.0011,.045,7);if(!arbPon(x,y,z,.019,.074,'fr'))for(let k=0;k<5;k++){await tzCede();const g=new THREE.IcosahedronGeometry(.011+rn()*.005,1);g.translate(x+(rn()-.5)*.014,y+.05+rn()*.016,z+(rn()-.5)*.014);pon(k%2?'verde':'verde2',g)}}}
 // ---- 7) entrada de abajo al centro comercial por Simón Bolívar, escalinata y mirador
 //  El final de la calle baja por unas escaleras anchas a una placita hundida. Al fondo, la fachada del centro comercial
 //  en dos alturas: abajo tiendas con escaparates bajo una marquesina oscura de chapa; arriba una galería con barandilla de
 //  tubo, a la que sube la escalinata de granito (abanico abajo, pasamanos a los lados y en medio). De la galería sigue un
 //  tramo más estrecho hasta la terraza del mirador, a nivel de plaza; el frente de la terraza lleva el rótulo
 //  "PLAZA ELÍPTICA · CENTRO COMERCIAL" en letras grandes y encima el pretil con barandilla. Sin rampas mecánicas.
 await tzCede();{const E=ELI.ESC,{d:D,n,F,W,T,Lf,kG,Yt,Yf,Yg,N1,N2,N3,h2,kS,kU,NU,FR,BK}=E,up=new THREE.Vector3(0,1,0),Ws=.064,Wu=.054;
  const at=(u,k)=>[F[0]+n[0]*u+D[0]*k,F[1]+n[1]*u+D[1]*k],g0=(x,z)=>{const v=sueloRap(x,z);return v==null?y00:v},ryD=ang(D[0],D[1]),ryN=ang(n[0],n[1]),rF=Math.atan2(-D[0],-D[1]);
  // pared vertical entre dos puntos (u0,k0)-(u1,k1) con alturas abajo/arriba por extremo
  const pared=(k,u0,k0,u1,k1,yb0,yt0,yb1,yt1,ur)=>{const[a,b]=[at(u0,k0),at(u1,k1)];tira(k,[[a[0],yb0,a[1]],[b[0],yb1,b[1]]],[[a[0],yt0,a[1]],[b[0],yt1,b[1]]],ur||30,ur?1:1)};
  // losa horizontal rectangular en coordenadas (u,k)
  const losa=(k,u0,u1,k0,k1,y)=>{const a=at(u0,k0),b=at(u1,k0),c=at(u0,k1),d=at(u1,k1);tira(k,[[a[0],y,a[1]],[b[0],y,b[1]]],[[c[0],y,c[1]],[d[0],y,d[1]]],40,(k1-k0)*40)};
  // cartel plano mirando a la calle
  const cartel=(k,u,kk,y,w,h)=>{const g=new THREE.PlaneGeometry(w,h);g.rotateY(rF);const[x,z]=at(u,kk);g.translate(x,y,z);pon(k,g)};
  await tzCede();const tramo=(Wt,kA,yA,N,h,fan,mat)=>{// tramo de escalera recto de N peldaños que sube hacia el plano k=kA+N*T
   const kE=kA+N*T;for(let i=fan;i<N;i++){const kf=kA+i*T,ytop=yA+(i+1)*h,bot=yA-.008,[x,z]=at(0,(kf+kE)/2);caja(mat,x,(ytop+bot)/2,z,kE-kf,ytop-bot,Wt,ryD)}
   for(let j=0;j<fan;j++){const ytop=yA+(j+1)*h,bot=yA-.008,ra=T*(fan-j)+.002,rc=Wt/2+.007*(fan-j),g=new THREE.CylinderGeometry(1,1,ytop-bot,28,1,false,Math.PI/2,Math.PI);
    g.scale(rc,1,ra);g.rotateY(Math.atan2(D[0],D[1]));const[x,z]=at(0,kA+fan*T);g.translate(x,(ytop+bot)/2,z);pon(mat,g)}
   const nariz=k=>{const i=Math.floor((k-kA)/T);return yA+Math.max(0,Math.min(N,i+1))*h};
   const kB=kA+fan*T;for(const s of[-1,1]){const u=s*(Wt/2+.0025),sh=new THREE.Shape([new THREE.Vector2(kB,yA-.008),new THREE.Vector2(kE,yA-.008),new THREE.Vector2(kE,yA+N*h+.016),new THREE.Vector2(kB,yA+fan*h+.012)]);
    const g=new THREE.ExtrudeGeometry(sh,{depth:.005,bevelEnabled:false});g.translate(0,0,-.0025);g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(D[0],0,D[1]),up,new THREE.Vector3(n[0],0,n[1])));const[x,z]=at(u,0);g.translate(x,0,z);pon('gran',g)}
   for(const u of[-Wt/2+.003,0,Wt/2-.003]){const pts=[];for(const k of[kB-(u?0:.004),kB+T*.5,kE-T*.5,kE+.006]){const[x,z]=at(u,k);pts.push(new THREE.Vector3(x,(k>kE?yA+N*h:nariz(k))+.0145,z))}
    pon('inox',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.1),24,.00055,5,false));
    for(let k=kB+.002;k<=kE+.001;k+=.018){const[x,z]=at(u,k),yb=nariz(k-.001);barra('inox',x,yb,z,x,yb+.0145,z,.0004,5)}}};
  await tzCede();const barandilla=(pts,h)=>{const R=pts.map(p=>new THREE.Vector3(p[0],p[2]+h,p[1]));pon('inox',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(R,false,'catmullrom',0),R.length*6,.0006,5,false));
   for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m2=Math.max(1,Math.round(l/.018));for(let j=0;j<=m2;j++){const f=j/m2,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,y=a[2]+(b[2]-a[2])*f;barra('inox',x,y,z,x,y+h,z,.0004,4)}}};
  // --- escaleras anchas desde la calle a la placita hundida
  await tzCede();for(let i=0;i<N2;i++){await tzCede();const kf=-Lf-(i+1)*T,ytop=Yf+(N2-i)*h2,[x,z]=at(0,(kS+(-Lf-i*T))/2);
   const kk0=kS,kk1=-Lf-(N2-1-i)*T;const[x2,z2]=at(0,(kk0+kk1)/2);caja('escal',x2,(ytop+Yf-.01)/2,z2,kk1-kk0,ytop-Yf+.01,W,ryD)}
  // suelo de la placita
  await tzCede();losa('losa',-W/2,W/2,-Lf-.002,.001,Yf);
  // muros de los lados: de la placita a la calle de arriba, y más altos junto a la galería y el tramo de arriba
  await tzCede();for(const s of[-1,1]){await tzCede();const u=s*W/2,K=[];await tzCede();for(let k=kS;k<=0.0001;k+=.01)K.push(k);await tzCede();K.push(0);
   await tzCede();for(let i=0;i<K.length-1;i++){await tzCede();const ka=K[i],kb=K[i+1],ga=g0(...at(s*(W/2+.014),ka))+.003,gb=g0(...at(s*(W/2+.014),kb))+.003;pared('muro',u,ka,u,kb,Yf-.01,Math.max(ga,Yf+.004),Yf-.01,Math.max(gb,Yf+.004))}
   await tzCede();pared('muro',u,0,u,kU+.004,Yf-.01,Yt,Yf-.01,Yt);
   // escaparates en los muros de la placita
   await tzCede();for(const[ka,kb]of[[-Lf+.012,-.075],[-.068,-.012]]){await tzCede();const[a,b]=[at(s*(W/2-.0008),ka),at(s*(W/2-.0008),kb)];tira('escaparate',[[a[0],Yf+.002,a[1]],[b[0],Yf+.002,b[1]]],[[a[0],Yf+.03,a[1]],[b[0],Yf+.03,b[1]]],30,1)}}
  // --- fachada de abajo (k=0): tiendas a los lados de la escalinata, marquesina de chapa oscura
  await tzCede();for(const s of[-1,1]){await tzCede();const u0=s*(Ws/2+.0075),u1=s*W/2,um=(u0+u1)/2,lw=Math.abs(u1-u0);
   pared('muro',u0,0,u1,0,Yf-.01,Yg,Yf-.01,Yg);
   cartel('escaparate',um,-.0008,Yf+.017,lw-.008,.03);
   await tzCede();for(let j=0;j<=4;j++){await tzCede();const[xm,zm]=at(u0+(u1-u0)*(.04+.92*j/4),-.0013);caja('oscuro',xm,Yf+.017,zm,.0011,.031,.0011,ryD)}
   await tzCede();const[xs,zs]=at(um,-.0045);caja('chapa',xs,Yf+.0365,zs,.009,.0045,lw,ryD)}
  // --- galería a media altura con su barandilla y los rótulos de las tiendas en el antepecho
  await tzCede();losa('losa',-W/2,W/2,-.0085,kG,Yg);await tzCede();{const[x,z]=at(0,-.004);await tzCede();caja('muro',x,Yg-.0025,z,.0095,.005,W,ryD)}
  await tzCede();for(const s of[-1,1]){await tzCede();const u0=s*(Ws/2+.0075),u1=s*(W/2-.002);const a=at(u0,-.0075),b=at(u1,-.0075);barandilla([[a[0],a[1],Yg],[b[0],b[1],Yg]],.0155);
   cartel(s>0?'rotuloA':'rotuloB',(u0+u1)/2,-.0092,Yg-.0026,Math.abs(u1-u0)*.8,.0046)}
  // --- escalinata principal: de la placita a la galería
  await tzCede();tramo(Ws,-N1*T,Yf,N1,(Yg-Yf)/N1,3,'escal');
  // --- pared de arriba (k=kG): escaparate de la galería y, encima, el frente de la terraza con el rótulo
  await tzCede();for(const s of[-1,1]){await tzCede();const u0=s*(Wu/2+.005),u1=s*W/2,um=(u0+u1)/2,lw=Math.abs(u1-u0);
   if(s<0){const d0=-.034,d1=-.072;pared('muro',u0,kG,d0,kG,Yg-.002,Yt,Yg-.002,Yt);pared('muro',d1,kG,u1,kG,Yg-.002,Yt,Yg-.002,Yt);pared('muro',d0,kG,d1,kG,Yg+.033,Yt,Yg+.033,Yt);
    await tzCede();for(const uu of[d0,d1]){await tzCede();const[xp,zp]=at(uu,kG-.0012);caja('oscuro',xp,Yg+.0165,zp,.0024,.033,.0024,ryD)}await tzCede();{const[xp,zp]=at((d0+d1)/2,kG-.0012);caja('oscuro',xp,Yg+.0335,zp,.0024,.0024,Math.abs(d1-d0)+.002,ryD)}
    await tzCede();cartel('entrada',(d0+d1)/2,kG-.0026,Yg+.0365,.03,.0042);ELI.ESC.puerta=[d1,d0]}
   else{pared('muro',u0,kG,u1,kG,Yg-.002,Yt,Yg-.002,Yt);cartel('escaparate',um,kG-.0008,Yg+.012,lw-.01,.02)}
   const[xf,zf]=at(um,kG-.003);caja('fascia',xf,Yt-.0075,zf,.006,.015,lw,ryD);await tzCede();cartel(s>0?'letrasA':'letrasB',um,kG-.0061,Yt-.0075,lw-.006,.012)}
  // --- tramo de arriba: de la galería a la terraza
  await tzCede();tramo(Wu,kG,Yg,N3,(Yt-Yg)/N3,0,'escal');
  // --- terraza del mirador (a los lados del tramo de arriba desde el frente; en medio desde la llegada)
  const sk=(u,k0)=>{let k=k0;while(k<.5&&eliDentro(...at(u,k))>.985)k+=.002;return k};
  const pieza=(u0,u1,k0)=>{const m=6,A0=[],A1=[];for(let i=0;i<=m;i++){const u=u0+(u1-u0)*i/m,kb=sk(u,k0),[xa,za]=at(u,k0),[xb,zb]=at(u,kb);A0.push([xa,Yt,za]);A1.push([xb,Y(xb,zb)+.0012,zb])}tira('terraza',A0,A1,40,40)};
  await tzCede();pieza(-W/2,-Wu/2-.005,kG);await tzCede();pieza(Wu/2+.005,W/2,kG);await tzCede();pieza(-Wu/2-.005,Wu/2+.005,kU);
  await tzCede();for(const s of[-1,1]){await tzCede();const kb=sk(s*W/2,kG);const L=[],U=[];await tzCede();for(let j=0;j<=6;j++){await tzCede();const k=kU+.004+(kb-kU-.004)*j/6,[x,z]=at(s*W/2,k);L.push([x,g0(x,z)-.006,z]);U.push([x,Yt+(Y(x,z)+.0012-Yt)*(j/6),z])}await tzCede();tira('muro',L,U,30,1)}
  // pretil y barandilla: sobre el rótulo, alrededor del hueco del tramo de arriba y en los costados
  await tzCede();for(const s of[-1,1]){await tzCede();const u0=s*(Wu/2+.005),u1=s*(W/2-.002),a=at(u0,kG+.0005),b=at(u1,kG+.0005),c=at(u0,kU);
   await tzCede();{const[x,z]=at((u0+u1)/2,kG+.0005);caja('muro',x,Yt+.003,z,.004,.006,Math.abs(u1-u0),ryD)}
   await tzCede();barandilla([[c[0],c[1],Yt],[a[0],a[1],Yt],[b[0],b[1],Yt]],.0175);
   const kb=sk(s*W/2,kG),pS=[];await tzCede();for(let j=0;j<=5;j++){await tzCede();const k=kG+.002+(kb-kG-.02)*j/5,[x,z]=at(s*(W/2-.002),k);pS.push([x,z,Yt+(Y(x,z)+.0012-Yt)*(j/5)])}
   await tzCede();for(let i=0;i<pS.length-1;i++){await tzCede();const p0=pS[i],p1=pS[i+1],dx=p1[0]-p0[0],dz=p1[1]-p0[1];caja('muro',(p0[0]+p1[0])/2,(p0[2]+p1[2])/2+.008,(p0[1]+p1[1])/2,Math.hypot(dx,dz)+.003,.016,.0042,ang(dx,dz))}
   await tzCede();barandilla(pS.map(p=>[p[0],p[1],p[2]+.016]),.0016)}
  // --- farolas de dos brazos y banderolas en la placita, banco; farolas y parterre en la terraza
  await tzCede();for(const s of[-1,1]){await tzCede();const[x,z]=at(s*(W/2-.013),-.105);cil('negro',x,Yf,z,.0015,.0011,.062,8);
   await tzCede();for(const o of[-1,1]){await tzCede();const[xa,za]=at(s*(W/2-.013)+o*.007,-.105);caja('negro',(x+xa)/2,Yf+.058,(z+za)/2,.008,.001,.0012,ryN);const g=new THREE.ConeGeometry(.0034,.0042,10);g.translate(xa,Yf+.0555,za);pon('negro',g)}
   await tzCede();cartel('banderola',s*(W/2-.013),-.106,Yf+.04,.012,.02)}
  await tzCede();{const[x,z]=at(W/2-.01,-.05);await tzCede();caja('madera',x,Yf+.0072,z,.028,.0012,.0075,ryD);await tzCede();caja('negro',x,Yf+.0036,z,.026,.0072,.006,ryD)}
  await tzCede();for(const s of[-1,1]){await tzCede();const[x,z]=at(s*(W/2-.014),kU+.03);cil('gris',x,Yt,z,.0017,.0012,.075,8);await tzCede();for(const o of[-1,1]){await tzCede();const[xa,za]=at(s*(W/2-.014)+o*.006,kU+.03);caja('gris',(x+xa)/2,Yt+.075,(z+za)/2,.0125,.0012,.0016,ryN);
    const g=new THREE.CylinderGeometry(.0024,.0015,.004,10);g.translate(xa,Yt+.0725,za);pon('luz',g)}}
  await tzCede();{const[x,z]=at(-W/2+.035,kU+.07),sh=new THREE.Shape();await tzCede();sh.absellipse(0,0,.024,.018,0,Math.PI*2);const g=new THREE.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:false,curveSegments:28});await tzCede();g.rotateX(-Math.PI/2);await tzCede();g.translate(x,Yt-.0005,z);await tzCede();pon('bordillo',g);
   const c=new THREE.CircleGeometry(1,28);await tzCede();c.scale(.021,.015,1);await tzCede();c.rotateX(-Math.PI/2);await tzCede();c.translate(x,Yt+.0037,z);await tzCede();pon('grava',c);
   const rn=eliRnd(777);await tzCede();for(let k=0;k<(window.LITE?7:14);k++){await tzCede();const an=rn()*6.28,r=Math.sqrt(rn()),g2=new THREE.ConeGeometry(.0032,.009+rn()*.005,5);g2.translate(x+Math.cos(an)*r*.018,Yt+.008,z+Math.sin(an)*r*.012);pon(rn()<.5?'gram':'verde2',g2)}}}
 // ---- juntar por material
 await tzCede();const SUE=[];await tzCede();for(const k of Object.keys(L)){await tzCede();const g=mergeGeometries(L[k]);if(!g){console.warn('eliptica: no junta',k);continue}g.computeBoundingSphere();const o=add(new THREE.Mesh(g,MT[k]),!['vidrio','led','tierra','cesped','terraza','grava','escaparate'].includes(k));if(k==='vidrio')o.renderOrder=2;
  if(k==='escal'||k==='terraza'||k==='losa'){o.name='eliptica_'+k;SUE.push(o)}}
 await tzCede();scene.add(G);await tzCede();G.updateMatrixWorld(true);
 await tzCede();for(const o of[ELI.piso,...SUE]){await tzCede();const g=o.geometry;await tzCede();try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}await tzCede();o.updateMatrixWorld(true);if(typeof GROUND!=='undefined'&&!GROUND.includes(o))GROUND.push(o)}
 // farolas y luces de las pérgolas más fuertes de noche
 await tzCede();{const piso=ELI.piso;await tzCede();piso.onBeforeRender=()=>{let n=0;try{n=CIELO.nf||0}catch(e){}const f=THREE.MathUtils.smoothstep(n,.15,.6);MT.luz.emissiveIntensity=.3+3*f;MT.led.emissiveIntensity=.15+2.4*f}}
 await tzCede();try{eliOcultaZonas()}catch(e){console.warn('eliptica oculta',e)}
 await tzCede();ELI.listo=1}
// ---------- fin de eliptica.js
