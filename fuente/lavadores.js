// ---------- Lavadores y Bembrive con detalle (lavadores.js) ----------
// Zona 'este' (Lavadores y Bembrive), con las fichas del Concello de Vigo, Turismo de Vigo y Turismo Rías Baixas como
// referencia (la geometría es propia):
// · Igrexa de Santiago de Bembrive (románico de transición, finales del s. XII): nave de sillería con canecillos bajo la
//   cornisa, capilla mayor rectangular más baja, portada con tres arquivoltas sobre columnas y tímpano liso, óculo,
//   espadaña de dos vanos con sus campanas y sacristía. Adro enlosado con su muro, cruceiro, camelios y farolas.
// · Cemiterio de Bembrive junto al Camiño do Cemiterio: muro encalado, filas de nichos, panteones, cruces y cipreses.
// · Igrexa de Santa Cristina de Lavadores (reconstruida a finales del s. XIX sobre el templo de 1201): nave alta de
//   granito con ventanas de medio punto, torre campanario con cúpula, pórtico de triple arcada ante la portada y, a la
//   entrada, el Cristo del antiguo cruceiro que da nombre a O Calvario. Atrio enlosado (el de los Maios y la danza).
// · Arranque de la Senda da Auga por el Camiño da Traída das Augas: canal de piedra con agua, senda de tierra,
//   valado de madera, bancos y panel.
// · Parroquia rural: muros de granito a lo largo de camiños y estradas (con huecos de portal), postes de la luz de
//   madera y de hormigón con su tendido y farolas de brazo, cruceiros en los cruces y hórreos de piedra y de madera.
// Datos (coordenadas del juego): fuente/herramientas/lavadores_hornear.py; posiciones ancladas a las calles de
// vigo_calles.json y a los bloques del catastro de la zona (aproximadas).
const LVD=__LAVADORES_DATOS__;
const LV={hecha:0,root:null};window.__LV=LV;
function lvChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='este'&&q.root.parent);if(!z||LV.root===z.root)return;
 const r=z.root;const c=LVD.bembrive.c;if(sueloRap(c[0],c[1])==null)return;LV.root=r;
 setTimeout(()=>{if(!r.parent)return;try{lvCrea(r)}catch(e){console.warn('lavadores',e);LV.err=String(e)+' '+String(e.stack).slice(0,600)}},2900)}
function lvCrea(root){const t0=performance.now(),LT=!!window.LITE,D=LVD,G=new THREE.Group();G.name='lavadores_detalle';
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
 const tPAN=lienzo(256,128,(x,W,H)=>{x.fillStyle='#5b4a35';x.fillRect(0,0,W,H);x.fillStyle='#efe6cf';x.fillRect(8,8,W-16,H-16);x.fillStyle='#3a2d1e';x.font='bold 22px Georgia,serif';x.textAlign='center';x.fillText('SENDA DA AUGA',W/2,40);x.font='16px Georgia,serif';x.fillText('Lavadores · Bembrive',W/2,66);x.fillStyle='#7a6a50';for(let i=0;i<3;i++)x.fillRect(30,82+i*10,W-60-r2()*40,4)});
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
 const losa=(P,mat,h=.003,paso=.006,h0=null,uvk=1/m(3),fuera=null)=>{let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const nx=Math.ceil((x1-x0)/paso),ny=Math.ceil((y1-y0)/paso),H=[];for(let j=0;j<=ny;j++){H[j]=[];for(let i=0;i<=nx;i++){const x=x0+i*paso,y=y0+j*paso;H[j][i]=h0!=null?h0:gy(x,y)+h}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*paso,y=y0+j*paso;if(!dentroP(P,x+paso/2,y+paso/2)||(fuera&&fuera(x+paso/2,y+paso/2)))continue;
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
 const AGU=M(0x3b6a74,{roughness:.12,metalness:.15}),HORM=M(0x9c988e,{roughness:.9}),PIE=M(0xd9c9a8,{roughness:.6}),TUN=M(0x6b2a2a,{roughness:.8}),
  HUE=M(0x1a1714,{roughness:1}),CAB=new THREE.MeshBasicMaterial({color:0x1b1b1b});
 const orienta=(c,ax,cs)=>((cs[0]-c[0])*ax[0]+(cs[1]-c[1])*ax[1])<0?[-ax[0],-ax[1]]:ax;// u>0 = lado de la calle (fachada)
 const arco=(r,t,mat,q,y,ry,ancho=null)=>{const g=new THREE.TorusGeometry(r,t,5,14,Math.PI);if(ancho)g.scale(1,1,ancho/t);g.rotateY(Math.PI/2);add(g,mat,q[0],y,q[1],ry)};
 const disco=(r,mat,q,y,ry,medio=false)=>{const g=new THREE.CircleGeometry(r,16,0,medio?Math.PI:Math.PI*2);g.rotateY(Math.PI/2);add(g,mat,q[0],y,q[1],ry)};
 const campana=(x,y,z)=>{add(new THREE.CylinderGeometry(m(.16),m(.34),m(.5),10,1,true),BRO,x,y,z);add(new THREE.SphereGeometry(m(.17),8,5,0,Math.PI*2,0,Math.PI/2),BRO,x,y+m(.25),z);add(cub(m(.1),m(.25),m(.1)),HIE,x,y+m(.45),z)};
 const cruz=(x,y,z,ry,h=m(1),mat=HIE)=>{add(cub(m(.1),h,m(.1)),mat,x,y+h/2,z,ry);add(cub(m(.1),m(.1),h*.55),mat,x,y+h*.7,z,ry)};
 const nivel=(Q)=>{let a=9,b=-9;for(const q of Q){const h=gy(q[0],q[1]);a=Math.min(a,h);b=Math.max(b,h)}return[a,b]};
 // =========================================================== 1) Igrexa de Santiago de Bembrive
 const BB=D.bembrive,axB=orienta(BB.c,BB.ax,BB.calle),FB=MARCO(BB.c[0],BB.c[1],axB);
 const LtB=Math.max(BB.L,m(21)),WnB=m(8.2),LcB=m(6.2),WcB=m(5.8),LnB=LtB-LcB,uFB=LtB/2,uAB=-LtB/2;let y0B=0;
 {const F=FB,ry=F.ry,Wq=Math.max(BB.W,WnB)/2+m(.6),Pq=rect(F,-LtB/2-m(.6),LtB/2+m(.6),-Wq,Wq);LV.ocB=quitaBloque(Pq);huella(crece(Pq,.01));
  const[hmin,hmax]=nivel(Pq),y0=y0B=hmax+m(.25),Hn=m(6.6),Hc=m(5.3);
  {const q=F.p(0,0);add(cub(LtB+m(.8),y0-hmin+m(.4),WnB+m(.8)),GRA2,q[0],hmin-m(.4)+(y0-hmin+m(.4))/2,q[1],ry,true)}
  // nave con canecillos, contrafuertes, saeteras y puerta lateral
  {const q=F.p(uFB-LnB/2,0);add(cajaUV(LnB,Hn,WnB,m(4)),SIL,q[0],y0+Hn/2,q[1],ry,true);add(cub(LnB+m(.3),m(.25),WnB+m(.5)),GRA,q[0],y0+Hn+m(.12),q[1],ry);add(tejado(LnB,WnB,m(2.7),m(.3)),TEJ,q[0],y0+Hn+m(.25),q[1],ry);
   for(const s of[-1,1])for(let u=uFB-LnB+m(.6);u<uFB-m(.4);u+=m(.85)){const c=F.p(u,s*(WnB/2+m(.12)));add(cub(m(.22),m(.32),m(.3)),GRA2,c[0],y0+Hn-m(.15),c[1],ry)}
   for(const s of[-1,1])for(let k=1;k<=2;k++){const u=uFB-LnB*k/3;const c=F.p(u,s*(WnB/2+m(.3)));add(cub(m(.9),Hn*.85,m(.6)),SIL,c[0],y0+Hn*.425,c[1],ry,true);
    const w=F.p(u+LnB/6,s*(WnB/2+m(.02)));add(cub(m(.35),m(1.6),m(.06)),VIDO,w[0],y0+Hn*.62,w[1],ry)}
   const w=F.p(uFB-LnB*.42,WnB/2+m(.03));add(cub(m(1.2),m(2.3),m(.08)),PUE,w[0],y0+m(1.15),w[1],ry);arco(m(.7),m(.1),GRA,F.p(uFB-LnB*.42,WnB/2+m(.06)),y0+m(2.3),ry+Math.PI/2);
   for(const u of[uFB,uFB-LnB]){const p=F.p(u,0);const pn=piñon(WnB+m(.1),m(2.7));pn.rotateY(Math.PI/2);add(pn,SILS,p[0],y0+Hn+m(.25),p[1],ry)}}
  // capilla mayor rectangular, más baja, con canecillos y saetera; sacristía al lado
  {const q=F.p(uAB+LcB/2,0);add(cajaUV(LcB,Hc,WcB,m(4)),SIL,q[0],y0+Hc/2,q[1],ry,true);add(cub(LcB+m(.3),m(.22),WcB+m(.45)),GRA,q[0],y0+Hc+m(.11),q[1],ry);add(tejado(LcB,WcB,m(2.1),m(.25)),TEJ,q[0],y0+Hc+m(.22),q[1],ry);
   for(const s of[-1,1])for(let u=uAB+m(.5);u<uAB+LcB-m(.3);u+=m(.85)){const c=F.p(u,s*(WcB/2+m(.12)));add(cub(m(.2),m(.3),m(.28)),GRA2,c[0],y0+Hc-m(.14),c[1],ry)}
   const p=F.p(uAB,0);const pn=piñon(WcB+m(.1),m(2.1));pn.rotateY(Math.PI/2);add(pn,SILS,p[0],y0+Hc+m(.22),p[1],ry);cruz(p[0],y0+Hc+m(2.3),p[1],ry,m(.9),GRA);
   const w=F.p(uAB-m(.03),0);add(cub(m(.06),m(1.4),m(.3)),VIDO,w[0],y0+Hc*.6,w[1],ry);
   const sq=F.p(uAB+LcB/2,-(WcB/2+m(2.1)));add(cajaUV(m(4.2),m(3.6),m(4),m(4)),SIL,sq[0],y0+m(1.8),sq[1],ry,true);add(tejado(m(4.2),m(4),m(1.1),m(.2)),TEJ,sq[0],y0+m(3.6),sq[1],ry)}
  // portada: cuerpo saliente, tres arquivoltas sobre columnas, tímpano liso; óculo; espadaña de dos vanos
  {const pq=F.p(uFB+m(.25),0);add(cajaUV(m(.5),m(4.6),m(3.8),m(3)),SIL,pq[0],y0+m(2.3),pq[1],ry,true);
   const dq=F.p(uFB+m(.52),0);add(cub(m(.06),m(2.6),m(1.5)),PUE,dq[0],y0+m(1.3),dq[1],ry);disco(m(.76),GRA2,F.p(uFB+m(.54),0),y0+m(2.6),ry,true);
   for(let k=0;k<3;k++){const r=m(.86+k*.3);arco(r,m(.12),GRA,F.p(uFB+m(.53)+m(.03)*k,0),y0+m(2.6),ry);
    for(const s of[-1,1]){const c=F.p(uFB+m(.58),s*r);add(cil(m(.1),m(.1),m(2.5),6),GRA,c[0],y0+m(1.25),c[1]);add(cub(m(.28),m(.22),m(.28)),GRA2,c[0],y0+m(2.55),c[1],ry)}}
   arco(m(.62),m(.13),GRA,F.p(uFB+m(.05),0),y0+m(5.35),ry);disco(m(.56),VIDO,F.p(uFB+m(.03),0),y0+m(5.35),ry);
   const ye=y0+m(6.6)+m(2.1),ex=uFB-m(.25);// espadaña sobre el piñón de la fachada
   {const q=F.p(ex,0);add(cajaUV(m(.7),m(1.3),m(3.8),m(3)),SIL,q[0],ye+m(.65),q[1],ry,true)}
   for(const v of[-m(1.65),0,m(1.65)]){const q=F.p(ex,v);add(cajaUV(m(.7),m(1.7),v?m(.5):m(.6),m(3)),SIL,q[0],ye+m(1.3)+m(.85),q[1],ry,true)}
   for(const s of[-1,1]){const q=F.p(ex,s*m(.83));arco(m(.55),m(.13),SIL,q,ye+m(3),ry,m(.33));campana(q[0],ye+m(2.25),q[1])}
   {const q=F.p(ex,0);add(cajaUV(m(.7),m(.6),m(3.8),m(3)),SIL,q[0],ye+m(3.85),q[1],ry);add(cub(m(.85),m(.15),m(4)),GRA,q[0],ye+m(4.2),q[1],ry);
    const pn=piñon(m(3.8),m(1));pn.rotateY(Math.PI/2);add(pn,SILS,q[0],ye+m(4.27),q[1],ry);cruz(q[0],ye+m(5.2),q[1],ry,m(1.2),GRA)}
   for(const s of[-1,1]){const q=F.p(ex,s*m(1.8));add(new THREE.ConeGeometry(m(.16),m(.7),6),GRA,q[0],ye+m(4.6),q[1]);add(new THREE.SphereGeometry(m(.12),6,4),GRA,q[0],ye+m(5),q[1])}}
  LV.bembrive=[BB.c[0],BB.c[1]]}
 // adro de Bembrive: enlosado alrededor, muro bajo de granito, cruceiro, camelios, cipreses y farolas
 {const F=FB,A=rect(F,uAB-m(5),uFB+m(11),-WnB/2-m(6),WnB/2+m(6)),dentroIg=(x,z)=>{const p=[x-BB.c[0],z-BB.c[1]],u=p[0]*axB[0]+p[1]*axB[1],v=-p[0]*axB[1]+p[1]*axB[0];return u>uAB-m(.4)&&u<uFB+m(.8)&&Math.abs(v)<WnB/2+m(3.2)};
  losa(A,LOS,.0035,.005,null,1/m(3),(x,z)=>dentroIg(x,z)||T(x,z)===2);huella(A);
  const Am=[...A,A[0]];for(let i=0;i<4;i++){const a=Am[i],b=Am[i+1];// muro con un hueco de entrada en el lado de la fachada
   const L_=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(L_/m(2)));let tr=[];
   for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,fr=i===1&&Math.abs(k/n-.5)<.17;if(T(x,z)===2||fr){if(tr.length>1)cintaMuro(tr,m(1),m(.5));tr=[];continue}tr.push([x,z])}if(tr.length>1)cintaMuro(tr,m(1),m(.5))}
  const cq=F.p(uFB+m(7),0);if(T(cq[0],cq[1])!==2)cruceiro(cq[0],cq[1],F.ry,m(4));
  for(const[u,v,t]of[[uAB-m(2.5),-WnB/2-m(3.5),0],[uAB-m(2.5),WnB/2+m(3.5),0],[0,WnB/2+m(4.2),1],[-LtB/4,-WnB/2-m(4.2),1],[uFB+m(9),-WnB/2-m(4),2],[uFB+m(9),WnB/2+m(4),2]]){const q=F.p(u,v);if(T(q[0],q[1])===2||dentroIg(q[0],q[1]))continue;t===0?cipres(q[0],q[1],m(9+rn()*3)):t===1?camelio(q[0],q[1]):carballo(q[0],q[1],.9)}
  for(const s of[-1,1]){const q=F.p(uFB+m(3),s*(WnB/2+m(1.5)));if(T(q[0],q[1])!==2)farola(q[0],q[1])}
  for(const s of[-1,1]){const q=F.p(uFB+m(5),s*(WnB/2+m(3.6)));if(T(q[0],q[1])!==2)banco(q[0],q[1],F.ry)}}
 // muro de granito de mampostería con albardilla, pegado al terreno por tramos
 function cintaMuro(L,H,W,mat=SIL,cap=GRA){for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;const n=Math.max(1,Math.ceil(l/m(4)));
   for(let k=0;k<n;k++){const x0=a[0]+(b[0]-a[0])*k/n,z0=a[1]+(b[1]-a[1])*k/n,x1=a[0]+(b[0]-a[0])*(k+1)/n,z1=a[1]+(b[1]-a[1])*(k+1)/n,xm=(x0+x1)/2,zm=(z0+z1)/2,ll=l/n,ang=-Math.atan2(z1-z0,x1-x0);
    const y=Math.min(gy(x0,z0),gy(x1,z1),gy(xm,zm));add(cajaUV(ll+W*.5,H+m(.3),W,m(3)),mat,xm,y-m(.3)+(H+m(.3))/2,zm,ang,true);add(cub(ll+W*.5,m(.14),W+m(.12)),cap,xm,y+H+m(.07),zm,ang)}}}
 // =========================================================== 2) Cemiterio de Bembrive
 {const CM=D.cemiterio,FCm=MARCO(CM.c[0],CM.c[1],CM.ax),Cn=rect(FCm,-CM.L/2,CM.L/2,-Math.max(CM.W,m(14))/2,Math.max(CM.W,m(14))/2).filter(()=>true);
  const Cok=Cn.every(q=>!dentroP(rect(FB,uAB-m(5),uFB+m(11),-WnB/2-m(6),WnB/2+m(6)),q[0],q[1]));if(Cok){
  LV.cemOc=quitaBloque(crece(Cn,.004));huella(crece(Cn,.006));
  // suelo de grava y muro perimetral encalado
  losa(Cn,GRV,.0035,.006,null,1/m(3));const Lm=[...Cn,Cn[0]];cintaMuro(Lm,m(2.3),m(.4),CAL,GRA);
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
  LV.nichos=nb;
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
   cruceiro(cx_,cz_,ry,m(3.6));LV.puertaCem=[x,z]}}
 }
 // =========================================================== 3) Igrexa de Santa Cristina de Lavadores
 {const S=D.cristina,ax=orienta(S.c,S.ax,S.calle),F=MARCO(S.c[0],S.c[1],ax),ry=F.ry,Lt=Math.max(S.L,m(24)),Wn=Math.min(Math.max(S.W,m(10.5)),m(13)),uF=Lt/2,uA=-Lt/2,Hn=m(9.2);
  const Wq=Math.max(S.W,Wn)/2+m(.8),Pq=rect(F,uA-m(.8),uF+m(.8),-Wq,Wq);LV.ocC=quitaBloque(Pq);huella(crece(Pq,.01));
  const[hmin,hmax]=nivel(Pq),y0=hmax+m(.3);
  {const q=F.p(0,0);add(cub(Lt+m(.8),y0-hmin+m(.4),Wn+m(.8)),GRA2,q[0],hmin-m(.4)+(y0-hmin+m(.4))/2,q[1],ry,true);
   add(cajaUV(Lt,Hn,Wn,m(4)),SIL,q[0],y0+Hn/2,q[1],ry,true);add(cub(Lt+m(.4),m(.35),Wn+m(.6)),GRA,q[0],y0+Hn+m(.17),q[1],ry);add(tejado(Lt,Wn,m(3.4),m(.35)),TEJ,q[0],y0+Hn+m(.34),q[1],ry);
   add(cub(Lt+m(.1),m(.4),Wn+m(.2)),GRA,q[0],y0+m(.2),q[1],ry)}
  // pilastras y ventanas altas de medio punto con su derrame
  for(const s of[-1,1]){for(let k=0;k<=5;k++){const c=F.p(uA+m(.4)+k*(Lt-m(.8))/5,s*(Wn/2+m(.12)));add(cub(m(.6),Hn,m(.25)),GRA,c[0],y0+Hn/2,c[1],ry)}
   for(let k=0;k<5;k++){const u=uA+m(.4)+(k+.5)*(Lt-m(.8))/5;if(k===0)continue;const w=F.p(u,s*(Wn/2+m(.02)));add(cub(m(1.1),m(2.6),m(.06)),VIDO,w[0],y0+Hn*.6,w[1],ry);
    const g=new THREE.CircleGeometry(m(.55),10,0,Math.PI);g.rotateY(s>0?0:Math.PI);add(g,VIDO,w[0],y0+Hn*.6+m(1.3),w[1],ry);
    const r=F.p(u,s*(Wn/2+m(.08)));add(cub(m(1.5),m(.18),m(.2)),GRA,r[0],y0+Hn*.6-m(1.4),r[1],ry)}}
  // ábside: cabecera más baja y estrecha
  {const q=F.p(uA-m(2.5),0);add(cajaUV(m(5),m(7),Wn-m(3),m(4)),SIL,q[0],y0+m(3.5),q[1],ry,true);add(tejado(m(5),Wn-m(3),m(2.3),m(.3)),TEJ,q[0],y0+m(7),q[1],ry);
   const p=F.p(uA-m(5),0);const pn=piñon(Wn-m(3)+m(.1),m(2.3));pn.rotateY(Math.PI/2);add(pn,SILS,p[0],y0+m(7),p[1],ry)}
  // fachada: piñón con cornisa, óculo, portada de medio punto
  {const p=F.p(uF,0);const pn=piñon(Wn+m(.1),m(3.4));pn.rotateY(Math.PI/2);add(pn,SILS,p[0],y0+Hn+m(.34),p[1],ry);cruz(p[0],y0+Hn+m(3.7),p[1],ry,m(1.4),GRA);
   for(const s of[-1,1]){const a=F.p(uF+m(.15),s*(Wn/2+m(.3))),b=F.p(uF+m(.15),0);barra([a[0],y0+Hn+m(.3),a[1]],[b[0],y0+Hn+m(3.75),b[1]],m(.2),GRA,4)}
   arco(m(1.05),m(.18),GRA,F.p(uF+m(.06),0),y0+Hn*.68,ry);disco(m(.95),VIDO,F.p(uF+m(.03),0),y0+Hn*.68,ry);
   const dq=F.p(uF+m(.04),0);add(cub(m(.08),m(3.2),m(1.9)),PUE,dq[0],y0+m(1.6),dq[1],ry);disco(m(.95),PUE,F.p(uF+m(.045),0),y0+m(3.2),ry,true);arco(m(1.05),m(.18),GRA,F.p(uF+m(.08),0),y0+m(3.2),ry)}
  // torre campanario en la esquina de la fachada, con cuerpo de campanas, cornisas, pináculos y cúpula
  {const vt=Wn/2-m(2.1)+m(.6),q=F.p(uF-m(2.1)+m(.4),vt+m(.6)),Lt_=m(4.3),Ht=m(12.4),yb=y0+Ht,ys=m(3.4);
   add(cajaUV(Lt_,Ht,Lt_,m(4)),SIL,q[0],y0+Ht/2,q[1],ry,true);add(cub(Lt_+m(.4),m(.3),Lt_+m(.4)),GRA,q[0],yb+m(.15),q[1],ry);
   for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const c=F.p(uF-m(2.1)+m(.4)+a*(Lt_/2-m(.35)),vt+m(.6)+b*(Lt_/2-m(.35)));add(cajaUV(m(.7),ys,m(.7),m(3)),SIL,c[0],yb+m(.3)+ys/2,c[1],ry,true)}
   for(let k=0;k<4;k++){const ang=k*Math.PI/2,du=Math.cos(ang)*(Lt_/2-m(.1)),dv=Math.sin(ang)*(Lt_/2-m(.1)),c=F.p(uF-m(2.1)+m(.4)+du,vt+m(.6)+dv);const g=new THREE.TorusGeometry(m(1.1),m(.18),5,12,Math.PI);g.scale(1,1,1.6);g.rotateY(Math.PI/2+ang);add(g,SIL,c[0],yb+m(.3)+ys-m(1.15),c[1],ry)}
   campana(q[0],yb+m(1.8),q[1]);add(cub(Lt_+m(.5),m(.35),Lt_+m(.5)),GRA,q[0],yb+m(.3)+ys+m(.17),q[1],ry);
   add(new THREE.CylinderGeometry(m(1.4),m(1.75),m(.9),8),SIL,q[0],yb+ys+m(.95),q[1]);add(new THREE.SphereGeometry(m(1.45),10,6,0,Math.PI*2,0,Math.PI/2),GRA2,q[0],yb+ys+m(1.4),q[1]);
   add(new THREE.CylinderGeometry(m(.25),m(.35),m(.7),6),GRA,q[0],yb+ys+m(3.1),q[1]);cruz(q[0],yb+ys+m(3.4),q[1],ry,m(1.3),HIE);
   for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const c=F.p(uF-m(2.1)+m(.4)+a*(Lt_/2),vt+m(.6)+b*(Lt_/2));add(new THREE.ConeGeometry(m(.2),m(.9),6),GRA,c[0],yb+ys+m(.8),c[1]);add(new THREE.SphereGeometry(m(.15),6,4),GRA,c[0],yb+ys+m(1.3),c[1])}
   LV.torre=[q[0],yb+ys+m(4),q[1]]}
  // pórtico de triple arcada delante de la portada
  {const up=uF+m(3.2),Hp=m(3.6),Wp=m(9.4),ya=y0;const PP=rect(F,uF,up+m(.4),-Wp/2,Wp/2);losa(PP,LOS,.0035,.004,y0+m(.02),1/m(2));
   for(const v of[-m(4.35),-m(1.45),m(1.45),m(4.35)]){const c=F.p(up,v);add(cajaUV(m(.7),Hp,m(.7),m(3)),SIL,c[0],ya+Hp/2,c[1],ry,true);add(cub(m(.85),m(.2),m(.85)),GRA,c[0],ya+Hp+m(.1),c[1],ry)}
   for(const v of[-m(2.9),0,m(2.9)]){arco(m(1.08),m(.2),SIL,F.p(up,v),ya+Hp+m(.2),ry,m(.35))}
   {const c=F.p(up,0);add(cajaUV(m(.7),m(1.5),Wp,m(3)),SIL,c[0],ya+Hp+m(1.45),c[1],ry,true);add(cub(m(.9),m(.2),Wp+m(.3)),GRA,c[0],ya+Hp+m(2.25),c[1],ry)}
   for(const s of[-1,1]){const c=F.p((uF+up)/2,s*(Wp/2-m(.3)));add(cajaUV(up-uF,Hp+m(2.2),m(.6),m(3)),SIL,c[0],ya+(Hp+m(2.2))/2,c[1],ry,true)}
   const t=tejado(Wp,up-uF+m(.4),m(1),m(.3));const c=F.p((uF+up)/2,0);add(t,TEJ,c[0],ya+Hp+m(2.35),c[1],ry+Math.PI/2)}
  // el Cristo do Calvario, el del antiguo cruceiro, a la entrada: pedestal de gradas, varal y crucificado
  {const c=F.p(uF+m(8),0);if(T(c[0],c[1])!==2){const y=gy(c[0],c[1]);for(let k=0;k<3;k++){const s=m(2.4-k*.6);add(cub(s,m(.3),s),GRA2,c[0],y+m(.15+k*.3),c[1],ry,k===0)}
    add(cub(m(.6),m(.6),m(.6)),GRA,c[0],y+m(1.2),c[1],ry);add(cil(m(.14),m(.18),m(3.4),8),GRA,c[0],y+m(1.5)+m(1.7),c[1],0,true);add(cub(m(.45),m(.3),m(.45)),GRA,c[0],y+m(5.05),c[1],ry);
    const yc=y+m(5.2);add(cub(m(.16),m(1.4),m(.16)),GRA,c[0],yc+m(.7),c[1],ry);add(cub(m(.16),m(.16),m(1)),GRA,c[0],yc+m(1.05),c[1],ry);
    const f=F.p(uF+m(8.11),0);add(cub(m(.08),m(.55),m(.16)),GRA2,f[0],yc+m(.6),f[1],ry);add(new THREE.SphereGeometry(m(.08),6,4),GRA2,f[0],yc+m(.96),f[1]);add(cub(m(.06),m(.08),m(.78)),GRA2,f[0],yc+m(1.02),f[1],ry);add(cub(m(.07),m(.4),m(.1)),GRA2,f[0],yc+m(.18),f[1],ry)}}
  // atrio enlosado con muro de pilares y verja, camelios, farolas y bancos
  {const A=rect(F,uA-m(3),uF+m(13),-Wn/2-m(5),Wn/2+m(5)),dentro=(x,z)=>{const p=[x-S.c[0],z-S.c[1]],u=p[0]*ax[0]+p[1]*ax[1],v=-p[0]*ax[1]+p[1]*ax[0];return u>uA-m(5.3)&&u<uF+m(3.8)&&Math.abs(v)<Wn/2+m(.9)||(u>uF-m(4.4)&&u<uF+m(.6)&&v>Wn/2-m(2)&&v<Wn/2+m(1.6))};
   losa(A,LOS,.0035,.005,null,1/m(3),(x,z)=>dentro(x,z)||T(x,z)===2);huella(A);
   const Am=[...A,A[0]];for(let i=0;i<4;i++){const a=Am[i],b=Am[i+1],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(L_/m(2.4)));let tr=[];
    for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,fr=i===1&&Math.abs(k/n-.5)<.14;if(T(x,z)===2||fr){if(tr.length>1)cintaMuro(tr,m(.7),m(.45));tr=[];continue}tr.push([x,z])}if(tr.length>1)cintaMuro(tr,m(.7),m(.45))}
   for(let k=0;k<4;k++){const a=Am[k],b=Am[k+1];for(let t=0;t<=1.001;t+=.125){const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(T(x,z)===2||(k===1&&Math.abs(t-.5)<.14))continue;const y=gy(x,z);add(cub(m(.55),m(1.7),m(.55)),GRA,x,y+m(.85),z,F.ry,true);add(new THREE.SphereGeometry(m(.2),6,4),GRA,x,y+m(1.85),z)}}
   for(const[u,v,t]of[[uF+m(10),-Wn/2-m(3),1],[uF+m(10),Wn/2+m(3),1],[0,-Wn/2-m(3),1],[uA,Wn/2+m(3),0],[uA,-Wn/2-m(3),0]]){const q=F.p(u,v);if(T(q[0],q[1])===2||dentro(q[0],q[1]))continue;t?camelio(q[0],q[1]):cipres(q[0],q[1],m(10))}
   for(const s of[-1,1]){const q=F.p(uF+m(5),s*(Wn/2-m(.5)));if(T(q[0],q[1])!==2)farola(q[0],q[1]);const b=F.p(uF+m(11),s*(Wn/2+m(2)));if(T(b[0],b[1])!==2)banco(b[0],b[1],F.ry)}}
  LV.cristina=[S.c[0],S.c[1]]}
 // =========================================================== 4) arranque de la Senda da Auga (Camiño da Traída das Augas)
 {let nS=0;const lat=(P,off)=>{const out=[];for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;out.push([P[i][0]-dz/l*off,P[i][1]+dx/l*off])}return out};
  for(const P of D.senda){if(P.length<4)continue;// lado con más tierra a 6 m
   let sc=[0,0];for(const s of[1,-1])for(const q of lat(P,s*m(6)))if(T(q[0],q[1])!==2&&T(q[0],q[1])!==3)sc[s>0?0:1]++;const s=sc[0]>=sc[1]?1:-1;
   const C_=lat(P,s*m(4.6));const ok=[];let cur=[];for(const q of C_){if(T(q[0],q[1])===2||T(q[0],q[1])===3){if(cur.length>3)ok.push(cur);cur=[]}else cur.push(q)}if(cur.length>3)ok.push(cur);
   for(const Q of ok){cinta(Q,m(.8),AGU,.0045,1/m(3));cinta(Q,m(.35),GRA,.0058,1/m(3),m(.57));cinta(Q,m(.35),GRA,.0058,1/m(3),-m(.57));cinta(Q,m(1.9),TER,.0034,1/m(4),s*m(1.9));
    const V=lat(Q,s*m(3.1));let acc=0;for(let i=1;i<V.length;i++){const a=V[i-1],b=V[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);acc+=l;if(acc<m(2.4))continue;acc=0;const ya=gy(a[0],a[1]),yb=gy(b[0],b[1]);
     add(cub(m(.12),m(1.1),m(.12)),MAD2,b[0],yb+m(.55),b[1]);barra([a[0],ya+m(1),a[1]],[b[0],yb+m(1),b[1]],m(.05),MAD,4);if(!LT)barra([a[0],ya+m(.55),a[1]],[b[0],yb+m(.55),b[1]],m(.04),MAD,4)}
    nS++}
   const q0=lat(P,s*m(8))[0];if(T(q0[0],q0[1])!==2){const a=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);panel(q0[0],q0[1],-a);const b=lat(P,s*m(8))[Math.min(6,P.length-1)];if(T(b[0],b[1])!==2)banco(b[0],b[1],-a)}}
  LV.senda=nS}
 // =========================================================== 5) muros de granito de la parroquia rural
 {let n=0;D.muros.forEach((L,i)=>{if(LT&&i%2)return;let tr=[];for(const q of L){if(T(q[0],q[1])===2||T(q[0],q[1])===3){if(tr.length>1){cintaMuro(tr,m(1+((i*37)%5)*.1),m(.5));n++}tr=[];continue}tr.push(q)}if(tr.length>1){cintaMuro(tr,m(1+((i*37)%5)*.1),m(.5));n++}});LV.muros=n}
 // =========================================================== 6) postes de la luz con su tendido y farolas de brazo
 {const TOP=[];D.postes.forEach((p,i)=>{const[x,z,ang,tipo,luz]=p;if(T(x,z)===2){TOP.push(null);return}const y=gy(x,z),H=tipo?m(9):m(8);
   if(tipo)add(new THREE.CylinderGeometry(m(.11),m(.2),H,4),HORM,x,y+H/2,z,Math.PI/4+ang,true);else add(cil(m(.12),m(.16),H,6),MAD2,x,y+H/2,z,0,true);
   const cx=Math.cos(ang),cz=Math.sin(ang);add(cub(m(.1),m(.1),m(1.5)),tipo?HORM:MAD2,x,y+H-m(.4),z,-ang);
   for(const s of[-1,1])add(cil(m(.05),m(.07),m(.2),5),BLA,x-cz*s*m(.6),y+H-m(.24),z+cx*s*m(.6));
   if(luz){barra([x,y+H-m(1.6),z],[x+cx*m(1.5),y+H-m(1.25),z+cz*m(1.5)],m(.04),GRI,5);add(cub(m(.55),m(.12),m(.25)),GRI,x+cx*m(1.6),y+H-m(1.3),z+cz*m(1.6),-ang);add(cub(m(.45),m(.04),m(.2)),LUZ,x+cx*m(1.6),y+H-m(1.37),z+cz*m(1.6),-ang)}
   TOP.push([[x-cz*m(.6),y+H-m(.18),z+cx*m(.6)],[x+cz*m(.6),y+H-m(.18),z-cx*m(.6)]])});
  if(!LT)for(const[a,b]of D.cables){const A=TOP[a],B=TOP[b];if(!A||!B)continue;for(let w=0;w<2;w++){const p=A[w],q=B[w],L=Math.hypot(q[0]-p[0],q[2]-p[2]);if(L>m(45))continue;const sag=L*.035,n=4;let pr=p;
    for(let k=1;k<=n;k++){const t=k/n,nx=p[0]+(q[0]-p[0])*t,nz=p[2]+(q[2]-p[2])*t,ny=p[1]+(q[1]-p[1])*t-sag*4*t*(1-t);const nw=[nx,ny,nz];barra(pr,nw,m(.025),CAB,3);pr=nw}}}
  LV.postes=TOP.filter(Boolean).length}
 // =========================================================== 7) cruceiros en los cruces de camiños
 {let n=0;for(const[x,z,a]of D.cruceiros){if(T(x,z)===2||T(x,z)===3)continue;cruceiro(x,z,-a,m(3.4+rn()*1.2));huella([[x-m(1.5),z-m(1.5)],[x+m(1.5),z-m(1.5)],[x+m(1.5),z+m(1.5)],[x-m(1.5),z+m(1.5)]]);n++}LV.cruceiros=n}
 // =========================================================== 8) hórreos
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
 LV.horreos=HOR.length;
 // ===================== quitar los árboles sueltos que caían encima =====================
 {const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;let bx0=9e9,bx1=-9e9,bz0=9e9,bz1=-9e9;for(const P of zonas)for(const q of P){bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);bz0=Math.min(bz0,q[1]);bz1=Math.max(bz1,q[1])}
  const enZ=(x,z)=>{for(const P of zonas)if(dentroP(P,x,z))return true;return false};
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.lv||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<bx0||w.x>bx1||w.z<bz0||w.z>bz1)continue;if(enZ(w.x,w.z)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});LV.oc=n}
 // ===================== juntar por material =====================
 for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='piezas_lavadores_suelo';mm.receiveShadow=true;G.add(mm)}
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_lavadores_solidas':'piezas_lavadores';mm.castShadow=!LT&&mat!==CRI&&mat!==CAB;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 // el detalle cuelga de la zona: se va con ella cuando se descarga
 junta(PARTS,false);root.add(G);junta(SOLID,true);LV.G=G;LV.ms=Math.round(performance.now()-t0);LV.hecha=1}
// ---------- fin de lavadores.js
