// ---------- Iglesias de Coruxo y Saiáns (iglesias_so.js) ----------
// · Igrexa de San Salvador de Coruxo (románica, s. XII; Estrada de Camposancos): tres naves con la central más alta y tres
//   ábsides semicirculares (el central más alto y ancho), portada oeste con arquivoltas, óculo, espadaña y sacristía al sur;
//   atrio con escalinata, cruceiro ante la portada, fuente de piedra y el busto del párroco José Rivas. Zona 'samil'.
// · Igrexa de San Xurxo de Saiáns (1920; Rúa Eira Vella): nave de granito con torre campanario, portada y óculo, adro con
//   cruceiro y la pequeña praza ajardinada a un lado. Zona 'baiona'.
// Posiciones: coordenadas reales pasadas al mapa con un ajuste por puntos conocidos (Toralla, Rúa do Redondo, Nigrán) y
// encajadas en el bloque del catastro de tamaño de iglesia más cercano (aproximadas). Datos: herramientas/iglesias_so_datos.json.
const IGD=__IGLESIAS_SO_DATOS__;
const IG={};window.__IG=IG;
function igChk(){if(!MAPA||!MI)return;for(const clave in IGD){const B=IGD[clave];const z=ZROOTS.find(q=>q.root&&q.root.name===B.zona&&q.root.parent);if(!z||IG[clave+'Root']===z.root)continue;
 const r=z.root;if(sueloRap(B.c[0],B.c[1])==null)continue;IG[clave+'Root']=r;
 setTimeout(()=>{if(!r.parent)return;try{igCrea(r,clave)}catch(e){console.warn('iglesias',clave,e);IG[clave+'Err']=String(e)+' '+String(e.stack).slice(0,600)}},3100)}}
function igCrea(root,clave){const t0=performance.now(),LT=!!window.LITE,D=IGD,G=new THREE.Group();G.name='iglesia_'+clave;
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
 // muro de granito de mampostería con albardilla, pegado al terreno por tramos
 function cintaMuro(L,H,W,mat=SIL,cap=GRA){for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;const n=Math.max(1,Math.ceil(l/m(4)));
   for(let k=0;k<n;k++){const x0=a[0]+(b[0]-a[0])*k/n,z0=a[1]+(b[1]-a[1])*k/n,x1=a[0]+(b[0]-a[0])*(k+1)/n,z1=a[1]+(b[1]-a[1])*(k+1)/n,xm=(x0+x1)/2,zm=(z0+z1)/2,ll=l/n,ang=-Math.atan2(z1-z0,x1-x0);
    const y=Math.min(gy(x0,z0),gy(x1,z1),gy(xm,zm));add(cajaUV(ll+W*.5,H+m(.3),W,m(3)),mat,xm,y-m(.3)+(H+m(.3))/2,zm,ang,true);add(cub(ll+W*.5,m(.14),W+m(.12)),cap,xm,y+H+m(.07),zm,ang)}}}
 const B=D[clave],ry0=0;
 // la fachada (u>0) mira a la calle: el extremo del eje con calzada más cerca
 let ax=B.ax;{const dist=s=>{for(let r=.02;r<.6;r+=.01){const x=B.c[0]+ax[0]*s*(B.L/2+r),z=B.c[1]+ax[1]*s*(B.L/2+r);if(T(x,z)===2)return r}return 9};if(dist(-1)<dist(1))ax=[-ax[0],-ax[1]]}
 const F=MARCO(B.c[0],B.c[1],ax),ry=F.ry;
 const nivel=(Q)=>{let a=9,b=-9;for(const q of Q){const h=gy(q[0],q[1]);a=Math.min(a,h);b=Math.max(b,h)}return[a,b]};
 const arco=(r,t,mat,q,y,ry_,ancho=null)=>{const g=new THREE.TorusGeometry(r,t,5,14,Math.PI);if(ancho)g.scale(1,1,ancho/t);g.rotateY(Math.PI/2);add(g,mat,q[0],y,q[1],ry_)};
 const disco=(r,mat,q,y,ry_,medio=false)=>{const g=new THREE.CircleGeometry(r,16,0,medio?Math.PI:Math.PI*2);g.rotateY(Math.PI/2);add(g,mat,q[0],y,q[1],ry_)};
 const campana=(x,y,z)=>{add(new THREE.CylinderGeometry(m(.16),m(.34),m(.5),10,1,true),BRO,x,y,z);add(new THREE.SphereGeometry(m(.17),8,5,0,Math.PI*2,0,Math.PI/2),BRO,x,y+m(.25),z)};
 const cruz=(x,y,z,r_,h=m(1),mat=GRA)=>{add(cub(m(.1),h,m(.1)),mat,x,y+h/2,z,r_);add(cub(m(.1),m(.1),h*.55),mat,x,y+h*.7,z,r_)};
 const piñ=(u,W,h,y)=>{const p=F.p(u,0);const pn=piñon(W+m(.1),h);pn.rotateY(Math.PI/2);add(pn,SILS,p[0],y,p[1],ry)};
 // ábside semicircular: medio cilindro con su tejado de medio cono, saetera y canecillos
 const abside=(u,v,R,H,y0)=>{const q=F.p(u,v);const g=new THREE.CylinderGeometry(R,R,H,14,1,false,0,Math.PI);g.rotateY(Math.PI);add(g,SIL,q[0],y0+H/2,q[1],ry,true);
  const t=new THREE.ConeGeometry(R+m(.3),m(1.8),14,1,false,0,Math.PI);t.rotateY(Math.PI);add(t,TEJ,q[0],y0+H+m(.9),q[1],ry);
  for(let k=1;k<12;k++){const a=Math.PI/2+k/12*Math.PI,c=[q[0]+0,q[1]];const du=Math.cos(a)*(R+m(.1)),dv=Math.sin(a)*(R+m(.1));const p=F.p(u+du,v+dv);add(cub(m(.2),m(.28),m(.2)),GRA2,p[0],y0+H-m(.14),p[1],ry)}
  const w=F.p(u-R-m(.02),v);add(cub(m(.06),m(1.3),m(.28)),VIDO,w[0],y0+H*.55,w[1],ry)};
 const LtR=Math.min(Math.max(B.L,m(20)),m(27)),WtR=Math.min(Math.max(B.W,m(11)),m(15));
 const Pq=rect(F,-B.L/2-m(.6),B.L/2+m(.6),-B.W/2-m(.6),B.W/2+m(.6));IG[clave+'Oc']=quitaBloque(Pq);huella(crece(Pq,.01));
 const[hmin,hmax]=nivel(Pq),y0=hmax+m(.3);
 if(clave==='coruxo'){
  // San Salvador de Coruxo (s. XII): tres naves, la central más alta, y tres ábsides semicirculares (el central más alto y ancho)
  const Lt=LtR-m(4.5),uF=LtR/2,uB=uF-Lt,Wc=m(6.2),Wl=(WtR-Wc)/2,Hc=m(8.2),Hl=m(5.4);
  {const q=F.p(0,0);add(cub(LtR+m(1),y0-hmin+m(.4),WtR+m(1)),GRA2,q[0],hmin-m(.4)+(y0-hmin+m(.4))/2,q[1],ry,true)}
  {const q=F.p(uF-Lt/2,0);add(cajaUV(Lt,Hc,Wc,m(4)),SIL,q[0],y0+Hc/2,q[1],ry,true);add(tejado(Lt,Wc,m(2.2),m(.25)),TEJ,q[0],y0+Hc+m(.1),q[1],ry);add(cub(Lt+m(.2),m(.2),Wc+m(.35)),GRA,q[0],y0+Hc,q[1],ry);
   for(const s of[-1,1]){const ql=F.p(uF-Lt/2,s*(Wc/2+Wl/2));add(cajaUV(Lt,Hl,Wl,m(4)),SIL,ql[0],y0+Hl/2,ql[1],ry,true);
    const t=tejado(Lt,Wl*2,m(1.6),m(.25));const g=t;add(g,TEJ,F.p(uF-Lt/2,s*(Wc/2))[0],y0+Hl+m(.1),F.p(uF-Lt/2,s*(Wc/2))[1],ry);// faldón de la nave lateral apoyado en la central
    for(let u=uB+m(.5);u<uF-m(.3);u+=m(.85)){const c=F.p(u,s*(WtR/2+m(.12)));add(cub(m(.2),m(.28),m(.26)),GRA2,c[0],y0+Hl-m(.14),c[1],ry)}
    for(let k=1;k<=3;k++){const w=F.p(uB+Lt*k/4,s*(WtR/2+m(.02)));add(cub(m(.3),m(1.3),m(.06)),VIDO,w[0],y0+Hl*.6,w[1],ry)}
    for(let k=1;k<=3;k++){const w=F.p(uB+Lt*k/4,s*(Wc/2+m(.02)));add(cub(m(.3),m(1),m(.06)),VIDO,w[0],y0+Hl+(Hc-Hl)*.5,w[1],ry)}}
   piñ(uF,Wc,m(2.2),y0+Hc+m(.1));piñ(uB,Wc,m(2.2),y0+Hc+m(.1))}
  // cabecera: tres ábsides, el central más alto y ancho
  abside(uB,0,Wc/2-m(.3),m(6.8),y0);for(const s of[-1,1])abside(uB,s*(Wc/2+Wl/2),Wl/2-m(.25),m(4.6),y0);
  // fachada oeste: portada con tres arquivoltas y tímpano, óculo y espadaña de dos vanos
  {const dq=F.p(uF+m(.05),0);add(cub(m(.08),m(2.6),m(1.5)),PUE,dq[0],y0+m(1.3),dq[1],ry);disco(m(.76),GRA2,F.p(uF+m(.07),0),y0+m(2.6),ry,true);
   for(let k=0;k<3;k++){const r=m(.86+k*.3);arco(r,m(.12),GRA,F.p(uF+m(.1)+m(.03)*k,0),y0+m(2.6),ry);for(const s of[-1,1]){const c=F.p(uF+m(.15),s*r);add(cil(m(.1),m(.1),m(2.5),6),GRA,c[0],y0+m(1.25),c[1])}}
   arco(m(.55),m(.12),GRA,F.p(uF+m(.05),0),y0+m(5.8),ry);disco(m(.5),VIDO,F.p(uF+m(.03),0),y0+m(5.8),ry);
   const ye=y0+Hc+m(1.4),ex=uF-m(.25);{const q=F.p(ex,0);add(cajaUV(m(.7),m(1),m(3.6),m(3)),SIL,q[0],ye+m(.5),q[1],ry,true)}
   for(const v of[-m(1.55),0,m(1.55)]){const q=F.p(ex,v);add(cajaUV(m(.7),m(1.6),v?m(.5):m(.6),m(3)),SIL,q[0],ye+m(1.8),q[1],ry,true)}
   for(const s of[-1,1]){const q=F.p(ex,s*m(.78));arco(m(.5),m(.13),SIL,q,ye+m(2.6),ry,m(.33));campana(q[0],ye+m(1.9),q[1])}
   {const q=F.p(ex,0);add(cajaUV(m(.7),m(.6),m(3.6),m(3)),SIL,q[0],ye+m(3.4),q[1],ry);const pn=piñon(m(3.6),m(.9));pn.rotateY(Math.PI/2);add(pn,SILS,q[0],ye+m(3.7),q[1],ry);cruz(q[0],ye+m(4.6),q[1],ry,m(1.1))}}
  // sacristía adosada al sur (la que sustituyó a la puerta sur)
  {const q=F.p(uB+m(3.5),WtR/2+m(2));add(cajaUV(m(5),m(3.8),m(4),m(4)),SIL,q[0],y0+m(1.9),q[1],ry,true);add(tejado(m(5),m(4),m(1.1),m(.2)),TEJ,q[0],y0+m(3.8),q[1],ry)}
  // atrio: escalinata, cruceiro delante de la portada, fuente de piedra y busto del párroco José Rivas
  {const A=rect(F,uB-m(4),uF+m(10),-WtR/2-m(4),WtR/2+m(4)),dentro=(x,z)=>{const p=[x-B.c[0],z-B.c[1]],u=p[0]*ax[0]+p[1]*ax[1],v=-p[0]*ax[1]+p[1]*ax[0];return u>uB-m(5)&&u<uF+m(.6)&&Math.abs(v)<WtR/2+m(4.2)&&!(u>uF-m(.1))||(u>uB-m(5.5)&&u<uB+m(.5)&&Math.abs(v)<WtR/2)};
   losa(A,LOS,.0035,.005,null,1/m(3),(x,z)=>dentro(x,z)||T(x,z)===2);huella(A);
   for(let k=0;k<4;k++){const q=F.p(uF+m(1.2)+k*m(.45),0);add(cub(m(.45),m(.18),m(4)),GRA,q[0],y0-m(.18)*(k+1)+m(.09),q[1],ry)}
   const cq=F.p(uF+m(6),0);if(T(cq[0],cq[1])!==2)cruceiro(cq[0],cq[1],ry,m(4.2));
   const fq=F.p(uF+m(4),-WtR/2-m(1.5));if(T(fq[0],fq[1])!==2){const y=gy(fq[0],fq[1]);add(cub(m(1.6),m(.6),m(.8)),GRA,fq[0],y+m(.3),fq[1],ry,true);add(cub(m(1.4),m(.05),m(.6)),AGU,fq[0],y+m(.58),fq[1],ry);add(cub(m(.6),m(1.6),m(.4)),GRA,F.p(uF+m(4),-WtR/2-m(2))[0],y+m(.8),F.p(uF+m(4),-WtR/2-m(2))[1],ry)}
   const bq=F.p(uF+m(4),WtR/2+m(1.5));if(T(bq[0],bq[1])!==2){const y=gy(bq[0],bq[1]);add(cub(m(.6),m(1.5),m(.6)),GRA,bq[0],y+m(.75),bq[1],ry,true);add(cub(m(.55),m(.45),m(.3)),BRO,bq[0],y+m(1.7),bq[1],ry);add(new THREE.SphereGeometry(m(.2),8,6),BRO,bq[0],y+m(2.1),bq[1])}
   for(const s of[-1,1]){const q=F.p(uF+m(8),s*(WtR/2+m(2)));if(T(q[0],q[1])!==2)camelio(q[0],q[1]);const c=F.p(uB-m(2.5),s*(WtR/2+m(2)));if(T(c[0],c[1])!==2)cipres(c[0],c[1],m(10))}
   const Am=[...A,A[0]];for(let i=0;i<4;i++){const a=Am[i],b=Am[i+1],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(L_/m(2)));let tr=[];
    for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,fr=i===1&&Math.abs(k/n-.5)<.17;if(T(x,z)===2||fr){if(tr.length>1)cintaMuro(tr,m(1),m(.5));tr=[];continue}tr.push([x,z])}if(tr.length>1)cintaMuro(tr,m(1),m(.5))}}
 }else{
  // San Xurxo de Saiáns (1920): nave de granito, fachada con portada de medio punto, óculo y torre campanario; praza ajardinada al lado
  const Lt=Math.min(LtR,m(23)),Wn=Math.min(WtR,m(10.5)),uF=Lt/2,uA=-Lt/2,Hn=m(7.8);
  {const q=F.p(0,0);add(cub(Lt+m(.8),y0-hmin+m(.4),Wn+m(.8)),GRA2,q[0],hmin-m(.4)+(y0-hmin+m(.4))/2,q[1],ry,true);add(cajaUV(Lt,Hn,Wn,m(4)),SIL,q[0],y0+Hn/2,q[1],ry,true);
   add(cub(Lt+m(.3),m(.3),Wn+m(.5)),GRA,q[0],y0+Hn+m(.15),q[1],ry);add(tejado(Lt,Wn,m(3),m(.3)),TEJ,q[0],y0+Hn+m(.3),q[1],ry)}
  for(const s of[-1,1])for(let k=1;k<=4;k++){const u=uA+Lt*k/5;const w=F.p(u,s*(Wn/2+m(.02)));add(cub(m(.9),m(2.2),m(.06)),VIDO,w[0],y0+Hn*.58,w[1],ry);const g=new THREE.CircleGeometry(m(.45),10,0,Math.PI);g.rotateY(s>0?0:Math.PI);add(g,VIDO,w[0],y0+Hn*.58+m(1.1),w[1],ry)}
  {const q=F.p(uA-m(2),0);add(cajaUV(m(4),m(6),Wn-m(2.4),m(4)),SIL,q[0],y0+m(3),q[1],ry,true);add(tejado(m(4),Wn-m(2.4),m(2.2),m(.25)),TEJ,q[0],y0+m(6),q[1],ry);piñ(uA-m(4),Wn-m(2.4),m(2.2),y0+m(6))}
  piñ(uF,Wn,m(3),y0+Hn+m(.3));{const p=F.p(uF,0);cruz(p[0],y0+Hn+m(3.3),p[1],ry,m(1.2))}
  {const dq=F.p(uF+m(.04),0);add(cub(m(.08),m(3),m(1.7)),PUE,dq[0],y0+m(1.5),dq[1],ry);disco(m(.85),PUE,F.p(uF+m(.045),0),y0+m(3),ry,true);arco(m(.95),m(.16),GRA,F.p(uF+m(.08),0),y0+m(3),ry);
   arco(m(.7),m(.14),GRA,F.p(uF+m(.06),0),y0+m(5.6),ry);disco(m(.62),VIDO,F.p(uF+m(.03),0),y0+m(5.6),ry)}
  {const vt=Wn/2-m(1.8),q=F.p(uF-m(1.8),vt+m(.3)),S_=m(3.6),Ht=m(11),yb=y0+Ht,ys=m(2.8);add(cajaUV(S_,Ht,S_,m(4)),SIL,q[0],y0+Ht/2,q[1],ry,true);add(cub(S_+m(.35),m(.3),S_+m(.35)),GRA,q[0],yb+m(.15),q[1],ry);
   for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const c=F.p(uF-m(1.8)+a*(S_/2-m(.3)),vt+m(.3)+b*(S_/2-m(.3)));add(cajaUV(m(.6),ys,m(.6),m(3)),SIL,c[0],yb+m(.3)+ys/2,c[1],ry,true)}
   campana(q[0],yb+m(1.4),q[1]);add(cub(S_+m(.45),m(.3),S_+m(.45)),GRA,q[0],yb+m(.3)+ys+m(.15),q[1],ry);add(new THREE.ConeGeometry(S_*.75,m(2.4),4),GRA2,q[0],yb+ys+m(1.7),q[1],Math.PI/4+ry);cruz(q[0],yb+ys+m(2.9),q[1],ry,m(1.1),HIE)}
  // adro y la pequeña praza ajardinada a un lado
  {const A=rect(F,uA-m(4),uF+m(8),-Wn/2-m(4),Wn/2+m(4)),dentro=(x,z)=>{const p=[x-B.c[0],z-B.c[1]],u=p[0]*ax[0]+p[1]*ax[1],v=-p[0]*ax[1]+p[1]*ax[0];return u>uA-m(4.5)&&u<uF+m(.4)&&Math.abs(v)<Wn/2+m(.6)||(u>uF-m(3.8)&&u<uF+m(.3)&&v>Wn/2-m(2)&&v<Wn/2+m(1.5))};
   losa(A,LOS,.0035,.005,null,1/m(3),(x,z)=>dentro(x,z)||T(x,z)===2);huella(A);
   const cq=F.p(uF+m(5),-Wn/2+m(1));if(T(cq[0],cq[1])!==2)cruceiro(cq[0],cq[1],ry,m(3.6));
   const PZ=rect(F,uA+m(2),uF-m(4),-Wn/2-m(12),-Wn/2-m(4.5));losa(PZ,PIS,.004,.005,null,1/m(3),(x,z)=>T(x,z)===2||T(x,z)===3);huella(PZ);
   for(const[u,v]of[[uA+m(4),-Wn/2-m(6)],[0,-Wn/2-m(10)],[uF-m(6),-Wn/2-m(6)]]){const q=F.p(u,v);if(T(q[0],q[1])!==2&&T(q[0],q[1])!==3)carballo(q[0],q[1],.8)}
   for(const[u,v]of[[uA+m(6),-Wn/2-m(8.5)],[uF-m(8),-Wn/2-m(8.5)]]){const q=F.p(u,v);if(T(q[0],q[1])!==2&&T(q[0],q[1])!==3)banco(q[0],q[1],ry)}
   for(const s of[-1,1]){const q=F.p(uF+m(3),s*(Wn/2+m(2)));if(T(q[0],q[1])!==2)farola(q[0],q[1])}}
 }
 // ===================== quitar los árboles sueltos que caían encima =====================
 {const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;let bx0=9e9,bx1=-9e9,bz0=9e9,bz1=-9e9;for(const P of zonas)for(const q of P){bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);bz0=Math.min(bz0,q[1]);bz1=Math.max(bz1,q[1])}
  const enZ=(x,z)=>{for(const P of zonas)if(dentroP(P,x,z))return true;return false};
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.ig||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<bx0||w.x>bx1||w.z<bz0||w.z>bz1)continue;if(enZ(w.x,w.z)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});IG.oc=n}
 // ===================== juntar por material =====================
 for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='piezas_iglesia_suelo';mm.receiveShadow=true;G.add(mm)}
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_iglesia_solidas':'piezas_iglesia';mm.castShadow=!LT&&mat!==CRI;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 junta(PARTS,false);root.add(G);junta(SOLID,true);IG[clave]=[D[clave].c[0],D[clave].c[1]];IG[clave+'Ms']=Math.round(performance.now()-t0)}
// ---------- fin de iglesias_so.js
