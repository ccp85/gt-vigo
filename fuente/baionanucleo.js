// ---------- Baiona: el núcleo urbano rehecho desde datos reales (baionanucleo.js) ----------
// El pueblo del glb no se parecía al real (casco con pocas calles, explanadas, casas sueltas y torcidas), así que dentro
// del recuadro del núcleo (de la Ribeira a Santa Marta y del paseo al monte) se esconde lo viejo (casas, zócalos, calzadas,
// aceras, farolas y charcos del glb; los muros de parcela de bouzas.js; las losas del casco de baiona.js; y las pieles y
// bloques de fachada de baiona2.js, que estaban hechos sobre las casas viejas) y se levanta otra vez desde datos reales:
//  · las huellas de los edificios del IGN (vía Overture Maps) con su número de plantas, cada una con su zócalo, bajo,
//    plantas de ventanas y tejado de teja a faldones (o azotea si la planta no da para faldones limpios);
//    casco vello: granito o encalado de colores con recercados y balcones; ensanche: bloques blancos, crema o gris;
//  · las calles de OpenStreetMap con su ancho: asfalto con aceras, rúas peatonales y escaleiras de granito, y las prazas;
//  · todo pasado al mapa del juego con herramientas/baiona_geo.py (semejanza + TPS sujeta al muro del paseo y a los
//    monumentos). Datos en baiona_nucleo.json (herramientas/baiona_nucleo_hornear.py).
// Lo mismo en Sabarís y la urbanización Puente Romano (sabaris_nucleo.json, herramientas/sabaris_nucleo_hornear.py, encaje
// con sabaris_geo.py): allí solo se esconde lo viejo cerca de lo nuevo (la otra orilla es Nigrán), se pone tierra nueva
// donde el juego tenía la ría metida y de verdad hay tierra, la pradera central con sus árboles, y el club social en su sitio.
// Fachadas del casco y del frente marítimo (galerías blancas corridas, granito con balcones, encalado con galería arriba) en
// las paredes que dan a la calle, y farolas fernandinas de tres brazos en las aceras y junto a las fachadas del casco.
// Y en Panxón y Playa América (panxon_nucleo.json, herramientas/panxon_hornear.py): allí las calles del juego ya son las
// reales y se quedan (D.calles==='juego'); casas del IGN y de OSM con el tejado que se ve en la ortofoto (teja, pizarra, azotea),
// terrazas corridas en los bloques de la playa, y lo demás (paseo, dunas, piscinas, pistas) en panxon.js.
// Las casas nuevas chocan (celdas del mapa y OBST) y las calles son suelo (GROUND). Con ?nucleo=0 se ve como antes.
window.__BNU_ON=!/[?&]nucleo=0/.test(location.search);window.__BNU_CAJA=[-52.0,172.3,-36.3,184.0];   // recuadro del núcleo (el mismo que baiona_nucleo.json)
const BNU={};window.__BNU=BNU;
const BNU_F=['baiona_nucleo.json','sabaris_nucleo.json','panxon_nucleo.json'];BNU.z={};
function bnuChk(){if(!window.__BNU_ON||!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='baiona'&&q.root.parent);if(!z||BNU.root===z.root)return;
 const r=z.root;BNU.root=r;
 for(const fn of BNU_F){const E=BNU.z[fn]||(BNU.z[fn]={});
  (E.carga||(E.carga=fetch(fn).then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{E.datos=d;if(BNU.root!==r||!r.parent)return;
   const t1=performance.now();const va=()=>{if(!r.parent||BNU.root!==r)return;const B2=window.__BYN2;
    // después de baiona2 (su grupo y el aplanado del paseo, que ya va horneado en estas alturas)
    if((!B2||!B2.G||B2.G.parent!==r||(B2.plano===undefined&&!B2.err&&!/[?&]plano=0/.test(location.search)))&&performance.now()-t1<25000){setTimeout(va,500);return}
    // y después de las parcelas (bouzas.js): si llegan más tarde, sus muros viejos se quedarían dentro de las casas nuevas
    const PB=typeof PARC!=='undefined'&&PARC.baiona;if(PB&&!PB.err&&!(PB.G&&PB.G.parent===r)&&performance.now()-t1<25000){setTimeout(va,300);return}
    try{bnuCrea(r,d,fn,E)}catch(e){console.warn('baionanucleo',fn,e);E.err=BNU.err=String(e)+' '+String(e.stack).slice(0,600)}};setTimeout(va,600)})
   .catch(e=>{E.carga=null;console.warn('baionanucleo json',fn,e)})}}
function bnuCrea(root,D,fn,E){const t0=performance.now(),G=new THREE.Group();G.name=fn.replace('.json','');G.userData.plano=1;G.userData.nucleo=1;
 const[X0,Z0,X1,Z1]=D.caja,FH=D.fh,RS=D.ras,RW=RS.nx,RH=RS.nz,RR=RS.res;
 // ráster: 1 calle, 2 casa
 const RAS=new Uint8Array(RW*RH);RS.rle.forEach((f,j)=>{let i=0;for(let k=0;k<f.length;k+=2){RAS.fill(f[k],j*RW+i,j*RW+i+f[k+1]);i+=f[k+1]}});
 const cod=(x,z)=>{const i=Math.floor((x-X0)*RR),j=Math.floor((z-Z0)*RR);return(i<0||j<0||i>=RW||j>=RH)?-1:RAS[j*RW+i]};
 const dentro=D.zona==='mascara'?(x,z)=>{const k=cod(x,z);return k>=1&&k!==5}:(x,z)=>x>X0&&x<X1&&z>Z0&&z<Z1;   // 5: río (puentes viejos)
 // en una franja de 0,2 junto al borde, las calzadas y aceras viejas que quedan debajo de una calle nueva se quedan (la calle nueva
 // llega hasta el borde y sube a su altura: empalme horneado), y las que no, se esconden: ni hueco, ni escalón, ni retales
 const dentroC=D.zona==='mascara'?(x,z)=>{const k=cod(x,z);return k>=1&&k!==5&&k!==7}:(x,z)=>(x>X0+.2&&x<X1-.2&&z>Z0+.2&&z<Z1-.2)||(dentro(x,z)&&cod(x,z)!==1),CALLE=/^(calzada|aceras|labio|lineas)/;   // en el borde solo se queda la vieja que hay debajo de una calle nueva
 // ---------- 1. esconder lo viejo de dentro del recuadro ----------
 const JU=D.calles==='juego',PXN=D.paleta==='panxon',enCasa=(x,z)=>cod(x,z)===2;   // JU: las calles, farolas y árboles del juego se quedan; solo se cambian las casas
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),M4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0),V=new THREE.Vector3();
 const TODO=/^(edificios|piezas|zocalo|calzada|aceras|labio|lineas|muros_bouzas|postes|parras|losas_casco)/,ENCIMA=/^(arboles|arbustos)/,FUERA=/^(farolas|charcos)/;
 const B2G=window.__BYN2&&window.__BYN2.G;const ocu={tri:0,ins:0};root.updateMatrixWorld(true);
 const quitaTri=(o,cond)=>{const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
  const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<X0||bb.min.x>X1||bb.max.z<Z0||bb.min.z>Z1)return;const mw=o.matrixWorld,I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;let ch=0;
  for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
   const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(cond(mx,mz)){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
  if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;ocu.tri+=ch;delete o.userData.bbw;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}}};
 // aceras que flotaban en las cuestas (iban a la cota de la casa vieja): sus vértices, al suelo; los pegados a la calzada se quedan
 const BJ=new Map();if(D.baja)for(let i=0;i<D.baja.length;i+=3)BJ.set(Math.round(D.baja[i]*500)+','+Math.round(D.baja[i+1]*500),D.baja[i+2]);
 const bajaAcera=o=>{if(!BJ.size)return;const p=o.geometry.attributes.position;if(!p)return;const mi=o.matrixWorld.clone().invert();let ch=0;
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(a.x<X0||a.x>X1||a.z<Z0||a.z>Z1)continue;const u=Math.round(a.x*500),v=Math.round(a.z*500);let y;
   for(let k=0;k<9&&y===undefined;k++)y=BJ.get((u+[0,1,-1][k%3])+','+(v+[0,1,-1][k/3|0]));
   if(y===undefined||a.y<y+.006)continue;a.y=y;a.applyMatrix4(mi);p.setXYZ(i,a.x,a.y,a.z);ch++}
  if(ch){p.needsUpdate=true;ocu.ace=(ocu.ace||0)+ch;const g=o.geometry;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}}};
 root.traverse(o=>{if(o.isLineSegments&&/^cables/.test(o.name||'')){const p=o.geometry.attributes.position;let ch=0;o.updateMatrixWorld(true);for(let i=0;i+1<p.count;i+=2){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if((JU?enCasa:dentro)(a.x,a.z)){p.setXYZ(i+1,p.getX(i),p.getY(i),p.getZ(i));ch++}}if(ch)p.needsUpdate=true;return}
  if(!o.isMesh||!o.geometry)return;let p=o.parent;while(p&&p!==root){if(p===G||p.userData.nucleo||p===B2G||p.name==='baiona_barcos'||p.name==='nigran_detalle'||p.name==='sabaris_detalle'||p.name==='iglesia_saians')return;p=p.parent}
  const n=o.name||'';
  if(o.isInstancedMesh){const mw=o.matrixWorld;let ch=0;const q=FUERA.test(n)?(JU?2:1):ENCIMA.test(n)?2:0;if(!q)return;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4).applyMatrix4(mw);if(!dentro(V.x,V.z))continue;if(q===2&&(JU?!enCasa(V.x,V.z):cod(V.x,V.z)<1))continue;o.setMatrixAt(i,Z4);ch++}
   if(ch){o.instanceMatrix.needsUpdate=true;ocu.ins+=ch}return}
  if(JU){if(/^(aceras|labio|faldon)/.test(n)){bajaAcera(o);return}
   if(CALLE.test(n)||/^(postes|parras|losas_casco)/.test(n))return;if(/^muros_bouzas/.test(n)){quitaTri(o,enCasa);return}}
  if(TODO.test(n)||(n===''&&o.parent===root)||(n===''&&o.parent&&o.parent.parent===root&&o.parent.name===''))quitaTri(o,CALLE.test(n)?dentroC:dentro);
  // puentes viejos del glb que ahora caen sobre tierra (en Sabarís el juego tenía la ría donde hay tierra): fuera; sobre el río se quedan
  else if(D.zona==='mascara'&&/^(puentes|baranda_puente)/.test(n))quitaTri(o,(x,z)=>{const k=cod(x,z);return(k>=1&&k<=4)||k===8});
  // muros y orillas de la costa vieja que quedan dentro de la tierra nueva (la ría del juego entraba hasta ahí)
  else if(D.zona==='mascara'&&/^(muro_costa|faldon|orilla|roca|playa)/.test(n))quitaTri(o,(x,z)=>{const k0=cod(x,z);if(k0===0||k0===5)return false;for(const r of[0,.04,.08,.13])for(let q=0;q<8;q++)if(cod(x+Math.cos(q*.785)*r,z+Math.sin(q*.785)*r)===4)return true;return false})});
 // ---------- 2. colisiones: celdas del mapa ----------
 {let nc=0;const i0=Math.floor((X0-MAPA.ox)*MAPA.res),i1=Math.ceil((X1-MAPA.ox)*MAPA.res),j0=Math.floor((Z0-MAPA.oy)*MAPA.res),j1=Math.ceil((Z1-MAPA.oy)*MAPA.res);
  for(let j=Math.max(0,j0);j<=Math.min(MAPA.h-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(MAPA.w-1,i1);i++){const x=MAPA.ox+i/MAPA.res,z=MAPA.oy+j/MAPA.res,k=cod(x,z);if(k<0)continue;
   const o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);if(k===2){if(t!==3){MI[o]=120;nc++}}else if(k===4){if(t===0||t===-1||t===6){MI[o]=40;MI[o+1]=Math.round(Math.max(0,D.yt)/MAPA.zmax*255);nc++}}else if(t===3){MI[o]=(k===1||k===7)?80:40;nc++}}
  try{EDR.clear()}catch(e){}E.celdas=nc}
 // ---------- 3. texturas ----------
 const tex=(w,h,f,rep=true)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');f(g,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const vid=(g,x,y,w,h)=>{g.fillStyle='#2e3a44';g.fillRect(x,y,w,h);g.fillStyle='rgba(170,195,215,.35)';g.fillRect(x+2,y+2,w*.42,h-4);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+w*.55,y+2,2,h-4)};
 // casco, plantas: ventana alta con recercado de granito, carpintería blanca y contraventanas; variante con balcón de forja
 const tCasco=(bal)=>tex(128,128,(g)=>{g.fillStyle='#ffffff';g.fillRect(0,0,128,128);g.fillStyle='#cfc6b4';g.fillRect(38,18,52,96);g.fillStyle='#f6f4ef';g.fillRect(43,23,42,84);vid(g,47,27,34,76);
  g.fillStyle='#e9e6df';g.fillRect(63,27,2,76);g.fillStyle='#bdb3a0';g.fillRect(32,112,64,6);
  if(bal){g.strokeStyle='#26292c';g.lineWidth=3;g.strokeRect(30,82,68,30);for(let k=0;k<9;k++){g.beginPath();g.moveTo(33+k*8,84);g.lineTo(33+k*8,110);g.stroke()}g.fillStyle='#9f9584';g.fillRect(28,110,72,5)}
  g.fillStyle='rgba(0,0,0,.05)';g.fillRect(0,124,128,4)});
 const tCascoB=tex(128,128,(g)=>{g.fillStyle='#ffffff';g.fillRect(0,0,128,128);g.fillStyle='#bdb19c';g.fillRect(36,22,56,106);g.fillStyle='#5a3b26';g.fillRect(42,30,44,98);g.fillStyle='#4a2f1d';g.fillRect(63,30,2,98);
  g.fillStyle='#bdb19c';g.beginPath();g.arc(64,30,28,Math.PI,0);g.fill();g.fillStyle='#5a3b26';g.beginPath();g.arc(64,30,22,Math.PI,0);g.fill();g.fillStyle='#cfc6b4';g.fillRect(0,0,128,10)});
 const tModerno=(bal)=>tex(128,128,(g)=>{g.fillStyle='#ffffff';g.fillRect(0,0,128,128);g.fillStyle='#e2e0dc';g.fillRect(20,22,88,14);vid(g,22,36,84,64);g.fillStyle='#f4f4f2';g.fillRect(20,36,88,3);g.fillRect(62,36,3,64);
  if(bal){g.fillStyle='rgba(200,215,225,.55)';g.fillRect(14,78,100,30);g.fillStyle='#d8d8d6';g.fillRect(12,106,104,6)}else{g.fillStyle='#d8d6d2';g.fillRect(18,100,92,6)}
  g.fillStyle='rgba(0,0,0,.06)';g.fillRect(0,0,128,4)});
 const tModernoB=tex(128,128,(g)=>{g.fillStyle='#ffffff';g.fillRect(0,0,128,128);g.fillStyle='#4a4f55';g.fillRect(6,14,116,20);vid(g,10,38,108,90);g.fillStyle='#2b2f33';g.fillRect(62,38,4,90);
  const cs=['#b5302a','#2f6c9a','#3d7d43','#c47a1e','#6a4a8c'];g.fillStyle=cs[(Math.random()*cs.length)|0];g.fillRect(14,18,60,12)});
 const tZoc=tex(64,64,(g)=>{g.fillStyle='#9a917f';g.fillRect(0,0,64,64);for(let r=0;r<4;r++)for(let k=0;k<3;k++){const v=140+((r*7+k*13)%30);g.fillStyle=`rgb(${v},${v-6},${v-18})`;g.fillRect(k*22+(r%2)*11-11,r*16+1,20,14)}});
 const tTeja=tex(64,64,(g)=>{g.fillStyle='#b4593a';g.fillRect(0,0,64,64);for(let r=0;r<8;r++){g.fillStyle=r%2?'#a24f33':'#c0653f';g.fillRect(0,r*8,64,6);g.fillStyle='rgba(60,20,10,.35)';for(let k=0;k<8;k++)g.fillRect(k*8+(r%2)*4,r*8,1,8)}});
 const tAsf=tex(64,64,(g)=>{g.fillStyle='#4b4d50';g.fillRect(0,0,64,64);for(let i=0;i<500;i++){const v=60+Math.random()*40;g.fillStyle=`rgba(${v},${v},${v+3},.6)`;g.fillRect(Math.random()*64,Math.random()*64,1,1)}});
 const tAce=tex(64,64,(g)=>{g.fillStyle='#b9b5ad';g.fillRect(0,0,64,64);g.fillStyle='#a19c93';for(let k=0;k<=4;k++){g.fillRect(k*16,0,1,64);g.fillRect(0,k*16,64,1)}});
 const tGra=tex(64,64,(g)=>{g.fillStyle='#a8a091';g.fillRect(0,0,64,64);for(let r=0;r<4;r++)for(let k=0;k<3;k++){const v=150+((r*11+k*17)%26);g.fillStyle=`rgb(${v},${v-5},${v-14})`;g.fillRect(k*24+(r%2)*12-12,r*16+1,22,14)}});
 const tEsc=tex(64,64,(g)=>{g.fillStyle='#a39b8c';g.fillRect(0,0,64,64);for(let r=0;r<8;r++){g.fillStyle=r%2?'#8f8778':'#b8b0a0';g.fillRect(0,r*8,64,5)}});
 const sillar=mat=>{mat.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vWn;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWn=(modelMatrix*vec4(transformed,1.)).xyz;');
   sh.fragmentShader='varying vec3 vWn;\nfloat hN(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {float ry=vWn.y*115.;float row=floor(ry);float u=(vWn.x+vWn.z)*58.+fract(row*.5)*2.;float jh=smoothstep(.0,.07,fract(ry))*smoothstep(1.,.93,fract(ry)),jv=smoothstep(.0,.05,fract(u))*smoothstep(1.,.95,fract(u));
     float bl=hN(vec3(floor(u),row,7.));float wall=step(.97,sampledDiffuseColor.r)*step(.97,sampledDiffuseColor.g);diffuseColor.rgb*=mix(1.,(.86+.18*bl)*mix(.74,1.,jh*jv),wall);}`)};mat.customProgramCacheKey=()=>'sillarBNU';return mat};
 const MW=(t,o={})=>new THREE.MeshStandardMaterial(Object.assign({map:t,vertexColors:true,roughness:.88},o));
 // materiales de pared: [casco encalado: planta, planta con balcón, bajo], [casco granito: ...], [ensanche: ...]
 const MAT=[[MW(tCasco(0)),MW(tCasco(1)),MW(tCascoB)],[sillar(MW(tCasco(0))),sillar(MW(tCasco(1))),sillar(MW(tCascoB))],[MW(tModerno(0)),MW(tModerno(1)),MW(tModernoB)]];
 const MZOC=new THREE.MeshStandardMaterial({map:tZoc,roughness:.95}),MTEJ=new THREE.MeshStandardMaterial({map:tTeja,roughness:.85}),MAZO=new THREE.MeshStandardMaterial({color:0x9c968c,roughness:.95});
 const MCOR=new THREE.MeshStandardMaterial({color:0xe9e5dc,roughness:.8});
 // paletas: casco encalado, casco granito, ensanche
 const PAL=[[[.97,.96,.93],[.98,.92,.78],[.95,.82,.56],[.99,.93,.66],[.78,.87,.93],[.8,.9,.78],[.96,.83,.8],[.97,.96,.93]],
  [[.86,.82,.74],[.8,.76,.69],[.9,.86,.78],[.84,.8,.72],[.86,.82,.74],[.8,.76,.69],[.9,.86,.78],[.84,.8,.72]],
  [[.97,.97,.95],[.98,.94,.84],[.9,.9,.89],[.96,.9,.8],[.99,.95,.78],[.97,.97,.95],[.95,.88,.82],[.92,.93,.92]]];
 // Sabarís (Puente Romano y alrededores): enlucido blanco, salmón, melocotón, crema, rojo teja y gris claro
 const PAL_SAB=[[.97,.96,.93],[.96,.82,.71],[.97,.87,.76],[.98,.94,.84],[.97,.96,.93],[.78,.42,.33],[.9,.9,.89],[.96,.9,.8]];
 // Panxón y Playa América: blanco, crema, ocre claro, granito, salmón y gris claro
 const PAL_PXN=[[.97,.96,.93],[.98,.94,.84],[.95,.95,.94],[.97,.9,.74],[.97,.96,.93],[.96,.84,.74],[.86,.82,.74],[.9,.91,.92]];
 const MPIZ=new THREE.MeshStandardMaterial({color:0x4a4f57,roughness:.75}),MCHR=new THREE.MeshStandardMaterial({color:0xb5382c,roughness:.6}),MCRI=new THREE.MeshStandardMaterial({color:0xa9c3cf,roughness:.12,metalness:.25});
 // cubos de geometría por material
 const CUB=new Map();const cubo=m=>{let q=CUB.get(m);if(!q){q={p:[],u:[],c:[],n:[]};CUB.set(m,q)}return q};
 const tri=(q,A,B,C_,uA,uB,uC,col,nrm)=>{// orienta el triángulo para que su cara mire hacia nrm
  const e1x=B[0]-A[0],e1y=B[1]-A[1],e1z=B[2]-A[2],e2x=C_[0]-A[0],e2y=C_[1]-A[1],e2z=C_[2]-A[2],cx=e1y*e2z-e1z*e2y,cy=e1z*e2x-e1x*e2z,cz=e1x*e2y-e1y*e2x;
  const ok=cx*nrm[0]+cy*nrm[1]+cz*nrm[2]>=0,P=ok?[A,B,C_]:[A,C_,B],U=ok?[uA,uB,uC]:[uA,uC,uB];for(let k=0;k<3;k++){q.p.push(...P[k]);q.u.push(...U[k]);q.c.push(...col);q.n.push(...nrm)}};
 const quad=(m,A,B,C_,D_,uA,uB,uC,uD,col,nrm)=>{const q=cubo(m);tri(q,A,B,C_,uA,uB,uC,col,nrm);tri(q,A,C_,D_,uA,uC,uD,col,nrm)};
 const BW=.042,BLANCO=[1,1,1];let rs=97;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const SUELO_EXTRA=[],PARED_EXTRA=[];
 // ---------- fachadas del casco y del frente marítimo (Street View jun 2026), solo en las paredes que dan a la calle ----------
 // 1 galería blanca corrida en las plantas sobre bajo de granito; 2 granito con balcones de forja; 3 encalado de color con
 // galería blanca en la última planta
 const tGal=tex(128,128,(g)=>{g.fillStyle='#f7f7f4';g.fillRect(0,0,128,128);for(let c=0;c<4;c++)for(let r=0;r<3;r++){vid(g,6+c*30,8+r*34,26,30)}g.fillStyle='#ffffff';g.fillRect(0,106,128,22);g.fillStyle='#e6e4de';for(let c=0;c<8;c++)g.fillRect(4+c*16,110,10,14)});
 const MGAL=new THREE.MeshStandardMaterial({map:tGal,roughness:.5,metalness:.05}),MGBL=new THREE.MeshStandardMaterial({color:0xf3f2ee,roughness:.7});PARED_EXTRA.push(MGAL,MGBL);
 const aCalle=(x0,z0,x1,z1,nrm)=>{for(const f of[.25,.5,.75]){const k=cod(x0+(x1-x0)*f+nrm[0]*.025,z0+(z1-z0)*f+nrm[2]*.025);if(k===1||k===7)return true}return false};
 const galeria=(x0,z0,x1,z1,ya,yb,nrm,L)=>{const m=Math.min(.004,L*.08),tx=(x1-x0)/L,tz=(z1-z0)/L,ax=x0+tx*m,az=z0+tz*m,bx=x1-tx*m,bz=z1-tz*m,o=.009,ox=nrm[0]*o,oz=nrm[2]*o,nv=(yb-ya)/FH,nu=Math.max(1,Math.round((L-2*m)/.03));
  quad(MGAL,[ax+ox,ya,az+oz],[bx+ox,ya,bz+oz],[bx+ox,yb,bz+oz],[ax+ox,yb,az+oz],[0,0],[nu,0],[nu,nv],[0,nv],BLANCO,nrm);
  quad(MGAL,[ax,ya,az],[ax+ox,ya,az+oz],[ax+ox,yb,az+oz],[ax,yb,az],[0,0],[.3,0],[.3,nv],[0,nv],BLANCO,[-tx,0,-tz]);quad(MGAL,[bx+ox,ya,bz+oz],[bx,ya,bz],[bx,yb,bz],[bx+ox,yb,bz+oz],[0,0],[.3,0],[.3,nv],[0,nv],BLANCO,[tx,0,tz]);
  quad(MGBL,[ax,ya,az],[bx,ya,bz],[bx+ox,ya,bz+oz],[ax+ox,ya,az+oz],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,-1,0]);quad(MGBL,[ax,yb,az],[ax+ox,yb,az+oz],[bx+ox,yb,bz+oz],[bx,yb,bz],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,1,0])};
 // 4: terrazas corridas con antepecho de cristal en los bloques de la playa y de la avenida (losa volada de un metro por planta)
 const terraza=(x0,z0,x1,z1,y0,nf,nrm,L)=>{const tx=(x1-x0)/L,tz=(z1-z0)/L,m=Math.min(.012,L*.12),ax=x0+tx*m,az=z0+tz*m,bx=x1-tx*m,bz=z1-tz*m,o=.0125,ox=nrm[0]*o,oz=nrm[2]*o,U=[[0,0],[1,0],[1,1],[0,1]];
  for(let k=1;k<nf;k++){const y=y0+k*FH,e=.005,h=.026;
   quad(MGBL,[ax+ox,y-e,az+oz],[bx+ox,y-e,bz+oz],[bx+ox,y+e*.4,bz+oz],[ax+ox,y+e*.4,az+oz],...U,BLANCO,nrm);quad(MGBL,[ax,y-e,az],[bx,y-e,bz],[bx+ox,y-e,bz+oz],[ax+ox,y-e,az+oz],...U,BLANCO,[0,-1,0]);
   quad(MGBL,[ax,y+e*.4,az],[bx,y+e*.4,bz],[bx+ox,y+e*.4,bz+oz],[ax+ox,y+e*.4,az+oz],...U,BLANCO,[0,1,0]);
   quad(MCRI,[ax+ox,y+e*.4,az+oz],[bx+ox,y+e*.4,bz+oz],[bx+ox,y+h,bz+oz],[ax+ox,y+h,az+oz],...U,BLANCO,nrm);
   for(const[px,pz,s]of[[ax,az,-1],[bx,bz,1]]){quad(MGBL,[px,y-e,pz],[px+ox,y-e,pz+oz],[px+ox,y+h,pz+oz],[px,y+h,pz],...U,BLANCO,[tx*s,0,tz*s]);quad(MGBL,[px,y-e,pz],[px+ox,y-e,pz+oz],[px+ox,y+h,pz+oz],[px,y+h,pz],...U,BLANCO,[-tx*s,0,-tz*s])}}};
 const bnuPiel=(fa,x0,z0,x1,z1,y0,nf,col,nrm,L,nb)=>{if(!aCalle(x0,z0,x1,z1,nrm)||L<.02)return false;const yt=y0+nf*FH,G1=[1,1,1];
  if(fa===4){quad(MAT[2][2],[x0,y0,z0],[x1,y0,z1],[x1,y0+FH,z1],[x0,y0+FH,z0],[0,0],[nb,0],[nb,1],[0,1],col,nrm);quad(MAT[2][0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt,z1],[x0,yt,z0],[0,0],[nb,0],[nb,nf-1],[0,nf-1],col,nrm);if(L>.07)terraza(x0,z0,x1,z1,y0,nf,nrm,L);return true}
  quad(MAT[1][2],[x0,y0,z0],[x1,y0,z1],[x1,y0+FH,z1],[x0,y0+FH,z0],[0,0],[nb,0],[nb,1],[0,1],G1,nrm);            // bajo de granito
  if(fa===1){quad(MAT[1][0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt,z1],[x0,yt,z0],[0,0],[nb,0],[nb,nf-1],[0,nf-1],G1,nrm);galeria(x0,z0,x1,z1,y0+FH+.004,yt-.006,nrm,L)}
  else if(fa===2)quad(MAT[1][1],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt,z1],[x0,yt,z0],[0,0],[nb,0],[nb,nf-1],[0,nf-1],G1,nrm);
  else{if(nf>2)quad(MAT[0][0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt-FH,z1],[x0,yt-FH,z0],[0,0],[nb,0],[nb,nf-2],[0,nf-2],col,nrm);quad(MAT[0][0],[x0,yt-FH,z0],[x1,yt-FH,z1],[x1,yt,z1],[x0,yt,z0],[0,0],[nb,0],[nb,1],[0,1],col,nrm);galeria(x0,z0,x1,z1,yt-FH+.003,yt-.006,nrm,L)}
  return true};
 // ---------- 4. casas ----------
 let ne=0;const OBSN=[];
 for(const[tipo,pal,nf,ymin,ysu,H,TJ,wi,fa,tj]of D.ed){const n=H.length/2,P=[];for(let i=0;i<n;i++)P.push([H[2*i],H[2*i+1]]);
  let A2=0;for(let i=0;i<n;i++){const[x0,z0]=P[i],[x1,z1]=P[(i+1)%n];A2+=x0*z1-x1*z0}const sg=A2>0?1:-1;
  const gran=(tipo===0&&pal<2)||(PXN&&tipo===1&&pal===6&&nf<4),fam=gran?1:tipo===0?0:2,col=tipo===2?[.93,.92,.9]:PXN&&tipo===1?PAL_PXN[pal]:(tipo===1&&D.paleta==='sabaris'?PAL_SAB[pal]:PAL[fam===1?1:(tipo===0?0:2)][pal]);
  const conBal=tipo!==2&&rn()<(tipo===0?.45:.55),y0=Math.min(ysu,ymin+.018)+.003,ytop=y0+Math.max(1,nf)*FH;   // en cuesta, la parte alta del bajo queda bajo tierra (zócalo de medio metro como mucho)
  for(let i=0;i<n;i++){const[x0,z0]=P[i],[x1,z1]=P[(i+1)%n],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<1e-5)continue;
   const nrm=[sg*dz/L,0,-sg*dx/L],nb=L<BW*.6?L/BW:Math.max(1,Math.round(L/BW));
   // zócalo hasta la cota más alta del suelo
   if(y0-ymin>.002){const v=(y0-ymin)/.03;quad(MZOC,[x0,ymin,z0],[x1,ymin,z1],[x1,y0,z1],[x0,y0,z0],[0,0],[L/.03,0],[L/.03,v],[0,v],BLANCO,nrm)}
   // en Puente Romano, la piel de su tipo de fachada (sabPiel, sabaris.js); si no, bajo y plantas genéricos
   if(!fa&&PXN&&nf>3&&L>.09&&!enCasa((x0+x1)/2+nrm[0]*.04,(z0+z1)/2+nrm[2]*.04))terraza(x0,z0,x1,z1,y0,nf,nrm,L);
   if(!(fa&&(D.paleta==='sabaris'?(typeof sabPiel==='function'&&sabPiel(fa,quad,x0,z0,x1,z1,y0,nf,FH,col,nrm,L,MTEJ)):bnuPiel(fa,x0,z0,x1,z1,y0,nf,col,nrm,L,nb)))){
   // bajo
   quad((D.paleta==='sabaris'||PXN)&&tipo!==0&&nf<=3?MAT[gran?1:2][0]:MAT[fam][2],[x0,y0,z0],[x1,y0,z1],[x1,y0+FH,z1],[x0,y0+FH,z0],[0,0],[nb,0],[nb,1],[0,1],col,nrm);   // en las casas de Sabarís, bajo de vivienda (no de tiendas)
   // plantas
   if(nf>1){const nv=nf-1;quad(MAT[fam][conBal&&(i%2===0)?1:0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,ytop,z1],[x0,ytop,z0],[0,0],[nb,0],[nb,nv],[0,nv],col,nrm)}}
   // alero / cornisa
   const ox=nrm[0]*.0035,oz=nrm[2]*.0035;quad(MCOR,[x0,ytop-.004,z0],[x1,ytop-.004,z1],[x1+ox,ytop,z1+oz],[x0+ox,ytop,z0+oz],[0,0],[1,0],[1,1],[0,1],BLANCO,[nrm[0]*.6,.8,nrm[2]*.6])}
  // tejado
  const MT_=tj===2?MPIZ:tj===3?MCHR:MTEJ;
  if(TJ.length===H.length){const hr=Math.min(.06,wi*1.3+.006);const Q=[];for(let i=0;i<n;i++)Q.push([TJ[2*i],TJ[2*i+1]]);
   for(let i=0;i<n;i++){const A=[P[i][0],ytop,P[i][1]],B=[P[(i+1)%n][0],ytop,P[(i+1)%n][1]],C_=[Q[(i+1)%n][0],ytop+hr,Q[(i+1)%n][1]],D_=[Q[i][0],ytop+hr,Q[i][1]];
    const ex=B[0]-A[0],ez=B[2]-A[2],L=Math.hypot(ex,ez)||1,nx=sg*ez/L,nz=-sg*ex/L,nrm=[nx*.5,.86,nz*.5];
    quad(MT_,A,B,C_,D_,[A[0]/.03,A[2]/.03],[B[0]/.03,B[2]/.03],[C_[0]/.03,C_[2]/.03],[D_[0]/.03,D_[2]/.03],BLANCO,nrm)}
   const sh=THREE.ShapeUtils.triangulateShape(Q.map(p=>new THREE.Vector2(p[0],p[1])),[]);const q=cubo(MT_);
   for(const[i,j,k]of sh)tri(q,[Q[i][0],ytop+hr,Q[i][1]],[Q[j][0],ytop+hr,Q[j][1]],[Q[k][0],ytop+hr,Q[k][1]],[Q[i][0]/.03,Q[i][1]/.03],[Q[j][0]/.03,Q[j][1]/.03],[Q[k][0]/.03,Q[k][1]/.03],BLANCO,[0,1,0])}
  else{const sh=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);const m=tj!==undefined?(tj?MT_:MAZO):tipo===1?MAZO:MTEJ,q=cubo(m),yt=ytop+(tipo===1?.001:.004);
   for(const[i,j,k]of sh)tri(q,[P[i][0],yt,P[i][1]],[P[j][0],yt,P[j][1]],[P[k][0],yt,P[k][1]],[P[i][0]/.03,P[i][1]/.03],[P[j][0]/.03,P[j][1]/.03],[P[k][0]/.03,P[k][1]/.03],BLANCO,[0,1,0])}
  ne++}
 // ---------- 5. calles, aceras, rúas peatonales, escaleiras y prazas ----------
 const MASF=new THREE.MeshStandardMaterial({map:tAsf,roughness:.95,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 const MACE=new THREE.MeshStandardMaterial({map:tAce,roughness:.9,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const MGRA=new THREE.MeshStandardMaterial({map:tGra,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const MESC=new THREE.MeshStandardMaterial({map:tEsc,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const cinta=(m,Pp,hw,dy,tile)=>{const n=Pp.length/3;if(n<2)return;const q=cubo(m);let s=0;const L=[],R=[],S=[];
  for(let i=0;i<n;i++){const ia=Math.max(0,i-1),ib=Math.min(n-1,i+1),dx=Pp[ib*3]-Pp[ia*3],dz=Pp[ib*3+1]-Pp[ia*3+1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,x=Pp[i*3],z=Pp[i*3+1],y=Pp[i*3+2]+dy;
   if(i)s+=Math.hypot(x-Pp[i*3-3],z-Pp[i*3-2]);L.push([x+nx*hw,y,z+nz*hw]);R.push([x-nx*hw,y,z-nz*hw]);S.push(s/tile)}
  const vw=2*hw/tile;for(let i=0;i<n-1;i++){tri(q,L[i],R[i],R[i+1],[0,S[i]],[vw,S[i]],[vw,S[i+1]],BLANCO,[0,1,0]);tri(q,L[i],R[i+1],L[i+1],[0,S[i]],[vw,S[i+1]],[0,S[i+1]],BLANCO,[0,1,0])}};
 // superficies unidas (una por capa, con huecos): sin solapes ni picos en cruces y glorietas
 const sup=(m,anillos,dy,tile)=>{const V=[],Y=[];const cont=[],hol=[];anillos.forEach((A,r)=>{const R=[];for(let i=0;i<A.length;i+=3){R.push(new THREE.Vector2(A[i],A[i+1]));Y.push(A[i+2])}(r?hol:cont).push(...(r?[R]:R));V.push(...R)});
  const q=cubo(m);for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(cont,hol)){const P=[V[i],V[j],V[k]],H=[Y[i],Y[j],Y[k]];tri(q,[P[0].x,H[0]+dy,P[0].y],[P[1].x,H[1]+dy,P[1].y],[P[2].x,H[2]+dy,P[2].y],[P[0].x/tile,P[0].y/tile],[P[1].x/tile,P[1].y/tile],[P[2].x/tile,P[2].y/tile],BLANCO,[0,1,0])}};
 if(D.cap){for(const A of D.cap.ace||[])sup(MACE,A,.0022,.02);for(const A of D.cap.asf||[])sup(MASF,A,.003,.03);for(const A of D.cap.gra||[])sup(MGRA,A,.0026,.02);for(const A of D.cap.esc||[])sup(MESC,A,.0026,.02)}
 for(const[cl,an,ac,Pp]of D.ca){if(cl===0){if(ac>0)cinta(MACE,Pp,an/2+ac,.0022,.02);cinta(MASF,Pp,an/2,.003,.03)}else cinta(cl===2?MESC:MGRA,Pp,an/2,.0026,.02)}
 for(const Pp of D.pz){const n=Pp.length/3,Q=[];for(let i=0;i<n;i++)Q.push(new THREE.Vector2(Pp[3*i],Pp[3*i+1]));const sh=THREE.ShapeUtils.triangulateShape(Q,[]),q=cubo(MGRA);
  for(const[i,j,k]of sh)tri(q,[Pp[3*i],Pp[3*i+2]+.0024,Pp[3*i+1]],[Pp[3*j],Pp[3*j+2]+.0024,Pp[3*j+1]],[Pp[3*k],Pp[3*k+2]+.0024,Pp[3*k+1]],[Pp[3*i]/.02,Pp[3*i+1]/.02],[Pp[3*j]/.02,Pp[3*j+1]/.02],[Pp[3*k]/.02,Pp[3*k+1]/.02],BLANCO,[0,1,0])}
 // ---------- 5b. tierra nueva (donde el juego tenía agua y de verdad hay tierra) y su ribazo hasta el agua ----------
 const MTIE=new THREE.MeshStandardMaterial({color:0x6f7f3c,roughness:1}),MRIB=new THREE.MeshStandardMaterial({color:0x6b5d48,roughness:1});
 for(const H of D.tierra||[]){const n=H.length/2,Q=[];for(let i=0;i<n;i++)Q.push(new THREE.Vector2(H[2*i],H[2*i+1]));const y=D.yt,q=cubo(MTIE);
  for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(Q,[]))tri(q,[Q[i].x,y,Q[i].y],[Q[j].x,y,Q[j].y],[Q[k].x,y,Q[k].y],[0,0],[1,0],[0,1],BLANCO,[0,1,0]);
  let A2=0;for(let i=0;i<n;i++){const a_=Q[i],b_=Q[(i+1)%n];A2+=a_.x*b_.y-b_.x*a_.y}const sg=A2>0?1:-1;
  for(let i=0;i<n;i++){const a_=Q[i],b_=Q[(i+1)%n],dx=b_.x-a_.x,dz=b_.y-a_.y,L=Math.hypot(dx,dz)||1,nx=sg*dz/L,nz=-sg*dx/L;
   quad(MRIB,[a_.x,y,a_.y],[b_.x,y,b_.y],[b_.x+nx*.02,-.075,b_.y+nz*.02],[a_.x+nx*.02,-.075,a_.y+nz*.02],[0,0],[1,0],[1,1],[0,1],BLANCO,[nx*.7,.7,nz*.7])}}
 if(cubo(MTIE).p.length)SUELO_EXTRA.push(MTIE);
 // árboles de la pradera: tilos, plátanos, olivos y algún liquidámbar
 if(D.arb&&D.arb.length&&!(ARR.on&&D.arb.every(([x,z,y,t,e])=>arbPon(x,y,z,.017*e,.058*e,'fr',[null,0x5d8a3a,0x7b8a63,0x9a7a34][t])))){const CO=[0x4e7a34,0x5d8a3a,0x6f7f4a,0x7a6a2e],TR=new THREE.MeshStandardMaterial({color:0x5e4c3c,roughness:1});
  const gT=new THREE.CylinderGeometry(.0013,.0019,.03,6);gT.translate(0,.015,0);const gC=new THREE.IcosahedronGeometry(.016,1);gC.scale(1,.85,1);gC.translate(0,.042,0);
  const mT=new THREE.InstancedMesh(gT,TR,D.arb.length);const mC=CO.map(c=>new THREE.InstancedMesh(gC,new THREE.MeshStandardMaterial({color:c,roughness:.95}),D.arb.length));const nC=[0,0,0,0];
  D.arb.forEach(([x,z,y,t,e],i)=>{M4.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(e,e,e));mT.setMatrixAt(i,M4);mC[t].setMatrixAt(nC[t]++,M4)});
  mT.castShadow=true;mT.userData.plano=1;G.add(mT);mC.forEach((m,t)=>{m.count=nC[t];m.castShadow=true;m.userData.plano=1;m.name='arboles_pradera';G.add(m)})}
 // monte: carballos y pinos de copa sencilla (pocas caras, son muchos)
 if(D.bos&&D.bos.length&&!(ARR.on&&D.bos.every(([x,z,y,t,e])=>arbPon(x,y,z,.022*e,.08*e,t===1?'pi':'fr')))){const CO=[0x3e5f2a,0x2f4f2a,0x4a6a30],TR=new THREE.MeshStandardMaterial({color:0x564434,roughness:1});
  const gT=new THREE.CylinderGeometry(.0015,.0022,.04,5);gT.translate(0,.02,0);const gC=new THREE.IcosahedronGeometry(.02,0);gC.scale(1,1.1,1);gC.translate(0,.055,0);
  const mT=new THREE.InstancedMesh(gT,TR,D.bos.length);const mC=CO.map(c=>new THREE.InstancedMesh(gC,new THREE.MeshStandardMaterial({color:c,roughness:1,flatShading:true}),D.bos.length));const nC=[0,0,0];
  D.bos.forEach(([x,z,y,t,e],i)=>{M4.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),i*2.3),new THREE.Vector3(e,e,e));mT.setMatrixAt(i,M4);mC[t].setMatrixAt(nC[t]++,M4)});
  mT.userData.plano=1;G.add(mT);mC.forEach((m,t)=>{m.count=nC[t];m.castShadow=true;m.userData.plano=1;m.name='monte_ria';G.add(m)})}
 // puentes nuevos: cara lateral del tablero y pretil de granito a los dos lados
 {const MPU=new THREE.MeshStandardMaterial({color:0xa9a294,roughness:.9});for(const[an,Pp]of D.pu||[]){const n=Pp.length/3;
  for(const lado of[-1,1]){let prev=null;for(let i=0;i<n;i++){const ia=Math.max(0,i-1),ib=Math.min(n-1,i+1),dx=Pp[ib*3]-Pp[ia*3],dz=Pp[ib*3+1]-Pp[ia*3+1],l=Math.hypot(dx,dz)||1,nx=-dz/l*lado,nz=dx/l*lado;
   const x=Pp[3*i]+nx*an/2,z=Pp[3*i+1]+nz*an/2,y=Pp[3*i+2];if(prev){const[px,pz,py]=prev;quad(MPU,[px,py-.012,pz],[x,y-.012,z],[x,y+.012,z],[px,py+.012,pz],[0,0],[1,0],[1,1],[0,1],BLANCO,[nx,0,nz]);
    quad(MPU,[px,py+.012,pz],[x,y+.012,z],[x-nx*.003,y+.012,z-nz*.003],[px-nx*.003,py+.012,pz-nz*.003],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,1,0]);quad(MPU,[px-nx*.003,py+.012,pz-nz*.003],[x-nx*.003,y+.012,z-nz*.003],[x-nx*.003,y,z-nz*.003],[px-nx*.003,py,pz-nz*.003],[0,0],[1,0],[1,1],[0,1],BLANCO,[-nx,0,-nz])}prev=[x,z,y]}}}
  if(cubo(MPU).p.length)PARED_EXTRA.push(MPU)}
 // farolas fernandinas de tres brazos (peana, fuste, cruceta y faroles)
 if(D.far&&D.far.length){const n=D.far.length,HI=new THREE.MeshStandardMaterial({color:0x24272a,roughness:.55,metalness:.5}),LU=new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffe2a8,emissiveIntensity:.6,roughness:.3});
  const gP=new THREE.CylinderGeometry(.0017,.0026,.05,8);gP.translate(0,.025,0);const gB=new THREE.BoxGeometry(.007,.006,.007);gB.translate(0,.003,0);const gX=new THREE.BoxGeometry(.019,.0012,.0012);gX.translate(0,.052,0);
  const gL=new THREE.CylinderGeometry(.0026,.0016,.0065,6);const gC=new THREE.ConeGeometry(.003,.003,6);
  const IM=(g,m)=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.plano=1;x.name='farolas_nucleo';G.add(x);return x};const P_=IM(gP,HI),B_=IM(gB,HI),X_=IM(gX,HI),L1=IM(gL,LU),L2=IM(gL,LU),L3=IM(gL,LU),C1=IM(gC,HI),C2=IM(gC,HI),C3=IM(gC,HI);
  const q=new THREE.Quaternion(),e=new THREE.Euler(),s1=new THREE.Vector3(1,1,1),v=new THREE.Vector3();
  D.far.forEach(([x,z,y],i)=>{const a=(x*37+z*53)%Math.PI;e.set(0,a,0);q.setFromEuler(e);M4.compose(v.set(x,y,z),q,s1);P_.setMatrixAt(i,M4);B_.setMatrixAt(i,M4);X_.setMatrixAt(i,M4);
   const L=[[.009,0],[-.009,0],[0,.009]];[[L1,C1],[L2,C2],[L3,C3]].forEach(([l,c],k)=>{const dx=Math.cos(a)*L[k][0]+Math.sin(a)*L[k][1],dz=-Math.sin(a)*L[k][0]+Math.cos(a)*L[k][1];
    M4.compose(v.set(x+dx,y+.057,z+dz),q,s1);l.setMatrixAt(i,M4);M4.compose(v.set(x+dx,y+.0618,z+dz),q,s1);c.setMatrixAt(i,M4)})})}
 // ---------- 6. mallas ----------
 const SUELO=new Set([MASF,MACE,MGRA,MESC,...SUELO_EXTRA]);const PARED=new Set([...MAT.flat(),MZOC,...PARED_EXTRA,...(typeof sabPielMats==='function'?sabPielMats():[])]);
 const LCUB=[];for(const[m,q]of CUB){if(!q.p.length)continue;if(!JU){LCUB.push([m,q]);continue}   // Panxón es largo: cada material, en celdas de 8 u, para que no se dibuje lo que queda fuera de la vista
  const T_=new Map();for(let t=0;t<q.p.length/9;t++){const k=Math.floor(q.p[t*9]/8)+','+Math.floor(q.p[t*9+2]/8);let d=T_.get(k);if(!d)T_.set(k,d={p:[],u:[],c:[],n:[]});for(let i=0;i<9;i++){d.p.push(q.p[t*9+i]);d.c.push(q.c[t*9+i]);d.n.push(q.n[t*9+i])}for(let i=0;i<6;i++)d.u.push(q.u[t*6+i])}
  for(const d of T_.values())LCUB.push([m,d])}
 for(const[m,q]of LCUB){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));if(m.vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(q.c,3));g.computeBoundingBox();g.computeBoundingSphere();
  const mm=new THREE.Mesh(g,m);mm.userData.plano=1;mm.receiveShadow=true;mm.castShadow=PARED.has(m);mm.name=m===MTIE?'tierra_nueva_nucleo':m===MRIB?'ribazo_nucleo':SUELO.has(m)?'calles_nucleo_baiona':(m===MTEJ||m===MAZO||m===MPIZ||m===MCHR?'tejados_nucleo_baiona':'casas_nucleo_baiona');G.add(mm);
  if(SUELO.has(m)||PARED.has(m)){try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}}
  if(SUELO.has(m)&&typeof GROUND!=='undefined')GROUND.push(mm);if(PARED.has(m))OBSN.push(mm)}
 if(PXN&&typeof pnxCrea==='function')try{pnxCrea(G,D)}catch(e){console.warn('panxon',e);E.errP=String(e)+' '+String(e.stack).slice(0,500)}
 root.add(G);G.updateMatrixWorld(true);
 if(window.OBST)for(const o of OBSN)window.OBST.push(o);try{EDR.clear()}catch(e){}
 E.G=G;E.ace=ocu.ace;E.n=[ne,D.nca||D.ca.length,D.pz.length,ocu.tri,ocu.ins,E.celdas,(D.arb||[]).length];E.ms=Math.round(performance.now()-t0);if(fn==='baiona_nucleo.json'){BNU.G=G;BNU.n=E.n;BNU.ms=E.ms}}
// ---------- fin de baionanucleo.js
