// ---------- Matamá con detalle (matama.js) ----------
// O centro da parroquia de San Pedro de Matamá, tal como está hoy (OpenStreetMap, Google Earth y Street View solo como
// referencia; la geometría es propia):
// · Igrexa de San Pedro (neoclásica, finales del s. XVIII) en su planta real: nave de sillería de granito con cubierta de
//   teja, fachada con pilastras, portada, óculo y frontón, torre campanario con campanas y remate, capilla mayor y
//   sacristía. Adro enlosado con sus muros de granito, cruceiro, camelios y farolas.
// · Cemiterio de Matamá: en vez del bloque del catastro (salía como una nave de 7 m), muro encalado con albardilla de
//   granito, portalón de hierro, filas de nichos con lápidas y flores, panteones, cruces, cipreses y el cruceiro de 1691.
// · CEIP Josefa Alonso de Alonso: pistas de baloncesto y de fútbol con sus líneas, canastas y porterías, parque infantil
//   con suelo de caucho, valla del recinto y aparcamiento. También las pistas del campo da festa, frente al colegio.
// · Capela de San Amaro con su espadaña y la praza enlosada con bancos y carballos.
// · Camiño Real empedrado y las escaleras de Rúa da Parada; marquesinas de Vitrasa en sus paradas; fuentes de granito.
// · Petróglifo de Redondelos (roca con círculos grabados) y Castro de Matamá (restos de muralla y panel).
// · Hórreos de granito y de madera repartidos por las parcelas, como en toda la parroquia (tierra de canteiros).
// Las parcelas (muros, sebes, árboles, huertas, parras y postes) van con bouzas.js (zona 'sur', sur_jardin.json).
// Datos (coordenadas del juego): fuente/herramientas/matama_hornear.py a partir de matama_osm.txt (© colaboradores de OSM).
const MTD=__MATAMA_DATOS__;
const MT={hecha:0,root:null};window.__MT=MT;
function mtChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='sur'&&q.root.parent);if(!z||MT.root===z.root)return;
 const r=z.root;const c=MTD.iglesia.c;if(sueloRap(c[0],c[1])==null)return;MT.root=r;
 setTimeout(async()=>{if(!r.parent)return;try{await tzMonta(()=>mtCrea(r))}catch(e){console.warn('matama',e);MT.err=String(e)+' '+String(e.stack).slice(0,600)}},2600)}
async function mtCrea(root){const t0=performance.now(),LT=!!window.LITE,D=MTD,G=new THREE.Group();G.name='matama_detalle';
 const K=.0139,m=v=>v*K;// 1 metro en unidades del juego
 const T=(x,z)=>cell(x,z).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=1904;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=7;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const grano=(base,var_,n,a=.5,w=128)=>lienzo(w,w,(x,W,H)=>{x.fillStyle=base;x.fillRect(0,0,W,H);for(let i=0;i<n;i++){const g=(r2()-.5)*var_;x.fillStyle=`rgba(${g>0?255:0},${g>0?255:0},${g>0?255:0},${Math.abs(g)*a})`;x.fillRect(r2()*W,r2()*H,1+r2()*2,1+r2()*2)}});
 // sillería: hiladas de bloques de granito con juntas
 const tSIL=lienzo(256,256,(x,W,H)=>{x.fillStyle='#a8a294';x.fillRect(0,0,W,H);const hf=32;for(let j=0;j<H/hf;j++){let i0=(j%2)*-40;for(let i=i0;i<W;){const w=56+r2()*40,v=(r2()-.5)*26;x.fillStyle=`rgb(${168+v},${162+v},${148+v})`;x.fillRect(i+1,j*hf+1,w-2,hf-2);
   for(let k=0;k<50;k++){const g=(r2()-.5);x.fillStyle=`rgba(${g>0?255:20},${g>0?255:20},${g>0?250:20},${Math.abs(g)*.35})`;x.fillRect(i+r2()*w,j*hf+r2()*hf,1.5,1.5)}i+=w}}
  x.fillStyle='rgba(60,58,52,.55)';for(let j=0;j<=H/hf;j++)x.fillRect(0,j*hf-1,W,2)});
 const tLOS=lienzo(256,256,(x,W,H)=>{x.fillStyle='#a39d91';x.fillRect(0,0,W,H);const n=4;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=(r2()-.5)*22;x.fillStyle=`rgb(${163+v},${157+v},${145+v})`;x.fillRect(i*64+1,j*64+1,62,62);for(let k=0;k<60;k++){const g=r2()-.5;x.fillStyle=`rgba(${g>0?255:0},${g>0?255:0},${g>0?255:0},${Math.abs(g)*.3})`;x.fillRect(i*64+r2()*64,j*64+r2()*64,1.5,1.5)}}});
 const tTEJ=lienzo(128,128,(x,W,H)=>{x.fillStyle='#9a4a2c';x.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=(r2()-.5)*36;const gr=x.createLinearGradient(i*16,0,i*16+16,0);gr.addColorStop(0,`rgb(${120+v},${52+v/2},${32})`);gr.addColorStop(.5,`rgb(${178+v},${84+v/2},${52})`);gr.addColorStop(1,`rgb(${112+v},${48+v/2},${30})`);x.fillStyle=gr;x.fillRect(i*16,j*16,16,15)}
  x.fillStyle='rgba(40,20,10,.45)';for(let j=0;j<8;j++)x.fillRect(0,j*16+14,W,2);for(let k=0;k<180;k++){x.fillStyle=`rgba(70,80,60,${r2()*.25})`;x.fillRect(r2()*W,r2()*H,2,2)}});
 const tCAL=grano('#e9e5da',.25,1400,.35);
 // nichos: 4 alturas, lápidas de mármol y granito con flores
 const tNIC=lienzo(256,256,(x,W,H)=>{x.fillStyle='#d9d4c8';x.fillRect(0,0,W,H);const cw=64,ch=64;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const px=i*cw,py=j*ch;const tipo=r2();
   x.fillStyle=tipo<.55?'#ece9e2':tipo<.8?'#5d5a55':tipo<.92?'#b9b2a3':'#8a8378';x.fillRect(px+5,py+5,cw-10,ch-10);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.strokeRect(px+5,py+5,cw-10,ch-10);
   x.fillStyle=tipo<.55?'rgba(60,60,60,.55)':'rgba(230,220,190,.7)';for(let l=0;l<3;l++)x.fillRect(px+16,py+18+l*8,cw-32-r2()*10,3);
   if(r2()<.7){x.fillStyle=['#d6324a','#f0c419','#ffffff','#e86aa6','#7a3fb0'][Math.floor(r2()*5)];for(let f=0;f<7;f++){x.beginPath();x.arc(px+cw/2+(r2()-.5)*22,py+ch-16+(r2()-.5)*6,3+r2()*2,0,7);x.fill()}x.fillStyle='#3e7a3a';x.fillRect(px+cw/2-10,py+ch-12,20,3)}
   x.fillStyle='#8c8577';x.fillRect(px+cw/2-9,py+ch-10,18,4)}});
 const tCAU=grano('#b5553f',.35,1800,.35),tCAU2=grano('#3f7f9a',.35,1800,.35),tPIS=grano('#2f6d4c',.3,1500,.3),tPIS2=grano('#a84b3a',.3,1500,.3),tASF=grano('#4a4d52',.45,2200),tGRA=grano('#b3aa98',.6,2400,.45),tTER=grano('#8f7a5c',.6,2400,.4);
 const tPAN=lienzo(256,128,(x,W,H)=>{x.fillStyle='#5b4a35';x.fillRect(0,0,W,H);x.fillStyle='#efe6cf';x.fillRect(8,8,W-16,H-16);x.fillStyle='#3a2d1e';x.font='bold 22px Georgia,serif';x.textAlign='center';x.fillText('MATAMÁ',W/2,40);x.font='16px Georgia,serif';x.fillText('Patrimonio da parroquia',W/2,66);x.fillStyle='#7a6a50';for(let i=0;i<3;i++)x.fillRect(30,82+i*10,W-60-r2()*40,4)});
 const tVIT=lienzo(128,128,(x,W,H)=>{x.fillStyle='#ffffff';x.fillRect(0,0,W,H);x.fillStyle='#e30613';x.fillRect(0,0,W,46);x.fillStyle='#fff';x.font='bold 30px Arial,sans-serif';x.textAlign='center';x.fillText('vitrasa',64,34);x.fillStyle='#222';x.font='bold 40px Arial,sans-serif';x.fillText('BUS',64,100)});
 const SIL=M(0xffffff,{map:tSIL,roughness:.92}),SILS=M(0xffffff,{map:tSIL,roughness:.92,side:THREE.DoubleSide}),GRA=M(0xa49e90,{roughness:.93}),GRA2=M(0x8c867a,{roughness:.95}),GRAO=M(0x6e695f,{roughness:.95}),
  LOS=M(0xffffff,PO({map:tLOS,roughness:.95})),TEJ=M(0xffffff,{map:tTEJ,roughness:.82,side:THREE.DoubleSide}),CAL=M(0xffffff,{map:tCAL,roughness:.95}),NIC=M(0xffffff,{map:tNIC,roughness:.7}),
  CAU=M(0xffffff,PO({map:tCAU,roughness:.97})),CAU2=M(0xffffff,PO({map:tCAU2,roughness:.97})),PIS=M(0xffffff,PO({map:tPIS,roughness:.9})),PIS2=M(0xffffff,PO({map:tPIS2,roughness:.9})),ASF=M(0xffffff,PO({map:tASF,roughness:.93})),
  GRV=M(0xffffff,PO({map:tGRA,roughness:1})),TER=M(0xffffff,PO({map:tTER,roughness:1})),BLAL=M(0xf4f4ef,PO({roughness:.6},-4)),AMAL=M(0xe8c341,PO({roughness:.6},-4)),
  NEG=M(0x24272b,{metalness:.5,roughness:.5}),GRI=M(0x6b7178,{metalness:.5,roughness:.45}),VERJ=M(0x2e5a3a,{metalness:.3,roughness:.6}),HIE=M(0x1d1f22,{metalness:.6,roughness:.45}),
  MAD=M(0x7d5a3c,{roughness:.9}),MAD2=M(0x5a3f2a,{roughness:.92}),MADH=M(0x8a6a48,{roughness:.9,side:THREE.DoubleSide}),PUE=M(0x3b2516,{roughness:.7}),VIDO=M(0x1c2230,{roughness:.2,metalness:.3}),
  BRO=M(0x8a6a2e,{metalness:.8,roughness:.35}),CRI=new THREE.MeshStandardMaterial({color:0xcfe6ee,roughness:.05,metalness:.1,transparent:true,opacity:.35,depthWrite:false}),
  ROJ=M(0xc8382e,{roughness:.6}),AZU=M(0x2f6fb5,{roughness:.6}),AMA=M(0xf0b928,{roughness:.6}),VER=M(0x3f9a4a,{roughness:.6}),BLA=M(0xf2f2ee,{roughness:.6}),
  HOJ=M(0x2f5a2c,{roughness:.95,flatShading:true}),HOJ2=M(0x3f6e35,{roughness:.95,flatShading:true}),CIP=M(0x1f3d26,{roughness:.95,flatShading:true}),FLOR=M(0xd8436a,{roughness:.8}),TRO=M(0x5a4232,{roughness:1}),
  PAN=M(0xffffff,{map:tPAN,roughness:.7}),VIT=M(0xffffff,{map:tVIT,roughness:.5}),LUZ=M(0xfff4d6,{emissive:0xffd890,emissiveIntensity:.05}),MUS=M(0x6f7a5a,{roughness:1});
 const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 // caja con UV en metros (para que la sillería y la teja no se estiren): u por el ancho/largo, v por la altura
 const cajaUV=(w,h,d,esc)=>{const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<uv.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let u,v;if(ay>.5){u=x;v=z}else if(ax>.5){u=z;v=y}else{u=x;v=y}uv.setXY(i,u/esc,v/esc)}return g};
 const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 // tejado a dos aguas: largo L (eje x local), ancho W, altura h; con UV en metros
 const tejado=(L,W,h,vuelo=m(.35))=>{const L2=L/2+vuelo,W2=W/2+vuelo;const p=[-L2,0,-W2, L2,0,-W2, L2,h,0, -L2,0,-W2, L2,h,0, -L2,h,0,  -L2,0,W2, -L2,h,0, L2,h,0, -L2,0,W2, L2,h,0, L2,0,W2];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const sl=Math.hypot(W2,h),e=m(2.2);
  g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,L/e,0,L/e,sl/e,0,0,L/e,sl/e,0,sl/e, 0,0,0,sl/e,L/e,sl/e,0,0,L/e,sl/e,L/e,0],2));g.computeVertexNormals();return g};
 const piñon=(W,h)=>{const s=new THREE.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(0,h);s.lineTo(-W/2,0);return new THREE.ShapeGeometry(s)};
 // geometría pegada al terreno
 const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);R.p.push(...arr);R.u.push(...uv)};
 const cinta=(pts,w,mat,h=.003,uvk=1/m(4),off=0)=>{if(pts.length<2)return;const den=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/.01));for(let k=0;k<n;k++)den.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}den.push(pts[pts.length-1]);
  let acc=0;const V=[];for(let i=0;i<den.length;i++){const a=den[Math.max(0,i-1)],b=den[Math.min(den.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;const nx=-dy/l,ny=dx/l;if(i)acc+=Math.hypot(den[i][0]-den[i-1][0],den[i][1]-den[i-1][1]);
   const[x,y]=den[i];const lx=x+nx*(off+w/2),ly=y+ny*(off+w/2),rx=x+nx*(off-w/2),ry_=y+ny*(off-w/2);V.push([lx,gy(lx,ly)+h,ly,rx,gy(rx,ry_)+h,ry_,acc*uvk])}
  for(let i=0;i<V.length-1;i++){const A=V[i],B=V[i+1];raw(mat,[A[0],A[1],A[2],B[3],B[4],B[5],A[3],A[4],A[5],A[0],A[1],A[2],B[0],B[1],B[2],B[3],B[4],B[5]],[0,A[6],w*uvk,B[6],w*uvk,A[6],0,A[6],0,B[6],w*uvk,B[6]])}};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const dSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let u=((x-a[0])*dx+(y-a[1])*dy)/l;u=Math.max(0,Math.min(1,u));return Math.hypot(a[0]+dx*u-x,a[1]+dy*u-y)};
 const dPol=(P,x,y)=>{let d=9;for(let i=0;i<P.length;i++)d=Math.min(d,dSeg(x,y,P[i],P[(i+1)%P.length]));return d};
 const losa=async(P,mat,h=.003,paso=.006,h0=null,uvk=1/m(3),fuera=null)=>{let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const nx=Math.ceil((x1-x0)/paso),ny=Math.ceil((y1-y0)/paso),H=[];for(let j=0;j<=ny;j++){await tzCede();H[j]=[];for(let i=0;i<=nx;i++){const x=x0+i*paso,y=y0+j*paso;H[j][i]=h0!=null?h0:gy(x,y)+h}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(!i)await tzCede();const x=x0+i*paso,y=y0+j*paso;if(!dentroP(P,x+paso/2,y+paso/2)||(fuera&&fuera(x+paso/2,y+paso/2)))continue;
   const a=[x,H[j][i],y],b=[x+paso,H[j][i+1],y],c=[x+paso,H[j+1][i+1],y+paso],d=[x,H[j+1][i],y+paso];raw(mat,[...a,...d,...c,...a,...c,...b],[x*uvk,y*uvk,x*uvk,(y+paso)*uvk,(x+paso)*uvk,(y+paso)*uvk,x*uvk,y*uvk,(x+paso)*uvk,(y+paso)*uvk,(x+paso)*uvk,y*uvk])}};
 // marco local: origen (x0,z0), u a lo largo de ax, v a su izquierda; devuelve [x,z] y el giro para add()
 const MARCO=(x0,z0,ax)=>{const ux=ax[0],uz=ax[1],vx=-uz,vz=ux;return{p:(u,v)=>[x0+ux*u+vx*v,z0+uz*u+vz*v],ry:-Math.atan2(uz,ux)}};
 const zonas=[];// huellas donde se quitan los árboles sueltos del catastro
 const huella=(P)=>zonas.push(P);
 // quita del bloque del catastro lo que cae dentro del polígono (por encima del suelo)
 const quitaBloque=(Q)=>{let cx=0,cz=0;for(const q of Q){cx+=q[0];cz+=q[1]}cx/=Q.length;cz/=Q.length;let R_=0;for(const q of Q)R_=Math.max(R_,Math.hypot(q[0]-cx,q[1]-cz));
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(edificios|piezas|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<cx-R_||bb.min.x>cx+R_||bb.max.z<cz-R_||bb.min.z>cz+R_)return;const mw=o.matrixWorld;let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;
   for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
    const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(dentroP(Q,mx,mz)&&Math.max(a.y,b.y,c.y)>gy(mx,mz)+.004){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});return k};
 const crece=(Q,r)=>{let cx=0,cz=0;for(const q of Q){cx+=q[0];cz+=q[1]}cx/=Q.length;cz/=Q.length;return Q.map(q=>{const d=Math.hypot(q[0]-cx,q[1]-cz)||1;return[cx+(q[0]-cx)*(1+r/d),cz+(q[1]-cz)*(1+r/d)]})};
 const rect=(F,u0,u1,v0,v1)=>[F.p(u0,v0),F.p(u1,v0),F.p(u1,v1),F.p(u0,v1)];
 // ----- piezas comunes
 const cruceiro=(x,z,a,H=m(4.2))=>{const y=gy(x,z);for(let k=0;k<3;k++){const s=m(2.2-k*.55);add(cub(s,m(.28),s),GRA2,x,y+m(.14+k*.28),z,a,k===0)}
  add(cub(m(.55),m(.5),m(.55)),GRA,x,y+m(1.09),z,a);add(cil(m(.13),m(.16),H,8),GRA,x,y+m(1.34)+H/2,z,0,true);add(cub(m(.42),m(.3),m(.42)),GRA,x,y+m(1.34)+H+m(.15),z,a);
  const yc=y+m(1.34)+H+m(.3);add(cub(m(.16),m(1),m(.16)),GRA,x,yc+m(.5),z,a);add(cub(m(.7),m(.16),m(.16)),GRA,x,yc+m(.65),z,a);
  add(cub(m(.2),m(.38),m(.12)),GRA2,x-Math.sin(-a)*m(.1),yc+m(.55),z-Math.cos(-a)*m(.1),a)};
 const carballo=(x,z,s=1)=>{const y=gy(x,z);add(cil(m(.25*s),m(.4*s),m(3.2*s),7),TRO,x,y+m(1.6*s),z,0,true);
  if(arbPon(x,y,z,m(4.4*s),m(8*s),'fr'))return;for(let k=0;k<5;k++){const a=rn()*6.28,r=m((1+rn()*1.6)*s);const g=new THREE.IcosahedronGeometry(m((2+rn()*1.2)*s),0);g.scale(1,.8,1);add(g,k%2?HOJ:HOJ2,x+Math.cos(a)*r,y+m((4+rn()*1.8)*s),z+Math.sin(a)*r)}};
 const camelio=(x,z)=>{const y=gy(x,z);add(cil(m(.08),m(.1),m(.6),6),TRO,x,y+m(.3),z);if(!arbPon(x,y+m(.3),z,m(1.1),m(2.65),'ma')){const g=new THREE.IcosahedronGeometry(m(1.1),0);g.scale(1,1.25,1);add(g,HOJ,x,y+m(1.6),z)}
  for(let k=0;k<6;k++){const a=rn()*6.28;add(new THREE.SphereGeometry(m(.12),5,4),FLOR,x+Math.cos(a)*m(.85),y+m(1.2+rn()*1),z+Math.sin(a)*m(.85))}};
 const cipres=(x,z,H=m(9))=>{const y=gy(x,z);if(arbPon(x,y,z,m(1.2),H+m(.6),'ab'))return;add(cil(m(.12),m(.15),m(.8),6),TRO,x,y+m(.4),z);const g=new THREE.ConeGeometry(m(.85),H,7);add(g,CIP,x,y+m(.6)+H/2,z,rn()*3)};
 const farola=(x,z)=>{const y=gy(x,z),H=m(3.4);add(cil(m(.05),m(.08),H,8),HIE,x,y+H/2,z,0,true);add(cil(m(.14),m(.16),m(.35),8),GRA,x,y+m(.17),z);
  const f=new THREE.CylinderGeometry(m(.14),m(.1),m(.42),4);add(f,LUZ,x,y+H+m(.21),z,Math.PI/4);add(new THREE.ConeGeometry(m(.26),m(.25),4),HIE,x,y+H+m(.55),z,Math.PI/4)};
 const banco=(x,z,a)=>{const y=gy(x,z);for(const s of[-1,1])add(cub(m(.4),m(.42),m(.45)),GRA,x+Math.cos(-a)*s*m(.75),y+m(.21),z+Math.sin(-a)*s*m(.75),a);add(cub(m(2),m(.1),m(.5)),GRA,x,y+m(.47),z,a)};
 const panel=(x,z,a)=>{const y=gy(x,z);for(const s of[-1,1])add(cub(m(.1),m(1.5),m(.1)),MAD2,x+Math.cos(-a)*s*m(.6),y+m(.75),z+Math.sin(-a)*s*m(.6),a);
  const p=new THREE.PlaneGeometry(m(1.4),m(.7));add(p,PAN,x,y+m(1.35),z,a);const p2=new THREE.PlaneGeometry(m(1.4),m(.7));p2.rotateY(Math.PI);add(p2,PAN,x,y+m(1.35),z,a);add(cub(m(1.6),m(.08),m(.25)),MAD2,x,y+m(1.75),z,a)};
 await tzCede(); // =========================================================== 1) Igrexa de San Pedro
 const IG=D.iglesia,FI=MARCO(IG.c[0],IG.c[1],IG.ax);
 {const a0=IG.a0,a1=IG.a1,b0=IG.b0,b1=IG.b1,L=a1-a0,Wt=b1-b0,sac=IG.sac;
  // la nave ocupa la parte del polígono sin la sacristía; la capilla mayor, más estrecha, al fondo
  const Wn=Math.min(Wt*.78,m(13)),vC=sac>0?b0+Wn/2:b1-Wn/2,Lc=Math.min(L*.24,m(8)),Wc=Wn*.72,aN0=a0+Lc,Ln=a1-aN0;
  const Pn=[FI.p(a0-.01,b0-.01),FI.p(a1+.01,b0-.01),FI.p(a1+.01,b1+.01),FI.p(a0-.01,b1+.01)];quitaBloque(crece(Pn,.006));huella(crece(Pn,.01));
  let hmin=9,hmax=-9;for(const[u,v]of[[a0,b0],[a1,b0],[a1,b1],[a0,b1],[(a0+a1)/2,vC]]){const q=FI.p(u,v),h=gy(q[0],q[1]);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}
  const y0=hmax+m(.3),Hn=m(9.5),Hc=m(7.8),ry=FI.ry;
  // zócalo que tapa el desnivel
  {const q=FI.p((a0+a1)/2,vC);add(cub(L+m(.6),y0-hmin+m(.2),Wn+m(.6)),GRA2,q[0],hmin-m(.2)+(y0-hmin+m(.2))/2,q[1],ry,true)}
  // nave
  {const q=FI.p(aN0+Ln/2,vC);add(cajaUV(Ln,Hn,Wn,m(4)),SIL,q[0],y0+Hn/2,q[1],ry,true);
   // cornisa y tejado
   add(cub(Ln+m(.5),m(.35),Wn+m(.5)),GRA,q[0],y0+Hn+m(.17),q[1],ry);add(tejado(Ln,Wn,m(3.4)),TEJ,q[0],y0+Hn+m(.34),q[1],ry);
   // contrafuertes y ventanas altas con derrame en los dos lados
   for(const s of[-1,1])for(let k=1;k<=3;k++){const u=aN0+Ln*k/4.2;const c_=FI.p(u,vC+s*(Wn/2+m(.25)));add(cub(m(.8),Hn*.8,m(.5)),GRA,c_[0],y0+Hn*.4,c_[1],ry,true);
    const w_=FI.p(u+Ln/8.4,vC+s*(Wn/2+m(.02)));add(cub(m(1.1),m(2.2),m(.08)),VIDO,w_[0],y0+Hn*.68,w_[1],ry);const ar=new THREE.CylinderGeometry(m(.55),m(.55),m(.08),12,1,false,0,Math.PI);ar.rotateX(Math.PI/2);ar.rotateZ(Math.PI/2);ar.rotateY(Math.PI/2);add(ar,VIDO,w_[0],y0+Hn*.68+m(1.1),w_[1],ry);
    add(cub(m(1.5),m(.2),m(.25)),GRA,w_[0],y0+Hn*.68-m(1.15),w_[1],ry)}}
  // capilla mayor
  {const q=FI.p(a0+Lc/2,vC);add(cajaUV(Lc,Hc,Wc,m(4)),SIL,q[0],y0+Hc/2,q[1],ry,true);add(cub(Lc+m(.4),m(.3),Wc+m(.4)),GRA,q[0],y0+Hc+m(.15),q[1],ry);add(tejado(Lc,Wc,m(2.8)),TEJ,q[0],y0+Hc+m(.3),q[1],ry);
   const pe=piñon(Wn,m(3.4));pe.rotateY(Math.PI/2);const qp=FI.p(aN0-m(.02),vC);add(pe,SILS,qp[0],y0+Hn+m(.34),qp[1],ry)}
  // sacristía
  {const Ws=Math.max(m(4),Wt-Wn-m(.4)),Ls=Lc+Ln*.3,vs=sac>0?vC+Wn/2+Ws/2:vC-Wn/2-Ws/2,q=FI.p(a0+Ls/2,vs),Hs=m(5);
   add(cajaUV(Ls,Hs,Ws,m(4)),SIL,q[0],y0+Hs/2,q[1],ry,true);add(cub(Ls+m(.4),m(.25),Ws+m(.4)),GRA,q[0],y0+Hs+m(.12),q[1],ry);
   const t=tejado(Ls,Ws,m(1.6));add(t,TEJ,q[0],y0+Hs+m(.25),q[1],ry);const w_=FI.p(a0+Ls*.5,vs+(sac>0?1:-1)*(Ws/2+m(.02)));add(cub(m(.8),m(1.2),m(.08)),VIDO,w_[0],y0+m(3),w_[1],ry);
   const pu=FI.p(a0+Ls*.82,vs+(sac>0?1:-1)*(Ws/2+m(.03)));add(cub(m(1),m(2.1),m(.08)),PUE,pu[0],y0+m(1.05),pu[1],ry)}
  // fachada: muro más alto con frontón, pilastras, portada con arco, óculo, pináculos y torre central
  {const uf=a1,Hf=Hn+m(1.2),q=FI.p(uf-m(.45),vC);add(cajaUV(m(.9),Hf,Wn+m(.8),m(4)),SIL,q[0],y0+Hf/2,q[1],ry,true);
   for(const v of[-Wn/2-m(.2),-Wn/6,Wn/6,Wn/2+m(.2)]){const c_=FI.p(uf+m(.12),vC+v);add(cub(m(.3),Hf,m(.75)),GRA,c_[0],y0+Hf/2,c_[1],ry)}
   const cq=FI.p(uf+m(.15),vC);add(cub(m(.5),m(.45),Wn+m(1.2)),GRA,cq[0],y0+Hf+m(.22),cq[1],ry);
   const fr=piñon(Wn+m(1),m(2.6));fr.rotateY(Math.PI/2);const fq=FI.p(uf,vC);add(fr,SILS,fq[0],y0+Hf+m(.45),fq[1],ry);const fr2=fr.clone();const fq2=FI.p(uf+m(.06),vC);add(fr2,GRA2,fq2[0],y0+Hf+m(.46),fq2[1],ry);
   for(const s of[-1,1]){const c_=FI.p(uf,vC+s*(Wn/2+m(.25)));add(cub(m(.5),m(.5),m(.5)),GRA,c_[0],y0+Hf+m(.7),c_[1],ry);add(new THREE.SphereGeometry(m(.28),8,6),GRA,c_[0],y0+Hf+m(1.25),c_[1]);add(cil(m(.05),m(.1),m(.6),6),GRA,c_[0],y0+Hf+m(1.7),c_[1])}
   // portada: puerta de madera bajo arco de medio punto, escalinata y hornacina con el santo
   const pq=FI.p(uf+m(.05),vC);add(cub(m(.12),m(3.2),m(1.9)),PUE,pq[0],y0+m(1.6),pq[1],ry);const ar=new THREE.CylinderGeometry(m(.95),m(.95),m(.12),16,1,false,0,Math.PI);ar.rotateZ(Math.PI/2);ar.rotateX(Math.PI/2);ar.rotateY(Math.PI/2);
   const arq=FI.p(uf+m(.05),vC);add(ar,PUE,arq[0],y0+m(3.2),arq[1],ry);const mo=new THREE.TorusGeometry(m(1.12),m(.16),5,14,Math.PI);mo.rotateY(Math.PI/2);const moq=FI.p(uf+m(.18),vC);add(mo,GRA,moq[0],y0+m(3.2),moq[1],ry);
   for(const s of[-1,1]){const c_=FI.p(uf+m(.18),vC+s*m(1.12));add(cub(m(.3),m(3.2),m(.3)),GRA,c_[0],y0+m(1.6),c_[1],ry)}
   for(let k=0;k<3;k++){const c_=FI.p(uf+m(.6+k*.4),vC);add(cub(m(.4),m(.18),m(3.6-k*.3)),GRA2,c_[0],y0-m(.09+k*.18),c_[1],ry,true)}
   const hq=FI.p(uf+m(.12),vC);add(cub(m(.25),m(1.5),m(.9)),GRAO,hq[0],y0+m(5.3),hq[1],ry);add(cil(m(.18),m(.22),m(1.1),8),GRA,FI.p(uf+m(.2),vC)[0],y0+m(5.2),FI.p(uf+m(.2),vC)[1]);
   const oc=new THREE.TorusGeometry(m(.6),m(.14),6,16);oc.rotateY(Math.PI/2);const oq=FI.p(uf+m(.14),vC);add(oc,GRA,oq[0],y0+m(7.6),oq[1],ry);const od=new THREE.CircleGeometry(m(.6),16);od.rotateY(Math.PI/2);add(od,VIDO,oq[0]+0,y0+m(7.6),oq[1],ry);
   // torre: cuerpo cuadrado sobre la fachada, cuerpo de campanas con arcos, cornisa, cupulín y cruz de hierro
   const Tw=m(3.8),tq=FI.p(uf-Tw/2-m(.1),vC),yT=y0+Hf+m(.45);add(cajaUV(Tw,m(3.4),Tw,m(4)),SIL,tq[0],yT+m(1.7),tq[1],ry,true);add(cub(Tw+m(.4),m(.3),Tw+m(.4)),GRA,tq[0],yT+m(3.5),tq[1],ry);
   const yB=yT+m(3.65),Hb=m(3.6);for(const[du,dv]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const c_=FI.p(uf-Tw/2-m(.1)+du*(Tw/2-m(.35)),vC+dv*(Tw/2-m(.35)));add(cub(m(.7),Hb,m(.7)),GRA,c_[0],yB+Hb/2,c_[1],ry,true)}
   for(let f=0;f<4;f++){const a=f*Math.PI/2,du=Math.cos(a),dv=Math.sin(a);const c_=FI.p(uf-Tw/2-m(.1)+du*(Tw/2-m(.35)),vC+dv*(Tw/2-m(.35)));const ag=new THREE.TorusGeometry(m(.9),m(.18),5,10,Math.PI);
    const rr=ry+(f%2?0:Math.PI/2);add(ag,GRA,c_[0],yB+Hb-m(1.05),c_[1],rr)}
   add(new THREE.CylinderGeometry(m(.55),m(.75),m(1),10),BRO,tq[0],yB+m(1.4),tq[1]);add(cub(m(.15),m(.15),Tw-m(.8)),MAD2,tq[0],yB+m(2.1),tq[1],ry);
   add(cub(Tw+m(.5),m(.4),Tw+m(.5)),GRA,tq[0],yB+Hb+m(.2),tq[1],ry);for(const[du,dv]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const c_=FI.p(uf-Tw/2-m(.1)+du*(Tw/2),vC+dv*(Tw/2));add(new THREE.SphereGeometry(m(.25),8,6),GRA,c_[0],yB+Hb+m(.65),c_[1]);add(cil(m(.04),m(.09),m(.5),6),GRA,c_[0],yB+Hb+m(1.05),c_[1])}
   const cu=new THREE.SphereGeometry(Tw*.42,12,8,0,Math.PI*2,0,Math.PI/2);add(cub(Tw*.8,m(.8),Tw*.8),GRA,tq[0],yB+Hb+m(.8),tq[1],ry);add(cu,GRA2,tq[0],yB+Hb+m(1.2),tq[1]);
   add(cil(m(.12),m(.2),m(.7),8),GRA,tq[0],yB+Hb+m(1.2)+Tw*.42+m(.3),tq[1]);const yx=yB+Hb+m(1.2)+Tw*.42+m(.65);add(cub(m(.08),m(1.3),m(.08)),HIE,tq[0],yx+m(.65),tq[1],ry);add(cub(m(.08),m(.08),m(.7)),HIE,tq[0],yx+m(.9),tq[1],ry);
   MT.torre=[tq[0],yx,tq[1]]}
  MT.iglesia=[IG.c[0],IG.c[1]];
 }
 await tzCede(); // =========================================================== 2) adro, muros, cruceiro y árboles
 {const A=D.adro,dentroIg=(x,z)=>{const p=[x-IG.c[0],z-IG.c[1]],u=p[0]*IG.ax[0]+p[1]*IG.ax[1],v=-p[0]*IG.ax[1]+p[1]*IG.ax[0];return u>IG.a0-.006&&u<IG.a1+.012&&v>IG.b0-.006&&v<IG.b1+.006};
  await losa(A,LOS,.0035,.005,null,1/m(3),(x,z)=>dentroIg(x,z)||T(x,z)===2);huella(A);
  for(const L of D.muros){cintaMuro(L,m(1.15),m(.55))}
  // cruceiro delante de la fachada, camelios y cipreses junto al muro, farolas
  const cf=FI.p(IG.a1+m(9),(IG.b0+IG.b1)/2);if(dentroP(A,cf[0],cf[1]))cruceiro(cf[0],cf[1],FI.ry);else{const c2=FI.p(IG.a1+m(5),(IG.b0+IG.b1)/2);if(dentroP(A,c2[0],c2[1]))cruceiro(c2[0],c2[1],FI.ry)}
  let n=0;for(let k=0;k<40&&n<6;k++){const i=Math.floor(rn()*A.length),j=(i+1)%A.length,t=rn(),x=A[i][0]+(A[j][0]-A[i][0])*t,z=A[i][1]+(A[j][1]-A[i][1])*t;let cx=0,cz=0;for(const q of A){cx+=q[0];cz+=q[1]}cx/=A.length;cz/=A.length;
   const px=x+(cx-x)*.12,pz=z+(cz-z)*.12;if(!dentroP(A,px,pz)||dentroIg(px,pz)||dPol(A,px,pz)<m(1.2))continue;if(n%3===2)cipres(px,pz);else camelio(px,pz);n++}
  for(const s of[-1,1]){const q=FI.p(IG.a1+m(3),(IG.b0+IG.b1)/2+s*m(5));if(dentroP(A,q[0],q[1]))farola(q[0],q[1])}
  const bq=FI.p(IG.a1+m(4),IG.b0-m(2.5));if(dentroP(A,bq[0],bq[1]))banco(bq[0],bq[1],FI.ry)}
 // muro de granito de mampostería con albardilla, pegado al terreno por tramos
 function cintaMuro(L,H,W,mat=SIL,cap=GRA){for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;const n=Math.max(1,Math.ceil(l/m(4)));
   for(let k=0;k<n;k++){const x0=a[0]+(b[0]-a[0])*k/n,z0=a[1]+(b[1]-a[1])*k/n,x1=a[0]+(b[0]-a[0])*(k+1)/n,z1=a[1]+(b[1]-a[1])*(k+1)/n,xm=(x0+x1)/2,zm=(z0+z1)/2,ll=l/n,ang=-Math.atan2(z1-z0,x1-x0);
    const y=Math.min(gy(x0,z0),gy(x1,z1),gy(xm,zm));add(cajaUV(ll+W*.5,H+m(.3),W,m(3)),mat,xm,y-m(.3)+(H+m(.3))/2,zm,ang,true);add(cub(ll+W*.5,m(.14),W+m(.12)),cap,xm,y+H+m(.07),zm,ang)}}}
 await tzCede(); // =========================================================== 3) Cemiterio de Matamá
 {const C=D.cemiterio,Cn=C[0][0]===C[C.length-1][0]&&C[0][1]===C[C.length-1][1]?C.slice(0,-1):C;MT.cemOc=quitaBloque(crece(Cn,.004));huella(crece(Cn,.006));
  // suelo de grava y muro perimetral encalado
  await losa(Cn,GRV,.0035,.006,null,1/m(3));const Lm=[...Cn,Cn[0]];cintaMuro(Lm,m(2.3),m(.4),CAL,GRA);
  // lado más largo: las filas de nichos van paralelas a él
  let best=0,bi=0;for(let i=0;i<Cn.length;i++){const a=Cn[i],b=Cn[(i+1)%Cn.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>best){best=l;bi=i}}
  const a=Cn[bi],b=Cn[(bi+1)%Cn.length],ax=[(b[0]-a[0])/best,(b[1]-a[1])/best];let cx=0,cz=0;for(const q of Cn){cx+=q[0];cz+=q[1]}cx/=Cn.length;cz/=Cn.length;
  const FC=MARCO(cx,cz,ax);let u0=9,u1=-9,v0=9,v1=-9;for(const q of Cn){const p=[q[0]-cx,q[1]-cz],u=p[0]*ax[0]+p[1]*ax[1],v=-p[0]*ax[1]+p[1]*ax[0];u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  // puerta: en el punto del muro más cercano a la calle (Rúa de Manuel Cominges pasa al norte)
  let pg=null,pd=9;for(let i=0;i<Cn.length;i++){const p=Cn[i],q=Cn[(i+1)%Cn.length];for(let t=.15;t<.9;t+=.05){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;let d=9;for(let r=.005;r<.12;r+=.005){let hit=false;for(let k=0;k<8;k++){const an=k*Math.PI/4;if(T(x+Math.cos(an)*r,z+Math.sin(an)*r)===2){hit=true;break}}if(hit){d=r;break}}if(d<pd){pd=d;pg=[x,z,Math.atan2(q[1]-p[1],q[0]-p[0])]}}}
  const libreC=(x,z,r)=>dentroP(Cn,x,z)&&dPol(Cn,x,z)>r&&(!pg||Math.hypot(x-pg[0],z-pg[1])>m(6));
  // filas de nichos: bloques de 4 alturas a dos caras con pasillos de 3,5 m; camino central sin nichos
  const Hn=m(3),Wb=m(2.6),paso=m(7.5);let nb=0;
  for(let v=v0+m(2.5);v<v1-m(2);v+=paso){for(let u=u0+m(2.5);u<u1-m(2.5);u+=m(5.2)){if(Math.abs(u-(u0+u1)/2)<m(2.2))continue;const q=FC.p(u,v);if(!libreC(q[0],q[1],m(2.4)))continue;const q2=FC.p(u+m(2.5),v),q3=FC.p(u-m(2.5),v);if(!libreC(q2[0],q2[1],m(1))||!libreC(q3[0],q3[1],m(1)))continue;
    const y=Math.min(gy(q2[0],q2[1]),gy(q3[0],q3[1]),gy(q[0],q[1]));add(cajaUV(m(5),Hn+m(.3),Wb,Hn/4*4/1),NIC,q[0],y-m(.3)+(Hn+m(.3))/2,q[1],FC.ry,true);add(cub(m(5.3),m(.2),Wb+m(.4)),GRA,q[0],y+Hn+m(.1),q[1],FC.ry);nb++}}
  // nichos adosados al muro por dentro (los lados largos)
  for(const sv of[1,-1]){const vv=sv>0?v1-m(1.6):v0+m(1.6);for(let u=u0+m(3);u<u1-m(3);u+=m(5.2)){const q=FC.p(u,vv);if(!dentroP(Cn,q[0],q[1])||dPol(Cn,q[0],q[1])<m(.5))continue;if(pg&&Math.hypot(q[0]-pg[0],q[1]-pg[1])<m(5))continue;const y=gy(q[0],q[1]);
    add(cajaUV(m(5),Hn+m(.3),m(1.3),Hn/4),NIC,q[0],y-m(.3)+(Hn+m(.3))/2,q[1],FC.ry,true);add(cub(m(5.3),m(.2),m(1.6)),GRA,q[0],y+Hn+m(.1),q[1],FC.ry);nb++}}
  MT.nichos=nb;
  // panteones de granito y cruces en las sepulturas de tierra
  for(let k=0,n=0;k<60&&n<5;k++){const u=u0+rn()*(u1-u0),v=v0+rn()*(v1-v0),q=FC.p(u,v);if(!libreC(q[0],q[1],m(3)))continue;let ok=true;
   for(let dv=-m(3.5);dv<=m(3.5);dv+=m(1.75))for(const du of[-m(1.8),0,m(1.8)]){const p=FC.p(u+du,v+dv);if(!libreC(p[0],p[1],m(.5)))ok=false}if(!ok)continue;
   const y=gy(q[0],q[1]);add(cajaUV(m(3),m(2.8),m(3.4),m(3)),SIL,q[0],y+m(1.4),q[1],FC.ry,true);const t=tejado(m(3),m(3.4),m(1.1),m(.2));add(t,GRA2,q[0],y+m(2.8),q[1],FC.ry);
   add(cub(m(.1),m(.9),m(.1)),HIE,q[0],y+m(4.3),q[1],FC.ry);add(cub(m(.1),m(.1),m(.5)),HIE,q[0],y+m(4.5),q[1],FC.ry);const pq=FC.p(u+m(1.52),v);add(cub(m(.06),m(2),m(1.1)),HIE,pq[0],y+m(1),pq[1],FC.ry);n++}
  for(let k=0,n=0;k<120&&n<24;k++){const u=u0+rn()*(u1-u0),v=v0+rn()*(v1-v0),q=FC.p(u,v);if(!libreC(q[0],q[1],m(1.5)))continue;const y=gy(q[0],q[1]);
   add(cub(m(2.1),m(.25),m(1)),GRA,q[0],y+m(.12),q[1],FC.ry);const c_=FC.p(u-m(.8),v);add(cub(m(.12),m(1.1),m(.12)),n%3?GRA:HIE,c_[0],y+m(.8),c_[1],FC.ry);add(cub(m(.12),m(.12),m(.6)),n%3?GRA:HIE,c_[0],y+m(1.05),c_[1],FC.ry);n++}
  // cipreses en fila por el camino central
  for(let v=v0+m(3);v<v1-m(3);v+=m(6)){for(const s of[-1,1]){const q=FC.p((u0+u1)/2+s*m(2.3),v);if(libreC(q[0],q[1],m(1)))cipres(q[0],q[1],m(8+rn()*3))}}
  // portalón de hierro con pilares de granito y el cruceiro de 1691 junto a la entrada
  if(pg){const[x,z,an]=pg,ry=-an,y=gy(x,z),nx=-Math.sin(an),nz=Math.cos(an);for(const s of[-1,1]){const px=x+Math.cos(an)*s*m(2.2),pz=z+Math.sin(an)*s*m(2.2);add(cub(m(.7),m(3),m(.7)),GRA,px,y+m(1.5),pz,ry,true);add(new THREE.SphereGeometry(m(.3),8,6),GRA,px,y+m(3.3),pz)}
   for(let k=-7;k<=7;k++){const px=x+Math.cos(an)*k*m(.26),pz=z+Math.sin(an)*k*m(.26);add(cub(m(.04),m(2.4),m(.04)),HIE,px,y+m(1.2),pz,ry)}add(cub(m(3.8),m(.08),m(.06)),HIE,x,y+m(2.35),z,ry);add(cub(m(3.8),m(.08),m(.06)),HIE,x,y+m(.3),z,ry);
   // el cruceiro, fuera, a un lado de la puerta (lado de la calle)
   let cx_=x+Math.cos(an)*m(4.5),cz_=z+Math.sin(an)*m(4.5);for(const sg of[1,-1]){const tx=x+Math.cos(an)*m(4.5)+nx*sg*m(2.5),tz=z+Math.sin(an)*m(4.5)+nz*sg*m(2.5);if(!dentroP(Cn,tx,tz)&&T(tx,tz)!==2){cx_=tx;cz_=tz;break}}
   cruceiro(cx_,cz_,ry,m(3.6));MT.puertaCem=[x,z]}}
 await tzCede(); // =========================================================== 4) colegio, pistas y parque infantil
 {const Co=D.colexio;// valla del recinto (malla verde) por fuera de los edificios
  const Lv=[...Co];for(let i=0;i<Lv.length-1;i++){const a=Lv[i],b=Lv[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;const n=Math.max(1,Math.ceil(l/m(2.5)));
   for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(T(x,z)===2)continue;const y=gy(x,z);add(cil(m(.04),m(.04),m(2),5),VERJ,x,y+m(1),z,0,k===0)}
   const xm=(a[0]+b[0])/2,zm=(a[1]+b[1])/2;if(T(xm,zm)===2)continue;const y=Math.min(gy(a[0],a[1]),gy(b[0],b[1]));add(new THREE.PlaneGeometry(l,m(1.8)),VERJM,xm,y+m(1.05),zm,-Math.atan2(b[1]-a[1],b[0]-a[0]))}
  for(const P of D.pistas){const F=MARCO(P.c[0],P.c[1],P.ax),L=P.L,W=P.W,Q=rect(F,-L/2,L/2,-W/2,W/2);let hs=0;for(const q of Q)hs+=gy(q[0],q[1]);const h0=hs/4+.004;
   await losa(Q,P.t==='b'?PIS:PIS2,0,.005,h0,1/m(3));huella(crece(Q,.01));
   // muro de contención donde el terreno queda por debajo
   for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];const xm=(a[0]+b[0])/2,zm=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),lo=Math.min(gy(a[0],a[1]),gy(b[0],b[1]),gy(xm,zm));if(h0-lo>m(.15))add(cajaUV(l,h0-lo+m(.2),m(.3),m(3)),SIL,xm,lo-m(.2)+(h0-lo+m(.2))/2,zm,-Math.atan2(b[1]-a[1],b[0]-a[0]),true)}
   // líneas
   const ln=(u0,v0,u1,v1)=>{const A=F.p(u0,v0),B=F.p(u1,v1),l=Math.hypot(B[0]-A[0],B[1]-A[1]),g=new THREE.PlaneGeometry(l,m(.08));g.rotateX(-Math.PI/2);add(g,BLAL,(A[0]+B[0])/2,h0+.0006,(A[1]+B[1])/2,-Math.atan2(B[1]-A[1],B[0]-A[0]))};
   const e=m(.8),u0=-L/2+e,u1=L/2-e,v0=-W/2+e,v1=W/2-e;ln(u0,v0,u1,v0);ln(u0,v1,u1,v1);ln(u0,v0,u0,v1);ln(u1,v0,u1,v1);ln(0,v0,0,v1);
   const cr=Math.min(m(1.8),(v1-v0)*.2);for(let k=0;k<16;k++){const a=k/16*Math.PI*2,b=(k+1)/16*Math.PI*2;ln(Math.cos(a)*cr,Math.sin(a)*cr,Math.cos(b)*cr,Math.sin(b)*cr)}
   for(const s of[-1,1]){const ue=s>0?u1:u0;if(P.t==='b'){// canasta con poste, tablero y aro
     const pq=F.p(ue+s*m(1),0);add(cil(m(.09),m(.09),m(3.3),8),GRI,pq[0],h0+m(1.65),pq[1],0,true);const bq=F.p(ue-s*m(.2),0);add(cub(m(1.2),m(.12),m(.12)),GRI,(pq[0]+bq[0])/2,h0+m(3.2),(pq[1]+bq[1])/2,F.ry);
     add(cub(m(.05),m(1.05),m(1.8)),BLA,bq[0],h0+m(3.3),bq[1],F.ry);const aq=F.p(ue-s*m(.5),0),ar=new THREE.TorusGeometry(m(.23),m(.02),5,14);ar.rotateX(Math.PI/2);add(ar,ROJ,aq[0],h0+m(3.05),aq[1]);
     const zz=Math.min(m(2.6),(v1-v0)*.35);ln(ue,-zz,ue-s*m(4.5),-zz);ln(ue,zz,ue-s*m(4.5),zz);ln(ue-s*m(4.5),-zz,ue-s*m(4.5),zz)}
    else{// portería de fútbol sala
     const Wp=Math.min(m(3),(v1-v0)*.5);for(const t of[-1,1]){const q=F.p(ue,t*Wp/2);add(cil(m(.05),m(.05),m(2),6),BLA,q[0],h0+m(1),q[1],0,true)}const q=F.p(ue,0);add(cub(m(.1),m(.1),Wp),BLA,q[0],h0+m(2),q[1],F.ry);
     const red=new THREE.BoxGeometry(m(1),m(2),Wp);const rq=F.p(ue+s*m(.5),0);add(red,REDM,rq[0],h0+m(1),rq[1],F.ry);ln(ue,-Wp*.9,ue-s*m(3),-Wp*.6);ln(ue-s*m(3),-Wp*.6,ue-s*m(3),Wp*.6);ln(ue-s*m(3),Wp*.6,ue,Wp*.9)}}
   // valla alta en los lados cortos (balones) y farolas de pista
   for(const s of[-1,1]){const A=F.p(s*(L/2+m(.3)),-W/2),B=F.p(s*(L/2+m(.3)),W/2),l=Math.hypot(B[0]-A[0],B[1]-A[1]);for(let k=0;k<=4;k++){const x=A[0]+(B[0]-A[0])*k/4,z=A[1]+(B[1]-A[1])*k/4;add(cil(m(.05),m(.05),m(4),5),VERJ,x,h0+m(2),z)}
    const net=new THREE.PlaneGeometry(l,m(3.8));add(net,VERJM,(A[0]+B[0])/2,h0+m(2),(A[1]+B[1])/2,-Math.atan2(B[1]-A[1],B[0]-A[0]))}}
  // parque infantil: caucho, dos juegos de columpios, torre con tobogán, cúpula de cuerdas, balancín y muelles
  {const X=D.xogos.slice(0,-1);await losa(X,CAU2,.004,.005,null,1/m(3));huella(X);let cx=0,cz=0;for(const q of X){cx+=q[0];cz+=q[1]}cx/=X.length;cz/=X.length;
   const e=[X[1][0]-X[0][0],X[1][1]-X[0][1]],le=Math.hypot(e[0],e[1]),F=MARCO(cx,cz,[e[0]/le,e[1]/le]);let u0=9,u1=-9,v0=9,v1=-9;for(const q of X){const p=[q[0]-cx,q[1]-cz],u=p[0]*e[0]/le+p[1]*e[1]/le,v=-p[0]*e[1]/le+p[1]*e[0]/le;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
   const y=gy(cx,cz)+.004,P=(fu,fv)=>F.p(u0+(u1-u0)*fu,v0+(v1-v0)*fv);
   const columpio=(fu,fv,col)=>{const c=P(fu,fv),A=F.p(0,0),du=[F.p(1,0)[0]-A[0],F.p(1,0)[1]-A[1]],dv=[F.p(0,1)[0]-A[0],F.p(0,1)[1]-A[1]],Lc=m(3.2),H=m(2.4);
    const q=(u,v)=>[c[0]+du[0]*u+dv[0]*v,c[1]+du[1]*u+dv[1]*v];for(const s of[-1,1]){const t=q(s*Lc/2,0);for(const w of[-1,1]){const b=q(s*Lc/2,w*m(.9));barra([b[0],y,b[1]],[t[0],y+H,t[1]],m(.05),col,6,true)}}
    const t1=q(-Lc/2,0),t2=q(Lc/2,0);barra([t1[0],y+H,t1[1]],[t2[0],y+H,t2[1]],m(.05),col);for(const u of[-m(.75),m(.75)]){const sq=q(u,0);add(cub(m(.5),m(.05),m(.25)),NEG,sq[0],y+m(.45),sq[1],F.ry);barra([sq[0],y+m(.47),sq[1]],[sq[0],y+H,sq[1]],m(.012),GRI,4)}};
   columpio(.2,.25,AZU);columpio(.2,.72,ROJ);
   {const q=P(.62,.5),H=m(1.4);for(const[du,dv]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const p=F.p(0,0),c=[q[0]+(F.p(du*m(.8),dv*m(.8))[0]-p[0]),q[1]+(F.p(du*m(.8),dv*m(.8))[1]-p[1])];add(cil(m(.07),m(.07),m(3),6),AMA,c[0],y+m(1.5),c[1],0,true)}
    add(cub(m(1.7),m(.1),m(1.7)),MADH,q[0],y+H,q[1],F.ry);const te=new THREE.ConeGeometry(m(1.25),m(1),4);add(te,ROJ,q[0],y+m(3.5),q[1],F.ry+Math.PI/4);
    const fin=F.p(0,0),d=[F.p(1,0)[0]-fin[0],F.p(1,0)[1]-fin[1]],Lt=m(3.2),tb=new THREE.BoxGeometry(Lt,m(.06),m(.6));tb.rotateZ(-Math.atan2(H,Lt));add(tb,VER,q[0]+d[0]*(m(.85)+Lt/2),y+H/2,q[1]+d[1]*(m(.85)+Lt/2),F.ry);
    for(let k=0;k<5;k++){const sq=[q[0]-d[0]*(m(.9)+k*m(.25)),q[1]-d[1]*(m(.9)+k*m(.25))];add(cub(m(.22),m(.05),m(.6)),MADH,sq[0],y+H-k*m(.28),sq[1],F.ry)}}
   {const q=P(.84,.22);const cu=new THREE.SphereGeometry(m(1.6),10,6,0,Math.PI*2,0,Math.PI/2);add(cu,REDM,q[0],y,q[1]);
    for(let k=0;k<8;k++){const a=k/8*Math.PI;const t=new THREE.TorusGeometry(m(1.6),m(.025),4,16,Math.PI);t.rotateY(a);add(t,ROJ,q[0],y,q[1])}for(let k=1;k<3;k++){const r=m(1.6)*Math.cos(k*.5),h=m(1.6)*Math.sin(k*.5),t=new THREE.TorusGeometry(r,m(.025),4,18);t.rotateX(Math.PI/2);add(t,ROJ,q[0],y+h,q[1])}}
   {const q=P(.84,.75);add(cub(m(.3),m(.5),m(.3)),AMA,q[0],y+m(.25),q[1],F.ry);add(cub(m(3),m(.08),m(.28)),AZU,q[0],y+m(.54),q[1],F.ry);for(const s of[-1,1]){const h=F.p(0,0),d=[F.p(1,0)[0]-h[0],F.p(1,0)[1]-h[1]];add(cub(m(.08),m(.3),m(.5)),NEG,q[0]+d[0]*s*m(1.3),y+m(.72),q[1]+d[1]*s*m(1.3),F.ry)}}
   for(const[fu,fv,c]of[[.45,.12,VER],[.45,.88,AMA],[.62,.12,ROJ]]){const q=P(fu,fv);add(cil(m(.08),m(.08),m(.5),6),GRI,q[0],y+m(.25),q[1]);const g=new THREE.SphereGeometry(m(.35),8,6);g.scale(1.5,1,.8);add(g,c,q[0],y+m(.7),q[1],F.ry)}
   for(const[fu,fv]of[[-.06,.35],[-.06,.65],[1.06,.5]]){const q=P(fu,fv);if(T(q[0],q[1])!==2)banco(q[0],q[1],F.ry+Math.PI/2)}}
  for(const A of D.aparca){const Ac=A[0][0]===A[A.length-1][0]?A.slice(0,-1):A;await losa(Ac,ASF,.0032,.006,null,1/m(4));huella(Ac)}
  }
 await tzCede(); // =========================================================== 5) Capela de San Amaro y su praza
 {const Pz=D.praza,CA=D.capela,FC=MARCO(CA.c[0],CA.c[1],CA.ax),L=Math.max(CA.L,m(7)),W=Math.max(CA.W,m(4.8));
  const PZ=Pz.slice(0,Pz.length);await losa(PZ,LOS,.0035,.005,null,1/m(3),(x,z)=>{const p=[x-CA.c[0],z-CA.c[1]],u=p[0]*CA.ax[0]+p[1]*CA.ax[1],v=-p[0]*CA.ax[1]+p[1]*CA.ax[0];return T(x,z)===2||(Math.abs(u)<L/2+.004&&Math.abs(v)<W/2+.004)});huella(PZ);
  const Q=rect(FC,-L/2,L/2,-W/2,W/2);quitaBloque(crece(Q,.004));huella(crece(Q,.008));let hmin=9,hmax=-9;for(const q of Q){const h=gy(q[0],q[1]);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h)}const y0=hmax+m(.2),H=m(4.6),ry=FC.ry;
  add(cub(L+m(.4),y0-hmin+m(.2),W+m(.4)),GRA2,CA.c[0],hmin-m(.2)+(y0-hmin+m(.2))/2,CA.c[1],ry,true);add(cajaUV(L,H,W,m(3)),SIL,CA.c[0],y0+H/2,CA.c[1],ry,true);add(cub(L+m(.3),m(.25),W+m(.3)),GRA,CA.c[0],y0+H+m(.12),CA.c[1],ry);
  add(tejado(L,W,m(1.9),m(.3)),TEJ,CA.c[0],y0+H+m(.25),CA.c[1],ry);
  // fachada a la praza: puerta, ventanuco y espadaña con su campana
  const uf=L/2,pe=piñon(W+m(.3),m(1.9));pe.rotateY(Math.PI/2);const fq=FC.p(uf+m(.05),0);add(pe,SILS,fq[0],y0+H+m(.25),fq[1],ry);
  const pq=FC.p(uf+m(.04),0);add(cub(m(.1),m(2.4),m(1.4)),PUE,pq[0],y0+m(1.2),pq[1],ry);const mo=new THREE.TorusGeometry(m(.85),m(.13),5,12,Math.PI);mo.rotateY(Math.PI/2);add(mo,GRA,FC.p(uf+m(.1),0)[0],y0+m(2.4),FC.p(uf+m(.1),0)[1],ry);
  for(const s of[-1,1]){const c_=FC.p(uf+m(.1),s*m(.85));add(cub(m(.22),m(2.4),m(.25)),GRA,c_[0],y0+m(1.2),c_[1],ry)}
  const es=FC.p(uf-m(.1),0),yE=y0+H+m(1.9);add(cub(m(.5),m(2.4),m(1.8)),SIL,es[0],yE+m(.6),es[1],ry,true);const arc=new THREE.TorusGeometry(m(.42),m(.1),5,10,Math.PI);arc.rotateY(Math.PI/2);
  add(cub(m(.52),m(.9),m(.84)),VIDO,es[0],yE+m(.75),es[1],ry);add(new THREE.CylinderGeometry(m(.22),m(.32),m(.45),10),BRO,es[0],yE+m(.85),es[1]);const pn=piñon(m(1.8),m(.7));pn.rotateY(Math.PI/2);add(pn,GRA,es[0]+0,yE+m(1.8),es[1],ry);
  add(cub(m(.08),m(.8),m(.08)),HIE,es[0],yE+m(2.85),es[1],ry);add(cub(m(.08),m(.08),m(.45)),HIE,es[0],yE+m(2.95),es[1],ry);
  for(const s of[-1,1]){const p=FC.p(uf+m(.06),s*(W/2-m(.2)));add(cub(m(.1),H,m(.35)),GRA,p[0],y0+H/2,p[1],ry)}
  // bancos y carballos en la praza
  let cx=0,cz=0;for(const q of Pz){cx+=q[0];cz+=q[1]}cx/=Pz.length;cz/=Pz.length;let nb=0,nc=0;
  for(let k=0;k<60&&(nb<4||nc<2);k++){const x=cx+(rn()-.5)*.18,z=cz+(rn()-.5)*.18;if(!dentroP(Pz,x,z)||dPol(Pz,x,z)<m(1.5))continue;const p=[x-CA.c[0],z-CA.c[1]],u=p[0]*CA.ax[0]+p[1]*CA.ax[1],v=-p[0]*CA.ax[1]+p[1]*CA.ax[0];if(Math.abs(u)<L/2+m(3)&&Math.abs(v)<W/2+m(3))continue;
   if(nc<2&&dPol(Pz,x,z)>m(3)){carballo(x,z,.9);nc++}else if(nb<4){banco(x,z,ry+(rn()<.5?0:Math.PI/2));nb++}}
  const fl=FC.p(uf+m(4),W/2+m(1.5));if(dentroP(Pz,fl[0],fl[1]))farola(fl[0],fl[1])}
 await tzCede(); // =========================================================== 6) Camiño Real empedrado y escaleras de Rúa da Parada
 for(const L of D.camreal)cinta(L,m(3.2),LOS,.0036,1/m(3));
 {const E=D.escaleira,a=E[0],b=E[1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(4,Math.round(l/m(.4))),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]);const ya=gy(a[0],a[1]),yb=gy(b[0],b[1]);
  for(let k=0;k<n;k++){const t=(k+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=ya+(yb-ya)*(k+1)/n;add(cub(l/n+m(.05),Math.max(m(.2),y-Math.min(ya,yb)+m(.1)),m(2.4)),GRA,x,(y+Math.min(ya,yb)-m(.1))/2,z,ang,true)}
  for(const s of[-1,1]){const nx=-(b[1]-a[1])/l*s*m(1.3),nz=(b[0]-a[0])/l*s*m(1.3);barra([a[0]+nx,ya+m(.9),a[1]+nz],[b[0]+nx,yb+m(.9),b[1]+nz],m(.03),HIE)}}
 await tzCede(); // =========================================================== 7) marquesinas de Vitrasa y fuentes
 const MAR=[];for(const[x0,z0,nom]of D.bus){// el punto de OSM cae en la calzada o en la acera: se busca el borde de la acera más cercano, mirando a la calle
  let best=null;for(let k=0;k<36;k++){const a=k/36*6.283;for(let r=.004;r<.05;r+=.003){const x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;if(T(x,z)===2)continue;let ok=true;for(const d of[.006,.012])if(T(x+Math.cos(a)*d,z+Math.sin(a)*d)===2)ok=false;if(!ok)continue;
    let road=0;for(const d of[.012,.02,.03])if(T(x-Math.cos(a)*d,z-Math.sin(a)*d)===2)road++;if(road>=2&&(!best||r<best[1]))best=[a,r];break}}
  if(!best)continue;const a=best[0],x=x0+Math.cos(a)*(best[1]+.006),z=z0+Math.sin(a)*(best[1]+.006);if(MAR.some(p=>Math.hypot(p[0]-x,p[1]-z)<.03))continue;const y=gy(x,z),Wm=m(3.6),Hm=m(2.5),ang=a+Math.PI/2;
  for(const s of[-1,1])add(cub(m(.08),Hm,m(.08)),GRI,x+Math.cos(ang)*s*Wm/2,y+Hm/2,z+Math.sin(ang)*s*Wm/2,0,true);add(cub(Wm+m(.3),m(.1),m(1.5)),GRI,x-Math.cos(a)*m(.1),y+Hm,z-Math.sin(a)*m(.1),-ang);
  add(cub(Wm,Hm-m(.3),m(.03)),CRI,x+Math.cos(a)*m(.55),y+(Hm-m(.3))/2+m(.15),z+Math.sin(a)*m(.55),-ang);add(cub(m(2.2),m(.05),m(.4)),MAD,x+Math.cos(a)*m(.3),y+m(.48),z+Math.sin(a)*m(.3),-ang);
  const sx=x-Math.cos(a)*m(.6)+Math.cos(ang)*Wm*.7,sz=z-Math.sin(a)*m(.6)+Math.sin(ang)*Wm*.7;add(cil(m(.04),m(.04),m(2.6),6),GRI,sx,y+m(1.3),sz);const pl=new THREE.PlaneGeometry(m(.5),m(.5));add(pl,VIT,sx,y+m(2.35),sz,-a+Math.PI/2);const pl2=new THREE.PlaneGeometry(m(.5),m(.5));pl2.rotateY(Math.PI);add(pl2,VIT,sx,y+m(2.35),sz,-a+Math.PI/2);
  MAR.push([x,z])}
 MT.marquesinas=MAR.length;
 for(const[x0,z0]of D.fontes){let x=x0,z=z0;for(let k=0;k<12&&T(x,z)===2;k++){x=x0+Math.cos(k)*.012;z=z0+Math.sin(k)*.012}if(T(x,z)===2)continue;const y=gy(x,z);
  add(cub(m(.9),m(.15),m(.6)),GRA2,x,y+m(.07),z,0);add(cub(m(.45),m(1.05),m(.35)),GRA,x,y+m(.6),z,0,true);add(cub(m(.55),m(.12),m(.45)),GRA,x,y+m(1.16),z);add(cil(m(.02),m(.02),m(.18),5).rotateZ(Math.PI/2),BRO,x+m(.28),y+m(.9),z);add(cub(m(.4),m(.12),m(.4)),GRA2,x+m(.45),y+m(.3),z)}
 await tzCede(); // =========================================================== 8) petróglifo de Redondelos y castro de Matamá
 {const[x,z]=D.petroglifo;const y=gy(x,z),g=new THREE.DodecahedronGeometry(m(2.4),1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const vy=p.getY(i);p.setY(i,vy*(vy>0?.32:.5));p.setX(i,p.getX(i)*(1.2+Math.sin(i)*.08));p.setZ(i,p.getZ(i)*(.95+Math.cos(i*1.7)*.08))}
  add(g,GRA2,x,y+m(.15),z,.6,true);for(let k=0;k<4;k++){const r=m(.25+k*.22),c=new THREE.TorusGeometry(r,m(.035),4,24);c.rotateX(Math.PI/2);add(c,GRAO,x-m(.5),y+m(.92)-k*m(.025),z+m(.2))}
  for(let k=0;k<3;k++){const c=new THREE.TorusGeometry(m(.18+k*.16),m(.03),4,20);c.rotateX(Math.PI/2);add(c,GRAO,x+m(.9),y+m(.8),z-m(.4))}add(new THREE.CircleGeometry(m(.08),8).rotateX(-Math.PI/2),GRAO,x-m(.5),y+m(.95),z+m(.2));
  panel(x+m(3.5),z+m(1),.4);huella([[x-.05,z-.05],[x+.05,z-.05],[x+.05,z+.05],[x-.05,z+.05]])}
 {const[x,z]=D.castro;const R_=m(26);for(let k=0;k<22;k++){if(k%5===3)continue;const a=k/22*Math.PI*2,b=(k+1)/22*Math.PI*2;const xa=x+Math.cos(a)*R_,za=z+Math.sin(a)*R_*.75,xb=x+Math.cos(b)*R_,zb=z+Math.sin(b)*R_*.75;
   const l=Math.hypot(xb-xa,zb-za),y=Math.min(gy(xa,za),gy(xb,zb)),h=m(.6+rn()*.9);add(cajaUV(l,h+m(.3),m(1.1),m(2)),SIL,(xa+xb)/2,y-m(.3)+(h+m(.3))/2,(za+zb)/2,-Math.atan2(zb-za,xb-xa),true);
   if(rn()<.4)add(new THREE.DodecahedronGeometry(m(.4),0),MUS,(xa+xb)/2+m(.8),y+m(.15),(za+zb)/2)}
  panel(x+R_+m(3),z,Math.PI/2)}
 await tzCede(); // =========================================================== 9) hórreos
 const HOR=[];for(const[x,z,an,tipo]of D.horreos){if(T(x,z)!==1)continue;const ax=[Math.cos(an),Math.sin(an)],F=MARCO(x,z,ax),L=tipo===2?m(7.5):m(4.6),W=m(1.5),y=Math.max(gy(F.p(L/2,0)[0],F.p(L/2,0)[1]),gy(F.p(-L/2,0)[0],F.p(-L/2,0)[1]),gy(x,z));
  const np=tipo===2?3:2,ry=F.ry,piedra=tipo!==1;
  // pegollos (pies) con su tornarratos (losa redonda) y la soleira de granito
  for(let i=0;i<np;i++){const u=-L/2+m(.4)+i*(L-m(.8))/(np-1);for(const s of[-1,1]){const p=F.p(u,s*(W/2-m(.25)));const yb=gy(p[0],p[1]);add(new THREE.CylinderGeometry(m(.18),m(.26),y+m(1.1)-yb+m(.1),5),GRA,p[0],(y+m(1.1)+yb-m(.1))/2,p[1],0,true);
    add(new THREE.CylinderGeometry(m(.38),m(.38),m(.12),8),GRA,p[0],y+m(1.16),p[1])}}
  add(cub(L+m(.2),m(.2),W+m(.25)),GRA,x,y+m(1.32),z,ry);
  // cámara: granito con ranuras (o madera en tablillas), y las columnas de las esquinas
  const Hc=m(1.7),yc=y+m(1.42);if(piedra){for(const s of[-1,1]){const p=F.p(0,s*(W/2-m(.06)));add(cub(L-m(.2),Hc,m(.12)),GRA,p[0],yc+Hc/2,p[1],ry,true);for(let k=1;k<Math.round(L/m(.9));k++){const q=F.p(-L/2+k*m(.9),s*(W/2-m(.0)));add(cub(m(.06),Hc*.86,m(.02)),GRAO,q[0],yc+Hc/2,q[1],ry)}}}
  else{for(const s of[-1,1])for(let k=0;k<Math.round(L/m(.16));k++){const q=F.p(-L/2+m(.1)+k*m(.16),s*(W/2-m(.05)));add(cub(m(.11),Hc,m(.05)),MADH,q[0],yc+Hc/2,q[1],ry)}}
  for(const s of[-1,1]){const p=F.p(s*(L/2-m(.08)),0);add(cub(m(.16),Hc,W),piedra?GRA:MAD2,p[0],yc+Hc/2,p[1],ry,true);
   // remate de los piñones: cruz en un lado y pináculo en el otro
   const pn=piñon(W+m(.1),m(.75));pn.rotateY(Math.PI/2);add(pn,piedra?GRA:MAD2,p[0],yc+Hc,p[1],ry);const ty=yc+Hc+m(.75);
   if(s>0){add(cub(m(.12),m(.7),m(.12)),GRA,p[0],ty+m(.35),p[1],ry);add(cub(m(.12),m(.12),m(.45)),GRA,p[0],ty+m(.5),p[1],ry)}else add(new THREE.ConeGeometry(m(.14),m(.6),6),GRA,p[0],ty+m(.3),p[1])}
  for(const[su,sv]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const p=F.p(su*(L/2-m(.1)),sv*(W/2-m(.08)));add(cub(m(.16),Hc,m(.16)),GRA,p[0],yc+Hc/2,p[1],ry)}
  const tj=tejado(L,W,m(.75),m(.3));add(tj,TEJ,x,yc+Hc,z,ry);add(cub(L+m(.5),m(.1),m(.2)),GRA,x,yc+Hc+m(.77),z,ry);
  huella([F.p(-L/2-m(1),-W/2-m(1)),F.p(L/2+m(1),-W/2-m(1)),F.p(L/2+m(1),W/2+m(1)),F.p(-L/2-m(1),W/2+m(1))]);HOR.push([x,z])}
 MT.horreos=HOR.length;
 // ===================== quitar los árboles sueltos que caían encima =====================
 {const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;let bx0=9e9,bx1=-9e9,bz0=9e9,bz1=-9e9;for(const P of zonas)for(const q of P){bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);bz0=Math.min(bz0,q[1]);bz1=Math.max(bz1,q[1])}
  const enZ=(x,z)=>{for(const P of zonas)if(dentroP(P,x,z))return true;return false};
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.mt||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<bx0||w.x>bx1||w.z<bz0||w.z>bz1)continue;if(enZ(w.x,w.z)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});MT.oc=n}
 // ===================== juntar por material =====================
 for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='piezas_matama_suelo';mm.receiveShadow=true;G.add(mm)}
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_matama_solidas':'piezas_matama';mm.castShadow=!LT&&mat!==CRI&&mat!==VERJM&&mat!==REDM;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 // el detalle cuelga de la zona: se va con ella cuando se descarga
 junta(PARTS,false);root.add(G);junta(SOLID,true);MT.G=G;MT.ms=Math.round(performance.now()-t0);MT.hecha=1}
const VERJM=new THREE.MeshStandardMaterial({color:0x2e5a3a,transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide,roughness:.7}),REDM=new THREE.MeshStandardMaterial({color:0xf2f2ee,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide,roughness:.8});
// ---------- fin de matama.js
