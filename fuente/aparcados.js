// ---------- coches aparcados de verdad (aparcados.js)
// Los coches de los aparcamientos de Samil eran tres cajas. Ahora usan los mismos modelos que el tráfico (cochesmejor.js), repetidos en la
// tarjeta gráfica: apcPon(x, suelo, z, giro, color) apunta uno; apcTick (desde recortar) los junta por trozos de 1,5 u y por tipo.
// Al lado se dibuja el modelo entero (chapa con su color, piezas y cristales); a media distancia, la chapa y los cristales con ruedas y
// habitáculo sencillos; lejos, una silueta de unas 80 caras.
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
// silueta: el perfil del coche (hombro, cabina y bajo) entre sus dos costados, con las ventanillas y las ruedas oscuras
function apcLejos(tipo,med){const S=CM2S[tipo],C=S.cab,p=[],c=[],W=S.W/2*1.02,a=S.L/2,cu=K=>x=>{if(x>=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x>=K[i][0]){const t=(x-K[i][0])/(K[i-1][0]-K[i][0]);return K[i][1]+(K[i-1][1]-K[i][1])*t}return K[K.length-1][1]},top=cu(S.top),bj=.0075;
 const t=(A,B,D,k)=>{if(med&&k>.5)return;p.push(...A,...B,...D);for(let i=0;i<3;i++)c.push(k,k,k)},q=(A,B,D,E,k)=>{t(A,B,D,k);t(A,D,E,k)},X=[a,a*.86,C.x0,0,C.x1,-a*.93,-a].sort((x,y)=>y-x),an=x=>Math.abs(x)>a*.95?W*.86:W;
 for(let i=0;i<X.length-1;i++){const x0=X[i],x1=X[i+1],y0=top(x0),y1=top(x1),w0=an(x0),w1=an(x1);q([x0,y0,-w0],[x1,y1,-w1],[x1,y1,w1],[x0,y0,w0],1);
  for(const s of[1,-1]){const L=[[x0,bj,s*w0],[x0,y0,s*w0],[x1,y1,s*w1],[x1,bj,s*w1]];s>0?q(L[0],L[1],L[2],L[3],1):q(L[3],L[2],L[1],L[0],1)}}
 for(const[x,s]of[[a,1],[-a,-1]]){const w=an(x),y=top(x),L=[[x,bj,-w],[x,y,-w],[x,y,w],[x,bj,w]];s>0?q(L[0],L[1],L[2],L[3],.8):q(L[3],L[2],L[1],L[0],.8)}
 const m_=med?.93:1,yh=(C.yh||.0428)-(med?.0022:0),yc=(C.yc||C.yh||.0428)-(med?.0022:0),wt=W*.76*m_,wb=W*.94*m_,V=[[C.x0,top(C.x0),wb],[C.xh,yh,wt],[C.xc,yc,wt],[C.x1,top(C.x1),wb]],E=(i,s)=>[V[i][0],V[i][1],s*V[i][2]];
 q(E(0,-1),E(1,-1),E(1,1),E(0,1),.05);q(E(1,-1),E(2,-1),E(2,1),E(1,1),1);q(E(2,-1),E(3,-1),E(3,1),E(2,1),.05);q(E(0,1),E(1,1),E(2,1),E(3,1),.05);q(E(3,-1),E(2,-1),E(1,-1),E(0,-1),.05);
 const r=S.r;for(const x of S.ej)for(const s of[1,-1]){const n=med?14:8,o=[x,r,s*(W+(med?-.0012:.0006))];for(let k=0;k<n;k++){const f=k/n*6.283,h=(k+1)/n*6.283,A=[x+Math.cos(f)*r,r+Math.sin(f)*r,o[2]],B=[x+Math.cos(h)*r,r+Math.sin(h)*r,o[2]];s>0?t(o,A,B,.03):t(o,B,A,.03);if(med){const e=v=>[x+(v[0]-x)*.62,r+(v[1]-r)*.62,v[2]+s*.0003],O=[x,r,o[2]+s*.0003];s>0?t(O,e(A),e(B),.42):t(O,e(B),e(A),.42)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
function apcJunta(){const Ls=APC.L;APC.L=[];APC.n0=0;if(!APC.mt){APC.mt={P:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.3,metalness:.25,envMapIntensity:1.1}),O:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.15}),F:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.4,metalness:.15,side:THREE.DoubleSide})}}
 const TP=['turismo','turismo','familiar','turismo','familiar','furgoneta','turismo','familiar'].filter(t=>CM2S[t]),K=new Map(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),S=new THREE.Vector3(),M=new THREE.Matrix4(),C=new THREE.Color();
 for(const e of Ls){const u=Math.abs(Math.sin(e[0]*91.7+e[2]*47.3)*1e4)%1,tp=TP[(u*TP.length)|0],k=tp+Math.floor(e[0]/1.5)+','+Math.floor(e[2]/1.5);if(!K.has(k))K.set(k,{tp,l:[]});K.get(k).l.push([...e,u])}
 for(const{tp,l}of K.values()){const mo=apcModelo(tp),ms={};let sx=0,sz=0;for(const k of['P','O','V','F','J']){if(!mo[k])continue;const im=new THREE.InstancedMesh(mo[k],k==='V'?CM2.vid:APC.mt[k==='J'?'F':k],l.length);im.name='aparcados_'+k;Object.assign(im.userData,{noLote:true,cha:1,arrB:1});
   l.forEach(([x,y,z,a,col,u],i)=>{const e=APC.k*(tp==='furgoneta'?.9:1);q.setFromAxisAngle(Y,a+(u-.5)*.05);M.compose(V.set(x+(u*7%1-.5)*.006,y,z),q,S.set(e,e,e));im.setMatrixAt(i,M);if(k==='P'||k==='F')im.setColorAt(i,C.setHex(col))});
   if(k==='V')im.renderOrder=1;im.castShadow=k==='P'||k==='F';im.receiveShadow=true;im.computeBoundingSphere();im.visible=false;scene.add(im);ms[k]=im}
  for(const e of l){sx+=e[0];sz+=e[2]}APC.T.push({ms,x:sx/l.length,y:sz/l.length});APC.n+=l.length}}
function apcTick(){if(!APC.on)return;if(APC.L.length){if(APC.L.length!==APC.n0)APC.n0=APC.L.length;else try{apcJunta()}catch(e){console.warn('aparcados',e);APC.err=String(e);APC.L=[]}}
 for(const t of APC.T){const d=driving?Math.hypot(t.x-P.x,t.y-P.y):9,c=d<.95,m=d<3,l=!m&&d<16;for(const k in t.ms)t.ms[k].visible=k==='F'?l:k==='O'?c:k==='J'?m&&!c:m}}
// ---------- fin de aparcados.js
