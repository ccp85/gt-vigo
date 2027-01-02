# (módulo, antes, después): montajes y repasos que se hacían de un tirón, a ratos cortos (fluTanda, en fluidez.js)
TROCEOS=[
# casco vello: el plano de por dónde se puede pasar
('cascopaso.js',"function cpsHaz(L){const t0=","function cpsHaz(L){const g=CPS.gen=cpsHazG(L);fluTanda(function*(){while(CPS.gen===g&&!g.next().done)yield}())}\nfunction*cpsHazG(L){const t0="),
('cascopaso.js',"for(let i=0;i+2<n;i+=3){a.fromBufferAttribute(q,I(i)).applyMatrix4(mw);b.fromBufferAttribute(q,I(i+1))","for(let i=0;i+2<n;i+=3){if(i%768===0)yield;a.fromBufferAttribute(q,I(i)).applyMatrix4(mw);b.fromBufferAttribute(q,I(i+1))"),
('cascopaso.js',"const N=new Uint8Array(W*H);for(let j=1;j<H-1;j++)for(let i=1;","const N=new Uint8Array(W*H);for(let j=1;j<H-1;j++){if(j%64===0)yield;for(let i=1;"),
('cascopaso.js',"if(M[k]&&M[k-1]&&M[k+1]&&M[k-W]&&M[k+W])N[k]=1}","if(M[k]&&M[k-1]&&M[k+1]&&M[k-W]&&M[k+W])N[k]=1}}"),
('cascopaso.js',"for(let i=1;i+1<P.length;i++){const q=[P[0],P[i],P[i+1]]","for(let i=1;i+1<P.length;i++){yield;const q=[P[0],P[i],P[i+1]]"),
# chalet: quitar lo que había en la parcela repasaba la ciudad entera cada 2,5 s
('chalet.js',"function chaDespeja(){if(!CHA.G)return;","const CHA_VI=new WeakMap();\nfunction chaDespeja(){if(!CHA.G||CHA.gd)return;CHA.gd=1;fluTanda(chaDespejaG(),()=>{CHA.gd=0})}\nfunction*chaDespejaG(){let nv=0;"),
('chalet.js'," const visita=o=>{if(o.userData.cha||veh.has(o))return;"," const visita=function*(o){if(o.userData.cha||veh.has(o))return;if(++nv%40===0)yield;"),
('chalet.js',"if(o.isInstancedMesh){if(o.count<=20000){let ch=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);","if(o.isInstancedMesh){const kv=o.instanceMatrix.version*1e6+o.count;if(o.count<=20000&&CHA_VI.get(o)!==kv){let ch=false;for(let i=0;i<o.count;i++){if(i%1500===1499)yield;o.getMatrixAt(i,M4);"),
('chalet.js',"if(ch)o.instanceMatrix.needsUpdate=true}}\n  else if(o.isMesh&&!GROUND","if(ch)o.instanceMatrix.needsUpdate=true;else CHA_VI.set(o,kv)}}\n  else if(o.isMesh&&!GROUND"),
('chalet.js',"SV=salta(o);for(let t=0;t+2<N;t+=3){if(SV)","SV=salta(o);for(let t=0;t+2<N;t+=3){if(t%3000===0)yield;if(SV)"),
('chalet.js',"  for(const c of o.children)visita(c)};\n for(const o of scene.children)visita(o);","  for(const c of[...o.children])yield*visita(c)};\n for(const o of[...scene.children])yield*visita(o);"),
# juntas entre zonas
(None,"function costuras(){if(!COS.pts||!GROUND.length)return;","function costuras(){if(COS.gd)return;COS.gd=1;fluTanda(costurasG(),()=>{COS.gd=0})}\nfunction*costurasG(){if(!COS.pts||!GROUND.length)return;"),
(None,"if(COS.hecho[2*k]===COS.hecho[2*k])continue;const[x,y,nx,ny]=COS.pts[k];let a=null","if(COS.hecho[2*k]===COS.hecho[2*k])continue;COS.nk=(COS.nk|0)+1;if(COS.nk%8===0)yield;const[x,y,nx,ny]=COS.pts[k];let a=null"),
# césped: la textura de alturas se rehacía entera cada ~13 m
('gpu_hierba.js',"function hierbaMallas(x0,z0,x1,z1){const out=[];scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible)return;const ms=[].concat(o.material);if(!ms.some(m=>m&&m.userData&&m.userData.ces))return;",
"// las mallas con césped: la lista se guarda unos segundos (recorrer la ciudad entera cada pocos metros daba un tironcito)\nfunction hierbaCes(){const n=performance.now(),nz=ZROOTS.length+TROZOS.length;if(HB.L&&HB.Ln===nz&&n-HB.Lt<5000)return HB.L;HB.Ln=nz;HB.Lt=n;const L=HB.L=[];scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const m=o.material;if(Array.isArray(m)?m.some(q=>q&&q.userData&&q.userData.ces):m&&m.userData&&m.userData.ces)L.push(o)});return L}\nfunction hierbaMallas(x0,z0,x1,z1){const out=[];hierbaCes().forEach(o=>{if(!o.visible)return;"),
('gpu_hierba.js',"let p=o.parent,vis=true;while(p){if(!p.visible){vis=false;break}p=p.parent}if(vis)out.push(o)});return out}","let p=o.parent,vis=!!p;while(p){if(!p.visible||(!p.parent&&p!==scene)){vis=false;break}p=p.parent}if(vis)out.push(o)});return out}"),
('gpu_hierba.js',"function hierbaTextura(cx,cz){const N=HB.res,","function hierbaTextura(cx,cz){for(const _ of hierbaTexG(cx,cz));}\nfunction*hierbaTexG(cx,cz){const N=HB.res,"),
('gpu_hierba.js',"cnt=ix?ix.count:p.count,mw=o.matrixWorld;\n  for(let t=0;t+2<cnt;t+=3){a.fromBufferAttribute","cnt=ix?ix.count:p.count,mw=o.matrixWorld;\n  // con árbol de búsqueda, solo los triángulos del cuadro\n  let Q=null;const bt=g.boundsTree;if(bt&&bt.shapecast){Q=[];const bx=new THREE.Box3(new THREE.Vector3(x0,-60,z0),new THREE.Vector3(x0+S,60,z0+S)).applyMatrix4(new THREE.Matrix4().copy(mw).invert());bt.shapecast({intersectsBounds:b=>b.intersectsBox(bx),intersectsTriangle:(_,i)=>{Q.push(i*3);return false}});yield}\n  for(let t_=0,n_=Q?Q.length:Math.floor(cnt/3);t_<n_;t_++){const t=Q?Q[t_]:t_*3;if(t_%250===249)yield;a.fromBufferAttribute"),
('gpu_hierba.js'," for(let k=0;k<N*N;k++){const ok=H[k]>-90;D[k*4]=h2(ok?H[k]:0);D[k*4+1]=h2(ok?1:0);D[k*4+2]=0;D[k*4+3]=h2(1)}"," yield;const u1=h2(1);for(let k=0;k<N*N;k++){const ok=H[k]>-90;D[k*4]=ok?h2(H[k]):0;D[k*4+1]=ok?u1:0;D[k*4+2]=0;D[k*4+3]=u1}"),
('gpu_hierba.js'," HB.t+=dt;const lejos=Math.max(Math.abs(cx-HB.cx),Math.abs(cz-HB.cz))>HB.size/2-HB.R-.05;"," // (empieza antes de llegar y se hace a ratos de ~1 ms; si no le da tiempo, se termina de un tirón)\n HB.t+=dt;const dm=Math.max(Math.abs(cx-HB.cx),Math.abs(cz-HB.cz)),li=HB.size/2-HB.R-.05,lejos=dm>li*.5;"),
('gpu_hierba.js',"if(lejos||(HB.t>2&&(nz!==HB.nT||!HB.nt))){HB.t=0;HB.nT=nz;try{hierbaTextura(cx,cz)}catch(e){console.warn('hierba tex',e)}}}","if(!HB.gen&&(lejos||(HB.t>2&&(nz!==HB.nT||!HB.nt)))){HB.t=0;HB.nT=nz;HB.gen=hierbaTexG(cx,cz)}\n if(HB.gen)try{const t=performance.now();while(!HB.gen.next().done)if(dm<li&&performance.now()-t>1.2)return;HB.gen=null}catch(e){HB.gen=null;console.warn('hierba tex',e)}}"),
# suelos: la ventana de calles que se repinta cada ~150 m
('suelos.js',"SL.barre=(ox,oy,todo,R,f)=>{const N=SL.N,D=SL.D,vis=new Set(),W=N*D;","SL.barre=function*(ox,oy,todo,R,f){const N=SL.N,D=SL.D,vis=new Set(),W=N*D;let nq=0;"),
('suelos.js',"if(vis.has(t)||(!todo&&!t.cal))continue;vis.add(t);","if(vis.has(t)||(!todo&&!t.cal))continue;vis.add(t);if(++nq%4===0)yield;"),
('suelos.js',"SL.pinta1=(ox,oy,todo,R)=>{","SL.pinta1=function*(ox,oy,todo,R){"),
('suelos.js',"Q1=new Array(n);SL.barre(","Q1=new Array(n);yield*SL.barre("),
('suelos.js',"SL.pinta2=(ox,oy,todo,dst,R)=>{","SL.pinta2=function*(ox,oy,todo,dst,R){"),
('suelos.js',"SL.v1=null;\n SL.barre(","SL.v1=null;\n yield*SL.barre("),
('suelos.js',"for(const t of new Set(Q))if(t&&t.cal)SL.ancho(t);","for(const t of new Set(Q))if(t&&t.cal&&!t.w){SL.ancho(t);yield}"),
('suelos.js',"for(let k=0;k<N*N;k++){const t=Q[k],o=(((jo","for(let k=0;k<N*N;k++){if(k%16384===0)yield;const t=Q[k],o=(((jo"),
('suelos.js',"try{L.shift()()}catch(e){","try{const r=SL.it||L[0]();if(r&&r.next){SL.it=r;for(;;){if(r.next().done){SL.it=null;L.shift();break}if(driving&&performance.now()-t>2.5)break}}else L.shift()}catch(e){SL.it=null;"),
('suelos.js',"SL.masc=(ox,oy)=>{","SL.masc=function*(ox,oy){"),
('suelos.js',"b=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const t=cell(","b=new Float32Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!i&&j%12===0)yield;const t=cell("),
('suelos.js',"const p=SL.M.image.data;for(let j=0;j<n;j++)for(let i=0;i<n;i++){let u=0,v=0;","const p=SL.M.image.data;for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!i&&j%12===0)yield;let u=0,v=0;"),
('suelos.js',"()=>{SL.masc(mx,my);SL.cx=x;SL.cy=y;SL.n++;SL.paso=0}]","()=>(function*(){yield*SL.masc(mx,my);SL.cx=x;SL.cy=y;SL.n++;SL.paso=0})()]"),
('suelos.js',"if(L.length)setTimeout(sig,30)};sig()};","if(L.length)setTimeout(sig,SL.it?12:30)};sig()};"),
# paredes cercanas para los choques: lo que ya se sabe que está lejos no se vuelve a mirar
('choquefijo.js',"scene.traverse(o=>{if(!chqVale(o))return;let q=o;","scene.traverse(o=>{const c0=o.isMesh&&!o.isInstancedMesh&&o.userData.chqB;if(c0&&c0.x===o.matrixWorld.elements[12]&&c0.z===o.matrixWorld.elements[14]&&(c0.b.min.x-P.x>R+2||P.x-c0.b.max.x>R+2||c0.b.min.z-P.y>R+2||P.y-c0.b.max.z>R+2))return;if(!chqVale(o))return;let q=o;"),
('choquefijo.js',"b={f,b:c};Object.defineProperty(o.userData,'chqB'","b={f,b:c,x:o.matrixWorld.elements[12],z:o.matrixWorld.elements[14]};Object.defineProperty(o.userData,'chqB'"),
# ---- quitar triángulos de una zona: solo se miran los que tienen cerca (fluTris), no la malla entera
('plazaespana.js',"ver=/^(verde|lineas)/.test(o.name);let ch=0;\n  for(let t=0;t+2<N;t+=3){","ver=/^(verde|lineas)/.test(o.name);let ch=0;\n  for(const t of fluTris(o,cx-1.3,cz-.7,cx+.7,cz+1.3)){"),
(None,"return;\n  const N=I?I.count:p.count;let ch=0;for(let t=0;t+2<N;t+=3){const a=I?I.getX(t):t;if(I){if(I.getX(t+1)===a&&I.getX(t+2)===a)continue}else if(p.getX(t)===p.getX(t+1)&&p.getX(t)===p.getX(t+2)&&p.getZ(t)===p.getZ(t+1))continue;let x=0,z=0;for(let k=0;k<3;k++){V.fromBufferAttribute(p,I?I.getX(t+k):t+k).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3}\n   if(x<100.2||x>105.9","return;\n  let ch=0;for(const t of fluTris(o,100.2,17.9,105.9,22.6)){const a=I?I.getX(t):t;if(I){if(I.getX(t+1)===a&&I.getX(t+2)===a)continue}else if(p.getX(t)===p.getX(t+1)&&p.getX(t)===p.getX(t+2)&&p.getZ(t)===p.getZ(t+1))continue;let x=0,z=0;for(let k=0;k<3;k++){V.fromBufferAttribute(p,I?I.getX(t+k):t+k).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3}\n   if(x<100.2||x>105.9"),
(None,"bb.min.z>cz+r)return;const mw=o.matrixWorld;let ch=0;\n  for(let t=0;t<ix.count;t+=3){","bb.min.z>cz+r)return;const mw=o.matrixWorld;let ch=0;\n  for(const t of fluTris(o,cx-r,cz-r,cx+r,cz+r)){"),
(None,"bb.min.z>cz+B)return;const mw=o.matrixWorld;let ch=0;\n  for(let t=0;t<ix.count;t+=3){","bb.min.z>cz+B)return;const mw=o.matrixWorld;let ch=0;\n  for(const t of fluTris(o,cx-A,cz-B,cx+A,cz+B)){"),
(None,"bb.min.z>Z1){E.vis.add(g);return}L.push(o)});\n for(const o of L){const g=o.geometry,p=g.attributes.position,ix=g.index,N=ix?ix.count:p.count,pa=new Map(),fd=k=>{while(pa.get(k)!==k){pa.set(k,pa.get(pa.get(k)));k=pa.get(k)}return k},T=new Array(N/3|0);o.updateMatrixWorld();\n  for(let t=0;t+2<N;t+=3){","bb.min.z>Z1){E.vis.add(g);return}L.push(o)});\n for(const o of L){const g=o.geometry,p=g.attributes.position,ix=g.index,N=ix?ix.count:p.count,pa=new Map(),fd=k=>{while(pa.get(k)!==k){pa.set(k,pa.get(pa.get(k)));k=pa.get(k)}return k},T=new Array(N/3|0);o.updateMatrixWorld();\n  for(const t of fluTris(o,X0,Z0,X1,Z1).sort((a,b)=>a-b)){"),
(None,"vmax=pz?m(3.6):m(2.6);\n   for(let t=0;t+2<cnt;t+=3){const c=Q[3];","vmax=pz?m(3.6):m(2.6);\n   for(const t of fluTris(o,b_[0],b_[1],b_[2],b_[3])){const c=Q[3];"),
# ---- altura del suelo: el rayo, directo al árbol de búsqueda de cada pieza (es lo que más se pide al montar calles)
(None,"_rcS.far=b.max.y-b.min.y+2;const h=_rcS.intersectObject(o,false);","_rcS.far=b.max.y-b.min.y+2;const h=fluCae(o,_rcS);"),
# con el índice en su sitio, aplastar triángulos solo obliga a reajustar el árbol, no a rehacerlo
('lagaresfluido.js',"if(LGF.on&&t&&!arguments.length&&t.refit","if((LGF.on||driving&&!FLU.off)&&t&&!arguments.length&&t.refit"),
# móvil: buscar piezas enormes que trocear recorría la ciudad entera 8 veces por segundo
('trozos.js',"if(!cola.length){scene.traverse(o=>{if(candidato(o))cola.push(o)});return}","if(!cola.length){const n=performance.now();if(n-(window.__TZB||0)<1500)return;window.__TZB=n;scene.traverse(o=>{if(candidato(o))cola.push(o)});return}"),
# una pieza vaciada mientras se repartía (móvil) paraba los choques en ese repaso
('choquefijo.js','if(!m.o.geometry.attributes.position.array.length)continue;','const p_=m.o.geometry.attributes.position;if(!p_||!p_.array||!p_.array.length)continue;'),
]
