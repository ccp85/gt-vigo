// ---------- Muelles del Areal y del Transversal con detalle (areal.js) ----------
// Del muelle Transversal al arranque de Guixar (zona 'puerto'): cantiles con albardilla de granito, línea amarilla de
// seguridad, norays de fundición y defensas; vía del puerto a lo largo del cantil del Areal; tres grúas móviles de puerto
// (sobre ruedas, con estabilizadores, torre, cabina y pluma); un buque de carga general con sus grúas atracado en el Areal y un
// frigorífico en el Transversal; carga general en las explanadas (bloques de granito, bobinas de acero y madera) y torres de luz.
// Datos: herramientas/areal_hornear.py (cantiles sacados del contorno tierra/agua de las mallas de la zona).
const ARD=__AREAL_DATOS__;
const AR={root:null};window.__AR=AR;
function arChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);if(!z||AR.root===z.root)return;
 const r=z.root;const c=ARD.segs[0].a;if(sueloRap(c[0],c[1])==null)return;AR.root=r;
 setTimeout(()=>{if(!r.parent)return;try{arCrea(r)}catch(e){console.warn('areal',e);AR.err=String(e)+' '+String(e.stack).slice(0,600)}},3700)}
function arCrea(root){const t0=performance.now(),LT=!!window.LITE,D=ARD,G=new THREE.Group();G.name='areal_detalle';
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
 const NEU=M(0x1b1b1b,{roughness:.9}),AMG=M(0xf2c12e,{roughness:.5}),AMP=M(0xf0c419,PO({roughness:.7},-4)),FER=M(0x6b625a,{roughness:.6,metalness:.5}),TRAV=M(0x5c4632,{roughness:.95}),
  NAR=M(0xe0782f,{roughness:.55,metalness:.3}),BLG=M(0xeef0ee,{roughness:.5,metalness:.2}),ROJL=M(0xff2a1a,{emissive:0xff2010,emissiveIntensity:.4}),
  CASCO=M(0x2a3a2f,{roughness:.6,metalness:.2}),CASCO2=M(0xf0f0ea,{roughness:.55,metalness:.15}),OBRA=M(0x8a2a22,{roughness:.8}),CUB=M(0x6b6f72,{roughness:.8}),
  GRAN=M(0xa7a196,{roughness:.95}),GRAN2=M(0x8f897e,{roughness:.95}),ACE=M(0x8c939c,{roughness:.35,metalness:.85}),MADC=M(0xb08b5a,{roughness:.9}),LONA=M(0x3f6f8a,{roughness:.8});
 const viga=(A,B,r,mat,s=4)=>barra(A,B,r,mat,s,false);
 const S=D.segs,yM=-.03;let nb=0;
 const marco=s=>{const a=s.a,b=s.b,L=s.L,dv=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=s.n;return{L,dv,n,p:(u,w)=>[a[0]+dv[0]*u+n[0]*w,a[1]+dv[1]*u+n[1]*w],ry:-Math.atan2(dv[1],dv[0])}};// w>0 hacia el agua
 // =========================================================== 1) cantiles: albardilla de granito, línea amarilla, norays y defensas
 S.forEach((s,i)=>{const F=marco(s);const A=F.p(0,-m(.6)),B=F.p(F.L,-m(.6));cinta([A,B],m(1.2),LOS,.004,1/m(3));
  const Y1=F.p(0,-m(3)),Y2=F.p(F.L,-m(3));cinta([Y1,Y2],m(.2),AMP,.0045,1/m(3));
  for(let u=m(8);u<F.L-m(5);u+=m(16)){const p=F.p(u,-m(1.1)),y=gy(p[0],p[1]);// noray de fundición con su cabeza
   add(cil(m(.32),m(.38),m(.7),10),FER,p[0],y+m(.35),p[1],0,true);add(cil(m(.45),m(.32),m(.22),10),FER,p[0],y+m(.8),p[1]);nb++;
   const f=F.p(u+m(8),m(.35));add(cub(m(1.6),m(2.2),m(.7)),NEU,f[0],y-m(1.6),f[1],F.ry);add(cub(m(1.9),m(.25),m(.9)),NEU,f[0],y-m(.45),f[1],F.ry)}});
 AR.norays=nb;
 // =========================================================== 2) vía del puerto a lo largo del cantil del Areal (carriles y traviesas)
 {const s=S.reduce((a,b)=>b.L>a.L?b:a),F=marco(s);for(const off of[-m(11),-m(17)]){if(off===-m(17)&&LT)continue;
   for(let u=m(6);u<F.L-m(6);u+=m(.9)){const p=F.p(u,off),y=gy(p[0],p[1]);add(cub(m(.25),m(.08),m(2.4)),TRAV,p[0],y+m(.04),p[1],F.ry)}
   for(const g of[-m(.72),m(.72)]){const a=F.p(m(6),off+g),b=F.p(F.L-m(6),off+g);const n=Math.max(2,Math.round((F.L-m(12))/m(6)));
    for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];viga([p[0],gy(p[0],p[1])+m(.12),p[1]],[q[0],gy(q[0],q[1])+m(.12),q[1]],m(.06),ACE,4)}}}}
 // =========================================================== 3) grúas móviles de puerto (sobre ruedas, con estabilizadores, torre y pluma)
 const grua=(F,u,up)=>{const p=F.p(u,-m(9)),y=gy(p[0],p[1]),ry=F.ry;
  add(cub(m(16),m(2.4),m(8)),NAR,p[0],y+m(2),p[1],ry,true);for(const a of[-1,1])for(const b of[-1,1]){const q=F.p(u+a*m(6),-m(9)+b*m(3.2));for(const k of[0,1]){const r=F.p(u+a*m(6)+k*m(1.2),-m(9)+b*m(3.2));add(cil(m(.6),m(.6),m(.55),8),NEU,r[0],y+m(.6),r[1],0)}
   const o=F.p(u+a*m(7.5),-m(9)+b*m(6.5));viga([q[0],y+m(1.6),q[1]],[o[0],y+m(.4),o[1]],m(.3),NAR);add(cub(m(1.4),m(.25),m(1.4)),GRI,o[0],y+m(.12),o[1],ry)}
  add(cub(m(6),m(3),m(6)),NAR,p[0],y+m(4.7),p[1],ry,true);add(cil(m(1.4),m(1.7),m(22),8),NAR,p[0],y+m(6.2)+m(11),p[1],0,true);
  const yc=y+m(28);add(cajaUV(m(9),m(4),m(5),m(3)),NAR,p[0],yc,p[1],ry,true);const cab=F.p(u,-m(9)+m(3));add(cajaUV(m(2.6),m(2.6),m(2.4),m(2)),BLG,cab[0],yc+m(3),cab[1],ry);add(cub(m(2.65),m(1.1),m(2.45)),VIDO,cab[0],yc+m(3.3),cab[1],ry);
  const L=m(46),ang=up?1.15:.62,tip=F.p(u,-m(9)+Math.cos(ang)*L);const ty=yc+Math.sin(ang)*L;
  for(const k of[-1,1]){const b0=F.p(u+k*m(1.1),-m(9)),t0=F.p(u+k*m(.4),-m(9)+Math.cos(ang)*L);viga([b0[0],yc,b0[1]],[t0[0],ty,t0[1]],m(.55),NAR)}
  for(let k=1;k<8;k++){const t=k/8,q=F.p(u,-m(9)+Math.cos(ang)*L*t);const yy=yc+Math.sin(ang)*L*t;const l=F.p(u-m(1.1)*(1-t)-m(.4)*t,-m(9)+Math.cos(ang)*L*t),r=F.p(u+m(1.1)*(1-t)+m(.4)*t,-m(9)+Math.cos(ang)*L*t);viga([l[0],yy,l[1]],[r[0],yy,r[1]],m(.15),NAR,3)}
  const tw=F.p(u,-m(9)-m(4));viga([tw[0],yc+m(2),tw[1]],[tip[0],ty,tip[1]],m(.12),NEG,3);add(new THREE.SphereGeometry(m(.45),6,4),ROJL,tip[0],ty+m(.5),tip[1]);
  const hy=Math.max(y+m(6),ty-m(18));viga([tip[0],ty,tip[1]],[tip[0],hy,tip[1]],m(.05),NEG,3);add(cub(m(.8),m(1),m(.8)),AMG,tip[0],hy-m(.5),tip[1],ry);
  AR.gruas=(AR.gruas||0)+1};
 // =========================================================== 4) buques atracados: carga general (con grúas propias) y frigorífico
 const buque=(F,u0,Lh,Bh,fb,tipo)=>{const ry=-Math.atan2(F.dv[1],F.dv[0]),c=F.p(u0,m(1.5)+Bh/2);if(T(c[0],c[1])===3)return;
  const L2=Lh/2,B2=Bh/2,sh=new THREE.Shape();sh.moveTo(-L2,-B2);sh.lineTo(L2-m(22),-B2);sh.quadraticCurveTo(L2,-B2*.6,L2+m(3),0);sh.quadraticCurveTo(L2,B2*.6,L2-m(22),B2);sh.lineTo(-L2,B2);sh.lineTo(-L2,-B2);
  const hull=(h,mat,y)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);add(g,mat,c[0],y,c[1],ry,true)};
  hull(m(5),OBRA,yM-m(5));hull(fb,tipo?CASCO2:CASCO,yM);add(cub(Lh-m(2),m(.5),Bh-m(1)),CUB,c[0],yM+fb+m(.25),c[1],ry);
  const P=(a,b)=>[c[0]+F.dv[0]*a+F.n[0]*b,c[1]+F.dv[1]*a+F.n[1]*b],yd=yM+fb+m(.5);
  {const p=P(-L2+m(16),0),hb=tipo?m(14):m(12);add(cajaUV(m(12),hb,Bh-m(2),m(3)),BLG,p[0],yd+hb/2,p[1],ry,true);add(cub(m(12.2),m(1.8),Bh-m(1.9)),VIDO,p[0],yd+hb-m(1.6),p[1],ry);add(cub(m(6),m(.5),Bh+m(3)),BLG,p[0],yd+hb-m(.3),p[1],ry);
   const f=P(-L2+m(7),0);add(cub(m(5),m(8),m(6)),BLG,f[0],yd+m(4),f[1],ry);add(cub(m(5.2),m(1.5),m(6.2)),tipo?NAR:OBRA,f[0],yd+m(7.5),f[1],ry);
   const mq=P(-L2+m(16),0);viga([mq[0],yd+hb,mq[1]],[mq[0],yd+hb+m(6),mq[1]],m(.15),BLG,4)}
  if(tipo===0){// escotillas de bodega y grúas propias entre ellas
   const nh=Math.max(3,Math.round((Lh-m(48))/m(22)));for(let k=0;k<nh;k++){const a=-L2+m(32)+k*(Lh-m(48))/nh+m(9),p=P(a,0);add(cub(m(14),m(1.6),Bh-m(7)),CASCO,p[0],yd+m(.8),p[1],ry);add(cub(m(14.2),m(.2),Bh-m(6.8)),OBRA,p[0],yd+m(1.65),p[1],ry);
    if(k<nh-1){const g=P(a+m(11),-B2+m(4));add(cil(m(.9),m(1.1),m(12),8),AMG,g[0],yd+m(6),g[1],0,true);add(cub(m(3),m(2.4),m(3)),AMG,g[0],yd+m(12.5),g[1],ry);const t=P(a+m(11)+m(4),-B2+m(4)+m(16));viga([g[0],yd+m(12),g[1]],[t[0],yd+m(18),t[1]],m(.35),AMG)}}}
  else{// frigorífico: superestructura corrida con bodegas refrigeradas, palos y plumas
   const nh=3;for(let k=0;k<nh;k++){const a=-L2+m(28)+k*(Lh-m(40))/nh+m(8),p=P(a,0);add(cub(m(11),m(1.4),Bh-m(6)),CUB,p[0],yd+m(.7),p[1],ry);const g=P(a+m(8),0);viga([g[0],yd,g[1]],[g[0],yd+m(14),g[1]],m(.4),NAR);viga([g[0],yd+m(2),g[1]],[P(a-m(4),0)[0],yd+m(10),P(a-m(4),0)[1]],m(.2),NAR,3)}}
  for(const a of[-L2+m(6),L2-m(10)]){const p=P(a,-B2),q=F.p(u0+a+(a>0?m(14):-m(14)),-m(1.1));viga([p[0],yM+fb,p[1]],[q[0],gy(q[0],q[1])+m(.7),q[1]],m(.1),NEG,3)}
  AR.buques=(AR.buques||0)+1};
 {const ord=S.map((s,i)=>[s.L,i]).sort((a,b)=>b[0]-a[0]),s0=S[ord[0][1]],s1=S[ord[1][1]],F0=marco(s0),F1=marco(s1);
  buque(F0,F0.L*.46,Math.min(m(150),F0.L-m(30)),m(23),m(10),0);grua(F0,F0.L*.2,false);grua(F0,F0.L*.82,true);
  buque(F1,F1.L*.5,Math.min(m(110),F1.L-m(40)),m(17),m(9),1);grua(F1,F1.L*.85,true)}
 // =========================================================== 5) carga general en las explanadas: bloques de granito, bobinas de acero y madera
 {const rr=(()=>{let s=91;return()=>(s=(s*16807)%2147483647)/2147483647})();
  for(const[x,z,a,tipo]of D.carga){if(T(x,z)===2||T(x,z)===3)continue;const y=gy(x,z),ry=-a,ca=Math.cos(a),sa=Math.sin(a),P=(u,v)=>[x+ca*u-sa*v,z+sa*u+ca*v];
   if(tipo===0){for(let i=0;i<6;i++)for(let j=0;j<3;j++){const h=rr()<.35?2:1;for(let k=0;k<h;k++){const p=P((i-2.5)*m(3.4),(j-1)*m(2.6)),s_=.85+rr()*.3;add(cub(m(3*s_),m(1.7*s_),m(2.2*s_)),rr()<.5?GRAN:GRAN2,p[0],y+m(.85*s_)+k*m(1.75),p[1],ry+(rr()-.5)*.1,true)}}}
   else if(tipo===1){for(let i=0;i<7;i++)for(let j=0;j<2;j++){const p=P((i-3)*m(2.4),(j-.5)*m(2.6));const g=new THREE.CylinderGeometry(m(1),m(1),m(1.6),12);g.rotateZ(Math.PI/2);add(g,ACE,p[0],y+m(1),p[1],ry,true);add(cub(m(1.9),m(.2),m(.5)),TRAV,p[0],y+m(.1),p[1],ry)}}
   else{for(let i=0;i<4;i++)for(let j=0;j<2;j++){const p=P((i-1.5)*m(6.5),(j-.5)*m(3.2));add(cub(m(6),m(1.4),m(2.6)),MADC,p[0],y+m(.7),p[1],ry,true);add(cub(m(6.05),m(.08),m(2.65)),LONA,p[0],y+m(1.42),p[1],ry);if(rr()<.5)add(cub(m(6),m(1.4),m(2.6)),MADC,p[0],y+m(2.1),p[1],ry,true)}}
   AR.carga=(AR.carga||0)+1}}
 // =========================================================== 6) torres de luz del muelle (mástil y corona de focos)
 {const s=S.reduce((a,b)=>b.L>a.L?b:a),F=marco(s);for(const u of[F.L*.33,F.L*.66]){const p=F.p(u,-m(24));if(T(p[0],p[1])===2||T(p[0],p[1])===3)continue;const y=gy(p[0],p[1]);
   add(cil(m(.35),m(.6),m(30),8),GRI,p[0],y+m(15),p[1],0,true);add(cub(m(4),m(1.2),m(1.2)),GRI,p[0],y+m(30),p[1],F.ry);add(cub(m(3.6),m(.8),m(.2)),LUZ,p[0],y+m(29.8),p[1]+0,F.ry)}}
 // ===================== juntar por material =====================
 for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='piezas_areal_suelo';mm.receiveShadow=true;G.add(mm)}
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_areal_solidas':'piezas_areal';mm.castShadow=!LT&&mat!==CRI;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2};if(mat===ROJL)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;ROJL.emissiveIntensity=.4+nf*3}}};
 junta(PARTS,false);root.add(G);junta(SOLID,true);AR.G=G;AR.ms=Math.round(performance.now()-t0)}
// ---------- fin de areal.js
