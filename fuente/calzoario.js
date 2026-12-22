// ---------- puente y desembocadura del Lagares, y arena de A Calzoa (calzoario.js) ----------
// La carretera de Samil a Coruxo cruza el Lagares por A Calzoa. En el mapa, el puente era una losa que sobresalía de la
// calzada como un muro, el río faltaba (había césped y árboles) y la playa llevaba parches verdes hasta el agua. Con los
// contornos de la ortofoto PNOA (herramientas/calzoario_hornear.py → calzoario.json):
//  · se recorta el terreno viejo (triángulo a triángulo, por el contorno exacto) y se pone uno nuevo que baja al agua: el
//    cauce entero desde la xunqueira hasta la boca, con su banco de arena, y la playa de A Calzoa con la orilla real;
//  · tablero nuevo a la altura de la calzada de los dos lados, con aceras, barandilla, pilas y estribos de granito;
//  · escollera, lajas de granito, dunas con barrón y los apartamentos escalonados sobre sus huellas de verdad.
// Con ?calzoario=0 no se hace; estado en window.__CZR.
const CZR={off:/[?&]calzoario=0/.test(location.search)||!!window.__CZR_OFF,D:null,G:null,vis:new WeakSet(),n:0};window.__CZR=CZR;
const czEn=(P,x,z)=>{let c=false;for(let i=0,n=P.length/2,j=n-1;i<n;j=i++){const a=P[2*i],b=P[2*i+1],d=P[2*j],e=P[2*j+1];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
function czChk(){if(CZR.off||!MAPA||!MI)return;const px=driving?P.x:ctl.target.x,pz=driving?P.y:ctl.target.z,d=Math.hypot(Math.max(17.5-px,0,px-23.6),Math.max(73.5-pz,0,pz-78.4));
 if(CZR.G)CZR.G.visible=d<20;if(d>14)return;
 if(!CZR.carga)CZR.carga=fetch('calzoario.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(j=>{CZR.D=j}).catch(e=>{CZR.carga=null;console.warn('calzoario json',e)});
 if(!CZR.D)return;
 const R_=ZROOTS.map(q=>q.root).filter(r=>r&&r.parent&&r.name==='samil');if(!R_.length)return;
 if(!CZR.G)try{czCrea(CZR.D)}catch(e){CZR.err=String(e)+' '+String(e.stack).slice(0,600);CZR.off=true;console.warn('calzoario',e);return}
 CZR.t=(CZR.t||0)+1;if(CZR.t<12||CZR.t%4===0)for(const r of R_)czRecorta(r);
 for(const e of ORI.Z){if(e.czr)continue;e.czr=1;for(let j=0;j<e.mh;j++)for(let i=0;i<e.mw;i++){const x=e.x0+(i+.5)*e.mr,z=e.z0+(j+.5)*e.mr;if(x>17.7&&x<23.3&&z>73.4&&z<78.5&&czEn(CZR.D.zon,x,z))e.M[j*e.mw+i]=0}}}
setInterval(()=>{try{czChk()}catch(e){console.warn('calzoario',e)}},700);
// quita de cada malla lo que cae dentro de los triángulos convexos C y conserva los trozos de fuera (mismos atributos y material)
function czRecorta(root){const D=CZR.D;root.updateMatrixWorld(true);const L=[];
 const caja=(x0,z0,x1,z1)=>[x0,z0,x1,z0,x1,z1,x0,z1],PB=[caja(...D.pub)],LB=[caja(22.41,76.7,23.59,77.3)],conv=T=>T.map(t=>{let a=0;for(let i=0,n=t.length/2;i<n;i++){const j=(i+1)%n;a+=t[2*i]*t[2*j+1]-t[2*j]*t[2*i+1]}if(a<0){const o=[];for(let i=t.length/2-1;i>=0;i--)o.push(t[2*i],t[2*i+1]);t=o}let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<t.length;i+=2){x0=Math.min(x0,t[i]);x1=Math.max(x1,t[i]);z0=Math.min(z0,t[i+1]);z1=Math.max(z1,t[i+1])}return{t,x0,x1,z0,z1}});
 if(!CZR.Q)CZR.Q={s:conv(D.cor),c:conv(PB),l:conv(LB)};
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.trozo||o.userData.czr||CZR.vis.has(o))return;const n=o.name||'';
  const q=/^(tierra|verde|playa|playita|labio|zocalo|muro_costa|faldon|orilla_arena)/.test(n)?'s':/^(calzada|aceras)/.test(n)?'c':/^lineas/.test(n)?'l':/^puentes/.test(n)?'p':/^piezas/.test(n)&&o.material&&o.material.color&&/^(ede7db|8b7b62)$/.test(o.material.color.getHexString())?'z':0;if(!q)return;CZR.vis.add(o);L.push([o,q])});
 const v=new THREE.Vector3(),XYZ=['getX','getY','getZ','getW'];
 for(const[o,q]of L){const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)continue;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<17.8||bb.min.x>23.7||bb.max.z<73.4||bb.min.z>78.5)continue;
  const C=q==='p'||q==='z'?CZR.Q.l:CZR.Q[q],N=ix?ix.count:pos.count,I=j=>ix?ix.getX(j):j,nom=Object.keys(g.attributes),sal=new Map();let ch=0;
  const grupo=i=>{if(!Array.isArray(o.material)||!g.groups.length)return 0;for(const u of g.groups)if(i>=u.start&&i<u.start+u.count)return u.materialIndex;return 0};
  const M_=o.matrixWorld.elements;
  for(let i=0;i+2<N;i+=3){const id=[I(i),I(i+1),I(i+2)];if(id[0]===id[1]||id[1]===id[2])continue;const T=id.map(k=>{v.fromBufferAttribute(pos,k).applyMatrix4(o.matrixWorld);return[v.x,v.z]});
   const x0=Math.min(T[0][0],T[1][0],T[2][0]),x1=Math.max(T[0][0],T[1][0],T[2][0]),z0=Math.min(T[0][1],T[1][1],T[2][1]),z1=Math.max(T[0][1],T[1][1],T[2][1]);if(x1<17.8||x0>23.7||z1<73.4||z0>78.5)continue;
   if(q==='p'){const x=(x0+x1)/2,z=(z0+z1)/2;if(x>22.2&&x<23.1&&z>76.6&&z<77.4){quita(i,id);ch++}continue}
   if(q==='z'){const x=(x0+x1)/2,z=(z0+z1)/2;if(czEn(CZR.D.zon,x,z)||czEn(CZR.D.cmp,x,z)||(x>19.8&&x<20.8&&z>75.5&&z<76.4)||(x>18.7&&x<20&&z>75.8&&z<77.5)){quita(i,id);ch++}continue}
   // polígonos con pesos baricéntricos
   let PP=[T.map((p,k)=>[p[0],p[1],k===0?1:0,k===1?1:0,k===2?1:0])],toc=false;
   for(const c of C){if(x1<=c.x0||x0>=c.x1||z1<=c.z0||z0>=c.z1)continue;const nu=[];for(const P0 of PP){let dentro=P0;const fu=[];const t=c.t,m=t.length/2;
     for(let e=0;e<m&&dentro.length;e++){const ax=t[2*e],az=t[2*e+1],bx=t[2*((e+1)%m)],bz=t[2*((e+1)%m)+1],f=p=>(bx-ax)*(p[1]-az)-(bz-az)*(p[0]-ax),A=[],B=[];
      for(let k=0;k<dentro.length;k++){const p=dentro[k],r=dentro[(k+1)%dentro.length],fp=f(p),fr=f(r);if(fp>=0)A.push(p);if(fp<=0)B.push(p);if(fp*fr<0){const s=fp/(fp-fr),w=p.map((a,h)=>a+(r[h]-a)*s);A.push(w);B.push(w)}}
      if(B.length>2)fu.push(B);dentro=A.length>2?A:[]}
     if(dentro.length){toc=true;nu.push(...fu)}else nu.push(P0)}PP=nu}
   if(!toc)continue;ch++;const gi=grupo(i);let S=sal.get(gi);if(!S)sal.set(gi,S=nom.map(()=>[]));
   for(const p of PP)for(let k=1;k+1<p.length;k++)for(const w of[p[0],p[k],p[k+1]])nom.forEach((a,h)=>{const at=g.attributes[a];for(let c=0;c<at.itemSize;c++){const F=XYZ[c];S[h].push(w[2]*at[F](id[0])+w[3]*at[F](id[1])+w[4]*at[F](id[2]))}});
   quita(i,id)}
  function quita(i,id){if(ix){ix.setX(i+1,id[0]);ix.setX(i+2,id[0])}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i))}
  if(!ch)continue;if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;CZR.n+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}
  const real=o.userData.__trozosListos&&o.userData.materialReal?o.userData.materialReal:o.material;
  for(const[gi,S]of sal){if(!S[0].length)continue;const h=new THREE.BufferGeometry();nom.forEach((a,k)=>h.setAttribute(a,new THREE.Float32BufferAttribute(S[k],g.attributes[a].itemSize)));
   const m=new THREE.Mesh(h,Array.isArray(real)?real[gi]:real);m.name=o.name;m.userData.czr=1;m.userData.noLote=true;m.receiveShadow=o.receiveShadow;m.castShadow=o.castShadow;m.renderOrder=o.renderOrder;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.matrixAutoUpdate=o.matrixAutoUpdate;m.matrix.copy(o.matrix);o.parent.add(m);m.updateMatrixWorld(true);
   if(GROUND.includes(o)){try{h.computeBoundsTree&&h.computeBoundsTree()}catch(e){}GROUND.push(m)}}}
 if(L.length)try{EDR.clear()}catch(e){}}
function czCrea(D){const LT=!!window.LITE,G=new THREE.Group();G.name='calzoa_rio';let rs=91;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const tex=(w,h,f)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;f(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},M=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9},o));
 const mota=(g,W,H,n,a,s=1.5)=>{for(let i=0;i<n;i++){const v=rn()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rn()*a})`;g.fillRect(rn()*W,rn()*H,s,s)}};
 const tAsf=tex(256,256,(g,W,H)=>{g.fillStyle='#55575a';g.fillRect(0,0,W,H);mota(g,W,H,9000,.16)}),tAce=tex(128,128,(g,W,H)=>{g.fillStyle='#b5b0a6';g.fillRect(0,0,W,H);mota(g,W,H,1800,.12);g.fillStyle='rgba(70,66,60,.4)';for(let k=0;k<4;k++){g.fillRect(k*32,0,1.5,H);g.fillRect(0,k*32,W,1.5)}}),
  tSil=tex(128,128,(g,W,H)=>{g.fillStyle='#8c867a';g.fillRect(0,0,W,H);for(let r=0;r<4;r++)for(let k=-1;k<3;k++){const v=(rn()-.5)*26;g.fillStyle=`rgb(${166+v},${160+v},${147+v})`;g.fillRect(k*52+(r%2)*26+1,r*32+1,50,30)}mota(g,W,H,1300,.14)}),
  tLod=tex(128,128,(g,W,H)=>{g.fillStyle='#7d705a';g.fillRect(0,0,W,H);mota(g,W,H,2600,.18,2)}),tRoc=tex(128,128,(g,W,H)=>{g.fillStyle='#cfc6b6';g.fillRect(0,0,W,H);mota(g,W,H,4500,.24,2)}),
  // fachada de los apartamentos: ventanal con carpintería, separación entre viviendas y antepecho
  tApa=tex(256,128,(g,W,H)=>{g.fillStyle='#f3f1ec';g.fillRect(0,0,W,H);mota(g,W,H,500,.05,2);for(const x of[8,136]){g.fillStyle='#2a3a45';g.fillRect(x+6,22,100,90);g.fillStyle='rgba(190,215,230,.42)';g.fillRect(x+10,26,28,82);g.fillRect(x+74,26,28,82);g.fillStyle='#e9e7e0';for(const u of[38,70])g.fillRect(x+u,22,4,90)}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,0,W,6);g.fillStyle='#d8d4ca';g.fillRect(0,112,W,16)});
 tApa.wrapT=THREE.ClampToEdgeWrapping;
 const VC={vertexColors:true},PO=f=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f});
 const mAre=M({color:0xe9dcbf,roughness:1});try{arenaReal(mAre)}catch(e){}
 const mLod=M({map:tLod,roughness:1}),mAsf=M({map:tAsf,roughness:.94}),mAce=M({map:tAce}),mSil=M({map:tSil}),mHor=M({color:0xaaa69c}),mBla=M({color:0xe9e9e4,roughness:.7,...PO(-2)}),mBar=M({color:0xe8e8e4,roughness:.5,metalness:.3}),mAgu=M({color:0x2c4d57,roughness:.12,metalness:.25}),
  mApa=M({map:tApa,roughness:.7}),mTec=M({color:0x8d8a83}),mTer=M({color:0xb98b68}),mCes=M({color:0x6f8f45,roughness:1}),mAnt=M({color:0xf1efe9}),mPis=M({color:0x6fd3ef,roughness:.1,emissive:0x0e5a78,emissiveIntensity:.35}),mRoc=M({map:tRoc,vertexColors:true,roughness:.93});
 const B=new Map(),cub=m=>{let q=B.get(m);if(!q)B.set(m,q={p:[],u:[]});return q};
 const tri=(m,a,b,c,ua=[0,0],ub=[1,0],uc=[1,1])=>{const q=cub(m);q.p.push(...a,...b,...c);q.u.push(...ua,...ub,...uc)};
 const quad=(m,a,b,c,d,u=1,v=1)=>{tri(m,a,b,c,[0,0],[u,0],[u,v]);tri(m,a,c,d,[0,0],[u,v],[0,v])},dos=(m,a,b,c,d,u,v)=>{quad(m,a,b,c,d,u,v);quad(m,b,a,d,c,u,v)};
 const arriba=(m,a,b,c,d,ks=14)=>{const U=p=>[p[0]*ks,p[2]*ks],f=(p,q,r)=>{const s=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);s>0?tri(m,p,q,r,U(p),U(q),U(r)):tri(m,p,r,q,U(p),U(r),U(q))};f(a,b,c);if(d)f(a,c,d)};
 const caja=(m,x,y,z,w,h,l,an=0,k=1)=>{const c=Math.cos(an),s=Math.sin(an),p=(u,v)=>[x+u*c-v*s,z+u*s+v*c],Q=[p(-w/2,-l/2),p(w/2,-l/2),p(w/2,l/2),p(-w/2,l/2)],Y=y+h;for(let i=0;i<4;i++){const a=Q[(i+1)%4],b=Q[i];quad(m,[a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],k*(i%2?l:w),k*h)}arriba(m,...Q.map(q=>[q[0],Y,q[1]]),k)};
 const malla=(m,E,nom,suelo)=>{const V=E.v,I=E.i,p=new Float32Array(V.length),u=new Float32Array(V.length/3*2),J=[];for(let i=0;i<V.length;i+=3){p[i]=V[i];p[i+1]=V[i+2];p[i+2]=V[i+1];u[i/3*2]=V[i]*8;u[i/3*2+1]=V[i+1]*8}
  for(let k=0;k<I.length;k+=3){const[a,b,c]=[I[k]*3,I[k+1]*3,I[k+2]*3],s=(V[b+1]-V[a+1])*(V[c]-V[a])-(V[b]-V[a])*(V[c+1]-V[a+1]);s>0?J.push(a/3,b/3,c/3):J.push(a/3,c/3,b/3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setIndex(J);g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.name=nom;o.receiveShadow=true;o.userData.czr=1;o.userData.noLote=true;G.add(o);if(suelo)SUE.push(o);return o};
 const SUE=[];malla(mAre,D.are,'arena_calzoa',1);malla(mLod,D.lod,'cauce_lagares',1);malla(mAre,D.dun,'duna_calzoa');malla(mCes,D.ces,'cesped_calzoa');
 // el agua del río, con el mismo sombreado que el mar (el del juego no se dibuja junto a las calles ni debajo de ellas)
 {let m;try{m=new THREE.MeshStandardMaterial({color:0x2a3f9a});aguaSamil(m);const pv=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{pv(sh,r);sh.fragmentShader=sh.fragmentShader.replace('float cs=costa();','float cs=min(costa(),.86);')};m.customProgramCacheKey=()=>'aguario'+(LT?'L':'');
   const g=typeof gpuAgua==='function'?gpuAgua(false):null;if(g)m=g;WATERS.push(m)}catch(e){console.warn('calzoario agua',e);m=mAgu}malla(m,D.agu,'agua_lagares')}
 for(const[x,z,X,Z,a,b,c,d]of D.mur)dos(mSil,[x,a,z],[X,b,Z],[X,d,Z],[x,c,z],.32,(c-a)*12);
 // ---- puente
 {const T=D.tab,at=(i,j)=>[T[i][0],T[i][2+2*j],T[i][1+2*j]],pos=[],uv=[];const te=(a,b,c)=>{for(const p of[a,b,c]){pos.push(...p);uv.push(p[0]*9,p[2]*9)}};
  for(let i=0;i+1<T.length;i++)for(let j=0;j<6;j++){const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),d=at(i+1,j);te(a,b,c);te(a,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=new THREE.Mesh(g,mAsf);m.name='calzada_puente_lagares';m.receiveShadow=true;m.userData.czr=1;m.userData.noLote=true;G.add(m);SUE.push(m);
  // marcas: línea de borde a los dos lados y eje discontinuo
  const raya=(f,on)=>{const q=6*f,j=Math.min(5,Math.floor(q)),w=q-j,P_=i=>{const a=at(i,j),b=at(i,j+1);return[a[0],a[1]+(b[1]-a[1])*w+.0016,a[2]+(b[2]-a[2])*w]};for(let i=0;i+1<T.length;i++){if(!on(i))continue;const a=P_(i),b=P_(i+1),e=.0009;arriba(mBla,[a[0],a[1],a[2]-e],[a[0],a[1],a[2]+e],[b[0],b[1],b[2]+e],[b[0],b[1],b[2]-e])}};
  raya(.06,()=>true);raya(.94,()=>true);raya(.5,i=>i%2===0);
  const AP=[];D.ace.forEach((L,k)=>{const s=k?1:-1,X0=22.44,X1=22.97;for(let i=0;i+1<L.length;i++){const[x,z,y,Z,Y,b]=L[i],[x2,z2,y2,Z2,Y2,b2]=L[i+1];const a=[x,y,z],c=[x,Y,Z],d=[x2,Y2,Z2],e=[x2,y2,z2];const s0=(c[2]-a[2])*(d[0]-a[0])-(c[0]-a[0])*(d[2]-a[2]);
     for(const t of[[a,c,d],[a,d,e]])AP.push(...(s0>0?t:[t[0],t[2],t[1]]));
     dos(mHor,[x,y-.02,z],[x2,y2-.02,z2],[x2,y2,z2],[x,y,z]);const va=x>X0&&x2<X1,f=va?Y-.026:b-.012,f2=va?Y2-.026:b2-.012;dos(mSil,[x,f,Z],[x2,f2,Z2],[x2,Y2,Z2],[x,Y,Z],(x2-x)*12,(Y-f)*12);
     // barandilla metálica blanca
     const o=-s*.004;for(const h of[.012,.021,.030])dos(mBar,[x,Y+h,Z+o],[x2,Y2+h,Z2+o],[x2,Y2+h+.0018,Z2+o],[x,Y+h+.0018,Z+o]);if(i%2===0)caja(mBar,x,Y,Z+o,.0018,.0325,.0018)}});
  const ga=new THREE.BufferGeometry();{const p=[],u=[];for(const q of AP){p.push(...q);u.push(q[0]*14,q[2]*14)}ga.setAttribute('position',new THREE.Float32BufferAttribute(p,3));ga.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));ga.computeVertexNormals();const o=new THREE.Mesh(ga,mAce);o.name='aceras_puente_lagares';o.receiveShadow=true;o.userData.czr=1;o.userData.noLote=true;G.add(o);SUE.push(o)}
  // losa por debajo, estribos y dos pilas de granito con tajamar
  const zn=76.788,zs=77.246,yb=.066;quad(mHor,[22.43,yb,zn],[22.98,yb,zn],[22.98,yb,zs],[22.43,yb,zs]);quad(mHor,[22.98,yb,zn],[22.43,yb,zn],[22.43,yb,zs],[22.98,yb,zs]);
  dos(mSil,[22.445,-.09,zn-.03],[22.445,-.09,zs+.03],[22.445,yb+.012,zs+.03],[22.445,yb+.012,zn-.03],6,1.9);dos(mSil,[22.965,-.09,zn-.03],[22.965,-.09,zs+.03],[22.965,yb+.012,zs+.03],[22.965,yb+.012,zn-.03],6,1.9);
  for(const x of[22.61,22.79]){caja(mSil,x,-.1,(zn+zs)/2,.026,.17,zs-zn-.03,0,12);for(const z of[zn+.012,zs-.012])caja(mSil,x,-.1,z,.026,.15,.026,Math.PI/4,12)}
  // farolas a los lados
  for(const x of[22.52,22.84,23.16])for(const k of[0,1]){const L=D.ace[k],q=L.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a),s=k?1:-1;if((x>22.7)===!!k&&x<23)continue;caja(mBar,q[0],q[4],q[3]-s*.012,.0026,.15,.0026);caja(mBar,q[0],q[4]+.149,q[3]-s*.024,.003,.0018,.026)}}
 // ---- apartamentos: cada planta se retira hacia la carretera y deja terraza con césped o loseta
 {const cor=(Q,f)=>{const o=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],da=f(a),db=f(b);if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};
  const tapa=(m,Q,y,ks)=>{for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(Q.map(q=>new THREE.Vector2(q[0],q[1])),[]))arriba(m,[Q[i][0],y,Q[i][1]],[Q[j][0],y,Q[j][1]],[Q[k][0],y,Q[k][1]],null,ks)};
  D.apa.forEach(([H,yp,yc,np],ia)=>{let Q0=[];for(let i=0;i<H.length;i+=2)Q0.push([H[i],H[i+1]]);let A=0;for(let i=0;i<Q0.length;i++){const a=Q0[i],b=Q0[(i+1)%Q0.length];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)Q0.reverse();
   const nx=.61,nz=.79,v=p=>p[0]*nx+p[1]*nz;let v0=1e9,v1=-1e9;for(const p of Q0){v0=Math.min(v0,v(p));v1=Math.max(v1,v(p))}const re=Math.min(.05,(v1-v0)*.16),h=.072,y0=yc-.01;
   for(let k=0;k<np;k++){const Q=k?cor(Q0,p=>v(p)-v0-re*k):Q0;if(Q.length<3)break;const ya=k?y0+k*h:yp-.02,yb=y0+(k+1)*h,ult=k===np-1;
    for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.003)continue;const n=Math.max(.25,Math.round(L/.055)/2);tri(mApa,[b[0],ya,b[1]],[a[0],ya,a[1]],[a[0],yb,a[1]],[0,(ya-(yb-h))/h],[n,(ya-(yb-h))/h],[n,1]);tri(mApa,[b[0],ya,b[1]],[a[0],yb,a[1]],[b[0],yb,b[1]],[0,(ya-(yb-h))/h],[n,1],[0,1]);
     // antepecho blanco de la terraza
     const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,o=.003,p=(q,y,d)=>[q[0]+uz*d,y,q[1]-ux*d];quad(mAnt,p(b,yb-.006,o),p(a,yb-.006,o),p(a,yb+.013,o),p(b,yb+.013,o));quad(mAnt,p(a,yb,-o),p(b,yb,-o),p(b,yb+.013,-o),p(a,yb+.013,-o));arriba(mAnt,p(a,yb+.013,o),p(b,yb+.013,o),p(b,yb+.013,-o),p(a,yb+.013,-o))}
    tapa(ult?mTec:(ia+k)%2?mCes:mTer,Q,yb+.001,10);
    if(ult){const c=Q.reduce((s,p)=>[s[0]+p[0]/Q.length,s[1]+p[1]/Q.length],[0,0]);if(czEn(H,c[0],c[1]))caja(mAnt,c[0],yb,c[1],.03,.022,.026,.7)}}})}
 {const y=(sueloRap(20.0,76.2)??.12)+.006;for(const[x,z,w,l]of[[19.99,76.21,.11,.06],[20.06,76.13,.06,.05]]){caja(mAnt,x,y-.02,z,w+.014,.022,l+.014,-.66);caja(mPis,x,y,z,w,.0032,l,-.66)}}
 for(const[m,q]of B){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.name='calzoa_'+(m===mApa?'edificio':'pieza');o.castShadow=!LT&&![mBla,mAgu].includes(m);o.receiveShadow=true;o.userData.noLote=true;G.add(o)}
 // ---- escollera, lajas y barrón (instancias)
 const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),VV=new THREE.Vector3(),S1=new THREE.Vector3(),EJ=new THREE.Vector3(0,1,0);
 const inst=(g,m,L,nom,som)=>{if(!L.length)return;const c=new Map();for(const q of L){const k=Math.floor(q[0]/4)+','+Math.floor(q[2]/4);if(!c.has(k))c.set(k,[]);c.get(k).push(q)}for(const l of c.values()){const im=new THREE.InstancedMesh(g,m,l.length);l.forEach(([x,y,z,a,sx,sy],i)=>{QQ.setFromAxisAngle(EJ,a);M4.compose(VV.set(x,y,z),QQ,S1.set(sx,sy,sx));im.setMatrixAt(i,M4)});im.name=nom;im.castShadow=som&&!LT;im.receiveShadow=true;im.computeBoundingSphere();G.add(im)}};
 const C3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},ro=(t,a,b)=>{const g=new THREE.IcosahedronGeometry(1,LT?0:1),p=g.attributes.position,c=new Float32Array(p.count*3),A=C3(a),E=C3(b);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.2*Math.sin(x*3.1+t*2+z*2.3)+.13*Math.sin(y*5.3+x*4.1+t);p.setXYZ(i,x*n*1.15,y*n,z*n);const f=Math.max(0,Math.min(1,y*.9+.5));for(let k=0;k<3;k++)c[i*3+k]=A[k]+(E[k]-A[k])*f}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g};
 for(let t=0;t<3;t++){inst(ro(t,'#8d8576','#d3cabb'),mRoc,D.pie.filter((q,i)=>i%3===t).map(q=>[q[0],q[2]+q[3]*.2,q[1],q[5],q[3],q[3]*q[4]]),'escollera_calzoa',true);
  inst(ro(t+3,'#4c4c38','#b9ab97'),mRoc,D.laj.filter((q,i)=>i%3===t&&(!LT||i%2===0)).map(q=>[q[0],q[2],q[1],q[5],q[3],q[3]*q[4]]),'lajas_calzoa',true)}
 {const L=[];for(let k=0;k<11;k++){const a=k*2.39,h=.017+.008*(k%3),w=.0007,o=.0016+.0007*(k%4),c=Math.cos(a),s=Math.sin(a),b=.006+.0025*(k%3),n=[-s*w,c*w];L.push(c*o-n[0],0,s*o-n[1],c*o+n[0],0,s*o+n[1],c*(o+b),h,s*(o+b))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));const n=new Float32Array(L.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));
  ['#8f9a5c','#a3a468','#7c8a50'].forEach((c,t)=>inst(g,M({color:new THREE.Color(c),roughness:1,side:THREE.DoubleSide}),D.bar.filter((q,i)=>i%3===t&&(!LT||i%4<2)).map(q=>[q[0],q[2]-.001,q[1],q[0]*41%6.28,q[3],q[3]]),'barron_calzoa',false))}
 scene.add(G);G.updateMatrixWorld(true);for(const o of SUE){try{o.geometry.computeBoundsTree&&o.geometry.computeBoundsTree()}catch(e){}GROUND.push(o)}CZR.G=G}
// ---------- fin de calzoario.js
