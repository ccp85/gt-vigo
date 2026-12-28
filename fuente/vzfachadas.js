// ---------- Rúa de Venezuela, fachadas una a una (vzfachadas.js)
// Segunda versión (dic 2026): EDIFICIO A EDIFICIO. Con Street View (mayo 2026) de las dos aceras y lo que mide el propio juego
// (rayos contra los bloques del catastro: dónde está cada pared y qué altura tiene). Va después de bolivar.js (usa su eje VBL_L.VZ).
// La primera versión vestía crujías sueltas de 3 m, cada una con su pared, su suelo y su altura: las bandas salían en zigzag y
// las galerías caían al azar. Ahora cada ficha es un edificio entero, con UN plano de fachada recto (ajustado a todos sus rayos),
// UNA altura, las mismas plantas de lado a lado y un reparto de vanos leído de izquierda a derecha en Street View:
//   W ventana · T terraza corrida · M mirador o ventana corrida acristalada · B balcón de forja · V tira vertical de cristal
// Bajos por locales (tiendas de rótulo genérico, sin marcas; portales; garajes) que bajan hasta la acera aunque haya cuesta.
// Limpieza: las piezas genéricas del catastro (cierres de persiana, toldos negros, escaparates) que lotes_pc.js funde en 'lote'
// también se quitan delante de cada fachada; antes se escapaban y salían paneles negros flotando y zócalos con puntitos.
// Calle (vzfCalle): separadores de goma y trazos del carril bici, setos, cipreses recortados del parque, jardineras con su seto,
// contenedores, bolardos y bancos blancos. El Maristas y las Salesianas (bolivar.js) y El Corte Inglés (corteingles.js) no se tocan.
// Toda la geometría y las texturas son propias. window.__VZF_OFF=true (o ?vzfachadas=0) lo quita; estado en window.__VZF.
const VZF={hecha:0,t:0,n:null,err:null};window.__VZF=VZF;
try{if(new URLSearchParams(location.search).get('vzfachadas')==='0')window.__VZF_OFF=true}catch(e){}
// fichas: [s0, s1, tipo, vanos (de izquierda a derecha según se mira), bajos, plantas (0 = las del catastro)]
// s = distancia por el eje desde la Praza de España. Bajos: letra del local (VZF_LOC), P portal, G garaje
const VZF_N=[
 [.98,1.26,'esq','TTWWMMT','dPdc'],[1.26,1.42,'salmon','WWW','ePe'],[1.42,1.66,'ofi','RRRR','ggG'],
 [2.56,3.02,'piedragris','WWTWWWTWW','hPbGa'],[3.02,3.10,'oscuro','TT','tP'],
 [3.53,3.99,'diecisiete','WWTTTWWMM','pPpba'],[3.99,4.40,'ocre','WWWWWWWWW','ctPaf'],[4.44,4.88,'grises','WWWWWWWWW','cPnn'],
 [5.16,5.45,'torre','TTTTTT','gPa'],[5.68,6.26,'parque','WTTTTTTTTTW','bPcGa'],[6.26,6.62,'blanco','WWWWWW','aPl'],
 [7.0,7.2,'blancomir','MMWT','cPa'],[7.2,7.34,'blanco','WWW','aP'],[7.34,7.47,'hotel','WWW','bP'],[7.47,7.6,'hotel','WWW','nP'],[7.6,7.78,'modvid','VVVV','fPo'],
 [7.98,8.45,'verona','WWWWWWWWWW','iPCCa'],[8.45,8.79,'lamas','VWWMMMWW','gPb'],
 [10.94,11.07,'gris53','WWW','nn'],[11.07,11.17,'gris53','WW','P'],[11.17,11.3,'rosa','WWW','sv'],[11.3,11.385,'cristal','VV','Ga'],
 [11.385,11.54,'granito','WBBW','CP'],[11.54,11.69,'granito2','WBW','eP'],[11.69,11.77,'granito','BW','v'],[11.77,11.97,'granito2','WWBWW','aPm'],[11.97,12.1,'granito','WBW','lP']];
const VZF_S=[
 [1.0,1.49,'tostado','TTTTTTTTTT','CuPbg'],[1.49,1.84,'hormigon','TTTTTTT','aPmb'],[1.84,2.02,'hormigon','MMTT','tP'],
 [2.02,2.56,'facetado','MMWTTWMMWMM','tcPzzG'],[2.8,3.24,'ocretan','MMMMMMMMW','jCPbv'],[3.24,3.33,'blancoliso','TW','v'],[3.33,3.47,'beigefac','MWM','nP'],
 [5.1,5.29,'bronce','TTTT','lPG'],[5.29,5.4,'blancobal','TT','bP'],[5.61,5.81,'blancomir','MMMW','gPb'],[5.81,6.02,'pardobal','TTWTT','aPc'],
 [6.02,6.245,'junta','WWBW','xxP'],[6.245,6.5,'pilastras','WWWWT','rrP'],
 [6.82,6.92,'verdebal','TT','vP'],[6.92,7.16,'pilastras','TWWWT','vPa'],[7.16,7.3,'viejo','WBW','gP'],[7.3,7.55,'anchas','WWWWW','CPc'],[7.55,7.69,'carlin','WWT','kP'],[7.69,7.86,'grisven','WWWW','mPa'],
 [8.15,8.28,'verdebal','TTT','cP'],[8.28,8.57,'financ','WWWWWW','ffPg'],[8.57,8.7,'facgris','MWM','nP'],
 [9.47,9.665,'mosaico','WWWW','yyy'],[9.665,9.77,'granito','WBW','CP'],[9.77,9.905,'granito2','BWB','aP'],[9.905,9.98,'granito','BW','m'],[9.98,10.15,'granito2','WBBW','cPh'],[10.15,10.24,'granito','WB','P'],[10.24,10.38,'granito2','WWB','Pe'],
 [10.38,10.54,'tirasvid','VVV','PG'],[10.54,10.61,'viejo','WW','C'],[10.61,10.67,'blancorojo','TT','n'],
 [10.88,11.06,'estuco','WWWB','oPv'],[11.06,11.14,'granito','WB','P'],[11.14,11.26,'granito2','WBW','Cm'],[11.26,11.34,'granito','BW','a'],[11.34,11.45,'granito2','WBW','eP'],[11.45,11.64,'granito','WBBWW','bPl'],[11.64,11.69,'viejo','W','P'],[11.69,11.88,'blancobal','WTTW','cPk']];
// locales: rótulo genérico, fondo y letra, interior
const VZF_LOC={a:['ZAPATERÍA','#2f3b45','#f3efe6'],b:['BANCO','#2563a8','#ffffff'],c:['MODAS','#efece5','#2a2b2e'],d:['COLCHÓNS','#1d1e21','#f2f0ea'],e:['COSMÉTICA','#b8322b','#ffffff'],f:['SEGUROS','#2a9a9a','#ffffff'],g:['OFICINAS','#4b4a47','#e8e4da'],
 h:['CLÍNICA','#dfe9f2','#23609a'],i:['INMOBILIARIA','#3c4a52','#ffffff'],j:['ADEGA','#1f1d1b','#e5c987'],k:['PAPELERÍA','#17181a','#d8452f'],l:['FLORES','#efe9df','#7a3f5c'],m:['PELUQUERÍA','#26282b','#e9e4d8'],n:['','#8b8781','#8b8781'],o:['XOGUETES','#8f2f35','#f4ead6'],
 p:['PERRUQUERÍA','#1d1e20','#d9c38d'],r:['FARMACIA','#1c2321','#e9f3ea'],s:['PERFUMERÍA','#c8323a','#ffffff'],t:['TAPAS','#a4312a','#f7eeda'],u:['AUDÍFONOS','#1f5fae','#ffffff'],v:['FROITERÍA','#2f7d4e','#ffffff'],x:['XIMNASIO','#141517','#e3a531'],y:['VIAXES','#2c62c4','#ffffff'],z:['BAZAR','#c5362c','#ffffff'],C:['CAFETERÍA','#a02b26','#f8f1e2']};
function vzfChk(){if(window.__VZF_OFF||VZF.hecha)return;const ahora=performance.now();if(ahora-VZF.t<900)return;VZF.t=ahora;
 if(typeof MAPA==='undefined'||!MAPA||typeof VBL_L==='undefined')return;
 for(const s of[1,5,10]){const[x,z]=vblEn(VBL_L.VZ,s);if(sueloRap(x,z)==null)return}
 let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const bb=o.userData.bbvz||(o.userData.bbvz=g.boundingBox.clone().applyMatrix4(o.matrixWorld));if(bb.max.x>87.3&&bb.min.x<99.3&&bb.max.z>22.3&&bb.min.z<27.4){n++;if(g.boundsTree)nb++}});
 if(n<3)return;if(nb<n*.8&&(VZF.esp=(VZF.esp||0)+1)<40)return;if(VZF.firma!==n){VZF.firma=n;VZF.tf=ahora;return}if(ahora-VZF.tf<3000)return;
 VZF.hecha=1;setTimeout(async ()=>{try{await tzMonta(()=>vzfCrea())}catch(e){console.warn('vzfachadas',e);VZF.err=String(e)+' '+String(e.stack).slice(0,600)}},600)}
setInterval(()=>{try{vzfChk()}catch(e){}},2000);
async function vzfCrea(){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='vz_fachadas';
 const K=.0139,m=v=>v*K,PL=.075,HB=.1,V3=THREE.Vector3;
 let s2=91;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const Q=LT?.5:1,CV=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
 const TX=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const M=(c,o={})=>{const q=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));q.userData.vz=1;return q};
 const osc=(c,f)=>{const q=new THREE.Color(c);q.multiplyScalar(f);return'#'+q.getHexString()};
 // ---- textura de fachada: 3 x 3 vanos de 256 px, cada ventana con su persiana, su cortina y su luz de noche ----
 const LUZ=[];   // materiales con ventanas que se encienden
 function piel(E){const N=3,C=256*Q,[a,x]=CV(N*C,N*C),[b,y]=CV(N*64,N*64),[d,z]=CV(N*64,N*64);x.scale(Q,Q);y.scale(.25,.25);z.scale(.25,.25);const T=N*256;
  x.fillStyle=E.m;x.fillRect(0,0,T,T);y.fillStyle='rgb(0,225,0)';y.fillRect(0,0,T,T);z.fillStyle='#000';z.fillRect(0,0,T,T);
  for(let i=0;i<9000*Q;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${.02+.05*r2()})`;x.fillRect(r2()*T,r2()*T,1+r2()*3,1+r2()*3)}
  if(E.j){const p=E.jp||32,w=E.jw||96;for(let k=0,Y=0;Y<T;Y+=p,k++){for(let X=(k%2)*w/2-w;X<T;X+=w){x.fillStyle=`rgba(${r2()<.5?'0,0,0':'255,255,255'},${.05*r2()})`;x.fillRect(X,Y,w,p)}x.fillStyle=E.j;x.fillRect(0,Y,T,1.6);if(!E.jh)for(let X=(k%2)*w/2;X<T;X+=w)x.fillRect(X,Y,1.6,p)}}
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const X0=c*256,Y0=r*256;
   for(const[yy,h,col,xx=0,w=256]of E.ban||[]){x.fillStyle=col;x.fillRect(X0+xx,Y0+yy,w,h);x.fillStyle='rgba(0,0,0,.18)';if(h<60)x.fillRect(X0+xx,Y0+yy+h,w,3)}
   for(const v of E.v){const[X1,Y1,W,H,o={}]=v,X=X0+X1,Y=Y0+Y1,mk=o.k||E.k||'#eceae4';
    if(E.rec){x.fillStyle=E.rec;x.fillRect(X-13,Y-13,W+26,H+22);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(X-13,Y+H+9,W+26,4)}
    x.fillStyle='rgba(0,0,0,.42)';x.fillRect(X-4,Y-5,W+8,H+6);x.fillStyle=mk;x.fillRect(X,Y,W,H);
    const g=x.createLinearGradient(0,Y,0,Y+H),t=r2();g.addColorStop(0,t<.5?'#93a9b8':'#6f8796');g.addColorStop(.5,'#4a5c68');g.addColorStop(1,'#2b363e');
    const np=o.n||Math.max(1,Math.round(W/55)),pw=(W-6)/np;x.fillStyle=g;for(let k=0;k<np;k++)x.fillRect(X+6+k*pw,Y+6,pw-6,H-12);
    y.fillStyle='rgb(0,38,0)';y.fillRect(X+4,Y+4,W-8,H-8);
    const q=r2(),bl=E.sp?0:q<.3?0:q<.55?.22:q<.8?.45:q<.92?.7:1;
    if(r2()<.55&&!E.sp){x.fillStyle='rgba(240,236,226,.55)';x.fillRect(X+6,Y+6,W*.2,H-12);x.fillRect(X+W-6-W*.2,Y+6,W*.2,H-12)}
    x.fillStyle='rgba(255,255,255,.13)';x.beginPath();x.moveTo(X+W*.55,Y+6);x.lineTo(X+W*.8,Y+6);x.lineTo(X+W*.4,Y+H-6);x.lineTo(X+W*.15,Y+H-6);x.fill();
    if(r2()<.34){z.fillStyle=['#ffcf8a','#ffdca8','#e8e4d2'][r2()*3|0];z.fillRect(X+6,Y+6+H*bl,W-12,Math.max(0,H*(1-bl)-12))}
    if(bl){const h=(H-6)*bl;x.fillStyle=E.per||'#e9e6de';x.fillRect(X+5,Y+4,W-10,h);x.fillStyle='rgba(0,0,0,.1)';for(let k=6;k<h;k+=7)x.fillRect(X+5,Y+4+k,W-10,1.6);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(X+5,Y+4+h,W-10,3);y.fillStyle='rgb(0,190,0)';y.fillRect(X+4,Y+4,W-8,h)}
    x.fillStyle='rgba(0,0,0,.3)';x.fillRect(X,Y,W,6);x.fillRect(X,Y,4,H);
    if(!E.sa){x.fillStyle=E.al||osc(E.m,1.12);x.fillRect(X-8,Y+H,W+16,7);const s=x.createLinearGradient(0,Y+H+7,0,Y+H+40);s.addColorStop(0,'rgba(0,0,0,.26)');s.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=s;x.fillRect(X-8,Y+H+7,W+16,33)}}}
  if(E.x)E.x(x,T);
  for(let i=0;i<26;i++){const X=r2()*T,Y=r2()*T,h=40+r2()*150,s=x.createLinearGradient(0,Y,0,Y+h);s.addColorStop(0,'rgba(40,34,28,'+(E.su||.09)+')');s.addColorStop(1,'rgba(40,34,28,0)');x.fillStyle=s;x.fillRect(X,Y,3+r2()*12,h)}
  const q=M(0xffffff,{map:TX(a),roughness:1,roughnessMap:TX(b,false),emissive:0xffffff,emissiveMap:TX(d),emissiveIntensity:0});LUZ.push(q);return q}
 // mirador / ventana corrida: antepecho del color de la casa y encima carpintería con cristal
 const GAL={},gal=(par,mar,alto=.62)=>GAL[par+mar+alto]||(GAL[par+mar+alto]=(()=>{const[a,x]=CV(512*Q,512*Q),[b,y]=CV(128,128),[d,z]=CV(128,128);x.scale(Q,Q);y.scale(.25,.25);z.scale(.25,.25);x.fillStyle=par;x.fillRect(0,0,512,512);y.fillStyle='rgb(0,220,0)';y.fillRect(0,0,512,512);z.fillRect(0,0,512,512);
  for(let i=0;i<3000;i++){x.fillStyle=`rgba(${r2()<.5?'0,0,0':'255,255,255'},${.05*r2()})`;x.fillRect(r2()*512,r2()*512,2,2)}
  for(let r=0;r<2;r++){const Y=r*256+14,H=256*alto;x.fillStyle=mar;x.fillRect(0,Y,512,H);y.fillStyle='rgb(0,35,0)';y.fillRect(0,Y,512,H);
   for(let k=0;k<6;k++){const X=k*512/6+5,W=512/6-10,g=x.createLinearGradient(0,Y,0,Y+H),t=r2();g.addColorStop(0,t<.4?'#a9bfcd':t<.75?'#7f99aa':'#5f7787');g.addColorStop(1,'#33414b');x.fillStyle=g;x.fillRect(X,Y+7,W,H-14);
    const q=r2();if(q<.3){const h=(H-14)*(.25+.5*r2());x.fillStyle='#e6e2d8';x.fillRect(X,Y+7,W,h);x.fillStyle='rgba(0,0,0,.1)';for(let j=5;j<h;j+=7)x.fillRect(X,Y+7+j,W,1.5)}else if(q<.6){x.fillStyle='rgba(243,239,229,.5)';x.fillRect(X,Y+7,W,H-14)}else if(q<.8){z.fillStyle='#ffd394';z.fillRect(X,Y+7,W,H-14)}
    x.fillStyle=mar;x.fillRect(X,Y+H*.3,W,4);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(X+W*.6,Y+7,W*.2,H-14)}
   x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,Y+H,512,4);x.fillRect(0,Y-5,512,5)}
  const q=M(0xffffff,{map:TX(a),roughness:1,roughnessMap:TX(b,false),emissive:0xffffff,emissiveMap:TX(d),emissiveIntensity:0});LUZ.push(q);return q})());
 // fondo de terraza: puertas correderas entre paños; se tiñe con el color de cada casa
 await tzCede();const FT=(()=>{const[a,x]=CV(512*Q,512*Q),[d,z]=CV(128,128);x.scale(Q,Q);z.scale(.25,.25);x.fillStyle='#e9e7e2';x.fillRect(0,0,512,512);z.fillRect(0,0,512,512);
  for(let r=0;r<2;r++)for(let c=0;c<2;c++){const X=c*256+30,Y=r*256+30;x.fillStyle='#f6f5f1';x.fillRect(X,Y,196,226);for(let k=0;k<3;k++){const g=x.createLinearGradient(0,Y,0,Y+226);g.addColorStop(0,'#39454d');g.addColorStop(1,'#5f7481');x.fillStyle=g;x.fillRect(X+7+k*63,Y+7,56,219);if(r2()<.4){x.fillStyle='rgba(240,235,224,.6)';x.fillRect(X+7+k*63,Y+7,56,219)}else if(r2()<.35){z.fillStyle='#ffcf8a';z.fillRect(X+7+k*63,Y+7,56,219)}}}
  for(let r=0;r<2;r++){const g=x.createLinearGradient(0,r*256,0,r*256+120);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,.12)');x.fillStyle=g;x.fillRect(0,r*256,512,120);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,r*256+120,512,136)}return[TX(a),TX(d)]})();
 await tzCede();const FON={},fondo=c=>FON[c]||(FON[c]=(()=>{const q=M(c,{map:FT[0],emissive:0xffffff,emissiveMap:FT[1],emissiveIntensity:0});LUZ.push(q);return q})());
 const LIS={},liso=(c,o)=>LIS[c]||(LIS[c]=M(c,o));
 const barr=c=>{const[a,x]=CV(256,64);x.fillStyle=c;x.fillRect(0,0,256,6);x.fillRect(0,56,256,6);for(let i=0;i<16;i++)x.fillRect(i*16+5,0,4,64);return new THREE.MeshStandardMaterial({map:TX(a),alphaTest:.5,side:THREE.DoubleSide,metalness:.3,roughness:.55})};
 const BARN=barr('#1c1d1f'),BARB=barr('#e9e8e3'),VID=M(0x9fb7c2,{metalness:.2,roughness:.12,transparent:true,opacity:.42,depthWrite:false}),ACE=M(0x9aa0a4,{metalness:.55,roughness:.4}),ZOC=M(0x77726a,{roughness:.8});
 // ---- tipos de edificio. m muro · j juntas · v ventanas [x,y,ancho,alto] en 256 · k marco · ban bandas · ter antepecho de terraza
 // [color, remate] · sof techo de terraza · fon fondo · mir [antepecho, marco, alto de cristal] · cor cornisa · at ático · ent entresuelo corrido
 const gr=(c,o)=>Object.assign({m:c,j:'rgba(50,40,28,.3)',v:[[80,52,96,140]],rec:osc(c,1.13),k:'#efece4',cor:osc(c,.88),su:.17},o);
 await tzCede();const TI={
  esq:{m:'#dcd7cb',v:[[40,62,176,104]],k:'#5b5d5e',ter:['#e6e2d7','r'],fon:'#8d857b',mir:['#cdb9a8','#4d4a47',.52],cor:'#d2ccbf',at:1},
  salmon:{m:'#e5e1d7',ban:[[196,60,'#c8694f']],v:[[34,62,188,112]],k:'#d5d3cc',sa:1,cor:'#c8694f'},
  ofi:{m:'#eceeee',j:'rgba(90,96,100,.3)',jp:43,jh:1,v:[[0,84,256,112,{n:4}]],k:'#ccd0d2',sp:1,sa:1,cor:'#d9dcdc',mir:['#eceeee','#cfd3d5',.5]},
  piedragris:{m:'#a8a49a',ban:[[214,42,'#dedad0']],v:[[42,48,172,140]],k:'#f4f3ef',ter:['','b','#dedad0'],fon:'#a8a49a',cor:'#d6d2c8',at:1},
  oscuro:{m:'#7d7a74',v:[[40,60,176,120]],ter:['#c9c4b9','r'],sof:'#5b5148',fon:'#6a6560',cor:'#8a867f'},
  diecisiete:{m:'#d5cfc4',j:'rgba(90,80,70,.16)',jp:64,jw:128,v:[[38,66,180,96]],k:'#6a5646',ter:['#cdbcab','r'],sof:'#6d4a36',fon:'#8b6f5c',mir:['#cdbcab','#3b322c',.6],cor:'#c4b5a5',ent:['#cdbcab','#7d5f45',.6]},
  ocre:{m:'#e2ddd2',ban:[[232,14,'#b78a5c']],v:[[26,70,92,92],[150,70,70,92]],k:'#d9d8d3',cor:'#a9663f'},
  grises:{m:'#c6c8c8',ban:[[52,120,'#8c9093',0,34],[52,120,'#8c9093',222,34]],v:[[40,56,176,112]],k:'#f0f0ee',cor:'#3c3f42'},
  torre:{m:'#b9aa99',v:[[30,50,196,140]],ter:['#cbbdac','r'],sof:'#5a4336',fon:'#8a7667',cor:'#c3b5a4',at:1,vu:1.7},
  parque:{m:'#c6c2b8',j:'rgba(70,66,60,.16)',jp:64,v:[[52,64,152,96]],k:'#e9e8e4',ter:['#dcd8ce','r'],sof:'#8f8a81',fon:'#a39d92',cor:'#d3cfc5',at:1},
  blanco:{m:'#e6e4de',v:[[54,60,148,104]],k:'#c9c9c6',cor:'#d6d4cd'},
  blancomir:{m:'#e4e2dc',v:[[54,60,148,110]],k:'#f6f5f2',ter:['#eae8e2','r'],fon:'#cfccc5',mir:['#e4e2dc','#f7f6f3',.6],cor:'#d6d4cd',at:1},
  blancoliso:{m:'#cfcfcd',v:[[54,60,148,110]],k:'#f2f2ef',ter:['','b','#cfcfcd'],fon:'#b9b9b7',cor:'#b9b9b7'},
  hotel:gr('#c8b48d',{rec:null,v:[[70,70,116,104]],k:'#3f4346',ban:[[238,12,'#d6c5a1']],cor:'#d3c19c'}),
  modvid:{m:'#d3ccbc',j:'rgba(80,72,58,.2)',v:[[30,0,196,256,{n:3}]],k:'#6f777c',sp:1,sa:1,cor:'#ddd7c8'},
  verona:gr('#bfa983',{v:[[72,64,112,108]],rec:'#b09a75',k:'#f1efe9',per:'#efede6',ban:[[240,8,'#cdb994']]}),
  lamas:{m:'#e7e4dc',v:[[14,84,228,86]],k:'#5c4a3d',ter:['#ece9e2',''],mir:['#e7e4dc','#54453a',.42],cor:'#d9d6cd',ent:['#7a5338','#6b472f',.55],tir:['#5d3a2a','#3f4c55']},
  gris53:{m:'#b6b5ba',j:'rgba(60,60,70,.22)',jp:64,jw:128,v:[[40,20,72,186],[152,20,72,186]],k:'#2c3034',sp:1,sa:1,cor:'#a4a3a8'},
  rosa:{m:'#c77f79',v:[[70,58,110,122]],k:'#efe9e0',al:'#8b5a50',cor:'#8b5a50',ban:[[246,8,'#a9655e']]},
  cristal:{m:'#e9eaea',v:[[0,20,256,200,{n:3}]],k:'#e9eaea',sp:1,sa:1,cor:'#dcdddd'},
  granito:gr('#b09f83',{}),granito2:gr('#a3937a',{ban:[[232,16,'#b8a88d']],v:[[74,50,108,138]]}),viejo:gr('#8f8573',{su:.26,v:[[64,56,128,124]]}),
  estuco:gr('#e3dfd4',{j:null,rec:'#b3a283',k:'#4a4d50',cor:'#a8987c',ban:[[238,18,'#b3a283']]}),
  tostado:{m:'#c0a898',v:[[30,60,196,120]],ter:['#c4ad9d','r'],sof:'#6b3c2a',fon:'#7d4f3c',cor:'#b39a8a',ent:['#c4ad9d','#5d4a3f',.62],at:1},
  hormigon:{m:'#c9c4b8',v:[[30,60,196,120]],ter:['#d3cec2','r'],sof:'#54433a',fon:'#8d8273',mir:['#d3cec2','#4d6f92',.6],cor:'#bdb8ac',cada:3},
  facetado:{m:'#aea699',v:[[64,58,128,128]],k:'#f1f0ec',ter:['#b5ada0','r'],sof:'#7c4536',fon:'#94503f',mir:['#b5ada0','#f4f3ef',.6],cor:'#a49c8f',su:.2,vu:1.15},
  ocretan:{m:'#c8a77e',v:[[56,60,144,110]],k:'#f2f0ea',mir:['#c8a77e','#efeee9',.62],cor:'#b8976f',plano:1},
  beigefac:{m:'#b5aa98',v:[[64,60,128,116]],k:'#f1efe9',mir:['#b5aa98','#f1f0ec',.6],cor:'#a59a88',at:1,su:.18},
  bronce:{m:'#a08470',v:[[56,60,144,110]],mir:['#d6d1c5','#4a3a30',.6],ter:['#d6d1c5',''],fon:'#4a3a30',cor:'#c9c4b8',todo:1},
  blancobal:{m:'#ded9cc',v:[[56,60,144,110]],ter:['#e4e0d5','r'],fon:'#d8d0be',cor:'#d0cbbe'},
  pardobal:{m:'#8f8474',v:[[56,60,144,120]],ter:['','n','#7f7566'],fon:'#a5998a',cor:'#7f7566'},
  junta:gr('#a99a80',{rec:null,jh:1,jp:26,v:[[34,60,188,116]]}),
  pilastras:{m:'#a99e8b',ban:[[0,256,'#b9b7b1',44,168],[176,80,'#a5a39e',44,168]],v:[[52,56,152,112]],k:'#f0eee8',ter:['','w','#a99e8b'],fon:'#4f9488',cor:'#978c7a',su:.16},
  verdebal:{m:'#a9ada4',v:[[56,60,144,120]],ter:['','w','#b3b2a8'],fon:'#7aa597',cor:'#96998f',at:1},
  anchas:{m:'#b3aca8',v:[[18,62,220,116]],k:'#f0eeea',cor:'#8f8883'},
  carlin:{m:'#b5afa6',v:[[30,66,196,104]],k:'#ecebe7',ter:['#bdb7ae','w'],fon:'#a3564c',cor:'#a19b92'},
  grisven:{m:'#afadb0',v:[[22,62,94,112],[140,62,94,112]],k:'#f2f1ee',cor:'#9b999c'},
  financ:gr('#b7ad9b',{rec:null,v:[[22,52,212,132]],ent:['#6d675e','#e7e6e2',.7]}),
  facgris:{m:'#8d8b86',v:[[60,56,136,120]],k:'#efeeea',mir:['#8d8b86','#eceae6',.6],cor:'#7b7974',su:.2},
  mosaico:{m:'#8d95ab',j:'rgba(230,232,240,.16)',jp:10,jw:10,v:[[66,58,124,126]],k:'#f4f3ef',per:'#efede7',cor:'#a89f8e'},
  tirasvid:gr('#bfae8d',{rec:null,v:[[34,0,188,256,{n:3}]],k:'#3d5877',sp:1,sa:1}),
  blancorojo:{m:'#e8e5de',v:[[70,50,116,150]],k:'#f2f1ed',ter:['#eeebe4','w'],fon:'#cf7d6b',cor:'#dcd9d1'}};
 await tzCede();const MAT={},mat=k=>MAT[k]||(MAT[k]=piel(TI[k]));
 // ---- locales: 2 vanos de ancho por la altura del bajo ----
 const LOCM={};const local=k=>LOCM[k]||(LOCM[k]=(()=>{const W=k==='P'?192:384,[a,x]=CV(W*Q,256*Q),[d,z]=CV(W/2,128);x.scale(Q,Q);z.scale(.5,.5);z.fillRect(0,0,W,256);x.fillStyle='#8f887c';x.fillRect(0,0,W,256);
  if(k==='P'){x.fillStyle='#a79f91';x.fillRect(0,0,W,256);x.fillStyle='#5b4632';x.fillRect(34,34,124,222);const g=x.createLinearGradient(0,40,0,256);g.addColorStop(0,'#5d6f79');g.addColorStop(1,'#272f34');x.fillStyle=g;for(const X of[42,100])x.fillRect(X,74,50,176);x.fillRect(42,42,108,24);x.fillStyle='#c9b27a';x.fillRect(94,150,4,34);x.fillStyle='#d7d3c9';x.fillRect(12,120,14,22);z.fillStyle='#c99a5c';z.fillRect(42,42,108,205)}
  else if(k==='G'){x.fillStyle='#96918a';x.fillRect(0,0,W,256);x.fillStyle='#6f6f6d';x.fillRect(24,44,336,212);for(let Y=44;Y<256;Y+=13){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(24,Y,336,2);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(24,Y+2,336,2)}x.fillStyle='#c33a2e';x.beginPath();x.arc(192,24,13,0,7);x.fill();x.fillStyle='#fff';x.fillRect(182,21,20,6)}
  else{const[n,f,l]=VZF_LOC[k];
   if(!n){x.fillStyle='#96918a';x.fillRect(0,0,W,256);x.fillStyle='#8b8b89';x.fillRect(16,40,352,216);for(let Y=40;Y<256;Y+=10){x.fillStyle='rgba(0,0,0,.2)';x.fillRect(16,Y,352,2)}}
   else{x.fillStyle='#24272a';x.fillRect(6,58,W-12,198);z.fillStyle='#7d6a4c';z.fillRect(14,66,W-28,150);
    const g=x.createLinearGradient(0,60,0,250);g.addColorStop(0,'#6b6250');g.addColorStop(.5,'#4d5358');g.addColorStop(1,'#2a3034');x.fillStyle=g;x.fillRect(14,66,W-28,178);
    const mo=(k.charCodeAt(0)*7)%3,ton=()=>`hsl(${20+r2()*30|0},${8+r2()*22|0}%,${48+r2()*34|0}%)`;
    if(mo===0)for(let i=0;i<5;i++){const X=40+i*68+r2()*14,c=ton();x.fillStyle=c;x.beginPath();x.arc(X,120,7,0,7);x.fill();x.fillRect(X-12,130,24,46);x.fillStyle=ton();x.fillRect(X-10,176,8,52);x.fillRect(X+2,176,8,52);z.fillStyle='#a5814f';z.fillRect(X-12,113,24,115)}
    else if(mo===1){for(let i=0;i<3;i++){const X=26+i*122,c=ton();x.fillStyle='#f1ede3';x.fillRect(X,96,74,104);x.fillStyle=c;x.fillRect(X+5,101,64,56);x.fillStyle='#55565a';for(let j=0;j<4;j++)x.fillRect(X+8,166+j*8,58-j*9,3);z.fillStyle='#b99b6b';z.fillRect(X,96,74,104)}}
    else{x.fillStyle='#8a7256';x.fillRect(18,196,W-36,7);x.fillRect(18,150,W-36,4);for(let i=0;i<13;i++){const X=26+i*26,h=10+r2()*16;x.fillStyle=ton();if(r2()<.8)x.fillRect(X,196-h,14+r2()*8,h);if(r2()<.55)x.fillRect(X+3,150-h*.7,12,h*.7)}for(let i=0;i<3;i++){x.fillStyle='rgba(255,236,196,.55)';x.beginPath();x.arc(80+i*110,96,9,0,7);x.fill()}}
    for(let i=0;i<4;i++){x.fillStyle='#fff3d6';x.fillRect(50+i*88,70,26,4);z.fillStyle='#ffe9c0';z.fillRect(44+i*88,68,38,10)}
    const sk=x.createLinearGradient(0,66,0,244);sk.addColorStop(0,'rgba(176,200,216,.42)');sk.addColorStop(.45,'rgba(120,140,152,.16)');sk.addColorStop(1,'rgba(30,34,38,.35)');x.fillStyle=sk;x.fillRect(14,66,W-28,178);
    x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.moveTo(70,66);x.lineTo(130,66);x.lineTo(60,244);x.lineTo(14,244);x.lineTo(14,206);x.fill();
    x.fillStyle='#2b2e31';for(const X of[126,200,270])x.fillRect(X,58,6,190);x.fillStyle='#cfd2d2';x.fillRect(262,150,4,40);x.fillStyle='#5f5a53';x.fillRect(0,244,W,12);
    x.fillStyle=f;x.fillRect(0,6,W,50);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,6,W,3);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,56,W,5);
    x.fillStyle=l;x.textAlign='center';x.textBaseline='middle';x.font='600 34px "Helvetica Neue",Arial,sans-serif';x.fillText(n,W/2,33,W-40);z.globalAlpha=.8;z.fillStyle=l;z.textAlign='center';z.textBaseline='middle';z.font='600 34px "Helvetica Neue",Arial,sans-serif';z.fillText(n,W/2,33,W-40)}}
  const q=M(0xffffff,{map:TX(a),roughness:.55,emissive:0xffffff,emissiveMap:TX(d),emissiveIntensity:0});LUZ.push(q);return q})());
 // ---- piezas: cajas y paños sueltos en el marco de cada fachada (u a la derecha según se mira, v hacia la calle) ----
 await tzCede();const PARTS=new Map(),mete=(q,g)=>{if(!PARTS.has(q))PARTS.set(q,[]);PARTS.get(q).push(g)};
 const pos=(w,u,v)=>[w.x+w.nz*u+w.nx*v,w.z-w.nx*u+w.nz*v];
 const caja=(w,u0,u1,v0,v1,y0,y1,q,rep)=>{if(u1-u0<1e-5||y1-y0<1e-5)return;let g=new THREE.BoxGeometry(u1-u0,y1-y0,v1-v0).toNonIndexed();if(rep){const t=g.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*rep,t.getY(i))}
  g.rotateY(Math.atan2(w.nx,w.nz));const[X,Z]=pos(w,(u0+u1)/2,(v0+v1)/2);g.translate(X,(y0+y1)/2,Z);mete(q,g)};
 // paño vertical entre dos puntos (u,v) del marco, con sus coordenadas de textura
 const pano=(w,ua,va,ub,vb,y0,y1,q,s0,s1,t0,t1)=>{const A=pos(w,ua,va),B=pos(w,ub,vb),g=new THREE.BufferGeometry(),L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/L,nz=(B[0]-A[0])/L;
  g.setAttribute('position',new THREE.Float32BufferAttribute([A[0],y0,A[1],B[0],y0,B[1],B[0],y1,B[1],A[0],y0,A[1],B[0],y1,B[1],A[0],y1,A[1]],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([nx,0,nz,nx,0,nz,nx,0,nz,nx,0,nz,nx,0,nz,nx,0,nz],3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([s0,t0,s1,t0,s1,t1,s0,t0,s1,t1,s0,t1],2));mete(q,g)};
 // ---- paredes del catastro con rayos ----
 await tzCede();const ED=[];await tzCede();await tzPara(scene,o=>{if(!o.isMesh||!/^edificios/.test(o.name)||!o.visible)return;const bb=o.userData.bbvz;if(bb&&bb.max.x>87.3&&bb.min.x<99.3&&bb.max.z>22.3&&bb.min.z<27.4)ED.push(o)});
 const rc=new THREE.Raycaster();await tzCede();rc.firstHitOnly=true;const nm=new THREE.Matrix3();
 const pared=(x,y,z,dx,dz,far)=>{rc.set(new V3(x,y,z),new V3(dx,0,dz));rc.far=far;const h=rc.intersectObjects(ED,false);if(!h.length||!h[0].face)return null;const q=h[0];
  nm.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nm);n.y=0;if(n.lengthSq()<1e-6)return null;n.normalize();if(n.x*dx+n.z*dz>-.3)return null;return{x:q.point.x,z:q.point.z,d:q.distance,nx:n.x,nz:n.z,o:q.object}};
 const techo=(o,x,z)=>{try{const ms=repMallas(x,z);if(ms&&ms.length){const v=repAltura(x,z,ms);if(v>0)return v}}catch(e){}
  rc.set(new V3(x,9,z),new V3(0,-1,0));rc.far=12;const h=rc.intersectObject(o,false);return h.length?h[0].point.y:null};
 await tzCede();const SUE=GROUND.filter(o=>o.parent),dn=new V3(0,-1,0);
 const suelo=(x,z,y)=>{rc.set(new V3(x,y+.3,z),dn);rc.far=3;let b=null;for(const q of rc.intersectObjects(SUE,false))if(b==null||q.point.y>b)b=q.point.y;return b};
 const med=a=>{a=a.slice().sort((p,q)=>p-q);return a[a.length>>1]};
 const FAC=[],fallo=[];let nt=0;
 await tzCede();for(const[FL,lado]of[[VZF_N,1],[VZF_S,-1]]){await tzCede();for(const f of FL){await tzCede();const T=TI[f[2]],H=[];
  await tzCede();for(let s=f[0]+.012;s<f[1]-.005;s+=.02){const[x,z,tx,tz]=vblEn(VBL_L.VZ,s),nx=tz*lado,nz=-tx*lado,yc=sueloRap(x,z);if(yc==null)continue;
   const w=pared(x-nx*.02,yc+.05,z-nz*.02,nx,nz,.8);if(!w||Math.abs(w.nx*tx+w.nz*tz)>.55)continue;const top=techo(w.o,w.x+nx*m(1.8),w.z+nz*m(1.8));if(top==null||top-yc<HB*1.4||top-yc>1.5)continue;H.push({s,x:w.x,z:w.z,top,yc})}
  await tzCede();if(H.length<2){fallo.push(f[2]+'@'+f[0]);continue}
  // plano recto: mínimos cuadrados sobre los puntos cercanos a la mediana; entra o sale con la pared, nunca a trozos
  const smid=(H[0].s+H[H.length-1].s)/2,[ax,az,tx,tz]=vblEn(VBL_L.VZ,smid),nx=tz*lado,nz=-tx*lado;
  await tzCede();for(const h of H){h.a=(h.x-ax)*tx+(h.z-az)*tz;h.d=(h.x-ax)*nx+(h.z-az)*nz}
  await tzCede();let U=H;await tzCede();for(let k=0;k<2;k++){const n=U.length,ma=U.reduce((q,h)=>q+h.a,0)/n,md=U.reduce((q,h)=>q+h.d,0)/n;let sab=0,saa=0;for(const h of U){sab+=(h.a-ma)*(h.d-md);saa+=(h.a-ma)**2}const b=saa>1e-6?sab/saa:0;U.b=Math.max(-.6,Math.min(.6,b));U.c=md-U.b*ma;
   if(k)break;const c0=U.c,b0=U.b,R=U.map(h=>Math.abs(h.d-c0-b0*h.a)),lim=Math.max(m(1),med(R)*2.5),q=U.filter((h,i)=>R[i]<=lim);if(q.length<2)break;U=q}
  await tzCede();const b=U.b,c=Math.min(U.c,...U.map(h=>h.d-U.b*h.a+m(.5)))-m(.35);
  // extremos: los de la ficha, sin pasar de donde hay pared
  const a0=Math.max(H[0].a-.035,f[0]-smid)-m(.25),a1=Math.min(H[H.length-1].a+.035,f[1]-smid)+m(.25),P=a=>[ax+tx*a+nx*(c+b*a),az+tz*a+nz*(c+b*a)],A=P(a0),B=P(a1),L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<m(2.5)){fallo.push(f[2]+'@'+f[0]);continue}
  let fx=(B[1]-A[1])/L,fz=-(B[0]-A[0])/L;if(fx*nx+fz*nz>0){fx=-fx;fz=-fz}   // normal hacia la calle
  const w={x:(A[0]+B[0])/2,z:(A[1]+B[1])/2,nx:fx,nz:fz},top=med(U.map(h=>h.top));
  const ys=[-.5,-.25,0,.25,.5].map(k=>{const[X,Z]=pos(w,k*L*.96,m(1.2)),y=suelo(X,Z,top),yc=med(H.map(h=>h.yc));return y==null||y>yc+.06?yc+.004:y}),yg=u=>{const t=(u/L+.5)*4,i=Math.max(0,Math.min(3,Math.floor(t)));return ys[i]+(ys[i+1]-ys[i])*(t-i)};
  await tzCede();const y1=Math.max(...ys)+HB,yb=Math.min(...ys)-.02,n=Math.max(1,Math.round((top-y1)/PL)),fl=(top-y1)/n,nb=Math.max(1,Math.round(L/m(3.1))),bw=L/nb,pat=f[3],let_=i=>pat[Math.min(pat.length-1,Math.floor((i+.5)*pat.length/nb))];
  const EPS=m(.08),cu=(T.vu||1.35)*K,mu=liso(T.m);
  caja(w,-L/2,L/2,-m(4),0,yb,top,mu);
  // costados con ventanas, para las esquinas de las bocacalles
  if(!T.sa){pano(w,-L/2-EPS,-m(3.95),-L/2-EPS,-m(.05),y1,top,mat(f[2]),0,1/3,0,n/3);pano(w,L/2+EPS,-m(.05),L/2+EPS,-m(3.95),y1,top,mat(f[2]),0,1/3,0,n/3)}
  // ---- plantas: tramos seguidos del mismo vano
  const ph=(r2()*3|0)/3,pv=(r2()*3|0)/3;let i=0;const k0=T.ent&&n>2?1:0;
  await tzCede();while(i<nb){let j=i;const q=let_(i);while(j<nb&&let_(j)===q&&!(T.cada&&j-i>=T.cada))j++;const u0=-L/2+i*bw,u1=-L/2+j*bw,ya=y1+fl*k0,nn=n-k0;
   if(q==='T'){pano(w,u0,EPS,u1,EPS,ya,top,fondo(T.fon||T.m),0,(j-i)/2,0,nn/2);const[pc,rm,lc]=T.ter,cl=liso(pc||lc),so=liso(T.sof||osc(pc||lc,.82)),g=T.cada?m(.12):0;
    for(let k=k0;k<n;k++){const y=y1+fl*k;caja(w,u0+g,u1-g,0,cu,y-.004,y+.004,so);
     if(pc){caja(w,u0+g,u1-g,cu-m(.14),cu,y-.006,y+.022,cl);caja(w,u0+g,u0+g+m(.12),0,cu-m(.14),y,y+.022,cl);caja(w,u1-g-m(.12),u1-g,0,cu-m(.14),y,y+.022,cl);if(rm&&!LT)caja(w,u0+g,u1-g,cu-m(.1),cu-m(.04),y+.0265,y+.028,rm==='w'?liso('#eceae5'):ACE)}
     else{caja(w,u0+g,u1-g,cu-m(.03),cu,y-.006,y+.005,cl);const br=rm==='n'?BARN:BARB,rp=(j-i)*1.5;pano(w,u0+g,cu-m(.02),u1-g,cu-m(.02),y+.004,y+.028,br,0,rp,0,1);pano(w,u0+g,0,u0+g,cu-m(.02),y+.004,y+.028,br,0,.7,0,1);pano(w,u1-g,cu-m(.02),u1-g,0,y+.004,y+.028,br,0,.7,0,1)}}
    caja(w,u0+g,u1-g,0,cu,top-.006,top,cl);if(!T.todo)for(const uu of[u0,u1])if(uu>-L/2+1e-4&&uu<L/2-1e-4)caja(w,uu-m(.12),uu+m(.12),0,m(.5),ya,top,mu)}
   else if(q==='M'&&T.mir){const G0=gal(...T.mir),v=m(T.plano?.45:.95),ch=T.plano?0:Math.min(m(.7),(u1-u0)*.2),r=(j-i)/2,cp=liso(T.mir[0]);
    pano(w,u0,0,u0+ch,v,ya,top,G0,0,.17,0,nn/2);pano(w,u0+ch,v,u1-ch,v,ya,top,G0,0,r,0,nn/2);pano(w,u1-ch,v,u1,0,ya,top,G0,0,.17,0,nn/2);caja(w,u0+ch*.6,u1-ch*.6,0,v,ya-.006,ya,cp);caja(w,u0+ch*.6,u1-ch*.6,0,v,top-.004,top+.002,cp)}
   else if(q==='V'&&T.tir){const tv=liso(T.tir[0]);caja(w,u0,u1,0,m(.25),y1,top,tv);pano(w,u0+bw*.15,m(.27),u1-bw*.15,m(.27),y1,top,gal(T.tir[0],T.tir[0],.7),0,.5,0,n/2)}
   else{pano(w,u0,EPS,u1,EPS,ya,top,mat(f[2]),ph+i/3,ph+j/3,pv,pv+nn/3);
    if(q==='B')for(let e=i;e<j;e++)for(let k=k0;k<n;k++){const uc=-L/2+(e+.5)*bw,y=y1+fl*k,a=Math.min(bw*.46,m(1.05)),v=m(.75);caja(w,uc-a,uc+a,0,v,y+.001,y+.0065,liso(osc(T.m,.92)));for(const z of[-1,1])caja(w,uc+z*a*.7-m(.1),uc+z*a*.7+m(.1),0,v*.6,y-.007,y+.001,liso(osc(T.m,.92)));
      pano(w,uc-a,v,uc+a,v,y+.0065,y+.031,BARN,0,1.1,0,1);if(!LT){pano(w,uc-a,0,uc-a,v,y+.0065,y+.031,BARN,0,.4,0,1);pano(w,uc+a,v,uc+a,0,y+.0065,y+.031,BARN,0,.4,0,1)}}}
   i=j}
  await tzCede();if(k0){const v=m(.55);caja(w,-L/2,L/2,0,v,y1-.006,y1+.004,liso(T.ent[0]));pano(w,-L/2,v,L/2,v,y1,y1+fl,gal(...T.ent),0,nb/2,0,.5);caja(w,-L/2,-L/2+.0006,0,v,y1,y1+fl,liso(T.ent[0]));caja(w,L/2-.0006,L/2,0,v,y1,y1+fl,liso(T.ent[0]));caja(w,-L/2,L/2,0,v,y1+fl-.002,y1+fl+.003,liso(T.ent[0]))}
  // imposta sobre los bajos, cornisa con peto y ático retranqueado
  caja(w,-L/2,L/2,0,m(.3),y1-.007,y1,liso(T.cor));caja(w,-L/2-m(.05),L/2+m(.05),-m(.3),m(T.ter||T.mir?.5:.4),top,top+.009,liso(T.cor));
  if(T.at&&L>m(9)){const h=fl*.95;caja(w,-L/2+m(1),L/2-m(1),-m(9),-m(2.6),top,top+h,liso(T.m));pano(w,-L/2+m(1),-m(2.55),L/2-m(1),-m(2.55),top,top+h,fondo(T.m),0,nb/2,0,.5);caja(w,-L/2+m(.7),L/2-m(.7),-m(9.2),-m(2),top+h,top+h+.006,liso(T.cor));pano(w,-L/2,-m(.1),L/2,-m(.1),top+.009,top+.03,BARN,0,nb*1.5,0,1)}
  await tzCede();if(!LT&&L>m(6)){const u=(r2()-.5)*L*.5;caja(w,u-m(1.6),u+m(1.6),-m(7.5),-m(4.6),top,top+(T.at?fl*.95:0)+.045,liso(osc(T.m,.86)))}
  // ---- bajos: cada letra es un local; los portales ocupan la mitad
  const bj=f[4],pes=[...bj].map(q=>q==='P'?.5:1),tot=pes.reduce((p,q)=>p+q,0);let u=-L/2;
  [...bj].forEach((q,e)=>{const a=L*pes[e]/tot,ua=u+m(.22),ub=u+a-m(.22);u+=a;const yy=Math.min(yg(ua),yg(ub)),yt=y1-.009,W=ub-ua,no=q==='P'?1:Math.max(1,Math.round(W/m(7)));
   for(let c=0;c<no;c++)pano(w,ua+W*c/no,EPS*1.6,ua+W*(c+1)/no,EPS*1.6,yy+.002,yt,local(q),0,1,0,1);
   caja(w,ua-m(.44),ua,0,m(.2),yy-.02,y1,liso(osc(T.m,.9)));
   // rótulo con cuerpo y toldo en los bares
   if(q!=='P'&&q!=='G'&&q!=='n'&&!LT){const hh=yt-yy;if(q==='C'||q==='t'||q==='j'||q==='v'){const g=new THREE.BoxGeometry(W*.96,.0025,m(1.5)).toNonIndexed();g.rotateX(.42);g.rotateY(Math.atan2(w.nx,w.nz));const[X,Z]=pos(w,(ua+ub)/2,m(.75));g.translate(X,yy+hh*.7,Z);mete(liso(q==='C'?'#ded9cd':q==='v'?'#2f7d4e':'#26282a'),g)}else caja(w,ua,ub,0,m(.32),yy+hh*.975,yt+.002,liso(VZF_LOC[q][1]))}
   nt++});
  await tzCede();caja(w,L/2-m(.22),L/2,0,m(.2),yb,y1,liso(osc(T.m,.9)));
  await tzCede();for(let e=0;e<4;e++){const p0=-L/2+L*e/4,p1=p0+L/4;caja(w,p0,p1,0,m(.13),Math.min(yg(p0),yg(p1))-.02,Math.min(yg(p0),yg(p1))+.006,ZOC)}
  await tzCede();FAC.push({w,A:L,y0:Math.min(...ys),top,f,n,nb})}}
 // los colores lisos y los fondos de terraza van cada uno en UNA sola malla con el color en los vértices (menos dibujos por imagen)
 await tzCede();{const une=(L,o)=>{const D=M(0xffffff,Object.assign({vertexColors:true},o)),T=[];for(const q of Object.values(L)){const gs=PARTS.get(q);if(!gs)continue;for(const g of gs){const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){c[i*3]=q.color.r;c[i*3+1]=q.color.g;c[i*3+2]=q.color.b}g.setAttribute('color',new THREE.BufferAttribute(c,3));T.push(g)}PARTS.delete(q)}if(T.length)PARTS.set(D,T);return D};
  await tzCede();une(LIS,{});await tzCede();LUZ.push(une(FON,{map:FT[0],emissive:0xffffff,emissiveMap:FT[1],emissiveIntensity:0}))}
 await tzCede();for(const[q,gs]of PARTS){await tzCede();const mm=new THREE.Mesh(mergeGeometries(gs),q);mm.name='vz_fachadas';mm.userData.noLote=1;mm.castShadow=!LT&&q!==VID;mm.receiveShadow=true;G.add(mm)}
 // ---- limpieza: lo que hay delante de cada fachada (vuelos de los bloques, piezas_N, y las piezas genéricas sueltas o ya fundidas
 // en 'lote') se quita triángulo a triángulo; en las genéricas, también a la altura de los bajos pero sin llegar al bordillo
 await tzCede();const CEL=new Map(),ck=(x,z)=>Math.floor(x/.05)+','+Math.floor(z/.05);
 await tzCede();for(const B of FAC){await tzCede();const r=m(4.2);await tzCede();for(let u=-B.A/2-r;u<=B.A/2+r;u+=.02){await tzCede();for(let v=-r;v<=r;v+=.02){const[x,z]=pos(B.w,u,v),k=ck(x,z);let S=CEL.get(k);if(!S)CEL.set(k,S=new Set());S.add(B)}}}
 await tzCede();const HID=1<<30,HE=new WeakMap(),propias=new Set();
 const tocable=o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return 0;if(/^edificios/.test(o.name))return 1;if(/^piezas_\d+$/.test(o.name))return 2;if(GROUND.includes(o)||o.userData.edf)return 0;if(o.name==='lote'||o.layers.mask===HID)return 3;return 0};
 const quita=async()=>{let n=0;scene.updateMatrixWorld();const PR=new Set([G,...scene.children.filter(o=>/^(vz_|bolivar|gv_|corteingles)/.test(o.name||''))]);
  const rec=async o=>{if(PR.has(o)||o.userData&&o.userData.edf)return;const c=tocable(o);if(c)una(o,c);if(o.isInstancedMesh)inst(o);const w=tzCede();if(w)await w;for(const h of o.children.slice())await rec(h)};
  const una=(o,c)=>{const g=o.geometry,P=g.attributes.position,I=g.index;if(!P||(P.isInterleavedBufferAttribute&&!I))return;const fir=()=>P.count+'.'+(P.data?P.data.version:P.version)+'.'+(I?I.count+'.'+I.version:'');if(HE.get(g)===fir())return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   if(bb.max.x<87.3||bb.min.x>99.3||bb.max.z<22.3||bb.min.z>27.4)return;const e=o.matrixWorld.elements,cnt=I?I.count:P.count,ix=j=>I?I.getX(j):j,vmin=c===1?m(.02):-m(4),vmax=c===3?m(2):m(3.6);let ch=false;
   const R=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
   for(let t=0;t+2<cnt;t+=3){const s=R[3];s[0]=s[1]=s[2]=0;for(let k=0;k<3;k++){const v=ix(t+k),x=P.getX(v),y=P.getY(v),z=P.getZ(v),q=R[k];q[0]=e[0]*x+e[4]*y+e[8]*z+e[12];q[1]=e[1]*x+e[5]*y+e[9]*z+e[13];q[2]=e[2]*x+e[6]*y+e[10]*z+e[14];s[0]+=q[0]/3;s[1]+=q[1]/3;s[2]+=q[2]/3}
    let den=false;for(let j=3;j>=0&&!den;j--){const[cx,cy,cz]=R[j],S=CEL.get(ck(cx,cz));if(!S)continue;for(const B of S){const dx=cx-B.w.x,dz=cz-B.w.z,u=dx*B.w.nz-dz*B.w.nx,v=dx*B.w.nx+dz*B.w.nz;if(Math.abs(u)<B.A/2+m(c>1&&v<m(.9)?1.7:c===3?.05:.3)&&v>vmin&&v<vmax&&cy>B.y0+(c>1&&v<m(2)?.012:HB*.6)&&cy<B.top+.08){den=true;break}}}
    if(!den)continue;if(I){const a=I.getX(t);if(I.getX(t+1)===a&&I.getX(t+2)===a)continue;I.setX(t+1,a);I.setX(t+2,a)}else for(let k=1;k<3;k++)P.setXYZ(t+k,P.getX(t),P.getY(t),P.getZ(t));ch=true;n++}
   if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}HE.set(g,fir())};
  const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
  const inst=o=>{if(o.userData.arrB||!o.count)return;let c=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);const q=W4.elements,cx=q[12],cy=q[13],cz=q[14],S=CEL.get(ck(cx,cz));if(!S||(q[0]===0&&q[5]===0&&q[10]===0))continue;
    for(const B of S){const dx=cx-B.w.x,dz=cz-B.w.z,u=dx*B.w.nz-dz*B.w.nx,v=dx*B.w.nx+dz*B.w.nz;if(Math.abs(u)<B.A/2+m(.3)&&v>-m(2)&&v<m(2.4)&&cy>B.y0+HB*.6&&cy<B.top+.08){o.setMatrixAt(i,Z4);c=true;n++;break}}}
   if(c)o.instanceMatrix.needsUpdate=true};
  await rec(scene);VZF.quitados=(VZF.quitados||0)+n;return n};
 await tzCede();VZF.bays=FAC;await tzCede();VZF.quita=quita;await await tzCede();quita();
 // los lotes se rehacen al moverse: se repasa a menudo al principio y luego de vez en cuando (las mallas ya limpias se saltan)
 let vez=0;const rep=async()=>{try{await tzMonta(()=>quita())}catch(e){VZF.err=String(e)}setTimeout(rep,++vez<10?4000:15000)};await tzCede();setTimeout(rep,3000);
 const noche=()=>{let k=0;try{k=THREE.MathUtils.smoothstep(CIELO.nf||0,.25,.7)}catch(e){}for(const q of LUZ)q.emissiveIntensity=.85*k};await tzCede();noche();await tzCede();setInterval(noche,2000);
 await tzCede();scene.add(G);await tzCede();VZF.G=G;await tzCede();VZF.n=FAC.length;await tzCede();VZF.dibujos=G.children.length;await tzCede();VZF.locales=nt;await tzCede();VZF.fallo=fallo;await tzCede();VZF.ms=Math.round(performance.now()-t0);
 await tzCede();setTimeout(async ()=>{try{await tzMonta(()=>vzfCalle())}catch(e){console.warn('vzfCalle',e);VZF.errC=String(e.stack||e).slice(0,500)}},300)}
// ---------- la calle: carril bici, setos, jardineras, contenedores, bolardos y bancos
async function vzfCalle(){const LT=!!window.LITE,K=.0139,m=v=>v*K,G=new THREE.Group();await tzCede();G.name='vz_calle';let s2=37;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const hoja=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,128,128);for(let i=0;i<1500;i++){x.fillStyle=r2()<.5?b:r2()<.5?'rgba(10,20,8,.5)':'rgba(190,205,110,.35)';x.beginPath();x.ellipse(r2()*128,r2()*128,2+r2()*3,1.2+r2()*1.6,r2()*6,0,7);x.fill()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return M(0xffffff,{map:t,roughness:.95})};
 const SET=hoja('#3f5a2c','#58773a'),CIP=hoja('#2c4425','#41602f'),ROJ=hoja('#5d3a30','#7c5236'),NEG=M(0x1b1c1e,{roughness:.7}),BLA=M(0xefeeea,{roughness:.6}),JAR=M(0x5e6468,{roughness:.6,metalness:.2}),GRA=M(0xa9a499),CON=M(0x4a4e51,{roughness:.55}),AMA=M(0xc9a02c,{roughness:.55}),ROJO=M(0xd8563c,{roughness:.5}),PIN=M(0xeeede8,{roughness:.8,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
 await tzCede();const PA=new Map(),mete=(q,g)=>{g=g.index?g.toNonIndexed():g;if(!PA.has(q))PA.set(q,[]);PA.get(q).push(g)};
 // B: punto de la acera a la distancia d del bordillo (hacia la fachada) en s; largo por la calle, ancho hacia la fachada
 const en=(s,lado,d)=>{const A=vblAcera(VBL_L.VZ,s,lado);if(!A)return null;const[a0,a1,x,z,nx,nz]=A;if(d>0&&a0+d>a1-m(1.6))return null;const X=x+nx*(a0+d),Z=z+nz*(a0+d),y=sueloRap(x+nx*(a0+d),z+nz*(a0+d));return y==null?null:{X,Z,y,ry:Math.atan2(nx,nz),nx,nz,ok:d<0||pgbEdif(X,Z)<=y+.012}};
 const caja=(q,p,l,h,a,y0,dl=0,da=0)=>{const g=new THREE.BoxGeometry(l,h,a);const t=g.attributes.uv;if(q===SET||q===CIP||q===ROJ)for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*Math.max(1,l/m(1.2)),t.getY(i));g.translate(dl,y0+h/2,da);g.rotateY(p.ry);g.translate(p.X,p.y,p.Z);mete(q,g)};
 let n=0;
 // carril bici: separadores de goma negros con bandas blancas en el borde y trazo central
 await tzCede();for(let s=1.25;s<12.2;s+=m(5)){await tzCede();if(s>8.75&&s<9.45)continue;const p=en(s,1,-.0425);if(p){caja(NEG,p,m(1.2),.0021,m(.2),.0015);await tzCede();for(const k of[-.33,.33]){await tzCede();caja(BLA,p,m(.13),.0023,m(.205),.0015,m(k));}await tzCede();n++}const c=en(s,1,-.0205);if(c){c.y+=.0029;caja(PIN,c,m(1.5),.0002,m(.1),0)}}
 // setos bajos corridos y cipreses recortados delante del parque
 await tzCede();const seto=(a,b,lado,q,alto=.02)=>{for(let s=a;s<b;s+=m(2.02)){const p=en(s,lado,m(1.0));if(p&&p.ok){caja(GRA,p,m(2.04),.004,m(1.25),0);caja(q,p,m(2.03),alto*(.92+r2()*.16),m(1),.004);n++}}};
 await tzCede();seto(2.62,3.02,1,SET,.021);await tzCede();seto(1.5,1.62,1,ROJ,.016);await tzCede();seto(6.0,6.95,1,SET,.012);
 await tzCede();for(let s=6.02;s<6.95;s+=.083){await tzCede();const p=en(s,1,m(1.0));if(!p||!p.ok)continue;const g=new THREE.IcosahedronGeometry(1,LT?1:2);g.scale(m(.72),.034,m(.72));g.translate(p.X,p.y+.038,p.Z);mete(CIP,g);n++}
 // jardineras metálicas con seto alto a los dos lados de un contenedor
 await tzCede();for(const[s,l]of[[3.6,1],[3.92,1],[1.4,-1],[1.95,-1],[2.5,-1],[2.98,-1],[3.3,-1],[5.36,-1],[5.75,-1],[6.95,-1],[7.62,-1],[8.42,-1],[10.0,-1],[11.02,-1]]){await tzCede();const v=[];await tzCede();for(const k of[-m(2),0,m(2)]){await tzCede();v.push(en(s+k,l,m(1.0)));}await tzCede();if(v.some(p=>!p||!p.ok))continue;
  await tzCede();for(const p of[v[0],v[2]]){await tzCede();caja(JAR,p,m(1.1),.016,m(1.1),0);caja(r2()<.4?ROJ:SET,p,m(1),.034,m(1),.016)}
  await tzCede();caja(s===3.92?AMA:CON,v[1],m(1.9),.026,m(1.15),.003);caja(s===3.92?AMA:CON,v[1],m(1.7),.007,m(.8),.029);n++}
 // bolardos junto al cruce y bancos blancos
 await tzCede();for(let s=7.05;s<7.78;s+=.11){await tzCede();for(const l of[1,-1]){await tzCede();const p=en(s,l,m(.5));if(!p||!p.ok)continue;const g=new THREE.CylinderGeometry(m(.11),m(.12),.021,10);g.translate(p.X,p.y+.0105,p.Z);mete(CON,g);const t=new THREE.CylinderGeometry(m(.112),m(.112),.003,10);t.translate(p.X,p.y+.0225,p.Z);mete(ROJO,t);n++}}
 await tzCede();for(const[s,l]of[[1.75,1],[3.2,1],[6.4,-1],[7.52,-1],[8.05,1],[10.3,-1],[11.6,1],[11.9,1]]){await tzCede();const p=en(s,l,m(1.3));if(!p||!p.ok)continue;caja(BLA,p,m(1.8),.0018,m(.5),.0105);await tzCede();for(let k=0;k<3;k++){await tzCede();caja(BLA,p,m(1.8),.0022,m(.05),.0135+k*.0035,0,m(.24));}await tzCede();for(const e of[-.8,.8]){await tzCede();caja(BLA,p,m(.08),.0225,m(.45),0,m(e));}await tzCede();n++}
 await tzCede();for(const[q,gs]of PA){await tzCede();const o=new THREE.Mesh(mergeGeometries(gs),q);o.name='vz_calle';o.castShadow=!LT&&q!==PIN;o.receiveShadow=true;G.add(o)}await tzCede();scene.add(G);await tzCede();VZF.calle=n;await tzCede();VZF.C=G}
// ---------- fin de vzfachadas.js
