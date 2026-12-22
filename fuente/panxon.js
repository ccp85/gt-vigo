// ---------- Panxón y Playa América: paseo, dunas, piscinas y pistas (panxon.js) ----------
// Lo que va entre las casas nuevas de panxon_nucleo.json (las levanta baionanucleo.js y llama aquí a pnxCrea). Datos de la ortofoto
// del PNOA (IGN) y de OpenStreetMap, con herramientas/panxon_hornear.py; toda la geometría es propia.
// · Panxón: paseo enlosado del dique al pavillón, con bancos (muro, farolas, pasarelas y la doble fila de palmeras, en nigran_detalle.json);
// · Playa América: cordón de dunas con barrón, senda de madera con postes y cuerda; · piscinas de los chalés donde están de verdad;
// · club de tenis de pistas azules, pistas de los colegios, campo de Lourido y parques infantiles.
// Con ?nucleo=0 no sale nada de esto. Estado en window.__PNX.
const PNX={};window.__PNX=PNX;
function pnxCrea(G,D){const LT=!!window.LITE,t0=performance.now();
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o)),PO=k=>({polygonOffset:true,polygonOffsetFactor:-k,polygonOffsetUnits:-k});
 const MA=new Map(),mete=(m,g)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();if(!MA.has(m))MA.set(m,[]);MA.get(m).push(g)};
 // caja de a×h×b centrada en (x,z) con la base en y, girada an
 const caja=(m,x,z,y,an,a,b,h,u=0,v=0)=>{const g=new THREE.BoxGeometry(a,h,b);g.translate(u,h/2,v);g.rotateY(-an);g.translate(x,y,z);mete(m,g)};
 const PIEDRA=M(0xc9c1b1),PIEDRA2=M(0xb3aa99),MAD=M(0x9a7a55),MAD2=M(0x7a6044),HIE=M(0x2c3033,{roughness:.5,metalness:.5}),AGUA=M(0x3fb4cf,{roughness:.08,metalness:.1}),BLA=M(0xf4f3ee,{roughness:.7}),
  AZU=M(0x3f78b0),AZU2=M(0x2f6090),VERP=M(0x4f8a4a,{roughness:1}),GRIS=M(0x8e8f8d),TEJO=M(0xa5583f),CAU=M(0x6aa6c9),ROJ=M(0xd0402f,{roughness:.6}),AMA=M(0xedbe2e,{roughness:.6});
 // ---- paseo de Panxón: losas claras a dos tonos
 {const P=[[],[]];const L=D.losa||[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(Math.hypot(a[0]-b[0],a[1]-b[1])>.12)continue;const q=P[(i>>1)%2],e=.0032;
   const A=[a[0],a[4]+e,a[1]],B=[a[2],a[5]+e,a[3]],C=[b[2],b[5]+e,b[3]],E=[b[0],b[4]+e,b[1]];for(const[p,r,s]of[[A,B,C],[A,C,E]]){const cy=(r[2]-p[2])*(s[0]-p[0])-(r[0]-p[0])*(s[2]-p[2]);q.push(...p,...(cy>=0?[...r,...s]:[...s,...r]))}}
  P.forEach((p,k)=>{if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();mete(k?PIEDRA:PIEDRA2,g)})}
 for(const[x,z,y,a]of D.bancos||[]){caja(PIEDRA2,x,z,y,a,.003,.006,.005,-.008);caja(PIEDRA2,x,z,y,a,.003,.006,.005,.008);caja(MAD,x,z,y+.005,a,.022,.0065,.0014);caja(MAD,x,z,y+.0085,a,.022,.0012,.005,0,.003)}
 // ---- sendas: tablas de madera en la duna o jabre
 {const JAB=M(0xc9b48c,PO(2)),postes=[];for(const[mad,S]of D.senda||[]){const n=S.length/3,p=[];const R=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=S[b*3]-S[a*3],dz=S[b*3+1]-S[a*3+1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,w=.011,x=S[i*3],z=S[i*3+1],y=S[i*3+2]+.0036;R.push([[x+nx*w,y,z+nz*w],[x-nx*w,y,z-nz*w]]);
     if(mad&&i%2===0)for(const s of[-1,1])postes.push([x+nx*(w+.003)*s,y-.004,z+nz*(w+.003)*s]);
     if(mad&&i+1<n){const X=S[i*3+3],Z=S[i*3+4],Y=S[i*3+5]+.0036,k=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/.007)),an=Math.atan2(Z-z,X-x);for(let q=0;q<k;q++){const f=(q+.5)/k;caja(q%3?MAD:MAD2,x+(X-x)*f,z+(Z-z)*f,y+(Y-y)*f-.001,an,.0052,.022,.0016)}}}
    if(!mad){for(let i=1;i<n;i++){const[A,B]=R[i-1],[E,C]=R[i];p.push(...A,...C,...B,...A,...E,...C)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);JAB.side=THREE.DoubleSide;mete(JAB,g)}}
  if(postes.length){const g=new THREE.CylinderGeometry(.0009,.001,.013,5);g.translate(0,.0065,0);const im=new THREE.InstancedMesh(g,MAD2,postes.length),m=new THREE.Matrix4();postes.forEach((q,i)=>{m.makeTranslation(q[0],q[1],q[2]);im.setMatrixAt(i,m)});im.name='postes_duna';im.userData.plano=1;im.computeBoundingSphere();G.add(im)}}
 // ---- barrón de las dunas: matas de hojas finas, por celdas
 if(D.barron&&D.barron.length){const p=[],c=[];let s=3;const rn=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<11;k++){const a=k/11*6.283+rn()*.5,r=.0015+rn()*.004,h=.009+rn()*.008,o=.003+rn()*.006,w=.0006,x=Math.cos(a)*r,z=Math.sin(a)*r,tx=-Math.sin(a)*w,tz=Math.cos(a)*w;
   p.push(x-tx,0,z-tz,x+tx,0,z+tz,x+Math.cos(a)*o,h,z+Math.sin(a)*o);c.push(.34,.36,.2,.34,.36,.2,.72,.72,.46)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(p.length).map((v,i)=>i%3===1?1:0),3));
  const mt=M(0xffffff,{vertexColors:true,side:THREE.DoubleSide,roughness:1}),Z=new Map(),L=LT?D.barron.filter((b,i)=>i%2):D.barron;for(const b of L){const k=Math.floor(b[0]/3)+','+Math.floor(b[1]/3);if(!Z.has(k))Z.set(k,[]);Z.get(k).push(b)}
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
  for(const l of Z.values()){const im=new THREE.InstancedMesh(g,mt,l.length);let sx=0,sz=0;l.forEach(([x,z,y,e],i)=>{E.set(0,x*37+z*11,0);q.setFromEuler(E);im.setMatrixAt(i,m.compose(V.set(x,y,z),q,S.set(e,e,e)));sx+=x;sz+=z});im.name='barron_panxon';im.receiveShadow=true;im.userData.plano=1;im.computeBoundingSphere();G.add(im);if(typeof TROZOS!=='undefined')TROZOS.push({m:im,x:sx/l.length,y:sz/l.length})}}
 // ---- piscinas: borde claro y agua
 for(const[x,z,y,a,w,l]of D.pisc||[]){caja(BLA,x,z,y-.012,a,w+.016,l+.016,.0155);caja(AGUA,x,z,y-.002,a,w,l,.0062)}
 // ---- pistas: suelo, líneas, malla alrededor, redes o porterías
 const suelos=[];
 for(const[x,z,y,a0,w0,l0,sp,nt]of D.pistas||[]){let a=a0,w=w0,l=l0;if(l>w){a+=Math.PI/2;[w,l]=[l,w]}   // w: lado largo
  const yy=y+.003,sc=sp==='soccer'&&w>.6,ten=sp==='tennis'||sp==='padel',f=ten?AZU:sc?VERP:sp==='multi'?TEJO:GRIS,hs=yy+.0006;
  {const g=new THREE.BoxGeometry(w,.05,l);g.rotateY(-a);g.translate(x,yy-.025,z);suelos.push([g,f])}
  const li=(u,v,p,q)=>caja(BLA,x,z,yy,a,p,q,.0007,u,v),marco=(u,v,p,q,e=.0011)=>{li(u,v-q/2,p,e);li(u,v+q/2,p,e);li(u-p/2,v,e,q);li(u+p/2,v,e,q)};
  if(ten){const n=nt||1,pw=w/n;for(let k=0;k<n;k++){const u=-w/2+pw*(k+.5),W_=Math.min(pw*.68,.12),H_=Math.min(l*.74,.27);caja(AZU2,x,z,yy,a,W_,H_,.0004,u,0);marco(u,0,W_,H_);li(u,0,.001,H_*.52);for(const s of[-1,1])li(u,s*H_*.26,W_*.76,.001);for(const s of[-1,1])li(u+s*W_*.38,0,.001,H_);caja(HIE,x,z,yy,a,W_+.012,.0008,.0105,u,0);caja(BLA,x,z,yy+.0095,a,W_+.012,.0012,.0012,u,0)}}
  else{marco(0,0,w*.9,l*.86);li(0,0,.0012,l*.86);const c=new THREE.RingGeometry(l*.12,l*.12+.0014,28);c.rotateX(-Math.PI/2);c.translate(x,hs+.0002,z);mete(BLA,c);
   for(const s of[-1,1]){marco(s*w*.39,0,w*.12,l*.42);const u=s*w*.45,pw=sc?.08:.035,ph=sc?.05:.045;for(const v of[-1,1])caja(BLA,x,z,yy,a,.0014,.0014,ph,u,v*pw/2);caja(BLA,x,z,yy+ph,a,.0014,pw,.0014,u,0)}}
  if(!sc||w<1.2){const h=ten?.07:.06;for(const s of[-1,1]){for(const[p,q,u,v]of[[w,.0006,0,s*l/2],[.0006,l,s*w/2,0]]){caja(HIE,x,z,yy+h,a,p,q,.001,u,v);caja(HIE,x,z,yy+h*.5,a,p,q,.0006,u,v)}
    const k=Math.max(2,Math.round(w/.045));for(let i=0;i<=k;i++)caja(HIE,x,z,yy,a,.0012,.0012,h,-w/2+w*i/k,s*l/2);const j=Math.max(2,Math.round(l/.045));for(let i=1;i<j;i++)caja(HIE,x,z,yy,a,.0012,.0012,h,s*w/2,-l/2+l*i/j)}}}
 // ---- parques infantiles: suelo de caucho, tobogán, columpio y balancín
 for(const[x,z,y,a,w,l]of D.parq||[]){const yy=y+.002,W=Math.min(w,.32),H=Math.min(l,.32);{const g=new THREE.BoxGeometry(W,.03,H);g.rotateY(-a);g.translate(x,yy-.015,z);suelos.push([g,CAU])}
  const u=-W*.22;for(const p of[-1,1])for(const q of[-1,1])caja(MAD,x,z,yy,a,.0022,.0022,.04,u+p*.012,q*.012);caja(AMA,x,z,yy+.02,a,.028,.028,.002,u,0);caja(ROJ,x,z,yy+.04,a,.032,.032,.004,u,0);
  {const g=new THREE.BoxGeometry(.05,.0016,.013);g.rotateZ(-.42);g.translate(u+.036,.0105,0);g.rotateY(-a);g.translate(x,yy,z);mete(ROJ,g)}
  const c=W*.24;for(const q of[-1,1]){caja(AZU2,x,z,yy,a,.002,.002,.034,c,q*.028);}caja(AZU2,x,z,yy+.034,a,.002,.058,.002,c,0);for(const q of[-.013,.013]){caja(HIE,x,z,yy+.008,a,.0005,.0005,.026,c,q-.003);caja(HIE,x,z,yy+.008,a,.0005,.0005,.026,c,q+.003);caja(AMA,x,z,yy+.007,a,.005,.008,.0012,c,q)}}
 for(const[g,m]of suelos)mete(m,g);
 let n=0;const PISO=new Set([PIEDRA,PIEDRA2,AZU,VERP,GRIS,TEJO,CAU]);
 for(const[m,L]of MA){const g=mergeGeometries(L);const o=new THREE.Mesh(g,m);o.name='panxon_'+(PISO.has(m)?'suelo':'piezas');o.userData.plano=1;o.receiveShadow=true;o.castShadow=!LT&&(m===HIE||m===MAD||m===ROJ||m===BLA);G.add(o);n+=g.attributes.position.count/3;
  if(PISO.has(m)&&typeof GROUND!=='undefined'){try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}GROUND.push(o)}}
 PNX.n={tri:n,barron:(D.barron||[]).length,pisc:(D.pisc||[]).length,pistas:(D.pistas||[]).length};PNX.ms=Math.round(performance.now()-t0)}
// ---------- fin de panxon.js
