// ---------- Rúa de Venezuela, fachadas una a una (vzfachadas.js)
// Pasada 2 del método (fachadas una a una), las dos aceras. Con Street View (diciembre 2026), OpenStreetMap y lo que mide el
// propio juego (rayos contra los bloques del catastro: dónde está cada pared, qué altura tiene). Va después de bolivar.js
// (usa su eje de Venezuela, VBL_L.VZ). Toda la geometría y las texturas son propias.
// Cada edificio que da a la acera norte tiene su ficha (tramo del eje, tipo de fachada) y se viste por crujías de 3 m:
// delante de la pared del catastro va una piel con su color, su ritmo de ventanas y sus bajos (tiendas con la banda del
// rótulo de su color, portales, garajes), con el número de plantas que tiene el bloque, y encima una cornisa.
// Según el tipo, además:
// · terrazas corridas (losas voladas con barandilla de cristal, blanca o de barrotes) en los bloques de los años 70:
//   la torre de esquina del número 1 a bandas beige, gris y blanco, el gris de barandillas negras, el de losas marrones...
// · ventanas corridas en las oficinas blancas y en el de bandas salmón;
// · galerías blancas acristaladas apiladas en la torre crema;
// · balcones de forja en las casas antiguas de granito del tramo estrecho y en los bloques de plaqueta;
// · El Corte Inglés en placa de piedra gris casi sin ventanas, con las ranuras verticales oscuras, la marquesina corrida y
//   los escaparates; el de lamas de madera y bandas blancas de la esquina de Gran Vía; el moderno blanco de ventanas altas,
//   la casa rosa con galería y el de cristal de marcos rojos.
// Acera sur: terrazas blancas y tostadas, las torres de piedra gris y beige con miradores acristalados, la casa parda,
// piedra beige de balcones de cristal, la esquina rosada, el revoco salmón de balconcillos, el granito de ventanales y,
// pasada Gran Vía, las casas de granito con forja, el blanco de paños rojos y el granito con galerías.
// El colegio de las Salesianas y el Maristas (bolivar.js) se dejan como están. window.__VZF_OFF=true (o ?vzfachadas=0) lo quita;
// estado en window.__VZF (crujías vestidas por tipo, lo que tardó).
const VZF={hecha:0,t:0,n:null,err:null};window.__VZF=VZF;
try{if(new URLSearchParams(location.search).get('vzfachadas')==='0')window.__VZF_OFF=true}catch(e){}
// fichas de la acera norte: [s0, s1, tipo] en el eje de Venezuela (s = distancia desde la Praza de España, unidades del juego)
const VZF_N=[
 [0.85,1.10,'esq'],      // Venezuela 1: torre de esquina de terrazas escalonadas a bandas beige, gris y blanco
 [1.10,1.40,'salmon'],   // crema con bandas salmón y ventanas corridas, banda roja de rótulo abajo
 [1.40,1.88,'ofi'],      // oficinas blancas de dos bandas de ventanas corridas, bajos de marcos turquesa
 [2.36,3.10,'gal'],      // torre crema de galerías blancas apiladas, tiendas de rótulo verde
 [3.10,3.60,'terrgris'], // bloque gris de terrazas corridas con barandilla negra
 [3.60,3.85,'parda'],    // casa de piedra parda de ventanas recercadas
 [3.85,4.40,'ladr'],     // plaqueta tostada con balcones metidos
 [4.40,4.80,'beige'],    // bloque largo beige de ventanas sueltas, tiendas de rótulo rojo y turquesa
 [4.80,5.15,'gris'],     // gris perla de ventanas pequeñas
 [5.15,5.60,'terrmar'],  // doce plantas de terrazas corridas de losa marrón
 [5.60,6.00,'terrgris2'],// gris claro de terrazas blancas
 [6.00,6.65,'piedra'],   // piedra beige de ventanas recercadas
 [7.00,7.60,'blancobal'],// blanco de balcones corridos de cristal
 [7.60,7.90,'beige'],
 [7.90,8.45,'clasico'],  // clásico crema de pilastras y ventanas recercadas, toldos rojos
 [8.45,8.90,'modlamas'], // esquina de Gran Vía: bandas blancas y lamas de madera en las dos primeras plantas, banco abajo
 [9.35,10.90,'eci'],     // El Corte Inglés
 [10.90,11.15,'modbl'],  // moderno blanco de ventanas altas (Venezuela 53)
 [11.15,11.30,'rosa'],   // casa rosa con galería y tiendas
 [11.30,11.42,'cristal'],// cristal y marcos rojos (Venezuela 57)
 [11.42,12.35,'granito'] // casas antiguas de granito con balcones de forja, mercería de rótulo amarillo
];
// acera sur (de la Praza de España a Pizarro; el Maristas, de bolivar.js, se deja como está)
const VZF_S=[
 [0.95,1.40,'terrgris2'], // bandas de terrazas blancas sobre gris
 [1.40,1.82,'terrtost'],  // tostado de terrazas corridas, rótulos azul y rojo
 [1.82,2.60,'mirgris'],   // torres de piedra gris clara con miradores acristalados de marco blanco
 [2.60,3.25,'mirbeige'],  // piedra beige con miradores de cristal
 [3.25,3.58,'parda'],     // la casa antigua de piedra parda
 [5.10,6.20,'beigevid'],  // piedra beige con balcones acristalados, banco de rótulo azul en la esquina
 [6.20,6.52,'piedrarosa'],// piedra rosada de esquina redondeada con terrazas
 [6.74,7.55,'salmonreg'], // revoco tostado salmón de ventanas sueltas y balconcillos, banco de banda verde
 [7.55,8.20,'blancobal'], // blanco de bandas
 [8.20,9.00,'granmod'],   // granito gris de ventanales, rótulos azul y verde
 [9.28,10.20,'granito'],  // casas antiguas de granito con balcones de forja
 [10.20,10.45,'blancorojo'], // blanco con paños rojos entre ventanas
 [10.45,10.80,'granitogal'], // granito con galerías blancas
 [10.80,12.40,'granito']
];
function vzfChk(){if(window.__VZF_OFF||VZF.hecha)return;const ahora=performance.now();if(ahora-VZF.t<900)return;VZF.t=ahora;
 if(typeof MAPA==='undefined'||!MAPA||typeof VBL_L==='undefined')return;
 for(const s of[1,5,10]){const[x,z]=vblEn(VBL_L.VZ,s);if(sueloRap(x,z)==null)return}
 let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const bb=o.userData.bbvz||(o.userData.bbvz=g.boundingBox.clone().applyMatrix4(o.matrixWorld));if(bb.max.x>87.3&&bb.min.x<99.3&&bb.max.z>22.3&&bb.min.z<27.4){n++;if(g.boundsTree)nb++}});
 if(n<3)return;if(nb<n*.8&&(VZF.esp=(VZF.esp||0)+1)<40)return;if(VZF.firma!==n){VZF.firma=n;VZF.tf=ahora;return}if(ahora-VZF.tf<3000)return;
 VZF.hecha=1;setTimeout(()=>{try{vzfCrea()}catch(e){console.warn('vzfachadas',e);VZF.err=String(e)+' '+String(e.stack).slice(0,600)}},600)}
setInterval(()=>{try{vzfChk()}catch(e){}},2000);
function vzfCrea(){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='vz_fachadas';
 const K=.0139,m=v=>v*K,PL=.075,HB=.1,BAY=m(3),V3=THREE.Vector3;
 const hs=(a,b,k)=>{const s=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
 let s2=91;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(f,w=128,h=128)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const grano=(x,n,a)=>{for(let i=0;i<n;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${a*(.4+r2())})`;x.fillRect(r2()*128,r2()*128,1+r2()*2,1+r2()*2)}};
 // ---- dibujo de una crujía (3 m) por una planta ----
 const muro=(x,base,junta,paso=16)=>{x.fillStyle=base;x.fillRect(0,0,128,128);if(junta){x.strokeStyle=junta;x.lineWidth=1.5;for(let y=0;y<=128;y+=paso){x.beginPath();x.moveTo(0,y);x.lineTo(128,y);x.stroke()}
   for(let y=0;y<128;y+=paso)for(let xx=((y/paso)%2)*paso*1.5;xx<128;xx+=paso*3){x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+paso);x.stroke()}}grano(x,2500,.06)};
 const ven=(x,X,Y,W,H,marco,cristal,pers=0,parte=true,pc='#e9e5dc')=>{x.fillStyle=marco;x.fillRect(X-3,Y-3,W+6,H+6);x.fillStyle=cristal;x.fillRect(X,Y,W,H);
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
 const MAT={},PO=f=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f});
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 for(const k in TI){MAT[k]=new THREE.MeshStandardMaterial({map:lienzo(TI[k].p),roughness:.82});MAT[k+'_c']=M(TI[k].c)}
 MAT.eci2=new THREE.MeshStandardMaterial({map:lienzo(x=>{TI.eci.p(x);x.fillStyle='#3d4650';x.fillRect(54,0,20,128);x.fillStyle='#8f949a';x.fillRect(52,0,2,128);x.fillRect(74,0,2,128)}),roughness:.8});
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
 const CARTEL=new THREE.MeshStandardMaterial({roughness:.6,map:lienzo(x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#7fb6d1');g.addColorStop(.6,'#e9d7a8');g.addColorStop(1,'#c99a63');x.fillStyle=g;x.fillRect(0,0,256,128);
   x.fillStyle='#f4efe4';x.beginPath();x.arc(190,40,18,0,7);x.fill();x.fillStyle='#2d5d73';x.beginPath();x.moveTo(0,80);for(let i=0;i<=256;i+=16)x.lineTo(i,74+Math.sin(i/20)*5);x.lineTo(256,128);x.lineTo(0,128);x.fill();
   x.fillStyle='#1d1f22';x.fillRect(0,0,256,5);x.fillRect(0,123,256,5);x.fillRect(0,0,5,128);x.fillRect(251,0,5,128);x.fillStyle='#ffffff';x.fillRect(20,18,90,10);x.fillRect(20,34,60,6)},256,128)});
 const LAMAS=new THREE.MeshStandardMaterial({roughness:.8,map:lienzo(x=>{x.fillStyle='#6e4a30';x.fillRect(0,0,128,128);for(let i=0;i<128;i+=8){x.fillStyle=`rgb(${120+r2()*25|0},${80+r2()*15|0},${50+r2()*10|0})`;x.fillRect(i,0,6,128)}grano(x,2000,.08)})});
 const GALT=new THREE.MeshStandardMaterial({roughness:.4,metalness:.1,map:lienzo(x=>{x.fillStyle='#f4f3ef';x.fillRect(0,0,128,128);x.fillStyle='#5b7183';for(let i=0;i<3;i++)x.fillRect(8+i*40,14,32,82);
   x.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<3;i++)x.fillRect(12+i*40,18,8,74);x.fillStyle='#e6e4de';x.fillRect(0,100,128,28)})});
 const barras=lienzo(x=>{x.clearRect(0,0,256,128);x.fillStyle='#1b1c1e';x.fillRect(0,0,256,10);x.fillRect(0,116,256,12);for(let i=0;i<=12;i++)x.fillRect(i*250/12,0,6,128);x.strokeStyle='#1b1c1e';x.lineWidth=4;for(let i=0;i<12;i++){const c=(i+.5)*250/12+3;x.beginPath();x.arc(c,86,8,0,7);x.stroke()}},256,128);
 const BAR=new THREE.MeshStandardMaterial({map:barras,alphaTest:.5,side:THREE.DoubleSide,metalness:.5,roughness:.5});
 const VID=M(0x7f9cad,{metalness:.4,roughness:.15,transparent:true,opacity:.5}),BLAN=M(0xf3f2ee,{roughness:.6}),GRAC=M(0xc3beb2,{roughness:.88}),GRISO=M(0x5c6064,{roughness:.7}),
  ACE=M(0x8c9196,{metalness:.5,roughness:.4});
 const LOSA={};const losa=c=>LOSA[c]||(LOSA[c]=M(c,{roughness:.8}));const TOLDO={};const toldo=c=>TOLDO[c]||(TOLDO[c]=M(c,{roughness:.7,side:THREE.DoubleSide}));
 // ---- piezas ----
 const PARTS=new Map();const prep=g=>{g=g.index?g.toNonIndexed():g.clone();if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0)=>{const g=prep(geo);if(ry)g.rotateY(ry);g.translate(x,y,z);if(!PARTS.has(mat))PARTS.set(mat,[]);PARTS.get(mat).push(g)};
 const cub=(a,b,c,rep)=>{const g=new THREE.BoxGeometry(a,b,c);if(rep){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rep[0],uv.getY(i)*rep[1])}return g};
 // w: punto de la pared y su normal hacia la calle; u a lo largo de la pared, v hacia fuera
 const pos=(w,u,v)=>[w.x+w.nz*u+w.nx*v,w.z-w.nx*u+w.nz*v];
 const caja=(w,a,b,c,mat,u,v,y,rep)=>{const[X,Z]=pos(w,u,v);add(cub(a,b,c,rep),mat,X,y,Z,Math.atan2(w.nx,w.nz))};
 // ---- paredes del catastro con rayos ----
 const ED=[];scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name)||!o.visible)return;const bb=o.userData.bbvz;if(bb&&bb.max.x>87.3&&bb.min.x<99.3&&bb.max.z>22.3&&bb.min.z<27.4)ED.push(o)});
 const rc=new THREE.Raycaster();rc.firstHitOnly=true;const nm=new THREE.Matrix3();
 const pared=(x,y,z,dx,dz,far)=>{rc.set(new V3(x,y,z),new V3(dx,0,dz));rc.far=far;const h=rc.intersectObjects(ED,false);if(!h.length||!h[0].face)return null;const q=h[0];
  nm.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nm);n.y=0;if(n.lengthSq()<1e-6)return null;n.normalize();if(n.x*dx+n.z*dz>-.3)return null;
  return{x:q.point.x,z:q.point.z,d:q.distance,nx:n.x,nz:n.z,o:q.object}};
 // altura del bloque: con las mallas del juego en ese punto (paredes y tejados), y si no, con la del propio bloque
 const techo=(o,x,z)=>{try{const ms=repMallas(x,z);if(ms&&ms.length){const v=repAltura(x,z,ms);if(v>0)return v}}catch(e){}
  rc.set(new V3(x,9,z),new V3(0,-1,0));rc.far=12;const h=rc.intersectObject(o,false);return h.length?h[0].point.y:null};
 // altura de la acera delante de la pared, con las mallas de suelo (sueloRap da aquí la de la casa)
 const SUE=GROUND.filter(o=>o.parent),dn=new V3(0,-1,0);
 const suelo=(x,z,y)=>{rc.set(new V3(x,y+.3,z),dn);rc.far=3;let b=null;for(const q of rc.intersectObjects(SUE,false))if(b==null||q.point.y>b)b=q.point.y;return b};
 const N={},alt={},fallo={},BAYS=[];let nb=0;
 for(const[FL,lado]of[[VZF_N,1],[VZF_S,-1]])for(const f of FL){const T=TI[f[2]];let col=0;
  for(let s=f[0]+BAY/2;s<f[1];s+=BAY,col++){const[x,z,tx,tz]=vblEn(VBL_L.VZ,s),nx0=tz*lado,nz0=-tx*lado,yc=sueloRap(x,z);if(yc==null)continue;
   const w=pared(x-nx0*.02,yc+.05,z-nz0*.02,nx0,nz0,.8);if(!w||Math.abs(w.nx*tx+w.nz*tz)>.5)continue;
   const top=techo(w.o,w.x-w.nx*m(1.5),w.z-w.nz*m(1.5));if(top==null){fallo.techo=(fallo.techo||0)+1;continue}
   const ya=suelo(w.x+w.nx*m(1),w.z+w.nz*m(1),top),y0=ya==null||ya>yc+.03?yc+.004:ya,H=top-y0;if(H<HB+PL*.8||H>1.4){fallo[f[2]]=(fallo[f[2]]||0)+1;continue}
   const n=Math.max(1,Math.round((H-HB)/PL)),fl=(H-HB)/n,r=k=>hs(w.x,w.z,k),ry=Math.atan2(w.nx,w.nz),A=BAY*1.04,fo=m(.3);
   // bajo
   const kind=T.b[(r(1)*T.b.length)|0],colr=T.r[(r(2)*T.r.length)|0];
   caja(w,A,HB+.01,fo,bajo(kind,colr,f[2]==='eci'?'#a9a7a1':(TI[f[2]].c)),0,fo/2,y0+HB/2-.005);
   // plantas
   caja(w,A,H-HB,fo,f[2]==='eci'&&col%4===2?MAT.eci2:MAT[f[2]],0,fo/2,y0+HB+(H-HB)/2,[1,n]);
   // cornisa
   caja(w,A+m(.1),.006,m(.55),MAT[f[2]+'_c'],0,m(.27),top+.003);
   if(T.terr){for(let k=1;k<=n;k++){const yy=y0+HB+fl*(k-1);caja(w,A,.012,m(1.35),losa(T.terr[(k-1)%T.terr.length]),0,m(.67),yy+.006);
     if(!LT||k%2){const yb=yy+.012+.012;if(T.bar==='vid')caja(w,A,.024,m(.05),VID,0,m(1.3),yb);else if(T.bar==='blanca')caja(w,A,.022,m(.08),BLAN,0,m(1.3),yb);else caja(w,A,.024,m(.04),BAR,0,m(1.3),yb)}}}
   if(T.balf){for(let k=1;k<n;k++){if(r(20+k)>T.balf)continue;const yy=y0+HB+fl*(k-1);caja(w,m(1.8),.005,m(.6),GRAC,0,m(.45),yy+.0025);if(!LT)caja(w,m(1.8),.024,m(.03),BAR,0,m(.74),yy+.017)}}
   if(T.gal&&hs(f[0]*lado,col>>1,7)<T.gal&&n>2){const hh=fl*(n-1)-.004;caja(w,m(2.4),hh,m(.85),GALT,0,m(.55),y0+HB+fl*.5+hh/2+.002,[1,n-1]);N.galerias=(N.galerias||0)+1}
   if(T.gal1&&n>1)caja(w,m(2.6),fl*.9,m(.8),GALT,0,m(.55),y0+HB+fl*.45);
   if(T.lamas&&n>2)caja(w,A,fl*2-.002,m(.15),LAMAS,0,fo+m(.07),y0+HB+fl,[1,2]);
   if(T.toldo&&kind==='tienda'&&!LT){const g=cub(A*.92,.004,m(1.3));g.rotateX(-.35);const[X,Z]=pos(w,0,fo+m(.6));add(g,toldo(T.toldo),X,y0+HB*.78,Z,ry)}
   if(T.eci){caja(w,A,.01,m(2.6),GRISO,0,m(1.3),y0+HB*.98);if(col%6===3)caja(w,BAY*.9,HB*.5,m(.12),CARTEL,0,fo+m(.06),y0+HB*.45)}
   BAYS.push({w,A,y0,top});{const kk=(lado>0?'n_':'s_')+f[2];N[kk]=(N[kk]||0)+1}alt[f[2]]=Math.max(alt[f[2]]||0,n+1);nb++}}
 // ---- juntar por material ----
 for(const[mat,gs]of PARTS){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name='vz_fachadas';mm.castShadow=!LT&&mat!==VID;mm.receiveShadow=true;G.add(mm)}
 // ---- lo que el catastro tenía pegado a estas fachadas (galerías, aletas y vuelos de piezas_N y de los bloques) se quita,
 // triángulo a triángulo, solo por encima de los bajos y solo delante de cada crujía vestida
 const CEL=new Map(),ck=(x,z)=>Math.floor(x/.05)+','+Math.floor(z/.05);
 for(const B of BAYS){const r=B.A/2+m(3);for(let x=B.w.x-r;x<=B.w.x+r+.05;x+=.05)for(let z=B.w.z-r;z<=B.w.z+r+.05;z+=.05){const k=ck(x,z);if(!CEL.has(k))CEL.set(k,new Set());CEL.get(k).add(B)}}
 const quita=()=>{let n=0;scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const pz=/^piezas_\d+$/.test(o.name);if(!pz&&!/^edificios/.test(o.name))return;
   const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   if(bb.max.x<87.3||bb.min.x>99.3||bb.max.z<22.3||bb.min.z>27.4)return;const e=o.matrixWorld.elements,cnt=I?I.count:P.count,ix=j=>I?I.getX(j):j,vmin=pz?-m(2):m(.5);let ch=false;
   const Q=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],vmax=pz?m(3.6):m(2.6);
   for(let t=0;t+2<cnt;t+=3){const c=Q[3];c[0]=c[1]=c[2]=0;for(let k=0;k<3;k++){const v=ix(t+k),x=P.getX(v),y=P.getY(v),z=P.getZ(v),q=Q[k];q[0]=e[0]*x+e[4]*y+e[8]*z+e[12];q[1]=e[1]*x+e[5]*y+e[9]*z+e[13];q[2]=e[2]*x+e[6]*y+e[10]*z+e[14];c[0]+=q[0]/3;c[1]+=q[1]/3;c[2]+=q[2]/3}
    // dentro si el centro o alguna esquina cae delante de una crujía vestida (las placas largas cruzan varias)
    let den=false;for(let j=3;j>=0&&!den;j--){const[cx,cy,cz]=Q[j];const L=CEL.get(ck(cx,cz));if(!L)continue;
     for(const B of L){const dx=cx-B.w.x,dz=cz-B.w.z,u=dx*B.w.nz-dz*B.w.nx,v=dx*B.w.nx+dz*B.w.nz;if(Math.abs(u)<B.A/2+m(.3)&&v>vmin&&v<vmax&&cy>B.y0+HB*.75&&cy<B.top+.08){den=true;break}}}
    if(!den)continue;if(I){const a=I.getX(t);if(I.getX(t+1)===a&&I.getX(t+2)===a)continue;I.setX(t+1,a);I.setX(t+2,a)}else{if(P.getX(t+1)===P.getX(t)&&P.getZ(t+1)===P.getZ(t)&&P.getX(t+2)===P.getX(t))continue;for(let k=1;k<3;k++)P.setXYZ(t+k,P.getX(t),P.getY(t),P.getZ(t))}ch=true;n++}
   if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;g.computeBoundingSphere();if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});
  // y las cajas en instancias pegadas a la fachada (galerías, aletas y balcones genéricos): a escala cero
  const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
  scene.traverse(o=>{if(!o.isInstancedMesh||o.parent===G||!o.count)return;let c=false;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);const q=W4.elements,cx=q[12],cy=q[13],cz=q[14];const L=CEL.get(ck(cx,cz));if(!L)continue;
    if(q[0]===0&&q[5]===0&&q[10]===0)continue;for(const B of L){const dx=cx-B.w.x,dz=cz-B.w.z,u=dx*B.w.nz-dz*B.w.nx,v=dx*B.w.nx+dz*B.w.nz;
     if(Math.abs(u)<B.A/2+m(.3)&&v>-m(2)&&v<m(2.6)&&cy>B.y0+HB*.75&&cy<B.top+.08){o.setMatrixAt(i,Z4);c=true;n++;break}}}
   if(c){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere&&o.computeBoundingSphere()}});
  VZF.quitados=(VZF.quitados||0)+n;return n};
 VZF.bays=BAYS;VZF.quita=quita;VZF.cel=k=>CEL.get(k);quita();setTimeout(()=>{try{quita()}catch(e){}},6000);setTimeout(()=>{try{quita()}catch(e){}},20000);
 scene.add(G);VZF.G=G;VZF.n=nb;VZF.tipos=N;VZF.plantas=alt;VZF.fallo=fallo;VZF.ms=Math.round(performance.now()-t0)}
// ---------- fin de vzfachadas.js
