// ---------- La costa de Canido a Nigrán: carretera PO-325, barandillas, roca y carteles (canido.js) ----------
// Las casas, piscinas, pistas y sendas de canido_nucleo.json las levanta baionanucleo.js (con panxon.js), que llama aquí a cnpCrea con D.costa
// (herramientas/canido_hornear.py: OpenStreetMap, IGN y Street View como referencia; geometría y texturas propias):
//  · la carretera de la costa (PO-325, Avenida de Ricardo Mella y Estrada Pola Vía) con firme nuevo sin pliegues, arcenes, línea de borde y eje
//    doble en las curvas y a trazos en las rectas; la senda de tierra del lado del mar en Vigo;
//  · en Nigrán, la barandilla y la bionda azules sobre la ría; en Vigo, bionda gris en los terraplenes; farolas finas (granates en Vigo, grises
//    en Nigrán), carteles de lugar y de playa, y las islas de las glorietas (Prado y Saiáns) con arbustos;
//  · la costa de granito de Cabo Estai al Portiño y Prado: lámina de roca a estratos por la que se puede andar, lajas y ~4.200 bolos.
// En la zona «samil» (Canido) quita las casas viejas que quedaban debajo de las nuevas. Con ?nucleo=0 o ?canido=0 no sale. Estado en window.__CNP.
const CNP={off:/[?&]canido=0/.test(location.search),ya:new WeakSet()};window.__CNP=CNP;
function cnpCrea(G,D){if(CNP.off)return;const t0=performance.now(),LT=!!window.LITE,C=D.costa,M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
 let rs=911;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;const PO=k=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k}),M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
 const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const mota=(g,W,H,n,a,s)=>{for(let i=0;i<n;i++){const v=rn()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rn()*a})`;g.fillRect(rn()*W,rn()*H,s,s)}};
 // cubos por material y celda de 8 u, para que no se dibuje lo que no se ve
 const CU=new Map(),SUE=new Set();const cubo=(m,x,z)=>{let K=CU.get(m);if(!K)CU.set(m,K=new Map());const k=Math.floor(x/8)+','+Math.floor(z/8);let q=K.get(k);if(!q)K.set(k,q={p:[],n:[],u:[],c:[]});return q};
 const tri=(m,a,b,c,ua,ub,uc,n,col)=>{const q=cubo(m,a[0],a[2]);q.p.push(...a,...b,...c);q.u.push(...ua,...ub,...uc);
  if(!n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;n=n.map(v=>v/l)}for(let i=0;i<3;i++)q.n.push(...n);if(col)q.c.push(...col[0],...col[1],...col[2])};
 // cuadrilátero que mira hacia arriba, sea cual sea el orden
 const piso=(m,a,b,c,d,ua=[0,0],ub=[1,0],uc=[1,1],ud=[0,1])=>{const cr=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(cr>0){tri(m,a,b,c,ua,ub,uc,[0,1,0]);tri(m,a,c,d,ua,uc,ud,[0,1,0])}else{tri(m,a,c,b,ua,uc,ub,[0,1,0]);tri(m,a,d,c,ua,ud,uc,[0,1,0])}};
 const pared=(m,a,b,c,d)=>{tri(m,a,b,c,[0,0],[1,0],[1,1]);tri(m,a,c,d,[0,0],[1,1],[0,1])};
 // ---- carretera ----
 const tAsf=tex(256,256,(g,W,H)=>{g.fillStyle='#6d6d6c';g.fillRect(0,0,W,H);mota(g,W,H,16000,.17,1.4);for(let k=0;k<4;k++){g.strokeStyle='rgba(40,40,42,.13)';g.lineWidth=.8;g.beginPath();let x=rn()*W,y=rn()*H;g.moveTo(x,y);for(let i=0;i<7;i++)g.lineTo(x+=(rn()-.5)*7,y+=6+rn()*9);g.stroke()}
  for(const x of[W*.24,W*.4,W*.6,W*.76]){const d=g.createLinearGradient(x-14,0,x+14,0);d.addColorStop(0,'rgba(40,40,42,0)');d.addColorStop(.5,'rgba(40,40,42,.16)');d.addColorStop(1,'rgba(40,40,42,0)');g.fillStyle=d;g.fillRect(x-14,0,28,H)}});
 const mAsf=M(0xc0c2cb,{map:tAsf,roughness:.95,...PO(3)}),mLin=M(0xe9e8e2,{roughness:.8,...PO(6)}),mCan=M(0x57585a,{side:THREE.DoubleSide}),mTie=M(0xffffff,{map:tex(128,128,(g,W,H)=>{g.fillStyle='#b58d69';g.fillRect(0,0,W,H);mota(g,W,H,3800,.16,1.6)}),roughness:1,...PO(2)});SUE.add(mAsf);SUE.add(mTie);
 // donde la ladera queda por encima del borde, el borde sube con ella (si no, la tierra tapaba la línea blanca)
 {const TI=[],RC=new THREE.Raycaster(),AB=new THREE.Vector3(0,-1,0);RC.far=6;RC.firstHitOnly=true;for(const z of ZROOTS)if(z.root&&z.root.parent&&/^(baiona|samil)$/.test(z.root.name)){z.root.updateMatrixWorld(true);z.root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&/^tierra/.test(o.name||''))TI.push(o)})}
  const tie=(x,z)=>{RC.set(V.set(x,4,z),AB);const h=RC.intersectObjects(TI,false)[0];return h?h.point.y:-9};
  for(const R of C.via){const n=R.length/6;for(const[k,sg]of[[3,-1],[5,1]]){const U=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1)*6,b=Math.min(n-1,i+1)*6,q=i*6,dx=R[b]-R[a],dz=R[b+1]-R[a+1],l=Math.hypot(dx,dz)||1;let u=0;
     for(const o of[.35,.65,.98]){const t=tie(R[q]-dz/l*R[q+2]*o*sg,R[q+1]+dx/l*R[q+2]*o*sg)+.004-(R[q+4]+(R[q+k]-R[q+4])*o);u=Math.max(u,t/o)}U.push(Math.min(.06,u))}
    const Mx=U.map((v,i)=>Math.max(...U.slice(Math.max(0,i-2),i+3)));for(let i=0;i<n;i++){const L=Mx.slice(Math.max(0,i-2),i+3);R[i*6+k]+=L.reduce((a,b)=>a+b,0)/L.length}}}}
 for(const R of C.via){const n=R.length/6,F=[];let s=0;for(let i=0;i<n;i++){const a=Math.max(0,i-1)*6,b=Math.min(n-1,i+1)*6,dx=R[b]-R[a],dz=R[b+1]-R[a+1],l=Math.hypot(dx,dz)||1,x=R[i*6],z=R[i*6+1];if(i)s+=Math.hypot(x-R[i*6-6],z-R[i*6-5]);
   F.push({x,z,nx:-dz/l,nz:dx/l,w:R[i*6+2],a:R[i*6+3],b:R[i*6+4],c:R[i*6+5],s,an:Math.atan2(dz,dx)})}
  // giro acumulado en 0,8 u: curva u recta
  F.forEach((f,i)=>{const A=F[Math.max(0,i-8)].an,B=F[Math.min(n-1,i+8)].an;let d=Math.abs(A-B);if(d>Math.PI)d=6.2832-d;f.cur=d>.16});
  const p=(f,o,e=0)=>[f.x+f.nx*f.w*o,(o<0?f.b+(f.a-f.b)*-o:f.b+(f.c-f.b)*o)+e,f.z+f.nz*f.w*o];
  const raya=(f,g,o,e,t0=0,t1=1)=>{const L=(u,q)=>{const A=p(f,o+u/f.w,.0011),B=p(g,o+u/g.w,.0011);return A.map((v,k)=>v+(B[k]-v)*q)};piso(mLin,L(-e,t0),L(e,t0),L(e,t1),L(-e,t1))};
  // los cabos se alargan un poco por debajo de lo que sigue, para que no quede una cuña de tierra entre tramos
  for(const[i,j]of[[0,1],[n-1,n-2]]){const f=F[i],h=F[j],l=Math.hypot(f.x-h.x,f.z-h.z)||1,e=.07/l,q=o=>{const a=p(f,o,-.0016),b=p(h,o,-.0016);return a.map((v,k)=>k===1?v:v+(v-b[k])*Math.min(e,3))};piso(mAsf,p(f,-1,-.0016),p(f,1,-.0016),q(1),q(-1),[0,0],[1,0],[1,.23],[0,.23])}
  for(let i=1;i<n;i++){const f=F[i-1],g=F[i],v0=f.s/.3,v1=g.s/.3;piso(mAsf,p(f,-1),p(f,0),p(g,0),p(g,-1),[0,v0],[.5,v0],[.5,v1],[0,v1]);piso(mAsf,p(f,0),p(f,1),p(g,1),p(g,0),[.5,v0],[1,v0],[1,v1],[.5,v1]);
   for(const o of[-1,1]){const A=p(f,o),B=p(g,o);pared(mCan,[A[0],A[1]-.035,A[2]],[B[0],B[1]-.035,B[2]],B,A)}
   raya(f,g,-.74,.0011);raya(f,g,.74,.0011);if(f.cur){raya(f,g,-.0024/f.w,.0009);raya(f,g,.0024/f.w,.0009)}else if(i%4<2)raya(f,g,0,.0011,0,1)}}
 for(const T of C.senda){let s=0;for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i],d=Math.hypot(a[0]-b[0],a[1]-b[1]),e=.0042;if(d<.13)piso(mTie,[a[0],a[4]+e,a[1]],[a[2],a[5]+e,a[3]],[b[2],b[5]+e,b[3]],[b[0],b[4]+e,b[1]],[0,s/.06],[.5,s/.06],[.5,(s+d)/.06],[0,(s+d)/.06]);s+=d}}
 // ---- instancias por celdas ----
 const inst=(g,m,L,n,som=!LT)=>{const Z=new Map();for(const q of L){const k=Math.floor(q[0]/8)+','+Math.floor(q[2]/8);(Z.get(k)||Z.set(k,[]).get(k)).push(q)}
  for(const l of Z.values()){const im=new THREE.InstancedMesh(g,m,l.length);l.forEach(([x,y,z,ry=0,sx=1,sy=1,sz=1,rz=0],i)=>{E.set(0,ry,rz);Q.setFromEuler(E);im.setMatrixAt(i,M4.compose(V.set(x,y,z),Q,S.set(sx,sy,sz)))});im.name=n;im.userData.plano=1;im.castShadow=som;im.receiveShadow=true;im.computeBoundingSphere();G.add(im)}};
 const cj=new THREE.BoxGeometry(1,1,1);cj.translate(0,.5,0);
 // tramo recto de barra entre dos puntos
 const barra=(L,a,b,h,e)=>{const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],l=Math.hypot(dx,dz);L.push([(a[0]+b[0])/2,(a[1]+b[1])/2+h,(a[2]+b[2])/2,-Math.atan2(dz,dx),Math.hypot(l,dy)*1.02,e,e,Math.atan2(dy,l)])};
 const puntos=A=>{const P=[];for(let i=0;i<A.length;i+=3)P.push([A[i],A[i+2],A[i+1]]);return P};
 // ---- barandilla y bionda azules (Nigrán), bionda gris (Vigo) ----
 {const AZ=[],GR=[],mAz=M(0x3a63b8,{roughness:.45,metalness:.25}),mGr=M(0xaab0b4,{roughness:.4,metalness:.6});
  for(const A of C.azul){const P=puntos(A);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);if(l>.2||l<1e-4)continue;const nx=-dz/l,nz=dx/l;
     // la bionda va del lado de la calzada (este), la barandilla por fuera
     const s=nx>0?1:-1,B=q=>[q[0]+nx*s*.013,q[1],q[2]+nz*s*.013];barra(AZ,B(a),B(b),.0125,.0036);const c=B(a);if(i%2)AZ.push([c[0],c[1],c[2],0,.0022,.013,.0022]);
     barra(AZ,a,b,.0265,.0016);barra(AZ,a,b,.0045,.0012);AZ.push([a[0],a[1],a[2],0,.0018,.0275,.0018]);const k=Math.max(1,Math.round(l/(LT?.014:.007)));for(let j=1;j<k;j++)AZ.push([a[0]+dx*j/k,a[1]+(b[1]-a[1])*j/k+.0045,a[2]+dz*j/k,0,.0007,.0222,.0007])}}
  for(const A of C.bionda){const P=puntos(A);for(let i=1;i<P.length;i++){if(Math.hypot(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2])>.2)continue;barra(GR,P[i-1],P[i],.0105,.0042);if(i%2)GR.push([P[i][0],P[i][1],P[i][2],0,.002,.0135,.002])}}
  inst(cj,mAz,AZ,'barandilla_canido');inst(cj,mGr,GR,'bionda_canido')}
 // ---- farolas finas de báculo corto ----
 {const FU=[[],[]],LU=[];const gF=new THREE.CylinderGeometry(.0011,.002,.155,7);gF.translate(0,.0775,0);for(const[x,z,y,a,t]of C.far){FU[t].push([x,y,z,-a]);LU.push([x+Math.cos(a)*.006,y+.154,z+Math.sin(a)*.006,-a,.015,.0024,.0062])}
  inst(gF,M(0x6b2f34,{roughness:.6}),FU[0],'farolas_canido');inst(gF,M(0xaeb4b8,{roughness:.5,metalness:.4}),FU[1],'farolas_canido');inst(cj,M(0xdfe3e2,{emissive:0xffe2a8,emissiveIntensity:.25,roughness:.4}),LU,'farolas_canido')}
 // ---- carteles ----
 {const PA=[];for(const[x,z,y,a,t,s1,s2]of C.senal){const pl=t==='p',W_=pl?.074:.07,H_=s2?.027:.02,h=.05;const T=tex(512,Math.round(512*H_/W_*1.28),(g,W,H)=>{g.fillStyle=pl?'#6b3f22':'#f4f4f1';g.fillRect(0,0,W,H);g.strokeStyle=pl?'#f4f4f1':'#1c1c1c';g.lineWidth=9;g.strokeRect(9,9,W-18,H-18);g.fillStyle=pl?'#fff':'#141414';g.textAlign='center';g.textBaseline='middle';
    const pon=(s,cy,p)=>{let f=p;do{g.font=`bold ${f}px Arial, sans-serif`;f-=3}while(g.measureText(s).width>W*.86&&f>20);g.fillText(s,W/2,cy)};if(s2){pon(s1,H*.36,H*.42);pon(s2,H*.74,H*.24)}else pon(s1,H/2,H*.5)});
   const m=M(0xffffff,{map:T,roughness:.6}),g=new THREE.PlaneGeometry(W_,H_*1.28),o=new THREE.Mesh(g,m);o.position.set(x,y+h,z);o.rotation.y=Math.PI/2-a;o.name='cartel_canido';o.userData.plano=1;G.add(o);
   const d=new THREE.Mesh(g,mGrisC());d.position.set(x-Math.cos(a)*.0008,y+h,z-Math.sin(a)*.0008);d.rotation.y=-Math.PI/2-a;d.name='cartel_canido';d.userData.plano=1;G.add(d);
   for(const s of[-1,1])PA.push([x-Math.cos(a)*.0014-Math.sin(a)*s*W_*.36,y-.004,z-Math.sin(a)*.0014+Math.cos(a)*s*W_*.36,0,.0016,h+H_*.7,.0016])}
  inst(cj,M(0x9aa0a3,{metalness:.5,roughness:.5}),PA,'cartel_canido')}
 // ---- islas de las glorietas ----
 {const BO=M(0xc9c4b8),CE=M(0x5f8a3c,{roughness:1}),AR=[],SI=[];for(const[x,z,y,r]of C.rot){const a=new THREE.CylinderGeometry(r,r+.002,.012,30);a.translate(x,y+.002,z);const o=new THREE.Mesh(a,BO);const b=new THREE.CylinderGeometry(r*.72,r*.86,.012,26);b.translate(x,y+.0085,z);const q=new THREE.Mesh(b,CE);for(const k of[o,q]){k.name='glorieta_canido';k.userData.plano=1;k.receiveShadow=true;G.add(k)}
   for(let k=0;k<16;k++){const t=rn()*6.283,d=Math.sqrt(rn())*r*.62,e=.007+rn()*.007;AR.push([x+Math.cos(t)*d,y+.013,z+Math.sin(t)*d,rn()*6,e,e*1.1,e])}
   for(let k=0;k<4;k++){const t=k*1.571+.5;SI.push([x+Math.cos(t)*r*.88,y+.006,z+Math.sin(t)*r*.88,-t])}}
  inst(new THREE.IcosahedronGeometry(1,1),M(0x6d7f3a,{roughness:1}),AR,'arbustos_glorieta');inst(cj,M(0x9aa0a3,{metalness:.5}),SI.map(q=>[q[0],q[1],q[2],0,.0014,.04,.0014]),'cartel_canido');
  const T=tex(128,128,(g,W)=>{g.fillStyle='#1d56b0';g.fillRect(0,0,W,W);g.strokeStyle='#fff';g.lineWidth=11;for(let k=0;k<3;k++){const a=k*2.094;g.beginPath();g.arc(64,64,32,a,a+1.45);g.stroke();const b=a-.12,X=64+32*Math.cos(b),Y=64+32*Math.sin(b);g.fillStyle='#fff';g.beginPath();g.moveTo(X+15*Math.sin(b),Y-15*Math.cos(b));g.lineTo(X+15*Math.cos(b),Y+15*Math.sin(b));g.lineTo(X-15*Math.cos(b),Y-15*Math.sin(b));g.fill()}});
  const c=new THREE.CircleGeometry(.0085,20);c.rotateY(Math.PI/2);inst(c,M(0xffffff,{map:T,side:THREE.DoubleSide,roughness:.5}),SI.map(q=>[q[0]+Math.cos(-q[3])*.0012,q[1]+.04,q[2]+Math.sin(-q[3])*.0012,q[3],1,1.5,1]),'cartel_canido')}
 // ---- roca ----
 const C3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},SECA=C3('#d2c6b3'),MOJ=C3('#94897a'),ALG=C3('#4a4b34'),mz=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],cl=v=>Math.max(0,Math.min(1,v));
 const cR=y=>y>-.002?mz(MOJ,SECA,cl((y+.002)/.03)):mz(ALG,MOJ,cl((y+.034)/.032));
 const tR=tex(256,256,(g,W,H)=>{g.fillStyle='#d2c9b9';g.fillRect(0,0,W,H);mota(g,W,H,9000,.2,2);for(let k=0;k<44;k++){g.strokeStyle=`rgba(${k%3?'60,52,44':'255,250,238'},${.08+rn()*.2})`;g.lineWidth=.6+rn()*2.2;g.beginPath();let x=rn()*W,y=0;g.moveTo(x,y);while(y<H){x+=(rn()-.5)*22;y+=12+rn()*16;g.lineTo(x,y)}g.stroke()}for(let k=0;k<70;k++){g.fillStyle=k%4?'rgba(205,160,62,.18)':'rgba(238,238,230,.32)';g.beginPath();g.arc(rn()*W,rn()*H,1+rn()*5,0,7);g.fill()}});
 const mR=M(0xffffff,{map:tR,vertexColors:true,roughness:.94,flatShading:true});SUE.add(mR);
 {const A=C.roc.v,I=C.roc.i;for(let k=0;k<I.length;k+=3){const P=[0,1,2].map(j=>{const i=I[k+j]*3;return[A[i],A[i+2],A[i+1]]});if(P[0][1]<-.075&&P[1][1]<-.075&&P[2][1]<-.075)continue;tri(mR,P[0],P[1],P[2],[P[0][0]*4,P[0][2]*2.6],[P[1][0]*4,P[1][2]*2.6],[P[2][0]*4,P[2][2]*2.6],null,P.map(p=>cR(p[1])))}
  const col=new THREE.Color();for(let t=0;t<3;t++){const g=new THREE.IcosahedronGeometry(1,LT?0:1),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.2*Math.sin(x*3.1+t*2+z*2.3)+.13*Math.sin(y*5.3+x*4.1+t);p.setXYZ(i,x*n*1.15,y*n,z*n);c.push(...mz(MOJ,SECA,cl(.45+y*.6)))}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();
   inst(g,mR,C.bol.filter((b,i)=>i%3===t&&(!LT||i%2===0)).map(b=>[b[0],b[2]+b[3]*b[4]*.25,b[1],b[5],b[3],b[3]*b[4],b[3]]),'rocas_canido')}}
 let n=0;for(const[m,K]of CU)for(const q of K.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));if(q.c.length)g.setAttribute('color',new THREE.Float32BufferAttribute(q.c,3));
  g.computeBoundingBox();g.computeBoundingSphere();const o=new THREE.Mesh(g,m);o.name=m===mR?'roca_canido':'calles_nucleo_canido';o.userData.plano=1;o.receiveShadow=true;o.castShadow=!LT&&m===mR;G.add(o);n+=q.p.length/9;if(SUE.has(m)){try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}if(typeof GROUND!=='undefined')GROUND.push(o)}}
 {const z=ZROOTS.find(q=>q.root&&q.root.name==='baiona'&&q.root.parent);if(z)try{cnpCorta(z.root,G,C.via)}catch(e){CNP.err=String(e);console.warn('canido corta',e)}}
 CNP.n={tri:n,far:C.far.length,bol:C.bol.length};CNP.ms=Math.round(performance.now()-t0)}
// La calzada, las rayas y las aceras viejas que quedan debajo del firme nuevo (y a ratos asomaban por encima): se recortan por el borde, y en los
// ~9 m de al lado la calzada va hasta su altura para que las calles que llegan empalmen sin escalón (las aceras solo bajan, nunca suben). Se llama una vez por zona cargada.
function cnpCorta(root,G,via){const t0=performance.now(),CE=.3,MG=.12,H=new Map(),S=[];
 for(const R of via){const n=R.length,ca=(i,j)=>{const x=R[i]-R[j],z=R[i+1]-R[j+1],l=Math.hypot(x,z)||1;return[R[i],R[i+1],x/l,z/l]},CB=[ca(0,12),ca(n-6,n-18)];for(let i=6;i+5<R.length;i+=6){const a=R.slice(i-6,i),b=R.slice(i,i+6),k=Math.floor((a[0]+b[0])/2/CE)+','+Math.floor((a[1]+b[1])/2/CE);S.push([a,b,CB.filter(c=>Math.hypot(c[0]-b[0],c[1]-b[1])<.35)]);(H.get(k)||H.set(k,[]).get(k)).push(S.length-1)}}
 // [distancia al borde (negativa dentro), altura del borde o del firme]
 const q=(x,z)=>{let m=1e9,y=0;const u=Math.floor(x/CE),v=Math.floor(z/CE);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const L=H.get((u+i)+','+(v+j));if(L)for(const n of L){const[a,b,cb]=S[n],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1e-9,t0=((x-a[0])*dx+(z-a[1])*dz)/l,t=Math.max(0,Math.min(1,t0)),lar=cb.reduce((v,c)=>Math.max(v,(x-c[0])*c[2]+(z-c[1])*c[3]),0),ex=x-a[0]-dx*t,ez=z-a[1]-dz*t,d=Math.hypot(ex,ez),w=a[2]+(b[2]-a[2])*t,e0=lar?Math.max(lar,d-w):d-w;
   if(e0<m){m=e0;const o=Math.min(1,d/w),s=(-dz*ex+dx*ez)<0?3:5,c=a[4]+(b[4]-a[4])*t,e=a[s]+(b[s]-a[s])*t;y=c+(e-c)*o}}}return[m,y]};
 const A=new THREE.Vector3(),hechas=[];let nq=0,nn=0;root.updateMatrixWorld(true);
 // una calle lateral no puede bajar más que la tierra que tiene debajo
 const TI=[],RC=new THREE.Raycaster(),AB=new THREE.Vector3(0,-1,0),B_=new THREE.Vector3();RC.far=4;RC.firstHitOnly=true;root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&/^tierra/.test(o.name||''))TI.push(o)});
 const tie=(x,y,z)=>{RC.set(B_.set(x,y+1,z),AB);const h=RC.intersectObjects(TI,false)[0];return h?h.point.y:-9};
 const L=[];root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry&&/^(calzada|aceras|labio|lineas)/.test(o.name||''))L.push(o)});
 for(const o of L){let p=o.parent,no=false;while(p&&p!==root){if(p.userData.nucleo||p===G)no=true;p=p.parent}if(no)continue;
  const g=o.geometry,ix=g.index,P=g.attributes.position;if(!P)continue;const mw=o.matrixWorld,nm=new THREE.Matrix3().getNormalMatrix(mw),KS=Object.keys(g.attributes).filter(k=>k!=='position'),T=ix?ix.count:P.count,I=j=>ix?ix.getX(j):j,AC=/^(aceras|labio)/.test(o.name),al=AC?-.003:/^lineas/.test(o.name)?.0012:0,OUT={position:[]};for(const k of KS)OUT[k]=[];
  const lee=j=>{const r={position:A.fromBufferAttribute(P,j).applyMatrix4(mw).toArray()};for(const k of KS){const a=g.attributes[k],v=[];for(let c=0;c<a.itemSize;c++)v.push(a.getComponent(j,c));r[k]=k==='normal'?A.fromArray(v).applyMatrix3(nm).normalize().toArray():v}r.q=q(r.position[0],r.position[2]);return r};
  const med=(a,b)=>{const r={};for(const k of['position',...KS])r[k]=a[k].map((v,c)=>(v+b[k][c])/2);r.q=q(r.position[0],r.position[2]);return r};
  const D=(a,b)=>Math.hypot(a.position[0]-b.position[0],a.position[2]-b.position[2]);
  const saca=v=>{const[d,y]=v.q,p=v.position,t=Math.max(0,Math.min(1,d/MG)),s=t*t*(3-2*t),h0=(y+al-.0012)*(1-s)+p[1]*s,h=!AC&&h0<p[1]-.001&&d>-.004?Math.min(p[1],Math.max(h0,tie(p[0],p[1],p[2])+.002+al)):h0;OUT.position.push(p[0],AC?Math.min(p[1],h):h,p[2]);for(const k of KS)OUT[k].push(...v[k])};
  const parte=(a,b,c,n)=>{const m=Math.min(a.q[0],b.q[0],c.q[0]),M=Math.max(a.q[0],b.q[0],c.q[0]),ab=D(a,b),bc=D(b,c),ca=D(c,a),l=Math.max(ab,bc,ca);if(M<-.008)return;
   if(n<9&&l>(m<.012?.032:.075)&&m<MG){if(l===ab){const h=med(a,b);parte(a,h,c,n+1);parte(h,b,c,n+1)}else if(l===bc){const h=med(b,c);parte(a,b,h,n+1);parte(a,h,c,n+1)}else{const h=med(c,a);parte(a,b,h,n+1);parte(h,b,c,n+1)}return}
   if((a.q[0]+b.q[0]+c.q[0])/3<-.006)return;saca(a);saca(b);saca(c);nn++};
  let ch=0;if(!g.boundingBox)g.computeBoundingBox();
  for(let i=0;i+2<T;i+=3){const j=[I(i),I(i+1),I(i+2)];if(j[0]===j[1]||j[1]===j[2])continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const n of j){A.fromBufferAttribute(P,n).applyMatrix4(mw);x0=Math.min(x0,A.x);x1=Math.max(x1,A.x);z0=Math.min(z0,A.z);z1=Math.max(z1,A.z)}
   let hay=false;for(let u=Math.floor(x0/CE)-1;u<=Math.floor(x1/CE)+1&&!hay;u++)for(let v=Math.floor(z0/CE)-1;v<=Math.floor(z1/CE)+1;v++)if(H.has(u+','+v)){hay=true;break}if(!hay)continue;
   const V=j.map(lee),r=Math.max(D(V[0],V[1]),D(V[1],V[2]),D(V[2],V[0]));if(Math.min(...V.map(v=>v.q[0]))>MG+r)continue;parte(V[0],V[1],V[2],0);
   if(ix){ix.setX(i+1,j[0]);ix.setX(i+2,j[0])}else for(const n of[1,2])P.setXYZ(j[n],P.getX(j[0]),P.getY(j[0]),P.getZ(j[0]));ch++}
  if(!ch)continue;nq+=ch;if(ix)ix.needsUpdate=true;else P.needsUpdate=true;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}
  if(!OUT.position.length)continue;const N=new THREE.BufferGeometry();for(const k of['position',...KS])N.setAttribute(k,new THREE.Float32BufferAttribute(OUT[k],k==='position'?3:g.attributes[k].itemSize));N.computeBoundingBox();N.computeBoundingSphere();
  const m=new THREE.Mesh(N,o.material);m.name=o.name;m.userData.plano=1;m.userData.cnp=1;m.receiveShadow=true;m.renderOrder=o.renderOrder;hechas.push(m);if(!/^lineas/.test(o.name)){try{N.computeBoundsTree&&N.computeBoundsTree()}catch(e){}if(typeof GROUND!=='undefined')GROUND.push(m)}}
 for(const m of hechas)G.add(m);(CNP.corta||(CNP.corta={}))[root.name]=[nq,nn,hechas.length,Math.round(performance.now()-t0)]}
let CNP_GR=null;function mGrisC(){return CNP_GR||(CNP_GR=new THREE.MeshStandardMaterial({color:0x8f9597,roughness:.6,metalness:.4}))}
// Canido cae en parte en la zona «samil»: allí también hay que quitar las casas viejas de debajo de las nuevas (cada vez que se carga)
setInterval(()=>{try{const E=typeof BNU!=='undefined'&&BNU.z&&BNU.z['canido_nucleo.json'];if(!E||!E.quita||!E.G||!E.G.parent)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='samil'&&q.root.parent);if(!z||CNP.ya.has(z.root))return;let hay=false;z.root.traverse(o=>{if(/^edificios/.test(o.name))hay=true});if(!hay)return;CNP.ya.add(z.root);CNP.sam=E.quita(z.root);cnpCorta(z.root,E.G,E.datos.costa.via)}catch(e){CNP.err=String(e);console.warn('canido samil',e)}},1700);
// ---------- fin de canido.js
