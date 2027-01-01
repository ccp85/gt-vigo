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
// Las fachadas van a escala real (8 vanos distintos por textura, con relieve y brillo del cristal), balcones de forja con vuelo,
// aleros, chimeneas, tejas de tonos distintos, aceras con bordillo y la avenida (PO-552) con sus dos carriles y aparcamiento.
// Y en Panxón y Playa América (panxon_nucleo.json, herramientas/panxon_hornear.py): allí las calles del juego ya son las
// reales y se quedan (D.calles==='juego'); casas del IGN y de OSM con el tejado que se ve en la ortofoto (teja, pizarra, azotea),
// terrazas corridas en los bloques de la playa, y lo demás (paseo, dunas, piscinas, pistas) en panxon.js.
// De Canido a Nigrán por la costa (canido_nucleo.json, herramientas/canido_hornear.py), igual que Panxón; lo propio va en canido.js.
// Sabarís, A Ramallosa y Puente Romano van en una malla única (D.malla, herramientas/ramallosa_hornear.py): asfalto, aceras, sendas
// y terreno comparten vértices y altura, lo viejo se recorta justo en el borde (rmlRecorta) y las celdas del mapa salen del mismo
// ráster (ninguna calle queda en agua). La ría do Miñor, su marisma, la Ponte Nova con sus barandillas y las farolas, en rmlExtras.
// Las casas nuevas chocan (celdas del mapa y OBST) y las calles son suelo (GROUND). Con ?nucleo=0 se ve como antes.
window.__BNU_ON=!/[?&]nucleo=0/.test(location.search);window.__BNU_CAJA=[-52.0,172.3,-36.3,184.0];   // recuadro del núcleo (el mismo que baiona_nucleo.json)
const BNU={};window.__BNU=BNU;
// y en Cangas (cangas_nucleo.json, herramientas/cangas_nucleo_hornear.py): el juego no tenía casas al sur de z = -14, así que
// faltaban el casco vello, el frente del porto, San Roque y Rodeira. Paleta 'cangas': granito con balcones de forja y galerías
// verdes o blancas en el casco, bloques grises y crema con bajos comerciales y toldos en el porto y el ensanche, naves de la lonxa,
// tejados con el color de la ortofoto, plátanos de la Alameda, terrazas con sombrillas y coches en los aparcamientos.
// y en Moaña, dos: el casco y el porto rehechos con sus calles reales (moana_casco.json, paleta 'cangas', herramientas/moana_casco_hornear.py)
// y el resto, del paseo a Meira, con las calles del juego (moana_nucleo.json, paleta 'panxon', herramientas/moana_hornear.py).
// O Hío, Nerga, Barra, Donón y Vilanova (hio_nucleo.json, en la zona «ria») y Aldán (aldan_nucleo.json, en «cangas»): herramientas/hio_hornear.py.
const BNU_F={baiona:['baiona_nucleo.json','sabaris_nucleo.json','panxon_nucleo.json','canido_nucleo.json'],cangas:['cangas_nucleo.json','aldan_nucleo.json'],ria:['hio_nucleo.json'],moana:['moana_casco.json','moana_nucleo.json']};BNU.z={};BNU.r={};
function bnuChk(){if(!window.__BNU_ON||!MAPA||!MI)return;for(const id in BNU_F){const z=ZROOTS.find(q=>q.root&&q.root.name===id&&q.root.parent);if(!z||BNU.r[id]===z.root)continue;
 const r=z.root;BNU.r[id]=r;if(id==='baiona')BNU.root=r;
 for(const fn of BNU_F[id]){const E=BNU.z[fn]||(BNU.z[fn]={});
  (E.carga||(E.carga=fetch(fn).then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{E.datos=d;if(BNU.r[id]!==r||!r.parent)return;
   const t1=performance.now();
   // en Baiona, después de baiona2 (su grupo y el aplanado del paseo, que ya va horneado en estas alturas); en Cangas, después de
   // las parcelas de bouzas.js y de la Colexiata de morrazo.js
   const espera=()=>{if(id==='baiona'){const B2=window.__BYN2;const PB=typeof PARC!=='undefined'&&PARC.baiona;   // y después de las parcelas: si llegan más tarde, sus muros viejos se quedarían dentro de las casas nuevas
     return!B2||!B2.G||B2.G.parent!==r||(B2.plano===undefined&&!B2.err&&!/[?&]plano=0/.test(location.search))||!!(PB&&!PB.err&&!(PB.G&&PB.G.parent===r))}
    const A=window.__PARC&&__PARC[id],B=window.__MRZ&&__MRZ[id];return!(A&&(A.err||(A.G&&A.G.parent===r)))||!(B&&(B.err||r.getObjectByName(id+'_morrazo')))};
   const va=()=>{if(!r.parent||BNU.r[id]!==r)return;if(espera()&&performance.now()-t1<25000){setTimeout(va,500);return}
    try{bnuCrea(r,d,fn,E)}catch(e){console.warn('baionanucleo',fn,e);E.err=BNU.err=String(e)+' '+String(e.stack).slice(0,600)}};setTimeout(va,600)})
   .catch(e=>{E.carga=null;console.warn('baionanucleo json',fn,e)})}}}
// ---------- Sabarís y A Ramallosa: malla única de suelo y calles, ría, marisma y Ponte Nova ----------
function rmlDom(D){const Q=D.dom,n=Q.length/2;return(x,z)=>{let k=false;for(let i=0,j=n-1;i<n;j=i++){const xi=Q[2*i],zi=Q[2*i+1],xj=Q[2*j],zj=Q[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)k=!k}return k}}
// los árboles que otros módulos apuntan ahí dentro (jardines viejos, parcelas) no se plantan: la malla trae los suyos
const RML_CAJA=[-24,177.5,-8,191.5],RML_BARRA=[-24.1,177.4,-18.6,177.4,-18.6,180.9,-22.2,182.55,-23,182.62,-23.72,182.34,-24.1,182.12];
if(window.__BNU_ON&&typeof arbPon==='function'){const en=(x,z)=>x>RML_CAJA[0]&&x<RML_CAJA[2]&&z>RML_CAJA[1]&&z<RML_CAJA[3]&&!rmlDom({dom:RML_BARRA})(x,z),orig=arbPon;arbPon=function(x,y,z,...r){if(!BNU.planta&&en(x,z))return true;return orig(x,y,z,...r)}}
// casas viejas: fuera enteras si alguna de sus esquinas pisa el recuadro (sin medias casas en el borde)
function rmlCasas(root,D){const en=rmlDom(D),[X0,Z0,X1,Z1]=D.caja,m=1.2,V=new THREE.Vector3();let n=0;root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|piezas|zocalo|muros_bouzas)/.test(o.name||''))return;let p=o.parent;while(p&&p!==root){if(p.userData.nucleo||/^(sabaris|nigran|baiona2)_detalle$|_morrazo$/.test(p.name))return;p=p.parent}
  const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<X0||bb.min.x>X1||bb.max.z<Z0||bb.min.z>Z1)return;
  const K=new Map(),pa=[],mal=[],ids=new Int32Array(pos.count).fill(-1),f=a=>{while(pa[a]!==a)a=pa[a]=pa[pa[a]];return a};for(let i=0;i<pos.count;i++){V.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);if(V.x<X0-m||V.x>X1+m||V.z<Z0-m||V.z>Z1+m)continue;const k=Math.round(V.x*1500)+','+Math.round(V.z*1500);let j=K.get(k);if(j===undefined){j=pa.length;K.set(k,j);pa.push(j);mal.push(en(V.x,V.z)?1:0)}ids[i]=j}
  const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;for(let i=0;i+2<cnt;i+=3){const a=ids[I(i)],b=ids[I(i+1)],c=ids[I(i+2)];for(const[u,v]of[[a,b],[b,c]])if(u>=0&&v>=0){const r=f(u),s=f(v);if(r!==s){pa[r]=s;mal[s]|=mal[r]}}}
  let ch=0;for(let i=0;i+2<cnt;i+=3){const a=Math.max(ids[I(i)],ids[I(i+1)],ids[I(i+2)]);if(a<0||!mal[f(a)])continue;if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}
  if(ch){n+=ch;if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}}});return n}
// quita de las mallas viejas lo que cae dentro del recuadro; los triángulos que lo cruzan se parten en trocitos y se queda solo lo de fuera
function rmlRecorta(root,D,ocu){const en=rmlDom(D),[X0,Z0,X1,Z1]=D.caja,RE=/^(tierra|verde|verde_paseo|roca|playa|orilla|calzada|aceras|labio|lineas|faldon|muro_costa|puentes|baranda_puente)/,L=[],V=new THREE.Vector3();
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||!RE.test(o.name||''))return;let p=o.parent;while(p&&p!==root){if(p.userData.nucleo||/_detalle$|_morrazo$/.test(p.name))return;p=p.parent}L.push(o)});
 for(const o of L){const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!pos)continue;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<X0||bb.min.x>X1||bb.max.z<Z0||bb.min.z>Z1)continue;
  const n=pos.count,W=new Float32Array(n*3);for(let i=0;i<n;i++){V.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);W[3*i]=V.x;W[3*i+1]=V.y;W[3*i+2]=V.z}
  const fino=/^(tierra|verde|playa|roca)/.test(o.name)?.045:.024,ks=Object.keys(g.attributes),sz=ks.map(k=>g.attributes[k].itemSize),out=ks.map(()=>[]),I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:n,GE=['getX','getY','getZ','getW'];let ch=0;
  const lee=v=>ks.map((k,q)=>{const a=g.attributes[k],r=[];for(let c=0;c<sz[q];c++)r.push(a[GE[c]](v));return r}),med=(A,B)=>({x:(A.x+B.x)/2,z:(A.z+B.z)/2,a:A.a.map((r,q)=>r.map((v,c)=>(v+B.a[q][c])/2))});
  const parte=(A,B,C,pf)=>{const x0=Math.min(A.x,B.x,C.x),x1=Math.max(A.x,B.x,C.x),z0=Math.min(A.z,B.z,C.z),z1=Math.max(A.z,B.z,C.z),mete=()=>{for(const v of[A,B,C])v.a.forEach((r,q)=>out[q].push(...r))};
   if(x1<X0||x0>X1||z1<Z0||z0>Z1){mete();return}const la=Math.hypot(A.x-B.x,A.z-B.z),lb=Math.hypot(B.x-C.x,B.z-C.z),lc=Math.hypot(C.x-A.x,C.z-A.z),m=Math.max(la,lb,lc);
   if(m<.4){const k=(en(A.x,A.z)?1:0)+(en(B.x,B.z)?1:0)+(en(C.x,C.z)?1:0);if(k===3)return;if(k===0&&!en((A.x+B.x+C.x)/3,(A.z+B.z+C.z)/3)){mete();return}}
   if(m<fino||pf>16){if(!en((A.x+B.x+C.x)/3,(A.z+B.z+C.z)/3))mete();return}
   if(m===la){const M=med(A,B);parte(A,M,C,pf+1);parte(M,B,C,pf+1)}else if(m===lb){const M=med(B,C);parte(A,B,M,pf+1);parte(A,M,C,pf+1)}else{const M=med(C,A);parte(A,B,M,pf+1);parte(M,B,C,pf+1)}};
  for(let i=0;i+2<cnt;i+=3){const a=I(i),b=I(i+1),c=I(i+2);if(a===b||b===c)continue;const x0=Math.min(W[3*a],W[3*b],W[3*c]),x1=Math.max(W[3*a],W[3*b],W[3*c]),z0=Math.min(W[3*a+2],W[3*b+2],W[3*c+2]),z1=Math.max(W[3*a+2],W[3*b+2],W[3*c+2]);if(x1<X0||x0>X1||z1<Z0||z0>Z1)continue;
   if(x1-x0<.4&&z1-z0<.4){const k=(en(W[3*a],W[3*a+2])?1:0)+(en(W[3*b],W[3*b+2])?1:0)+(en(W[3*c],W[3*c+2])?1:0);if(k===0&&!en((x0+x1)/2,(z0+z1)/2))continue;if(k<3)parte(...[a,b,c].map(v=>({x:W[3*v],z:W[3*v+2],a:lee(v)})),0)}
   else{const l0=out[0].length;parte(...[a,b,c].map(v=>({x:W[3*v],z:W[3*v+2],a:lee(v)})),0)}
   if(ix){ix.setX(i+1,a);ix.setX(i+2,a)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}
  if(!ch)continue;if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;ocu.tri+=ch;delete o.userData.bbw;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}
  if(out[0].length){const h=new THREE.BufferGeometry();ks.forEach((k,q)=>h.setAttribute(k,new THREE.Float32BufferAttribute(out[q],sz[q])));const m=new THREE.Mesh(h,o.material);m.name=o.name;m.userData.plano=o.userData.plano;m.receiveShadow=o.receiveShadow;m.castShadow=o.castShadow;m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.renderOrder=o.renderOrder;m.frustumCulled=o.frustumCulled;h.computeBoundingBox();h.computeBoundingSphere();o.parent.add(m);m.updateMatrixWorld(true);
   if(GROUND.includes(o)){try{h.computeBoundsTree&&h.computeBoundsTree()}catch(e){}GROUND.push(m)}}}}
const rmlB64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
// celdas del mapa: calle si la pisa una calle, puente (se pasa por debajo en barca), casa, agua solo si toda la celda es agua, y tierra
function rmlCeldas(D,cod){const en=rmlDom(D),[X0,Z0,X1,Z1]=D.caja,H=rmlB64(D.hc);let nc=0;const i0=Math.round((X0-MAPA.ox)*MAPA.res),j0=Math.round((Z0-MAPA.oy)*MAPA.res);
 for(let b=0;b<=280;b++)for(let a=0;a<=320;a++){const x=X0+a*.05,z=Z0+b*.05;if(!en(Math.min(X1-.001,Math.max(X0+.001,x)),Math.min(Z1-.001,Math.max(Z0+.001,z))))continue;let c1=0,c2=0,ca=0,cp=0,n=0;
  for(const u of[-.019,-.006,.006,.019])for(const v of[-.019,-.006,.006,.019]){const k=cod(x+u,z+v);if(k<0)continue;n++;if(k===1)c1++;else if(k===2)c2++;else if(k===10)ca++;else if(k===11)cp++}
  const i=i0+a,j=j0+b;if(!n||i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const o=(j*MAPA.w+i)*4;MI[o]=c1?80:cp?160:c2>=n*.5?120:ca===n?0:40;MI[o+1]=H[b*321+a];MI[o+2]=0;nc++}
 for(const[x,z]of D.ceb||[]){const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res);MI[(j*MAPA.w+i)*4+2]=255}
 try{EDR.clear()}catch(e){}return nc}
function rmlExtras(G,D,U){const M=D.malla,LT=!!window.LITE,[X0,Z0,X1,Z1]=D.caja,{cinta,quad,cubo,MASF,MACE,MGRA,SUELO_EXTRA,PARED_EXTRA,BLANCO}=U,S=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o)),W4=[[0,0],[1,0],[1,1],[0,1]];
 const u16=s=>{const b=rmlB64(s);return new Uint16Array(b.buffer)},qx=u16(M.x),qz=u16(M.z),qy=u16(M.y),ib=rmlB64(M.i),ID=M.i32?new Uint32Array(ib.buffer):new Uint16Array(ib.buffer),N=M.n,PX=new Float32Array(N),PY=new Float32Array(N),PZ_=new Float32Array(N);
 for(let i=0;i<N;i++){PX[i]=X0+qx[i]/65535*(X1-X0);PZ_[i]=Z0+qz[i]/65535*(Z1-Z0);PY[i]=qy[i]/65535*M.ymax}
 // normales suaves comunes a todas las capas
 const NO=new Float32Array(N*3);for(let t=0;t<ID.length;t+=3){const a=ID[t],b=ID[t+1],c=ID[t+2],ux=PX[b]-PX[a],uy=PY[b]-PY[a],uz=PZ_[b]-PZ_[a],vx=PX[c]-PX[a],vy=PY[c]-PY[a],vz=PZ_[c]-PZ_[a];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(ny<0){nx=-nx;ny=-ny;nz=-nz}for(const k of[a,b,c]){NO[3*k]+=nx;NO[3*k+1]+=ny;NO[3*k+2]+=nz}}
 for(let k=0;k<N;k++){const l=Math.hypot(NO[3*k],NO[3*k+1],NO[3*k+2])||1;NO[3*k]/=l;NO[3*k+1]/=l;NO[3*k+2]/=l}
 const MTER=S(0x8f9a62,{roughness:1});try{bzSuelo(MTER,{mascara:D.mask,huerta:.1},'ramallosa')}catch(e){console.warn('ramallosa suelo',e)}
 const DY=[.003,.0055,.0055,.0055],MA=[MASF,MACE,MGRA,MTER],TI=[.03,.02,.02,1],NM=['calles_nucleo_ramallosa','calles_nucleo_ramallosa','calles_nucleo_ramallosa','suelo_ramallosa'],TZ=5.4,up=(ID.length>3&&((PZ_[ID[1]]-PZ_[ID[0]])*(PX[ID[2]]-PX[ID[0]])-(PX[ID[1]]-PX[ID[0]])*(PZ_[ID[2]]-PZ_[ID[0]])))>0;let t0=0;const CLA=new Uint8Array(ID.length/3);
 for(let k=0;k<4;k++){const nt=M.t[k],B=new Map();CLA.fill(k,t0,t0+nt);
  for(let t=t0;t<t0+nt;t++){const a=ID[3*t],key=Math.floor((PX[a]-X0)/TZ)+','+Math.floor((PZ_[a]-Z0)/TZ);let q=B.get(key);if(!q)B.set(key,q={v:new Map(),p:[],n:[],u:[],i:[]});const w=[0,1,2].map(e=>{const s=ID[3*t+e];let r=q.v.get(s);if(r===undefined){r=q.p.length/3;q.v.set(s,r);q.p.push(PX[s],PY[s]+DY[k],PZ_[s]);q.n.push(NO[3*s],NO[3*s+1],NO[3*s+2]);q.u.push(PX[s]/TI[k],PZ_[s]/TI[k])}return r});up?q.i.push(w[0],w[1],w[2]):q.i.push(w[0],w[2],w[1])}
  for(const q of B.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));g.setIndex(q.i);g.computeBoundingBox();g.computeBoundingSphere();const m=new THREE.Mesh(g,MA[k]);m.name=NM[k];m.userData.plano=1;m.receiveShadow=true;m.castShadow=false;G.add(m);try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}GROUND.push(m)}
  t0+=nt}
 // bordillos: donde se tocan dos capas de distinta altura
 const MBO=S(0xa8a296),AR=new Map();for(let t=0;t<CLA.length;t++)for(let e=0;e<3;e++){const a=ID[3*t+e],b=ID[3*t+(e+1)%3],k=a<b?a*N+b:b*N+a,o=AR.get(k);if(o===undefined)AR.set(k,t);else{AR.delete(k);const c0=CLA[o],c1=CLA[t];if(c0===c1||DY[c0]===DY[c1])continue;const bajo=DY[c0]<DY[c1]?o:t,lo=Math.min(DY[c0],DY[c1]),hi=Math.max(DY[c0],DY[c1]),dx=PX[b]-PX[a],dz=PZ_[b]-PZ_[a],l=Math.hypot(dx,dz)||1;if(l<1e-4)continue;let nx=-dz/l,nz=dx/l;const cx=(PX[ID[3*bajo]]+PX[ID[3*bajo+1]]+PX[ID[3*bajo+2]])/3-PX[a],cz=(PZ_[ID[3*bajo]]+PZ_[ID[3*bajo+1]]+PZ_[ID[3*bajo+2]])/3-PZ_[a];if(nx*cx+nz*cz<0){nx=-nx;nz=-nz}
   const q=.0028;quad(MBO,[PX[a]+nx*.0004,PY[a]+lo-.0006,PZ_[a]+nz*.0004],[PX[b]+nx*.0004,PY[b]+lo-.0006,PZ_[b]+nz*.0004],[PX[b],PY[b]+hi,PZ_[b]],[PX[a],PY[a]+hi,PZ_[a]],...W4,BLANCO,[nx,.15,nz]);if(CLA[bajo===o?t:o]===1)quad(MBO,[PX[a],PY[a]+hi+.0003,PZ_[a]],[PX[b],PY[b]+hi+.0003,PZ_[b]],[PX[b]-nx*q,PY[b]+hi+.0003,PZ_[b]-nz*q],[PX[a]-nx*q,PY[a]+hi+.0003,PZ_[a]-nz*q],...W4,BLANCO,[0,1,0])}}
 // ribazo de la ría: del borde de la tierra al fondo, con piedra
 const MRI=S(0x7c7263,{roughness:1,side:THREE.DoubleSide}),RN=new Map();for(let i=0;i<D.ori.length;i+=2){const a=D.ori[i],b=D.ori[i+1],dx=PX[b]-PX[a],dz=PZ_[b]-PZ_[a],l=Math.hypot(dx,dz)||1;for(const v of[a,b]){const r=RN.get(v)||[0,0];r[0]-=dz/l;r[1]+=dx/l;RN.set(v,r)}}
 const pie=v=>{const[x,z]=RN.get(v),l=Math.hypot(x,z)||1,e=.035+.012*Math.sin(v*2.7);return[PX[v]+x/l*e,-.08,PZ_[v]+z/l*e]};for(let i=0;i<D.ori.length;i+=2){const a=D.ori[i],b=D.ori[i+1],[nx,nz]=RN.get(a);quad(MRI,[PX[a],PY[a]+DY[3],PZ_[a]],[PX[b],PY[b]+DY[3],PZ_[b]],pie(b),pie(a),...W4,BLANCO,[nx*.4,.75,nz*.4])}
 // tableros de los puentes sobre el Groba (el pretil, con los demás puentes)
 for(let k=0;k<D.npu;k++)cinta(MASF,D.pu[k][1],D.pu[k][0]/2,.0045,.03);
 // la Ponte Nova (Street View, jun 2026): aceras, carril bici rojo, bordillos amarillos, barandilla negra de forja y pilas
 if(D.nova){const P=D.nova.p,h=D.nova.an/2,n=P.length/3,NR=[];for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=P[3*b]-P[3*a],dz=P[3*b+1]-P[3*a+1],l=Math.hypot(dx,dz)||1;NR.push([-dz/l,dx/l])}
  const eje=(o,dy=0)=>{const r=[];for(let i=0;i<n;i++)r.push(P[3*i]+NR[i][0]*o,P[3*i+1]+NR[i][1]*o,P[3*i+2]+dy);return r},MBI=S(0x8c4a42),MAM=S(0xd8b23a,{side:THREE.DoubleSide}),MNE=S(0x1d2023,{roughness:.5,metalness:.5,side:THREE.DoubleSide}),MHO=S(0xa9a294,{side:THREE.DoubleSide});SUELO_EXTRA.push(MBI);
  const R_=D.nova.r;cinta(MASF,P,h,.0035,.03);cinta(MBI,eje(-h+.034).slice(R_[0]*3,R_[1]*3+3),.014,.0042,.03);
  const taco=(o,w,y0,y1,m,top=m)=>{const A=eje(o-w/2),B=eje(o+w/2),k0=R_[o<0?0:2],k1=R_[o<0?1:3];for(let i=k0;i<k1;i++){const v=(Q,j,y)=>[Q[3*j],Q[3*j+2]+y,Q[3*j+1]];quad(m,v(A,i,y0),v(A,i+1,y0),v(A,i+1,y1),v(A,i,y1),...W4,BLANCO,[-NR[i][0],.2,-NR[i][1]]);quad(m,v(B,i,y0),v(B,i+1,y0),v(B,i+1,y1),v(B,i,y1),...W4,BLANCO,[NR[i][0],.2,NR[i][1]]);quad(top,v(A,i,y1),v(A,i+1,y1),v(B,i+1,y1),v(B,i,y1),[0,0],[2,0],[2,1],[0,1],BLANCO,[0,1,0])}};
  taco(-h+.0095,.019,-.004,.0075,MHO,MACE);taco(h-.0095,.019,-.004,.0075,MHO,MACE);taco(-h+.05,.0035,.003,.0068,MAM);taco(h-.068,.0035,.003,.0068,MAM);
  for(const s of[-1,1]){taco(s*(h-.0008),.0022,-.024,.0055,MHO);taco(s*(h-.002),.0012,.031,.0326,MNE);taco(s*(h-.002),.0008,.0105,.0112,MNE);
   const Q=eje(s*(h-.002));let ac=0;for(let i=R_[s<0?0:2];i<R_[s<0?1:3];i++){const dx=Q[3*i+3]-Q[3*i],dz=Q[3*i+4]-Q[3*i+1],dy=Q[3*i+5]-Q[3*i+2],l=Math.hypot(dx,dz),k=Math.max(1,Math.round(l/(LT?.02:.0075)));for(let q=0;q<k;q++){const f=q/k,x=Q[3*i]+dx*f,z=Q[3*i+1]+dz*f,y=Q[3*i+2]+dy*f,gr=(ac++%12)===0?.0011:.00035,ux=dx/l*gr,uz=dz/l*gr;quad(MNE,[x-ux,y+.0075,z-uz],[x+ux,y+.0075,z+uz],[x+ux,y+(gr>.001?.035:.032),z+uz],[x-ux,y+(gr>.001?.035:.032),z-uz],...W4,BLANCO,[NR[i][0]*s,0,NR[i][1]*s]);if(gr>.001){const vx=NR[i][0]*gr,vz=NR[i][1]*gr;quad(MNE,[x-vx,y+.0075,z-vz],[x+vx,y+.0075,z+vz],[x+vx,y+.035,z+vz],[x-vx,y+.035,z-vz],...W4,BLANCO,[dx/l,0,dz/l])}}}}
  for(const f of[.3,.5,.7]){const i=Math.round(f*(n-1)),[nx,nz]=NR[i],tx=nz,tz=-nx,x=P[3*i],z=P[3*i+1],y=P[3*i+2]-.004,w=h*.86,e=.012,C=[[-w,-e],[w,-e],[w,e],[-w,e]].map(([a,b])=>[x+nx*a+tx*b,z+nz*a+tz*b]);for(let q=0;q<4;q++){const a=C[q],b=C[(q+1)%4];quad(MHO,[a[0],-.09,a[1]],[b[0],-.09,b[1]],[b[0],y,b[1]],[a[0],y,a[1]],...W4,BLANCO,[(a[0]+b[0])/2-x,0,(a[1]+b[1])/2-z])}}
  // tablero por debajo
  const A=eje(-h,-.022),B=eje(h,-.022);for(let i=0;i+1<n;i++)quad(MHO,[A[3*i],A[3*i+2],A[3*i+1]],[A[3*i+3],A[3*i+5],A[3*i+4]],[B[3*i+3],B[3*i+5],B[3*i+4]],[B[3*i],B[3*i+2],B[3*i+1]],...W4,BLANCO,[0,-1,0])}
 // farolas de báculo gris con luminaria plana (Rúa Abobriga, Avenida de Sabarís, Avenida Foz do Miñor)
 {const L=D.lam||[],n=L.length;if(n){const g1=new THREE.CylinderGeometry(.0009,.0014,.13,6);g1.translate(0,.065,0);const g2=new THREE.BoxGeometry(.016,.0022,.0062);g2.translate(.0085,.13,0);const g3=new THREE.BoxGeometry(.011,.0006,.005);g3.translate(.0095,.1286,0);const MP=S(0x7b8086,{roughness:.5,metalness:.5}),ML=S(0xfff6e0,{emissive:0xffe6b4,emissiveIntensity:.5,roughness:.3}),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),u=new THREE.Vector3(1,1,1),m4=new THREE.Matrix4(),I=[[g1,MP],[g2,MP],[g3,ML]].map(([g,m])=>{const x=new THREE.InstancedMesh(g,m,n);x.name='farolas_nucleo';x.userData.plano=1;x.castShadow=!LT&&m===MP;G.add(x);return x});
  L.forEach(([x,z,y,a],i)=>{q.setFromAxisAngle(Y,-a);m4.compose(v.set(x,y,z),q,u);for(const m of I)m.setMatrixAt(i,m4)});for(const m of I){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}}}
 // agua de la ría donde el juego no la tenía, con el material y la cota del agua de la zona
 if(D.agua&&D.agua.length){let A=null;U.root.traverse(o=>{if(!A&&o.isMesh&&o.name==='agua'&&o.material)A=o});if(A){A.geometry.computeBoundingBox();const y=A.geometry.boundingBox.clone().applyMatrix4(A.matrixWorld).min.y,p=[],id=[];for(const H of D.agua){const Q=[];for(let i=0;i<H.length;i+=2)Q.push(new THREE.Vector2(H[i],H[i+1]));const b=p.length/3;for(const q of Q)p.push(q.x,y,q.y);for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(Q,[]))id.push(b+i,...((Q[j].x-Q[i].x)*(Q[k].y-Q[i].y)-(Q[j].y-Q[i].y)*(Q[k].x-Q[i].x)>0?[b+k,b+j]:[b+j,b+k]))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:0),3));g.setIndex(id);const m=new THREE.Mesh(g,A.material);m.name='agua';m.userData.plano=A.userData.plano;m.receiveShadow=A.receiveShadow;m.renderOrder=A.renderOrder;G.add(m)}}
 // marisma: lodo y juncal en las orillas, con matas
 if(D.mar){const pone=(LS,y,m,nm)=>{const p=[],id=[];for(const H of LS){const Q=[];for(let i=0;i<H.length;i+=2)Q.push(new THREE.Vector2(H[i],H[i+1]));const b=p.length/3;for(const q of Q)p.push(q.x,y,q.y);for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(Q,[]))id.push(b+i,...((Q[j].x-Q[i].x)*(Q[k].y-Q[i].y)-(Q[j].y-Q[i].y)*(Q[k].x-Q[i].x)>0?[b+k,b+j]:[b+j,b+k]))}if(!id.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:0),3));g.setIndex(id);const o=new THREE.Mesh(g,m);o.name=nm;o.userData.plano=1;o.receiveShadow=true;G.add(o)};
  pone(D.mar.lod,-.0268,S(0x5d5140,{roughness:.6,side:THREE.DoubleSide}),'marisma_lodo');pone(D.mar.jun,-.0245,S(0x707445,{roughness:1,side:THREE.DoubleSide}),'marisma_juncal');
  const K=D.mar.mat,n=LT?K.length>>1:K.length;if(n){const g=mergeGeometries([0,1,2,3,4,5,6].map(q=>{const h=.011+.004*((q*37)%5)/4,c=new THREE.ConeGeometry(.0007,h,3);c.translate(0,h/2,0);c.rotateZ(.16*Math.cos(q*2.4));c.rotateX(.16*Math.sin(q*2.4));c.translate(.0045*Math.cos(q*2.4),0,.0045*Math.sin(q*2.4));return c}));const o=new THREE.InstancedMesh(g,S(0xffffff,{roughness:1}),n),m4=new THREE.Matrix4(),c=new THREE.Color(),CO=[0x6b6f45,0x7d7f4c,0x5e6540,0x8a8052];for(let i=0;i<n;i++){const[x,z,s]=K[i];m4.makeScale(.8+s*1.4,.7+s,.8+s*1.4);m4.setPosition(x,-.0255,z);o.setMatrixAt(i,m4);o.setColorAt(i,c.setHex(CO[i%4]))}o.name='juncos_ramallosa2';o.userData.plano=1;o.computeBoundingSphere();G.add(o)}}}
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
 // costados de sillería de las calzadas viejas que quedaban de muro en mitad de las calles (lejos del mar)
 const tierra=(x,z)=>{const f=D.sil&&D.sil[Math.floor((z-Z0)*20)];return!!f&&f[Math.floor((x-X0)*20)]==='1'};
 // aceras que flotaban en las cuestas (iban a la cota de la casa vieja): sus vértices, al suelo; los pegados a la calzada se quedan
 const BJ=new Map();if(D.baja)for(let i=0;i<D.baja.length;i+=3)BJ.set(Math.round(D.baja[i]*500)+','+Math.round(D.baja[i+1]*500),D.baja[i+2]);
 const bajaAcera=o=>{if(!BJ.size)return;const p=o.geometry.attributes.position;if(!p)return;const mi=o.matrixWorld.clone().invert();let ch=0;
  for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(a.x<X0||a.x>X1||a.z<Z0||a.z>Z1)continue;const u=Math.round(a.x*500),v=Math.round(a.z*500);let y;
   for(let k=0;k<9&&y===undefined;k++)y=BJ.get((u+[0,1,-1][k%3])+','+(v+[0,1,-1][k/3|0]));
   if(y===undefined||a.y<y+.006)continue;a.y=y;a.applyMatrix4(mi);p.setXYZ(i,a.x,a.y,a.z);ch++}
  if(ch){p.needsUpdate=true;ocu.ace=(ocu.ace||0)+ch;const g=o.geometry;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}}};
 if(D.malla){rmlRecorta(root,D,ocu);ocu.tri+=rmlCasas(root,D);const en=rmlDom(D),rocas=()=>{if(!root.parent)return;scene.traverse(o=>{if(!o.isInstancedMesh||!(o.name==='puerto'||o.name==='postes'))return;let ch=0;o.updateMatrixWorld();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);if(en(V.x,V.z)&&Math.abs(M4.elements[0])+Math.abs(M4.elements[2])+Math.abs(M4.elements[8])>0){o.setMatrixAt(i,Z4);ch++}}if(ch)o.instanceMatrix.needsUpdate=true})};rocas();setTimeout(rocas,9000);setTimeout(rocas,25000)}   // y las rocas de la orilla vieja y los postes de los cables
 root.traverse(o=>{if(D.sil&&o.isMesh&&o.name==='sillar_peiraos_baiona'){quitaTri(o,(x,z)=>dentro(x,z)&&tierra(x,z));return}if(o.isLineSegments&&/^cables/.test(o.name||'')){const p=o.geometry.attributes.position;let ch=0;o.updateMatrixWorld(true);for(let i=0;i+1<p.count;i+=2){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if((JU?enCasa:dentro)(a.x,a.z)){p.setXYZ(i+1,p.getX(i),p.getY(i),p.getZ(i));ch++}}if(ch)p.needsUpdate=true;return}
  if(!o.isMesh||!o.geometry)return;let p=o.parent;while(p&&p!==root){if(p===G||p.userData.nucleo||p===B2G||/_morrazo$/.test(p.name)||p.name==='baiona_barcos'||p.name==='nigran_detalle'||p.name==='sabaris_detalle'||p.name==='iglesia_saians')return;p=p.parent}
  const n=o.name||'';
  if(o.isInstancedMesh){const mw=o.matrixWorld;let ch=0;const q=FUERA.test(n)?(JU?2:1):ENCIMA.test(n)?2:0;if(!q)return;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4).applyMatrix4(mw);if(!dentro(V.x,V.z))continue;if(q===2&&(JU?!enCasa(V.x,V.z):(cod(V.x,V.z)<1||cod(V.x,V.z)===9)))continue;o.setMatrixAt(i,Z4);ch++}
   if(ch){o.instanceMatrix.needsUpdate=true;ocu.ins+=ch}return}
  if(JU){if(/^(aceras|labio|faldon)/.test(n)){bajaAcera(o);return}
   if(CALLE.test(n)||/^(postes|parras|losas_casco)/.test(n))return;if(/^muros_bouzas/.test(n)){quitaTri(o,enCasa);return}}
  if(TODO.test(n)||(n===''&&o.parent===root)||(n===''&&o.parent&&o.parent.parent===root&&o.parent.name===''))quitaTri(o,CALLE.test(n)?dentroC:dentro);
  // puentes viejos del glb que ahora caen sobre tierra (en Sabarís el juego tenía la ría donde hay tierra): fuera; sobre el río se quedan
  else if(D.zona==='mascara'&&/^(puentes|baranda_puente)/.test(n))quitaTri(o,(x,z)=>{const k=cod(x,z);return(k>=1&&k<=4)||k===8});
  else if(D.paleta==='cangas'&&/^faldon/.test(n))quitaTri(o,dentro);   // laterales de las calzadas viejas
  // muros y orillas de la costa vieja que quedan dentro de la tierra nueva (la ría del juego entraba hasta ahí)
  else if(D.zona==='mascara'&&/^(muro_costa|faldon|orilla|roca|playa)/.test(n))quitaTri(o,(x,z)=>{const k0=cod(x,z);if(k0===0||k0===5)return false;for(const r of[0,.04,.08,.13])for(let q=0;q<8;q++)if(cod(x+Math.cos(q*.785)*r,z+Math.sin(q*.785)*r)===4)return true;return false})});
 // lo mismo en otra zona del mapa que entra en el recuadro (Canido, en «samil»); la llama canido.js cuando esa zona está cargada
 E.quita=r2=>{const a0=ocu.tri,b0=ocu.ins;r2.updateMatrixWorld(true);r2.traverse(o=>{if(!o.isMesh||!o.geometry)return;const n=o.name||'';
  if(o.isInstancedMesh){if(!ENCIMA.test(n)&&!FUERA.test(n))return;let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);if(!enCasa(V.x,V.z))continue;o.setMatrixAt(i,Z4);ch++}if(ch){o.instanceMatrix.needsUpdate=true;ocu.ins+=ch}return}
  if(/^(edificios|zocalo)/.test(n))quitaTri(o,dentro);else if(/^aceras/.test(n))bajaAcera(o)});return[ocu.tri-a0,ocu.ins-b0]};
 // céspedes del glb dentro de lo rehecho: estaban a la cota de las calzadas viejas; bajan a la de las calles nuevas (sin murete alrededor)
 if(D.bajaV){const Q=D.reg,en=(x,z)=>{let k=false;for(let i=0,j=Q.length-2;i<Q.length;j=i,i+=2){const xi=Q[i],zi=Q[i+1],xj=Q[j],zj=Q[j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)k=!k}return k},ya=new Set();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(verde|verde_paseo)$/.test(o.name||''))return;const g=o.geometry,p=g.attributes.position;if(!p||ya.has(p))return;ya.add(p);const inv=o.matrixWorld.clone().invert();let ch=0;
   for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(!en(a.x,a.z))continue;a.y-=D.bajaV;a.applyMatrix4(inv);p.setXYZ(i,a.x,a.y,a.z);ch++}
   if(ch){p.needsUpdate=true;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}}})}
 // ---------- 2. colisiones: celdas del mapa ----------
 if(D.malla)E.celdas=rmlCeldas(D,cod);
 else{let nc=0;const i0=Math.floor((X0-MAPA.ox)*MAPA.res),i1=Math.ceil((X1-MAPA.ox)*MAPA.res),j0=Math.floor((Z0-MAPA.oy)*MAPA.res),j1=Math.ceil((Z1-MAPA.oy)*MAPA.res);
  for(let j=Math.max(0,j0);j<=Math.min(MAPA.h-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(MAPA.w-1,i1);i++){const x=MAPA.ox+i/MAPA.res,z=MAPA.oy+j/MAPA.res,k=cod(x,z);if(k<0)continue;
   const o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);if(k===2){if(t!==3){MI[o]=120;nc++}}else if(k===4){if(t===0||t===-1||t===6){MI[o]=40;MI[o+1]=Math.round(Math.max(0,D.yt)/MAPA.zmax*255);nc++}}else if(k===6){if(t===0||t===-1||t===6){MI[o]=40;MI[o+1]=1;nc++}}else if(t===3){MI[o]=(k===1||k===7)?80:40;nc++}else if(D.paleta==='cangas'&&t===1&&(k===1||k===7)){MI[o]=80;nc++}else if(D.paleta==='cangas'&&t===2&&k===9){MI[o]=40;nc++}}
  try{EDR.clear()}catch(e){}E.celdas=nc}
 // ---------- 3. texturas ----------
 const tex=(w,h,f,rep=true)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');f(g,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 // fachadas dibujadas a la escala real: cada textura son 8 vanos distintos (4 x 2; un vano = 3,8 m de ancho y una planta de alto), con
 // su relieve (hueco de la ventana, recercado) y su brillo (el cristal refleja, la piedra no)
 let rq=4211;const ra=()=>(rq=(rq*16807)%2147483647)/2147483647,CE=256;
 const atlas=(piedra,celdas)=>{const W=CE*4,H=CE*2,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},c1=mk(),c2=mk(),c3=mk(),g=c1.getContext('2d'),r=c2.getContext('2d'),h=c3.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,W,H);r.fillStyle='#e6e6e6';r.fillRect(0,0,W,H);h.fillStyle='#b0b0b0';h.fillRect(0,0,W,H);
  if(piedra){const HI=CE/8;for(let j=0;j<H/HI;j++){let x=-ra()*70;while(x<W){const w=46+ra()*58,v=.8+ra()*.2,k=(ra()-.5)*.05;for(const d of x<0?[0,W]:[0]){g.fillStyle=`rgb(${255*v|0},${255*(v-.01+k*.3)|0},${255*(v-.03-k)|0})`;g.fillRect(x+d,j*HI,w,HI);
      const hv=150+ra()*50|0;h.fillStyle=`rgb(${hv},${hv},${hv})`;h.fillRect(x+d+1.5,j*HI+1.5,w-3,HI-3);h.fillStyle='#6a6a6a';h.fillRect(x+d-1,j*HI,2,HI);g.fillStyle='rgba(95,84,66,.5)';g.fillRect(x+d-.8,j*HI,1.8,HI)}x+=w}g.fillStyle='rgba(95,84,66,.5)';g.fillRect(0,j*HI-.8,W,1.8);h.fillStyle='#6a6a6a';h.fillRect(0,j*HI-1,W,2)}}
  for(let i=0;i<(piedra?9000:2600);i++){const v=ra()<.55?40:255;g.fillStyle=`rgba(${v},${v},${v},${piedra?.09:.035})`;g.fillRect(ra()*W,ra()*H,1+ra()*2.4,1+ra()*2.4)}
  // chorretones de humedad bajo los alféizares y en el arranque
  const U={g,r,h,R:(c,x,y,w,q,al=.9,ht=null)=>{g.fillStyle=c;g.fillRect(x,y,w,q);const b=255*al|0;r.fillStyle=`rgb(${b},${b},${b})`;r.fillRect(x,y,w,q);if(ht!=null){h.fillStyle=`rgb(${ht},${ht},${ht})`;h.fillRect(x,y,w,q)}},
   // cristal: refleja el cielo arriba y deja ver algo de cortina o de interior
   V:(x,y,w,q,cor=0)=>{const d=g.createLinearGradient(0,y,0,y+q);d.addColorStop(0,'#a9bcc7');d.addColorStop(.45,'#7f909b');d.addColorStop(1,'#5b6972');g.fillStyle=d;g.fillRect(x,y,w,q);if(cor){g.fillStyle='rgba(238,236,228,.62)';g.fillRect(x,y,w,q*cor)}
    g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.moveTo(x+w*.15,y+q);g.lineTo(x+w*.55,y);g.lineTo(x+w*.85,y);g.lineTo(x+w*.45,y+q);g.fill();r.fillStyle='#242424';r.fillRect(x,y,w,q);h.fillStyle='#303030';h.fillRect(x,y,w,q)},
   // hoja acristalada con su marco y travesaños
   H:(x,y,w,q,c,n=2,tr=3,cor=0)=>{U.R(c,x,y,w,q,.6,95);const m=5,hw=(w-m*(n+1))/n,hh=(q-m*(tr+1))/tr;for(let a=0;a<n;a++)for(let b=0;b<tr;b++)U.V(x+m+a*(hw+m),y+m+b*(hh+m),hw,hh,cor)},
   // recercado de sillería alrededor de un hueco
   J:(x,y,w,q,e=13,al=true)=>{const c=piedra?'#f3ede0':'#c3b9a4';U.R(c,x-e,y-e-5,w+2*e,e+5,.9,215);U.R(c,x-e,y,e,q,.9,215);U.R(c,x+w,y,e,q,.9,215);g.fillStyle='rgba(80,70,55,.35)';for(let k=1;k<q/30;k++){g.fillRect(x-e,y+k*30,e,1.5);g.fillRect(x+w,y+k*30,e,1.5)}g.fillRect(x-e,y-1,w+2*e,1.5);
    if(al){U.R(c,x-e-4,y+q,w+2*e+8,9,.9,240);g.fillStyle='rgba(40,34,26,.4)';g.fillRect(x-e-4,y+q+9,w+2*e+8,4);const d=g.createLinearGradient(0,y+q+12,0,y+q+50);d.addColorStop(0,'rgba(70,64,52,.16)');d.addColorStop(1,'rgba(70,64,52,0)');g.fillStyle=d;g.fillRect(x-e,y+q+12,w+2*e,38)}g.fillStyle='rgba(20,18,15,.45)';g.fillRect(x,y,w,5)},
   P:(x,y,w,q,c)=>{U.R(c,x,y,w,q,.7,95);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;const m=w/2;for(const s of[0,1])for(const[a,b]of[[.06,.3],[.38,.24],[.66,.28]])g.strokeRect(x+s*m+7,y+q*a,m-14,q*b);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x+m-1,y,2,q);g.fillStyle='#c9a959';g.fillRect(x+m+4,y+q*.52,4,8)},
   // arco de granito con su abanico de forja y cristal
   A:(x,y,w,q,f)=>{const R_=w/2,c=piedra?'#f3ede0':'#c3b9a4',s=(G,col,e,o=0)=>{G.fillStyle=col;G.beginPath();G.arc(x+R_,y+R_,R_+e,Math.PI,0);G.lineTo(x+w+e,y+q);G.lineTo(x-e,y+q);G.fill()};s(g,c,15);s(h,'#d7d7d7',15);s(r,'#e0e0e0',15);g.strokeStyle='rgba(80,70,55,.4)';g.lineWidth=1.5;for(let k=1;k<9;k++){const a=Math.PI+k*Math.PI/9;g.beginPath();g.moveTo(x+R_+Math.cos(a)*R_,y+R_+Math.sin(a)*R_);g.lineTo(x+R_+Math.cos(a)*(R_+15),y+R_+Math.sin(a)*(R_+15));g.stroke()}
    s(g,'#7b8d98',0);s(h,'#383838',0);s(r,'#2a2a2a',0);g.strokeStyle=f;g.lineWidth=4;g.beginPath();g.arc(x+R_,y+R_,R_-3,Math.PI,0);g.stroke();g.lineWidth=2.5;for(let k=0;k<=6;k++){const a=Math.PI+k*Math.PI/6;g.beginPath();g.moveTo(x+R_,y+R_);g.lineTo(x+R_+Math.cos(a)*(R_-3),y+R_+Math.sin(a)*(R_-3));g.stroke()}g.beginPath();g.arc(x+R_,y+R_,R_*.45,Math.PI,0);g.stroke()}};
  for(let k=0;k<8;k++){const X=(k%4)*CE,Y=(k>>2)*CE;for(const G_ of[g,r,h]){G_.save();G_.beginPath();G_.rect(X,Y,CE,CE);G_.clip();G_.translate(X,Y)}celdas[k%celdas.length](U,k);for(const G_ of[g,r,h])G_.restore()}
  const T=(c,srgb)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.25,.5);t.anisotropy=8;return t};return{map:T(c1,true),roughnessMap:T(c2),bumpMap:T(c3)}};
 const MADE=['#7d583c','#2f4a3a','#f1efe8','#33475c','#8a6240'];
 // plantas del casco: ventana de dos hojas (blanca, verde o de madera), con contraventanas, con persiana o con cortina
 const cVen=(c,cor,contra,per)=>U=>{const x=80,y=58,w=96,q=142;U.J(x,y,w,q);U.H(x,y,w,q,c,2,3,cor);if(per)U.R('#e9e6dc',x+4,y+4,w-8,q*per,.8,120);if(contra)for(const s of[x-44,x+w+14]){U.R(contra,s,y,30,q,.75,205);U.g.fillStyle='rgba(0,0,0,.28)';for(let k=6;k<q-4;k+=7)U.g.fillRect(s+4,y+k,22,2)}};
 const cPuB=(c,cor)=>U=>{const x=76,y=50,w=104,q=206;U.J(x,y,w,q,13,false);U.H(x,y,w,q-34,c,2,3,cor);U.R(c,x,y+q-34,w,34,.6,110);U.g.strokeStyle='rgba(0,0,0,.3)';U.g.lineWidth=2;U.g.strokeRect(x+7,y+q-29,w/2-13,23);U.g.strokeRect(x+w/2+6,y+q-29,w/2-13,23)};
 const VENS=[cVen('#f4f2ec',.35),cVen('#f4f2ec',0,'#2f4a3a'),cVen('#7d583c',0),cVen('#f4f2ec',0,null,.45),cVen('#2f4a3a',.3),cVen('#f4f2ec',0,'#f1efe8'),cVen('#f4f2ec',.6),cVen('#7d583c',.4,'#7d583c')];
 const PUBS=[cPuB('#f4f2ec',.4),cPuB('#7d583c',0),cPuB('#f4f2ec',0),cPuB('#2f4a3a',.3),cPuB('#f4f2ec',.7),cPuB('#f4f2ec',.2),cPuB('#8a6240',.4),cPuB('#33475c',0)];
 // bajos: portales de madera, arcos con abanico, escaparates, ventanas con reja y puertas de garaje
 const toldo=(U,c,x,y,w)=>{const n=8;for(let k=0;k<n;k++)U.R(k%2?'#f1ede2':c,x+k*w/n,y,w/n+.5,30,.85,250);U.g.fillStyle='rgba(0,0,0,.35)';U.g.fillRect(x,y+30,w,9)};
 const BAJ=[U=>{U.J(82,50,92,206,14,false);U.P(82,78,92,178,'#7d583c');U.V(86,54,84,20)},
  U=>{U.A(48,40,160,216,'#26292c');U.R('#26292c',48,118,160,5,.5,120);U.H(52,123,104,133,'#4a6156',2,1);U.P(160,123,44,133,'#4a6156')},
  U=>{U.J(74,84,108,104);U.V(74,84,108,104,.5);U.g.strokeStyle='#1f2224';U.g.lineWidth=4;for(let k=0;k<8;k++){U.g.beginPath();U.g.moveTo(78+k*14.5,84);U.g.lineTo(78+k*14.5,188);U.g.stroke()}for(const y of[112,160]){U.g.beginPath();U.g.moveTo(74,y);U.g.lineTo(182,y);U.g.stroke()}},
  U=>{U.J(30,66,196,190,12,false);U.H(30,66,136,190,'#5e4938',3,1);U.P(170,66,56,190,'#5e4938');toldo(U,'#8d3a30',24,46,208)},
  U=>{U.J(86,52,84,204,13,false);U.H(86,52,84,130,'#f1efe8',2,2,.6);U.R('#f1efe8',86,182,84,74,.6,110);U.g.strokeStyle='rgba(0,0,0,.25)';U.g.lineWidth=2;U.g.strokeRect(93,190,31,58);U.g.strokeRect(132,190,31,58)},
  U=>{U.A(64,44,128,212,'#3a2a1e');U.P(64,108,128,148,'#8a6240')},
  U=>{U.J(34,74,188,182,13,false);U.R('#8b8f8c',34,74,188,182,.6,95);U.g.fillStyle='rgba(0,0,0,.22)';for(let k=8;k<180;k+=11)U.g.fillRect(34,74+k,188,2.5)},
  U=>{U.J(24,60,208,196,12,false);U.R('#35504a',24,60,208,30,.6,190);U.g.fillStyle='#d9c48a';for(let k=0;k<9;k++)U.g.fillRect(74+k*12,70,8-(k%3)*2,10);U.H(24,90,140,166,'#35504a',2,1,.15);U.P(168,90,64,166,'#35504a')}];
 // ensanche: ventana corrida con persiana, terraza con puerta corredera y barandilla, bajos comerciales y portales
 const eVen=(p,c='#f3f3f0')=>U=>{for(const x of[26,140]){U.R('#cfcac0',x-7,176,104,9,.9,240);U.R(c,x,68,90,108,.55,95);for(const s of[4,47])U.V(x+s,72,39,100,.3);U.R('#dedbd2',x+3,71,84,100*p+4,.8,125);U.g.fillStyle='rgba(0,0,0,.13)';for(let k=6;k<100*p;k+=6)U.g.fillRect(x+3,71+k,84,1.5);U.g.fillStyle='rgba(20,18,15,.35)';U.g.fillRect(x,68,90,4)}U.R('#d9d5cc',0,246,256,10,.9,215)};
 const eTer=(p,v)=>U=>{U.R('#8d8a84',18,28,220,206,.9,40);const d=U.g.createLinearGradient(0,28,0,120);d.addColorStop(0,'rgba(15,15,18,.6)');d.addColorStop(1,'rgba(15,15,18,.1)');U.g.fillStyle=d;U.g.fillRect(18,28,220,206);U.H(48,64,160,170,'#f0f0ee',3,1,p);
   if(v){U.R('#a9bfc6',10,164,236,66,.12,190);U.g.fillStyle='rgba(255,255,255,.25)';U.g.fillRect(40,164,50,66);U.g.fillRect(150,164,26,66)}else{U.R('#f0efeb',10,176,236,54,.9,200)}U.R('#c9cccc',8,158,240,6,.35,230);U.R('#d9d5cc',4,230,248,16,.9,240);U.R('#d9d5cc',0,246,256,10,.9,215)};
 const eBaj=(c,p)=>U=>{U.R('#c9c4b8',0,0,256,256,.7,176);U.R('#a49d8f',0,226,256,30,.7,190);U.R(c,10,18,p?150:236,34,.5,220);U.g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<7;k++)U.g.fillRect(34+k*13,29,8-(k%3)*2,11);if(p){U.H(10,58,150,170,'#d9dbdb',2,1);U.R('#7c776d',166,18,4,238,.8,190);U.H(178,40,66,216,'#73563f',1,2);}else{U.H(10,58,236,170,'#565e64',3,1);U.R('#565e64',160,58,5,198,.5,120)}};
 const EVEN=[eVen(.1),eVen(.45),eVen(0),eVen(.75),eVen(.3),eVen(1),eVen(.15,'#7a5a3c'),eVen(.55)],ETER=[eTer(.5,1),eTer(0,1),eTer(.3,0),eTer(.8,1),eTer(.2,1),eTer(.6,0),eTer(0,1),eTer(.4,1)];
 const EBAJ=[eBaj('#33566e',0),eBaj('#7a2f2a',1),eBaj('#2f3335',0),eBaj('#3f5f43',1),U=>{U.R('#c9c4b8',0,0,256,256,.7,176);U.R('#9a9d9c',20,50,216,206,.5,95);U.g.fillStyle='rgba(0,0,0,.2)';for(let k=8;k<200;k+=10)U.g.fillRect(20,50+k,216,2)},eBaj('#a8742e',0),eBaj('#4a4f55',1),eBaj('#8a8f92',0)];
 const tZoc=tex(128,128,(g)=>{for(let r=0;r<4;r++)for(let k=0;k<3;k++){const v=128+((r*37+k*53)%34);g.fillStyle=`rgb(${v},${v-7},${v-19})`;for(const d of[0,128])g.fillRect(k*43+(r%2)*21-21+d,r*32,43,32);}g.fillStyle='rgba(60,54,44,.45)';for(let r=0;r<4;r++){g.fillRect(0,r*32,128,2);for(let k=0;k<4;k++)g.fillRect(k*43+(r%2)*21-21,r*32,2,32)}});
 // teja curva: cobijas y canales, hiladas con su sombra y tejas de tonos distintos (en claro: el tono lo pone cada casa)
 const tTeja=tex(256,256,(g)=>{for(let r=0;r<8;r++)for(let k=0;k<8;k++){const v=.72+((r*29+k*47+r*k*13)%64)/64*.28,q=((r*17+k*31)%16)/16*.08;for(let x=0;x<32;x+=2){const s=.62+.38*Math.sin((x+1)/32*Math.PI),w=v*s*255;g.fillStyle=`rgb(${w|0},${w*(.98-q)|0},${w*(.95-q*1.6)|0})`;g.fillRect(k*32+x,r*32,2,32)}}
   for(let r=0;r<8;r++){const d=g.createLinearGradient(0,r*32,0,r*32+9);d.addColorStop(0,'rgba(25,14,8,.6)');d.addColorStop(1,'rgba(25,14,8,0)');g.fillStyle=d;g.fillRect(0,r*32,256,9)}for(let i=0;i<260;i++){g.fillStyle=ra()<.6?'rgba(95,100,62,.2)':'rgba(30,26,22,.2)';g.beginPath();g.arc(ra()*256,ra()*256,1+ra()*5,0,7);g.fill()}});
 const tAsf=tex(64,64,(g)=>{g.fillStyle='#4b4d50';g.fillRect(0,0,64,64);for(let i=0;i<500;i++){const v=60+Math.random()*40;g.fillStyle=`rgba(${v},${v},${v+3},.6)`;g.fillRect(Math.random()*64,Math.random()*64,1,1)}});
 const tAce=tex(64,64,(g)=>{g.fillStyle='#b9b5ad';g.fillRect(0,0,64,64);g.fillStyle='#a19c93';for(let k=0;k<=4;k++){g.fillRect(k*16,0,1,64);g.fillRect(0,k*16,64,1)}});
 const tGra=tex(64,64,(g)=>{g.fillStyle='#a8a091';g.fillRect(0,0,64,64);for(let r=0;r<4;r++)for(let k=0;k<3;k++){const v=150+((r*11+k*17)%26);g.fillStyle=`rgb(${v},${v-5},${v-14})`;g.fillRect(k*24+(r%2)*12-12,r*16+1,22,14)}});
 const tEsc=tex(64,64,(g)=>{g.fillStyle='#a39b8c';g.fillRect(0,0,64,64);for(let r=0;r<8;r++){g.fillStyle=r%2?'#8f8778':'#b8b0a0';g.fillRect(0,r*8,64,5)}});
 const MW=(t,o={})=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:1,bumpScale:.45},t,o));
 // materiales de pared: [casco encalado: planta, planta con balcón, bajo], [casco granito: ...], [ensanche: ...]
 const MAT=[[MW(atlas(0,VENS)),MW(atlas(0,PUBS)),MW(atlas(0,BAJ))],[MW(atlas(1,VENS)),MW(atlas(1,PUBS)),MW(atlas(1,BAJ))],[MW(atlas(0,EVEN)),MW(atlas(0,ETER)),MW(atlas(0,EBAJ))]];
 const MZOC=new THREE.MeshStandardMaterial({map:tZoc,roughness:.95}),MTEJ=new THREE.MeshStandardMaterial({map:tTeja,vertexColors:true,roughness:.9}),MAZO=new THREE.MeshStandardMaterial({color:0x9c968c,roughness:.95});
 const MCOR=new THREE.MeshStandardMaterial({color:0xe9e5dc,roughness:.8});
 // paletas: casco encalado, casco granito, ensanche
 const PAL=[[[.8,.79,.75],[.76,.68,.52],[.68,.52,.31],[.74,.65,.42],[.52,.6,.66],[.56,.62,.5],[.7,.52,.46],[.8,.79,.75]],
  [[.58,.52,.42],[.5,.45,.37],[.64,.58,.48],[.54,.5,.43],[.6,.53,.41],[.48,.44,.37],[.67,.61,.51],[.56,.51,.41]],
  [[.8,.79,.76],[.76,.7,.58],[.62,.62,.6],[.72,.64,.52],[.75,.69,.5],[.8,.79,.76],[.66,.55,.46],[.64,.65,.65]]];
 // teja: del barro nuevo al viejo con musgo
 const TEJC=[[.5,.225,.125],[.44,.2,.115],[.54,.26,.145],[.39,.195,.12],[.47,.235,.14],[.36,.2,.13]];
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
 const tGal=tex(512,256,(g)=>{g.fillStyle='#f3f2ec';g.fillRect(0,0,512,256);for(let c=0;c<16;c++){const x=c*32+4;for(const[y,h]of[[16,26],[46,58],[108,58]]){const d=g.createLinearGradient(0,y,0,y+h);const cor=(c*7)%5===0;d.addColorStop(0,cor?'#d5d6d2':'#8fa2ad');d.addColorStop(1,cor?'#b9bcb9':'#56656f');g.fillStyle=d;g.fillRect(x,y,24,h);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x+4,y,6,h)}g.fillStyle='#dcdbd3';g.fillRect(x+1,176,22,60);g.fillStyle='#f8f7f3';g.fillRect(x+4,180,16,52);g.fillStyle='rgba(60,60,55,.25)';g.fillRect(x-4.5,0,1.5,256)}g.fillStyle='#d2d0c6';g.fillRect(0,168,512,4);g.fillRect(0,242,512,14);g.fillStyle='rgba(50,48,42,.3)';g.fillRect(0,240,512,3)});tGal.repeat.set(.25,1);
 const MGAL=new THREE.MeshStandardMaterial({map:tGal,roughness:.5,metalness:.05}),MGBL=new THREE.MeshStandardMaterial({color:0xf3f2ee,roughness:.7});PARED_EXTRA.push(MGAL,MGBL);
 const MFOR=new THREE.MeshStandardMaterial({map:tex(128,64,(g)=>{g.clearRect(0,0,128,64);g.strokeStyle='#1d2022';g.lineWidth=5;g.strokeRect(-4,3,136,58);g.lineWidth=2.6;for(let k=0;k<8;k++){g.beginPath();g.moveTo(8+k*16,3);g.lineTo(8+k*16,61);g.stroke();g.beginPath();g.arc(16+k*16,40,6,0,7);g.stroke()}g.beginPath();g.moveTo(0,16);g.lineTo(128,16);g.stroke()}),alphaTest:.4,side:THREE.DoubleSide,roughness:.5,metalness:.4}),MLOS=new THREE.MeshStandardMaterial({color:0xb5ab98,roughness:.9});PARED_EXTRA.push(MLOS);
 // balcón de forja con su losa de granito volada
 const balcon=(x0,z0,x1,z1,L,nb,y,nrm)=>{if(LT_)return;const tx=(x1-x0)/L,tz=(z1-z0)/L,bw=L/nb,w=Math.min(.0125,bw*.4),o=.0075,h=.0235,e=.0022;for(let i=0;i<nb;i++){const c=(i+.5)*bw,ax=x0+tx*(c-w),az=z0+tz*(c-w),bx=x0+tx*(c+w),bz=z0+tz*(c+w),ox=nrm[0]*o,oz=nrm[2]*o,A=[ax,y,az],B=[bx,y,bz],C=[bx+ox,y,bz+oz],D=[ax+ox,y,az+oz],d=P=>[P[0],P[1]-e,P[2]],s=P=>[P[0],P[1]+h,P[2]],u=[[0,0],[1,0],[1,1],[0,1]];nbal++;
   quad(MLOS,A,B,C,D,...u,BLANCO,[0,1,0]);quad(MLOS,d(A),d(B),d(C),d(D),...u,BLANCO,[0,-1,0]);quad(MLOS,d(D),d(C),C,D,...u,BLANCO,nrm);quad(MLOS,d(A),d(D),D,A,...u,BLANCO,[-tx,0,-tz]);quad(MLOS,d(B),d(C),C,B,...u,BLANCO,[tx,0,tz]);
   const v=2*w/.024;quad(MFOR,D,C,s(C),s(D),[0,0],[v,0],[v,1],[0,1],BLANCO,nrm);quad(MFOR,A,D,s(D),s(A),[0,0],[.3,0],[.3,1],[0,1],BLANCO,[-tx,0,-tz]);quad(MFOR,B,C,s(C),s(B),[0,0],[.3,0],[.3,1],[0,1],BLANCO,[tx,0,tz])}};let nbal=0;const LT_=!!window.LITE;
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
 const bnuPiel=(fa,x0,z0,x1,z1,y0,nf,col,nrm,L,nb,G1,of)=>{if(!aCalle(x0,z0,x1,z1,nrm)||L<.02)return false;const yt=y0+nf*FH,u1=of+nb;
  if(fa===4){quad(MAT[2][2],[x0,y0,z0],[x1,y0,z1],[x1,y0+FH,z1],[x0,y0+FH,z0],[of,0],[u1,0],[u1,1],[of,1],col,nrm);quad(MAT[2][0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt,z1],[x0,yt,z0],[of,0],[u1,0],[u1,nf-1],[of,nf-1],col,nrm);if(L>.07)terraza(x0,z0,x1,z1,y0,nf,nrm,L);return true}
  quad(MAT[1][2],[x0,y0,z0],[x1,y0,z1],[x1,y0+FH,z1],[x0,y0+FH,z0],[of,0],[u1,0],[u1,1],[of,1],G1,nrm);            // bajo de granito
  if(fa===1){quad(MAT[1][0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt,z1],[x0,yt,z0],[of,0],[u1,0],[u1,nf-1],[of,nf-1],G1,nrm);galeria(x0,z0,x1,z1,y0+FH+.004,yt-.006,nrm,L)}
  else if(fa===2){for(let k=1;k<nf;k++)if(L>.03)balcon(x0,z0,x1,z1,L,nb,y0+k*FH+.0012,nrm);quad(MAT[1][1],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt,z1],[x0,yt,z0],[of,0],[u1,0],[u1,nf-1],[of,nf-1],G1,nrm)}
  else{if(nf>2)quad(MAT[0][0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt-FH,z1],[x0,yt-FH,z0],[of,0],[u1,0],[u1,nf-2],[of,nf-2],col,nrm);quad(MAT[0][0],[x0,yt-FH,z0],[x1,yt-FH,z1],[x1,yt,z1],[x0,yt,z0],[of,0],[u1,0],[u1,1],[of,1],col,nrm);galeria(x0,z0,x1,z1,yt-FH+.003,yt-.006,nrm,L)}
  return true};
 // ---------- Cangas (Street View 2017-2026): balcones de forja, galerías verdes, toldos y naves ----------
 const CNG=D.paleta==='cangas',PAL_CNG=[[.80,.78,.74],[.93,.91,.86],[.74,.72,.69],[.88,.83,.74],[.96,.95,.92],[.84,.80,.74],[.78,.70,.62],[.90,.86,.78]];
 if(CNG)for(const c of PAL_CNG)for(let i=0;i<3;i++)c[i]=Math.pow(c[i],2.1);   // a lineal, para que no salgan lavados
 let CP=null;if(CNG){const vid=(g,x,y,w,h)=>{g.fillStyle='#2e3a44';g.fillRect(x,y,w,h);g.fillStyle='rgba(170,195,215,.35)';g.fillRect(x+2,y+2,w*.42,h-4)};const te=(c,r_=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r_});
  const tFor=tex(64,64,g=>{g.clearRect(0,0,64,64);g.fillStyle='#1d2023';g.fillRect(0,0,64,6);g.fillRect(0,54,64,5);for(let k=0;k<8;k++)g.fillRect(k*8+2,0,2.4,60);g.strokeStyle='#1d2023';g.lineWidth=2;for(let k=0;k<4;k++){g.beginPath();g.arc(k*16+8,30,5.5,0,7);g.stroke()}});
  const tGv=tex(128,128,g=>{g.fillStyle='#1f4d3a';g.fillRect(0,0,128,128);for(let c=0;c<4;c++)for(let r=0;r<3;r++)vid(g,4+c*31,8+r*30,27,26);g.fillStyle='#285f48';g.fillRect(0,100,128,28);g.fillStyle='#1a4231';for(let c=0;c<4;c++)g.fillRect(6+c*31,104,23,20)});
  const tTo=tex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='rgba(0,0,0,.13)';for(let k=0;k<4;k++)g.fillRect(k*16,0,8,64)});
  const tNa=tex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);for(let k=0;k<16;k++){g.fillStyle=k%2?'rgba(0,0,0,.10)':'rgba(255,255,255,.2)';g.fillRect(k*4,0,2,64)}});
  CP={FOR:new THREE.MeshStandardMaterial({map:tFor,alphaTest:.4,side:THREE.DoubleSide,roughness:.6,metalness:.3}),LOSA:te(0xb9b2a4,.9),GV:new THREE.MeshStandardMaterial({map:tGv,roughness:.5}),
   TOL:new THREE.MeshStandardMaterial({map:tTo,vertexColors:true,side:THREE.DoubleSide,roughness:.9}),NAV:new THREE.MeshStandardMaterial({map:tNa,vertexColors:true,roughness:.7}),
   TE:[MTEJ,te(0x8f8a82,.95),new THREE.MeshStandardMaterial({map:tNa,color:0xe4e4e0,roughness:.7}),new THREE.MeshStandardMaterial({map:tNa,color:0x7fa6bd,roughness:.6}),te(0x474b50,.75)]};
  PARED_EXTRA.push(CP.FOR,CP.LOSA,CP.GV,CP.TOL,CP.NAV)}
 // balcón corrido: losa de granito y barandilla de forja; galería verde; toldo del bajo
 const cBal=(ax,az,bx,bz,y,nrm,L,o=.0105)=>{const ox=nrm[0]*o,oz=nrm[2]*o,tx=(bx-ax)/L,tz=(bz-az)/L,h=.026,e=.0045;
  quad(CP.LOSA,[ax,y,az],[ax+ox,y,az+oz],[bx+ox,y,bz+oz],[bx,y,bz],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,1,0]);quad(CP.LOSA,[ax,y-e,az],[bx,y-e,bz],[bx+ox,y-e,bz+oz],[ax+ox,y-e,az+oz],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,-1,0]);
  quad(CP.LOSA,[ax+ox,y-e,az+oz],[bx+ox,y-e,bz+oz],[bx+ox,y,bz+oz],[ax+ox,y,az+oz],[0,0],[1,0],[1,1],[0,1],BLANCO,nrm);
  quad(CP.FOR,[ax+ox,y,az+oz],[bx+ox,y,bz+oz],[bx+ox,y+h,bz+oz],[ax+ox,y+h,az+oz],[0,0],[L/.022,0],[L/.022,1],[0,1],BLANCO,nrm);
  quad(CP.FOR,[ax,y,az],[ax+ox,y,az+oz],[ax+ox,y+h,az+oz],[ax,y+h,az],[0,0],[.45,0],[.45,1],[0,1],BLANCO,[-tx,0,-tz]);quad(CP.FOR,[bx+ox,y,bz+oz],[bx,y,bz],[bx,y+h,bz],[bx+ox,y+h,bz+oz],[0,0],[.45,0],[.45,1],[0,1],BLANCO,[tx,0,tz])};
 const cGal=(ax,az,bx,bz,ya,yb,nrm,L,mat,o=.0095)=>{const ox=nrm[0]*o,oz=nrm[2]*o,tx=(bx-ax)/L,tz=(bz-az)/L,nu=mat===MGAL?Math.max(.25,Math.round(L/.045)/4):Math.max(1,Math.round(L/.045)),nv=Math.max(1,Math.round((yb-ya)/FH));
  quad(mat,[ax+ox,ya,az+oz],[bx+ox,ya,bz+oz],[bx+ox,yb,bz+oz],[ax+ox,yb,az+oz],[0,0],[nu,0],[nu,nv],[0,nv],BLANCO,nrm);
  quad(mat,[ax,ya,az],[ax+ox,ya,az+oz],[ax+ox,yb,az+oz],[ax,yb,az],[0,0],[.25,0],[.25,nv],[0,nv],BLANCO,[-tx,0,-tz]);quad(mat,[bx+ox,ya,bz+oz],[bx,ya,bz],[bx,yb,bz],[bx+ox,yb,bz+oz],[0,0],[.25,0],[.25,nv],[0,nv],BLANCO,[tx,0,tz]);
  quad(CP.LOSA,[ax,ya,az],[bx,ya,bz],[bx+ox,ya,bz+oz],[ax+ox,ya,az+oz],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,-1,0]);quad(CP.LOSA,[ax,yb,az],[ax+ox,yb,az+oz],[bx+ox,yb,bz+oz],[bx,yb,bz],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,1,0])};
 const TOLC=[[.93,.92,.88],[.62,.10,.10],[.10,.30,.20],[.12,.20,.38],[.80,.66,.40],[.22,.22,.24]];
 const cngPiel=(fa,x0,z0,x1,z1,y0,nf,col,nrm,L,nb,of=0)=>{if(!aCalle(x0,z0,x1,z1,nrm)||L<.028)return false;const G1=PAL[1][(rn()*8)|0],yt=y0+nf*FH,at=f=>[x0+(x1-x0)*f,z0+(z1-z0)*f],m=.004/L,bl=fa===4;
  quad(bl?MAT[2][2]:MAT[1][2],[x0,y0,z0],[x1,y0,z1],[x1,y0+FH,z1],[x0,y0+FH,z0],[of,0],[of+nb,0],[of+nb,1],[of,1],bl?col:G1,nrm);
  const cu=fa===3?MAT[0][0]:bl?MAT[2][0]:MAT[1][fa===2?1:0];quad(cu,[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,yt,z1],[x0,yt,z0],[of,0],[of+nb,0],[of+nb,nf-1],[of,nf-1],fa===3||bl?col:G1,nrm);
  const tr=(f0,f1,fn)=>{const[ax,az]=at(f0),[bx,bz]=at(f1);fn(ax,az,bx,bz,Math.hypot(bx-ax,bz-az))};
  if(bl){// bloque: una crujía de galería blanca o de balcones en vertical, y el resto liso
   const nt=Math.max(1,Math.round(L/.11)),k0=(rn()*2)|0;for(let k=0;k<nt;k++){const q=(k+k0)%2;if(nt>1&&q&&rn()<.4)continue;tr((k+.12)/nt+m,(k+.88)/nt-m,(ax,az,bx,bz,l)=>{if(q||rn()<.35)cGal(ax,az,bx,bz,y0+FH+.004,yt-.006,nrm,l,MGAL);else for(let f=1;f<nf;f++)cBal(ax,az,bx,bz,y0+f*FH+.002,nrm,l,.0125)})}}
  else for(let f=1;f<nf;f++){const ul=f===nf-1;tr(m,1-m,(ax,az,bx,bz,l)=>{if((fa===5&&ul)||(fa===3&&ul)||(fa===1))cGal(ax,az,bx,bz,y0+f*FH+.003,y0+(f+1)*FH-.005,nrm,l,fa===5?CP.GV:MGAL);else if(rn()<.75)cBal(ax,az,bx,bz,y0+f*FH+.002,nrm,l)})}
  if((bl&&rn()<.6)||rn()<.16){const c=TOLC[(rn()*6)|0],o=.021,ya=y0+FH*.86,yb=y0+FH*.62,[ax,az]=at(.1),[bx,bz]=at(.9),nu=L/.03;
   quad(CP.TOL,[ax,ya,az],[bx,ya,bz],[bx+nrm[0]*o,yb,bz+nrm[2]*o],[ax+nrm[0]*o,yb,az+nrm[2]*o],[0,0],[nu,0],[nu,1],[0,1],c,[nrm[0]*.5,.85,nrm[2]*.5]);
   quad(CP.TOL,[ax+nrm[0]*o,yb-.006,az+nrm[2]*o],[bx+nrm[0]*o,yb-.006,bz+nrm[2]*o],[bx+nrm[0]*o,yb,bz+nrm[2]*o],[ax+nrm[0]*o,yb,az+nrm[2]*o],[0,0],[nu,0],[nu,1],[0,1],c,nrm)}
  return true};
 // ---------- 4. casas ----------
 let ne=0;const OBSN=[];
 for(const[tipo,pal,nf,ymin,ysu,H,TJ,wi,fa,tj]of D.ed){const n=H.length/2,P=[];for(let i=0;i<n;i++)P.push([H[2*i],H[2*i+1]]);
  let A2=0;for(let i=0;i<n;i++){const[x0,z0]=P[i],[x1,z1]=P[(i+1)%n];A2+=x0*z1-x1*z0}const sg=A2>0?1:-1;
  const gran=(tipo===0&&pal<2)||(PXN&&tipo===1&&pal===6&&nf<4),fam=gran?1:tipo===0?0:2,col=tipo===2?[.93,.92,.9]:CNG&&tipo===3?[[.93,.93,.9],[.72,.80,.86],[.82,.8,.74]][pal]:CNG&&tipo===1?PAL_CNG[pal]:PXN&&tipo===1?PAL_PXN[pal]:(tipo===1&&D.paleta==='sabaris'?PAL_SAB[pal]:PAL[fam===1?1:(tipo===0?0:2)][pal]),gr=PAL[1][(rn()*8)|0],tcol=TEJC[(rn()*6)|0];
  const conBal=tipo!==2&&nf>1&&!(PXN&&nf>3)&&rn()<(tipo===0?.45:.55),y0=Math.min(ysu,ymin+.018)+.003,ytop=y0+Math.max(1,nf)*FH;   // en cuesta, la parte alta del bajo queda bajo tierra (zócalo de medio metro como mucho)
  for(let i=0;i<n;i++){const[x0,z0]=P[i],[x1,z1]=P[(i+1)%n],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<1e-5)continue;
   const nrm=[sg*dz/L,0,-sg*dx/L],of=((i*3+ne*5)%8),nb=L<BW*.6?L/BW:Math.max(1,Math.round(L/BW));
   // zócalo hasta la cota más alta del suelo
   if(y0-ymin>.002){const v=(y0-ymin)/.03;quad(MZOC,[x0,ymin,z0],[x1,ymin,z1],[x1,y0,z1],[x0,y0,z0],[0,0],[L/.03,0],[L/.03,v],[0,v],BLANCO,nrm)}
   // en Puente Romano, la piel de su tipo de fachada (sabPiel, sabaris.js); si no, bajo y plantas genéricos
   if(!fa&&PXN&&nf>3&&L>.09&&!enCasa((x0+x1)/2+nrm[0]*.04,(z0+z1)/2+nrm[2]*.04))terraza(x0,z0,x1,z1,y0,nf,nrm,L);
   if(tipo===3&&CNG)quad(CP.NAV,[x0,y0,z0],[x1,y0,z1],[x1,ytop,z1],[x0,ytop,z0],[0,0],[L/.05,0],[L/.05,1],[0,1],col,nrm);
   else if(!(fa&&(CNG?cngPiel(fa,x0,z0,x1,z1,y0,nf,col,nrm,L,nb,of):D.paleta==='sabaris'?(typeof sabPiel==='function'&&sabPiel(fa,quad,x0,z0,x1,z1,y0,nf,FH,col,nrm,L,MTEJ)):bnuPiel(fa,x0,z0,x1,z1,y0,nf,col,nrm,L,nb,gr,of)))){
   // bajo
   quad((D.paleta==='sabaris'||PXN||CNG)&&tipo!==0&&nf<=3?MAT[gran?1:2][0]:MAT[fam][2],[x0,y0,z0],[x1,y0,z1],[x1,y0+FH,z1],[x0,y0+FH,z0],[of,0],[of+nb,0],[of+nb,1],[of,1],fam===0&&D.paleta!=='sabaris'&&ne%3===0?gr:col,nrm);   // en las casas de Sabarís, bajo de vivienda (no de tiendas)
   // plantas
   if(nf>1){const nv=nf-1;const cb=conBal&&L>.03&&aCalle(x0,z0,x1,z1,nrm);quad(MAT[fam][cb?1:0],[x0,y0+FH,z0],[x1,y0+FH,z1],[x1,ytop,z1],[x0,ytop,z0],[of,0],[of+nb,0],[of+nb,nv],[of,nv],col,nrm);
    if(cb&&fam<2)for(let k=1;k<nf;k++)balcon(x0,z0,x1,z1,L,nb,y0+k*FH+.0012,nrm)}}
   }
  // alero: cornisa volada con las esquinas a inglete; en las casas con faldones, la teja llega hasta el borde
  const VU=TJ.length===H.length&&tipo!==1?.0065:.005,O=P.map((p,i)=>{const a_=P[(i+n-1)%n],b_=P[(i+1)%n];let ax=p[0]-a_[0],az=p[1]-a_[1],bx=b_[0]-p[0],bz=b_[1]-p[1];const la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1;const n1=[sg*az/la,-sg*ax/la],n2=[sg*bz/lb,-sg*bx/lb];let mx=n1[0]+n2[0],mz=n1[1]+n2[1];const c2=Math.max(.45,1+n1[0]*n2[0]+n1[1]*n2[1]);return[p[0]+mx/c2*VU,p[1]+mz/c2*VU]});
  for(let i=0;i<n;i++){const k=(i+1)%n,[x0,z0]=P[i],[x1,z1]=P[k],[u0,w0]=O[i],[u1,w1]=O[k],L=Math.hypot(x1-x0,z1-z0);if(L<1e-5)continue;const nrm=[sg*(z1-z0)/L,0,-sg*(x1-x0)/L],Q4=[[0,0],[1,0],[1,1],[0,1]],yb=ytop-.0045,yt=ytop+.0005;
   quad(MCOR,[x0,yb-.003,z0],[x1,yb-.003,z1],[u1,yb,w1],[u0,yb,w0],...Q4,BLANCO,[nrm[0]*.3,-.95,nrm[2]*.3]);quad(MCOR,[u0,yb,w0],[u1,yb,w1],[u1,yt,w1],[u0,yt,w0],...Q4,BLANCO,nrm)}
  // tejado
  const MT_=CNG?CP.TE[tj||0]:tj===2?MPIZ:tj===3?MCHR:MTEJ;
  if(TJ.length===H.length){const hr=Math.min(.06,wi*1.3+.006);const Q=[];for(let i=0;i<n;i++)Q.push([TJ[2*i],TJ[2*i+1]]);
   for(let i=0;i<n;i++){const A=[O[i][0],ytop+.0005,O[i][1]],B=[O[(i+1)%n][0],ytop+.0005,O[(i+1)%n][1]],C_=[Q[(i+1)%n][0],ytop+hr,Q[(i+1)%n][1]],D_=[Q[i][0],ytop+hr,Q[i][1]];
    const ex=B[0]-A[0],ez=B[2]-A[2],L=Math.hypot(ex,ez)||1,nx=sg*ez/L,nz=-sg*ex/L,nrm=[nx*.5,.86,nz*.5];
    const tu=q=>[((q[0]-A[0])*ex+(q[2]-A[2])*ez)/L/.03,-Math.hypot((q[0]-A[0])*nx+(q[2]-A[2])*nz,(q[1]-A[1])*.45)/.03];quad(MT_,A,B,C_,D_,tu(A),tu(B),tu(C_),tu(D_),tcol,nrm)}
   if(!LT_&&tipo!==2&&rn()<.6){const c=(rn()*n)|0,x=(P[c][0]*.35+Q[c][0]*.65),z=(P[c][1]*.35+Q[c][1]*.65),e=.004,y1=ytop+hr+.016,y0_=ytop,q4=[[x-e,z-e],[x+e,z-e],[x+e,z+e],[x-e,z+e]],w=[[0,0],[1,0],[1,1],[0,1]],nn=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]];   // chimenea
    for(let k=0;k<4;k++){const a_=q4[k],b_=q4[(k+1)%4];quad(MCOR,[a_[0],y0_,a_[1]],[b_[0],y0_,b_[1]],[b_[0],y1,b_[1]],[a_[0],y1,a_[1]],...w,BLANCO,nn[k])}quad(MT_,...q4.map(p=>[p[0],y1,p[1]]),...w,tcol,[0,1,0])}
   const sh=THREE.ShapeUtils.triangulateShape(Q.map(p=>new THREE.Vector2(p[0],p[1])),[]);const q=cubo(MT_);
   for(const[i,j,k]of sh)tri(q,[Q[i][0],ytop+hr,Q[i][1]],[Q[j][0],ytop+hr,Q[j][1]],[Q[k][0],ytop+hr,Q[k][1]],[Q[i][0]/.03,Q[i][1]/.03],[Q[j][0]/.03,Q[j][1]/.03],[Q[k][0]/.03,Q[k][1]/.03],tcol,[0,1,0])}
  else{const sh=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);const m=CNG?MT_:tj!==undefined?(tj?MT_:MAZO):tipo===1?MAZO:MTEJ,q=cubo(m),yt=ytop+(tipo===1?.001:.004);
   for(const[i,j,k]of sh)tri(q,[P[i][0],yt,P[i][1]],[P[j][0],yt,P[j][1]],[P[k][0],yt,P[k][1]],[P[i][0]/.03,P[i][1]/.03],[P[j][0]/.03,P[j][1]/.03],[P[k][0]/.03,P[k][1]/.03],tcol,[0,1,0])}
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
 // aceras levantadas sobre la calzada, con su bordillo de granito
 const MBOR=new THREE.MeshStandardMaterial({color:0xa8a296,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});SUELO_EXTRA.push(MBOR);const HB=.0055;
 const bordillo=anillos=>anillos.forEach((A,r)=>{const n=A.length/3;let S=0;for(let i=0;i<n;i++){const k=(i+1)%n;S+=A[3*i]*A[3*k+1]-A[3*k]*A[3*i+1]}const s_=(S>0?1:-1)*(r?-1:1);for(let i=0;i<n;i++){const k=(i+1)%n,x=A[3*i],z=A[3*i+1],y=A[3*i+2],X=A[3*k],Z=A[3*k+1],Y=A[3*k+2],L=Math.hypot(X-x,Z-z);if(L<1e-5)continue;const nx=s_*(Z-z)/L,nz=-s_*(X-x)/L;if(cod((x+X)/2+nx*.012,(z+Z)/2+nz*.012)!==1)continue;const e=.0032,w=[[0,0],[1,0],[1,1],[0,1]];
   quad(MBOR,[x,y-.002,z],[X,Y-.002,Z],[X,Y+HB+.0003,Z],[x,y+HB+.0003,z],...w,BLANCO,[nx,0,nz]);quad(MBOR,[x,y+HB+.0003,z],[X,Y+HB+.0003,Z],[X-nx*e,Y+HB+.0003,Z-nz*e],[x-nx*e,y+HB+.0003,z-nz*e],...w,BLANCO,[0,1,0])}});
 if(D.cap){for(const A of D.cap.ace||[]){sup(MACE,A,HB,.02);bordillo(A)}for(const A of D.cap.asf||[])sup(MASF,A,.003,.03);for(const A of D.cap.gra||[])sup(MGRA,A,.0026,.02);for(const A of D.cap.esc||[])sup(MESC,A,.0026,.02)}
 for(const[cl,an,ac,Pp]of D.ca){if(cl===0){if(ac>0)cinta(MACE,Pp,an/2+ac,.0022,.02);cinta(MASF,Pp,an/2,.003,.03)}else cinta(cl===2?MESC:MGRA,Pp,an/2,.0026,.02)}
 for(const Pp of D.pz){const n=Pp.length/3,Q=[];for(let i=0;i<n;i++)Q.push(new THREE.Vector2(Pp[3*i],Pp[3*i+1]));const sh=THREE.ShapeUtils.triangulateShape(Q,[]),q=cubo(MGRA);
  for(const[i,j,k]of sh)tri(q,[Pp[3*i],Pp[3*i+2]+.0024,Pp[3*i+1]],[Pp[3*j],Pp[3*j+2]+.0024,Pp[3*j+1]],[Pp[3*k],Pp[3*k+2]+.0024,Pp[3*k+1]],[Pp[3*i]/.02,Pp[3*i+1]/.02],[Pp[3*j]/.02,Pp[3*j+1]/.02],[Pp[3*k]/.02,Pp[3*k+1]/.02],BLANCO,[0,1,0])}
 // ---------- 5a. la avenida: líneas, pasos de cebra, coches aparcados, árboles y terrazas (herramientas/baiona_avenida_hornear.py) ----------
 if(D.lin||D.ceb){const MLIN=new THREE.MeshStandardMaterial({color:0xe4e3dd,roughness:.8,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});SUELO_EXTRA.push(MLIN);
  for(const[w,Pp]of D.lin||[])cinta(MLIN,Pp,w/2,.0034,1);
  for(const[x,z,y,a_,L]of D.ceb||[]){const c=Math.cos(a_),s_=Math.sin(a_),n=Math.floor(L/.011),l=.022,w=.0028;for(let k=0;k<n;k++){const o=-L/2+(k+.5)*L/n,p=(u,v)=>[x+c*u-s_*(o+v),y+.0034,z+s_*u+c*(o+v)];quad(MLIN,p(-l,-w),p(l,-w),p(l,w),p(-l,w),[0,0],[1,0],[1,1],[0,1],BLANCO,[0,1,0])}}}
 if(typeof apcPon==='function')for(const[x,z,y,a_,c]of D.apk||[])apcPon(x,y,z,-a_,c,.66);
 if(D.arc&&D.arc.length){const MAL=new THREE.MeshStandardMaterial({color:0x4a3d2e,roughness:1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});for(const[x,z,y]of D.arc){const e=.006;quad(MAL,[x-e,y+.0004,z-e],[x+e,y+.0004,z-e],[x+e,y+.0004,z+e],[x-e,y+.0004,z+e],[0,0],[1,0],[1,1],[0,1],BLANCO,[0,1,0]);arbPon(x,y,z,.0145,.05,'fr')}}
// 'ter' viene en dos formatos: [x,z,y,giro,cuántas] (Baiona, aquí) y [x,z,y,giro] (Cangas, más abajo). Mezclarlos daba un número de copias NaN y tumbaba la imagen
 if(D.ter&&D.ter.length&&D.ter[0].length>4){const N_=D.ter.reduce((q,t)=>q+t[4],0),MM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o)),IM=(g,m,n)=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.plano=1;x.name='terrazas_nucleo';x.castShadow=true;x.receiveShadow=true;G.add(x);return x};
  const gS=new THREE.ConeGeometry(.0165,.007,8,1,true);gS.translate(0,.0585,0);const gP=new THREE.CylinderGeometry(.0006,.0006,.058,6);gP.translate(0,.029,0);const gM=new THREE.CylinderGeometry(.0046,.0046,.0011,12);gM.translate(0,.0182,0);const gA=new THREE.BoxGeometry(.0052,.0012,.0052);gA.translate(0,.0112,0);const gR=new THREE.BoxGeometry(.0006,.012,.0052);gR.translate(.0026,.0165,0);const gB=new THREE.CylinderGeometry(.0005,.0024,.0112,5);gB.translate(0,.0056,0);
  const S_=IM(gS,MM(0xf1eee4,{side:THREE.DoubleSide}),N_),P_=IM(gP,MM(0xd8d6cf,{metalness:.3}),N_),M_=IM(gM,MM(0x8a6a48),N_),A_=IM(gA,MM(0x4b4f50),N_*2),R_=IM(gR,MM(0x4b4f50),N_*2),B_=IM(gB,MM(0x33373a,{metalness:.4}),N_*2),q=new THREE.Quaternion(),Y_=new THREE.Vector3(0,1,0),u=new THREE.Vector3(1,1,1),v=new THREE.Vector3();let i=0;
  const cS=[0xf1eee4,0xf1eee4,0xa33a2f,0x2f4f6b,0xf1eee4];D.ter.forEach(([x,z,y,a_,n],t)=>{for(let k=0;k<n;k++,i++){const o=(k-(n-1)/2)*.031,px=x+Math.cos(a_)*o,pz=z+Math.sin(a_)*o;q.setFromAxisAngle(Y_,-a_);M4.compose(v.set(px,y,pz),q,u);S_.setMatrixAt(i,M4);S_.setColorAt(i,new THREE.Color(cS[t%5]));P_.setMatrixAt(i,M4);M_.setMatrixAt(i,M4);
   for(const s of[0,1]){q.setFromAxisAngle(Y_,-a_+s*Math.PI);M4.compose(v.set(px+Math.cos(a_)*(s?-.0088:.0088),y,pz+Math.sin(a_)*(s?-.0088:.0088)),q,u);A_.setMatrixAt(i*2+s,M4);R_.setMatrixAt(i*2+s,M4);B_.setMatrixAt(i*2+s,M4)}}});S_.material.color.set(0xffffff)}
 // ---------- 5b. tierra nueva (donde el juego tenía agua y de verdad hay tierra) y su ribazo hasta el agua ----------
 const MTIE=new THREE.MeshStandardMaterial({color:0x6f7f3c,roughness:1}),MRIB=new THREE.MeshStandardMaterial({color:0x6b5d48,roughness:1});
 for(const H of D.tierra||[]){const n=H.length/2,Q=[];for(let i=0;i<n;i++)Q.push(new THREE.Vector2(H[2*i],H[2*i+1]));const y=D.yt,q=cubo(MTIE);
  for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(Q,[]))tri(q,[Q[i].x,y,Q[i].y],[Q[j].x,y,Q[j].y],[Q[k].x,y,Q[k].y],[0,0],[1,0],[0,1],BLANCO,[0,1,0]);
  let A2=0;for(let i=0;i<n;i++){const a_=Q[i],b_=Q[(i+1)%n];A2+=a_.x*b_.y-b_.x*a_.y}const sg=A2>0?1:-1;
  for(let i=0;i<n;i++){const a_=Q[i],b_=Q[(i+1)%n],dx=b_.x-a_.x,dz=b_.y-a_.y,L=Math.hypot(dx,dz)||1,nx=sg*dz/L,nz=-sg*dx/L;
   quad(MRIB,[a_.x,y,a_.y],[b_.x,y,b_.y],[b_.x+nx*.02,-.075,b_.y+nz*.02],[a_.x+nx*.02,-.075,a_.y+nz*.02],[0,0],[1,0],[1,1],[0,1],BLANCO,[nx*.7,.7,nz*.7])}}
 if(cubo(MTIE).p.length)SUELO_EXTRA.push(MTIE);
 // árboles de la pradera: tilos, plátanos, olivos y algún liquidámbar
 if(D.malla&&ARR.on){BNU.planta=1;for(const[x,z,y,t,e]of D.arb)arbPon(x,y,z,(t===1?.024:.031)*e,(t===1?.24:.15)*e,t===1?'pi':'fr');BNU.planta=0}
 else if(D.arb&&D.arb.length&&!(ARR.on&&D.arb.every(([x,z,y,t,e])=>arbPon(x,y,z,(CNG?.034:.017)*e,(CNG?.15:.058)*e,'fr',[CNG?0x3f6b34:null,0x5d8a3a,0x7b8a63,0x9a7a34][t])))){const CO=[0x4e7a34,0x5d8a3a,0x6f7f4a,0x7a6a2e],TR=new THREE.MeshStandardMaterial({color:0x5e4c3c,roughness:1});
  const gT=new THREE.CylinderGeometry(.0013,.0019,.03,6);gT.translate(0,.015,0);const gC=new THREE.IcosahedronGeometry(.016,1);gC.scale(1,.85,1);gC.translate(0,.042,0);if(CNG)for(const g of[gT,gC])g.scale(2,2.5,2);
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
 // Cangas: coches en los aparcamientos y terrazas (sombrilla blanca, mesa y sillas)
 if(D.coches&&typeof apcPon==='function'){const CO=[0xf2f2ef,0x2b2f36,0x9aa2ab,0xb52d2a,0x2e5da3,0xd8d4c8,0x5b6570,0x1f3a34,0xc9ccd0,0x6d2f36];for(const[x,z,a,c]of D.coches){const y=sueloRap(x,z);if(y!=null)apcPon(x,y+.0015,z,a,CO[c])}}
 if(D.ter&&D.ter.length&&D.ter[0].length<5){const n=D.ter.length,st=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o)),I=(g,m,s=1)=>{const x=new THREE.InstancedMesh(g,m,n*s);x.userData.plano=1;x.name='terrazas_cangas';x.castShadow=true;G.add(x);return x};
  const gS=new THREE.ConeGeometry(.0155,.0055,8);gS.translate(0,.036,0);const gP=new THREE.CylinderGeometry(.0004,.0004,.036,5);gP.translate(0,.018,0);const gM=new THREE.CylinderGeometry(.005,.005,.0007,10);gM.translate(0,.0125,0);const gC=new THREE.BoxGeometry(.0045,.0115,.0045);gC.translate(0,.0058,0);
  const S=I(gS,st(0xf4f2ea,{side:THREE.DoubleSide})),P=I(gP,st(0xd0d0cc)),T_=I(gM,st(0x8b8f92)),C=I(gC,st(0x3a3f44),4);D.ter.forEach(([x,z,y,c],i)=>{M4.makeTranslation(x,y,z);S.setMatrixAt(i,M4);P.setMatrixAt(i,M4);T_.setMatrixAt(i,M4);for(let k=0;k<4;k++){const a=k*1.571+c;M4.makeTranslation(x+Math.cos(a)*.0098,y,z+Math.sin(a)*.0098);C.setMatrixAt(i*4+k,M4)}})}
 // farolas de Cangas: fuste negro, báculo curvo y campana (paseo y casco)
 if(CNG&&D.far&&D.far.length){const n=D.far.length,HI=new THREE.MeshStandardMaterial({color:0x1b1d20,roughness:.55,metalness:.5}),LU=new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffe2a8,emissiveIntensity:.6,roughness:.3});
  const g1=new THREE.CylinderGeometry(.0009,.0021,.092,7);g1.translate(0,.046,0);const g2=new THREE.TorusGeometry(.0075,.0007,5,10,Math.PI);g2.translate(.0075,.092,0);const g3=new THREE.ConeGeometry(.0055,.0045,10);g3.translate(.015,.0905,0);const g4=new THREE.SphereGeometry(.0026,8,6);g4.translate(.015,.0878,0);
  const q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),s1=new THREE.Vector3(1,1,1),v=new THREE.Vector3(),A=[[g1,HI],[g2,HI],[g3,HI],[g4,LU]].map(([g,m])=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.plano=1;x.name='farolas_nucleo';G.add(x);return x});
  D.far.forEach(([x,z,y],i)=>{let a=(x*37+z*53)%6.28;for(let k=0;k<12;k++){const t=k*.5236;if([.03,.05].some(d=>cod(x+Math.cos(t)*d,z-Math.sin(t)*d)===1&&cod(x-Math.cos(t)*.025,z+Math.sin(t)*.025)!==1)){a=t;break}}q.setFromAxisAngle(up,a);M4.compose(v.set(x,y,z),q,s1);for(const m of A)m.setMatrixAt(i,M4)})}
 // farolas fernandinas de tres brazos (peana, fuste, cruceta y faroles)
 if(!CNG&&D.far&&D.far.length){const n=D.far.length,HI=new THREE.MeshStandardMaterial({color:0x24272a,roughness:.55,metalness:.5}),LU=new THREE.MeshStandardMaterial({color:0xfff4dc,emissive:0xffe2a8,emissiveIntensity:.6,roughness:.3});
  const gP=new THREE.CylinderGeometry(.0017,.0026,.05,8);gP.translate(0,.025,0);const gB=new THREE.BoxGeometry(.007,.006,.007);gB.translate(0,.003,0);const gX=new THREE.BoxGeometry(.019,.0012,.0012);gX.translate(0,.052,0);
  const gL=new THREE.CylinderGeometry(.0026,.0016,.0065,6);const gC=new THREE.ConeGeometry(.003,.003,6);
  const IM=(g,m)=>{const x=new THREE.InstancedMesh(g,m,n);x.userData.plano=1;x.name='farolas_nucleo';G.add(x);return x};const P_=IM(gP,HI),B_=IM(gB,HI),X_=IM(gX,HI),L1=IM(gL,LU),L2=IM(gL,LU),L3=IM(gL,LU),C1=IM(gC,HI),C2=IM(gC,HI),C3=IM(gC,HI);
  const q=new THREE.Quaternion(),e=new THREE.Euler(),s1=new THREE.Vector3(1,1,1),v=new THREE.Vector3();
  D.far.forEach(([x,z,y],i)=>{const a=(x*37+z*53)%Math.PI;e.set(0,a,0);q.setFromEuler(e);M4.compose(v.set(x,y,z),q,s1);P_.setMatrixAt(i,M4);B_.setMatrixAt(i,M4);X_.setMatrixAt(i,M4);
   const L=[[.009,0],[-.009,0],[0,.009]];[[L1,C1],[L2,C2],[L3,C3]].forEach(([l,c],k)=>{const dx=Math.cos(a)*L[k][0]+Math.sin(a)*L[k][1],dz=-Math.sin(a)*L[k][0]+Math.cos(a)*L[k][1];
    M4.compose(v.set(x+dx,y+.057,z+dz),q,s1);l.setMatrixAt(i,M4);M4.compose(v.set(x+dx,y+.0618,z+dz),q,s1);c.setMatrixAt(i,M4)})})}
 if(D.malla)rmlExtras(G,D,{root,cinta,quad,cubo,MASF,MACE,MGRA,SUELO_EXTRA,PARED_EXTRA,BLANCO});
 // ---------- 6. mallas ----------
 const SUELO=new Set([MASF,MACE,MGRA,MESC,...SUELO_EXTRA]);const PARED=new Set([...MAT.flat(),MZOC,...PARED_EXTRA,...(typeof sabPielMats==='function'?sabPielMats():[])]);
 const LCUB=[];for(const[m,q]of CUB){if(!q.p.length)continue;if(!JU){LCUB.push([m,q]);continue}   // Panxón es largo: cada material, en celdas de 8 u, para que no se dibuje lo que queda fuera de la vista
  const T_=new Map();for(let t=0;t<q.p.length/9;t++){const k=Math.floor(q.p[t*9]/8)+','+Math.floor(q.p[t*9+2]/8);let d=T_.get(k);if(!d)T_.set(k,d={p:[],u:[],c:[],n:[]});for(let i=0;i<9;i++){d.p.push(q.p[t*9+i]);d.c.push(q.c[t*9+i]);d.n.push(q.n[t*9+i])}for(let i=0;i<6;i++)d.u.push(q.u[t*6+i])}
  for(const d of T_.values())LCUB.push([m,d])}
 for(const[m,q]of LCUB){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));if(m.vertexColors)g.setAttribute('color',new THREE.Float32BufferAttribute(q.c,3));g.computeBoundingBox();g.computeBoundingSphere();
  const mm=new THREE.Mesh(g,m);mm.userData.plano=1;mm.receiveShadow=true;mm.castShadow=PARED.has(m);mm.name=m===MTIE?'tierra_nueva_nucleo':m===MRIB?'ribazo_nucleo':SUELO.has(m)?'calles_nucleo_baiona':(m===MTEJ||m===MAZO||m===MPIZ||m===MCHR||(CP&&CP.TE.includes(m))?'tejados_nucleo_baiona':'casas_nucleo_baiona');G.add(mm);
  if(SUELO.has(m)||PARED.has(m)){try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}}
  if(SUELO.has(m)&&typeof GROUND!=='undefined')GROUND.push(mm);if(PARED.has(m))OBSN.push(mm)}
 if(PXN&&typeof pnxCrea==='function')try{pnxCrea(G,D)}catch(e){console.warn('panxon',e);E.errP=String(e)+' '+String(e.stack).slice(0,500)}
 if(D.costa&&typeof cnpCrea==='function')try{cnpCrea(G,D)}catch(e){console.warn('canido',e);E.errP=String(e)+' '+String(e.stack).slice(0,500)}
 root.add(G);G.updateMatrixWorld(true);
 if(window.OBST)for(const o of OBSN)window.OBST.push(o);try{EDR.clear()}catch(e){}
 E.G=G;E.nbal=nbal;E.ace=ocu.ace;E.n=[ne,D.nca||D.ca.length,D.pz.length,ocu.tri,ocu.ins,E.celdas,(D.arb||[]).length];E.ms=Math.round(performance.now()-t0);if(fn==='baiona_nucleo.json'){BNU.G=G;BNU.n=E.n;BNU.ms=E.ms}}
// ---------- fin de baionanucleo.js
