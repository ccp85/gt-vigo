// ---------- coches aparcados de verdad (aparcados.js)
// Los coches de los aparcamientos de Samil eran tres cajas. Ahora usan los mismos modelos que el tráfico (cochesmejor.js), repetidos en la
// tarjeta gráfica: apcPon(x, suelo, z, giro, color) apunta uno; apcTick (desde recortar) los junta por trozos de 1,5 u y por tipo.
// Al lado se dibuja el modelo entero (chapa con su color, piezas y cristales); a media distancia, la chapa y los cristales con ruedas y
// habitáculo sencillos; lejos, una silueta de unas 80 caras.
// Los ~2.600 coches nuevos de las campas del puerto (apcCampa) van tan juntos que el detalle se reparte coche a coche: los más cercanos
// enteros, los siguientes con el modelo de pocas caras y el resto en silueta. Cada bloque es de un solo modelo, como en la campa real.
// No actúa en el móvil (LITE): allí siguen las cajas. Se quita con ?aparcados=0. Estado en window.__APC.
const APC={on:!window.LITE&&!/[?&]aparcados=0/.test(location.search),L:[],n0:0,T:[],mod:{},k:.72,n:0};window.__APC=APC;
function apcPon(x,y,z,a,col){if(!APC.on)return false;APC.L.push([x,y,z,a,col]);return true}
// junta las piezas de un coche del tráfico en tres mallas: chapa, piezas opacas (color en los vértices) y cristales
function apcModelo(tipo){if(APC.mod[tipo])return APC.mod[tipo];const g=mkVehiculo(tipo,0xffffff);if(!g.userData.cm3)throw new Error('sin modelo');g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),M=new THREE.Matrix4(),v=new THREE.Vector3(),NM=new THREE.Matrix3(),q=new THREE.Color(),B={P:null,O:null};
 const suma=(k,o)=>{const D=B[k]||(B[k]={p:[],n:[],c:[]}),ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=ge.attributes.position,n=ge.attributes.normal,c=ge.attributes.color;M.multiplyMatrices(inv,o.matrixWorld);NM.getNormalMatrix(M);q.copy(o.material.color);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);D.p.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(NM).normalize();D.n.push(v.x,v.y,v.z);D.c.push(q.r*(c?c.getX(i):1),q.g*(c?c.getY(i):1),q.b*(c?c.getZ(i):1))}};
 let vid=null;g.traverse(o=>{if(!o.isMesh||['conductor','suciedad','sombra','haz'].includes(o.name))return;if(o.material===CM2.vid){vid=o.geometry;return}if(o.material.transparent)return;suma(o.name==='carroceria'?'P':'O',o)});
 const mk=D=>{const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(D.p,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(D.n,3));r.setAttribute('color',new THREE.Float32BufferAttribute(D.c,3));return r};
 return APC.mod[tipo]={P:mk(B.P),O:mk(B.O),V:vid,F:apcLejos(tipo),J:apcLejos(tipo,1)}}
// el mismo coche con las pocas caras del modo sencillo de cochesmejor.js, en una sola malla (sin interior ni cristales finos)
function apcLigero(tipo){const mo=apcModelo(tipo);if(mo.L)return mo.L;const D0=CM2.geo[tipo],L0=window.LITE;let G;try{window.LITE=true;delete CM2.geo[tipo];G=cm2Partes(tipo).GE.get('P')}finally{window.LITE=L0;CM2.geo[tipo]=D0}
 G=G.index?G.toNonIndexed():G;const J=apcLejos(tipo,2),a=G.attributes,b=J.attributes,n=a.position.count,c=new Float32Array(n*3).fill(1),g=new THREE.BufferGeometry(),une=(x,y)=>{const o=new Float32Array(x.length+y.length);o.set(x);o.set(y,x.length);return new THREE.BufferAttribute(o,3)};
 if(a.color)for(let i=0;i<n;i++){c[i*3]=a.color.getX(i);c[i*3+1]=a.color.getY(i);c[i*3+2]=a.color.getZ(i)}
 g.setAttribute('position',une(a.position.array,b.position.array));g.setAttribute('normal',une(a.normal.array,b.normal.array));g.setAttribute('color',une(c,b.color.array));return mo.L=g}
// silueta: el perfil del coche (hombro, cabina y bajo) entre sus dos costados, con las ventanillas y las ruedas oscuras
function apcLejos(tipo,med){const S=CM2S[tipo],C=S.cab,p=[],c=[],W=S.W/2*1.02,a=S.L/2,cu=K=>x=>{if(x>=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x>=K[i][0]){const t=(x-K[i][0])/(K[i-1][0]-K[i][0]);return K[i][1]+(K[i-1][1]-K[i][1])*t}return K[K.length-1][1]},top=cu(S.top),bj=.0075;
 const t=(A,B,D,k)=>{if(med&&k>.5)return;p.push(...A,...B,...D);for(let i=0;i<3;i++)c.push(k,k,k)},q=(A,B,D,E,k)=>{t(A,B,D,k);t(A,D,E,k)},X=[a,a*.86,C.x0,0,C.x1,-a*.93,-a].sort((x,y)=>y-x),an=x=>Math.abs(x)>a*.95?W*.86:W;
 for(let i=0;i<X.length-1;i++){const x0=X[i],x1=X[i+1],y0=top(x0),y1=top(x1),w0=an(x0),w1=an(x1);q([x0,y0,-w0],[x1,y1,-w1],[x1,y1,w1],[x0,y0,w0],1);
  for(const s of[1,-1]){const L=[[x0,bj,s*w0],[x0,y0,s*w0],[x1,y1,s*w1],[x1,bj,s*w1]];s>0?q(L[0],L[1],L[2],L[3],1):q(L[3],L[2],L[1],L[0],1)}}
 for(const[x,s]of[[a,1],[-a,-1]]){const w=an(x),y=top(x),L=[[x,bj,-w],[x,y,-w],[x,y,w],[x,bj,w]];s>0?q(L[0],L[1],L[2],L[3],.8):q(L[3],L[2],L[1],L[0],.8)}
 const m_=med?.93:1,yh=(C.yh||.0428)-(med?.0022:0),yc=(C.yc||C.yh||.0428)-(med?.0022:0),wt=W*.76*m_,wb=W*.94*m_,V=[[C.x0,top(C.x0),wb],[C.xh,yh,wt],[C.xc,yc,wt],[C.x1,top(C.x1),wb]],E=(i,s)=>[V[i][0],V[i][1],s*V[i][2]];
 q(E(0,-1),E(1,-1),E(1,1),E(0,1),.05);q(E(1,-1),E(2,-1),E(2,1),E(1,1),1);q(E(2,-1),E(3,-1),E(3,1),E(2,1),.05);q(E(0,1),E(1,1),E(2,1),E(3,1),.05);q(E(3,-1),E(2,-1),E(1,-1),E(0,-1),.05);
 if(med){const y=bj+.0015,w=W*.9,b=a*.93;q([b,y,-w],[-b,y,-w],[-b,y,w],[b,y,w],.02);for(const s of[1,-1])q([b,y,s*w],[-b,y,s*w],[-b,y+.009,s*w],[b,y+.009,s*w],.02)}   // bajos y pasos de rueda oscuros
 const r=S.r;for(const x of S.ej)for(const s of[1,-1]){const n=med?14:8,o=[x,r,s*(W+(med?-.0012:.0006))];for(let k=0;k<n;k++){const f=k/n*6.283,h=(k+1)/n*6.283,A=[x+Math.cos(f)*r,r+Math.sin(f)*r,o[2]],B=[x+Math.cos(h)*r,r+Math.sin(h)*r,o[2]];s>0?t(o,A,B,.03):t(o,B,A,.03);if(med){const e=v=>[x+(v[0]-x)*.6,r+(v[1]-r)*.6,v[2]+s*.0003],O=[x,r,o[2]+s*.0003];s>0?t(O,e(A),e(B),med===2?.17:.42):t(O,e(B),e(A),med===2?.17:.42)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
function apcMats(){if(!APC.mt){APC.mt={P:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.3,metalness:.25,envMapIntensity:1.1}),O:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.15}),F:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.4,metalness:.15,side:THREE.DoubleSide})}}}
function apcJunta(){const Ls=APC.L;APC.L=[];APC.n0=0;apcMats();
 const TP=['turismo','turismo','familiar','turismo','familiar','furgoneta','turismo','familiar'].filter(t=>CM2S[t]),K=new Map(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),S=new THREE.Vector3(),M=new THREE.Matrix4(),C=new THREE.Color();
 for(const e of Ls){const u=Math.abs(Math.sin(e[0]*91.7+e[2]*47.3)*1e4)%1,tp=TP[(u*TP.length)|0],k=tp+Math.floor(e[0]/1.5)+','+Math.floor(e[2]/1.5);if(!K.has(k))K.set(k,{tp,l:[]});K.get(k).l.push([...e,u])}
 for(const{tp,l}of K.values()){const mo=apcModelo(tp),ms={};let sx=0,sz=0;for(const k of['P','O','V','F','J']){if(!mo[k])continue;const im=new THREE.InstancedMesh(mo[k],k==='V'?CM2.vid:APC.mt[k==='J'?'F':k],l.length);im.name='aparcados_'+k;Object.assign(im.userData,{noLote:true,cha:1,arrB:1});
   l.forEach(([x,y,z,a,col,u],i)=>{const e=APC.k*(tp==='furgoneta'?.9:1);q.setFromAxisAngle(Y,a+(u-.5)*.05);M.compose(V.set(x+(u*7%1-.5)*.006,y,z),q,S.set(e,e,e));im.setMatrixAt(i,M);if(k==='P'||k==='F')im.setColorAt(i,C.setHex(col))});
   if(k==='V')im.renderOrder=1;im.castShadow=k==='P'||k==='F';im.receiveShadow=true;im.computeBoundingSphere();im.visible=false;scene.add(im);ms[k]=im}
  for(const e of l){sx+=e[0];sz+=e[2]}APC.T.push({ms,x:sx/l.length,y:sz/l.length});APC.n+=l.length}}
// campas del puerto: lista de [x, z, suelo]
function apcCampa(L){if(!APC.on)return false;APC.cp=L.slice();return true}
function apcCampaCrea(){const TP=['turismo','familiar','turismo','furgoneta','familiar','deportivo'].filter(t=>CM2S[t]),CC=[0xf4f4f2,0xf4f4f2,0xc9ccd0,0x2a2c30,0x8c939c,0xb8322c,0x2f5fa8,0xd9d6cf],H=(a,b,c)=>Math.abs(Math.sin(a*91.7+b*47.3+c*13.1)*1e4)%1,q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),M=new THREE.Matrix4(),C=new THREE.Color(),K=new Map(),A={c:[],F:[],p:{},x:null,y:0,q:null};
 apcMats();for(const[x,z,y]of APC.cp){const tp=TP[(H(Math.floor(x/.5),Math.floor(z/.32),1)*TP.length)|0],e=Math.min(.6,.0625/CM2S[tp].L);M.compose(V.set(x+(H(x,z,2)-.5)*.003,y+.001,z),q,S.set(e,e,e));const o={x,z,tp,M:M.elements.slice(),col:CC[(H(x,z,3)*CC.length)|0],n:0};A.c.push(o);const k=tp+Math.floor(x/1.5)+','+Math.floor(z/1.5);if(!K.has(k))K.set(k,[]);K.get(k).push(o)}
 const mk=(g,m,n,nom)=>{const im=new THREE.InstancedMesh(g,m,n);im.name=nom;Object.assign(im.userData,{noLote:true,cha:1,arrB:1});im.receiveShadow=true;scene.add(im);return im};
 for(const l of K.values()){const im=mk(apcModelo(l[0].tp).F,APC.mt.F,l.length,'campa_silueta');im.castShadow=true;let sx=0,sz=0;l.forEach((o,i)=>{o.im=im;o.i=i;im.setMatrixAt(i,M.fromArray(o.M));im.setColorAt(i,C.setHex(o.col));sx+=o.x;sz+=o.z});im.computeBoundingSphere();A.F.push({im,x:sx/l.length,y:sz/l.length})}
 for(const tp of new Set(A.c.map(o=>o.tp))){const mo=apcModelo(tp),li=apcLigero(tp),D={};for(const[k,g,m,n]of[['P',mo.P,APC.mt.P,60],['O',mo.O,APC.mt.O,60],['V',mo.V,CM2.vid,60],['L',li,APC.mt.F,170]]){if(!g)continue;const im=mk(g,m,n,'campa_'+k);im.frustumCulled=false;im.castShadow=k==='P'||k==='L';if(k==='V')im.renderOrder=1;if(k==='P'||k==='L')im.setColorAt(0,C.setHex(0xffffff));im.count=0;im.visible=false;D[k]=im}A.p[tp]=D}
 APC.A=A;APC.cp=null;APC.nCampa=A.c.length}
function apcCampaTick(){const A=APC.A;for(const f of A.F)f.im.visible=!driving||Math.hypot(f.x-P.x,f.y-P.y)<16;
 const px=driving?P.x:1e6,py=driving?P.y:1e6,Q=APC.quita||null;if(A.x!==null&&A.q===Q&&Math.hypot(px-A.x,py-A.y)<.03)return;A.x=px;A.y=py;A.q=Q;
 const k=window.QF?Math.max(.4,window.QF()):1,L=[],T=new Set(),M=new THREE.Matrix4(),C=new THREE.Color(),cero=new THREE.Matrix4().makeScale(0,0,0);for(const o of A.c){o.d=Math.hypot(o.x-px,o.z-py);o.m=0;if(Q&&o.x>Q[0]&&o.x<Q[1]&&o.z>Q[2]&&o.z<Q[3])o.m=9;else if(o.d<1.7)L.push(o)}
 L.sort((a,b)=>a.d-b.d);const n1=Math.round(36*k),n2=Math.round(170*k);L.forEach((o,i)=>{o.m=i<n1&&o.d<.8?1:i<n2?2:0});const N={};
 for(const o of A.c){if(o.m!==0||o.n!==0){const h=o.m?1:0;if(h!==(o.h||0)){o.h=h;o.im.setMatrixAt(o.i,h?cero:M.fromArray(o.M));T.add(o.im)}}o.n=o.m;if(o.m!==1&&o.m!==2)continue;const D=A.p[o.tp],c=N[o.tp]||(N[o.tp]=[0,0]),j=c[o.m-1]++;for(const q of o.m===1?['P','O','V']:['L']){const im=D[q];if(!im)continue;im.setMatrixAt(j,M.fromArray(o.M));if(im.instanceColor)im.setColorAt(j,C.setHex(o.col))}}
 for(const im of T)im.instanceMatrix.needsUpdate=true;for(const tp in A.p){const D=A.p[tp],c=N[tp]||[0,0];for(const q in D){const im=D[q];im.count=q==='L'?c[1]:c[0];im.visible=im.count>0;if(im.visible){im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}}}
function apcTick(){if(!APC.on)return;try{if(APC.cp)apcCampaCrea();if(APC.A)apcCampaTick()}catch(e){console.warn('campa',e);APC.err=String(e);APC.cp=null;APC.A=null}
 if(APC.L.length){if(APC.L.length!==APC.n0)APC.n0=APC.L.length;else try{apcJunta()}catch(e){console.warn('aparcados',e);APC.err=String(e);APC.L=[]}}
 for(const t of APC.T){const d=driving?Math.hypot(t.x-P.x,t.y-P.y):9,c=d<.95,m=d<3,l=!m&&d<16;for(const k in t.ms)t.ms[k].visible=k==='F'?l:k==='O'?c:k==='J'?m&&!c:m}}
// ---------- fin de aparcados.js
