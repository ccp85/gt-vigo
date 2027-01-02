// ---------- Gran Vía entera, bulevar y fachadas (granviafach.js)
// De Urzáiz a la Praza de América, con Street View (2023-2026), la ortofoto del IGN y OpenStreetMap de referencia.
//  1) FACHADAS una a una (sección a sección): el mismo motor de vzfachadas.js (rayos contra el catastro, crujías de 3 m, piel con su
//     ritmo de ventanas, bajos, terrazas, petos, galerías y cornisa) con 29 tipos nuevos sacados de las fotos. Las fichas
//     [s0, s1, tipo] van en GVF_S, a lo largo del eje de cada sección: N (Urzáiz – Praza de España, las dos aceras), F (números 62
//     a 68), M (Praza de España – Hispanidade) y S1/S2 (Hispanidade – Praza de América, acera del noroeste).
//  2) BULEVAR de Praza de España a la Praza de América: era una explanada de asfalto de lado a lado. Ahora está la mediana de verdad:
//     paseo enlosado entre dos bandas ajardinadas con bolas de boj, begonias rojas, árboles de copa redonda y otros en columna,
//     farolas azules y bancos, abierta en los cruces. GVF_B: contornos horneados con los recorridos del tráfico (no invade carriles).
//  3) Fuente de la glorieta de Hispanidade: taza con surtidores, espiral de postes y arco de acero, y estrella de grava roja y crema.
//  4) Árboles de bola en la acera de los edificios.
// ?granviafach=0 o window.__GVF_OFF=true lo quitan; estado en window.__GVF.
const GVF={t:0,b:0,arb:0,err:null,GB:[],car:false};window.__GVF=GVF;
try{if(new URLSearchParams(location.search).get('granviafach')==='0')window.__GVF_OFF=true}catch(e){}
const GVF_S=[
 {id:'N',b:[93.2,21.4,98.4,30.2],L:[[97.207,22.144],[94.057,29.061]],
  E:[[.01,.43,'clasico2'],[.43,.73,'miracris'],[.87,1.17,'bandroja'],[1.17,1.48,'ofi'],[1.48,1.73,'grisesq'],[1.89,2.2,'granart'],[2.2,2.57,'piedra'],[2.64,2.9,'granviejo'],
   [4.27,4.55,'blancobal'],[4.55,4.69,'beige'],[4.69,4.83,'terrgris2'],[4.83,4.97,'blancogal'],[4.97,5.37,'grantot'],[5.56,5.9,'blancoliso'],[5.9,6.05,'gris'],[6.05,6.18,'grisesq'],[6.18,6.3,'mirbeige'],[6.3,6.5,'mirgris'],[6.65,6.83,'grantot'],[6.83,6.98,'granart'],[6.98,7.28,'blancoliso']],
  O:[[.01,.23,'blancoliso'],[.23,.41,'clasico2'],[.41,.82,'blancoliso'],[1.9,2.24,'clasico2'],[2.24,2.56,'grisazul'],[3.09,3.34,'granbal'],[3.34,3.49,'granart'],[3.49,3.79,'grantot'],[3.79,4.05,'hormigon'],
   [4.65,4.85,'grantot'],[4.85,5.0,'blancoliso'],[5.14,5.46,'granart'],[5.65,6.06,'granitogal'],[6.65,6.87,'mirbeige'],[6.87,7.06,'granbal'],[7.06,7.3,'cubos']]},
 {id:'F',b:[91.8,31.0,93.2,32.8],L:[[93.02,31.48],[92.555,32.541]],E:[],O:[[0,.3,'blanco4'],[.3,.6,'mirgris'],[.6,1.15,'bandmarr']]},
 {id:'M',b:[90.0,32.4,92.9,36.6],L:[[92.555,32.541],[91.006,36.04]],E:[],
  O:[[.28,.9,'amarpiedra'],[.93,1.48,'rosagal'],[1.48,1.96,'bandundul'],[1.96,2.24,'blancogal'],[2.36,2.7,'naranja'],[2.7,3.3,'granbal'],[3.3,3.48,'grisesq'],[3.48,3.8,'corona']]},
 {id:'S1',b:[85.4,35.8,91.0,42.2],L:[[90.671,36.536],[90.014,37.309],[86.726,41.149],[86.398,41.483]],E:[],
  O:[[0,.48,'corona'],[.48,.8,'granbal'],[.8,1.25,'grisesq'],[1.38,2.86,'negbandas'],[3.02,3.6,'blancop'],[3.6,3.97,'mirgris'],[3.97,4.22,'blancop'],[4.22,4.5,'granbal'],[4.64,5.01,'bandas135'],[5.01,5.35,'grisven'],[5.35,5.61,'bandas135'],[5.61,6.03,'blancobal'],[6.03,6.5,'rosamarr']]},
 {id:'S2',b:[78.6,41.0,86.4,46.0],L:[[86.398,41.483],[86.189,41.646],[81.774,44.715],[81.153,45.173],[80.676,45.409],[80.306,45.55],[79.2,45.78]],E:[],
  O:[[.12,.74,'blancoterr'],[.74,1.02,'beige'],[1.02,1.36,'granbal'],[1.36,1.68,'ladrojo'],[1.68,1.98,'blancop'],[1.98,2.35,'rosapal'],[2.35,2.68,'granviejo'],[2.68,3.08,'rosapal'],[3.08,3.53,'ocre'],[3.53,4.03,'blancogal'],[4.03,4.33,'ladrojo'],[4.33,4.55,'terracota'],
   [4.55,4.98,'granart'],[4.98,5.68,'grisesq'],[5.68,6.03,'beigeesq'],[6.03,6.43,'terracota'],[6.43,6.85,'beigeesq'],[6.85,7.11,'terracota'],[7.11,7.43,'ladrojo'],[7.43,8.1,'beigeesq']]}];
// mediana: por tramo, [N (1) o S (0), x e y del borde noroeste, x e y del borde sureste, cada 0,2 u]
const GVF_B=[[1,92.519,32.68,92.637,32.73,92.439,32.862,92.558,32.913,92.358,33.044,92.479,33.096,92.278,33.226,92.401,33.279,92.198,33.408,92.322,33.462,92.137,33.545,92.263,33.599],[1,92.077,33.681,92.204,33.736,91.997,33.863,92.125,33.919,91.916,34.046,92.046,34.101,91.836,34.228,91.967,34.284,91.756,34.41,91.889,34.467,91.675,34.592,91.81,34.65,91.595,34.774,91.731,34.833,91.514,34.956,91.652,35.015,91.434,35.138,91.573,35.198,91.354,35.32,91.495,35.381,91.273,35.502,91.416,35.564,91.193,35.684,91.337,35.747,91.113,35.867,91.258,35.929,91.072,35.958,91.219,36.021],[0,90.467,36.805,90.581,36.905,90.342,36.953,90.453,37.051,90.218,37.101,90.33,37.195,90.093,37.249,90.206,37.343,89.966,37.399,90.079,37.494,89.836,37.551,89.95,37.648,89.705,37.703,89.822,37.801,89.575,37.855,89.693,37.954,89.445,38.008,89.563,38.11,89.314,38.16,89.432,38.261,89.184,38.312,89.301,38.413,89.054,38.464,89.171,38.564,88.924,38.616,89.04,38.716,88.794,38.768,88.909,38.868],[0,88.696,38.882,88.811,38.981,88.566,39.034,88.68,39.133,88.435,39.186,88.55,39.285,88.305,39.338,88.419,39.436,88.175,39.49,88.288,39.588,88.045,39.643,88.158,39.74,87.915,39.795,88.027,39.891,87.85,39.871,87.962,39.967],[0,87.752,39.985,87.863,40.081,87.622,40.137,87.733,40.233,87.491,40.289,87.602,40.384,87.361,40.441,87.471,40.536,87.231,40.593,87.341,40.688,87.101,40.745,87.21,40.839,86.971,40.897,87.079,40.991,86.84,41.049,86.949,41.143,86.706,41.2,86.817,41.296,86.559,41.35,86.662,41.456,86.45,41.462,86.55,41.565],[0,86.37,41.532,86.464,41.644,86.203,41.663,86.301,41.78],[0,86.079,41.749,86.173,41.881,85.916,41.863,86.01,41.996,85.752,41.977,85.848,42.111,85.589,42.09,85.685,42.227,85.425,42.204,85.523,42.342,85.261,42.318,85.36,42.457,85.098,42.431,85.198,42.572,84.934,42.545,85.036,42.687,84.771,42.659,84.871,42.803,84.607,42.772,84.708,42.917,84.444,42.886,84.544,43.031,84.28,43.0,84.381,43.144,84.117,43.113,84.218,43.258,83.953,43.227,84.054,43.372,83.79,43.341,83.891,43.486,83.626,43.454,83.727,43.6,83.463,43.568,83.564,43.713,83.299,43.682,83.401,43.827,83.136,43.795,83.237,43.941],[0,83.013,43.881,83.112,44.028,82.849,43.994,82.947,44.139,82.686,44.108,82.782,44.251,82.522,44.222,82.617,44.362,82.359,44.335,82.452,44.474,82.195,44.449,82.287,44.585,82.032,44.563,82.122,44.697,81.868,44.676,81.957,44.809,81.827,44.705,81.916,44.836]];
// el circuito fácil del Gran Premio va por esta avenida: durante la carrera se retiran la mediana, sus árboles y la fuente
function gvfCarrera(){const on=!!(typeof RACE!=='undefined'&&RACE.on&&!RACE.nav);if(on===GVF.car)return on;GVF.car=on;
 for(const Q of GVF.GB){const ms=[];Q.G.traverse(o=>{if(o.isMesh)ms.push(o)});
  if(on){scene.remove(Q.G);for(const a of Q.ar)scene.remove(a);Q.tz=TROZOS.filter(t=>Q.ar.includes(t.m));for(const t of Q.tz)TROZOS.splice(TROZOS.indexOf(t),1);Q.su=ms.filter(m=>GROUND.includes(m));for(const m of Q.su)GROUND.splice(GROUND.indexOf(m),1);Q.ob=ms.filter(m=>(window.OBST||[]).includes(m));if(window.OBST)window.OBST=window.OBST.filter(m=>!Q.ob.includes(m))}
  else{scene.add(Q.G);for(const a of Q.ar)scene.add(a);TROZOS.push(...(Q.tz||[]));GROUND.push(...(Q.su||[]));if(Q.ob&&Q.ob.length)(window.OBST=window.OBST||[]).push(...Q.ob)}}
 try{EDR.clear()}catch(e){}return on}
// árboles de la mediana: como arbPon, pero en mallas propias, para poder retirarlas
function gvfArboles(Q,A){if(!ARR.on||!A.length)return;const f=()=>{const M=new THREE.Matrix4(),q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),c=new THREE.Color();
  for(let k=0;k<A.length;k+=24){const L=A.slice(k,k+24),im=new THREE.InstancedMesh(TREE_R,ARR.mat,L.length);im.name='copas_barrio';Object.assign(im.userData,{arrE:'fr',noLote:true,cha:1,arrB:1});let sx=0,sz=0;L.forEach(([x,y,z,r,h,col],i)=>{const u=Math.abs(Math.sin(x*53.1+z*17.7)*1e4)%1;q.setFromAxisAngle(V.set(0,1,0),u*6.283);M.compose(V.set(x,y,z),q,S.set(r,h/1.38,r));im.setMatrixAt(i,M);im.setColorAt(i,c.set(col));sx+=x;sz+=z});
   im.castShadow=im.receiveShadow=true;if(!GVF.car)scene.add(im);const t={m:im,x:sx/L.length,y:sz/L.length};if(GVF.car)(Q.tz=Q.tz||[]).push(t);else TROZOS.push(t);arrConv(im);Q.ar.push(im)}};ARR.ok?f():ARR.cola.push(f)}
function gvfChk(){if(window.__GVF_OFF)return;const ahora=performance.now();if(ahora-GVF.t<900)return;GVF.t=ahora;const carrera=gvfCarrera();if(typeof MAPA==='undefined'||!MAPA)return;
 let una=false;for(const S of GVF_S){if(S.hecha||una)continue;let ok=true,L=0;for(let i=1;i<S.L.length;i++)L+=Math.hypot(S.L[i][0]-S.L[i-1][0],S.L[i][1]-S.L[i-1][1]);for(const t of[.05,.5,.95]){const[x,z]=vblEn(S.L,L*t);if(gvfCal(x,z)==null){ok=false;break}}if(!ok)continue;
  let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=o.userData.bbvz||(o.userData.bbvz=g.boundingBox.clone().applyMatrix4(o.matrixWorld)),b=S.b;if(bb.max.x>b[0]&&bb.min.x<b[2]&&bb.max.z>b[1]&&bb.min.z<b[3]){n++;if(g.boundsTree)nb++}});
  if(n<3)continue;if(nb<n*.8&&(S.esp=(S.esp||0)+1)<40)continue;if(S.firma!==n){S.firma=n;S.tf=ahora;continue}if(ahora-S.tf<2500)continue;
  S.hecha=1;una=true;setTimeout(async ()=>{try{await tzMonta(()=>gvfCrea(S))}catch(e){console.warn('granviafach',S.id,e);S.err=GVF.err=String(e)+' '+String(e.stack).slice(0,600)}},200)}
 for(const B of GVF_B){if(una||carrera||window.SOLO_CARRERA)break;if(B.hecha)continue;const q=i=>[(B[i]+B[i+2])/2,(B[i+1]+B[i+3])/2],m=(B.length-1)/4;let ok=true;for(const k of[0,m>>1,m-1]){const[x,z]=q(1+k*4);if(gvfCal(x,z)==null)ok=false}if(!ok)continue;
  B.hecha=1;una=true;setTimeout(async ()=>{try{await tzMonta(()=>gvfBulevar(B))}catch(e){console.warn('granviafach bulevar',e);GVF.err=String(e)+' '+String(e.stack).slice(0,600)}},80)}
 if(!GVF.fuente&&!carrera&&!window.SOLO_CARRERA&&gvfCal(91,36.27)!=null&&gvfCal(91,36.13)!=null){GVF.fuente=1;setTimeout(()=>{try{gvfFuente()}catch(e){console.warn('granviafach fuente',e);GVF.err=String(e)}},150)}
 try{gvfAcera()}catch(e){GVF.errA=String(e)}}
setInterval(()=>{try{gvfChk()}catch(e){}},1000);
// altura de la calzada (null si esa zona aún no está)
const gvfRC=new THREE.Raycaster();gvfRC.firstHitOnly=true;
function gvfCal(x,z){let y=null;gvfRC.set(new THREE.Vector3(x,4,z),new THREE.Vector3(0,-1,0));gvfRC.far=6;for(const o of GROUND){if(!/^calzada/.test(o.name)||!o.parent)continue;let b=o.userData.bbw;if(!b){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b=o.userData.bbw=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)}if(x<b.min.x||x>b.max.x||z<b.min.z||z>b.max.z)continue;const h=gvfRC.intersectObject(o,false);if(h.length&&(y==null||h[0].point.y>y))y=h[0].point.y}return y}
let GVF_M=null;
function gvfMats(){if(GVF_M)return GVF_M;let s=43;const rn=()=>(s=(s*16807)%2147483647)/2147483647,tx=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},
  S=(o,c)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.88},c==null?{}:{color:c},o)),mo=(x,n,k,C,a,b)=>{for(let i=0;i<k;i++){x.fillStyle=C[(rn()*C.length)|0];x.beginPath();x.arc(rn()*n,rn()*n,a+rn()*(b-a),0,7);x.fill()}};
 return GVF_M={LOS:S({map:tx(256,(x,n)=>{x.fillStyle='#7f7a70';x.fillRect(0,0,n,n);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=150+rn()*26|0;x.fillStyle=`rgb(${v},${v-5},${v-14})`;x.fillRect(i*32+1,j*32+1,30,30)}for(let i=0;i<5000;i++){x.fillStyle=rn()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.08)';x.fillRect(rn()*n,rn()*n,2,2)}})}),
  BOR:S({},0xaaa598),CES:S({roughness:1,map:tx(128,(x,n)=>{x.fillStyle='#56802f';x.fillRect(0,0,n,n);mo(x,n,900,['#4a7029','#658f3a','#5b7f35','#6f7a3c'],.8,2.4)})}),
  FLO:S({map:(t=>{t.repeat.set(5,1.5);return t})(tx(128,(x,n)=>{x.fillStyle='#355a28';x.fillRect(0,0,n,n);mo(x,n,420,['#c4222e','#d93440','#a51a26','#c4222e','#3f6b2f'],2,5)}))}),BOJ:S({roughness:1,map:(t=>{t.repeat.set(4,2.5);return t})(tx(128,(x,n)=>{x.fillStyle='#55692f';x.fillRect(0,0,n,n);mo(x,n,2600,['#6b7f3d','#3d5023','#7f9148','#2f3f1b','#5f7436'],1.2,3)}))}),
  AZU:S({roughness:.42,metalness:.3},0x2f5590),NEG:S({roughness:.55,metalness:.3},0x232528),MAD:S({},0x6a5038),FOC:S({emissive:0xffe2b0,emissiveIntensity:.15,roughness:.4},0xe8e6df),ACE:S({roughness:.35,metalness:.6},0xa8abad),
  AGU:S({roughness:.08,metalness:.15},0x3f6f74),CHO:S({transparent:true,opacity:.62,depthWrite:false,roughness:.2,emissive:0x5aa8ff,emissiveIntensity:0},0xeaf6ff),
  EST:S({map:tx(512,(x,n)=>{x.fillStyle='#d9ceb6';x.fillRect(0,0,n,n);x.translate(n/2,n/2);x.fillStyle='#a8462f';for(let i=0;i<14;i++){const a=i/14*6.2832,b=.2244;x.beginPath();x.moveTo(Math.cos(a-b)*n*.5,Math.sin(a-b)*n*.5);x.lineTo(Math.cos(a)*n*.29,Math.sin(a)*n*.29);x.lineTo(Math.cos(a+b)*n*.5,Math.sin(a+b)*n*.5);x.fill()}x.setTransform(1,0,0,1,0,0);mo(x,n,6000,['rgba(255,255,255,.25)','rgba(60,30,20,.18)'],.8,2)})})}}
function gvfNoche(){let n=0;try{n=CIELO.nf||0}catch(e){}const k=THREE.MathUtils.smoothstep(n,.15,.6);GVF_M.FOC.emissiveIntensity=.15+3.2*k;GVF_M.CHO.emissiveIntensity=.8*k}
function gvfMonta(G,PARTS,CH){for(const[m,gs]of PARTS)for(let i=0;i<gs.length;i++)if(m.map&&!gs[i].attributes.uv){const p=gs[i].attributes.position,u=[];for(let k=0;k<p.count;k++)u.push((p.getX(k)+p.getZ(k))/.06,p.getY(k)/.06);gs[i].setAttribute('uv',new THREE.Float32BufferAttribute(u,2))}
 pgbJunta(G,PARTS);if(CH.length){const g=mergeGeometries(CH.map(q=>q.index?q.toNonIndexed():q)),o=new THREE.Mesh(g,new THREE.MeshBasicMaterial());o.visible=false;o.name='granvia_choque';G.add(o);o.updateMatrixWorld(true);try{colaBVH(o,false)}catch(e){}}
 G.traverse(o=>{o.userData.gvf=1;o.userData.noLote=true});scene.add(G);G.updateMatrixWorld(true)}
// farola azul de la avenida: fuste alto con brazo corto curvo
function gvfFarola(add,M,x,y,z,ry,CH){const C=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,.15,0),new THREE.Vector3(0,.262,0),new THREE.Vector3(.034,.268,0)),t=new THREE.TubeGeometry(C,window.LITE?4:7,.0014,6),l=new THREE.BoxGeometry(.017,.0028,.0062);t.rotateY(ry);t.translate(x,y,z);add(M.AZU,t);add(M.AZU,pgbCil(.0014,.0027,.152,x,y+.076,z,8));add(M.NEG,pgbCil(.0036,.004,.008,x,y+.004,z,8));
 l.translate(.041,.2675,0);l.rotateY(ry);l.translate(x,y,z);add(M.NEG,l);const f=new THREE.BoxGeometry(.013,.0007,.0046);f.translate(.041,.2658,0);f.rotateY(ry);f.translate(x,y,z);add(M.FOC,f);CH.push(pgbCaja(.006,.12,.006,x,y+.06,z))}
async function gvfBulevar(B){const t0=performance.now(),LT=!!window.LITE,M=gvfMats(),G=new THREE.Group();await tzCede();G.name='granvia_bulevar';const PARTS=new Map(),CH=[],add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)};let sd=Math.round(B[1]*977)%9973+7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const P=[];await tzCede();for(let i=1;i<B.length;i+=4){await tzCede();P.push(B.slice(i,i+4));}await tzCede();const ac=[0];await tzCede();for(let i=1;i<P.length;i++){await tzCede();ac.push(ac[i-1]+Math.hypot((P[i][0]+P[i][2]-P[i-1][0]-P[i-1][2])/2,(P[i][1]+P[i][3]-P[i-1][1]-P[i-1][3])/2));}await tzCede();const L=ac[ac.length-1];
 // punto de la mediana: s a lo largo, t de 0 (borde noroeste) a 1 (borde sureste)
 const W=(s,t)=>{let i=1;while(i<ac.length-1&&ac[i]<s)i++;const k=Math.max(0,Math.min(1,(s-ac[i-1])/(ac[i]-ac[i-1]||1))),a=P[i-1],b=P[i],q=j=>a[j]+(b[j]-a[j])*k;return[q(0)+(q(2)-q(0))*t,q(1)+(q(3)-q(1))*t]},an=s=>{const a=W(s,0),b=W(s,1);return Math.hypot(a[0]-b[0],a[1]-b[1])};
 const HC=new Map(),cal=(s,t)=>{const k=Math.round(s*200)+','+Math.round(t*8);let y=HC.get(k);if(y===undefined){const[x,z]=W(s,t);y=gvfCal(x,z);if(y==null)y=groundY(x,z);HC.set(k,y)}return y};
 const EL=.0105,banda=(s0,s1,t0_,t1,e,mat,cara,uvk)=>{const n=Math.max(1,Math.ceil((s1-s0)/.05)),nt=Math.max(1,Math.ceil((t1-t0_)/.26)),pos=[],uv=[],v=(s,t)=>{const[x,z]=W(s,t);pos.push(x,cal(s,t)+e,z);uv.push(s/uvk,t*an(s)/uvk)},pt=(s,t,y)=>{const[x,z]=W(s,t);pos.push(x,cal(s,t)+y,z);uv.push((s+t)/uvk,y/uvk)};
   const q=(a,b,c,d,f)=>{f(...a);f(...b);f(...c);f(...a);f(...c);f(...d)};
   for(let i=0;i<n;i++)for(let j=0;j<nt;j++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,c=t0_+(t1-t0_)*j/nt,d=t0_+(t1-t0_)*(j+1)/nt;q([a,c],[b,c],[b,d],[a,d],v)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(const k of['position','uv']){const A=g.attributes[k],m=A.itemSize,r=A.array;for(let i=0;i<A.count;i+=3)for(let c=0;c<m;c++){const t=r[(i+1)*m+c];r[(i+1)*m+c]=r[(i+2)*m+c];r[(i+2)*m+c]=t}}g.computeVertexNormals()}
   // bordillo alrededor
   if(cara){const borde=(A,C)=>{const l=Math.hypot(C[0]-A[0],C[1]-A[1]);return l},K=[];for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n;K.push([a,t0_,b,t0_],[a,t1,b,t1])}K.push([s0,t0_,s0,t1],[s1,t0_,s1,t1]);
     for(const[a,c,b,d]of K){const A=W(a,c),C=W(b,d),l=borde(A,C);if(l<.002)continue;const ya=cal(a,c)+e,yb=cal(b,d)+e,bx=new THREE.BoxGeometry(l+.002,cara,.0045);bx.rotateZ(Math.atan2(yb-ya,l));bx.rotateY(-Math.atan2(C[1]-A[1],C[0]-A[0]));bx.translate((A[0]+C[0])/2,(ya+yb)/2-cara/2+.0009,(A[1]+C[1])/2);add(M.BOR,bx)}}
   return g};
 // paseo enlosado: se pisa
 await tzCede();{const o=new THREE.Mesh(banda(0,L,0,1,EL,M.LOS,.02,.075),M.LOS);await tzCede();o.name='acera_granvia';await tzCede();o.receiveShadow=true;await tzCede();G.add(o);await tzCede();o.updateMatrixWorld(true);await tzCede();try{o.geometry.computeBoundsTree&&o.geometry.computeBoundsTree()}catch(e){}await tzCede();GROUND.push(o)}
 await tzCede();const BO=[],AR=[],w0=an(L/2),et=Math.min(.3,.05/w0),dir=s=>{const a=W(Math.max(0,s-.02),.5),b=W(Math.min(L,s+.02),.5);return-Math.atan2(b[1]-a[1],b[0]-a[0])};let na=0;
 await tzCede();for(const[lado,ta,tb]of[[0,.045,.045+et],[1,.955-et,.955]]){await tzCede();const paso=.4,nb=Math.max(1,Math.round((L-.06)/paso)),lb=(L-.06)/nb;
  await tzCede();for(let k=0;k<nb;k++){await tzCede();const a=.03+k*lb+.024,b=.03+(k+1)*lb-.024;if(b-a<.06)continue;add(M.CES,banda(a,b,ta,tb,EL+.0055,M.CES,.008,.05));
   // begonias rojas en el centro del arriate y bolas de boj a los lados
   const tm=(ta+tb)/2,fl=(k+lado)%3!==2,int=lado?ta+et*.26:tb-et*.26,ext=lado?tb-et*.24:ta+et*.24;
   if(fl){const n=Math.max(2,Math.round((b-a-.03)/.05));await tzCede();for(let i=0;i<n;i++){const s=a+.015+(i+.5)*(b-a-.03)/n,[x,z]=W(s,int),g=new THREE.SphereGeometry(1,LT?7:10,LT?4:5,0,6.2832,0,1.571);g.scale((b-a-.03)/n*.56,.0085,et*w0*.23);g.rotateY(dir(s));g.translate(x,cal(s,int)+EL+.005,z);add(M.FLO,g)}}
   await tzCede();for(let s=a+.016;s<b-.012;s+=.027+rn()*.006){if(rn()<.06)continue;const[x,z]=W(s,ext),r=.0082+rn()*.003;BO.push([x,cal(s,ext)+EL+.004+r*.8,z,r])}
   await tzCede();if(!fl)for(let s=a+.02;s<b-.012;s+=.034){const[x,z]=W(s,int),r=.0075+rn()*.003;BO.push([x,cal(s,int)+EL+.004+r*.8,z,r])}
   // un árbol de copa redonda por arriate y otro en columna, alternos
   await tzCede();for(const f of[.24,.74]){const s=a+(b-a)*(f+rn()*.04),[x,z]=W(s,tm),y=cal(s,tm)+EL+.003,bola=(k+(f>.5?1:0)+lado)%3!==0,c=rn();if(bola)AR.push([x,y,z,.036+rn()*.008,.135+rn()*.03,c<.12?0x9a6236:c<.5?0x4f7d2e:0x5d8a38]);else AR.push([x,y,z,.019+rn()*.004,.15+rn()*.04,0x557f35]);na++}
   await tzCede();if((k+lado)%2===0){const s=b+.024,q=lado?.93:.07;if(s<L-.02){const[x,z]=W(s,q),c=W(s,lado?1.6:-.6);gvfFarola(add,M,x,cal(s,q)+EL,z,-Math.atan2(c[1]-z,c[0]-x),CH)}}
   else{const s=(a+b)/2,q=lado?ta-.045:tb+.045,[x,z]=W(s,q),y=cal(s,q)+EL,ry=dir(s)+(lado?Math.PI:0),pz=(w,h,d,u,v,o,m)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(u,v,o);g.rotateY(ry);g.translate(x,y,z);add(m,g)};await tzCede();for(const o of[-.0055,0,.0055])pz(.046,.0014,.0042,0,.0115,o,M.MAD);await tzCede();for(const v of[.0165,.0225])pz(.046,.0042,.0014,0,v,-.0085,M.MAD);await tzCede();for(const u of[-.018,.018])pz(.002,.011,.015,u,.0055,-.001,M.NEG)}}}
 await tzCede();{const im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,LT?1:2),M.BOJ,BO.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),c=new THREE.Color();await tzCede();BO.forEach(([x,y,z,r],i)=>{m4.compose(V.set(x,y,z),q.setFromAxisAngle(S.set(0,1,0),i*1.7),S.set(r,r*.92,r));im.setMatrixAt(i,m4);im.setColorAt(i,c.setScalar(.85+rn()*.3))});await tzCede();im.receiveShadow=true;await tzCede();im.castShadow=!LT;await tzCede();im.name='granvia_boj';await tzCede();im.userData.arrB=1;await tzCede();im.userData.cha=1;await tzCede();im.computeBoundingSphere();await tzCede();im.onBeforeRender=gvfNoche;await tzCede();G.add(im)}
 await tzCede();gvfMonta(G,PARTS,CH);await tzCede();{const Q={G,ar:[]};await tzCede();GVF.GB.push(Q);await tzCede();gvfArboles(Q,AR)}await tzCede();GVF.b++;await tzCede();GVF.arb+=na;await tzCede();GVF.boj=(GVF.boj||0)+BO.length;await tzCede();GVF.msB=(GVF.msB||0)+Math.round(performance.now()-t0)}
// ---- glorieta de Hispanidade
function gvfFuente(){const cx=91,cz=36.27,R=.137,LT=!!window.LITE,M=gvfMats(),G=new THREE.Group();G.name='fuente_hispanidade';const PARTS=new Map(),CH=[],add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)};let yM=-9,ym=9;for(let i=0;i<24;i++){const a=i/24*6.2832,y=gvfCal(cx+Math.cos(a)*R,cz+Math.sin(a)*R);if(y!=null){yM=Math.max(yM,y);ym=Math.min(ym,y)}}const y0=yM+.008;
 const tb=(a,b,h,y,m,n=56)=>{const g=new THREE.CylinderGeometry(a,b,h,n);g.translate(cx,y+h/2,cz);add(m,g)};tb(R,R+.001,y0-ym+.012,ym-.012,M.BOR);{const g=new THREE.CircleGeometry(R-.007,56);g.rotateX(-Math.PI/2);g.translate(cx,y0+.0012,cz);add(M.EST,g)}
 {const t=new THREE.TorusGeometry(.08,.0055,8,56);t.rotateX(Math.PI/2);t.scale(1,1.9,1);t.translate(cx,y0+.006,cz);add(M.BOR,t);const a=new THREE.CircleGeometry(.079,48);a.rotateX(-Math.PI/2);a.translate(cx,y0+.0095,cz);add(M.AGU,a)}
 // espiral de postes con dos barandas que suben
 {const N=13,V=[],V2=[];for(let i=0;i<=N*3;i++){const t=i/(N*3),a=.6+t*5.3,r=.072-.012*t,h=.03+.092*Math.sin(t*2.5)*(.35+.65*t);V.push(new THREE.Vector3(cx+Math.cos(a)*r,y0+.01+h,cz+Math.sin(a)*r));V2.push(new THREE.Vector3(cx+Math.cos(a)*r,y0+.01+h*.62,cz+Math.sin(a)*r));if(i%3===0)add(M.ACE,pgbCil(.0009,.0011,h,cx+Math.cos(a)*r,y0+.01+h/2,cz+Math.sin(a)*r,7))}
  for(const Q of[V,V2])add(M.ACE,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q),LT?40:90,.0011,6))}
 CH.push(pgbCil(.088,.092,.12,cx,y0+.04,cz,14));
 // surtidores que suben y bajan
 {const n=LT?9:17,im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0007,.0019,1,6,1,true).translate(0,.5,0),M.CHO,n),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),D=[];for(let i=0;i<n;i++){const a=i*2.4,r=.012+.045*Math.sqrt(i/n);D.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,i])}
  im.frustumCulled=false;im.renderOrder=2;im.userData.arrB=1;im.onBeforeRender=()=>{const t=performance.now()/1000;D.forEach(([x,z,k],i)=>{const h=(k<4?.05:.024)*(.75+.25*Math.sin(t*1.7+k*.9));m4.compose(V.set(x,y0+.009,z),q,S.set(1.4,h,1.4));im.setMatrixAt(i,m4)});im.instanceMatrix.needsUpdate=true};G.add(im)}
 gvfMonta(G,PARTS,CH);GVF.GB.push({G,ar:[]})}
// ---- árboles de bola en la acera de los edificios, junto al bordillo
function gvfAcera(){if(typeof arbPon!=='function')return;for(const S of GVF_S){if(S.id==='N'||S.arb===-1||!S.hecha)continue;S.arb=-1;let L=0;for(let i=1;i<S.L.length;i++)L+=Math.hypot(S.L[i][0]-S.L[i-1][0],S.L[i][1]-S.L[i-1][1]);
  for(let s=.09;s<L-.05;s+=.185){const[x,z,tx,tz]=vblEn(S.L,s),nx=-tz,nz=tx;let c=null;for(let d=.05;d<.42;d+=.008){const m=vblSuelo(x+nx*d,z+nz*d);if(m!=null&&!/^(calzada|lineas)/.test(m)){c=d;break}}if(c==null)continue;const d=c+.028,px=x+nx*d,pz=z+nz*d,g=sueloRap(px,pz);if(g==null||pgbEdif(px,pz)>g+.012||pgbEdif(px+nx*.03,pz+nz*.03)>g+.012)continue;const u=Math.abs(Math.sin(px*53.1+pz*17.7)*1e4)%1;arbPon(px,g,pz,.03+u*.008,.115+u*.03,'fr',u<.1?0x9a6236:u<.55?0x4f7d2e:0x5d8a38);GVF.arb++}}}
// ---- fachadas (motor de vzfachadas.js, por secciones)
async function gvfCrea(S){const t0=performance.now(),b_=S.b,LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='gv_fachadas_'+S.id;
 const K=.0139,m=v=>v*K,PL=.075,HB=.1,BAY=m(3),V3=THREE.Vector3;
 const hs=(a,b,k)=>{const s=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
 let s2=91;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(f,w=128,h=128)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const grano=(x,n,a)=>{for(let i=0;i<n;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${a*(.4+r2())})`;x.fillRect(r2()*128,r2()*128,1+r2()*2,1+r2()*2)}};
 // ---- dibujo de una crujía (3 m) por una planta ----
 const muro=(x,base,junta,paso=16)=>{x.fillStyle=base;x.fillRect(0,0,128,128);if(junta){x.strokeStyle=junta;x.lineWidth=1.5;for(let y=0;y<=128;y+=paso){x.beginPath();x.moveTo(0,y);x.lineTo(128,y);x.stroke()}
   for(let y=0;y<128;y+=paso)for(let xx=((y/paso)%2)*paso*1.5;xx<128;xx+=paso*3){x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+paso);x.stroke()}}grano(x,2500,.06)};
 await tzCede();const ven=(x,X,Y,W,H,marco,cristal,pers=0,parte=true,pc='#e9e5dc')=>{x.fillStyle=marco;x.fillRect(X-3,Y-3,W+6,H+6);x.fillStyle=cristal;x.fillRect(X,Y,W,H);
  if(pers>0){x.fillStyle=pc;x.fillRect(X,Y,W,H*pers);x.fillStyle='rgba(0,0,0,.13)';for(let k=0;k<H*pers;k+=4)x.fillRect(X,Y+k,W,1)}
  if(parte){x.fillStyle=marco;x.fillRect(X+W/2-1.5,Y+H*pers,3,H*(1-pers))}x.fillStyle='rgba(255,255,255,.22)';x.fillRect(X+3,Y+H*pers+3,Math.max(2,W/2-7),3)};
 const cinta=(x,Y,H,cristal,mont)=>{x.fillStyle=cristal;x.fillRect(0,Y,128,H);x.fillStyle=mont;for(let i=0;i<=128;i+=32)x.fillRect(i-1.5,Y,3,H);x.fillRect(0,Y,128,2);x.fillRect(0,Y+H-2,128,2);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(0,Y+5,128,3)};
 // tipos: dibujo de la planta tipo, cornisa, terrazas (colores de las losas y barandilla), balcones de forja, galerías,
 // bajos (clases de bajo y colores de rótulo), toldos
 const TI={
  esq:{p:x=>{muro(x,'#b2aea7');ven(x,10,26,108,74,'#e2ded6','#4b5862',.15)},c:'#9d9a94',terr:['#e0d4bd','#f0eee8','#b9b6af'],bar:'vid',b:['tienda','tienda','portal'],r:['#b8322b','#2d4f9a','#5a5f66']},
  salmon:{p:x=>{muro(x,'#efe9de');x.fillStyle='#c8775a';x.fillRect(0,92,128,26);cinta(x,24,60,'#3e4a54','#dcd6cc')},c:'#c8775a',b:['tienda','tienda','portal'],r:['#b8322b','#b8322b','#5a5f66']},
  ofi:{p:x=>{muro(x,'#efeeea');cinta(x,30,62,'#4d5c66','#a9adb0')},c:'#d5d4cf',b:['tienda','portal','tienda'],r:['#2a9a9a']},
  gal:{p:x=>{muro(x,'#e8dec9','#d9ceb8',32);ven(x,34,30,60,66,'#f4f1ea','#56697a',.35)},c:'#d7ccb5',gal:.55,b:['tienda','tienda','portal'],r:['#2f7d4e','#2f7d4e','#e2b72a']},
  terrgris:{p:x=>{muro(x,'#8f8b85');ven(x,12,24,104,78,'#3a3d40','#3f4c55',.1)},c:'#7c7973',terr:['#cfc9bd'],bar:'negra',b:['tienda','portal','garaje'],r:['#2d4f9a','#b8322b']},
  parda:{p:x=>{muro(x,'#9d846c','#86705b');ven(x,36,28,56,70,'#e8e3d8','#4f5f6b',.4)},c:'#8a735d',balf:.5,b:['tienda','portal'],r:['#5a5f66','#2f7d4e']},
  ladr:{p:x=>{muro(x,'#b88f74','#a37e65',10);x.fillStyle='#5e4a3d';x.fillRect(16,18,96,92);ven(x,28,26,72,70,'#e9e2d5','#4d5a64',.3)},c:'#a27d64',balf:.7,b:['tienda','tienda','portal'],r:['#b8322b','#2a9a9a']},
  beige:{p:x=>{muro(x,'#d8c8aa','#c9b998',32);ven(x,36,28,56,68,'#f2eee6','#55687a',.45)},c:'#c4b393',balf:.25,b:['tienda','tienda','portal'],r:['#b8322b','#2a9a9a','#e2b72a']},
  gris:{p:x=>{muro(x,'#d8d7d2');x.fillStyle='#c3c2bd';x.fillRect(0,110,128,18);ven(x,38,30,52,62,'#7d8186','#3f4d58',.1)},c:'#bdbcb7',b:['tienda','portal','tienda'],r:['#5a5f66','#2d4f9a']},
  terrmar:{p:x=>{muro(x,'#e2d9c8');ven(x,12,24,104,78,'#efe9dc','#4a5862',.2)},c:'#8e6b53',terr:['#8e6b53'],bar:'vid',b:['tienda','portal'],r:['#2f7d4e','#b8322b']},
  terrgris2:{p:x=>{muro(x,'#d9d7d1');ven(x,14,26,100,74,'#f1f0eb','#4c5a64',.25)},c:'#c9c7c1',terr:['#f2f1ec'],bar:'blanca',b:['tienda','portal'],r:['#2d4f9a','#5a5f66']},
  piedra:{p:x=>{muro(x,'#c8b596','#b3a080');ven(x,38,26,52,72,'#efe8d8','#506270',.4)},c:'#b3a080',balf:.35,b:['tienda','portal'],r:['#b8322b','#5a5f66']},
  blancobal:{p:x=>{muro(x,'#e8e7e2');ven(x,20,26,88,74,'#f4f3ef','#4f5d68',.3)},c:'#d6d5d0',terr:['#f3f2ee'],bar:'vid',b:['tienda','tienda','portal'],r:['#2a9a9a','#e2b72a']},
  clasico:{p:x=>{muro(x,'#e1d3b8','#d2c3a6');x.fillStyle='#d4c4a6';x.fillRect(0,0,10,128);x.fillRect(118,0,10,128);x.fillStyle='#efe5d0';x.fillRect(32,18,64,86);
    ven(x,38,24,52,72,'#f5f1e8','#4d6070',.35);x.fillStyle='#cfc0a2';x.fillRect(30,100,68,6)},c:'#cdbd9d',balf:.3,b:['tienda','tienda','portal'],r:['#b8322b'],toldo:'#b8322b'},
  modlamas:{p:x=>{muro(x,'#efece5');ven(x,14,26,100,74,'#f6f4ef','#4b5964',.2)},c:'#dedbd3',terr:['#f5f3ee'],bar:'vid',lamas:1,b:['tienda','tienda','portal'],r:['#c4161c']},
  eci:{p:x=>muro(x,'#bab8b2','#a9a7a1',64),c:'#a5a39d',eci:1,b:['eci'],r:['#5a5f66']},
  modbl:{p:x=>{muro(x,'#ebeae5','#dddcd6',42);ven(x,18,16,34,96,'#3b4045','#4a5c68',0,false);ven(x,76,16,34,96,'#3b4045','#4a5c68',0,false)},c:'#d8d7d1',b:['tienda','portal'],r:['#5a5f66']},
  rosa:{p:x=>{muro(x,'#cf8f85');ven(x,38,28,52,66,'#f3efe8','#4f5f6a',.3);x.fillStyle='#e9e1d6';x.fillRect(0,118,128,10)},c:'#e9e1d6',gal1:1,b:['tienda','tienda'],r:['#2f7d4e','#b8322b'],toldo:'#2f7d4e'},
  cristal:{p:x=>{x.fillStyle='#f2f2ef';x.fillRect(0,0,128,128);x.fillStyle='#3e5662';x.fillRect(10,10,108,108);x.strokeStyle='#e9e9e6';x.lineWidth=4;x.strokeRect(10,10,108,108);
    x.beginPath();x.moveTo(64,10);x.lineTo(64,118);x.stroke();x.strokeStyle='#c0392b';x.lineWidth=3;x.strokeRect(14,14,40,40);x.fillStyle='rgba(255,255,255,.15)';x.fillRect(16,60,100,4)},c:'#f2f2ef',b:['garaje','tienda'],r:['#c0392b']},
  terrtost:{p:x=>{muro(x,'#b49a80');ven(x,14,26,100,74,'#e6ddd0','#4a5660',.2)},c:'#9c8470',terr:['#a39a90','#c7b59c'],bar:'blanca',b:['tienda','tienda','portal'],r:['#2d4f9a','#b8322b']},
  mirgris:{p:x=>{muro(x,'#cfcac2','#bdb8af',24);ven(x,36,30,56,64,'#f2f1ec','#4f6270',.3)},c:'#bdb8af',gal:.75,b:['tienda','tienda','portal'],r:['#b8322b','#b8322b','#5a5f66']},
  mirbeige:{p:x=>{muro(x,'#d8c6a6','#c6b392',24);ven(x,36,30,56,64,'#f2eee6','#55687a',.35)},c:'#c6b392',gal:.5,b:['tienda','portal'],r:['#e2b72a','#5a5f66']},
  beigevid:{p:x=>{muro(x,'#d6c4a4','#c4b292',32);ven(x,24,26,80,72,'#f0ebe2','#55687a',.25)},c:'#c4b292',terr:['#e3d6bd'],bar:'vid',b:['tienda','tienda','portal'],r:['#2563a8','#2563a8','#5a5f66']},
  piedrarosa:{p:x=>{muro(x,'#d7bfae','#c6ad9b');ven(x,22,26,84,72,'#f1ece4','#4f5d68',.25)},c:'#c6ad9b',terr:['#e8dccf'],bar:'vid',b:['tienda','portal'],r:['#3b3f44']},
  salmonreg:{p:x=>{muro(x,'#bf907c');x.fillStyle='#ccA08c';x.fillRect(0,112,128,6);ven(x,38,28,52,68,'#f2eee6','#4f5f6a',.35)},c:'#a9796a',balf:.45,b:['tienda','tienda','portal'],r:['#3aa04a']},
  granmod:{p:x=>{muro(x,'#a19c93','#8b867e',42);ven(x,16,22,96,76,'#43484d','#4a5d6b',.05)},c:'#8b867e',b:['tienda','tienda','portal'],r:['#2563a8','#2f7d4e']},
  blancorojo:{p:x=>{muro(x,'#efede8');x.fillStyle='#c4523e';x.fillRect(0,26,22,74);x.fillRect(106,26,22,74);ven(x,34,26,60,72,'#f4f3ef','#4f5d68',.3)},c:'#e2e0da',balf:.6,b:['tienda','portal'],r:['#3b3f44']},
  granitogal:{p:x=>TI.granito.p(x),c:'#958a77',gal:.6,b:['tienda','portal'],r:['#b8322b']},
  granito:{p:x=>{muro(x,'#a99d89','#8f8472');for(let i=0;i<40;i++){const g=150+r2()*30|0;x.fillStyle=`rgba(${g},${g-6},${g-16},.25)`;x.fillRect((r2()*5|0)*32,(r2()*8|0)*16,30,14)}
    x.fillStyle='#cfc6b4';x.fillRect(32,20,64,86);ven(x,38,26,52,74,'#e6e0d4','#3e4a52',.3,true,'#7b5a3e')},c:'#958a77',balf:.8,b:['madera','tienda','tienda'],r:['#e2b72a','#2f7d4e','#b8322b']}};

 await tzCede();Object.assign(TI,{
  clasico2:{p:x=>{muro(x,'#d6ccb8','#c6bba5');x.fillStyle='#c9bea8';x.fillRect(0,0,12,128);x.fillRect(116,0,12,128);x.fillStyle='#e6decd';x.fillRect(24,16,80,94);ven(x,32,24,64,76,'#f3efe5','#4d6070',.25);x.fillStyle='#b9ad95';x.fillRect(20,104,88,7)},c:'#b9ad95',balf:.4,b:['tienda','tienda','portal'],r:['#2b2b2e','#5a5f66']},
  blancoliso:{p:x=>{muro(x,'#e6e4dc','#d8d5cb',64);x.fillStyle='#f2f0ea';x.fillRect(0,96,128,8);ven(x,20,34,88,52,'#f6f4ee','#54656f',.35)},c:'#d5d2c8',b:['tienda','portal','tienda'],r:['#5a5f66','#2b2b2e']},
  grantot:{p:x=>{muro(x,'#8f8676','#7a7263',16);x.fillStyle='#a1988a';x.fillRect(26,20,76,88);ven(x,34,27,60,72,'#ded8cb','#3e4a52',.4)},c:'#7f7768',balf:.65,b:['tienda','portal','tienda'],r:['#3b3f44','#8f2f26']},
  granart:{p:x=>{muro(x,'#b7a283','#a48f70',21);x.fillStyle='#c6b395';x.fillRect(28,18,72,90);ven(x,36,25,56,74,'#f0eade','#4b5a64',.4)},c:'#a08b6c',balf:.18,b:['tienda','tienda','portal'],r:['#b8322b','#2b2b2e']},
  grisazul:{p:x=>{muro(x,'#a5abb0','#979da3',64);ven(x,12,30,104,56,'#eceeed','#4a6076',.2)},c:'#8f959a',balp:[7,'#8b8a86'],b:['tienda','tienda','portal'],r:['#2b2b2e']},
  hormigon:{p:x=>{muro(x,'#94918b');for(let i=0;i<128;i+=8){x.fillStyle='rgba(0,0,0,.07)';x.fillRect(i,0,3,128)}ven(x,22,38,84,46,'#2f3236','#31465a',.1)},c:'#7d7a75',balp:[6,'#87847e'],b:['tienda','portal'],r:['#2d4f9a','#2b2b2e']},
  miracris:{p:x=>{muro(x,'#ab9a87','#998875',32);ven(x,14,26,100,68,'#f1f0ec','#54697a',.15)},c:'#998875',gal:.95,b:['tienda','portal'],r:['#8a6a10','#2b2b2e']},
  bandroja:{p:x=>{muro(x,'#5a322b');ven(x,8,22,112,74,'#d9d6cf','#3d5266',.1)},c:'#c9c6be',terr:['#d3d1ca'],bar:'peto',peto:'#d9d7d0',b:['tienda'],r:['#e8e6e0','#e2b72a']},
  cubos:{p:x=>{muro(x,'#a39f98');x.fillStyle='#837f79';x.beginPath();x.moveTo(0,0);x.lineTo(128,0);x.lineTo(0,46);x.fill();x.fillStyle='#b8b4ad';x.fillRect(78,24,50,104);ven(x,14,36,56,70,'#54514d','#4c5d68',.2)},c:'#8f8b85',b:['garaje','tienda'],r:['#3b3f44']},
  bandmarr:{p:x=>{muro(x,'#dddbd5');x.fillStyle='#7c4a35';x.fillRect(0,36,128,54);ven(x,18,38,92,50,'#e9e7e1','#42525d',.1)},c:'#cfcdc7',b:['tienda','portal'],r:['#5a5f66']},
  amarpiedra:{p:x=>{muro(x,'#bfa978','#ab9565',21);ven(x,34,28,60,66,'#f2ead6','#4f5f6a',.4)},c:'#a9935f',gal:.45,balf:.2,b:['tienda','tienda','portal'],r:['#2563a8','#2b2b2e']},
  rosagal:{p:x=>{muro(x,'#b3948a');for(let i=0;i<260;i++){x.fillStyle=r2()<.5?'#c9ada3':'#99786d';x.fillRect(r2()*128,r2()*128,7,3)}ven(x,32,30,64,60,'#f3efe8','#54656f',.35)},c:'#c0483b',gal:.6,balf:.3,b:['tienda','portal','tienda'],r:['#2b2b2e','#efeee9']},
  bandundul:{p:x=>{muro(x,'#e9e8e4');x.fillStyle='#6d6f70';x.fillRect(0,34,128,54);ven(x,20,36,88,50,'#f4f4f1','#4a5f6d',.2)},c:'#dbdad5',balp:[3,'#eceae5'],b:['tienda','tienda','portal'],r:['#c4161c','#2563a8']},
  blancogal:{p:x=>{muro(x,'#e8e6df','#dad7ce',42);ven(x,30,28,68,68,'#f8f7f2','#56697a',.3)},c:'#d8d5cc',gal:.7,balf:.3,b:['tienda','tienda','portal'],r:['#2563a8','#b8322b']},
  naranja:{p:x=>{muro(x,'#c98a66');x.fillStyle='#e3d3b9';x.fillRect(0,0,34,128);ven(x,48,30,60,64,'#f2ede3','#4f5f6a',.35)},c:'#b3704e',balf:.5,b:['tienda','tienda'],r:['#2b2b2e','#c4161c']},
  granbal:{p:x=>{muro(x,'#b0aba1','#9e998f',64);x.fillStyle='rgba(60,58,54,.12)';for(let i=0;i<5;i++)x.fillRect(r2()*128,0,3+r2()*8,128);ven(x,30,28,68,66,'#efece4','#4e5d67',.45)},c:'#98938a',balf:.55,b:['tienda','tienda','portal'],r:['#c4161c','#7a2a22','#2b2b2e']},
  corona:{p:x=>{muro(x,'#cdc3b4');x.fillStyle='#a4674f';x.fillRect(0,112,128,16);ven(x,16,28,96,74,'#f2efe8','#4a5a64',.25)},c:'#bdb2a2',terr:['#a4674f'],bar:'blanca',b:['tienda'],r:['#e2b72a','#2563a8']},
  negbandas:{p:x=>{muro(x,'#2b2927');ven(x,10,22,108,80,'#5d5a55','#27333c',.05)},c:'#cfcdc6',terr:['#c9c7c0'],bar:'peto',peto:'#dddbd4',b:['tienda','tienda','portal'],r:['#2b2b2e','#8a6a10','#c4161c']},
  blancop:{p:x=>{muro(x,'#d9d7d0','#cbc8c0',42);ven(x,24,32,80,56,'#efede7','#4b5d69',.25)},c:'#c4c1b9',gal:.5,b:['tienda','portal','garaje'],r:['#8a3f33','#c4161c']},
  bandas135:{p:x=>{muro(x,'#c6beb1');for(let i=0;i<128;i+=16){x.fillStyle='rgba(0,0,0,.05)';x.fillRect(i,0,2,128)}x.fillStyle='#4a2d27';x.fillRect(0,34,128,56);cinta(x,36,50,'#44525c','#d9d3c8')},c:'#b5ad9f',terr:['#beb6a8'],bar:'peto',peto:'#cbc4b7',b:['tienda','tienda'],r:['#2563a8','#c4161c']},
  grisven:{p:x=>{muro(x,'#b9b2a6','#a8a195',64);cinta(x,30,58,'#55656f','#f0ede6')},c:'#a59e92',b:['portal','garaje','tienda'],r:['#2b2b2e']},
  rosamarr:{p:x=>{muro(x,'#cfb09a','#c2a28b',64);ven(x,24,32,80,54,'#dcd3c6','#3f505c',.15)},c:'#4d5a57',balp:[3,'#8f6459'],b:['tienda','tienda','tienda','portal'],r:['#c4161c','#2b2b2e']},
  blancoterr:{p:x=>{muro(x,'#d8d6cf','#cac7bf',42);ven(x,26,36,76,48,'#4c4a46','#4a5a62',.15)},c:'#c2bfb7',balp:[3,'#d3bfa9'],b:['tienda','portal'],r:['#2563a8','#5a5f66']},
  ladrojo:{p:x=>{muro(x,'#9b5a45','#8a4d3a',8);cinta(x,34,54,'#48565f','#e3ddd2')},c:'#84462f',balf:.15,b:['tienda','tienda','portal'],r:['#2f7d4e','#2b2b2e']},
  ocre:{p:x=>{muro(x,'#c4a25a');ven(x,34,34,60,54,'#f1ecdf','#4f5f6a',.3)},c:'#8f7a4a',balf:.6,b:['tienda','portal'],r:['#b8322b']},
  terracota:{p:x=>{muro(x,'#cf7a5b');x.fillStyle='#e9ddcd';x.fillRect(28,22,72,82);ven(x,36,28,56,68,'#f6f2ea','#4f6070',.35)},c:'#b9b1a4',balp:[4,'#e6e2d9'],b:['tienda','tienda','portal'],r:['#2b2b2e','#8a6a10']},
  rosapal:{p:x=>{muro(x,'#dcaea0');x.fillStyle='#ece3d8';x.fillRect(30,24,68,80);ven(x,38,30,52,66,'#f6f3ec','#52636e',.35)},c:'#c99585',balf:.35,b:['tienda','portal'],r:['#2b2b2e']},
  beigeesq:{p:x=>{muro(x,'#dcc9ae','#cfbb9f',64);ven(x,30,34,68,54,'#f2eee5','#50636f',.25)},c:'#c8b497',balf:.12,b:['tienda','tienda','portal'],r:['#2563a8','#c4161c']},
  grisesq:{p:x=>{muro(x,'#bdb9b0','#aca89f',64);ven(x,24,34,80,54,'#f0eee8','#465a6b',.3)},c:'#a39f96',balp:[3,'#c9c5bb'],b:['tienda','tienda','portal'],r:['#c4161c','#2b2b2e']},
  granviejo:{p:x=>{muro(x,'#968c79','#807764',16);x.fillStyle='#b0a693';x.fillRect(30,18,68,92);ven(x,38,26,52,76,'#e6e0d4','#3e4a52',.3)},c:'#857c69',balf:.5,b:['madera','tienda'],r:['#2b2b2e']},
  // Teis (teis.js): ladrillo rojo con cantos de forjado grises, blanco a bandas de ladrillo, ladrillo ocre y blanco con machones de ladrillo claro
  ladbandas:{p:x=>{muro(x,'#a8452f','#963b28',8);x.fillStyle='#b9b2a8';x.fillRect(0,116,128,12);ven(x,30,36,68,48,'#f3f1ec','#4d5e6a',.35)},c:'#a59e94',b:['tienda','tienda','portal'],r:['#efece6','#8f2f26','#2563a8']},
  blancolad:{p:x=>{muro(x,'#efeeea');x.fillStyle='#a5573f';x.fillRect(0,92,128,26);ven(x,20,28,88,56,'#f7f6f2','#4f606c',.3)},c:'#9c4f38',gal:.3,b:['tienda','tienda','portal'],r:['#5b3b8c','#2b2b2e','#2563a8']},
  ladocre:{p:x=>{muro(x,'#a9834f','#8d6b3e',7);ven(x,16,32,96,52,'#e9ebe8','#55707e',.2)},c:'#6f5a3d',b:['tienda','tienda','portal'],r:['#2b2b2e','#3f5a2c']},
  blancopil:{p:x=>{muro(x,'#ecebe7','#dcdad4',32);x.fillStyle='#c9ad93';x.fillRect(0,0,14,128);x.fillRect(114,0,14,128);ven(x,34,34,60,48,'#f7f6f3','#52636e',.35)},c:'#c3a78d',b:['tienda','tienda','portal'],r:['#2563a8','#3b3f44','#b8322b'],toldo:'#5a4a40'},
  blanco4:{p:x=>{muro(x,'#edebe5');ven(x,34,34,60,56,'#c9c6bf','#4c5b66',.3);x.fillStyle='#d9d6ce';x.fillRect(0,118,128,10)},c:'#c96a45',b:['tienda','portal'],r:['#5a5f66','#2563a8']}});
 await tzCede();const USA=new Set([...S.E,...S.O].map(f=>f[2]));await tzCede();for(const k in TI){await tzCede();if(!USA.has(k)&&k!=='granito'&&k!=='eci')delete TI[k];}
 await tzCede();const MAT={},PO=f=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f});
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 await tzCede();for(const k in TI){await tzCede();MAT[k]=new THREE.MeshStandardMaterial({map:lienzo(TI[k].p),roughness:.82});MAT[k+'_c']=M(TI[k].c)}
 await tzCede();MAT.eci2=new THREE.MeshStandardMaterial({map:lienzo(x=>{TI.eci.p(x);x.fillStyle='#3d4650';x.fillRect(54,0,20,128);x.fillStyle='#8f949a';x.fillRect(52,0,2,128);x.fillRect(74,0,2,128)}),roughness:.8});
 // bajos: 3 m de ancho por 4 m de alto
 const BJ={};const bajo=(kind,col,base)=>{const key=kind+col+base;if(BJ[key])return BJ[key];
  const t=lienzo(x=>{x.fillStyle=base;x.fillRect(0,0,128,128);x.fillStyle='#6f6a62';x.fillRect(0,118,128,10);grano(x,1500,.06);
   if(kind==='tienda'){x.fillStyle=col;x.fillRect(0,10,128,22);x.fillStyle='rgba(255,255,255,.75)';x.fillRect(22,18,40+r2()*40,6);x.fillStyle='#2d3338';x.fillRect(8,38,112,80);x.fillStyle='#5f7a88';x.fillRect(12,42,104,76);
    x.fillStyle='rgba(255,255,255,.18)';x.fillRect(16,46,28,68);x.fillStyle='#2d3338';x.fillRect(74,42,3,76)}
   else if(kind==='portal'){x.fillStyle='#bfc3c4';x.fillRect(34,24,60,94);x.fillStyle='#46525a';x.fillRect(40,30,48,88);x.fillStyle='#d9dcdc';x.fillRect(62,30,4,88);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(44,34,14,80)}
   else if(kind==='garaje'){x.fillStyle='#d9d8d4';x.fillRect(10,26,108,92);x.fillStyle='rgba(0,0,0,.1)';for(let y=26;y<118;y+=7)x.fillRect(10,y,108,1.5)}
   else if(kind==='madera'){x.fillStyle='#cfc6b4';x.fillRect(32,14,64,104);x.fillStyle='#6b4428';x.fillRect(40,22,48,96);x.fillStyle='#57361f';x.fillRect(63,22,2,96);x.fillRect(44,30,16,30);x.fillRect(68,30,16,30);x.fillRect(44,70,16,40);x.fillRect(68,70,16,40)}
   else if(kind==='eci'){x.fillStyle='#2b3036';x.fillRect(0,40,128,78);x.fillStyle='#43525c';x.fillRect(4,44,120,74);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(10,48,34,66);x.fillStyle='#2b3036';for(let i=0;i<128;i+=42)x.fillRect(i,44,3,74)}});
  return BJ[key]=new THREE.MeshStandardMaterial({map:t,roughness:.8})};
 await tzCede();const CARTEL=new THREE.MeshStandardMaterial({roughness:.6,map:lienzo(x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#7fb6d1');g.addColorStop(.6,'#e9d7a8');g.addColorStop(1,'#c99a63');x.fillStyle=g;x.fillRect(0,0,256,128);
   x.fillStyle='#f4efe4';x.beginPath();x.arc(190,40,18,0,7);x.fill();x.fillStyle='#2d5d73';x.beginPath();x.moveTo(0,80);for(let i=0;i<=256;i+=16)x.lineTo(i,74+Math.sin(i/20)*5);x.lineTo(256,128);x.lineTo(0,128);x.fill();
   x.fillStyle='#1d1f22';x.fillRect(0,0,256,5);x.fillRect(0,123,256,5);x.fillRect(0,0,5,128);x.fillRect(251,0,5,128);x.fillStyle='#ffffff';x.fillRect(20,18,90,10);x.fillRect(20,34,60,6)},256,128)});
 const LAMAS=new THREE.MeshStandardMaterial({roughness:.8,map:lienzo(x=>{x.fillStyle='#6e4a30';x.fillRect(0,0,128,128);for(let i=0;i<128;i+=8){x.fillStyle=`rgb(${120+r2()*25|0},${80+r2()*15|0},${50+r2()*10|0})`;x.fillRect(i,0,6,128)}grano(x,2000,.08)})});
 await tzCede();const GALT=new THREE.MeshStandardMaterial({roughness:.4,metalness:.1,map:lienzo(x=>{x.fillStyle='#f4f3ef';x.fillRect(0,0,128,128);x.fillStyle='#5b7183';for(let i=0;i<3;i++)x.fillRect(8+i*40,14,32,82);
   x.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<3;i++)x.fillRect(12+i*40,18,8,74);x.fillStyle='#e6e4de';x.fillRect(0,100,128,28)})});
 const barras=lienzo(x=>{x.clearRect(0,0,256,128);x.fillStyle='#1b1c1e';x.fillRect(0,0,256,10);x.fillRect(0,116,256,12);for(let i=0;i<=12;i++)x.fillRect(i*250/12,0,6,128);x.strokeStyle='#1b1c1e';x.lineWidth=4;for(let i=0;i<12;i++){const c=(i+.5)*250/12+3;x.beginPath();x.arc(c,86,8,0,7);x.stroke()}},256,128);
 const BAR=new THREE.MeshStandardMaterial({map:barras,alphaTest:.5,side:THREE.DoubleSide,metalness:.5,roughness:.5});
 await tzCede();const VID=M(0x7f9cad,{metalness:.4,roughness:.15,transparent:true,opacity:.5}),BLAN=M(0xf3f2ee,{roughness:.6}),GRAC=M(0xc3beb2,{roughness:.88}),GRISO=M(0x5c6064,{roughness:.7}),
  ACE=M(0x8c9196,{metalness:.5,roughness:.4});
 const LOSA={};const losa=c=>LOSA[c]||(LOSA[c]=M(c,{roughness:.8}));const TOLDO={};const toldo=c=>TOLDO[c]||(TOLDO[c]=M(c,{roughness:.7,side:THREE.DoubleSide}));
 // ---- piezas ----
 const PARTS=new Map();const prep=g=>{g=g.index?g.toNonIndexed():g.clone();if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0)=>{const g=prep(geo);if(ry)g.rotateY(ry);g.translate(x,y,z);if(!PARTS.has(mat))PARTS.set(mat,[]);PARTS.get(mat).push(g)};
 await tzCede();const cub=(a,b,c,rep)=>{const g=new THREE.BoxGeometry(a,b,c);if(rep){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rep[0],uv.getY(i)*rep[1])}return g};
 // w: punto de la pared y su normal hacia la calle; u a lo largo de la pared, v hacia fuera
 const pos=(w,u,v)=>[w.x+w.nz*u+w.nx*v,w.z-w.nx*u+w.nz*v];
 const caja=(w,a,b,c,mat,u,v,y,rep)=>{const[X,Z]=pos(w,u,v);add(cub(a,b,c,rep),mat,X,y,Z,Math.atan2(w.nx,w.nz))};
 // ---- paredes del catastro con rayos ----
 const ED=[];await tzCede();await tzPara(scene,o=>{if(!o.isMesh||!/^edificios/.test(o.name)||!o.visible)return;const bb=o.userData.bbvz;if(bb&&bb.max.x>b_[0]&&bb.min.x<b_[2]&&bb.max.z>b_[1]&&bb.min.z<b_[3])ED.push(o)});
 const rc=new THREE.Raycaster();await tzCede();rc.firstHitOnly=true;const nm=new THREE.Matrix3();
 const pared=(x,y,z,dx,dz,far)=>{rc.set(new V3(x,y,z),new V3(dx,0,dz));rc.far=far;const h=rc.intersectObjects(ED,false);if(!h.length||!h[0].face)return null;const q=h[0];
  nm.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nm);n.y=0;if(n.lengthSq()<1e-6)return null;n.normalize();if(n.x*dx+n.z*dz>-.3)return null;
  return{x:q.point.x,z:q.point.z,d:q.distance,nx:n.x,nz:n.z,o:q.object}};
 // altura del bloque: con las mallas del juego en ese punto (paredes y tejados), y si no, con la del propio bloque
 const techo=(o,x,z)=>{try{const ms=repMallas(x,z);if(ms&&ms.length){const v=repAltura(x,z,ms);if(v>0)return v}}catch(e){}
  rc.set(new V3(x,9,z),new V3(0,-1,0));rc.far=12;const h=rc.intersectObject(o,false);return h.length?h[0].point.y:null};
 // altura de la acera delante de la pared, con las mallas de suelo (sueloRap da aquí la de la casa)
 await tzCede();const SUE=GROUND.filter(o=>o.parent),dn=new V3(0,-1,0);
 const suelo=(x,z,y)=>{rc.set(new V3(x,y+.3,z),dn);rc.far=3;let b=null;for(const q of rc.intersectObjects(SUE,false))if(b==null||q.point.y>b)b=q.point.y;return b};
 const N={},alt={},fallo={},BAYS=[];let nb=0;
 await tzCede();for(const[FL,lado]of[[S.E,1],[S.O,-1]]){await tzCede();for(const f of FL){await tzCede();const T=TI[f[2]];let col=0;
  await tzCede();for(let s=f[0]+BAY/2;s<f[1];s+=BAY,col++){const[x,z,tx,tz]=vblEn(S.L,s),nx0=tz*lado,nz0=-tx*lado,yc=sueloRap(x,z);if(yc==null)continue;
   let w=pared(x-nx0*.02,yc+.05,z-nz0*.02,nx0,nz0,.6);if(!w||Math.abs(w.nx*tx+w.nz*tz)>.5)continue;
   let top=techo(w.o,w.x-w.nx*m(1.5),w.z-w.nz*m(1.5));if(top==null){fallo.techo=(fallo.techo||0)+1;continue}
   const ya=suelo(w.x+w.nx*m(1),w.z+w.nz*m(1),top); let y0=ya==null||ya>yc+.03?yc+.004:ya,H=top-y0,hb=HB;
   // zócalo comercial bajo con la torre retranqueada detrás: se viste el zócalo y la fachada sube desde su azotea
   if(H<HB+PL*1.3&&H>.04){const w2=pared(x-nx0*.02,yc+.25,z-nz0*.02,nx0,nz0,.95),t2=w2&&Math.abs(w2.nx*tx+w2.nz*tz)<.5?techo(w2.o,w2.x-w2.nx*m(1.5),w2.z-w2.nz*m(1.5)):null;
    if(t2!=null&&t2>top+.15){caja(w,BAY*1.04,H,m(.3),bajo('tienda',T.r[col%T.r.length],T.c),0,m(.15),y0+H/2);caja(w,BAY*1.06,.008,m(.6),MAT[f[2]+'_c'],0,m(.3),top+.002);w=w2;y0=top-.003;top=t2;H=top-y0;hb=0}}
   if(H<hb+PL*.8||H>1.4){fallo[f[2]]=(fallo[f[2]]||0)+1;continue}
   const n=Math.max(1,Math.round((H-hb)/PL)),fl=(H-hb)/n,r=k=>hs(w.x,w.z,k),ry=Math.atan2(w.nx,w.nz),A=BAY*1.04,fo=m(.3);
   // bajo
   const kind=T.b[(r(1)*T.b.length)|0],colr=T.r[(r(2)*T.r.length)|0];
   if(hb)caja(w,A,hb+.01,fo,bajo(kind,colr,f[2]==='eci'?'#a9a7a1':(TI[f[2]].c)),0,fo/2,y0+hb/2-.005);
   // plantas
   caja(w,A,H-hb,fo,f[2]==='eci'&&col%4===2?MAT.eci2:MAT[f[2]],0,fo/2,y0+hb+(H-hb)/2,[1,n]);
   // cornisa
   caja(w,A+m(.1),.006,m(.55),MAT[f[2]+'_c'],0,m(.27),top+.003);
   if(T.terr){for(let k=1;k<=n;k++){const yy=y0+hb+fl*(k-1);caja(w,A,.012,m(1.35),losa(T.terr[(k-1)%T.terr.length]),0,m(.67),yy+.006);
     if(!LT||k%2){const yb=yy+.012+.012;if(T.bar==='vid')caja(w,A,.024,m(.05),VID,0,m(1.3),yb);else if(T.bar==='peto')caja(w,A,.03,m(.12),losa(T.peto),0,m(1.29),yb+.001);else if(T.bar==='blanca')caja(w,A,.022,m(.08),BLAN,0,m(1.3),yb);else caja(w,A,.024,m(.04),BAR,0,m(1.3),yb)}}}
   if(T.balp&&col%T.balp[0]===T.balp[0]-1){const L=losa(T.balp[1]);for(let k=1;k<=n;k++){const yy=y0+hb+fl*(k-1);caja(w,A*.98,.01,m(1.15),L,0,m(.57),yy+.005);caja(w,A*.98,.028,m(.12),L,0,m(1.1),yy+.022);for(const u of[-1,1])caja(w,m(.12),.028,m(1),L,u*(A*.49-m(.06)),m(.6),yy+.022)}}
   if(T.balf){for(let k=1;k<n;k++){if(r(20+k)>T.balf)continue;const yy=y0+hb+fl*(k-1);caja(w,m(1.8),.005,m(.6),GRAC,0,m(.45),yy+.0025);if(!LT)caja(w,m(1.8),.024,m(.03),BAR,0,m(.74),yy+.017)}}
   if(T.gal&&hs(f[0]*lado,col>>1,7)<T.gal&&n>2){const hh=fl*(n-1)-.004;caja(w,m(2.4),hh,m(.85),GALT,0,m(.55),y0+hb+fl*.5+hh/2+.002,[1,n-1]);N.galerias=(N.galerias||0)+1}
   if(T.gal1&&n>1)caja(w,m(2.6),fl*.9,m(.8),GALT,0,m(.55),y0+hb+fl*.45);
   if(T.lamas&&n>2)caja(w,A,fl*2-.002,m(.15),LAMAS,0,fo+m(.07),y0+hb+fl,[1,2]);
   if(T.toldo&&kind==='tienda'&&!LT){const g=cub(A*.92,.004,m(1.3));g.rotateX(-.35);const[X,Z]=pos(w,0,fo+m(.6));add(g,toldo(T.toldo),X,y0+hb*.78,Z,ry)}
   if(T.eci){caja(w,A,.01,m(2.6),GRISO,0,m(1.3),y0+hb*.98);if(col%6===3)caja(w,BAY*.9,hb*.5,m(.12),CARTEL,0,fo+m(.06),y0+hb*.45)}
   BAYS.push({w,A,y0,top});{const kk=(lado>0?'n_':'s_')+f[2];N[kk]=(N[kk]||0)+1}alt[f[2]]=Math.max(alt[f[2]]||0,n+1);nb++}}}
 // ---- juntar por material ----
 await tzCede();for(const[mat,gs]of PARTS){await tzCede();if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name='gv_fachadas';mm.castShadow=!LT&&mat!==VID;mm.receiveShadow=true;G.add(mm)}
 // ---- lo que el catastro tenía pegado a estas fachadas (galerías, aletas y vuelos de piezas_N y de los bloques) se quita,
 // triángulo a triángulo, solo por encima de los bajos y solo delante de cada crujía vestida
 await tzCede();const CEL=new Map(),ck=(x,z)=>Math.floor(x/.05)+','+Math.floor(z/.05);
 await tzCede();for(const B of BAYS){await tzCede();const r=B.A/2+m(3);await tzCede();for(let x=B.w.x-r;x<=B.w.x+r+.05;x+=.05){await tzCede();for(let z=B.w.z-r;z<=B.w.z+r+.05;z+=.05){const k=ck(x,z);if(!CEL.has(k))CEL.set(k,new Set());CEL.get(k).add(B)}}}
 await tzCede();const quita=async(raiz=scene)=>{let n=0;await tzPara(raiz,o=>{if(!o.isMesh||o.isInstancedMesh)return;const pz=/^piezas_\d+$/.test(o.name);if(!pz&&!/^edificios/.test(o.name))return;
   const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;const kq='gvq'+S.id;if(o.userData[kq]===g.id)return;o.userData[kq]=g.id;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   if(bb.max.x<b_[0]||bb.min.x>b_[2]||bb.max.z<b_[1]||bb.min.z>b_[3])return;const e=o.matrixWorld.elements,cnt=I?I.count:P.count,ix=j=>I?I.getX(j):j,vmin=pz?-m(2):m(.5);let ch=false;
   const Q=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],vmax=pz?m(3.6):m(2.6);
   for(const t of fluTris(o,b_[0],b_[1],b_[2],b_[3])){const c=Q[3];c[0]=c[1]=c[2]=0;for(let k=0;k<3;k++){const v=ix(t+k),x=P.getX(v),y=P.getY(v),z=P.getZ(v),q=Q[k];q[0]=e[0]*x+e[4]*y+e[8]*z+e[12];q[1]=e[1]*x+e[5]*y+e[9]*z+e[13];q[2]=e[2]*x+e[6]*y+e[10]*z+e[14];c[0]+=q[0]/3;c[1]+=q[1]/3;c[2]+=q[2]/3}
    // dentro si el centro o alguna esquina cae delante de una crujía vestida (las placas largas cruzan varias)
    let den=false;for(let j=3;j>=0&&!den;j--){const[cx,cy,cz]=Q[j];const L=CEL.get(ck(cx,cz));if(!L)continue;
     for(const B of L){const dx=cx-B.w.x,dz=cz-B.w.z,u=dx*B.w.nz-dz*B.w.nx,v=dx*B.w.nx+dz*B.w.nz;if(Math.abs(u)<B.A/2+m(.3)&&v>vmin&&v<vmax&&cy>B.y0+HB*.75&&cy<B.top+.08){den=true;break}}}
    if(!den)continue;if(I){const a=I.getX(t);if(I.getX(t+1)===a&&I.getX(t+2)===a)continue;I.setX(t+1,a);I.setX(t+2,a)}else{if(P.getX(t+1)===P.getX(t)&&P.getZ(t+1)===P.getZ(t)&&P.getX(t+2)===P.getX(t))continue;for(let k=1;k<3;k++)P.setXYZ(t+k,P.getX(t),P.getY(t),P.getZ(t))}ch=true;n++}
   if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;g.computeBoundingSphere();if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});
  // y las cajas en instancias pegadas a la fachada (galerías, aletas y balcones genéricos): a escala cero
  const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
  raiz.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.parent===G||!o.count)return;let c=false;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);const q=W4.elements,cx=q[12],cy=q[13],cz=q[14];const L=CEL.get(ck(cx,cz));if(!L)continue;
    if(q[0]===0&&q[5]===0&&q[10]===0)continue;for(const B of L){const dx=cx-B.w.x,dz=cz-B.w.z,u=dx*B.w.nz-dz*B.w.nx,v=dx*B.w.nx+dz*B.w.nz;
     if(Math.abs(u)<B.A/2+m(.3)&&v>-m(2)&&v<m(2.6)&&cy>B.y0+HB*.75&&cy<B.top+.08){o.setMatrixAt(i,Z4);c=true;n++;break}}}
   if(c){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere&&o.computeBoundingSphere()}});
  S.quitados=(S.quitados||0)+n;return n};
 await tzCede();S.bays=BAYS;await tzCede();S.quita=quita;await await tzCede();quita();await tzCede();for(const t of[6000,20000]){await tzCede();setTimeout(()=>{tzMonta(()=>quita()).catch(()=>{})},t);}
 await tzCede();scene.add(G);await tzCede();S.G=G;await tzCede();S.n=nb;await tzCede();S.tipos=N;await tzCede();S.plantas=alt;await tzCede();S.fallo=fallo;await tzCede();S.ms=Math.round(performance.now()-t0)}
// ---------- fin de granviafach.js
