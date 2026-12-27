// ---------- Gran Vía enfrente de El Corte Inglés (gvenfrente.js)
// Los edificios de la acera de enfrente (Gran Vía 24 a 32) y las dos esquinas de Ecuador, uno a uno, con Street View (mayo de 2026), la
// ortofoto del IGN y OpenStreetMap de referencia (geometría, texturas y rótulos propios). Van donde los tiene el juego (parcelas del
// catastro, algo más estrechas que las reales) y sustituyen a los bloques genéricos y a sus pieles de granviafach.js:
// · A  nº 32: hormigón estriado de los setenta, con la esquina de Venezuela achaflanada y sus balcones redondos de peto macizo.
// · B  nº 30: balcones corridos a los dos lados, franja central de paneles blancos y azules y remate azul marino.
// · C  nº 28: casa de granito de 1930, baja, con mirador, ventanas en arco, cornisa y frontón con volutas.
// · D  nº 24-26: torre de granito claro con la esquina de Ecuador redonda, balcones curvos de forja y ático retranqueado.
// · F  esquina noroeste de Ecuador: bloque claro con el chaflán de balcones en pico y el ático acristalado.
// · E1 nº 23: casa de piedra ochavada con el bajo negro, alero de teja y terraza con pérgola. E2: la de al lado en Ecuador.
// Cada uno se describe con un camino (gveCamino: rectas y arcos, el exterior a la derecha) y piezas sueltas: muro, hueco, balcón, banda.
// ?gvenfrente=0 (o window.__GVE_OFF=true) deja lo de antes; estado en window.__GVE.
const GVEN={hecha:0,t:0,err:null,oc:0};window.__GVEN=GVEN;
try{if(new URLSearchParams(location.search).get('gvenfrente')==='0')window.__GVEN_OFF=true}catch(e){}
// frente del oeste: desde la esquina de Ecuador hacia Venezuela (s) y hacia dentro de la manzana (d)
const GVEN_W=(s,d)=>[95.619-.391*s-.9603*d,24.839+.9204*s-.2785*d],GVEN_E=(s,d)=>[96.415+.9603*s+.391*d,24.809+.2785*s-.9204*d];
const GVEN_P=[[GVEN_W(-.012,0),GVEN_W(.822,0),GVEN_W(.822,.158),GVEN_W(.6,.158),GVEN_W(.6,.12),GVEN_W(-.012,.125)],[[95.861,24.305],[95.685,24.255],[95.505,24.55],[95.72,24.615],[95.75,24.56]],[GVEN_E(-.008,-.008),GVEN_E(.152,-.008),GVEN_E(.152,.125),GVEN_E(-.008,.125)]];
const gvenZona=(P,F,est)=>({P,F,est,B:P.map(P=>[Math.min(...P.map(p=>p[0]))-.05,Math.min(...P.map(p=>p[1]))-.05,Math.max(...P.map(p=>p[0]))+.05,Math.max(...P.map(p=>p[1]))+.05])});
const GVEN_Z=gvenZona(GVEN_P,[[0,1,2],[0,1,2,3,4],[0,1]],GVEN);
function gvenDentro(Z,x,z,m){for(let k=0;k<Z.P.length;k++){const b=Z.B[k],P=Z.P[k];if(x<b[0]||x>b[2]||z<b[1]||z>b[3])continue;if(pgbDentro(x,z,P))return true;if(m)for(const i of Z.F[k]){const a=P[(i+P.length-1)%P.length],c=P[i],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<m)return true}}return false}
function gvenChk(){if(window.__GVEN_OFF||GVEN.hecha)return;const ahora=performance.now();if(ahora-GVEN.t<900)return;GVEN.t=ahora;if(!CIN.hecha&&!window.__CIN_OFF)return;const S=GVF_S[0];if(!window.__GVF_OFF&&!S.hecha&&(GVEN.esp=(GVEN.esp||0)+1)<30)return;
 for(const[s,d]of[[0,-.05],[.8,-.05]]){const p=GVEN_W(s,d);if(sueloRap(p[0],p[1])==null)return}GVEN.hecha=1;setTimeout(()=>{try{gvenCrea()}catch(e){console.warn('gvenfrente',e);GVEN.err=String(e)+' '+String(e.stack).slice(0,600)}},900)}
setInterval(()=>{try{gvenChk()}catch(e){}},2000);
// esconde lo que había en las parcelas: catastro, pieles, tejados, bajos y balcones (repetible: cada malla una vez por tamaño)
function gvenOculta(Z){const E=Z.est,X0=Math.min(...Z.B.map(b=>b[0])),Z0=Math.min(...Z.B.map(b=>b[1])),X1=Math.max(...Z.B.map(b=>b[2])),Z1=Math.max(...Z.B.map(b=>b[3])),mar=E.k||(E.k='gven'+Object.keys(Z.P).length+'_'+Math.round(X0*100));let n=0;const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
 scene.traverse(o=>{if(!o.isMesh||o.name==='gv_enfrente')return;const pn=o.parent&&o.parent.name||'';if(/^(rampasGranVia|corte_|gv_enfrente|nicaragua_fachadas_N)/.test(pn))return;
  if(o.isInstancedMesh){if(!o.count||o.count>20000||/^(gv_|copas|arboles|gente|coche|semaforos|farolas|campa|villancico|uzc_farolas)/.test(o.name)||/^arboles/.test(pn)||o.userData[mar]===o.count)return;o.userData[mar]=o.count;let c=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);const q=W4.elements;if(q[0]===0&&q[5]===0&&q[10]===0)continue;if(gvenDentro(Z,q[12],q[14],.02)){const g=sueloRap(q[12],q[14]);if(g!=null&&q[13]<g+.02)continue;o.setMatrixAt(i,Z4);c=true;n++}}if(c)o.instanceMatrix.needsUpdate=true;return}
  if(!/^(edificios|piezas|tejados|cubiertas|fachada|lote)/.test(o.name)&&!/^(gv_fachadas|vz_fachadas|tejados|nicaragua|edificios)/.test(pn))return;const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;
  const k='h'+o.uuid+(I?I.count:P.count);if(E[k])return;E[k]=1;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<X0||bb.min.x>X1||bb.max.z<Z0||bb.min.z>Z1)return;
  const e=o.matrixWorld.elements,cnt=I?I.count:P.count,ix=j=>I?I.getX(j):j,m=/^(edificios|tejados|cubiertas)/.test(o.name)?.012:.03;let ch=false;
  for(let t=0;t+2<cnt;t+=3){let cx=0,cz=0,cy=-9;for(let j=0;j<3;j++){const v=ix(t+j),x=P.getX(v),y=P.getY(v),z=P.getZ(v);cx+=e[0]*x+e[4]*y+e[8]*z+e[12];cz+=e[2]*x+e[6]*y+e[10]*z+e[14];cy=Math.max(cy,e[1]*x+e[5]*y+e[9]*z+e[13])}cx/=3;cz/=3;if(!gvenDentro(Z,cx,cz,m))continue;if(/^(piezas|lote)/.test(o.name)){const s=sueloRap(cx,cz);if(s!=null&&cy<s+.01)continue}
   if(I){const a=I.getX(t);I.setX(t+1,a);I.setX(t+2,a)}else for(let j=1;j<3;j++)P.setXYZ(t+j,P.getX(t),P.getY(t),P.getZ(t));ch=true;n++}
  if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;g.computeBoundingSphere();if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});E.oc=(E.oc||0)+n;return n}
// camino de la fachada: lista de puntos [x,z] y, entre medias, {c,r,a0,a1} para un arco. X(s,o,y) = punto a s del principio y o hacia fuera
function gvenCamino(L){const T=[];let S=0;for(let i=0;i<L.length;i++){const q=L[i];if(q.c){const l=Math.abs(q.a1-q.a0)*q.r;T.push({s:S,l,q});S+=l}else if(i+1<L.length&&!L[i+1].c){const b=L[i+1],l=Math.hypot(b[0]-q[0],b[1]-q[1]);T.push({s:S,l,a:q,d:[(b[0]-q[0])/l,(b[1]-q[1])/l]});S+=l}}
 const en=s=>{let t=T[0];for(const k of T)if(s>=k.s-1e-7)t=k;const u=s-t.s;if(t.q){const q=t.q,a=q.a0+(q.a1-q.a0)*u/t.l;return[q.c[0]+Math.cos(a)*q.r,q.c[1]+Math.sin(a)*q.r,Math.cos(a),Math.sin(a)]}return[t.a[0]+t.d[0]*u,t.a[1]+t.d[1]*u,-t.d[1],t.d[0]]};
 return{L:S,T,X:(s,o,y)=>{const e=en(s);return[e[0]+e[2]*o,y,e[1]+e[3]*o]},n:s=>{const e=en(s);return[e[2],0,e[3]]},
  // corta [s0,s1] donde cambia de tramo y, en los arcos, cada 1,2 cm
  cortes:(s0,s1)=>{const R=[s0];for(const t of T){for(const v of[t.s,t.s+t.l])if(v>s0+1e-5&&v<s1-1e-5)R.push(v);if(t.q)for(let v=t.s+.012;v<t.s+t.l;v+=.012)if(v>s0+.002&&v<s1-.002)R.push(v)}R.push(s1);return[...new Set(R.map(v=>+v.toFixed(5)))].sort((a,b)=>a-b)}}}
let GVEN_M=null;
function gvenMats(){if(GVEN_M)return GVEN_M;let sd=61;const rn=()=>(sd=sd*16807%2147483647)/2147483647,LT=!!window.LITE,li=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const gr=(x,W,H,n,a)=>{for(let i=0;i<n;i++){const g=rn()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${a*(.4+rn())})`;x.fillRect(rn()*W,rn()*H,1+rn()*2,1+rn()*2)}},ch=(x,W,H,n,a)=>{for(let i=0;i<n;i++){const X=rn()*W,l=H*(.15+rn()*.6),y=rn()*H,g=x.createLinearGradient(0,y,0,y+l);g.addColorStop(0,`rgba(50,46,40,${a*(.4+rn())})`);g.addColorStop(1,'rgba(50,46,40,0)');x.fillStyle=g;x.fillRect(X,y,2+rn()*8,l)}};
 // sillería: 6 x 10 hiladas a matajunta
 const tG=li(512,512,(x,W,H)=>{x.fillStyle='#a9a69f';x.fillRect(0,0,W,H);const b=H/10;for(let j=0;j<10;j++)for(let i=-1;i<6;i++){const a=W/6,c=226+(rn()-.5)*30|0;x.fillStyle=`rgb(${c},${c-1},${c-4})`;x.fillRect(i*a+(j&1)*a/2+1.2,j*b+1.2,a-2,b-2);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(i*a+(j&1)*a/2+1.2,j*b+1.2,a-2,1.4)}gr(x,W,H,16000,.1);ch(x,W,H,26,.12)});
 // hormigón estriado con manchas de lluvia; enlucido; ladrillo de medianera; teja
 const tH=li(256,512,(x,W,H)=>{x.fillStyle='#d6d4ce';x.fillRect(0,0,W,H);for(let i=0;i<W;i+=8){x.fillStyle='rgba(0,0,0,.13)';x.fillRect(i,0,2.5,H);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(i+3,0,1.5,H)}gr(x,W,H,9000,.09);ch(x,W,H,46,.2)});
 const tE=li(256,256,(x,W,H)=>{x.fillStyle='#e6e4df';x.fillRect(0,0,W,H);gr(x,W,H,5000,.05);ch(x,W,H,14,.1)});
 const tM=li(256,256,(x,W,H)=>{x.fillStyle='#9c8f80';x.fillRect(0,0,W,H);for(let j=0;j<20;j++)for(let i=-1;i<9;i++){const c=178+(rn()-.5)*50|0;x.fillStyle=`rgb(${c},${c*.92|0},${c*.8|0})`;x.fillRect(i*30+(j&1)*15+1,j*12.8+1,28,10.8)}gr(x,W,H,5000,.12);ch(x,W,H,18,.2)});
 const tT=li(128,128,(x,W,H)=>{x.fillStyle='#8f3a2b';x.fillRect(0,0,W,H);for(let i=0;i<8;i++){const g=x.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'#6d261b');g.addColorStop(.5,'#c4624a');g.addColorStop(1,'#74291d');x.fillStyle=g;x.fillRect(i*16,0,15,H)}x.fillStyle='rgba(40,12,8,.35)';for(let j=0;j<8;j++)x.fillRect(0,j*16,W,2.5)});
 // ventanas: 8 tipos x 4 filas (persiana subida, media, bajada y con luz); el mapa de luz solo lleva la última
 const C=128,vent=(x,luz)=>{for(let k=0;k<8;k++)for(let f=0;f<4;f++){x.save();x.beginPath();x.rect(k*C,f*C,C,C);x.clip();x.translate(k*C,f*C);const on=luz&&f===3;if(luz&&!on){x.fillStyle='#000';x.fillRect(0,0,C,C);x.restore();continue}
   const osc=k===1||k===2||k===7,ma=luz?'#1a130a':osc?(k===7?'#5d4432':'#34383c'):'#f1efe9',gl=x.createLinearGradient(0,0,C*.4,C);if(on){gl.addColorStop(0,'#ffe2a6');gl.addColorStop(1,'#d89a4e')}else{gl.addColorStop(0,'#8fa9bb');gl.addColorStop(.45,'#4a5c69');gl.addColorStop(1,'#2c3740')}x.fillStyle=ma;x.fillRect(0,0,C,C);x.fillStyle=gl;
   const n=[2,2,4,2,2,3,2,3][k],m=osc?3:6,al=k===3||k===7?0:0;for(let i=0;i<n;i++){const w=(C-m*(n+1))/n;x.fillRect(m+i*(w+m),m+al,w,C-2*m)}
   if(!on){x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(C*.1,C);x.lineTo(C*.42,0);x.lineTo(C*.58,0);x.lineTo(C*.26,C);x.fill()}
   if(!luz||on){const p=k===6?.92:k===2?0:[.12,.46,.86,.2][f];if(p&&k!==4){x.fillStyle=luz?'#2a1d0c':osc?'#8b877e':'#e9e6de';x.fillRect(m,m,C-2*m,(C-2*m)*p);x.fillStyle=luz?'rgba(0,0,0,.4)':'rgba(90,84,74,.28)';for(let y=m;y<m+(C-2*m)*p;y+=6)x.fillRect(m,y,C-2*m,1.5)}if(!osc&&f===0){x.fillStyle='rgba(245,242,232,.5)';x.fillRect(m,m,14,C-2*m);x.fillRect(C-m-14,m,14,C-2*m)}}
   if(k===3||k===7){x.fillStyle=ma;x.fillRect(0,C*.8,C,5)}
   if(k===4){x.fillStyle=luz?'#000':'#a39c8e';x.beginPath();x.rect(0,0,C,C*.5);x.moveTo(C*.94,C*.5);x.arc(C/2,C*.5,C*.44,0,Math.PI,true);x.fill('evenodd');x.strokeStyle=ma;x.lineWidth=5;x.beginPath();x.arc(C/2,C*.5,C*.42,Math.PI,0);x.stroke()}
   x.restore()}};const tV=li(1024,512,x=>vent(x,0)),tL=li(1024,512,x=>vent(x,1));
 // bajos: banco, moda, portal, cafetería, óptica e inmobiliaria (rótulos genéricos)
 const tB=li(LT?768:1536,LT?128:256,(x,W,H)=>{x.scale(W/1536,H/256);const B=[['#c32026','BANCO','#fff','#5b1518'],['#16171a','MODA','#fff','#2a2b2f'],['#6c5a47','','#fff','#3a2c20'],['#3f5a3c','CAFETERÍA','#f3ead2','#4a3423'],['#eceae4','ÓPTICA','#1f4f7a','#28475f'],['#24262a','VIVENDAS','#e9d7a4','#33363a']];
   B.forEach(([c,t,ct,f],k)=>{x.save();x.beginPath();x.rect(k*256,0,256,256);x.clip();x.translate(k*256,0);x.fillStyle=f;x.fillRect(0,0,256,256);const g=x.createLinearGradient(0,60,0,256);g.addColorStop(0,'#e8cf9e');g.addColorStop(.5,k===2?'#8a6a45':'#a08a68');g.addColorStop(1,k===2?'#6d5236':'#5a5248');
    if(k===2){x.fillStyle='#8d887e';x.fillRect(0,0,256,256);x.fillStyle='#4a3322';x.fillRect(62,36,132,220);x.fillStyle=g;for(const X of[74,134])x.fillRect(X,52,48,150);x.strokeStyle='#22170f';x.lineWidth=3;for(const X of[74,134])for(let i=0;i<5;i++){x.beginPath();x.moveTo(X+i*12,52);x.lineTo(X+i*12,202);x.stroke()}x.fillStyle='#d8b15a';x.fillRect(126,130,5,20)}
    else{x.fillStyle=g;x.fillRect(12,66,232,190);const R=(q,...v)=>{x.fillStyle=q;x.fillRect(...v)},mani=(X,y,e,q,f)=>{x.fillStyle='#efe6d8';x.beginPath();x.arc(X,y-96*e,7*e,0,7);x.fill();x.fillStyle=q;x.beginPath();x.moveTo(X-13*e,y-84*e);x.lineTo(X+13*e,y-84*e);x.lineTo(X+9*e,y-52*e);x.lineTo(X+(f?19:11)*e,y-(f?12:0)*e);x.lineTo(X-(f?19:11)*e,y-(f?12:0)*e);x.lineTo(X-9*e,y-52*e);x.fill()};
     if(k===0){for(const X of[24,106,182])R('#f4f1ea',X,86,50,72),R('#c32026',X,140,50,18),R('#6b7680',X+6,94,38,40);R('#3c4147',26,178,44,60);R('#9fc4d8',32,184,32,20);R('#6e5b48',104,212,120,10)}
     else if(k===1){mani(52,240,1.25,'#8e2f3a',1);mani(128,240,1.35,'#27323f',0);mani(204,240,1.2,'#d9c49a',1);R('#3a2f28',14,240,228,16)}
     else if(k===3){for(const X of[48,128,208]){R('#2c2018',X-1,66,2,34);x.fillStyle='#ffe9b0';x.beginPath();x.arc(X,108,11,0,7);x.fill();R('#5b3d28',X-24,200,48,6);R('#3a2718',X-3,206,6,46);R('#7a5234',X-34,214,7,40);R('#7a5234',X+27,214,7,40)}for(const X of[70,150]){x.fillStyle='#4c4038';x.beginPath();x.arc(X,170,9,0,7);x.fill();R('#394a5a',X-13,180,26,34)}}
     else if(k===4){for(let j=0;j<3;j++)for(let i=0;i<4;i++){const X=26+i*56,y=92+j*36;R('#f7f6f2',X,y,42,24);x.strokeStyle='#23282e';x.lineWidth=2.5;x.beginPath();x.arc(X+13,y+12,7,0,7);x.moveTo(X+36,y+12);x.arc(X+29,y+12,7,0,7);x.stroke()}R('#e8e6df',20,206,216,40);R('#2f6f9f',20,206,216,7)}
     else for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=24+i*56,y=82+j*40;R('#f6f4ee',X,y,44,32);R(['#7fa3b8','#a7b28a','#c9a47c','#8d98a8'][(i+j*3)%4],X+3,y+3,38,17);R('#c0392b',X+3,y+23,20,5)}
     x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.moveTo(30,256);x.lineTo(110,66);x.lineTo(150,66);x.lineTo(70,256);x.fill();x.fillStyle=f;for(const X of[88,164])x.fillRect(X,66,6,190);if(k===1){x.strokeStyle='#d9d9d6';x.lineWidth=3;for(let y=70;y<256;y+=11){x.beginPath();for(let X=0;X<=30;X+=6)x.lineTo(X,y+(X/6%2?5:0));x.stroke()}}
     x.fillStyle=c;x.fillRect(0,0,256,62);x.fillStyle=ct;x.font='700 34px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,33)}x.restore()})});
 // barandillas recortadas: forja con volutas (izquierda) y barrotes lisos (derecha)
 const tR=li(256,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle='#3a3d40';x.fillStyle='#3a3d40';x.fillRect(0,0,W,9);x.fillRect(0,H-9,W,9);x.lineWidth=5;for(let i=0;i<8;i++){x.fillRect(i*16+5,0,5,H)}x.lineWidth=4.5;for(let i=0;i<4;i++)for(const y of[42,86]){x.beginPath();x.arc(i*32+16,y,12,0,7);x.stroke()}for(let i=0;i<10;i++)x.fillRect(128+i*12.8+3,0,5.5,H)});
 const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.88},o)),vc={vertexColors:true};
 return GVEN_M={G:M({map:tG,...vc}),H:M({map:tH,...vc}),E:M({map:tE,...vc}),M:M({map:tM,...vc}),T:M({map:tT,...vc}),L:M(vc),V:M({map:tV,emissiveMap:tL,emissive:0xffffff,emissiveIntensity:0,roughness:.3,metalness:.05}),B:M({map:tB,emissiveMap:tB,emissive:0xffffff,emissiveIntensity:.12,roughness:.5}),R:M({map:tR,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.7}),
  N:M({color:0x33373b,roughness:.35,metalness:.4}),Z:M({color:0x9db4c4,roughness:.08,metalness:.3,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}),A:M({color:0x77797a,roughness:.95,side:THREE.DoubleSide})}}
// herramientas de obra: caras, planos, cubiertas y cajas, y el montaje final por material
function gvenTaller(sem){const LT=!!window.LITE,M=gvenMats(),tap=[],vol=[],Q={},K=k=>Q[k]||(Q[k]=cinQ());let sd=sem;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const UP=[0,1,0],DN=[0,-1,0],hex=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},ESC={G:[.075,.07],H:[.05,.2],E:[.1,.12],M:[.06,.075],T:[.05,.04],L:[1,1]},
  alt=p=>{const g=pgbAlto(p[0],p[1]);return g==null?1.08:g};
 // herramientas de una fachada
 const cara=L=>{const C=gvenCamino(L),X=C.X,F={L:C.L,X,T:C.T};
  F.muro=(s0,s1,y0,y1,m,c,o=0)=>{const k=hex(c),E=ESC[m],R=C.cortes(s0,s1);for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],e=1e-6;K(m).q(X(a+e,o,y0),X(b-e,o,y0),X(b-e,o,y1),X(a+e,o,y1),C.n((a+b)/2),[[a/E[0],y0/E[1]],[b/E[0],y0/E[1]],[b/E[0],y1/E[1]],[a/E[0],y1/E[1]]],k)}};
  // pieza maciza que sobresale de o0 a o1
  F.banda=(s0,s1,y0,y1,o0,o1,m,c)=>{const k=hex(c),E=ESC[m]||[1,1],R=C.cortes(s0,s1);for(let i=1;i<R.length;i++){const a=R[i-1]+1e-6,b=R[i]-1e-6,n=C.n((a+b)/2),u=[[a/E[0],y0/E[1]],[b/E[0],y0/E[1]],[b/E[0],y1/E[1]],[a/E[0],y1/E[1]]];K(m).q(X(a,o1,y0),X(b,o1,y0),X(b,o1,y1),X(a,o1,y1),n,u,k);K(m).q(X(a,o0,y1),X(b,o0,y1),X(b,o1,y1),X(a,o1,y1),UP,null,k);K(m).q(X(a,o0,y0),X(b,o0,y0),X(b,o1,y0),X(a,o1,y0),DN,null,k)}
   for(const[s,f]of[[s0+1e-6,-1],[s1-1e-6,1]]){const n=C.n(s);K(m).q(X(s,o0,y0),X(s,o1,y0),X(s,o1,y1),X(s,o0,y1),[n[2]*f,0,-n[0]*f],null,k)}};
  const cel=(t,f,p,q)=>[(t+p)/8,1-(f+1-q)/4];
  F.hueco=(s,w,y,h,t,mk=null,o=0)=>{let f=rn();f=f<.42?0:f<.68?1:f<.8?2:3;const a=s-w/2,b=s+w/2,z=o+.0009,g=.012;K('V').q(X(a,z,y),X(b,z,y),X(b,z,y+h),X(a,z,y+h),C.n(s),[cel(t,f,g,g),cel(t,f,1-g,g),cel(t,f,1-g,1-g),cel(t,f,g,1-g)]);
   if(mk){const c=mk[1],e=mk[2]||.0026,v=mk[3]||.0024;F.banda(a-e,a,y,y+h,o,o+v,mk[0],c);F.banda(b,b+e,y,y+h,o,o+v,mk[0],c);F.banda(a-e*1.5,b+e*1.5,y+h,y+h+e*1.9,o,o+v*1.25,mk[0],c);F.banda(a-e*1.6,b+e*1.6,y-e*1.5,y,o,o+v*1.7,mk[0],c)}};
  // balcón: losa y barandilla (0 forja, 1 barrotes, 2 peto macizo de color)
  F.balcon=(s0,s1,y,v,t,c,cp,hb=.0265)=>{F.banda(s0,s1,y-.0045,y,0,v,'L',c);const R=C.cortes(s0,s1),y1=y+hb,u0=t?.5:0;if(t===2){F.banda(s0,s1,y,y1,v-.0022,v,'E',cp);for(const s of[s0,s1-.0022])F.banda(s,s+.0022,y,y1,0,v,'E',cp);return}
   for(let i=1;i<R.length;i++){const a=R[i-1]+1e-6,b=R[i]-1e-6,n=Math.max(1,Math.round((b-a)/.024));for(let j=0;j<n;j++){const p=a+(b-a)*j/n,q=a+(b-a)*(j+1)/n;K('R').q(X(p,v-.0006,y),X(q,v-.0006,y),X(q,v-.0006,y1),X(p,v-.0006,y1),C.n(p),[[u0,0],[u0+.5,0],[u0+.5,1],[u0,1]])}}
   for(const s of[s0,s1])K('R').q(X(s,0,y),X(s,v,y),X(s,v,y1),X(s,0,y1),null,[[u0,0],[u0+v/.05,0],[u0+v/.05,1],[u0,1]])};
  F.bajo=(s0,s1,y0,y1,k,o=.0012)=>{const y=Math.min(alt([X(s0,.01,0)[0],X(s0,.01,0)[2]]),alt([X(s1,.01,0)[0],X(s1,.01,0)[2]]))-.004;K('B').q(X(s0,o,y),X(s1,o,y),X(s1,o,y1),X(s0,o,y1),C.n((s0+s1)/2),[[(k+.004)/6,.005],[(k+.996)/6,.005],[(k+.996)/6,.995],[(k+.004)/6,.995]])};
  F.suelo=()=>{let a=9,b=-9;for(let i=0;i<=12;i++){const p=X(C.L*i/12,.01,0),g=alt([p[0],p[2]]);a=Math.min(a,g);b=Math.max(b,g)}return[a-.025,b]};return F};
 const plano=(p,q,y0,y1,m,c)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),E=ESC[m],n=[-(q[1]-p[1])/l,0,(q[0]-p[0])/l];K(m).q([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],n,[[0,y0/E[1]],[l/E[0],y0/E[1]],[l/E[0],y1/E[1]],[0,y1/E[1]]],hex(c))};
 const tapa=(P,y)=>{tap.push(pgbTapa(P,y))},caja=(m,c,x,z,w,d,y0,y1,dir=[.9603,.2785])=>{const e=[-dir[1],dir[0]],B=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+dir[0]*a*w/2+e[0]*b*d/2,z+dir[1]*a*w/2+e[1]*b*d/2]);K(m).prisma(B.map(p=>[p[0],y0,p[1]]),B.map(p=>[p[0],y1,p[1]]),hex(c))};
 const azotea=(P,y,n,m='E',c=0xcfccc4)=>{let x=0,z=0;for(const p of P){x+=p[0]/P.length;z+=p[1]/P.length}caja(m,c,x,z,.05,.045,y,y+.045);for(let i=0;i<n;i++){const p=P[rn()*P.length|0],f=.25+rn()*.35;caja(i%3?'E':'M',i%3?0xd8d6d0:0xb9a892,x+(p[0]-x)*f,z+(p[1]-z)*f,.01+rn()*.01,.01,y,y+.014+rn()*.02)}};
 // caja de escalera del camino: puntos del camino para la cubierta
 const borde=(F,o=0)=>{const R=[];for(const t of F.T){if(t.q)for(let i=0;i<=8;i++){const p=F.X(t.s+t.l*i/8*.9999,o,0);R.push([p[0],p[2]])}else{const p=F.X(t.s+1e-6,o,0);R.push([p[0],p[2]])}}const p=F.X(F.L-1e-6,o,0);R.push([p[0],p[2]]);return R};
 const monta=(G,E,Z)=>{const pon=(g,m,so=1)=>{const o=new THREE.Mesh(g,m);o.name='gv_enfrente';o.castShadow=!!so&&!LT;o.receiveShadow=true;o.userData.noLote=true;G.add(o);return o};
  for(const k in Q)if(Q[k].n()){const o=pon(Q[k].geo(),M[k],k!=='Z'&&k!=='R'&&k!=='V');if(k==='Z')o.renderOrder=2}
  for(const[L,m]of[[tap,M.A],[vol,new THREE.MeshStandardMaterial({color:0xaea799,roughness:.9})]])if(L.length)pon(mergeGeometries(L.map(g=>{const h=g.index?g.toNonIndexed():g;for(const k of Object.keys(h.attributes))if(k!=='position'&&k!=='normal')h.deleteAttribute(k);return h})),m);
  scene.add(G);gvenOculta(Z);let v=0;const iv=setInterval(()=>{try{gvenOculta(Z)}catch(e){E.err=String(e)}if(++v>40)clearInterval(iv)},2000);E.tri=Object.values(Q).reduce((a,q)=>a+q.n(),0)};
 return{K,hex,rn,alt,cara,plano,tapa,caja,azotea,borde,vol,monta,UP,DN,LT}}
// de noche, luz en parte de las ventanas y en los escaparates
setInterval(()=>{if(!GVEN_M)return;let nf=0;try{nf=CIELO.nf||0}catch(e){}const k=THREE.MathUtils.smoothstep(nf,.15,.6);GVEN_M.V.emissiveIntensity=1.15*k;GVEN_M.B.emissiveIntensity=.12+.75*k},2000);
function gvenCrea(){const t0=performance.now(),G=new THREE.Group();G.name='gv_enfrente_g';GVEN.G=G;const{K,hex,rn,alt,cara,plano,tapa,caja,azotea,borde,vol,monta,UP,DN,LT}=gvenTaller(29);
 const W=GVEN_W,HP=.075;
 // ---------------------------------------------------------------- A: nº 32
 {const F=cara([W(.815,.156),W(.815,.036),W(.779,0),W(.6,0)]),[yb,y0]=F.suelo(),c=0xb3b0a9,m='H',L1=F.T[0].l,L2=F.T[1].l,s1=L1+L2,LF=F.L-s1,yE=y0+.1,y1=yE+.066,n=7,yT=y1+n*HP;
  F.muro(0,F.L,yb,yT+.05,m,c);F.banda(0,F.L,yT+.004,yT+.05,0,.004,m,0xa09d96);F.banda(0,F.L,yT+.05,yT+.053,-.004,.006,'L',0x8b8882);
  for(let i=0;i<n;i++){const y=y1+i*HP;F.banda(0,F.L,y-.0035,y,0,.0018,'L',0x918e87);
   for(const[f,w]of[[.17,.027],[.385,.014],[.575,.027]])F.hueco(s1+LF*f,w,y+.024,.03,1,['L',0x8a8780,.0018,.0016]);
   F.hueco(s1+LF*.86,.036,y+.004,.058,2);F.balcon(s1+LF*.76,s1+LF*.965,y+.001,.009,2,0x8d8a83,0xb3b0a9,.022);
   for(const f of[.16,.5,.84])if(f!==.5)F.hueco(L1*f,.026,y+.024,.03,1,['L',0x8a8780,.0018,.0016]);F.hueco(L1*.5,.03,y+.004,.058,2);F.balcon(L1*.5-.018,L1*.5+.018,y+.001,.008,2,0x8d8a83,0xb3b0a9,.022);
   // chaflán: cristal oscuro corrido y balcón redondo de peto macizo
   F.hueco(L1+L2/2,L2*.94,y+.004,.062,2);const a=F.X(L1-.012,.001,0),b=F.X(s1+.012,.001,0),mm=[(a[0]+b[0])/2,(a[2]+b[2])/2],nn=[F.X(L1+L2/2,1,0)[0]-F.X(L1+L2/2,0,0)[0],F.X(L1+L2/2,1,0)[2]-F.X(L1+L2/2,0,0)[2]],l=Math.hypot(b[0]-a[0],b[2]-a[2]),d=[(b[0]-a[0])/l,(b[2]-a[2])/l],N=LT?5:9,P=o=>[...Array(N+1)].map((_,j)=>{const t=-1+2*j/N,k=Math.pow(Math.max(0,1-t*t),.5);return[mm[0]+d[0]*t*l/2+nn[0]*(k*.019+o),mm[1]+d[1]*t*l/2+nn[1]*(k*.019+o)]});const A=P(0),kc=hex(0xb3b0a9);
   for(let j=0;j<N;j++){const p=A[j],q=A[j+1],n3=[nn[0]+(p[0]+q[0])/2-mm[0],0,nn[1]+(p[1]+q[1])/2-mm[1]];K('H').q([p[0],y-.004,p[1]],[q[0],y-.004,q[1]],[q[0],y+.024,q[1]],[p[0],y+.024,p[1]],n3,[[j*.12,y/.2],[j*.12+.12,y/.2],[j*.12+.12,y/.2+.14],[j*.12,y/.2+.14]],kc);for(const[h,u]of[[y-.004,DN],[y+.024,UP]])K('L').q([p[0],h,p[1]],[q[0],h,q[1]],[mm[0],h,mm[1]],[mm[0],h,mm[1]],u,null,hex(0x9a978f))}}
  // entreplanta de cristal oscuro y bajo del banco, con su franja roja
  for(let s=.004;s<F.L-.02;s+=.03)F.hueco(Math.min(s+.0145,F.L-.016),.029,yE+.008,.05,2,null,.0014);F.banda(0,F.L,yE-.004,yE+.006,0,.006,'L',0x4b4d50);F.banda(0,F.L,yE-.024,yE-.004,0,.0065,'L',0xc32026);
  const nb=6;for(let i=0;i<nb;i++)F.bajo(F.L*i/nb+.002,F.L*(i+1)/nb-.002,0,yE-.022,i===2?2:i>2?0:i?5:3);
  const P=borde(F).concat([W(.6,.156)]);tapa(P,yT+.03);plano(W(.6,0),W(.6,.156),yb,yT+.05,'M',0xcfc9bf);plano(W(.6,.156),W(.815,.156),yb,yT+.05,'M',0xcfc9bf);azotea(P,yT+.03,5)}
 // ---------------------------------------------------------------- B: nº 30
 {const F=cara([W(.6,0),W(.325,0)]),[yb,y0]=F.suelo(),L=F.L,yE=y0+.1,y1=yE+.05,n=6,yT=y1+n*HP,g=0xd2d0ca;F.muro(0,L,yb,yT,'E',g,-.006);F.muro(L*.34,L*.68,y1,yT,'E',0xe9e8e4);
  for(const s of[L*.34,L*.68])plano([F.X(s,s<L/2?-.006:0,0)[0],F.X(s,s<L/2?-.006:0,0)[2]],[F.X(s,s<L/2?0:-.006,0)[0],F.X(s,s<L/2?0:-.006,0)[2]],y1,yT,'E',g);
  for(let i=0;i<n;i++){const y=y1+i*HP;
   for(const[a,b]of[[.012,.33],[.69,.988]]){const w=(b-a)*L;for(let j=0;j<3;j++)F.hueco(L*a+w*(j+.5)/3,w/3*.96,y+.002,.058,7,null,-.006);F.banda(L*a,L*b,y+.062,y+.0705,-.006,0,'E',0xc3c1ba);F.balcon(L*a,L*b,y,.0125,2,0xaeaca5,i%2?0xdddbd5:0xd2d0ca,.0125);const R=[[L*a,L*b]];for(const[p,q]of R)K('N').prisma([F.X(p,.0108,y+.024),F.X(q,.0108,y+.024),F.X(q,.0122,y+.024),F.X(p,.0122,y+.024)],[F.X(p,.0108,y+.0255),F.X(q,.0108,y+.0255),F.X(q,.0122,y+.0255),F.X(p,.0122,y+.0255)]);K('Z').q(F.X(L*a,.0115,y+.0125),F.X(L*b,.0115,y+.0125),F.X(L*b,.0115,y+.024),F.X(L*a,.0115,y+.024),null)}
   // centro: ventana, panel azul o blanco y ventana, alternando de planta en planta
   for(let j=0;j<4;j++){const a=L*(.345+j*.0825),b=a+L*.0795,azul=(i+j)%4===1;if((j===1||j===2)&&azul)F.banda(a,b,y+.004,y+.066,0,.0014,'L',0x24344c);else{F.banda(a,b,y+.004,y+.026,0,.0014,'L',(i+j)%3?0xe6e5e1:0x9fb4c4);F.hueco((a+b)/2,(b-a)*.94,y+.027,.038,1)}}F.banda(L*.34,L*.68,y-.004,y+.002,0,.0022,'L',0xbdbbb5)}
  F.banda(0,L,yT,yT+.036,-.02,.0135,'L',0x1c2a42);F.banda(0,L,yT+.036,yT+.039,-.02,.015,'L',0x8a9097);for(const s of[.0012,L-.0012])F.banda(s-.0012,s+.0012,y1,yT,-.006,.013,'L',0x24344c);
  for(let j=0;j<8;j++)F.hueco(L*(j+.5)/8,L/8*.95,yE+.004,.04,2,null,-.004);F.banda(0,L,yE-.005,yE+.003,-.006,.006,'L',0x3a3c40);const T=[1,3,2,4,5];for(let i=0;i<5;i++)F.bajo(L*i/5+.002,L*(i+1)/5-.002,0,yE-.005,T[i]);
  const P=[W(.6,.006),W(.325,.006),W(.325,.118),W(.6,.118)];tapa(P.map((p,i)=>p),yT+.004);plano(W(.325,.118),W(.6,.118),yb,yT,'M',0xcfc9bf);plano(W(.325,0),W(.325,.118),yb,yT,'M',0xc9c2b6);
  // cuerpo retranqueado del ático, con su barandilla
  const q=W(.46,.062);caja('E',0xe4e2dc,q[0],q[1],.07,.17,yT,yT+.05);for(let i=0;i<5;i++){const p=W(.36+i*.05,.02+rn()*.08);caja('E',0xd3d1cb,p[0],p[1],.012,.012,yT,yT+.03)}}
 // ---------------------------------------------------------------- C: nº 28
 {const F=cara([W(.325,0),W(.215,0)]),[yb,y0]=F.suelo(),L=F.L,c=0x9d978b,cl=0xb7b0a2,yE=y0+.092,h=[.08,.078,.072],mk=['G',cl,.003,.003];let y=yE;const yT=yE+h[0]+h[1]+h[2];F.muro(0,L,yb,yT+.03,'G',c);
  const m0=L*.28,m1=L*.72,o=.0085;F.banda(m0,m1,yE+.006,yT-.006,0,o,'G',0xa8a193);F.banda(m0-.003,m1+.003,yE,yE+.006,0,o+.003,'G',cl);F.banda(m0-.003,m1+.003,yT-.006,yT,0,o+.003,'G',cl);
  h.forEach((a,i)=>{F.hueco(L/2,(m1-m0)*.8,y+.02,a-.032,5,['L',0xc3bcae,.0022,.002],o);for(const s of[.125,.875])F.hueco(L*s,.0165,y+.018,a-.03,i===2?4:0,i===2?null:mk);if(i){F.banda(0,L,y-.002,y+.003,0,.0035,'G',cl);F.banda(m0,m1,y-.002,y+.006,o,o+.002,'G',cl)}if(i<2)F.balcon(m0+.004,m1-.004,y+.004,.016,0,0xaaa395,0,.022);y+=a});
  // pilastras, cornisa con ménsulas, peto y frontón con volutas
  for(const s of[.012,.265,.735,.988])F.banda(L*s-.0024,L*s+.0024,yE,yT,0,.004,'G',cl);F.banda(-.002,L+.002,yT,yT+.007,0,.0125,'G',cl);F.banda(-.002,L+.002,yT+.007,yT+.011,0,.016,'G',0xc2bbad);for(let i=0;i<14;i++)F.banda(L*(i+.35)/14,L*(i+.65)/14,yT-.007,yT,0,.009,'G',cl);
  F.banda(0,L,yT+.011,yT+.031,-.006,.002,'G',c);for(const s of[.03,.27,.73,.97]){F.banda(L*s-.004,L*s+.004,yT+.011,yT+.037,-.007,.004,'G',cl);F.banda(L*s-.0025,L*s+.0025,yT+.037,yT+.046,-.005,.002,'G',cl)}
  {const N=LT?8:14,k=hex(0xaea799),o1=.005,o0=-.006,al=t=>yT+.031+.034*Math.pow(Math.cos((t-.5)*Math.PI),.7);for(let i=0;i<N;i++){const t=i/N,u=(i+1)/N,a=L*(.3+.4*t),b=L*(.3+.4*u),ya=al(t),ys=al(u);K('G').q(F.X(a,o1,yT+.03),F.X(b,o1,yT+.03),F.X(b,o1,ys),F.X(a,o1,ya),[.92,0,.39],[[a/.075,0],[b/.075,0],[b/.075,(ys-yT)/.07],[a/.075,(ya-yT)/.07]],k);K('G').q(F.X(a,o0,yT+.03),F.X(b,o0,yT+.03),F.X(b,o0,ys),F.X(a,o0,ya),[-.92,0,-.39],null,k);K('G').q(F.X(a,o0,ya),F.X(b,o0,ys),F.X(b,o1+.002,ys),F.X(a,o1+.002,ya),UP,null,hex(cl))}
   for(const s of[.36,.64]){const p=F.X(L*s,.006,yT+.037),g=new THREE.TorusGeometry(.0075,.0026,LT?5:7,LT?8:14);g.rotateY(Math.atan2(.92,.39));g.translate(p[0],p[1],p[2]);vol.push(g)}F.hueco(L/2,.016,yT+.034,.02,4,null,o1)}
  F.banda(0,L,yE-.007,yE,0,.006,'G',cl);F.bajo(.003,L*.36,0,yE-.008,3);F.bajo(L*.38,L*.6,0,yE-.008,2);F.bajo(L*.62,L-.003,0,yE-.008,4);
  const P=[W(.325,0),W(.215,0),W(.215,.112),W(.325,.112)];tapa(P,yT+.012);plano(W(.215,.112),W(.325,.112),yb,yT+.03,'M',0xc9c2b6);azotea(P.map(p=>[p[0]*.6+W(.27,.06)[0]*.4,p[1]*.6+W(.27,.06)[1]*.4]),yT+.012,3,'M',0xc4b7a3)}
 // ---------------------------------------------------------------- D: nº 24-26, torre de esquina redonda
 {const r=.052,p0=W(r,r),nF=Math.atan2(.391,.9204),nN=Math.atan2(-.9603,.2785),cx=p0,e1=[cx[0]+Math.cos(nF)*r,cx[1]+Math.sin(nF)*r],e2=[cx[0]+Math.cos(nN)*r,cx[1]+Math.sin(nN)*r],S0=[e1[0]-.391*(.215-r),e1[1]+.9204*(.215-r)],W1=[e2[0]-.9603*.062,e2[1]-.2785*.062];
  const F=cara([S0,e1,{c:cx,r,a0:nF,a1:nN},e2,W1]),[yb,y0]=F.suelo(),c=0xc6c1b5,cl=0xd6d1c5,n=8,yE=y0+.1,yT=yE+n*HP,LF=F.T[0].l,LA=F.T[1].l,sA=LF+LA/2,mk=['G',cl,.0024,.0022];
  F.muro(0,F.L,yb,yT,'G',c);F.banda(0,F.L,yE-.007,yE,0,.0065,'G',cl);
  for(let i=0;i<n;i++){const y=yE+i*HP,ul=i===n-1;if(i)F.banda(0,F.L,y-.0022,y+.0006,0,.0026,'G',cl);
   F.hueco(LF*.17,.0165,y+.004,.055,3,mk);F.balcon(LF*.17-.017,LF*.17+.017,y+.002,.0125,0,0xb5b0a4);for(const f of[.46,.76])F.hueco(LF*f,.0205,y+.018,.041,0,mk);
   // esquina: tres huecos y el balcón curvo
   for(const f of[.17,.5,.83])F.hueco(LF+LA*f,.0165,y+.004,.055,3,null);F.banda(LF-.001,LF+.0016,y,y+HP,0,.0032,'G',cl);F.banda(LF+LA-.0016,LF+LA+.001,y,y+HP,0,.0032,'G',cl);F.balcon(LF+.003,LF+LA-.003,y+.002,.0165,0,0xb5b0a4);
   F.hueco(LF+LA+.022,.019,y+.018,.041,0,mk);F.hueco(LF+LA+.05,.0155,y+.004,.055,3,mk);F.balcon(LF+LA+.036,LF+LA+.0615,y+.002,.011,0,0xb5b0a4)}
  F.banda(0,F.L,yT,yT+.007,-.01,.013,'G',cl);F.banda(0,F.L,yT+.007,yT+.0105,-.01,.0165,'G',0xdedacf);for(let s=.004;s<F.L;s+=.0085)F.banda(s,s+.0036,yT-.006,yT,0,.0085,'G',cl);
  F.banda(0,F.L,yT+.0105,yT+.015,-.004,.004,'G',cl);F.banda(0,F.L,yT+.031,yT+.035,-.004,.004,'G',cl);for(let s=.004;s<F.L-.002;s+=.0062)F.banda(s,s+.0022,yT+.015,yT+.031,-.002,.002,'L',0xc6c1b5);
  // ático retranqueado, blanco, y los volúmenes de arriba
  const P=borde(F).concat([W(0+.0,.114),W(.215,.114)]),ct=W(.1,.062),En=P.map(p=>[ct[0]+(p[0]-ct[0])*.76,ct[1]+(p[1]-ct[1])*.76]);tapa(P,yT+.008);for(let i=0;i<En.length;i++)plano(En[i],En[(i+1)%En.length],yT+.006,yT+.07,'E',0xe6e3dc);tapa(En,yT+.07);{const E=cara(En.slice(0,En.length-2));for(let s=.02;s<E.L-.015;s+=.034)E.hueco(s,.02,yT+.02,.038,3)}
  caja('E',0xdedbd3,ct[0],ct[1],.04,.06,yT+.07,yT+.105);for(let i=0;i<4;i++){const p=W(.05+i*.036,.05+rn()*.03);caja('M',0xb9a892,p[0],p[1],.009,.009,yT+.07,yT+.09)}
  plano(W1,W(0,.114),yb,yT,'G',c);plano(W(0,.114),W(.215,.114),yb,yT+.01,'M',0xb9ae9e);plano(W(.215,.114),W(.215,0),yb,yT+.01,'M',0xa99d8c);
  F.bajo(.003,LF*.3,0,yE-.008,2);F.bajo(LF*.33,LF*.64,0,yE-.008,4);F.bajo(LF*.67,LF-.002,0,yE-.008,1);for(let i=0;i<3;i++)F.bajo(LF+LA*i/3+.001,LF+LA*(i+1)/3-.001,0,yE-.008,5,.0022);F.bajo(LF+LA+.004,F.L-.003,0,yE-.008,3)}
 // ---------------------------------------------------------------- F: esquina noroeste de Ecuador
 {const nw=[95.690,24.262],ne=[95.861,24.311],se=[95.748,24.556],sw=[95.514,24.55],s2=[95.697,24.603],F=cara([sw,s2,se,ne]),[yb,y0]=F.suelo(),c=0xdad7d0,L1=F.T[0].l,L2=F.T[1].l,s1=L1+L2,LF=F.L-s1,yE=y0+.1,n=8,yT=yE+n*HP;F.muro(0,F.L,yb,yT+.012,'E',c);F.banda(0,F.L,yT+.012,yT+.015,-.004,.004,'L',0xb7b4ad);
  for(let i=0;i<n;i++){const y=yE+i*HP;for(let k=0;k<5;k++)F.hueco(s1+.075+(LF-.09)*(k+.5)/5,.031,y+.022,.033,0,['L',0xe4e2dc,.0016,.0012]);for(let k=0;k<3;k++)F.hueco((L1-.07)*(k+.5)/3,.029,y+.022,.033,0,['L',0xe4e2dc,.0016,.0012]);
   // chaflán: cristaleras y balcón en pico con barandilla blanca
   F.hueco(L1+L2/2,L2*.9,y+.003,.058,5);for(const s of[L1-.026,s1+.026])F.hueco(s,.04,y+.003,.058,5);const a=F.X(L1-.056,0,0),b=F.X(L1-.012,.019,0),d=F.X(s1+.012,.019,0),e=F.X(s1+.056,0,0),A=[a,b,d,e],z=(p,h)=>[p[0],h,p[2]],k=hex(0xe9e7e1);
   for(let j=0;j<3;j++){const p=A[j],q=A[j+1],l=Math.hypot(q[0]-p[0],q[2]-p[2]),nn=[-(q[2]-p[2])/l,0,(q[0]-p[0])/l];K('E').q(z(p,y-.006),z(q,y-.006),z(q,y+.007),z(p,y+.007),nn,null,k);for(const h of[.0125,.0185,.0245])K('L').prisma([z(p,y+h),z(q,y+h),[q[0]-nn[0]*.0012,y+h,q[2]-nn[2]*.0012],[p[0]-nn[0]*.0012,y+h,p[2]-nn[2]*.0012]],[z(p,y+h+.0014),z(q,y+h+.0014),[q[0]-nn[0]*.0012,y+h+.0014,q[2]-nn[2]*.0012],[p[0]-nn[0]*.0012,y+h+.0014,p[2]-nn[2]*.0012]],hex(0xf1efea));const N=Math.max(2,Math.round(l/.014));for(let u=0;u<=N;u++){const t=u/N,x=p[0]+(q[0]-p[0])*t,w=p[2]+(q[2]-p[2])*t;K('L').prisma([[x-.0005,y+.006,w-.0005],[x+.0005,y+.006,w-.0005],[x+.0005,y+.006,w+.0005],[x-.0005,y+.006,w+.0005]],[[x-.0005,y+.026,w-.0005],[x+.0005,y+.026,w-.0005],[x+.0005,y+.026,w+.0005],[x-.0005,y+.026,w+.0005]],hex(0xf1efea))}}
   K('L').q(z(a,y-.006),z(b,y-.006),z(d,y-.006),z(e,y-.006),DN,null,hex(0x9b9890));K('L').q(z(a,y),z(b,y),z(d,y),z(e,y),UP,null,hex(0xb0a99c))}
  const P=[sw,s2,se,ne,nw];tapa(P,yT);plano(ne,nw,yb,yT+.012,'E',0xc9c5bc);plano(nw,sw,yb,yT+.012,'E',0xc9c5bc);
  // ático acristalado del chaflán y casetón
  {const ct=[95.69,24.45],En=[sw,s2,se,ne,nw].map(p=>[ct[0]+(p[0]-ct[0])*.84,ct[1]+(p[1]-ct[1])*.84]),E=cara(En.slice(0,4));E.muro(0,E.L,yT,yT+.06,'E',0xe2dfd8);for(let s=.02;s<E.L-.014;s+=.0275)E.hueco(s,.026,yT+.004,.05,s>E.T[1].s-.05&&s<E.T[2].s+.06?5:0);plano(En[3],En[4],yT,yT+.06,'E',0xd5d2ca);plano(En[4],En[0],yT,yT+.06,'E',0xd5d2ca);tapa(En,yT+.06);E.banda(0,E.L,yT+.06,yT+.063,-.004,.006,'L',0xbab7b0);caja('E',0xd8d5cd,ct[0],ct[1]-.05,.05,.05,yT+.06,yT+.1)}
  F.banda(0,F.L,yE-.012,yE-.004,0,.01,'L',0x55585c);const T=[3,4,5,2,1,3,4,5,1],nb=T.length;for(let i=0;i<nb;i++)F.bajo(F.L*i/nb+.002,F.L*(i+1)/nb-.002,0,yE-.012,T[i])}
 // ---------------------------------------------------------------- E1: nº 23 (ochavada, granito tostado) y E2: la de al lado en Ecuador
 {const U=GVEN_E,F=cara([U(0,.118),U(0,.052),U(.013,.013),U(.045,0),U(.078,0)]),[yb,y0]=F.suelo(),c=0xb9a98c,cl=0xc8b99d,yE=y0+.1,h=.084,yT=yE+2*h,mk=['G',cl,.0026,.0026];F.muro(0,F.L,yb,yT+.02,'G',c);
  const sit=[];F.T.forEach((t,i)=>{if(i===0){sit.push([t.s+t.l*.25,.014],[t.s+t.l*.5,.014],[t.s+t.l*.75,.014])}else if(i===3)sit.push([t.s+t.l*.55,.017]);else sit.push([t.s+t.l/2,i===2?.024:.021])});
  for(let i=0;i<2;i++){const y=yE+i*h;for(const[s,w]of sit){F.hueco(s,w,y+.02,.048,rn()<.35?6:0,mk);F.banda(s-w/2-.004,s+w/2+.004,y+.004,y+.013,0,.0016,'G',cl)}F.banda(0,F.L,y-.003,y+.002,0,.0045,'G',cl)}
  for(const t of F.T)for(const s of[t.s+.0014,t.s+t.l-.0014])F.banda(s-.0012,s+.0012,yE,yT,0,.0026,'G',cl);
  F.banda(0,F.L,yT,yT+.006,-.003,.011,'G',cl);F.banda(0,F.L,yT+.006,yT+.02,-.003,.0035,'G',c);
  // bajo negro corrido con su cartel
  F.banda(0,F.L,yE-.031,yE-.004,0,.0105,'L',0x17181b);F.T.forEach((t,i)=>{const n=Math.max(1,Math.round(t.l/.036));for(let k=0;k<n;k++)F.bajo(t.s+t.l*k/n+.001,t.s+t.l*(k+1)/n-.001,0,yE-.004+(.0),1,.0014)});{const t=F.T[2],k=K('B');k.q(F.X(t.s+.003,.0112,yE-.024),F.X(t.s+t.l-.003,.0112,yE-.024),F.X(t.s+t.l-.003,.0112,yE-.006),F.X(t.s+.003,.0112,yE-.006),[-.6,0,.8],[[1.1/6,.77],[1.9/6,.77],[1.9/6,.99],[1.1/6,.99]])}
  const P=[U(0,.118),U(0,.052),U(.013,.013),U(.045,0),U(.078,0),U(.078,.118)];tapa(P,yT+.008);plano(U(.078,.118),U(0,.118),yb,yT+.02,'M',0xc9bda9);
  // ático retranqueado con alero de teja y pérgola de hormigón
  const ct=U(.044,.066),En=P.map(p=>[ct[0]+(p[0]-ct[0])*.68,ct[1]+(p[1]-ct[1])*.68]),Al=P.map(p=>[ct[0]+(p[0]-ct[0])*.92,ct[1]+(p[1]-ct[1])*.92]),ya=yT+.066,kt=hex(0xffffff);for(let i=0;i<En.length;i++){const j=(i+1)%En.length;plano(En[i],En[j],yT+.006,ya,'G',0xb0a184);const a=Al[i],b=Al[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);K('T').q([a[0],ya-.004,a[1]],[b[0],ya-.004,b[1]],[ct[0]+(b[0]-ct[0])*.25,ya+.026,ct[1]+(b[1]-ct[1])*.25],[ct[0]+(a[0]-ct[0])*.25,ya+.026,ct[1]+(a[1]-ct[1])*.25],UP,[[0,0],[l/.05,0],[l/.05,1.2],[0,1.2]],kt);K('L').q([a[0],ya-.005,a[1]],[b[0],ya-.005,b[1]],[En[j][0],ya-.005,En[j][1]],[En[i][0],ya-.005,En[i][1]],DN,null,hex(0x8a6a52))}tapa(Al.map(p=>[ct[0]+(p[0]-ct[0])*.25,ct[1]+(p[1]-ct[1])*.25]),ya+.026);
  {const E=cara(En.slice(0,5));for(const t of E.T)E.hueco(t.s+t.l/2,Math.min(.016,t.l*.7),yT+.022,.032,0)}
  // E2: cuatro plantas de enlucido beige con cercos de piedra y alero de teja
  const H=cara([U(.078,0),U(.15,0)]),[zb]=H.suelo(),z0=Math.max(y0,H.suelo()[1]),n=5,zE=z0+.095,zT=zE+n*.074;H.muro(0,H.L,zb,zT,'E',0xcdbfa6);for(let i=0;i<n;i++){const y=zE+i*.074;H.banda(0,H.L,y-.002,y+.0015,0,.003,'L',0xbba98c);H.hueco(H.L*.24,.018,y+.018,.04,rn()<.3?6:0,['L',0xddd2bd,.0024,.0022]);H.hueco(H.L*.72,.017,y+.004,.054,3,['L',0xddd2bd,.0024,.0022]);if(i)H.balcon(H.L*.72-.0155,H.L*.72+.0155,y+.002,.0115,0,0xbfb09a)}
  H.banda(0,H.L,zE-.024,zE-.004,0,.009,'L',0xb7282c);H.bajo(.002,H.L*.62,0,zE-.004,3);H.bajo(H.L*.65,H.L-.002,0,zE-.004,2);const D=[U(.078,0),U(.15,0),U(.15,.118),U(.078,.118)];plano(D[2],D[3],zb,zT,'E',0xc4b69d);plano(D[3],D[0],zb,zT,'E',0xc4b69d);plano(D[1],D[2],zb,zT,'M',0xc9bda9);{const a=U(.1535,-.001),b=U(.1535,.12);plano(b,a,zb,zb+.735,'M',0xd2cabd)}
  {const cc=U(.114,.059),A=D.map(p=>[cc[0]+(p[0]-cc[0])*1.17,cc[1]+(p[1]-cc[1])*1.12]),I=D.map(p=>[cc[0]+(p[0]-cc[0])*.25,cc[1]+(p[1]-cc[1])*.45]);for(let i=0;i<4;i++){const j=(i+1)%4,l=Math.hypot(A[j][0]-A[i][0],A[j][1]-A[i][1]);K('T').q([A[i][0],zT-.003,A[i][1]],[A[j][0],zT-.003,A[j][1]],[I[j][0],zT+.036,I[j][1]],[I[i][0],zT+.036,I[i][1]],UP,[[0,0],[l/.05,0],[l/.05,1.3],[0,1.3]],kt);K('L').q([A[i][0],zT-.004,A[i][1]],[A[j][0],zT-.004,A[j][1]],[D[j][0],zT-.004,D[j][1]],[D[i][0],zT-.004,D[i][1]],DN,null,hex(0x8a6a52))}tapa(I,zT+.036);caja('M',0xb9a892,cc[0]+.02,cc[1]+.02,.012,.012,zT,zT+.055)}}
 monta(G,GVEN,GVEN_Z);GVEN.ms=Math.round(performance.now()-t0)}
// ---------- fin de gvenfrente.js
