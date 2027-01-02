// ---------- Praza Elíptica / Praza Fernández del Riego (eliptica.js)
// La plaza tal como quedó con la reforma de 2023, mirada en Street View (agosto de 2025): pavimento de losas gris claro
// con bandas gris oscuro; en el centro la entrada de arriba al centro comercial (pabellón con zócalo de mosaico blanco,
// cúpula de vidrio y marquesina blanca); dos pérgolas blancas curvas de pilares en V con lamas y placas solares encima,
// parterres de césped, olivos y bancos blancos; el monumento de tubos de acero; gradas, busto, farolas, fuentes y
// aparcabicis. En la punta noreste, la entrada de abajo al centro comercial, a ras de Simón Bolívar: explanada, escalinata,
// galería, escaleras laterales y mirador. Quita las piezas genéricas que había en la elipse.
// Dic 2026 (segunda vuelta): la plaza es una losa casi llana como la real (antes caía hacia el norte, casi 2 m por debajo del
// resto) y la entrada de Simón Bolívar sube desde la calle, de fachada a fachada (antes el final de la calle se hundía 2 m).
const ELI={C:[92.055,27.15],A:.665,B:.39,hecha:0,G:null,listo:0,oc:0,err:null};
function eliChk(){if(typeof sueloRap!=='function')return;
 if(ELI.hecha){if(ELI.listo)try{eliSobras()}catch(e){console.warn('eliptica sobras',e)}if(ELI.listo&&(ELI.t=(ELI.t||0)+1)%40===0)eliOcultaZonas();return}
 const[cx,cz]=ELI.C;if(sueloRap(cx,cz)!=null&&sueloRap(cx+.5,cz)!=null&&sueloRap(cx-.5,cz)!=null&&sueloRap(cx,cz+.3)!=null){ELI.hecha=1;
  setTimeout(async ()=>{try{await tzMonta(()=>eliCrea())}catch(e){console.warn('eliptica',e);ELI.err=String(e);ELI.hecha=0}},700)}}
// lo genérico de la zona "centro" que asoma dentro de la elipse (pérgolas, pilares, jardineras y marcas horneadas): se vacían
// sus triángulos (vista y choques); dentro todo, en el borde solo lo que asoma por encima del suelo
// El suelo horneado (GROUND) de dentro tenía escalones: se recorta con la elipse (los triángulos que cruzan el borde se
// subdividen y se quedan solo los trocitos de fuera, en una malla aparte que entra en GROUND); lo sustituye el pavimento propio
function eliDentro(x,z){const[cx,cz]=ELI.C;return((x-cx)/ELI.A)**2+((z-cz)/ELI.B)**2}
// lotes_pc.js funde en mallas 'lote' las piezas quietas y no se entera de que después se vacían triángulos: la copia fundida
// seguía dibujando la plaza genérica (cúpula escalonada, pilares y suelo a cuadros) encima de la nueva y la dejaba hundida.
// Se apuntan las piezas tocadas y se borra su firma en el lote: en la siguiente revisión el juego lo rehace sin lo vaciado
const ELI_TOC=new Set();
function eliLotes(){if(!ELI_TOC.size)return;const R=scene.children.find(o=>o.name==='lite_lotes');if(R)for(const l of R.children){const F=l.userData&&l.userData.firmas;if(!F||!F.has)continue;for(const o of ELI_TOC)if(F.has(o)){F.set(o,NaN);ELI.lotes=(ELI.lotes||0)+1}}ELI_TOC.clear()}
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
 if(!k)return 0;ELI_TOC.add(o);ix.needsUpdate=true;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}
 if(out.position.length){const ng=new THREE.BufferGeometry();for(const kk of at)ng.setAttribute(kk,new THREE.Float32BufferAttribute(out[kk],g.attributes[kk].itemSize));
  if(!ng.attributes.normal)ng.computeVertexNormals();const pm=new THREE.Mesh(ng,o.material);pm.name=o.name+'_eli';pm.matrixAutoUpdate=false;pm.matrix.copy(o.matrix);pm.receiveShadow=o.receiveShadow;
  pm.userData.eli=1;o.parent.add(pm);pm.updateMatrixWorld(true);try{ng.computeBoundsTree&&ng.computeBoundsTree()}catch(e){}GROUND.push(pm);(ELI.parches=ELI.parches||[]).push(pm)}
 return k}
// piezas de otros módulos que se montan después y cruzan la plaza: la acera de la Rúa de Nicaragua (pasaba por encima del busto) y
// los faldones de los bordillos; y las piezas 60 y 62, los pilares y vigas de la pérgola genérica que quedaban en la calzada del este
// (hasta 1,4 veces la elipse). Se vacía lo que cae dentro de la elipse; solo se vuelve a mirar si la pieza ha cambiado
function eliSobras(){const L=[],n=scene.getObjectByName('nicaragua_losas');if(n)L.push(n);if(typeof ZROOTS!=='undefined')for(const z of ZROOTS)if(z.root&&z.root.name==='centro')z.root.traverse(o=>{if(o.name==='faldon'||/^piezas_6[02]$/.test(o.name))L.push(o)});
 const v=new THREE.Vector3(),[cx,cz]=ELI.C;for(const o of L){if(!o.isMesh)continue;const g=o.geometry,p=g.attributes.position,ix=g.index,f=g.id+'.'+p.version+'.'+(ix?ix.version:'');if(o.userData.eliS===f)continue;o.updateMatrixWorld(true);let ch=0;const T=/^piezas/.test(o.name)?1.96:1.02,N=ix?ix.count:p.count,q=j=>ix?ix.getX(j):j;
  for(let t=0;t+2<N;t+=3){const a=q(t);if(ix&&a===q(t+1))continue;let x=0,z=0;for(let j=0;j<3;j++){v.fromBufferAttribute(p,q(t+j)).applyMatrix4(o.matrixWorld);x+=v.x/3;z+=v.z/3}if(eliDentro(x,z)>T)continue;
   if(ix){ix.setX(t+1,a);ix.setX(t+2,a)}else{const X=p.getX(t),Y=p.getY(t),Z=p.getZ(t);if(p.getX(t+1)===X&&p.getZ(t+1)===Z&&p.getX(t+2)===X&&p.getZ(t+2)===Z)continue;p.setXYZ(t+1,X,Y,Z);p.setXYZ(t+2,X,Y,Z)}ch++}
  if(ch){ELI.sobras=(ELI.sobras||0)+ch;ELI_TOC.add(o);if(ix)ix.needsUpdate=true;else p.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}o.userData.eliS=g.id+'.'+p.version+'.'+(ix?ix.version:'')}eliLotes()}
function eliOcultaRaiz(rt){const[cx,cz]=ELI.C,A=ELI.A*1.07,B=ELI.B*1.07,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;const sue=[];
 rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.eli)return;let p=o;while(p){if(p===ELI.G)return;p=p.parent}
  if(typeof GROUND!=='undefined'&&GROUND.includes(o)){if(o.geometry.index&&o.geometry.attributes.position)sue.push(o);return}
  const g=o.geometry,ix=g.index,pos=g.attributes&&g.attributes.position;if(!ix||!pos)return;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);
  const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<cx-A||bb.min.x>cx+A||bb.max.z<cz-B||bb.min.z>cz+B)return;const mw=o.matrixWorld;let ch=0;
  for(const t of fluTris(o,cx-A,cz-B,cx+A,cz+B)){a.fromBufferAttribute(pos,ix.getX(t)).applyMatrix4(mw);b.fromBufferAttribute(pos,ix.getX(t+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,ix.getX(t+2)).applyMatrix4(mw);
   const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3,d2=((mx-cx)/A)**2+((mz-cz)/B)**2;if(d2>1)continue;let fuera=d2<.86;
   if(!fuera){const my=Math.max(a.y,b.y,c.y);let gy=null;try{gy=sueloRap(mx,mz)}catch(e){}fuera=gy!=null&&my>gy+.006}if(fuera){const i0=ix.getX(t);if(ix.getX(t+1)!==i0||ix.getX(t+2)!==i0){ix.setX(t+1,i0);ix.setX(t+2,i0);ch++}}}
  if(ch){ELI_TOC.add(o);ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}});
 const H=ELI.HUNDE;if(H){rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.eli||(typeof GROUND!=='undefined'&&GROUND.includes(o)))return;let p=o;while(p){if(p===ELI.G)return;p=p.parent}
  const g=o.geometry,ix=g.index,pos=g.attributes&&g.attributes.position;if(!ix||!pos)return;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);
  const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<H.BB[0]||bb.min.x>H.BB[1]||bb.max.z<H.BB[2]||bb.min.z>H.BB[3])return;const mw=o.matrixWorld;let ch=0;
  for(let t=0;t<ix.count;t+=3){a.fromBufferAttribute(pos,ix.getX(t)).applyMatrix4(mw);b.fromBufferAttribute(pos,ix.getX(t+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,ix.getX(t+2)).applyMatrix4(mw);
   if(H.f((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3)<.97){const i0=ix.getX(t);if(ix.getX(t+1)!==i0||ix.getX(t+2)!==i0){ix.setX(t+1,i0);ix.setX(t+2,i0);ch++}}}
  if(ch){ELI_TOC.add(o);ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}})}
 if(ELI.SOP)k+=eliSoportal(rt);
 // el suelo se recorta al final, para que lo de arriba se mida aún contra el suelo horneado
 const fC=H?(x,z)=>Math.min(eliDentro(x,z),H.f(x,z)):null,BXe=[ELI.C[0]-ELI.A,ELI.C[0]+ELI.A,ELI.C[1]-ELI.B,ELI.C[1]+ELI.B],BXu=H?[Math.min(BXe[0],H.BB[0]),Math.max(BXe[1],H.BB[1]),Math.min(BXe[2],H.BB[2]),Math.max(BXe[3],H.BB[3])]:BXe;
 for(const o of sue){o.updateMatrixWorld(true);try{k+=H?eliRecorta(o,fC,[ELI.C,H.C],BXu):eliRecorta(o)}catch(e){console.warn('eliptica recorte',e)}}
 return k}
// balcones y cierres del Catastro que saldrían por dentro del soportal (delante de la pared, entre la losa y su techo)
function eliSoportal(rt){const S=ELI.SOP,v=new THREE.Vector3();let k=0;rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.eli||GROUND.includes(o))return;const g=o.geometry,p=g.attributes&&g.attributes.position,ix=g.index;if(!p||!ix)return;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);
  const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<91.98||bb.min.x>92.73||bb.max.z<26.69||bb.min.z>27)return;let ch=0;
  for(let t=0;t<ix.count;t+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){v.fromBufferAttribute(p,ix.getX(t+j)).applyMatrix4(o.matrixWorld);x+=v.x/3;y+=v.y/3;z+=v.z/3}if(x<91.98||x>92.73||z<26.69||z>27)continue;
   for(const[ax,az,ex,ez,l,y0,y1]of S){const dx=x-ax,dz=z-az,a=dx*ex+dz*ez,d=-dx*ez+dz*ex;if(a<-.003||a>l+.003||d<.004||d>.05||y<y0||y>y1)continue;const i0=ix.getX(t);if(ix.getX(t+1)!==i0||ix.getX(t+2)!==i0){ix.setX(t+1,i0);ix.setX(t+2,i0);ch++}break}}
  if(ch){ELI_TOC.add(o);ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}});return k}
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
  if(ch){ELI_TOC.add(m);ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}});
 if(k){try{EDR.clear()}catch(e){}}return k}
// las celdas del paso de la escalinata pasan a zona peatonal (como el bulevar de las rampas de Gran Vía)
function eliCeldas(){if(ELI.celdas||typeof MAPA==='undefined'||!MAPA||typeof MI==='undefined'||!ELI.ESC)return;ELI.celdas=1;const D=ELI.ESC.d,F=ELI.ESC.F,n=[D[1],-D[0]];let c=0;
 const W=ELI.ESC.W;for(let u=-W/2+.006;u<=W/2-.006;u+=.5/MAPA.res)for(let k=ELI.ESC.kS-.01;k<=.25;k+=.5/MAPA.res){const x=F[0]+n[0]*u+D[0]*k,y=F[1]+n[1]*u+D[1]*k,i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((y-MAPA.oy)*MAPA.res);
  if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);if(t===3||t===6){MI[o]=200;c++}}ELI.nCeldas=c;try{EDR.clear()}catch(e){}}
function eliOcultaZonas(){if(typeof ZROOTS==='undefined')return;for(const z of ZROOTS){const rt=z.root;if(!rt||rt.name!=='centro')continue;
  if(!rt.userData.eliOc){rt.userData.eliOc=1;ELI.oc+=eliOcultaRaiz(rt);setTimeout(()=>{try{ELI.oc+=eliOcultaRaiz(rt)}catch(e){}},4000)}}
 for(const z of ZROOTS){const rt=z.root;if(!rt||rt.userData.eliEd)continue;rt.userData.eliEd=1;try{ELI.ed=(ELI.ed||0)+eliQuitaEdif(rt);setTimeout(()=>{try{ELI.ed+=eliQuitaEdif(rt)}catch(e){}},4000)}catch(e){console.warn('eliptica edificio',e)}}
 try{eliLotes()}catch(e){console.warn('eliptica lotes',e)}try{eliCeldas()}catch(e){}}
function eliRnd(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}
function eliTexRuido(base,seed,n,sz){const c=document.createElement('canvas');c.width=c.height=sz||128;const x=c.getContext('2d'),rn=eliRnd(seed),S=c.width;
 x.fillStyle=base;x.fillRect(0,0,S,S);for(let i=0;i<(n||900);i++){const v=rn();x.fillStyle=v<.5?`rgba(0,0,0,${.05+rn()*.14})`:`rgba(255,255,255,${.04+rn()*.12})`;const s=1+rn()*2.5;x.fillRect(rn()*S,rn()*S,s,s)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
// pavimento: losas grandes de granito gris claro con bandas anchas gris oscuro que salen del pabellón, filetes blancos y un anillo oscuro
function eliTexSuelo(){const W=window.LITE?1024:1536,H=W*.625,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data,A=ELI.A*1.04,B=ELI.B*1.04;
 const hs=(a,b)=>{let h=(a*73856093)^(b*19349663);h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296};const rn=eliRnd(7);
 const RAY=[.32,1.18,1.95,2.62,3.46,4.3,4.98,5.72].map(a=>[Math.cos(a),Math.sin(a)]),hw=.021,lb=.0028,L=.0234,px=2*A/W;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=(i+.5)/W*2-1,v=(j+.5)/H*2-1,s=Math.hypot(u,v),X=u*A,Z=v*B;let r,g,b;
  if(s>.952){[r,g,b]=s>.968?[150,150,147]:[92,94,97]}
  else{const gx=X/L+50,gz=Z/(L*1.5)+50,ix=Math.floor(gx),iz=Math.floor(gz),h=hs(ix,iz),t0=192+h*12;[r,g,b]=[t0,t0,t0-4];
   if(gx-ix<.035||gz-iz<.025){r*=.86;g*=.86;b*=.86}
   const se=s/1.04;let banda=0,filete=0;
   // cuánto del punto cae dentro de cada banda (d<0, dentro): así los cantos no salen en sierra
   const cu=d=>d<-px/2?1:d>px/2?0:.5-d/px,q=Math.abs(se-.4075)*.5,pon=(d,l)=>{const b0=cu(d);filete=Math.max(filete,cu(d-l)-b0);banda=Math.max(banda,b0)};pon(q-.01125,.003);
   if(se>.425)for(const[cs,sn]of RAY){if(X*cs+Z*sn>0)pon(Math.abs(-X*sn+Z*cs)-hw,lb)}
   if(banda>0||filete>0){const t1=86+h*10,m=(gx-ix<.035||gz-iz<.025)?.85:1,f=Math.min(filete,1-banda);r+=(t1*m-r)*banda+(232-r)*f;g+=((t1+3)*m-g)*banda+(232-g)*f;b+=((t1+7)*m-b)*banda+(228-b)*f}}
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
 // el frente norte se levanta hasta la cota de los lados este y oeste: allí la plaza llega a las casas y solo se abre en el mirador
 {const g=d=>bs[Math.round(d/360*NB)%NB],yE=g(352),yM=yE+.005,sm=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  for(let i=0;i<NB;i++){const d=i/NB*360;if(d<=236||d>=351)continue;bs[i]=Math.max(bs[i],d<300?bs[i]+(yM-bs[i])*sm((d-236)/60):yM+(yE-yM)*(d-300)/51)}
  // el sur también: bajo las tres torres inventadas (plazafach.js) no había acera y el borde se medía en la tierra, 1,5 m por debajo de la calle
  const s0=g(28),s1=g(135);for(let i=0;i<NB;i++){const d=i/NB*360;if(d>28&&d<135)bs[i]=Math.max(bs[i],s0+(s1-s0)*(d-28)/107)}}
 let pl=[y00,0,0];await tzCede();{let n=0,sx=0,sz=0,sy=0,sxx=0,szz=0,sxz=0,sxy=0,szy=0;await tzCede();for(let i=0;i<NB;i++){await tzCede();const t=i/NB*Math.PI*2,x=A*Math.cos(t),z=B*Math.sin(t),y=bs[i];n++;sx+=x;sz+=z;sy+=y;sxx+=x*x;szz+=z*z;sxz+=x*z;sxy+=x*y;szy+=z*y}
  await tzCede();const M=[[n,sx,sz],[sx,sxx,sxz],[sz,sxz,szz]],v=[sy,sxy,szy],det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  const D0=det(M);if(Math.abs(D0)>1e-12)pl=[0,1,2].map(c=>det(M.map((r,i)=>r.map((e,j)=>j===c?v[i]:e)))/D0)}
 await tzCede();const plano=(x,z)=>pl[0]+pl[1]*(x-cx)+pl[2]*(z-cz);
 const Y=(x,z)=>{const u=(x-cx)/A,w=(z-cz)/B,s2=Math.min(1.1,u*u+w*w),t=(Math.atan2(w,u)+Math.PI*2)%(Math.PI*2),f=t/(Math.PI*2)*NB,i0=Math.floor(f)%NB,i1=(i0+1)%NB,fr=f-Math.floor(f);
  const bt=bs[i0]*(1-fr)+bs[i1]*fr,pb=plano(cx+A*1.04*u/Math.sqrt(Math.max(s2,1e-9)),cz+B*1.04*w/Math.sqrt(Math.max(s2,1e-9)));return plano(x,z)+Math.min(1,s2/1.08)*(bt-pb)-.0012};
 await tzCede();ELI.Y=Y;
 const YE=t=>Y(cx+A*1.04*Math.cos(t),cz+B*1.04*Math.sin(t))+.0016,tDe=(x,z)=>(Math.atan2((z-cz)/B,(x-cx)/A)+Math.PI*2)%(Math.PI*2);ELI.YE=(x,z)=>YE(tDe(x,z));
 // entrada de abajo, en coordenadas (u,k): k sube de Simón Bolívar a la plaza (k=0, la fachada de las tiendas) y u va de la
 // pared del oeste (u=-W/2) a la del este (uE, que se va cerrando). La explanada queda a la altura de la acera de Bolivia; de
 // ahí suben la escalinata a la galería (Yg) y las dos escaleras laterales al mirador (Yt), a la cota de la plaza
 await tzCede();{const d=[-.34,.94],l=Math.hypot(...d),D=[d[0]/l,d[1]/l],F=[92.5183,26.6528],n=[D[1],-D[0]],W=.2,T=.0047,kG=.04,kS=-.198,k1=.23,uE=k=>.1005-.146*k;
  const at=(u,k)=>[F[0]+n[0]*u+D[0]*k,F[1]+n[1]*u+D[1]*k],g0=(x,z)=>{const v=sueloRap(x,z);return v==null?y00:v};
  // altura de la acera en la boca de la explanada, de pared a pared (se guarda antes de recortar el suelo)
  const NF=12,FR=[];let Yf=0;for(let i=0;i<=NF;i++){await tzCede();const y=g0(...at(Math.max(-W/2+.012,Math.min(uE(kS)-.012,-W/2+(uE(kS)+W/2)*i/NF)),kS-.008));FR.push(y);Yf+=y/(NF+1)}
  const tM=tDe(...at(0,.2)),Yt=YE(tM),Yg=Yf+(Yt-Yf)*.54,N1=Math.round((Yg-Yf)/.0026),N3=Math.round((Yt-Yg)/.0029);
  // hueco del suelo: de la boca al borde de la plaza, entre las dos paredes
  const uc=k=>(uE(k)-W/2)/2,hw=k=>(uE(k)+W/2)/2+.003,fH=(x,z)=>{const dx=x-F[0],dz=z-F[1],u=dx*n[0]+dz*n[1],k=dx*D[0]+dz*D[1];return Math.max(Math.abs(u-uc(k))/hw(k),Math.abs(k-(kS+k1)/2)/((k1-kS)/2))};
  const xs=[],zs=[];for(const k of[kS,k1])for(const u of[uc(k)-hw(k),uc(k)+hw(k)]){const q=at(u,k);xs.push(q[0]);zs.push(q[1])}
  ELI.HUNDE={f:fH,C:at(uc((kS+k1)/2),(kS+k1)/2),BB:[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]};
  // Yp y kP: puerta del interior (elipticaint.js), ahora a pie de explanada
  ELI.ESC={d:D,n,F,W,T,kG,Yt,Yf,Yg,N1,N3,kS,uE,FR,Yp:Yf,kP:0};ELI.tMir=tM}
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
  muro:new THREE.MeshStandardMaterial({map:eliTexRuido('#b7b5af',37,900),roughness:.85,side:THREE.DoubleSide}),
  gris:new THREE.MeshStandardMaterial({color:0x8a8e93,roughness:.5,metalness:.5}),
  grava:new THREE.MeshStandardMaterial({map:eliTexRuido('#a9a49a',41,2500),roughness:1}),
  gram:new THREE.MeshStandardMaterial({color:0x8d9a52,roughness:.95}),
  escaparate:new THREE.MeshStandardMaterial({color:0x6f8796,roughness:.08,metalness:.55,emissive:0x1a2228,emissiveIntensity:.4}),
  rotuloCC:new THREE.MeshStandardMaterial({map:eliTexRotulo('#77766f','PLAZA ELÍPTICA  ·  CENTRO COMERCIAL',null,2048,164),roughness:.6}),
  rotuloA:new THREE.MeshStandardMaterial({map:eliTexRotulo('#e06a2a','GIMNASIO',null,512,96),roughness:.6}),
  rotuloB:new THREE.MeshStandardMaterial({map:eliTexRotulo('#c9302c','SUPERMERCADO',null,512,96),roughness:.6}),
  losa:new THREE.MeshStandardMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),rn=eliRnd(51);x.fillStyle='#85847f';x.fillRect(0,0,128,128);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=158+rn()*20|0;x.fillStyle=`rgb(${v},${v},${v-4})`;x.fillRect(i*32+1,j*32+1,30,30)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t})(),roughness:.85,side:THREE.DoubleSide}),
  chapa:new THREE.MeshStandardMaterial({color:0x4c5156,roughness:.55,metalness:.6}),
  tiendaA:new THREE.MeshStandardMaterial({map:eliTexRotulo('#3a4a44','CAFETERÍA',null,512,80),roughness:.6}),
  tiendaB:new THREE.MeshStandardMaterial({map:eliTexRotulo('#5a3130','LIBRERÍA',null,512,80),roughness:.6}),
  tiendaC:new THREE.MeshStandardMaterial({map:eliTexRotulo('#2f3c55','MODA',null,512,80),roughness:.6}),
  negro:new THREE.MeshStandardMaterial({color:0x2a2c2e,roughness:.5,metalness:.5}),
  entrada:new THREE.MeshStandardMaterial({map:eliTexRotulo('#2c3a4a','ENTRADA',null,512,80),roughness:.5,emissive:0x223344,emissiveIntensity:.3}),
  // banderola: lona clara con un óvalo de colores y el nombre debajo
  banderola:new THREE.MeshStandardMaterial({map:(()=>{const c=document.createElement('canvas');c.width=192;c.height=256;const x=c.getContext('2d');x.fillStyle='#f1efe8';x.fillRect(0,0,192,256);
   ['#e06a2a','#e8b23a','#3f8f6a','#2f5f9c'].forEach((q,i)=>{x.fillStyle=q;x.beginPath();x.ellipse(96,98,66-i*15,46-i*10.5,0,0,7);x.fill()});x.fillStyle='#33363a';x.textAlign='center';x.font='700 27px Arial,sans-serif';x.fillText('PLAZA',96,186);x.fillText('ELÍPTICA',96,218);
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})(),roughness:.8,side:THREE.DoubleSide})};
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
 // la losa sigue por el norte hasta las casas (de la Rúa de Nicaragua a la casa del este), que nacen sobre la elipse de s=1,16
 {const n=64,t0=241/57.29578,t1=340/57.29578,R=[1.03,1.075,1.12,1.18].map(()=>[]);for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,y=YE(t);[1.03,1.075,1.12,1.18].forEach((sr,j)=>{const[x,z]=P(sr,t);R[j].push([x,y,z])})}
  await tzCede();ELI.NORTE=R}
 // barra recta entre dos puntos (pilares inclinados, tirantes, barandillas)
 await tzCede();const barra=(k,x0,y0,z0,x1,y1,z1,r,seg)=>{const v=new THREE.Vector3(x1-x0,y1-y0,z1-z0),l=v.length(),g=new THREE.CylinderGeometry(r,r,l,seg||6);g.translate(0,l/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));g.translate(x0,y0,z0);pon(k,g)};
 // tira de cuadriláteros a partir de dos polilíneas (abajo/arriba o dentro/fuera), con uv a lo largo
 const tira=(k,A0,A1,ur,vr)=>{const pos=[],uv=[];let acc=0;for(let i=0;i<A0.length-1;i++){const a=A0[i],b=A0[i+1],c=A1[i],d=A1[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]);
   const u0=acc*(ur||1),u1=(acc+l)*(ur||1);acc+=l;pos.push(...a,...b,...c,...b,...d,...c);uv.push(u0,0,u1,0,u0,vr||1,u1,0,u1,vr||1,u0,vr||1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();pon(k,g)};
 for(let j=0;j<3;j++)tira('losa',ELI.NORTE[j],ELI.NORTE[j+1],22,.36);
 // soportal de piedra con tiendas al pie de esas casas: tapa la planta que queda a ras de la losa
 {const H=.098;ELI.SOP=[];   // hasta la cornisa de los bajos de plazafach.js
  for(const pts of[[[91.99,26.702],[92.06,26.7],[92.1,26.7],[92.19,26.707],[92.29,26.72],[92.352,26.7335]],[[92.563,26.822],[92.59,26.842],[92.662,26.906],[92.69,26.94],[92.717,26.982]]].slice(0,window.LITE?2:1)){   // en el ordenador, la casa del este lleva sus bajos (plazafach.js)
   const ac=[0];for(let i=1;i<pts.length;i++)ac.push(ac[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const Lt=ac[ac.length-1],N=Math.max(2,Math.round(Lt/.05));
   const en=l=>{let i=1;while(i<ac.length-1&&ac[i]<l)i++;const f=(l-ac[i-1])/(ac[i]-ac[i-1]);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f]};
   for(let i=0;i<=N;i++){await tzCede();const a=en(Lt*i/N),b=en(Lt*Math.min(N,i+1)/N),q=i<N?b:en(Lt*(N-1)/N),sg=i<N?1:-1,dx=(q[0]-a[0])*sg,dz=(q[1]-a[1])*sg,l=Math.hypot(dx,dz),e=[dx/l,dz/l],nn=[-e[1],e[0]],ry=ang(e[0],e[1]),y=YE(tDe(a[0],a[1])),y2=YE(tDe(q[0],q[1])),yt=Math.max(y,y2)+H;
    caja('gran',a[0]+nn[0]*.02,(y+yt)/2-.004,a[1]+nn[1]*.02,.009,yt-y+.008,.009,ry);caja('granO',a[0]+nn[0]*.02,y+.003,a[1]+nn[1]*.02,.0105,.008,.0105,ry);
    if(i===N)break;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ym=(y+y2)/2,c=(o)=>[mx+nn[0]*o,mz+nn[1]*o];ELI.SOP.push([a[0],a[1],e[0],e[1],l,ym-.01,yt+.012]);
    let[x,z]=c(.005);caja('escaparate',x,ym+(H-.018)/2-.002,z,l,H-.014,.002,ry);[x,z]=c(.0068);for(const f of[-.5,-.17,.17,.5])caja('oscuro',x+e[0]*l*f*.96,ym+(H-.018)/2-.002,z+e[1]*l*f*.96,.0012,H-.014,.0016,ry);caja('granO',x,ym+.0015,z,l,.007,.003,ry);
    [x,z]=c(.02);caja('gran',x,yt-.007,z,l+.004,.014,.0085,ry);[x,z]=c(.0125);caja('gran',x,yt+.002,z,l+.006,.0045,.0275,ry);
    if(i%2===0){const g=new THREE.PlaneGeometry(l*.72,.0078);g.rotateY(Math.atan2(nn[0],nn[1]));[x,z]=c(.0246);g.translate(x,yt-.007,z);pon(['tiendaA','tiendaB','tiendaC'][(i/2)%3],g)}}}}
 await tzCede();
 // ---- 2) entrada de arriba al centro comercial: pabellón elíptico con zócalo de mosaico blanco, cúpula de vidrio
 //         con arcos de acero blanco y, en la punta este, la puerta bajo una marquesina blanca volada
 await tzCede();{const sL=.355,a=A*sL,b=B*sL,y=Y(cx,cz)+.0012,hB=.018,hC=.034,N=96,eW=.005,pA=.17;
  // zócalo (se abre en la punta este para la puerta)
  const O=[],I=[],OT=[],IT=[];await tzCede();for(let i=0;i<=N;i++){await tzCede();const ph=pA+(Math.PI*2-2*pA)*i/N,c=Math.cos(ph),s=Math.sin(ph);
   O.push([cx+a*c,y-.012,cz+b*s]);OT.push([cx+a*c,y+hB,cz+b*s]);I.push([cx+(a-eW)*c,y-.012,cz+(b-eW)*s]);IT.push([cx+(a-eW)*c,y+hB,cz+(b-eW)*s])}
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
 // ---- 7) entrada de abajo al centro comercial por Simón Bolívar (Street View, mayo de 2026)
 //  Explanada de losas a la altura de la acera de Bolivia, de fachada a fachada. Al fondo, el centro comercial en dos alturas: a
 //  pie de calle las puertas de vidrio bajo el canto de la galería; en medio la escalinata de granito con los peldaños de abajo
 //  en abanico y tres pasamanos; en la galería, pretiles de hormigón que suben con las dos escaleras laterales hasta el mirador,
 //  que queda a la cota de la plaza; en el frente del mirador, el rótulo corrido y la barandilla de tubo
 await tzCede();{const E=ELI.ESC,{d:D,n,F,W,T,kG,Yt,Yf,Yg,N1,N3,kS,uE,FR}=E,up=new THREE.Vector3(0,1,0),Ws=.054,uB=.0305,uA=.066;
  const at=(u,k)=>[F[0]+n[0]*u+D[0]*k,F[1]+n[1]*u+D[1]*k],ryD=ang(D[0],D[1]),ryN=ang(n[0],n[1]),rF=Math.atan2(-D[0],-D[1]),h1=(Yg-Yf)/N1,h3=(Yt-Yg)/N3,uP=(s,k)=>s<0?-W/2:uE(k);
  const pared=(k,u0,k0,u1,k1,yb,yt)=>{const a=at(u0,k0),b=at(u1,k1);tira(k,[[a[0],yb,a[1]],[b[0],yb,b[1]]],[[a[0],yt,a[1]],[b[0],yt,b[1]]],30,1)};
  const cartel=(k,u,kk,y,w,h,ry)=>{const g=new THREE.PlaneGeometry(w,h);g.rotateY(ry==null?rF:ry);const[x,z]=at(u,kk);g.translate(x,y,z);pon(k,g)};
  // caja en (u,k): lu a lo ancho, lk a lo largo del eje, de yb a yt
  const bloque=(k,u,kk,lu,lk,yb,yt)=>{const[x,z]=at(u,kk);caja(k,x,(yb+yt)/2,z,lu,yt-yb,lk,ryN)};
  const barandilla=(pts,h)=>{const R=pts.map(p=>new THREE.Vector3(p[0],p[2]+h,p[1]));for(let i=0;i<R.length-1;i++)barra('inox',R[i].x,R[i].y,R[i].z,R[i+1].x,R[i+1].y,R[i+1].z,.0006,6);
   for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m2=Math.max(1,Math.round(l/.012));for(let j=0;j<=m2;j++){const f=j/m2,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,y=a[2]+(b[2]-a[2])*f;barra('inox',x,y,z,x,y+h,z,.0003,4)}}};
  const pu=(u,k,y)=>{const[x,z]=at(u,k);return[x,z,y]};
  // --- explanada: arranca a la altura de la acera, punto a punto, y se aplana en unos metros
  {const KS=[kS-.012,kS,kS+.025,kS+.05,kS+.08,-.06,.012],yv=(i,j)=>{const f=Math.max(0,Math.min(1,(KS[j]-kS)/.08)),q=f*f*(3-2*f);return FR[i]+(Yf-FR[i])*q+(j?.0016:.0004)};
   for(let j=0;j<KS.length-1;j++){await tzCede();const fila=q=>FR.map((_,i)=>{const k=KS[q],u=-W/2+(uE(k)+(q<2?.016:0)+W/2)*i/(FR.length-1),[x,z]=at(u,k);return[x,q>4?Yf:yv(i,q),z]});tira('losa',fila(j),fila(j+1),16,(KS[j+1]-KS[j])*16)}}
  // --- escalinata de la explanada a la galería, con cuatro peldaños en abanico
  await tzCede();{const fan=4,kA=-N1*T;for(let i=fan;i<N1;i++)bloque('escal',0,(kA+i*T)/2,Ws,-(kA+i*T),Yf-.004,Yf+(i+1)*h1);
   for(let j=0;j<fan;j++){const yt=Yf+(j+1)*h1,g=new THREE.CylinderGeometry(1,1,yt-Yf+.004,36,1,false,Math.PI/2,Math.PI);g.scale(Ws/2+.0075*(fan-j),1,T*1.5*(fan-j)+.004);g.rotateY(Math.atan2(D[0],D[1]));const[x,z]=at(0,kA+fan*T);g.translate(x,(yt+Yf-.004)/2,z);pon('escal',g)}
   const kB=kA+fan*T,yk=k=>Yf+Math.max(0,Math.min(N1,Math.floor((k-kA)/T+1e-6)+1))*h1;
   for(const u of[-Ws/2+.002,-.008,.012,Ws/2-.002]){const a=pu(u,kB+.001,yk(kB+.001)),b=pu(u,-.002,Yg);barra('inox',a[0],a[2]+.0155,a[1],b[0],b[2]+.0155,b[1],.0007,6);for(let q=0;q<=6;q++){const k=kB+.001+(-.003-kB)*q/6,c=pu(u,k,yk(k));barra('inox',c[0],c[2],c[1],c[0],a[2]+(b[2]-a[2])*q/6+.0155,c[1],.0004,5)}}}
  // --- fachada de abajo: puertas de vidrio retranqueadas bajo el canto de la galería. La del oeste queda abierta (interior)
  const d0=-.036,d1=-.074;E.puerta=[d1,d0];
  for(const s of[-1,1]){await tzCede();const u0=s*Ws/2,uw=uP(s,0),yT=Yg-.0065;bloque('muro',(u0+s*uB)/2,.001,Math.abs(s*uB-u0)+.001,.012,Yf-.004,Yg-.001);bloque('muro',uw-s*.004,.001,.008,.012,Yf-.004,yT);
   const a=s<0?d1:s*uB,b=uw-s*.008,l=Math.abs(b-a);cartel('escaparate',(a+b)/2,.0045,(Yf+yT)/2,l,yT-Yf);const N=s<0?1:4;for(let j=0;j<=N;j++)bloque('oscuro',a+(b-a)*j/N,.004,.0012,.0014,Yf,yT);bloque('oscuro',(a+b)/2,.004,l,.0014,Yf+.031,Yf+.0322);
   if(s<0){bloque('oscuro',(d0+d1)/2,.004,d0-d1,.002,Yf+.0322,yT);cartel('entrada',(d0+d1)/2,.0026,Yf+.0357,.028,.004);
    // mientras no está montado el interior (se levanta al acercarse), el hueco de la puerta se cierra con vidrio oscuro
    const g=new THREE.PlaneGeometry(d0-d1,.0325);g.rotateY(rF);const[x,z]=at((d0+d1)/2,.012);g.translate(x,Yf+.016,z);const q=add(new THREE.Mesh(g,MT.puerta));q.userData.noLote=1;ELI.tapa=q}else cartel('entrada',(a+b)/2,.003,Yf+.0357,.028,.004)}
  // --- galería: losa con su canto de chapa oscura y los rótulos de las tiendas en el pretil
  await tzCede();{const a=[],b=[];for(const u of[-W/2,-uA,0,uA])a.push(pu(u,-.001,Yg)),b.push(pu(u,kG,Yg));a.push(pu(uE(0),-.001,Yg));b.push(pu(uE(kG),kG,Yg));tira('losa',a.map(p=>[p[0],p[2],p[1]]),b.map(p=>[p[0],p[2],p[1]]),16,.7)}
  for(const s of[-1,1]){await tzCede();const uw=uP(s,0);bloque('chapa',(s*Ws/2+uw)/2,-.0015,Math.abs(uw)-Ws/2,.007,Yg-.0066,Yg-.0008);
   // pretil de delante: sube con la escalera lateral y remata plano junto a la pared
   const pts=[[uB-.003,Yg-.001],[Math.abs(uw),Yg-.001],[Math.abs(uw),Yt+.009],[uA,Yt+.009],[uB+.002,Yg+.0125],[uB-.003,Yg+.0125]],sh=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1])));
   const g=new THREE.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:false});g.translate(0,0,s>0?-.004:0);g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(n[0]*s,0,n[1]*s),up,new THREE.Vector3(D[0]*s,0,D[1]*s)));{const[x,z]=at(0,0);g.translate(x,0,z)}pon('muro',g);
   barandilla([pu(s*(uB-.002),-.002,Yg+.0125),pu(s*(uB+.002),-.002,Yg+.0125),pu(s*uA,-.002,Yt+.009),pu(uw-s*.001,-.002,Yt+.009)],.0075);
   cartel(s>0?'rotuloA':'rotuloB',s*(uB+.0135),-.0051,Yg+.0045,.028,.0085);
   // escalera lateral, pegada al pretil, y su barandilla del lado de la galería
   const T3=(uA-uB)/N3;for(let i=0;i<N3;i++){const ua=uB+i*T3;bloque('escal',s*(ua+uA)/2,.013,uA-ua,.026,Yg-.002,Yg+(i+1)*h3)}
   barandilla([pu(s*uB,.0255,Yg+h3),pu(s*(uA-.001),.0255,Yt)],.0155);
   // descansillo de arriba, de la escalera al mirador
   {const a=[],b=[];for(const k of[0,kG+.002])a.push(pu(s*uA,k,Yt)),b.push(pu(uP(s,k),k,Yt));tira('losa',a.map(p=>[p[0],p[2],p[1]]),b.map(p=>[p[0],p[2],p[1]]),16,.3);pared('muro',s*uA,.0258,s*uA,kG,Yg-.002,Yt)}}
  // --- fondo de la galería: escaparates, pilares y, encima, el canto del mirador con el rótulo
  await tzCede();pared('muro',-uA,kG,uA,kG,Yg-.002,Yt);cartel('escaparate',0,kG-.0008,Yg+.0135,uA*2-.012,.025);for(let j=0;j<=8;j++)bloque(j%4===0?'muro':'oscuro',-uA+.006+(uA*2-.012)*j/8,kG-.0025,j%4===0?.005:.0011,j%4===0?.005:.0016,Yg,Yt-.012);
  bloque('chapa',0,kG-.006,uA*2,.013,Yt-.0135,Yt-.0115);bloque('muro',0,kG-.005,uA*2,.011,Yt-.0115,Yt+.0055);cartel('rotuloCC',0,kG-.0108,Yt-.0028,uA*2-.004,.0112);
  barandilla([pu(-uA,kG-.004,Yt+.0055),pu(uA,kG-.004,Yt+.0055)],.0105);
  // --- mirador: losa de la barandilla a la plaza
  await tzCede();{const NU=12,NK=5,L=[];for(let j=0;j<=NK;j++){const f=[];for(let i=0;i<=NU;i++){const v=i/NU;let k9=kG;{const u=-W/2+(uE(.12)+W/2)*v;while(k9<.4&&eliDentro(...at(u,k9))>1.3)k9+=.002}
     const k=kG+(k9-kG)*j/NK,u=-W/2+(uE(k)+W/2)*v,[x,z]=at(u,k),y9=YE(tDe(x,z));f.push([x,Yt+(y9-Yt)*Math.pow(j/NK,2)+.0003,z])}L.push(f)}for(let j=0;j<NK;j++)tira('losa',L[j],L[j+1],16,.35)}
  // --- paredes que no se pasan (choquefijo.js): fachada de abajo salvo la puerta, costados de la escalinata, fondo de la
  //     galería (más corto que la pared, para que se pase holgado de las escaleras laterales al mirador) y casas de los lados. No se
  //     dibujan: solo cuentan para el choque
  {const v=[],m4=(u0,k0,u1,k1)=>{const l=Math.hypot(u1-u0,k1-k0),nu=-(k1-k0)/l*.0015,nk=(u1-u0)/l*.0015,q=[[u0+nu,k0+nk],[u1+nu,k1+nk],[u1-nu,k1-nk],[u0-nu,k0-nk]].map(p=>at(p[0],p[1])),y0=Yf-.03,y1=Yt+.14;
    for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];v.push(a[0],y0,a[1],b[0],y1,b[1],b[0],y0,b[1],a[0],y0,a[1],a[0],y1,a[1],b[0],y1,b[1])}};
   m4(-W/2,-.003,d1,-.003);m4(d0,-.003,-Ws/2,-.003);m4(Ws/2,-.003,uE(0),-.003);for(const s of[-1,1])m4(s*Ws/2,-.062,s*Ws/2,0);m4(-.047,kG+.002,.047,kG+.002);m4(-W/2-.012,-.185,-W/2-.012,.12);m4(uE(-.17)+.012,-.17,uE(.13)+.012,.13);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();const o=add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false})));o.name='eliptica_pared';o.receiveShadow=false;o.userData.choca=true;o.userData.noLote=1}
  // --- explanada: farolas negras de dos brazos con banderolas, bancos y las matas junto a la escalinata
  for(const[u,k]of[[-.08,-.035],[-.08,-.115],[-.082,-.185],[.083,-.035],[.092,-.115],[.102,-.18]]){await tzCede();const[x,z]=at(u,k),y=Yf+.0016;cil('negro',x,y,z,.0016,.0012,.066,8);cil('negro',x,y,z,.003,.0026,.003,8);
   for(const o of[-1,1]){const[xa,za]=at(u+o*.0075,k);caja('negro',(x+xa)/2,y+.0615,(z+za)/2,.009,.0011,.0013,ryN);const g=new THREE.ConeGeometry(.0042,.0046,10);g.translate(xa,y+.0585,za);pon('negro',g);const l=new THREE.CylinderGeometry(.0026,.0026,.0006,8);l.translate(xa,y+.0561,za);pon('luz',l);cartel('banderola',u+o*.0078,k-.0005,y+.041,.0118,.018)}}
  for(const[u,k]of[[-.074,-.075],[.08,-.075],[.092,-.15]]){const[x,z]=at(u,k);caja('madera',x,Yf+.0082,z,.028,.0012,.0085,ryD);caja('madera',x+n[0]*Math.sign(u)*.004,Yf+.0125,z+n[1]*Math.sign(u)*.004,.028,.0055,.0009,ryD);for(const o of[-.011,.011]){const[xa,za]=at(u,k+o);caja('negro',xa,Yf+.0045,za,.0012,.0085,.008,ryD)}}
  {const rn=eliRnd(777);for(let k=0;k<7;k++){const g=new THREE.IcosahedronGeometry(.0048+rn()*.002,1);g.scale(1,.9,1);const[x,z]=at(-.0375-rn()*.006,-.012-rn()*.036);g.translate(x,Yf+.005,z);pon(k%2?'verde':'verde2',g)}}
  // --- mirador: dos farolas altas y el parterre de grava, gramíneas y olivo
  for(const s of[-1,1]){const[x,z]=at(s*.062,kG+.03);cil('gris',x,Yt,z,.0017,.0012,.085,8);for(const o of[-1,1]){const[xa,za]=at(s*.062+o*.006,kG+.03);caja('gris',(x+xa)/2,Yt+.085,(z+za)/2,.0125,.0012,.0016,ryN);const g=new THREE.CylinderGeometry(.0024,.0015,.004,10);g.translate(xa,Yt+.0825,za);pon('luz',g)}}
  await tzCede();{const[x,z]=at(-.045,.115),y=Yt-.0005,sh=new THREE.Shape();sh.absellipse(0,0,.03,.02,0,Math.PI*2);const g=new THREE.ExtrudeGeometry(sh,{depth:.0036,bevelEnabled:false,curveSegments:28});g.rotateX(-Math.PI/2);g.translate(x,y,z);pon('bordillo',g);
   const c=new THREE.CircleGeometry(1,28);c.scale(.0285,.0185,1);c.rotateX(-Math.PI/2);c.translate(x,y+.0038,z);pon('grava',c);
   const rn=eliRnd(778);for(let k=0;k<(window.LITE?10:26);k++){const an=rn()*6.28,q=.55+.4*rn(),g2=new THREE.ConeGeometry(.003,.007+rn()*.004,6);g2.translate(x+Math.cos(an)*q*.026,y+.0072,z+Math.sin(an)*q*.0165);pon(rn()<.6?'gram':'verde2',g2)}
   cil('tronco',x,y,z,.0014,.0009,.022,6);if(!arbPon(x,y+.0036,z,.0135,.04,'fr',0x7b8a63)){const g3=new THREE.IcosahedronGeometry(.012,1);g3.translate(x,y+.03,z);pon('olivo',g3)}}}
 // ---- juntar por material
 await tzCede();const SUE=[];await tzCede();for(const k of Object.keys(L)){await tzCede();const g=mergeGeometries(L[k]);if(!g){console.warn('eliptica: no junta',k);continue}g.computeBoundingSphere();const o=add(new THREE.Mesh(g,MT[k]),!['vidrio','led','tierra','cesped','losa','grava','escaparate'].includes(k));if(k==='vidrio')o.renderOrder=2;
  if(k==='escal'||k==='losa'){o.name='eliptica_'+k;SUE.push(o)}}
 await tzCede();scene.add(G);await tzCede();G.updateMatrixWorld(true);
 await tzCede();for(const o of[ELI.piso,...SUE]){await tzCede();const g=o.geometry;await tzCede();try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}await tzCede();o.updateMatrixWorld(true);if(typeof GROUND!=='undefined'&&!GROUND.includes(o))GROUND.push(o)}
 // farolas y luces de las pérgolas más fuertes de noche
 await tzCede();{const piso=ELI.piso;await tzCede();piso.onBeforeRender=()=>{let n=0;try{n=CIELO.nf||0}catch(e){}const f=THREE.MathUtils.smoothstep(n,.15,.6);MT.luz.emissiveIntensity=.3+3*f;MT.led.emissiveIntensity=.15+2.4*f}}
 await tzCede();try{eliOcultaZonas()}catch(e){console.warn('eliptica oculta',e)}
 await tzCede();ELI.listo=1}
// ---------- fin de eliptica.js
