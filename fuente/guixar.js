// ---------- Muelle de Guixar con detalle (guixar.js) ----------
// Terminal de contenedores de Guixar (Termavi; muelle de ~760 m dedicado solo a contenedores, especializado en reefer):
// · Las cinco grúas pórtico (STS) del muelle, en lugar de las de cajas de vigo_extras.json: pórtico de cuatro patas sobre
//   carriles con sus bogies, vigas, castillete en A con tirantes, pluma sobre el agua y contrapluma, sala de máquinas, carro
//   con la cabina del gruista y el spreader, escalera y balizas rojas. La del medio es la Súper Post Panamax, más grande y
//   con la pluma levantada.
// · Un portacontenedores atracado a lo largo del muelle (casco con proa afinada, obra viva roja, contenedores en bahías,
//   puente y chimenea a popa, amarras).
// · Tres pórticos de patio (RTG) amarillos sobre las filas de contenedores.
// Datos: herramientas/guixar_datos.json (posiciones de las grúas de vigo_extras.json y orientación del muelle).
const GXD=__GUIXAR_DATOS__;
const GX={root:null};window.__GX=GX;
// quita del extra las grúas de cajas (patas, viga, pluma y cabina altas junto a cada grúa); los contenedores y camiones se quedan
function gxFiltra(arr){if(!arr||/[?&]guixar=antes/.test(location.search))return arr;let n=0;const r=arr.filter(c=>{for(const g of GXD.gruas){if(Math.hypot(c[0]-g[0],c[1]-g[1])<.8&&(c[2]>.5||c[5]>.5)){n++;return false}}return true});GX.quitadas=n;return r}
function gxChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);if(!z||GX.root===z.root)return;
 const r=z.root;const c=GXD.gruas[2];if(sueloRap(c[0],c[1])==null)return;GX.root=r;
 setTimeout(()=>{if(!r.parent)return;try{gxCrea(r)}catch(e){console.warn('guixar',e);GX.err=String(e)+' '+String(e.stack).slice(0,600)}},3300)}
function gxCrea(root){const t0=performance.now(),LT=!!window.LITE,D=GXD,G=new THREE.Group();G.name='guixar_detalle';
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
 const AZG=M(0x2e7d5b,{roughness:.55,metalness:.35}),AZC=M(0x3f9a72,{roughness:.55,metalness:.35}),BLG=M(0xeef0ee,{roughness:.5,metalness:.2}),
  AMG=M(0xf2c12e,{roughness:.5}),ROJL=M(0xff2a1a,{emissive:0xff2010,emissiveIntensity:.4}),CASCO=M(0x1d2f4f,{roughness:.6,metalness:.2}),
  OBRA=M(0x8a2a22,{roughness:.8}),CUB=M(0x5a5f66,{roughness:.8}),NEU=M(0x1b1b1b,{roughness:.9});
 const CCOL=[0xc8473a,0x2f5fa8,0x3f8a5a,0xe0782f,0x8c939c,0xf2f0ea,0x7a2f2f,0x1f3f6f,0xd9a441].map(c=>M(c,{roughness:.7,metalness:.2}));
 const nw=D.nw,qd=D.q,yq=(x,z)=>gy(x,z);
 // marco: u = hacia el agua (nw), v = a lo largo del muelle (q)
 const FG=(x0,z0)=>({p:(u,v)=>[x0+nw[0]*u+qd[0]*v,z0+nw[1]*u+qd[1]*v]}),ryN=-Math.atan2(nw[1],nw[0]);// cajas: x local = nw
 const viga=(A,B,r,mat,s=4)=>barra(A,B,r,mat,s,false);
 // =========================================================== 1) grúas pórtico (STS) del muelle de Guixar
 // pórtico de cuatro patas sobre los carriles (ancho de vía ~30 m), viga transversal, castillete en A con tirantes,
 // pluma sobre el agua (~55 m) y contrapluma (~20 m), sala de máquinas, cabina del gruista con su carro y luces de balizamiento.
 // La tercera es la Súper Post Panamax (más alta y con la pluma levantada, como cuando no trabaja).
 D.gruas.forEach((c,i)=>{const F=FG(c[0],c[1]),y=yq(c[0],c[1]),big=i===2,S=big?1.25:1,Hp=m(40*S),gw=m(15),gl=m(9*S),up=big;
  for(const su of[-1,1])for(const sv of[-1,1]){const p=F.p(su*gw,sv*gl);// patas con bogies
   add(cub(m(1.6),Hp,m(1.6)),AZG,p[0],y+Hp/2+m(1.6),p[1],ryN,true);add(cub(m(3),m(1.6),m(5)),AZC,p[0],y+m(.8),p[1],ryN);
   for(const k of[-1,1]){const w=F.p(su*gw,sv*gl+k*m(1.6));add(cil(m(.6),m(.6),m(.5),8),NEU,w[0],y+m(.6),w[1])}}
  for(const su of[-1,1]){const a=F.p(su*gw,-gl),b=F.p(su*gw,gl);viga([a[0],y+m(8),a[1]],[b[0],y+m(8),b[1]],m(.6),AZG);viga([a[0],y+Hp,a[1]],[b[0],y+Hp,b[1]],m(.8),AZG)}
  for(const sv of[-1,1]){const a=F.p(-gw,sv*gl),b=F.p(gw,sv*gl);viga([a[0],y+Hp*.55,a[1]],[b[0],y+Hp*.55,b[1]],m(.6),AZG);
   viga([a[0],y+m(9),a[1]],[b[0],y+Hp*.55,b[1]],m(.4),AZG)}
  // vigas principales (la pluma y la contrapluma) a ambos lados
  const yb=y+Hp+m(2),Lb=m(58*S),Lc=m(22*S);
  for(const sv of[-1,1]){const a=F.p(-gw-Lc,sv*m(5)),b=F.p(gw,sv*m(5));viga([a[0],yb,a[1]],[b[0],yb,b[1]],m(1.1),AZG);
   const e=F.p(gw,sv*m(5));const tip=up?[e[0]+nw[0]*Lb*.25,yb+Lb*.95,e[1]+nw[1]*Lb*.25]:[F.p(gw+Lb,sv*m(5))[0],yb,F.p(gw+Lb,sv*m(5))[1]];viga([e[0],yb,e[1]],tip,m(1),AZC);
   // castillete en A y tirantes
   const t0=F.p(0,sv*m(5)),ya=yb+m(26*S);viga([F.p(-gw,sv*m(5))[0],yb,F.p(-gw,sv*m(5))[1]],[t0[0],ya,t0[1]],m(.7),AZG);viga([F.p(gw,sv*m(5))[0],yb,F.p(gw,sv*m(5))[1]],[t0[0],ya,t0[1]],m(.7),AZG);
   viga([t0[0],ya,t0[1]],[tip[0]*.5+e[0]*.5+(tip[0]-e[0])*.35,(tip[1]+yb)/2+(tip[1]-yb)*.35,tip[2]*.5+e[1]*.5+(tip[2]-e[1])*.35],m(.25),BLG,3);
   viga([t0[0],ya,t0[1]],tip,m(.25),BLG,3);viga([t0[0],ya,t0[1]],[a[0],yb,a[1]],m(.25),BLG,3);
   if(sv>0)add(new THREE.SphereGeometry(m(.6),6,4),ROJL,t0[0],ya+m(.8),t0[1]);if(sv>0)add(new THREE.SphereGeometry(m(.5),6,4),ROJL,tip[0],tip[1]+m(.6),tip[2])}
  for(let k=0;k<=8;k++){const u=-gw-Lc+(gw+Lc)*k/8,a=F.p(u,-m(5)),b=F.p(u,m(5));viga([a[0],yb,a[1]],[b[0],yb,b[1]],m(.35),AZG)}
  // sala de máquinas en la contrapluma, carro y cabina del gruista
  {const q=F.p(-gw-Lc*.55,0);add(cajaUV(m(14),m(6),m(11),m(4)),BLG,q[0],yb+m(4),q[1],ryN,true);add(cub(m(14.4),m(.4),m(11.4)),AZG,q[0],yb+m(7.2),q[1],ryN)}
  if(!up){const q=F.p(gw+m(14),0);add(cub(m(7),m(2.2),m(8)),AZC,q[0],yb-m(1.2),q[1],ryN);add(cajaUV(m(3.6),m(3.2),m(3),m(2)),BLG,q[0],yb-m(4.2),q[1],ryN);
   add(cub(m(3.65),m(1.2),m(3.05)),VIDO,q[0],yb-m(4.2),q[1],ryN);for(const k of[-1,1])viga([q[0]+qd[0]*k*m(2),yb-m(2.3),q[1]+qd[1]*k*m(2)],[q[0]+qd[0]*k*m(2),y+m(18),q[1]+qd[1]*k*m(2)],m(.08),NEG,3);
   add(cub(m(6),m(1),m(12)),AMG,q[0],y+m(17.5),q[1],ryN)}
  // escalera de acceso (zigzag en una pata) y rótulo de la terminal
  {const p=F.p(-gw-m(1.5),-gl);for(let k=0;k<8;k++){const h0=y+m(2)+k*Hp/8;viga([p[0],h0,p[1]],[p[0]+qd[0]*m(2.5)*(k%2?-1:1),h0+Hp/8,p[1]+qd[1]*m(2.5)*(k%2?-1:1)],m(.18),AMG,3)}}
  GX.gruas=(GX.gruas||0)+1});
 // =========================================================== 2) portacontenedores atracado
 {const g0=D.gruas[0],g1=D.gruas[D.gruas.length-1],cx=(g0[0]+g1[0])/2,cz=(g0[1]+g1[1])/2,F=FG(cx,cz),Lh=m(262),Bh=m(32),uc=m(15)+Bh/2+m(14);
  const q0=F.p(uc,0);if(T(q0[0],q0[1])!==3){const yA=-.03,ryS=-Math.atan2(qd[1],qd[0]);// x local = a lo largo del muelle
   const sh=new THREE.Shape();const L2=Lh/2,B2=Bh/2;sh.moveTo(-L2,-B2);sh.lineTo(L2-m(30),-B2);sh.quadraticCurveTo(L2,-B2*.6,L2+m(4),0);sh.quadraticCurveTo(L2,B2*.6,L2-m(30),B2);sh.lineTo(-L2,B2);sh.lineTo(-L2,-B2);
   const hull=(h,mat,y)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);add(g,mat,q0[0],y,q0[1],ryS,true)};
   hull(m(6),OBRA,yA-m(6));hull(m(16),CASCO,yA);add(cub(Lh-m(2),m(.6),Bh-m(1)),CUB,q0[0],yA+m(16.3),q0[1],ryS);
   // puente y chimenea a popa, con el nombre en blanco borrado (sin marcas)
   const P=(a,b)=>[q0[0]+qd[0]*a+nw[0]*b,q0[1]+qd[1]*a+nw[1]*b];{const p=P(-L2+m(30),0);add(cajaUV(m(14),m(26),Bh-m(4),m(3)),BLG,p[0],yA+m(16)+m(13),p[1],ryS,true);
    add(cub(m(14.2),m(2.2),Bh-m(3.9)),VIDO,p[0],yA+m(16)+m(23),p[1],ryS);add(cub(m(8),m(.6),Bh+m(4)),BLG,p[0],yA+m(16)+m(25),p[1],ryS);
    const f=P(-L2+m(14),0);add(cub(m(7),m(12),m(8)),BLG,f[0],yA+m(16)+m(6),f[1],ryS);add(cub(m(7.2),m(2),m(8.2)),CASCO,f[0],yA+m(16)+m(11),f[1],ryS)}
   // contenedores en bodegas: bahías de 40 pies, 13 filas de ancho, 4-6 alturas sobre cubierta (menos en LITE)
   let rs_=77;const rr=()=>(rs_=(rs_*16807)%2147483647)/2147483647;const cw=m(2.44),ch=m(2.59),cl_=m(12.2),nf=13,maxT=LT?3:6;
   for(let a=-L2+m(42);a<L2-m(36);a+=cl_+m(1.5)){const tiers=Math.max(2,Math.round(maxT-rr()*2.5));for(let f=0;f<nf;f++){const b=(f-(nf-1)/2)*cw*1.02,tt=Math.max(1,tiers-(Math.abs(f-(nf-1)/2)>5?1:0));
    for(let t=0;t<tt;t++){if(t===tt-1&&rr()<.15)continue;const p=P(a,b);add(cub(cl_,ch,cw),CCOL[Math.floor(rr()*CCOL.length)],p[0],yA+m(16.6)+ch/2+t*ch,p[1],ryS)}}
    const l=P(a+cl_/2+m(.75),0);add(cub(m(.5),m(3),Bh-m(2)),BLG,l[0],yA+m(16.6)+m(1.5),l[1],ryS)}
   for(const a of[-L2+m(4),L2-m(8)]){const p=P(a,0);add(cub(m(2),m(1),Bh*.6),BLG,p[0],yA+m(16.8),p[1],ryS)}
   // amarras al muelle
   for(const a of[-L2+m(10),-L2+m(40),L2-m(40),L2-m(14)]){const p=P(a,-B2),qq=P(a+(a>0?m(18):-m(18)),-B2-m(14));viga([p[0],yA+m(15),p[1]],[qq[0],yq(qq[0],qq[1])+m(.8),qq[1]],m(.12),NEG,3)}
   GX.barco={x:q0[0],y:q0[1],a:ryS,L:Lh,B:Bh,h:yA+m(44)}}}
 // =========================================================== 3) pórticos de patio (RTG) sobre las filas de contenedores
 for(const[x,z]of D.rtg){const y=yq(x,z),Hs=m(21),sp=m(12),ln=m(4.5);// x local = a lo largo de la fila (-nw), la luz cruza las filas (q)
  const P=(a,b)=>[x-nw[0]*a+qd[0]*b,z-nw[1]*a+qd[1]*b];
  for(const sa of[-1,1])for(const sb of[-1,1]){const p=P(sa*ln,sb*sp);add(cub(m(1),Hs,m(1)),AMG,p[0],y+Hs/2+m(1),p[1],ryN,true);add(cil(m(.7),m(.7),m(.6),8),NEU,p[0],y+m(.7),p[1])}
  for(const sb of[-1,1]){const a=P(-ln,sb*sp),b=P(ln,sb*sp);viga([a[0],y+m(1.6),a[1]],[b[0],y+m(1.6),b[1]],m(.4),AMG);viga([a[0],y+Hs,a[1]],[b[0],y+Hs,b[1]],m(.6),AMG)}
  for(const sa of[-1,1]){const a=P(sa*ln,-sp),b=P(sa*ln,sp);viga([a[0],y+Hs+m(.8),a[1]],[b[0],y+Hs+m(.8),b[1]],m(.8),AMG)}
  {const p=P(0,sp*.3);add(cub(m(4),m(2),m(10)),AMG,p[0],y+Hs+m(2),p[1],ryN);const c=P(ln+m(1),sp*.85);add(cajaUV(m(2.4),m(2.4),m(2.4),m(2)),BLG,c[0],y+Hs-m(1.5),c[1],ryN);
   add(new THREE.SphereGeometry(m(.4),6,4),ROJL,p[0],y+Hs+m(3.3),p[1])}
  GX.rtg=(GX.rtg||0)+1}
 // ===================== juntar por material =====================
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_guixar_solidas':'piezas_guixar';mm.castShadow=!LT&&mat!==CRI;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===ROJL)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;ROJL.emissiveIntensity=.4+nf*3}}};
 junta(PARTS,false);root.add(G);junta(SOLID,true);GX.G=G;GX.ms=Math.round(performance.now()-t0)}
// ---------- fin de guixar.js
