// ---------- Concatedral de Santa María de Vigo (concatedral.js) ----------
// A Colexiata, en la Praza da Igrexa (Melchor de Prado y Mariño, 1811-1838). Con Street View, fotos de Wikimedia Commons, la
// ortofoto del IGN y OpenStreetMap como referencia; toda la geometría y las texturas son propias. Zona 'puerto'.
// Sustituye a la iglesia genérica que traía el Casco Vello en ese mismo sitio, con la misma orientación y ajustada al hueco
// entre la Rúa Oliva y la Rúa Palma.
// · Fachada neoclásica de sillería: cuerpo central adelantado con dos pilastras anchas, la puerta con su cornisa sobre
//   ménsulas, la cartela de mármol y el arco de medio punto con la ventana en abanico; entablamento y frontón corridos.
// · Las dos torres barrocas: basa (con el reloj en la del sur), cuerpo de campanas abierto con balaustrada y campana,
//   segundo cuerpo más pequeño, cúpula gallonada, linterna y cruz de hierro.
// · Tres naves: la central más alta, con ventanas, las laterales con sus contrafuertes sobre el tejado, y la cabecera de
//   planta rectangular con tejado a tres aguas; puertas y ventanas laterales; el olivo en su macetón.
// · La plaza: atrio en curva con peldaños que nacen en la Rúa Oliva y se funden con la cuesta hacia la Rúa Palma, como en la
//   realidad, y enlosado de granito que cubre la plaza y las dos calles hasta detrás de la cabecera (todo pisable).
// La iglesia va al 89 % de la planta que cabía y algo hacia el este y el norte, para dejar libres las dos calles.
// window.__CCV_OFF=true (o ?concatedral=0) la deja como antes; estado en window.__CCV.
const CCV={hecha:0,off:/[?&]concatedral=0/.test(location.search)};window.__CCV=CCV;
function ccvLosas(){let n=0,h=false;scene.traverse(o=>{if(o.isMesh&&o.name==='casco2_losas'&&!o.userData.ccv){h=true;o.userData.ccv=1;const g=o.geometry,p=g.attributes.position,ix=g.index,c=ix?ix.count:p.count,I=k=>ix?ix.getX(k):k;for(let i=0;i+2<c;i+=3){let x=0,z=0;for(let k=0;k<3;k++){x+=p.getX(I(i+k))/3;z+=p.getZ(I(i+k))/3}if(x>85.955&&x<86.985&&z>15.455&&z<16.105){if(ix){const q=ix.getX(i);ix.setX(i+1,q);ix.setX(i+2,q)}else for(const k of[i+1,i+2])p.setXYZ(k,p.getX(i),p.getY(i),p.getZ(i));n++}}(ix||p).needsUpdate=true;if(o.layers.mask!==1)o.material=o.material.clone()}});if(h)CCV.losas=(CCV.losas||0)+n}
function ccvChk(){if(CCV.ms&&!CCV.losas&&typeof CV!=='undefined'&&CV.hecha)ccvLosas();if(CCV.off||window.__CCV_OFF||!MAPA||!MI)return;const n=performance.now();if(n-(CCV.t||0)<700)return;CCV.t=n;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);if(!z)return;
 // si la zona se descarga al alejarse y vuelve a cargarse, hay que montarlo otra vez en la nueva
 if(CCV.hecha){if(!CCV.root||CCV.root===z.root)return;CCV.hecha=0;CCV.esp=0;CCV.G=null}
 if(sueloRap(86.25,15.83)==null||sueloRap(86.6,15.75)==null)return;let k=0,p=0;z.root.traverse(o=>{if(!o.isMesh)return;if(/^edificios/.test(o.name)){if(!o.geometry.boundsTree)k++}else if(/^piezas_1[5-9]$/.test(o.name))p++});
 if((k>40||!p)&&(CCV.esp=(CCV.esp||0)+1)<60)return;CCV.hecha=1;const r=CCV.root=z.root;setTimeout(async ()=>{if(!r.parent){CCV.hecha=0;return}try{await tzMonta(()=>ccvCrea(r))}catch(e){console.warn('concatedral',e);CCV.err=String(e)+' '+String(e.stack).slice(0,600)}},700)}
async function ccvCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='concatedral';
 // marco local: O en el centro de la fachada; u hacia la cabecera (este), v hacia el sur (derecha mirando la fachada)
 const O=[86.2505,15.8055],S=.89,UX=[.9766,-.2149],VX=[.2149,.9766],K=.0139,VM=.0185,W_=(u,v)=>[O[0]+(UX[0]*u+VX[0]*v)*S,O[1]+(UX[1]*u+VX[1]*v)*S],loc=(x,z)=>[((x-O[0])*UX[0]+(z-O[1])*UX[1])/S,((x-O[0])*VX[0]+(z-O[1])*VX[1])/S],
  loc0=(x,z)=>[(x-86.235)*UX[0]+(z-15.829)*UX[1],(x-86.235)*VX[0]+(z-15.829)*VX[1]];// loc0: solar de la iglesia genérica
 const gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v},gl=(u,v)=>gy(...W_(u,v));
 let s=2718;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 // ---- fuera la iglesia genérica, sus mesas de delante y los bloques del catastro del solar
 await tzCede();{const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let n=0;await tzCede();root.updateMatrixWorld(true);
  await tzCede();await tzPara(root,o=>{if(!o.isMesh||o.isInstancedMesh)return;const pz=/^piezas_(\d+)$/.exec(o.name),ed=/^(edificios|tejados|cubiertas)/.test(o.name);if(!ed&&!(pz&&+pz[1]>4))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<86.1||bb.min.x>87||bb.max.z<15.5||bb.min.z>16.1)return;
   let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(o.matrixWorld);const[u,v]=loc0((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3);
    if(Math.abs(v)<.172&&(pz?u>-.075&&u<.725:u>0&&u<.675)){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;n+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}
    // los lotes ya montados llevan una copia: con material nuevo (igual) se rehacen
    if(o.layers.mask!==1){o.material=o.material.clone();CCV.clon=(CCV.clon||0)+1}}});await tzCede();CCV.oc=n;
  // árboles, farolas y demás piezas repetidas del solar (y el árbol genérico que tapaba la puerta); se repasa al rato por si llegan después
  const limpia=()=>{const mm=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),w=new THREE.Vector3();scene.traverse(o=>{if(!o.isInstancedMesh||o.count>20000||/persona|peat|coche|gente|charco/i.test(o.name))return;const a=o.instanceMatrix.array,e=o.matrixWorld.elements;let ch=false;for(let i=0;i<o.count;i++){const k=i*16,x=a[k+12],y=a[k+13],z=a[k+14],[u,v]=loc(e[0]*x+e[4]*y+e[8]*z+e[12],e[2]*x+e[6]*y+e[10]*z+e[14]);if(Math.abs(v)<.17&&u>-.17&&u<.66&&(a[k]||a[k+2])){for(const j of[0,1,2,4,5,6,8,9,10])a[k+j]=0;ch=true;CCV.inst=(CCV.inst||0)+1}}if(ch)o.instanceMatrix.needsUpdate=true})};await tzCede();limpia();await tzCede();for(const t of[4000,12000,30000]){await tzCede();setTimeout(()=>{try{limpia()}catch(e){}},t)}}
 // ---- texturas
 await tzCede();const lienzo=(w,h,f,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const ruido=(x,W,H,n,a)=>{for(let i=0;i<n;i++){const g=rn()<.5?25:248;x.fillStyle=`rgba(${g},${g},${g},${rn()*a})`;x.fillRect(rn()*W,rn()*H,1+rn()*2,1+rn()*2)}};
 const manchas=(x,W,H,n,c,r0,r1,a)=>{for(let i=0;i<n;i++){const px=rn()*W,py=rn()*H,r=r0+rn()*(r1-r0),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${c},${rn()*a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}};
 // sillería de granito gris cálido, hiladas de ~45 cm, con sillares más tostados y líquenes (1 vuelta = 7,2 m)
 const tSIL=lienzo(1024,1024,(x,W,H)=>{x.fillStyle='#8a857a';x.fillRect(0,0,W,H);const hh=64;for(let j=0;j<16;j++){let i=-(j%2)*40-rn()*30;while(i<W){const w=80+rn()*100,q=rn(),v=(rn()-.5)*15,t=q<.13?[180,168,146]:q<.22?[160,156,148]:[173,168,157];x.fillStyle=`rgb(${t[0]+v|0},${t[1]+v|0},${t[2]+v|0})`;for(const d of[0,W]){x.fillRect(i+1.2+d,j*hh+1.2,w-2.4,hh-2.4);if(i>=0)break}i+=w}}
  manchas(x,W,H,60,'92,88,78',20,120,.28);manchas(x,W,H,26,'188,150,96',10,50,.3);manchas(x,W,H,30,'214,210,200',20,90,.25);ruido(x,W,H,40000,.15)});
 // losas de granito de la plaza y los peldaños: grandes, a hiladas, grises con alguna tostada (1 vuelta = 6 m)
 await tzCede();const tGRD=lienzo(1024,1024,(x,W,H)=>{x.fillStyle='#7d786f';x.fillRect(0,0,W,H);const hh=[118,136,110,140,124,132,128,136];let y=0;for(const h of hh){let i=-rn()*120;const ini=i;while(i<W+ini-40){const w=Math.min(150+rn()*150,W+ini-i),q=rn(),v=(rn()-.5)*15,t=q<.12?[190,179,160]:q<.24?[164,162,158]:[181,176,167];x.fillStyle=`rgb(${t[0]+v|0},${t[1]+v|0},${t[2]+v|0})`;for(const d of[0,W])x.fillRect(i+2+d,y+2,w-4,h-4);i+=w}y+=h}
  manchas(x,W,H,40,'104,100,92',20,120,.2);manchas(x,W,H,24,'206,202,192',16,80,.22);ruido(x,W,H,46000,.17)});
 const tCOR=lienzo(256,128,(x,W,H)=>{x.fillStyle='#8f897d';x.fillRect(0,0,W,H);manchas(x,W,H,26,'56,54,46',8,40,.6);manchas(x,W,H,10,'100,108,66',6,24,.5);manchas(x,W,H,10,'190,184,170',8,30,.4);ruido(x,W,H,3000,.2)});
 await tzCede();const tTEJ=lienzo(512,512,(x,W,H)=>{x.fillStyle='#8f5237';x.fillRect(0,0,W,H);for(let j=0;j<20;j++)for(let i=0;i<26;i++){const v=(rn()-.5)*36,X=i*19.7,Y=j*25.6,g=x.createLinearGradient(X,0,X+19.7,0),c=[178+v,108+v*.8,76+v*.6];g.addColorStop(0,`rgb(${c[0]*.62|0},${c[1]*.6|0},${c[2]*.6|0})`);g.addColorStop(.5,`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`);g.addColorStop(1,`rgb(${c[0]*.62|0},${c[1]*.6|0},${c[2]*.6|0})`);x.fillStyle=g;x.fillRect(X,Y,19.7,24);x.fillStyle='rgba(50,24,14,.5)';x.fillRect(X,Y+23,19.7,2.4)}manchas(x,W,H,26,'92,96,66',10,60,.3);ruido(x,W,H,8000,.12)});
 const tPUE=lienzo(256,512,(x,W,H)=>{x.fillStyle='#3e2217';x.fillRect(0,0,W,H);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rn()<.5?20:110},${rn()<.5?10:58},30,${rn()*.12})`;x.fillRect(rn()*W,rn()*H,1,10+rn()*40)}const pan=(X,Y,w,h)=>{x.fillStyle='#24120b';x.fillRect(X,Y,w,h);x.fillStyle='#54301f';x.fillRect(X+5,Y+5,w-10,h-10);x.fillStyle='#6b4029';x.fillRect(X+12,Y+12,w-24,h-24);x.fillStyle='#4a2a1b';x.fillRect(X+16,Y+16,w-32,h-32)};
  for(let i=0;i<4;i++)pan(12+i*59,10,54,58);x.fillStyle='#1c0d07';x.fillRect(0,78,W,8);for(const X of[10,134]){pan(X,98,52,110);pan(X+58,98,52,110);pan(X,220,110,70);pan(X,302,52,120);pan(X+58,302,52,120)}x.fillStyle='#b08a3a';x.fillRect(0,H-46,W,40);x.fillStyle='#1c0d07';x.fillRect(W/2-2,86,4,H-86);x.fillStyle='#caa24c';for(const X of[116,140]){x.beginPath();x.arc(X,296,5,0,7);x.fill()}},false);
 await tzCede();const tABA=lienzo(256,128,(x,W,H)=>{x.fillStyle='#1d2327';x.fillRect(0,0,W,H);x.strokeStyle='#cdc6b6';for(let i=0;i<=12;i++){const a=i/12*Math.PI;x.lineWidth=4;x.beginPath();x.moveTo(W/2+Math.cos(a)*24,H-Math.sin(a)*24);x.lineTo(W/2+Math.cos(a)*126,H-Math.sin(a)*126);x.stroke()}for(const r of[24,58,92,124]){x.lineWidth=r===124?8:3.5;x.beginPath();x.arc(W/2,H,r,Math.PI,0);x.stroke()}},false);
 const tREL=lienzo(256,256,(x,W,H)=>{x.fillStyle='#8f897d';x.fillRect(0,0,W,H);x.fillStyle='#f3f0e6';x.beginPath();x.arc(128,128,120,0,7);x.fill();x.strokeStyle='#2a2a2c';x.lineWidth=7;x.beginPath();x.arc(128,128,117,0,7);x.stroke();x.fillStyle='#1d1d20';x.font='bold 30px Georgia,serif';x.textAlign='center';x.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const a=i/12*6.2832;x.save();x.translate(128+Math.sin(a)*92,128-Math.cos(a)*92);x.rotate(a);x.fillText(t,0,0);x.restore()});
  x.lineCap='round';for(const[a,l,w]of[[5.35,56,11],[1.05,84,7]]){x.lineWidth=w;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(a)*l,128-Math.cos(a)*l);x.stroke()}x.beginPath();x.arc(128,128,9,0,7);x.fill()},false);
 await tzCede();const tMAR=lienzo(256,96,(x,W,H)=>{x.fillStyle='#e8e6df';x.fillRect(0,0,W,H);manchas(x,W,H,12,'170,168,164',10,50,.35);x.fillStyle='rgba(90,88,84,.75)';for(let j=0;j<4;j++){let i=30+j*8;while(i<W-34-j*8){const w=6+rn()*16;x.fillRect(i,20+j*16,w,5);i+=w+5}}},false);
 const tSOL=lienzo(128,128,(x,W,H)=>{x.fillStyle='#b9b2a2';x.fillRect(0,0,W,H);x.strokeStyle='#4a463e';x.lineWidth=3;x.strokeRect(5,5,W-10,H-10);for(let i=0;i<=10;i++){const a=.25+i*.27;x.beginPath();x.moveTo(64,26);x.lineTo(64+Math.cos(a)*92,26+Math.sin(a)*92);x.stroke()}},false);
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.93},o)),W=0xffffff;
 const SIL=M(W,{map:tSIL}),SIO=M(0xd6d2c8,{map:tSIL}),GRD=M(W,{map:tGRD,roughness:.85}),GRP=M(0xf4efe4,{map:tGRD,roughness:.85}),CAN=M(0x7c776d,{map:tGRD,roughness:.95}),COR=M(W,{map:tCOR}),TEJ=M(W,{map:tTEJ}),PUE=M(W,{map:tPUE,roughness:.6}),ABA=M(W,{map:tABA,roughness:.35}),REL=M(W,{map:tREL,roughness:.5}),MAR=M(W,{map:tMAR,roughness:.4}),SOL=M(W,{map:tSOL}),
  OSC=M(0x15171a),VID=M(0x2a3a48,{roughness:.15,metalness:.5}),HIE=M(0x26272a,{metalness:.6,roughness:.5}),BRO=M(0x5d5236,{metalness:.7,roughness:.45}),MAD=M(0x4b3527),TRO=M(0x6d6254),OLI=M(0x5f7346,{flatShading:true}),OLI2=M(0x7a8c5c,{flatShading:true}),VER=M(0x5f7a35,{flatShading:true});
 // ---- piezas: todo en local (u,y,v) y al final se pasa al mapa
 await tzCede();const PARTS=new Map(),LISO=new Set([PUE,ABA,REL,MAR,SOL]),ESC=new Map([[SIL,7.2],[SIO,7.2],[COR,3],[TEJ,5],[GRD,8],[GRP,8],[CAN,8]]);
 const add=(g,mat,sol=true)=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();if(mat.map&&!LISO.has(mat)){const p=g.attributes.position,n=g.attributes.normal,U=new Float32Array(p.count*2),e=ESC.get(mat)*K;for(let i=0;i<p.count;i+=3){const nx=Math.abs(n.getX(i)+n.getX(i+1)+n.getX(i+2)),ny=Math.abs(n.getY(i)+n.getY(i+1)+n.getY(i+2)),nz=Math.abs(n.getZ(i)+n.getZ(i+1)+n.getZ(i+2));
    for(let k=i;k<i+3;k++){const x=p.getX(k),y=p.getY(k)*K/VM,z=p.getZ(k);if(mat===TEJ){U[k*2]=(nx>nz?z:x)/e;U[k*2+1]=(nx>nz?x:z)/e}else if(ny>nx&&ny>nz){U[k*2]=x/e;U[k*2+1]=z/e}else{U[k*2]=(nx>nz?z:x)/e;U[k*2+1]=y/e}}}g.setAttribute('uv',new THREE.BufferAttribute(U,2))}else if(!mat.map&&g.attributes.uv)g.deleteAttribute('uv');
  const k=mat.uuid+(sol?1:0);if(!PARTS.has(k))PARTS.set(k,{mat,sol,L:[]});PARTS.get(k).L.push(g)};
 await tzCede();const bx=(mat,u0,u1,y0,y1,v0,v1,sol=true)=>{const g=new THREE.BoxGeometry(u1-u0,y1-y0,v1-v0);g.translate((u0+u1)/2,(y0+y1)/2,(v0+v1)/2);add(g,mat,sol)};
 const cil=(mat,r0,r1,h,u,y,v,n=12,sol=false)=>{const g=new THREE.CylinderGeometry(r1,r0,h,n);g.translate(u,y+h/2,v);add(g,mat,sol)};
 // lámina en el plano de la fachada (mira hacia -u): forma en (v,y), extruida hacia dentro
 const lam=(mat,sh,u,gr,sol=true,cs=16)=>{const g=gr?new THREE.ExtrudeGeometry(sh,{depth:gr,bevelEnabled:false,curveSegments:cs}):new THREE.ShapeGeometry(sh,cs);g.rotateY(-Math.PI/2);if(gr)g.translate(u+gr,0,0);else g.translate(u,0,0);return add(g,mat,sol)};
 // la rotación deja (x,y)->(v,y) con v=+x; comprobado: rotateY(-90°) lleva x→z y z→-x
 const rect=(a,b,c,d)=>{const q=new THREE.Shape();q.moveTo(a,c);q.lineTo(b,c);q.lineTo(b,d);q.lineTo(a,d);q.closePath();return q};
 const arco=(C,v,y0,r,ye)=>{const q=new C();q.moveTo(v-r,y0);q.lineTo(v+r,y0);q.lineTo(v+r,ye);q.absarc(v,ye,r,0,Math.PI,false);q.lineTo(v-r,y0);return q};
 await tzCede();const semi=(v,y,r)=>{const q=new THREE.Shape();q.moveTo(v+r,y);q.absarc(v,y,r,0,Math.PI,false);q.closePath();return q};
 const uvCaja=(g,v0,v1,y0,y1)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getZ(i)-v0)/(v1-v0),(p.getY(i)-y0)/(y1-y0))};
 const plano=(mat,sh,u,v0,v1,y0,y1)=>{const g=new THREE.ShapeGeometry(sh,20);g.rotateY(-Math.PI/2);g.translate(u,0,0);uvCaja(g,v0,v1,y0,y1);add(g,mat,false)};

 // el enlosado que se ve en la plaza va por encima del terreno: se mide con rayos hacia abajo en las piezas y el suelo del casco
 const RC=new THREE.Raycaster(),PV=[];await tzCede();await tzPara(root,o=>{if(o.isMesh&&!o.isInstancedMesh&&/^piezas_[1-4]$/.test(o.name)){if(!o.geometry.boundsTree)try{o.geometry.computeBoundsTree()}catch(e){}PV.push(o)}});
 const gp=(u,v)=>{const[x,z]=W_(u,v),g=gy(x,z);let m=g;RC.set(new THREE.Vector3(x,g+.055,z),new THREE.Vector3(0,-1,0));RC.far=.06;RC.firstHitOnly=true;for(const o of PV)for(const h of RC.intersectObject(o,false))m=Math.max(m,h.point.y);return m};
 // ---- enlosado de la plaza y de las dos calles: superficie tensa que se posa sobre el suelo viejo (canaletas y bordillos incluidos)
 const PL=(()=>{const x0=85.94,x1=87.0,z0=15.44,z1=16.12,p=.0125,nx=Math.round((x1-x0)/p),nz=Math.round((z1-z0)/p),id=(i,j)=>j*(nx+1)+i,B=new Float32Array((nx+1)*(nz+1)),Hh=new Float32Array(B.length);
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)if(!(i%2||j%2)||i===nx||j===nz){const[u,v]=loc(x0+i*p,z0+j*p);B[id(i,j)]=gp(u,v)+.0036}
  for(let j=0;j<nz;j+=2)for(let i=1;i<nx;i+=2)B[id(i,j)]=(B[id(i-1,j)]+B[id(i+1,j)])/2;for(let j=1;j<nz;j+=2)for(let i=0;i<nx;i++)B[id(i,j)]=(B[id(i,j-1)]+B[id(i,j+1)])/2;CCV.tp=Math.round(performance.now()-t0);
  // se ensancha lo alto un paso, para que no asomen bordillos ni canaletas entre muestra y muestra
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let m=-9;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)m=Math.max(m,B[id(Math.min(nx,Math.max(0,i+a)),Math.min(nz,Math.max(0,j+b)))]);Hh[id(i,j)]=m}B.set(Hh);Hh.set(B);
  for(let n=0;n<120;n++)for(let j=1;j<nz;j++)for(let i=1;i<nx;i++){const k=id(i,j);Hh[k]=Math.max(B[k],(Hh[k-1]+Hh[k+1]+Hh[k-nx-1]+Hh[k+nx+1])/4)}
  const alt=(x,z)=>{const u=Math.min(nx-1e-3,Math.max(0,(x-x0)/p)),v=Math.min(nz-1e-3,Math.max(0,(z-z0)/p)),i=u|0,j=v|0,a=u-i,b=v-j;return(Hh[id(i,j)]*(1-a)+Hh[id(i+1,j)]*a)*(1-b)+(Hh[id(i,j+1)]*(1-a)+Hh[id(i+1,j+1)]*a)*b};
  return{x0,z0,p,nx,nz,Hh,id,alt}})(),ga=(u,v)=>PL.alt(...W_(u,v));await tzCede();CCV.alt=PL.alt;
 const Y0=Math.max(ga(-.015,.15),ga(-.05,.13),ga(-.08,.06))+.0135,H=.345,YC=Y0+H,PB=Math.min(ga(0,-.15),gl(.3,-.14),gl(.3,.14),gl(.6,0),gl(0,.15),gl(0,-.15))-.05;await tzCede();CCV.y=Y0;
 const A=.152,B=.112,DP=.1;// media fachada, medio cuerpo central, fondo del bloque de torres
 // ======================= fachada =======================
 // muro de atrás con el fondo de la puerta y el arco; laterales retranqueados; pilastras anchas del cuerpo central
 await tzCede();bx(SIL,.018,DP+.03,PB,YC-.05,-A+.002,A-.002);
 await tzCede();for(const q of[-1,1]){await tzCede();const v0=q<0?-A:B,v1=q<0?-B:A;bx(SIL,.007,.02,PB,YC-.052,v0,v1);const p0=q<0?-B:.052,p1=q<0?-.052:B;bx(SIL,0,.02,PB,YC-.062,p0,p1);bx(SIO,-.0035,.02,PB,Y0+.018,p0-.002,p1+.002);bx(SIO,.004,.02,PB,Y0+.018,v0-.002,v1+.002);
  await tzCede();for(let k=0;k<2;k++){await tzCede();bx(COR,-.002-k*.0015,.02,YC-.066+k*.007,YC-.0615+k*.007,p0-.002,p1+.002)}}
 await tzCede();bx(SIL,.0055,.02,YC-.098,YC-.062,-.053,.053);// dintel sobre el recuadro central
 // lámina del recuadro, con el arco de medio punto abierto; arquivolta y línea de impostas
 const ye=Y0+.178,Ra=.0385;await tzCede();{const sh=rect(-.053,.053,PB,YC-.097);await tzCede();sh.holes.push(arco(THREE.Path,0,PB+.002,Ra,ye));await tzCede();lam(SIL,sh,.0085,.006);
  const ar=new THREE.Shape();await tzCede();ar.absarc(0,ye,Ra+.0075,0,Math.PI,false);await tzCede();ar.absarc(0,ye,Ra,Math.PI,0,true);await tzCede();ar.closePath();await tzCede();lam(COR,ar,.0055,.004,false,24);const a2=new THREE.Shape();await tzCede();a2.absarc(0,ye,Ra+.0035,0,Math.PI,false);await tzCede();a2.absarc(0,ye,Ra-.0005,Math.PI,0,true);await tzCede();a2.closePath();await tzCede();lam(SIO,a2,.004,.003,false,24)}
 await tzCede();for(const q of[-1,1]){await tzCede();bx(COR,.0045,.0165,ye-.0055,ye,q<0?-.0505:Ra-.001,q<0?-Ra+.001:.0505,false);}await tzCede();bx(COR,.013,.0185,ye-.004,ye,-Ra,Ra,false);
 await tzCede();plano(ABA,semi(0,ye+.0035,.0245),.0172,-.0245,.0245,ye+.0035,ye+.028);await tzCede();{const r=new THREE.Shape();await tzCede();r.absarc(0,ye+.0035,.028,0,Math.PI,false);await tzCede();r.absarc(0,ye+.0035,.0243,Math.PI,0,true);await tzCede();r.closePath();await tzCede();lam(SIO,r,.0145,.004,false,20)}
 // puerta: jambas, cornisa sobre ménsulas, cartela de mármol y recuadro
 await tzCede();{const w=.0172,h=.098;await tzCede();plano(PUE,rect(-w,w,Y0,Y0+h),.0165,-w,w,Y0,Y0+h);await tzCede();for(const q of[-1,1]){await tzCede();bx(SIO,.0085,.019,Y0-.004,Y0+h+.007,q<0?-w-.0068:w,q<0?-w:w+.0068);bx(COR,.0045,.018,Y0+h+.001,Y0+h+.02,q*(w+.011)-.0028,q*(w+.011)+.0028,false);bx(SIO,.011,.019,Y0-.004,Y0+h+.02,q<0?-w-.0145:w+.0068,q<0?-w-.0068:w+.0145)}
  await tzCede();bx(SIO,.0085,.019,Y0+h,Y0+h+.0075,-w,w);await tzCede();bx(SIO,.0105,.019,Y0+h+.0075,Y0+h+.02,-w-.0145,w+.0145);await tzCede();bx(COR,-.001,.019,Y0+h+.02,Y0+h+.024,-w-.0165,w+.0165);await tzCede();bx(COR,-.0045,.019,Y0+h+.024,Y0+h+.0275,-w-.019,w+.019);await tzCede();bx(VER,.003,.012,Y0+h+.0275,Y0+h+.0295,-.012,.009,false);
  await tzCede();bx(SIO,.0125,.018,Y0+h+.0345,Y0+h+.066,-.031,.031,false);const m0=Y0+h+.0415,m1=Y0+h+.059;await tzCede();plano(MAR,rect(-.0215,.0215,m0,m1),.0118,-.0215,.0215,m0,m1);
  await tzCede();{const g=new THREE.CylinderGeometry(.0022,.0028,.008,6);await tzCede();g.translate(.006,Y0+h-.004,0);await tzCede();add(g,HIE,false)}}
 await tzCede();plano(SOL,rect(.124,.143,Y0+.2,Y0+.226),.0064,.124,.143,Y0+.2,Y0+.226);await tzCede();bx(HIE,-.003,.0064,Y0+.2205,Y0+.2215,.133,.134,false);// reloj de sol
 // entablamento corrido y cornisa, con los dentículos del cuerpo central
 const ent=(u,a)=>{bx(SIL,u,DP,YC-.053,YC-.016,-a,a);bx(COR,u-.002,DP,YC-.036,YC-.033,-a-.002,a+.002,false);bx(COR,u-.004,DP+.003,YC-.016,YC-.011,-a-.004,a+.004);bx(COR,u-.0085,DP+.006,YC-.011,YC-.0055,-a-.0085,a+.0085);bx(COR,u-.012,DP+.008,YC-.0055,YC,-a-.012,a+.012)};await tzCede();ent(.006,A);await tzCede();ent(0,B);
 await tzCede();for(const v of[-.066,.068]){await tzCede();bx(OSC,-.0003,.004,YC-.046,YC-.041,v-.002,v+.002,false);}
 // frontón: tímpano, hueco cuadrado y cornisas inclinadas
 await tzCede();{const hp=.066,b=B+.012,t=new THREE.Shape();await tzCede();t.moveTo(-b+.004,YC);await tzCede();t.lineTo(b-.004,YC);await tzCede();t.lineTo(0,YC+hp-.004);await tzCede();t.closePath();await tzCede();lam(SIL,t,.004,.03);await tzCede();bx(OSC,.0035,.006,YC+.014,YC+.026,-.0055,.0055,false);await tzCede();for(const[e,q]of[[.0075,0],[.004,1]]){await tzCede();bx(COR,q?.0025:.0035,.006,YC+.014-e,YC+.014-e+.003,-.0055-e,.0055+e,false);}
  await tzCede();const L=Math.hypot(b+.002,hp),an=Math.atan2(hp,b+.002);await tzCede();for(const q of[-1,1]){await tzCede();for(const[h,e,o]of[[.006,.003,-.003],[.005,.0075,.003],[.0045,.012,.0075]]){await tzCede();const g=new THREE.BoxGeometry(.034+e,h,L+.002);g.rotateX(q*an);g.translate(.034-(.034+e)/2+.002,YC+hp/2+o/Math.cos(an),q*(b+.002)/2);add(g,COR)}}
  await tzCede();for(let i=0;i<14;i++){await tzCede();const v=(rn()*2-1)*b*.92,g=new THREE.IcosahedronGeometry(.0018+rn()*.0026,0);g.translate(-.002+rn()*.012,YC+hp*(1-Math.abs(v)/b)+.011,v);add(g,VER,false)}
  // tejadillo de detrás del frontón y azotea de losas del bloque de torres
  await tzCede();bx(COR,.004,DP+.006,YC-.001,YC+.003,-A-.004,A+.004);await tzCede();bx(SIL,.034,DP,YC,YC+.02,-.06,.06)}
 // ======================= torres =======================
 await tzCede();const torre=(vc,reloj)=>{const uc=.05,Y=YC+.002,oct=(r,k)=>{const q=[];for(const[a,b]of[[-1,-k],[-k,-1],[k,-1],[1,-k],[1,k],[k,1],[-k,1],[-1,k]])q.push([uc+a*r,vc+b*r]);return q};
  const pris=(mat,P,y0,y1,sol=true)=>{const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);add(g,mat,sol)};
  const corn=(r,k,y,e=[[.002,.003],[.0055,.004],[.009,.0035]])=>{for(const[d,h]of e){pris(COR,oct(r+d,k+(1-k)*.25*(d/.009)),y,y+h);y+=h}return y};
  // las cuatro caras de un cuerpo, con un hueco en arco; fuera los machones de las esquinas
  const cuerpo=(r,k,y0,y1,ra,yh,yi,gr)=>{for(let c=0;c<4;c++){const w=r*k,sh=rect(-w,w,y0,y1);sh.holes.push(arco(THREE.Path,0,yh,ra,yi));const g=new THREE.ExtrudeGeometry(sh,{depth:gr,bevelEnabled:false,curveSegments:10});g.translate(0,0,r-gr);g.rotateY(c*Math.PI/2);g.translate(uc,0,vc);add(g,SIL);
     const a=new THREE.Shape();a.absarc(0,yi,ra+.0026,0,Math.PI,false);a.absarc(0,yi,ra,Math.PI,0,true);a.closePath();const h=new THREE.ExtrudeGeometry(a,{depth:.0016,bevelEnabled:false,curveSegments:10});h.translate(0,0,r-.0004);h.rotateY(c*Math.PI/2);h.translate(uc,0,vc);add(h,COR,false);
     for(const q of[-1,1]){const p=new THREE.BoxGeometry(.0032,y1-y0,.0022);p.translate(q*(w-.0024),(y0+y1)/2,r+.0007);p.rotateY(c*Math.PI/2);p.translate(uc,0,vc);add(p,SIO,false)}}
    const P=oct(r,k);for(const[i,j]of[[0,1],[2,3],[4,5],[6,7]]){const m=[(P[i][0]+P[j][0])/2-uc,(P[i][1]+P[j][1])/2-vc],f=.74;pris(SIL,[P[i],P[j],[uc+m[0]*f+(P[j][0]-P[i][0])*.4,vc+m[1]*f+(P[j][1]-P[i][1])*.4],[uc+m[0]*f-(P[j][0]-P[i][0])*.4,vc+m[1]*f-(P[j][1]-P[i][1])*.4]],y0,y1)}};
  // basa con el reloj (o el óculo)
  const r1=.0365,k1=.66;pris(SIO,oct(r1+.003,.72),Y-.004,Y+.008);pris(SIL,oct(r1,k1),Y,Y+.05);{const c=new THREE.CircleGeometry(.0145,28);c.rotateY(-Math.PI/2);c.translate(uc-r1-.0014,Y+.029,vc);if(reloj)add(c,REL,false);const t=new THREE.TorusGeometry(.0152,.0013,6,28);t.rotateY(Math.PI/2);t.translate(uc-r1-.0008,Y+.029,vc);add(t,COR,false);
   if(reloj){const d=new THREE.CircleGeometry(.0145,28);d.translate(uc,Y+.029,vc+r1+.0014);add(d,REL,false);const t2=new THREE.TorusGeometry(.0152,.0013,6,28);t2.translate(uc,Y+.029,vc+r1+.0008);add(t2,COR,false)}}
  let y=corn(r1,k1,Y+.05);const yb=y;
  // cuerpo de campanas
  const r2=.0335,hb=.088;cuerpo(r2,k1,yb,yb+hb,.0118,yb+.013,yb+.054,.007);bx(COR,uc-.024,uc+.024,yb-.001,yb+.002,vc-.024,vc+.024,false);
  for(let c=0;c<4;c++){for(let i=-2;i<=2;i++){const g=new THREE.CylinderGeometry(.0009,.0013,.0125,5);g.translate(i*.0044,yb+.0065,r2-.0025);g.rotateY(c*Math.PI/2);g.translate(uc,0,vc);add(g,COR,false)}const b=new THREE.BoxGeometry(.0236,.0022,.0045);b.translate(0,yb+.0135,r2-.0025);b.rotateY(c*Math.PI/2);b.translate(uc,0,vc);add(b,COR,false)}
  {const p=[[.0001,.0205],[.0035,.0202],[.0048,.018],[.0056,.012],[.0075,.005],[.0098,.0012],[.0102,0],[.0085,0]].map(q=>new THREE.Vector2(q[0],q[1]*1.25)),g=new THREE.LatheGeometry(p,16);g.translate(uc,yb+.029,vc);add(g,BRO,false);const e=new THREE.CylinderGeometry(.0011,.0011,.05,5);e.rotateX(Math.PI/2);e.translate(uc,yb+.0555,vc);add(e,MAD,false)}
  y=corn(r2,k1,yb+hb);for(const[a,b]of[[-1,-1],[-1,1],[1,-1],[1,1]]){const pu=uc+a*.0295,pv=vc+b*.0295;cil(COR,.0032,.0024,.007,pu,y,pv,6);cil(COR,.0026,.0003,.0075,pu,y+.007,pv,6)}
  // segundo cuerpo, cúpula gallonada, linterna y cruz
  const r3=.0255,hc=.047;pris(SIO,oct(r3+.002,.7),y,y+.006);cuerpo(r3,k1,y+.006,y+.006+hc,.0068,y+.016,y+.035,.006);bx(OSC,uc-.013,uc+.013,y+.007,y+hc,vc-.013,vc+.013,false);y=corn(r3,k1,y+.006+hc,[[.0018,.0025],[.0048,.0035],[.0078,.003]]);
  {const n=16,P=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;P.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*.0232),Math.sin(a)*.031))}const g=new THREE.LatheGeometry(P,n*4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),f=1+.055*Math.abs(Math.cos(Math.atan2(z,x)*n/2));p.setX(i,x*f);p.setZ(i,z*f)}g.computeVertexNormals();g.translate(uc,y,vc);add(g,COR);y+=.0305}
  cil(COR,.0052,.0044,.0045,uc,y-.001,vc,10);cil(COR,.0032,.0032,.006,uc,y+.003,vc,8);{const g=new THREE.SphereGeometry(.0056,12,8);g.scale(1,1.25,1);g.translate(uc,y+.0145,vc);add(g,COR,false)}y+=.021;
  cil(HIE,.0007,.0006,.036,uc,y,vc,5);bx(HIE,uc-.0007,uc+.0007,y+.0225,y+.0242,vc-.0082,vc+.0082,false);return y};
 await tzCede();CCV.torres=[torre(-.11,false),torre(.11,true)];
 // ======================= naves =======================
 const uA=DP+.02,uB=.425,uC=.645,AL=.146,NA=.083,yA=Y0+.19,yN=Y0+.262,yH=Y0+.225;// fin del bloque, crucero, cabecera; medio ancho total y de la nave central
 const teja=(P,no)=>{// polígono plano de tejado (orden libre), por triángulos hacia arriba
  const g=new THREE.BufferGeometry(),p=[];for(let i=1;i+1<P.length;i++){const a=P[0],b=P[i],c=P[i+1],ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);p.push(...a,...(ny>0?[...b,...c]:[...c,...b]))}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();add(g,TEJ)};
 await tzCede();bx(SIL,uA,uB+.01,PB,yA,-AL,AL);await tzCede();bx(SIL,uA,uB+.01,yA-.02,yN,-NA,NA);
 await tzCede();for(const q of[-1,1]){await tzCede();// laterales: cornisa, tejado, contrafuertes, ventanas y puerta
  const c=(d,y,h)=>bx(COR,uA,uB,y,y+h,q<0?-AL-d:AL-.004,q<0?-AL+.004:AL+d,false);c(.002,yA-.012,.004);c(.005,yA-.008,.004);c(.0085,yA-.004,.005);
  teja([[uA-.005,yA+.001,q*(AL+.0075)],[uB+.002,yA+.001,q*(AL+.0075)],[uB+.002,yA+.036,q*NA],[uA-.005,yA+.036,q*NA]]);
  await tzCede();for(let i=0;i<5;i++){await tzCede();const u=uA+.028+i*.0605,P=new THREE.Shape();P.moveTo(q*NA,yA-.004);P.lineTo(q*(AL+.003),yA-.004);P.lineTo(q*(AL+.003),yA+.013);P.lineTo(q*NA,yA+.056);P.closePath();const g=new THREE.ExtrudeGeometry(P,{depth:.009,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(u+.0045,0,0);add(g,SIL);
   if(i<4){const w=u+.0303,z=q*(NA+.0006);bx(COR,w-.0085,w+.0085,yN-.0265,yN-.0055,z-.0012,z+.0012,false);bx(VID,w-.0062,w+.0062,yN-.024,yN-.008,z-.002,z+.002,false);
    const zz=q*(AL+.0006);bx(SIO,w-.0095,w+.0095,yA-.058,yA-.03,zz-.0014,zz+.0014,false);bx(VID,w-.0062,w+.0062,yA-.054,yA-.034,zz-.0021,zz+.0021,false)}}
  // puerta lateral adintelada
  await tzCede();{const u=.33,zz=q*(AL+.0006),yb=Math.min(ga(u-.02,q*(AL+.02)),ga(u+.02,q*(AL+.02)))-.002;bx(SIO,u-.0235,u+.0235,yb,yb+.088,zz-.0014,zz+.0014,false);bx(PUE,u-.0175,u+.0175,yb,yb+.08,zz-.0021,zz+.0021,false)}
  // cornisa y tejado de la nave central
  await tzCede();bx(COR,uA-.02,uB+.04,yN-.004,yN+.002,q<0?-NA-.006:NA-.004,q<0?-NA+.004:NA+.006,false);teja([[DP+.004,yN+.002,q*(NA+.009)],[uB+.12,yN+.002,q*(NA+.009)],[uB+.12,yN+.055,0],[DP+.004,yN+.055,0]])}
 await tzCede();{const t=new THREE.Shape();await tzCede();t.moveTo(-NA,yN);await tzCede();t.lineTo(NA,yN);await tzCede();t.lineTo(0,yN+.053);await tzCede();t.closePath();await tzCede();lam(SIL,t,DP+.008,.006)}
 // cabecera: cuerpo rectangular de todo el ancho con tejado a tres aguas y tres cuerpos de ventanas
 await tzCede();bx(SIL,uB,uC,PB,yH,-AL-.003,AL+.003);await tzCede();bx(SIO,uB-.001,uC+.0025,PB,Y0+.012,-AL-.0055,AL+.0055);await tzCede();for(const[d,y,h]of[[.002,yH-.013,.004],[.0055,yH-.009,.0045],[.009,yH-.0045,.0055]]){await tzCede();bx(COR,uB-d,uC+d,y,y+h,-AL-.003-d,AL+.003+d);}
 await tzCede();{const y=yH+.001,yr=yH+.092,e=.0125,v=AL+.003+e,a=uB-e,b=uC+e,r1=uB+.035,r2=uC-.11;await tzCede();teja([[a,y,-v],[b,y,-v],[r2,yr,0],[r1,yr,0]]);await tzCede();teja([[a,y,v],[b,y,v],[r2,yr,0],[r1,yr,0]]);await tzCede();teja([[b,y,-v],[b,y,v],[r2,yr,0]]);await tzCede();teja([[a,y,-v],[a,y,v],[r1,yr,0]]);
  await tzCede();cil(COR,.0035,.0025,.008,r2,yr-.002,0,6);await tzCede();bx(HIE,r2-.0006,r2+.0006,yr+.005,yr+.027,-.0006,.0006,false);await tzCede();bx(HIE,r2-.0006,r2+.0006,yr+.018,yr+.0192,-.0058,.0058,false)}
 await tzCede();for(const q of[-1,1]){await tzCede();for(const u of[uB+.045,uB+.11,uB+.175]){await tzCede();for(const[y,h,w]of[[yH-.05,.024,.006],[Y0+.075,.045,.0085]]){const z=q*(AL+.0036);bx(COR,u-w-.003,u+w+.003,y-.003,y+h+.003,z-.0014,z+.0014,false);bx(VID,u-w,u+w,y,y+h,z-.0021,z+.0021,false)}}}
 await tzCede();for(const v of[-.09,0,.09]){await tzCede();bx(COR,uC-.001,uC+.002,yH-.053,yH-.023,v-.0092,v+.0092,false);bx(VID,uC-.001,uC+.0027,yH-.05,yH-.026,v-.0062,v+.0062,false)}
 // ventanas del bloque de las torres por los lados
 await tzCede();for(const q of[-1,1]){await tzCede();for(const[y,h,w]of[[Y0+.2,.02,.0055],[Y0+.12,.024,.006],[Y0+.09,.05,.012]]){await tzCede();const z=q*(A-.0012),u=y>Y0+.1?.045:.085;bx(COR,u-w-.003,u+w+.003,y-.003,y+h+.003,z-.0014,z+.0014,false);bx(VID,u-w,u+w,y,y+h,z-.0021,z+.0021,false)}}
 await tzCede();for(const q of[-1,1]){await tzCede();bx(SIL,.016,DP+.03,PB,YC-.052,q<0?-A:A-.004,q<0?-A+.004:A);}
 // bajantes de cinc
 await tzCede();for(const q of[-1,1]){await tzCede();const g=new THREE.CylinderGeometry(.0013,.0013,yA-PB-.05,6);g.translate(uA+.006,(yA+PB+.05)/2,q*(AL+.003));add(g,M(0x8d9499,{metalness:.5,roughness:.5}),false)}
 // ======================= atrio en curva con sus peldaños, y el macetón con el olivo =======================
 await tzCede();const SUE=[];await tzCede();{const HU=.0074,ymin=Math.min(ga(-.02,-.17),ga(-.12,-.1),ga(-.15,-.02),ga(-.15,.05)),n=Math.max(4,Math.min(9,Math.ceil((Y0-ymin)/HU)));await tzCede();CCV.gradas=n;
  // borde de cada grada: se abre por delante, y en los extremos los peldaños se juntan contra la esquina de la fachada
  const borde=i=>{const P=[],a=.088+i*.0145,bn=.150+i*.0062,bs=.150+i*.0062,N=44;for(let k=0;k<=N;k++){const t=k/N*Math.PI-Math.PI/2,c=Math.cos(t),q=Math.sin(t),e=.82;P.push([-a*Math.pow(Math.abs(c),e)+.002,(q<0?-bn*Math.pow(-q,e):bs*Math.pow(q,e))])}P.push([.03,bs-.012],[.03,-bn+.004]);return P};
  await tzCede();for(let i=0;i<n;i++){await tzCede();const y=Y0-i*HU,P=borde(i),sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));
   // canto del peldaño (con un bocel algo volado) y huella
   const g=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y-.0508,0);add(g,CAN,false);
   const Q=borde(i+.1),s2=new THREE.Shape(Q.map(p=>new THREE.Vector2(p[0],-p[1]))),h=new THREE.ExtrudeGeometry(s2,{depth:.0019,bevelEnabled:false});h.rotateX(-Math.PI/2);h.translate(0,y-.0019,0);add(h,GRP,false);
   const t=new THREE.ShapeGeometry(sh);t.rotateX(-Math.PI/2);t.translate(0,y,0);SUE.push(t)}
  await tzCede();const v=-.085,u=-.024;await tzCede();CCV.maceta=[u,v];await tzCede();bx(MAD,u-.0135,u+.0135,Y0-.002,Y0+.021,v-.019,v+.019);await tzCede();for(const h of[.004,.0105,.017]){await tzCede();bx(OSC,u-.0138,u+.0138,Y0+h,Y0+h+.0008,v-.0193,v+.0193,false);}await tzCede();bx(TRO,u-.0115,u+.0115,Y0+.02,Y0+.0218,v-.017,v+.017,false);
  await tzCede();for(const[a,b,r]of[[-.1,0,.0042],[.35,.9,.0026],[-.4,2.6,.0026],[.32,4.2,.0024]]){await tzCede();const c=new THREE.CylinderGeometry(r*.62,r,.036,7);c.translate(0,.018,0);c.rotateZ(a);c.rotateY(b);c.translate(u,Y0+.02,v);add(c,TRO,false)}
  await tzCede();for(let i=0;i<22;i++){await tzCede();const a=rn()*6.283,q=Math.sqrt(rn())*.017,r=.0055+rn()*.0055,h=new THREE.IcosahedronGeometry(r,1),pp=h.attributes.position;await tzCede();for(let k=0;k<pp.count;k++){await tzCede();const f=1+Math.sin(pp.getX(k)*2100+pp.getZ(k)*1700+i)*.14;pp.setXYZ(k,pp.getX(k)*f,pp.getY(k)*f*.9,pp.getZ(k)*f)}await tzCede();h.computeVertexNormals();h.translate(u+Math.cos(a)*q*.8,Y0+.054+rn()*.022-q*.45,v+Math.sin(a)*q);add(h,rn()<.5?OLI:OLI2,false)}}
 // ===================== al mapa y juntar por material =====================
 await tzCede();const mx=new THREE.Matrix4().makeBasis(new THREE.Vector3(UX[0],0,UX[1]),new THREE.Vector3(0,1,0),new THREE.Vector3(VX[0],0,VX[1])).scale(new THREE.Vector3(S,1,S)).setPosition(O[0],0,O[1]),BV=[];let tr=0;
 await tzCede();for(const{mat,sol,L}of PARTS.values()){await tzCede();const g=mergeGeometries(L);g.applyMatrix4(mx);const o=new THREE.Mesh(g,mat);o.name=sol?'concatedral_solida':'concatedral';o.castShadow=!LT;o.receiveShadow=true;G.add(o);tr+=g.attributes.position.count/3;if(sol)BV.push(o)}
 await tzCede();{const L=SUE.map(q=>{q=q.toNonIndexed();q.deleteAttribute('uv');q.deleteAttribute('normal');q.applyMatrix4(mx);return q});
  const{x0,z0,p,nx,nz,Hh,id}=PL,V=[],U=[],e=9*K;await tzCede();for(let j=0;j<nz;j++){await tzCede();for(let i=0;i<nx;i++){await tzCede();const q=(a,b)=>{const x=x0+(i+a)*p,z=z0+(j+b)*p,[u,v]=loc(x,z);V.push(x,Hh[id(i+a,j+b)],z);U.push(v*S/e,u*S/e)};q(0,0);q(0,1);q(1,1);q(0,0);q(1,1);q(1,0)}}
  await tzCede();const g=new THREE.BufferGeometry();await tzCede();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));const gs=g.clone();await tzCede();g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));await tzCede();g.computeVertexNormals();
  const o=new THREE.Mesh(g,M(W,{map:tGRD,roughness:.85,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));await tzCede();o.name='plaza_igrexa';await tzCede();o.receiveShadow=true;await tzCede();G.add(o);await tzCede();tr+=V.length/9;
  const m2=mergeGeometries([gs,...L]),w=new THREE.Mesh(m2,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));await tzCede();w.name='suelo_concatedral';await tzCede();w.visible=false;await tzCede();G.add(w);await tzCede();CCV.suelo=w}
 // choques: solo la iglesia y el macetón
 await tzCede();if(typeof CPS!=='undefined'){const R=(a,b,c,d)=>[W_(a,c),W_(b,c),W_(b,d),W_(a,d)],[mu,mv]=CCV.maceta;await tzCede();CPS.pon('iglesia',R(0,.645,-.152,.152));await tzCede();CPS.pon('maceta',R(mu-.0135,mu+.0135,mv-.019,mv+.019))}
 // celdas: el solar es edificio (así nadie aparece dentro) y las del atrio no
 await tzCede();{let n=0;const q=.5/MAPA.res;await tzCede();for(let u=-.05;u<.645;u+=q){await tzCede();for(let v=-.146;v<.146;v+=q){await tzCede();const[x,z]=W_(u,v),i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),o=(j*MAPA.w+i)*4,[a]=loc(MAPA.ox+i/MAPA.res,MAPA.oy+j/MAPA.res),t=Math.round(MI[o]/40);if(a>.01&&t!==3){MI[o]=120;n++}else if(a<-.012&&t===3){MI[o]=40;n++}}}await tzCede();try{EDR.clear()}catch(e){}await tzCede();CCV.celdas=n}
 await tzCede();root.add(G);await tzCede();G.updateMatrixWorld(true);await tzCede();for(const o of BV){await tzCede();try{colaBVH(o)}catch(e){}}await tzCede();try{colaBVH(CCV.suelo,true)}catch(e){}await tzCede();CCV.G=G;await tzCede();CCV.tri=Math.round(tr);await tzCede();CCV.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Concatedral/.test(d[0])))DESTINOS.push(["⛪ Concatedral de Santa María",86.05,15.86])}catch(e){}},0);
// ---------- fin de concatedral.js
