// ---------- Samil rehecho (samilnuevo.js)
// Samil entero, de la punta norte a la boca del Lagares, comparado con la ortofoto del IGN (PNOA) y OpenStreetMap (geometría propia).
// Antes el paseo iba pegado al agua, en medio de la arena, y todo lo de detrás (aparcamientos con coches, palmeras, setos y el
// pinar) quedaba plantado en la playa. Ahora, como en la de verdad:
//  · arena limpia de unos 32 m desde la orilla: ni coches ni árboles (se quitan los del mapa y los del pinar que llegan tarde);
//    solo pasarelas de madera, torres de socorrista, redes de vóley, duchas, papeleras, sombrillas y hamacas;
//  · el paseo detrás de la arena: losas con cenefa, balaustrada blanca con pilastras y huecos en las bajadas, farolas de dos
//    brazos, bancos hacia el mar y papeleras;
//  · detrás, hasta la avenida, césped continuo en vez de arena, con sendas de losa que salen a la avenida: piscina ovalada larga, zona de
//    juegos, gimnasio al aire libre, plaza de la cancha de basket, jardín de palmeras alrededor de la piscina del sur, kioscos de
//    madera y dos restaurantes de teja con terraza donde había dos bloques grises;
//  · fuera el bloque blanco enorme del catastro que tapaba el aparcamiento del sur; las piscinas pintadas llevan agua de verdad;
//  · los bañistas (playasol.js) ya no se ponen detrás del paseo (smnNoArena).
// Sustituye a samCrea/samTrasPaseo, que quedan para comparar con ?samilnuevo=0. Estado en window.__SMN.
const SMN={off:/[?&]samilnuevo=0/.test(location.search)||!!window.__SMN_OFF,C:null,A:.45,W:.11,oc:0};window.__SMN=SMN;
// por fila: [x de la orilla, z, x donde acaba la arena y empieza el paseo]
function smnLinea(){if(SMN.C)return SMN.C;if(!MAPA)return null;const t=(x,y)=>cell(x,y).t,C=[];
 for(let y=SAM.Y0;y<=SAM.Y1;y+=.08){let xc=null;for(let x=12;x<34;x+=.02)if(t(x,y)!==0){xc=x;break}if(xc==null)continue;let xr=99;for(let x=xc+.3;x<xc+1.4;x+=.02)if(t(x,y)===2){xr=x;break}C.push([xc,y,Math.min(xc+SMN.A,xr-SMN.W-(y>63.6&&y<64.95?.53:.06))])}
 if(C.length<20)return null;for(let it=0;it<14;it++)for(let i=1;i<C.length-1;i++){if(it<4)C[i][0]=(C[i-1][0]+2*C[i][0]+C[i+1][0])/4;C[i][2]=(C[i-1][2]+2*C[i][2]+C[i+1][2])/4}
 return SMN.C=C}
const smnEn=(k,z)=>{const C=SMN.C,f=Math.max(0,Math.min(C.length-1.001,(z-C[0][1])/.08)),i=Math.floor(f);return C[i][k]+(C[i+1][k]-C[i][k])*(f-i)};
// true si ahí no va gente en toalla: del paseo hacia dentro
function smnNoArena(x,z){if(SMN.off||z<54.8||z>75||x<18||x>34)return false;const C=smnLinea();return !!C&&x>smnEn(2,z)-.02&&(z>C[0][1]-.3||x>27.6)&&(z<C[C.length-1][1]||x>25)}
async function smnCrea(){const C=smnLinea();if(!C)return samCrea();const n=C.length,LT=!!window.LITE,G=new THREE.Group();G.name='samil';SAM.C=C;SAM.oc=0;SAM.pisc=null;
 const respira=()=>new Promise(r=>setTimeout(r,0)),Z0=C[0][1],Z1=C[n-1][1],W=SMN.W,X=z=>smnEn(2,z),O=z=>smnEn(0,z),gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=17;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 // giro de la costa en z: ángulo para rotateY que lleva x local hacia la avenida y z local a lo largo de la playa (hacia el sur)
 const giro=z=>Math.atan2(X(Math.min(Z1,z+.25))-X(Math.max(Z0,z-.25)),Math.min(Z1,z+.25)-Math.max(Z0,z-.25));
 const L=(z,u,v=0)=>{const a=giro(z),x=X(z);return[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o)),PO=k=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k});
 const BLA=M(0xf3f1ea,{roughness:.65}),PIE=M(0xcfc6b4,{roughness:.9}),MAD=M(0x9c7248,{roughness:.85}),MADO=M(0x6d4c30,{roughness:.85}),HIE=M(0x2c3036,{metalness:.5,roughness:.45}),INOX=M(0xb9bfc4,{metalness:.7,roughness:.3}),
  LUZ=M(0xfff2cc,{emissive:0xffd88a,emissiveIntensity:.8}),ROJ=M(0xc93a2e),AMA=M(0xecbe35),AZU=M(0x2f74bd),VER=M(0x3f9a5c),NAR=M(0xe58431),TEJ=M(0xb4593a,{roughness:.9}),VID=M(0x25343d,{roughness:.12,metalness:.35}),RED=M(0xf5f5f5),
  SETO=arbSeto(M(0x36692f,{roughness:1})),LOSA=M(0xd6cebd,{roughness:.92,...PO(3)}),GOMA=M(0xb5654a,{roughness:1,...PO(4)}),GOMB=M(0x4f86b0,{roughness:1,...PO(5)}),GOMC=M(0xd9b04c,{roughness:1,...PO(5)});
 const PARTS=new Map(),PLAYA=new Map(),prep=g=>{g=g.index?g.toNonIndexed():g.clone();for(const k of['uv','uv1'])if(g.attributes[k])g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();return g},
  add=(g,m,x,y,z,a=0,D=PARTS)=>{g=prep(g);if(a)g.rotateY(a);g.translate(x,y,z);const k=m;if(!D.has(k))D.set(k,[]);D.get(k).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 // ---------- limpieza: árboles, sombras de árbol, setos, farolas y matas del mapa ----------
 const mm=new THREE.Matrix4(),Pz=[];   // Pz: rectángulos sin árboles detrás del paseo [x, z, giro, medio ancho, medio largo]
 const enPz=(x,z)=>Pz.some(([cx,cz,a,w,l])=>{const dx=x-cx,dz=z-cz;return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<l});
 const quita=(x,z,disco)=>{if(z<Z0-.35||z>Z1+.25)return false;const xe=X(z);if(disco&&x>O(z)-.3&&x<xe+W+1.2)return true;if(x>O(z)-.3&&x<xe+W+.035)return true;if(x<xe+W+1.1&&enPz(x,z))return true;return false};
 const limpia=()=>{let k=0;scene.traverse(o=>{if(!o.isInstancedMesh||o.name==='copas_cerca'||(o.userData.arrB&&o.name!=='copas_barrio')||!(/^(arboles|bosque|farolas|charcos|copas_barrio)$/.test(o.name)||o.userData.arr||o.userData.arrE)||o.userData.smn)return;o.updateWorldMatrix(true,false);const w=o.matrixWorld.elements,a=o.instanceMatrix.array;let ch=false;
   for(let i=0,N=o.instanceMatrix.count;i<N;i++){const q=i*16;if(a[q]===0&&a[q+2]===0&&a[q+5]===0&&a[q+9]===0&&a[q+10]===0)continue;const x=a[q+12]*w[0]+a[q+14]*w[8]+w[12],z=a[q+12]*w[2]+a[q+14]*w[10]+w[14];if(!quita(x,z,o.geometry.type==='CircleGeometry'))continue;if(o.name==='copas_barrio'&&SMN.mios.has(x.toFixed(2)+','+z.toFixed(2)))continue;for(const j of[0,1,2,4,5,6,8,9,10])a[q+j]=0;ch=true;k++}
   if(ch)o.instanceMatrix.needsUpdate=true});SMN.oc+=k;SAM.oc=SMN.oc;return k};SMN.mios=new Set();
 const arbol=(x,z,r,h,e)=>{const y=gy(x,z);SMN.mios.add(x.toFixed(2)+','+z.toFixed(2));if(arbPon(x,y,z,r,h,e))return;add(cil(.002,.003,h*.8,5),MADO,x,y+h*.4,z);add(e==='pa'?new THREE.ConeGeometry(r,.012,7):new THREE.IcosahedronGeometry(r*.8,0),SETO,x,y+h*.85,z)};
 // ---------- fuera los bloques del catastro: dos grises detrás del paseo y el blanco enorme sobre el aparcamiento ----------
 const POL=[[[27.03,56.7],[27.57,56.7],[27.57,57.22],[27.03,57.22]],[[27.42,62.6],[27.92,62.6],[27.92,63.24],[27.42,63.24]],[[25.93,67.4],[26.66,67.55],[26.12,69.56],[25.12,69.4]]];
 const enPol=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
 const zr=ZROOTS.find(q=>q.root&&q.root.name==='samil'&&q.root.parent);
 if(zr){const v=[0,1,2].map(()=>new THREE.Vector3()),bb=new THREE.Box3();let k=0;zr.root.updateMatrixWorld(true);
  zr.root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|piezas|tejado|zocalo)/.test(o.name))return;const g=o.geometry,ix=g.index,p=g.attributes.position;if(!p)return;if(!g.boundingBox)g.computeBoundingBox();bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(bb.max.x<25||bb.min.x>28||bb.max.z<56.6||bb.min.z>69.7)return;
   let ch=0;const I=j=>ix?ix.getX(j):j,N=ix?ix.count:p.count;for(let i=0;i+2<N;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,I(i+j)).applyMatrix4(o.matrixWorld);if(!POL.some(P=>v.every(q=>enPol(P,q.x,q.z))))continue;const i0=I(i);if(ix){ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])p.setXYZ(j,p.getX(i),p.getY(i),p.getZ(i));ch++}
   if(ch){if(ix)ix.needsUpdate=true;else p.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});SMN.bloques=k}
 await respira();
 // ---------- terreno detrás del paseo: hasta la acera o la calzada, sin arena ----------
 const RC=new THREE.Raycaster();RC.firstHitOnly=true;const org=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0),GRD=GROUND.filter(o=>{if(!o.geometry)return false;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);return b.max.x>22&&b.min.x<30&&b.max.z>54&&b.min.z<74});
 const pisoN=(x,z)=>{RC.set(org.set(x,5,z),dn);RC.far=9;const h=RC.intersectObjects(GRD,false);let b=null;for(const q of h)if(!b||q.point.y>b.point.y)b=q;return b?b.object.name:''};
 const duro=(x,z)=>cell(x,z).t===2||/^(calzada|aceras|lineas|bordillo)/.test(pisoN(x,z));
 const ZF=[],DZ=.05;for(let z=Z0,k=0;z<=Z1+1e-6;z+=DZ,k++){const x0=X(z)+W;let x1=x0+1.5;for(let x=x0+.02;x<x0+1.5;x+=.03)if(duro(x,z)){let a=x-.03,b=x;for(let q=0;q<4;q++){const m=(a+b)/2;if(duro(m,z))b=m;else a=m}x1=a;break}ZF.push([x0,Math.max(x0+.01,x1),z]);if(k%25===24)await respira()}
 // un pico suelto (un trozo de acera suelto) no deja un diente en el césped
 for(let i=1;i<ZF.length-1;i++){const m=Math.min(ZF[i-1][1],ZF[i+1][1]);if(ZF[i][1]<m-.1)ZF[i][1]=(ZF[i-1][1]+ZF[i+1][1])/2;else if(ZF[i][1]>Math.max(ZF[i-1][1],ZF[i+1][1])+.1)ZF[i][1]=Math.max(ZF[i-1][1],ZF[i+1][1])}
 SMN.ZF=ZF;
 // la senda blanca del catastro que cruzaba esa franja (se quedan las piscinas con su andén)
 if(zr){const KE=[[27.44,60,.2,.45],[27.69,61.99,.3,.36],[24.86,70.62,.3,.42]],v=new THREE.Vector3(),bb=new THREE.Box3();let k=0;zr.root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^piezas/.test(o.name))return;const g=o.geometry,ix=g.index,p=g.attributes.position;if(!g.boundingBox)g.computeBoundingBox();bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(bb.max.x<23||bb.min.x>28.4||bb.max.z<Z0||bb.min.z>Z1)return;
   let ch=0;const I=j=>ix?ix.getX(j):j,N=ix?ix.count:p.count;for(let i=0;i+2<N;i+=3){let x=0,z=0;for(let j=0;j<3;j++){v.fromBufferAttribute(p,I(i+j)).applyMatrix4(o.matrixWorld);x+=v.x/3;z+=v.z/3}if(z<Z0||z>Z1||x<O(z)||x>ZF[Math.max(0,Math.min(ZF.length-1,Math.round((z-Z0)/DZ)))][1]||KE.some(([a,b,w,l])=>Math.abs(x-a)<w&&Math.abs(z-b)<l))continue;const i0=I(i);if(ix){ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])p.setXYZ(j,p.getX(i),p.getY(i),p.getZ(i));ch++}
   if(ch){if(ix)ix.needsUpdate=true;else p.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});SMN.senda=k}
const fila=z=>ZF[Math.max(0,Math.min(ZF.length-1,Math.round((z-Z0)/DZ)))];
 {const pos=[],col=[],idx=[],NX=LT?7:14,nA=(x,z)=>{const h=(a,b)=>Math.abs(Math.sin(a*127.1+b*311.7)*43758.5453)%1,i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
  const c=new THREE.Color(),a=new THREE.Color(0x4a6b30),b=new THREE.Color(0x708848);
  for(let i=0;i<ZF.length;i++){const[x0,x1,z]=ZF[i];for(let k=0;k<=NX;k++){const x=x0-.004+(x1-x0+.004)*k/NX;pos.push(x,gy(x,z)+.0045,z);c.copy(a).lerp(b,.25+.6*(nA(x*3.1,z*3.1)*.6+nA(x*11,z*11)*.4));col.push(c.r,c.g,c.b);if(i&&k){const q=i*(NX+1)+k;idx.push(q-NX-2,q-1,q-NX-1,q-NX-1,q-1,q)}}if(i%40===39)await respira()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,...PO(2)}));m.name='samil_cesped';m.receiveShadow=true;m.userData.noLote=1;G.add(m)}
 // cinta de losa pegada al suelo
 const cinta=(pts,w,mat,h=.0066)=>{const p=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,v=(x,z)=>[x,gy(x,z)+h,z],A=v(a[0]+nx,a[1]+nz),B=v(a[0]-nx,a[1]-nz),c=v(b[0]+nx,b[1]+nz),d=v(b[0]-nx,b[1]-nz);p.push(...A,...c,...B,...B,...c,...d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();add(g,mat,0,0,0)};
 // plataforma nivelada en coordenadas de la playa: centro (z, u), ancho wu hacia la avenida y largo wv; devuelve su cota
 const plat=(z,u,wu,wv,mat,alto=.004)=>{let y=-9;for(const a of[-.5,0,.5])for(const b of[-.5,-.25,0,.25,.5]){const[x,q]=L(z,u+a*wu,b*wv);y=Math.max(y,gy(x,q))}const[x,q]=L(z,u);add(cub(wu,.03,wv),mat,x,y+alto-.015,q,giro(z));Pz.push([x,q,giro(z),wu/2+.025,wv/2+.025]);return y+alto};
 // ---------- paseo ----------
 {const cv=document.createElement('canvas');cv.width=128;cv.height=256;const c=cv.getContext('2d');c.fillStyle='#d9d0bf';c.fillRect(0,0,128,256);
  for(let j=0;j<16;j++)for(let i=0;i<8;i++){const v=(Math.abs(Math.sin(i*12.9+j*78.2)*43758)%1-.5)*14;c.fillStyle=`rgb(${217+v|0},${207+v|0},${189+v|0})`;c.fillRect(i*16+1,j*16+1,14,14)}
  c.fillStyle='#a9705a';c.fillRect(10,0,6,256);c.fillRect(112,0,6,256);for(const y of[0,128]){c.fillRect(16,y,96,7)}c.fillStyle='#8d8578';for(let j=0;j<16;j++)c.fillRect(0,j*16,128,1);
  const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const pos=[],uv=[],idx=[];let s=0;for(let i=0;i<n;i++){const z=C[i][1];if(i)s+=Math.hypot(C[i][0+2]-C[i-1][2],.08);for(let k=0;k<=3;k++){const[x,q]=[C[i][2]+W*k/3,z];pos.push(x,gy(x,q)+.006,q);uv.push(k/3,s/.2);if(i&&k){const q_=i*4+k;idx.push(q_-5,q_-1,q_-4,q_-4,q_-1,q_)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:.9,...PO(3)}));m.name='samil_paseo';m.receiveShadow=true;m.userData.noLote=1;G.add(m)}
 const baja=i=>i%14===6;   // bajadas a la arena
 for(let i=0;i<n-1;i++){const[,z,x]=C[i],[,z2,x2]=C[i+1],y=gy(x,z),y2=gy(x2,z2),dl=Math.hypot(x2-x,z2-z),a=Math.atan2(x2-x,z2-z),mx=(x+x2)/2,mz=(z+z2)/2,my=(y+y2)/2;
  const inc=g=>{g.rotateX(-Math.atan2(y2-y,dl));return g};
  // bordillo hacia el césped
  add(inc(cub(.004,.005,dl)),PIE,mx+W,(gy(x+W,z)+gy(x2+W,z2))/2+.005,mz,a);
  // balaustrada: zócalo, balaustres, pasamanos y pilastra
  add(cub(.007,.03,.007),BLA,x,y+.013,z);add(cub(.009,.003,.009),BLA,x,y+.029,z);
  if(!baja(i)){add(inc(cub(.0055,.008,dl)),BLA,mx,my+.006,mz,a);add(inc(cub(.0055,.003,dl)),BLA,mx,my+.0245,mz,a);const nb=LT?3:8;for(let k=1;k<nb;k++){const f=k/nb;add(LT?cub(.002,.014,.0045):cil(.0012,.0017,.014,5),BLA,x+(x2-x)*f,y+(y2-y)*f+.017,z+(z2-z)*f)}}
  if(i%5===1){// farola de dos brazos
   const u=W-.014,[lx,lz]=[x+u,z],ly=gy(lx,lz);add(cil(.0011,.0018,.1,7),HIE,lx,ly+.05,lz);add(cub(.05,.0016,.0016),HIE,lx,ly+.098,lz,0);for(const s of[-1,1]){add(cub(.013,.002,.005),HIE,lx+s*.026,ly+.098,lz);add(cub(.011,.0008,.004),LUZ,lx+s*.026,ly+.0967,lz)}add(cil(.003,.0035,.005,8),HIE,lx,ly+.008,lz)}
  if(i%5===3){// banco mirando al mar y papelera
   const bx=x+W-.02,by=gy(bx,z)+.006;for(const s of[-1,1])add(cub(.008,.009,.002),PIE,bx,by+.0045,z+s*.014);for(let k=0;k<3;k++)add(cub(.0026,.0012,.036),MAD,bx-.0032+k*.0032,by+.0098,z);for(let k=0;k<2;k++)add(cub(.001,.0028,.036),MAD,bx+.0052,by+.0135+k*.0042,z);add(cil(.0028,.0024,.011,8),HIE,bx,by+.0055,z+.026)}}
 await respira();
 // ---------- arena ----------
 const COL=[ROJ,AMA,AZU,VER,NAR];
 for(let i=2;i<n-3;i++){const[xc,z,xe]=C[i],an=xe-xc;
  if(baja(i)){const zz=z+.04;for(let x=xe-.005;x>xc+.1;x-=.0125)add(cub(.0112,.0016,.026),MAD,x,gy(x,zz)+.0022,zz);for(const s of[-1,1])add(cub(.0015,.02,.0015),MADO,xe-.012,gy(xe-.012,zz)+.01,zz+s*.016);
   // ducha y lavapiés junto a la bajada
   const x=xe-.03,q=zz+.045,y=gy(x,q);add(cub(.024,.002,.024),PIE,x,y+.001,q);add(cil(.0011,.0011,.056,6),INOX,x,y+.028,q);for(const s of[-1,1])add(cub(.009,.001,.0016),INOX,x+s*.004,y+.055,q);
   for(const[k,mt]of[[0,AMA],[1,AZU],[2,VER]])add(cil(.0032,.0028,.013,8),mt,x,gy(x,zz-.04)+.0065,zz-.036-k*.0085)}
  if(i%42===22){// torre de socorrista
   const x=xc+an*.42,y=gy(x,z);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])add(cil(.001,.0013,.05,6),BLA,x+a*.01,y+.025,z+b*.01);add(cub(.026,.002,.026),MAD,x,y+.05,z);for(const[dx,dz,w,l]of[[0,.0125,.026,.001],[0,-.0125,.026,.001],[-.0125,0,.001,.026]]){add(cub(w,.0015,l),BLA,x+dx,y+.064,z+dz);add(cub(w,.006,l),AMA,x+dx,y+.057,z+dz)}
   for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])add(cil(.0007,.0007,.046,5),BLA,x+a*.0115,y+.073,z+b*.0115);const te=new THREE.ConeGeometry(.024,.012,4);te.rotateY(Math.PI/4);add(te,ROJ,x,y+.101,z);
   for(let k=0;k<7;k++)add(cub(.0045,.0012,.014),MAD,x+.014+k*.0042,y+.048-k*.0068,z);add(cil(.0007,.0007,.07,5),BLA,x-.01,y+.13,z);add(cub(.0006,.012,.02),VER,x-.01,y+.157,z+.0105);add(new THREE.TorusGeometry(.005,.0014,5,12),NAR,x-.014,y+.03,z,Math.PI/2)}
  if(i%36===12){// vóley playa: postes, red y líneas
   const x=xc+an*.68,y=gy(x,z);for(const s of[-1,1]){add(cil(.0011,.0011,.062,6),AZU,x+s*.066,y+.031,z);add(cub(.0016,.0006,.23),AZU,x+s*.056,gy(x+s*.056,z)+.0012,z);add(cub(.112,.0006,.0016),AZU,x,y+.0012,z+s*.115)}add(cub(.13,.0016,.0008),BLA,x,y+.059,z);add(cub(.13,.0012,.0008),BLA,x,y+.036,z);for(let k=0;k<=(LT?6:16);k++)add(cub(.0005,.022,.0005),RED,x-.065+k*.13/(LT?6:16),y+.0475,z)}
  // sombrillas de alquiler con sus dos hamacas, en hilera, cerca del paseo
  if(i%14>8&&i%14<13&&i%36>14)for(let k=0;k<2;k++){const x=xe-.11-k*.075,y=gy(x,z),cm=COL[Math.floor(i/14)%5];add(cil(.0008,.0008,.055,5),BLA,x,y+.0275,z,0,PLAYA);add(new THREE.ConeGeometry(.032,.011,10,1,true),cm,x,y+.0575,z,0,PLAYA);add(cil(.0012,.0004,.003,5),cm,x,y+.0645,z,0,PLAYA);
   for(const s of[-1,1]){const hz=z+s*.0135;add(cub(.03,.0016,.013),BLA,x-.004,y+.0075,hz,0,PLAYA);const r=cub(.018,.0016,.013);r.rotateZ(.75);add(r,BLA,x+.0165,y+.0135,hz,0,PLAYA);for(const q of[-.015,.008])add(cub(.0012,.007,.011),BLA,x+q,y+.0035,hz,0,PLAYA)}}
  if(i%14===0)await respira()}
 // ---------- piscina ovalada larga (norte) ----------
 {const z=58.3,u=W+.2,y=plat(z,u,.34,1.42,LOSA),[cx,cz]=L(z,u),a=giro(z),ov=(w,l)=>{const s=new THREE.Shape(),r=w/2,h=l/2-r;s.moveTo(-r,-h);s.absarc(0,-h,r,Math.PI,2*Math.PI,false);s.lineTo(r,h);s.absarc(0,h,r,0,Math.PI,false);s.lineTo(-r,-h);return s};
  const pl=s=>{const g=new THREE.ShapeGeometry(s,14);g.rotateX(-Math.PI/2);return g};const bo=ov(.236,1.236);bo.holes.push(ov(.22,1.22));const gb=new THREE.ExtrudeGeometry(bo,{depth:.004,bevelEnabled:false,curveSegments:14});gb.rotateX(-Math.PI/2);add(gb,BLA,cx,y,cz,a);
  const g=pl(ov(.221,1.221));g.rotateY(a);g.translate(cx,y+.0022,cz);const m=new THREE.Mesh(g,M(0x4eaae1,{roughness:.15}));m.name='agua_piscina_samil_n';m.userData.noLote=1;G.add(m);if(!window.__AGV.off)aguaPisc(m);
  for(const s of[-1,1])for(let k=0;k<9;k++){const[x,q]=L(z,u+s*.143,-.52+k*.13);if(k%3===1){add(cil(.0008,.0008,.05,5),BLA,x,y+.025,q);add(new THREE.ConeGeometry(.026,.01,10,1,true),k%2?AZU:BLA,x,y+.052,q)}add(cub(.028,.0015,.012),BLA,x,y+.006,q,a);const r=cub(.012,.0015,.012);r.rotateZ(-s*.0+.7);add(r,BLA,x+.015,y+.01,q,a)}
  for(const v of[-.35,.35]){const[x,q]=L(z,u-.115,v);for(const s of[-1,1]){const t=new THREE.TorusGeometry(.007,.0006,5,10,Math.PI);add(t,INOX,x,y+.003,q+s*.004,a)}}
  {const[x,q]=L(z,u+.14,.62);add(cil(.0008,.0008,.03,5),BLA,x,y+.015,q);add(cub(.012,.002,.012),MAD,x,y+.026,q)}}
 // ---------- restaurantes de teja con terraza y kioscos ----------
 const tejado=(w,l,h)=>{const e=Math.min(w,l)*.5,g=new THREE.BufferGeometry(),a=[-w/2,0,-l/2],b=[w/2,0,-l/2],c=[w/2,0,l/2],d=[-w/2,0,l/2],r=[0,h,-l/2+e],s=[0,h,l/2-e];g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...r,...b,...b,...r,...s,...b,...s,...c,...c,...s,...d,...d,...s,...r,...d,...r,...a],3));g.computeVertexNormals();return g};
 const restaurante=(z,u,w,l)=>{const y=plat(z,u-.05,w+.2,l+.06,LOSA),[x,q]=L(z,u),a=giro(z),en=(du,dv)=>L(z,u+du,dv),h=.085;add(cub(w,h,l),BLA,x,y+h/2,q,a);add(cub(w+.004,.012,l+.004),PIE,x,y+.006,q,a);
  {const te=tejado(w+.03,l+.03,.045);add(te,TEJ,x,y+h,q,a);add(cub(w+.03,.003,l+.03),MADO,x,y+h-.001,q,a)}
  const nv=Math.round(l/.055);for(let k=0;k<nv;k++){const v=(k+.5)/nv*l-l/2;for(const s of[-1,1]){const[vx,vq]=en(s*(w/2+.0006),v);add(cub(.002,.052,.04),VID,vx,y+.04,vq,a);add(cub(.003,.052,.0018),MADO,vx,y+.04,vq,a);add(cub(.003,.002,.044),MADO,vx,y+.067,vq,a)}}
  // terraza hacia el paseo: pérgola de madera, mesas y sillas
  for(let k=0;k<=5;k++){const v=(k/5-.5)*l*.94;for(const d of[.012,.13]){const[px,pq]=en(-w/2-d,v);add(cub(.0025,.06,.0025),MAD,px,y+.03,pq,a)}const[vx,vq]=en(-w/2-.071,v);add(cub(.135,.003,.0025),MAD,vx,y+.061,vq,a)}
  for(let k=0;k<7;k++){const[vx,vq]=en(-w/2-.012-k*.0197,0);add(cub(.004,.0015,l*.97),BLA,vx,y+.0635,vq,a)}
  for(let i=0;i<2;i++)for(let k=0;k<5;k++){const[mx,mq]=en(-w/2-.04-i*.055,(k/4-.5)*l*.8);add(cil(.0085,.0085,.0012,12),BLA,mx,y+.0185,mq);add(cil(.0008,.003,.018,6),HIE,mx,y+.009,mq);for(let r=0;r<4;r++){const g=r*Math.PI/2+.4,sx=mx+Math.cos(g)*.0145,sq=mq+Math.sin(g)*.0145;add(cub(.007,.0012,.007),MADO,sx,y+.011,sq,-g);add(cub(.001,.011,.007),MADO,sx+Math.cos(g)*.0035,y+.0165,sq+Math.sin(g)*.0035,-g);if(!LT)for(const s of[-1,1])add(cub(.006,.011,.0008),MADO,sx,y+.0055,sq+s*.0025,-g)}}
  const[cx,cq]=en(w*.2,l*.25);add(cub(.014,.03,.014),BLA,cx,y+h+.035,cq,a)};
 restaurante(56.96,W+.32,.24,.42);restaurante(62.93,W+.37,.2,.44);
 const kiosco=(z,cm)=>{const u=W+.055,y=plat(z,u,.09,.12,LOSA),[x,q]=L(z,u+.008),a=giro(z);add(cub(.05,.052,.075),MAD,x,y+.026,q,a);for(let k=0;k<5;k++)add(cub(.0508,.0008,.0758),MADO,x,y+.008+k*.01,q,a);const[f,fq]=L(z,u-.0175);add(cub(.002,.022,.058),VID,f,y+.034,fq,a);const[b,bq]=L(z,u-.024);add(cub(.014,.002,.062),BLA,b,y+.022,bq,a);
  for(let k=0;k<6;k++){const[t,tq]=L(z,u-.032,(k-2.5)*.0125),g=cub(.03,.0012,.0125);g.rotateZ(.38);add(g,k%2?BLA:cm,t,y+.05,tq,a)}add(cub(.06,.004,.085),BLA,x,y+.054,q,a)};
 kiosco(55.95,ROJ);kiosco(59.35,AZU);kiosco(61.05,AMA);kiosco(65.75,VER);kiosco(67.6,ROJ);kiosco(69.4,AZU);kiosco(71.75,NAR);
 // ---------- zona de juegos ----------
 {const z=60.72,u=W+.27,y=plat(z,u,.3,.34,GOMA),a=giro(z),p=(du,dv)=>L(z,u+du,dv),disco=(du,dv,r,m)=>{const[x,q]=p(du,dv),g=new THREE.CircleGeometry(r,20);g.rotateX(-Math.PI/2);add(g,m,x,y+.0012,q)};disco(-.07,-.08,.06,GOMB);disco(.07,.09,.065,GOMC);disco(.08,-.1,.045,GOMB);
  // torre con tobogán
  {const[x,q]=p(-.07,-.08);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])add(cub(.003,.075,.003),AZU,x+i*.014,y+.0375,q+j*.014);add(cub(.031,.002,.031),MAD,x,y+.036,q);for(const s of[-1,1])add(cub(.031,.012,.0015),AMA,x,y+.044,q+s*.0145);const te=new THREE.ConeGeometry(.027,.02,4);te.rotateY(Math.PI/4);add(te,ROJ,x,y+.085,q);const ra=cub(.066,.0015,.015);ra.rotateZ(-.56);add(ra,ROJ,x+.043,y+.02,q);for(const s of[-1,1]){const rb=cub(.066,.005,.0012);rb.rotateZ(-.56);add(rb,ROJ,x+.043,y+.0222,q+s*.0078)}for(let k=0;k<5;k++)add(cub(.001,.0012,.016),VER,x-.0165,y+.007+k*.007,q)}
  // columpios
  {const[x,q]=p(.07,.09);for(const s of[-1,1])for(const t of[-1,1]){const g=cil(.0013,.0013,.06,6);g.rotateX(t*.32);add(g,VER,x+s*.045,y+.028,q-t*.009)}add(cub(.094,.0025,.0025),VER,x,y+.056,q);for(const s of[-1,1]){for(const t of[-1,1])add(cub(.0005,.042,.0005),HIE,x+s*.022+t*.005,y+.034,q);add(cub(.012,.0015,.006),HIE,x+s*.022,y+.013,q)}}
  // cúpula de cuerdas
  {const[x,q]=p(.08,-.1),g=new THREE.IcosahedronGeometry(.036,1),e=new THREE.EdgesGeometry(g,1).attributes.position;for(let i=0;i<e.count;i+=2){const A=new THREE.Vector3().fromBufferAttribute(e,i),B=new THREE.Vector3().fromBufferAttribute(e,i+1);if(A.y<-.012||B.y<-.012)continue;const d=B.clone().sub(A),c=cil(.0009,.0009,d.length(),4);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()));A.add(B).multiplyScalar(.5);c.translate(A.x,A.y,A.z);add(c,ROJ,x,y+.013,q)}}
  for(const[du,dv,m]of[[-.09,.06,AMA],[-.05,.09,NAR]]){const[x,q]=p(du,dv);add(cil(.002,.002,.009,6),HIE,x,y+.0045,q);add(cub(.016,.007,.005),m,x,y+.0125,q);add(cub(.004,.008,.004),m,x+.007,y+.018,q)}
  // valla de colores
  const vc=[ROJ,AMA,VER,AZU];for(const s of[-1,1]){for(let k=0;k<=(LT?10:22);k++){const N=LT?10:22,[x,q]=p((k/N-.5)*.3,s*.17);add(cub(.004,.02,.0012),vc[k%4],x,y+.01,q,a)}for(let k=0;k<=(LT?10:24);k++){const N=LT?10:24,v=(k/N-.5)*.34;if(s<0&&Math.abs(v)<.03)continue;const[x,q]=p(s*.15,v);add(cub(.0012,.02,.004),vc[k%4],x,y+.01,q,a)}}}
 // ---------- gimnasio al aire libre ----------
 {const z=65.55,u=W+.17,y=plat(z,u,.16,.3,GOMB);for(let k=0;k<4;k++){const v=-.11+k*.07,A=L(z,u-.05,v),B=L(z,u+.05,v),h=.05+.01*(k%2);for(const[x,q]of[A,B])add(cil(.0014,.0014,h,6),HIE,x,y+h/2,q);const g=cub(Math.hypot(B[0]-A[0],B[1]-A[1]),.0014,.0014);add(g,k%2?AMA:ROJ,(A[0]+B[0])/2,y+h-.002,(A[1]+B[1])/2,giro(z))}}
 // ---------- cancha de basket (basket.js) y su plaza ----------
 try{const F=[];for(const[x0,x1,z]of ZF)F.push(x1-x0>.2?[x0+.02,Math.max(x0+.42,x1-.01),z]:null);SAM.bk=bkSitio(F)}catch(e){SAM.bk=null}
 if(SAM.bk){const B=SAM.bk,a=giro(B.cy);Pz.push([B.cx,B.cy,a,B.hw+.05,B.hl+.05]);let p=[];for(let v=-B.hl-.04;v<B.hl+.04;v+=.04)p.push([B.cx+B.ex[0]*v,B.cy+B.ex[1]*v]);cinta(p,2*B.hw+.03,LOSA,.0056)}
 // ---------- sendas de la avenida al paseo ----------
 for(const z of[55.75,56.6,57.42,59.18,60.45,61.6,63.32,65.3,66.4,67.35,68.6,69.9,71.35,72.1]){if(z>Z1)continue;const[x0,x1]=fila(z);if(x1-x0<.08)continue;const P=[];for(let k=0;k<=16;k++)P.push([x0-.002+(x1-x0+.002)*k/16,z]);cinta(P,.034,LOSA);const m=(x0+x1)/2;Pz.push([m,z,0,(x1-x0)/2,.03])}
 // ---------- jardín: hileras de árboles y palmeras, setos y farolas bajas ----------
 {const pz=[];for(const p of[[27.44,60.0,.12,.4],[27.69,61.99,.26,.32],[24.86,70.62,.3,.42]])pz.push(p);
  const libre=(x,z,m=.05)=>!pz.some(([a,b,w,l])=>Math.abs(x-a)<w+m&&Math.abs(z-b)<l+m)&&!enPz(x,z)&&!duro(x+m*.6,z)&&cell(x,z).t===1;let k=0;
  for(let z=Z0+.1;z<Z1;z+=.17,k++){const[x0,x1]=fila(z),an=x1-x0;if(an<.1)continue;
   // palmeras en hilera tras el paseo
   if(k%2===0&&libre(x0+.045,z,.02))arbol(x0+.045,z,.036,.095+rn()*.03,'pa');
   if(z>69.6&&z<71.6){for(let x=x0+.18;x<x1-.06;x+=.17){const q=z+(rn()-.5)*.05;if(libre(x,q))arbol(x,q,.036,.085+rn()*.04,'pa')}}
   else if(z>65.2){for(let x=x0+.24;x<x1-.08;x+=.24){const px=x+(rn()-.5)*.08,q=z+(rn()-.5)*.08;if(rn()<.72&&libre(px,q))arbol(px,q,.045+rn()*.014,.12+rn()*.04,rn()<.3?'pi':'fr')}}}
  // seto bajo recortado al borde del césped, con huecos en las sendas
  for(let z=Z0+.05;z<Z1-.05;z+=.1){const[x0,x1]=fila(z),x=x0+.014;if(x1-x0<.12||enPz(x,z)||(SAM.bk&&Math.abs(z-SAM.bk.cy)<.3))continue;add(cub(.012,.014,.1),SETO,x,gy(x,z)+.009,z,giro(z))}
  // seto delante de los muros de los aparcamientos que quedan más altos que el césped
  for(let z=Z0+.05;z<Z1-.05;z+=.08){const[x0,x1]=fila(z);if(x1-x0<.07||x1-x0>1.45||enPz(x1-.02,z))continue;const y=gy(x1-.02,z),h=gy(x1+.03,z)-y;if(h>.018&&h<.12)add(cub(.026,h+.012,.086),SETO,x1-.014,y+(h+.012)/2,z,giro(z))}}
 await respira();
 // ---------- agua de verdad en las piscinas pintadas ----------
 {const Lp=[];if(zr)zr.root.traverse(o=>{if(o.isMesh&&/^piezas/.test(o.name))Lp.push(o)});const R2=new THREE.Raycaster();SMN.pis=[];
  for(const[pts,cx,cz]of[[[[24.925,70.32],[25.105,70.375],[24.81,70.945],[24.635,70.885]],24.87,70.63]]){R2.set(new THREE.Vector3(cx,3,cz),dn);const h=R2.intersectObjects(Lp,false)[0];if(!h)continue;const s=new THREE.Shape(pts.map(([x,z])=>new THREE.Vector2(x,-z))),g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,h.point.y+.0012,0);const m=new THREE.Mesh(g,M(0x4eaae1,{roughness:.15}));m.name='agua_piscina_samil_s';m.userData.noLote=1;G.add(m);if(!window.__AGV.off)aguaPisc(m);SMN.pis.push(h.point.y)}}
 for(const[D,pl]of[[PARTS,0],[PLAYA,1]]){const g0=pl?new THREE.Group():G;if(pl){g0.name='samil_playa';G.add(g0);PLY.SAM=g0}for(const[mat,gs]of D){const m=new THREE.Mesh(mergeGeometries(gs),mat);m.castShadow=!LT&&![LUZ,LOSA,GOMA,GOMB,GOMC].includes(mat);m.receiveShadow=true;if(pl){m.userData.noLote=1;if(mat!==BLA){m.material=mat.clone();m.material.side=THREE.DoubleSide}}g0.add(m)}}
 limpia();{let nT=TROZOS.length,v=0;const iv=setInterval(()=>{if(TROZOS.length!==nT||v===4||v===12){nT=TROZOS.length;try{limpia()}catch(e){}}if(++v>90)clearInterval(iv)},2000)}
 scene.add(G);SAM.G=G;SAM.n=n;SMN.G=G}
// ---------- fin de samilnuevo.js
