// ---------- pesquero de bajura / cerco (pesquero.js)
// Pesquero de cerco de ~19 m (matrícula VI-3-4182) hecho a partir del modelo del usuario (pesquero_vigo_3d.html):
// caseta con ventanas y alerones, mástil con radar, antenas y luces de navegación, pescante, tambor con la red,
// boyas, cajas de pescado, defensas y la matrícula a los dos lados de la proa. El casco del modelo original era un
// bloque macizo que tapaba la cubierta, así que aquí se hace por cuadernas (BARC.casco de barcas.js) con amurada,
// cubierta plana y castillo de proa; obra viva roja bajo la flotación. Se modela en metros y se pasa a unidades
// del juego (la persona de 1,80 m mide .083). Las piezas se juntan por material (unos 15 dibujos por barco).
// Hay dos: uno amarrado de costado en un muelle del Berbés y otro navegando despacio por la ría.
// window.__PESQ: estado (hecho, amarre, err). Con window.__PESQ_OFF=true antes de cargar no se crean.
const PESQ={hecho:0};window.__PESQ=PESQ;
function pesqModelo(o){o=o||{};const M=(c,x)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.08},x||{}));
 const L=19,B=5.6,H=2.2,DK=1.21;   // eslora, manga, borda en popa y cubierta (m sobre la flotación)
 const cg=BARC.casco({L,B,H,D:2.1,fondo:'redondo',popa:.8,arrufo:1.3,arrufoPopa:.1,NS:30,NU:9,col:o.casco??0x1c466e,banda:0xeef2f6,obra:0x8f2a24,flot:0,anchoBanda:.42});
 const sec=cg.userData.sec,X=t=>-L/2+t*L,T=x=>(x+L/2)/L;
 // media manga del casco a la altura y en la cuaderna t (fondo redondo de BARC.casco)
 const anchoA=(t,y)=>{const S=sec(t);const c=1-(y-S.kq)/(S.top-S.kq);return S.w*Math.sin(Math.acos(Math.max(-1,Math.min(1,c))))};
 const P=[];const pon=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);P.push(m);return m};
 const mCasco=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.1,side:THREE.DoubleSide});
 P.push(new THREE.Mesh(cg,mCasco));
 // cubierta plana y castillo de proa
 const losa=(t0,t1,y,esp,mat,n=16)=>{const pos=[],idx=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,w=anchoA(t,y)*.985;pos.push(X(t),y,w,X(t),y,-w)}
  for(let i=0;i<n;i++){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));P.push(new THREE.Mesh(g,mat));
  if(esp){const g2=g.clone();g2.translate(0,-esp,0);P.push(new THREE.Mesh(g2,mat))}};
 const mCub=M(0x4a5660,{roughness:.85}),mCas=M(o.caseta??0xeef2f6,{roughness:.5}),mAce=M(0x8c97a2,{roughness:.36,metalness:.8}),mAceO=M(0x3b434b,{roughness:.48,metalness:.7});
 losa(.012,.8,DK,0,mCub);
 const YC=DK+.95,tC=.8;losa(tC,.975,YC,0,mCub,10);
 {const w=Math.min(anchoA(tC,YC),anchoA(tC,DK))*.96;pon(new THREE.BoxGeometry(.08,YC-DK,w*2),mCas,X(tC),(YC+DK)/2,0)}   // mamparo del castillo
 // espejo de popa macizo por encima de la cubierta (si no, se ve el hueco de la amurada)
 {const t0=.003,S0=sec(t0),sh=new THREE.Shape(),y0=.25,n=10;sh.moveTo(-anchoA(t0,y0)*.995,y0);
  for(let i=0;i<=n;i++){const y=y0+(S0.top-.02-y0)*i/n;sh.lineTo(anchoA(t0,y)*.995,y)}for(let i=n;i>=0;i--){const y=y0+(S0.top-.02-y0)*i/n;sh.lineTo(-anchoA(t0,y)*.995,y)}
  const g=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:false});g.rotateY(Math.PI/2);pon(g,M(o.casco??0x1c466e,{roughness:.62}),X(0)-.045,0,0)}
 // regala blanca por la borda
 for(const m of BARC.regala(cg,.07,mCas,.99))P.push(m);
 // obra muerta interior de la amurada un poco más clara que el casco: la da el propio casco (DoubleSide)
 // ---- puente / caseta (del modelo original: x del modelo = manga, z = eslora)
 const cx=2.2,cy=DK;
 pon(new THREE.BoxGeometry(3.2,2.15,3.4),mCas,cx,cy+1.075,0);
 pon(new THREE.BoxGeometry(3.55,.16,3.75),mCas,cx+.05,cy+2.22,0);
 for(const s of[-1,1])pon(new THREE.BoxGeometry(1.1,.12,.95),mCas,cx+.45,cy+2.12,s*2.15);
 const mCri=M(0x1f3647,{roughness:.12,metalness:.3});
 for(const z of[-1,0,1])pon(new THREE.BoxGeometry(.06,.62,.82),mCri,cx+1.61,cy+1.45,z);
 for(const x of[-.65,.55])for(const s of[-1,1])pon(new THREE.BoxGeometry(.78,.56,.06),mCri,cx+x,cy+1.45,s*1.71);
 pon(new THREE.BoxGeometry(.72,1.45,.06),M(0xd5dde4),cx-.95,cy+.725,1.72);
 // ---- mástil, cruceta, radar, antenas y luces
 const mx=2.35,my=DK+2.3;
 pon(new THREE.CylinderGeometry(.08,.13,3.4,10),mAce,mx,my+1.7,0);
 pon(new THREE.CylinderGeometry(.04,.04,1.65,8),mAce,mx,my+2.45,0,Math.PI/2);
 pon(new THREE.BoxGeometry(.24,.18,1.15),mCas,mx+.08,my+2.95,0);
 const gA=new THREE.CylinderGeometry(.012,.02,1.45,6);pon(gA,mAce,mx-.1,my+3.2,.55);pon(gA,mAce,mx-.1,my+3.15,-.55);
 const gL=new THREE.SphereGeometry(.09,8,8);
 pon(gL,M(0xf8fafc,{emissive:0xe2e8f0,emissiveIntensity:.6}),mx,my+3.45,0);
 pon(gL,M(0xef4444,{emissive:0xef4444,emissiveIntensity:.7}),mx,my+2.52,-.84);   // babor, roja
 pon(gL,M(0x22c55e,{emissive:0x22c55e,emissiveIntensity:.7}),mx,my+2.52,.84);    // estribor, verde
 // ---- pescante a estribor
 const px=-1.8,pz=1.75;pon(new THREE.CylinderGeometry(.085,.1,2.55,10),mAceO,px,DK+1.275,pz);
 pon(new THREE.CylinderGeometry(.06,.08,1.9,8),mAceO,px-.35,DK+2.75,pz+.38,-.38,0,.32);
 pon(new THREE.CylinderGeometry(.14,.14,.08,10),mAce,px-.68,DK+2.05,pz+.75,Math.PI/2);
 // ---- tambor de red a popa
 const tx=-5.4;for(const s of[-1,1])pon(new THREE.BoxGeometry(.35,1.35,.24),mAceO,tx,DK+.675,s*1.68);
 pon(new THREE.CylinderGeometry(.55,.55,3.05,14),mAce,tx,DK+1.15,0,Math.PI/2);
 pon(new THREE.CylinderGeometry(1.18,1.18,2.85,18),M(0x223329,{roughness:.95}),tx,DK+1.15,0,Math.PI/2);
 // corchos amarillos de la red asomando
 const mBA=M(0xeab308,{roughness:.5}),mBN=M(0xe85d1a,{roughness:.45});
 for(let i=0;i<9;i++){const a=i*.7,r=1.2;pon(new THREE.SphereGeometry(.11,6,5),mBA,tx+Math.cos(a)*r*.98,DK+1.15+Math.sin(a)*r,-1.2+i*.3)}
 // ---- boyas, cajas de pescado y defensas
 const gB=new THREE.SphereGeometry(.32,10,10);pon(gB,mBN,-1.2,DK+.3,-1.55);pon(gB,mBA,-1.85,DK+.3,-1.45);pon(gB,mBN,.1,DK+.3,1.35);
 const gC=new THREE.BoxGeometry(.42,.26,.62),mCj=M(0x2563eb,{roughness:.55});
 for(const[x,y,z]of[[-2.9,.13,-.9],[-2.9,.13,-.22],[-2.9,.39,-.9],[-2.9,.39,-.22],[-3.3,.13,.85]])pon(gC,mCj,x,DK+y,z);
 const gD=new THREE.CylinderGeometry(.22,.22,.72,10),mD=M(0x23272c,{roughness:.8});
 for(const x of[3.4,-.6,-5.2])for(const s of[-1,1]){const t=T(x);pon(gD,mD,x,.95,s*(anchoA(t,.95)+.2))}
 // ---- todo junto por material (menos dibujos); la matrícula va aparte (transparente)
 const raiz=new THREE.Group();const porMat=new Map();
 for(const m of P){m.updateMatrix();let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);
  for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&!(k==='color'&&m.material.vertexColors))g.deleteAttribute(k);
  if(!porMat.has(m.material))porMat.set(m.material,[]);porMat.get(m.material).push(g)}
 for(const[mat,gs]of porMat){const g=gs.length>1?mergeGeometries(gs):gs[0];const me=new THREE.Mesh(g,mat);raiz.add(me)}
 // matrícula en las amuras
 const cv=document.createElement('canvas');cv.width=512;cv.height=128;const cx2=cv.getContext('2d');cx2.fillStyle='#f2f4f7';cx2.font='bold 64px sans-serif';cx2.textAlign='center';cx2.textBaseline='middle';cx2.fillText(o.matricula||'VI-3-4182',256,68);
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const mMat=new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 {const t=.74,y=1.8,x=X(t),w=anchoA(t,y),dw=(anchoA(t+.01,y)-anchoA(t-.01,y))/(L*.02),ang=Math.atan(dw);
  const g=new THREE.PlaneGeometry(2.1,.53);
  const e=new THREE.Mesh(g,mMat);e.position.set(x,y,w+.1);e.rotation.y=-ang;raiz.add(e);           // estribor: se lee de popa a proa
  const b=new THREE.Mesh(g,mMat);b.position.set(x,y,-w-.1);b.rotation.y=Math.PI+ang;raiz.add(b)}  // babor
 raiz.userData={L,B};return raiz}
function pesqChk(){if(PESQ.hecho||window.__PESQ_OFF)return;const P_=window.__PTO;if(!P_||!P_.lista||typeof BARC==='undefined'||!BARC.casco)return;PESQ.hecho=1;
 setTimeout(async ()=>{try{await tzMonta(()=>pesqCrea())}catch(e){console.warn('pesquero',e);PESQ.err=String(e)}},400)}
setInterval(pesqChk,2000);
async function pesqCrea(){const LT=!!window.LITE,S=.083/1.8;
 const mk=(o)=>{const r=pesqModelo(o),g=new THREE.Group();r.scale.setScalar(S);g.add(r);r.traverse(m=>{if(m.isMesh){m.castShadow=!LT&&!m.material.transparent;m.receiveShadow=true}});g.name='pesquero_cerco';g.userData.L=r.userData.L*S;g.userData.B=r.userData.B*S;return g};
 const nivel=()=>(typeof MARG!=='undefined'&&MARG)?MARG.position.y:-.033;
 const t=(x,y)=>cell(x,y).t;
 // ocupación: barcos del puerto (instancias) y cascos que ya había
 const OC=new Set(),ck=(x,y)=>Math.floor(x/.04)+','+Math.floor(y/.04);
 const m4=new THREE.Matrix4(),v=new THREE.Vector3();
 await tzCede();await tzPara(scene,o=>{if(!o.isInstancedMesh||!/^barcos_|velero|lancha|ferri|ferry|batea/i.test(o.name||''))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;
  for(let k=0;k<o.count;k++){o.getMatrixAt(k,m4);m4.premultiply(o.matrixWorld);for(let a=0;a<=8;a++)for(let b=0;b<=4;b++){v.set(bb.min.x+(bb.max.x-bb.min.x)*a/8,0,bb.min.z+(bb.max.z-bb.min.z)*b/4).applyMatrix4(m4);OC.add(ck(v.x,v.z))}}});
 const vedado=(x,y)=>(typeof NAU!=='undefined'&&NAU&&x>NAU.X0-.3&&x<NAU.X1+.3&&y>NAU.Y0-.3&&y<NAU.Y1+.3)||Math.hypot(x-89.5,y-10.83)<.9;
 const pie=(x,y,a,L,B,mg,fn)=>{const ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;for(let s=-L/2-mg;s<=L/2+mg;s+=.03)for(let w=-B/2-mg;w<=B/2+mg;w+=.03)if(fn(x+ux*s+vx*w,y+uy*s+vy*w)===false)return false;return true};
 await tzCede();const cabe=(x,y,a,L,B)=>pie(x,y,a,L,B,.045,(px,py)=>t(px,py)===0&&!OC.has(ck(px,py))&&!vedado(px,py));
 let rs=1907;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 // amarrado de costado a un muelle recto del Berbés (y si no cabe, en los muelles de al lado)
 const A=mk({});const{L,B}=A.userData;let amarre=null;const st=PESQ.st={agua:0,muelle:0,recto:0};
 await tzCede();for(const[X0,X1,Y0,Y1]of[[73.5,85,13.5,23.5],[56,75,12,27],[95.8,109,4,13]]){await tzCede();
  for(let it=0;it<6000&&!amarre;it++){await tzCede();const px=X0+rn()*(X1-X0),py=Y0+rn()*(Y1-Y0);if(t(px,py)!==0||vedado(px,py))continue;st.agua++;
   let bd=9,bn=null;await tzCede();for(let d=0;d<24;d++){const an=d/24*6.2832,nx=Math.cos(an),ny=Math.sin(an);for(let r=.015;r<.35;r+=.015)if(t(px+nx*r,py+ny*r)!==0){if(r<bd){bd=r;bn=[nx,ny]}break}}
   await tzCede();if(!bn)continue;st.muelle++;const[nx,ny]=bn,cx=px+nx*(bd-B/2-.06),cy=py+ny*(bd-B/2-.06),a=Math.atan2(nx,-ny)+(rn()<.5?Math.PI:0),ux=Math.cos(a),uy=Math.sin(a);
   let ok=0;await tzCede();for(const f of[-.45,-.25,0,.25,.45]){const qx=cx+ux*L*f,qy=cy+uy*L*f;for(let r=B/2;r<B/2+.12;r+=.01)if(t(qx+nx*r,qy+ny*r)!==0){ok++;break}}
   await tzCede();if(ok<3)continue;st.recto++;if(!cabe(cx,cy,a,L,B))continue;amarre=[cx,cy,a]}
  await tzCede();if(amarre)break}
 await tzCede();const G=new THREE.Group();await tzCede();G.name='pesqueros';
 if(amarre){const[x,y,a]=amarre;await tzCede();A.position.set(x,nivel(),y);await tzCede();A.rotation.y=-a;await tzCede();G.add(A);await tzCede();PESQ.amarre=[+x.toFixed(2),+y.toFixed(2),+a.toFixed(2)]}
 // marineros en cubierta (si está la persona realista)
 if(amarre&&typeof mkPersonaR==='function')try{const R=A.children[0];for(const[x,z,ry,c]of[[-3.6,.9,2.4,0xf08a24],[-.2,-1.4,-.6,0xf2c230]]){const p=mkPersonaR({c:{ROPA:c,ROPA2:c,PANT:0x2a3442,PANT2:0x33404f,ZAP:0x1f2937}});p.scale.multiplyScalar(1/S);p.position.set(x,1.21,z);p.rotation.y=ry;R.add(p)}}catch(e){}
 // otro navegando despacio por la ría, en una vuelta amplia por aguas abiertas
 const N=mk({casco:0x7a2f2f,matricula:'VI-5-2207'});let ruta=null;
 await tzCede();for(let it=0;it<1500&&!ruta;it++){await tzCede();const k=1-it/1500,cx=66+rn()*50,cy=-17+rn()*15,rx=(.8+rn()*1.6)*(.5+k*.5),ry=(.5+rn()*1.1)*(.5+k*.5);let ok=true;await tzCede();for(let a=0;a<6.283&&ok;a+=.2){await tzCede();if(!aguaOK(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry)||!aguaOK(cx+Math.cos(a)*(rx+.25),cy+Math.sin(a)*(ry+.25)))ok=false;}await tzCede();if(ok)ruta={cx,cy,rx,ry,f:rn()*6.28,w:-.06/Math.max(rx,ry)}}
 await tzCede();if(ruta){G.add(N);await tzCede();PESQ.ruta=ruta}
 await tzCede();scene.add(G);await tzCede();PESQ.G=G;await tzCede();PESQ.lista=1;
 let tA=performance.now();const anima=()=>{requestAnimationFrame(anima);const now=performance.now(),dt=Math.min(.1,(now-tA)/1000);tA=now;const tt=now/1000,yw=nivel();
  if(amarre){A.position.y=yw+Math.sin(tt*1.4)*.0012;A.rotation.set(0,-amarre[2],0);A.rotateX(Math.sin(tt*1.65+.7)*.012);A.rotateZ(Math.sin(tt*1.15)*.006)}
  if(ruta){const b=ruta;b.f+=b.w*dt;const x=b.cx+Math.cos(b.f)*b.rx,y=b.cy+Math.sin(b.f)*b.ry,dx=-Math.sin(b.f)*b.rx*Math.sign(b.w),dy=Math.cos(b.f)*b.ry*Math.sign(b.w);
   N.position.set(x,yw+Math.sin(tt*1.3)*.002,y);N.rotation.set(0,-Math.atan2(dy,dx),0);N.rotateX(Math.sin(tt*1.6)*.03);N.rotateZ(Math.sin(tt*1.1)*.012)}};await tzCede();anima()}
// ---------- fin de pesquero.js
