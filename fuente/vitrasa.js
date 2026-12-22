// ---------- Vitrasa de verdad (vitrasa.js) ----------
// Autobuses urbanos de Vigo: carrocería nueva (verde lima con la franja blanca en diagonal, o la verde y amarilla), cristal oscuro
// corrido, puertas a la derecha, techo blanco con el aire acondicionado y letrero luminoso con la línea y el destino.
// Solo circulan por los recorridos reales de sus líneas (vitrasa.json: vitrasa.es + OpenStreetMap, © colaboradores, ODbL),
// dentro de la ciudad: de Canido a Chapela. Nada de Cangas, Moaña, Nigrán, Baiona ni Rande.
// ?vitrasa=0 o window.__VT_OFF=true lo quitan; estado en window.__VT
const VT={on:!window.__VT_OFF&&!/[?&]vitrasa=0/.test(location.search),L:null,n:0,cerca:[],wt:[],tot:0,geo:null,mats:[],tex:new Map(),k:0};window.__VT=VT;
if(VT.on)fetch('vitrasa.json').then(r=>r.json()).then(j=>{VT.J=j}).catch(e=>console.warn('vitrasa',e));
function vtLista(){if(VT.L)return true;if(!VT.J||!RUTAS||!VT.n)return false;
 if(VT.J.n!==VT.n){if(!VT.mal){VT.mal=1;console.warn('vitrasa.json no corresponde a la red de tráfico: repetir vitrasa_hornear.py')}return false}
 const m=new Map();VT.J.lineas.forEach((l,k)=>{for(const i of l.r){if(!m.has(i))m.set(i,[]);m.get(i).push(k)}});
 for(const r of RUTAS)if(r._i!=null&&m.has(r._i))r.vt=m.get(r._i);VT.L=VT.J.lineas;vtCerca();return true}
function vtCerca(){VT.cerca=[];VT.wt=[];VT.tot=0;if(!VT.L)return;for(const r of CERCA)if(r.vt&&!r.dead&&!r.ring&&r.L>.35){VT.cerca.push(r);VT.tot+=Math.min(r.L,3)*(r.c==='m'?.4:1);VT.wt.push(VT.tot)}}
const vtDentro=(x,y)=>y>-29.6&&y<100&&x<175&&!(x<30&&y>94);
function vtLinea(c,k){if(c.vl===k&&c.vd!=null)return;c.vl=k;c.vd=null;vtDestino(c)}
function vtDestino(c){const l=VT.L[c.vl];if(!l)return;let d=0;if(l.e&&l.e[0]&&l.e[1]){const a=c.g.rotation.y,fx=c._fx??Math.cos(a),fy=c._fy??-Math.sin(a);
  const h=e=>{const x=e[0]-c.x,y=e[1]-c.y,n=Math.hypot(x,y)||1;return(x*fx+y*fy)/n},q=h(l.e[1])-h(l.e[0]);d=c.vd==null?(q>0?1:0):Math.abs(q)>.7?(q>0?1:0):c.vd}
 if(d===c.vd&&c._vk===c.vl)return;c.vd=d;c._vk=c.vl;const u=c.g.userData.vt;if(!u)return;
 u.f.map=vtLetrero(l.n,l.n==='C1'?'CIRCULAR':l.d[d],l.n==='C1'?'CENTRO':l.d[1-d]);u.t.map=vtLetrero(l.n)}
// coloca el bus en un tramo de alguna línea cerca del jugador; si por aquí no pasa ninguna (Cangas, Baiona...), no lo coloca
function vtRecoloca(c,dmin,dmax){if(!VT.cerca.length)return false;
 for(let k=0;k<16;k++){const t=Math.random()*VT.tot;let i=0;while(i<VT.wt.length-1&&VT.wt[i]<t)i++;const r=VT.cerca[i],s=Math.random()*r.L,[x,y,a]=posRuta(r,s),d=Math.hypot(x-F.x,y-F.y);
  if(d<dmin||d>dmax||TRAF.some(q=>q!==c&&!q.inact&&Math.abs(q.x-x)<(q.bus?2:1)&&Math.abs(q.y-y)<(q.bus?2:1)))continue;
  if(driving&&d>.01&&((x-F.x)*Math.cos(F.a)-(y-F.y)*Math.sin(F.a))/d>.35&&k<9)continue;
  c.r=r;c.s=s;c.dir=r.u||(Math.random()<.5?1:-1);c.x=x;c.y=y;c._sig=null;c.ultPar=null;c.vl=null;
  const g=a+(c.dir<0?Math.PI:0);c._fx=Math.cos(g);c._fy=-Math.sin(g);c._ang=null;vtLinea(c,azar(r.vt));return true}
 return false}
// antes de mover cada bus: true = no está en la calle (sin línea por aquí o sin datos todavía)
function vtFuera(c,dt){if(!VT.on)return false;
 if(!c.vOK||!vtLista()){c._vte=(c._vte||0)-dt;if(c._vte<=0&&vtLista()){c._vte=.5;if(vtRecoloca(c,driving?3:0,F.R)){c.vOK=1;c.z=null;c.parT=0;c.vv=0;trafReset(c);c.inact=false;return false}}
  c.inact=true;c.g.visible=false;c.x=c.y=1e5;return true}
 c._vtt=(c._vtt||0)-dt;if(c._vtt<=0){c._vtt=1.5;vtDestino(c)}
 // en la parada se arrima un poco a la acera
 const libre=!(c.esq>0)&&!(c.adel>0)&&!(c.cede>0);if(c.parT>0&&libre){c.latT=.012;c._vtp=1}else if(c._vtp){c._vtp=0;if(libre)c.latT=0}
 return false}
// cruces: sigue por su línea; si se corta, cambia a otra que pase por ahí; si no hay, calle principal dentro de la ciudad
function vtCon(c,L){if(!c.bus||!VT.on||!VT.L)return L;const A=L.filter(([r,e])=>r!==c.r&&!(r.u&&(e===0?1:-1)!==r.u));
 let B=A.filter(([r])=>r.vt&&r.vt.includes(c.vl));if(B.length)return B;
 B=A.filter(([r])=>r.vt);if(B.length){const v=azar(B)[0].vt;vtLinea(c,azar(v));const D=B.filter(([r])=>r.vt.includes(c.vl));return D}
 return A.filter(([r])=>r.c!=='m'&&!r.dead&&r.p.every(p=>vtDentro(p[0],p[1])))}
// letrero luminoso (una textura por línea y destino, compartida)
function vtLetrero(n,a,b){const k=n+'|'+(a||'');let t=VT.tex.get(k);if(t)return t;const W=a?512:128,H=a?112:64,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle='#07090a';x.fillRect(0,0,W,H);x.textBaseline='middle';x.fillStyle='#fff3c4';
 if(a){x.font='bold 92px Arial,sans-serif';x.textAlign='left';x.fillText(n,14,H/2+4,150);const w=Math.min(150,x.measureText(n).width)+34;
  x.font='bold 54px Arial,sans-serif';x.fillText(a,w,36,W-w-10);x.font='bold 34px Arial,sans-serif';x.fillStyle='#e6d79c';x.fillText(b,w,86,W-w-10)}
 else{x.font='bold 52px Arial,sans-serif';x.textAlign='center';x.fillText(n,W/2,H/2+3,W-12)}
 x.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<W;i+=4)x.fillRect(i,0,1,H);for(let i=0;i<H;i+=4)x.fillRect(0,i,W,1);
 t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;VT.tex.set(k,t);return t}
// lámina de la carrocería: 1024x1024 con los dos costados, frente, trasera y colores lisos; más brillo nocturno y rugosidad
function vtMat(tipo){if(VT.mats[tipo])return VT.mats[tipo];const S=1024,mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return[c,c.getContext('2d')]};
 const[c,x]=mk(),[ce,e]=mk(),[cr,r]=mk(),VER=tipo?'#1f9a3c':'#7cc21e',FR=tipo?'#f3e21a':'#f4f5f0',CR='#11161a';
 e.fillStyle='#000';e.fillRect(0,0,S,S);r.fillStyle='rgb(0,96,0)';r.fillRect(0,0,S,S);
 let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const glass=(X,Y,W,H,luz=1)=>{x.fillStyle=CR;x.fillRect(X,Y,W,H);const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'rgba(150,180,195,.30)');g.addColorStop(.5,'rgba(90,110,120,.10)');g.addColorStop(1,'rgba(20,25,28,.0)');x.fillStyle=g;x.fillRect(X,Y,W,H);
  r.fillStyle='rgb(0,22,0)';r.fillRect(X,Y,W,H);if(luz){const q=e.createLinearGradient(0,Y,0,Y+H);q.addColorStop(0,'#fff0c8');q.addColorStop(.25,'#b39a68');q.addColorStop(1,'#4a4030');e.fillStyle=q;e.fillRect(X+2,Y+3,W-4,H-6)}};
 const gente=(X,Y,H)=>{for(const[z,col]of[[x,'rgba(60,70,74,.9)'],[e,'#1a1610']]){z.fillStyle=col;z.beginPath();z.arc(X,Y+H*.52,11,0,7);z.fill();z.fillRect(X-16,Y+H*.62,32,H*.38)}};
 // costado: u=0 delante, u=1 detrás; Y arriba. puerta=true en el lado de la acera
 const lado=(Y,puerta)=>{const H=320,yv=Y+34,hv=150;x.fillStyle=VER;x.fillRect(0,Y,S,H);x.fillStyle=tipo?'#f6f6f0':VER;x.fillRect(0,Y,S,16);
  x.save();x.beginPath();x.rect(0,Y,S,H);x.clip();   // franja en diagonal
  x.fillStyle=FR;for(const[a,w]of tipo?[[250,150],[640,190]]:[[700,96]]){x.beginPath();x.moveTo(a,Y+H);x.lineTo(a+w,Y+H);x.lineTo(a+w+75,Y+150);x.lineTo(a+75,Y+150);x.fill()}
  x.restore();
  x.fillStyle='#2b2f31';x.fillRect(0,Y+H-26,S,26);
  x.fillStyle='#0b0e10';x.fillRect(0,Y+16,S,hv+34);r.fillStyle='rgb(0,40,0)';r.fillRect(0,Y+16,S,hv+34);
  const V=puerta?[[112,150],[268,150],[424,56],[606,150],[762,130]]:[[8,92],[112,150],[268,150],[424,150],[580,150],[736,156]];
  for(const[a,w]of V)glass(a,yv,w,hv);
  for(const[a,w]of V)for(let k=a+26;k<a+w-20;k+=44)if(rn()<.5)gente(k,yv,hv);
  x.fillStyle='#1b1f21';for(let k=0;k<8;k++)x.fillRect(910,Y+48+k*17,92,9);   // rejilla del motor
  if(puerta)for(const[a,w]of[[14,92],[486,112]]){x.fillStyle='#0a0c0d';x.fillRect(a,Y+22,w,H-50);for(const h of[0,1]){glass(a+5+h*(w/2-1),Y+32,w/2-9,H-76)}
    x.fillStyle='#d9c22a';x.fillRect(a+w/2-7,Y+120,3,90);x.fillRect(a+w/2+5,Y+120,3,90)}
  // pasos de rueda
  for(const a of[205,800]){x.fillStyle='#0c0d0e';x.beginPath();x.arc(a,Y+H-22,64,0,7);x.fill()}
  // en el lado de la acera la lámina va de atrás a delante: el texto se dibuja en espejo para que se lea bien
  const tx=(t,X_,Y_,w)=>{x.save();x.translate(X_,Y_);if(puerta)x.scale(-1,1);x.fillText(t,0,0,w);x.restore()};
  x.fillStyle='#f4f5f0';x.textBaseline='middle';x.font='bold 24px Arial,sans-serif';x.textAlign='center';tx(puerta?'BUS DE PLATAFORMA BAIXA':'TRANSPORTE URBANO DE VIGO',puerta?330:420,Y+26,330);
  x.fillStyle='#e23327';x.font='italic bold 38px Arial,sans-serif';tx('vitrasa',puerta?350:480,Y+232);
  x.fillStyle='rgba(0,0,0,.18)';for(const a of[300,690,880])x.fillRect(a,Y+206,2,86);
  const g=x.createLinearGradient(0,Y+200,0,Y+H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(40,32,20,.35)');x.fillStyle=g;x.fillRect(0,Y+200,S,H-200)};
 lado(0,true);lado(320,false);
 // frente (0..400) y trasera (410..810), en 640..1000
 {const Y=640,H=360;x.fillStyle=VER;x.fillRect(0,Y,400,H);if(tipo){x.fillStyle=FR;x.fillRect(0,Y+262,400,70)}x.fillStyle='#0b0e10';x.fillRect(0,Y,400,238);glass(18,Y+76,364,140,1);e.fillStyle='rgba(0,0,0,.6)';e.fillRect(18,Y+76,364,140);
  gente(292,Y+70,150);x.strokeStyle='#050607';x.lineWidth=5;x.beginPath();x.moveTo(200,Y+216);x.lineTo(70,Y+204);x.moveTo(330,Y+216);x.lineTo(210,Y+202);x.stroke();
  if(!tipo){x.fillStyle=FR;x.beginPath();x.moveTo(0,Y+246);x.lineTo(118,Y+262);x.lineTo(168,Y+334);x.lineTo(60,Y+334);x.lineTo(0,Y+300);x.fill();x.fillStyle='#e8641c';x.beginPath();x.moveTo(6,Y+246);x.lineTo(96,Y+256);x.lineTo(96,Y+264);x.lineTo(6,Y+256);x.moveTo(394,Y+246);x.lineTo(304,Y+256);x.lineTo(304,Y+264);x.lineTo(394,Y+256);x.fill()}
  x.fillStyle='#24282a';x.fillRect(0,Y+334,400,26);x.fillStyle='#fff';x.font='bold 26px Arial,sans-serif';x.textAlign='center';x.fillText(tipo?'6214':'6549',200,Y+228);
  x.fillStyle='#e23327';x.font='italic bold 32px Arial,sans-serif';x.fillText('vitrasa',236,Y+282);x.fillStyle='#f2f2ee';x.fillRect(165,Y+312,80,18);x.fillStyle='#222';x.font='bold 15px Arial,sans-serif';x.fillText(tipo?'6748 JKH':'7810 GST',205,Y+322);
  const X=410;x.fillStyle=VER;x.fillRect(X,Y,400,H);x.fillStyle=FR;x.beginPath();x.moveTo(X,Y+H);x.lineTo(X+130,Y+H);x.lineTo(X+230,Y+150);x.lineTo(X+100,Y+150);x.fill();x.fillStyle='#0b0e10';x.fillRect(X,Y,400,150);glass(X+40,Y+58,320,84,1);
  x.fillStyle='#1b1f21';for(let k=0;k<6;k++)x.fillRect(X+110,Y+232+k*15,180,8);x.fillStyle='#24282a';x.fillRect(X,Y+334,400,26);x.fillStyle='#e23327';x.font='italic bold 36px Arial,sans-serif';x.fillText('vitrasa',X+270,Y+186)}
 // colores lisos (24 px): blanco techo, gris, goma, llanta, verde, negro
 ['#eef0ec','#c9cdcb','#131416','#8b9093',VER,'#0b0e10'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(820+i*32,650,32,32)});r.fillStyle='rgb(0,220,0)';r.fillRect(884,650,32,32);
 const T=(q,srgb)=>{const t=new THREE.CanvasTexture(q);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const m=new THREE.MeshStandardMaterial({map:T(c,1),roughnessMap:T(cr),roughness:1,metalness:0,envMapIntensity:1.1,emissive:new THREE.Color(.34,.31,.25),emissiveMap:T(ce,1),emissiveIntensity:.15});
 m.userData.faro='p';FAROMATS.add(m);if(typeof REFLEJAN!=='undefined')REFLEJAN.add(m);return VT.mats[tipo]=m}
function vtGeo(){if(VT.geo)return VT.geo;const p=[],u=[],U=(a,b)=>[a/1024,1-b/1024];
 // cuadro con 4 esquinas en sentido antihorario visto desde fuera
 const q=(A,B,C,D,ua,ub,uc,ud)=>{p.push(...A,...B,...C,...A,...C,...D);u.push(...ua,...ub,...uc,...ua,...uc,...ud)};
 const li=k=>{const w=U(836+k*32,666);return[w,w,w,w]};
 const X0=-.11,X1=.11,xe=.103,Z=.028,z1=.021,Y0=.0065,Y1=.071,Y2=.077,in1=.004;   // in1: el frente se inclina hacia atrás
 for(const s of[1,-1]){const v0=s>0?0:320,a=[xe,Y0,s*Z],b=[X0+.005,Y0,s*Z],c=[X0+.005,Y1,s*Z],d=[xe-in1,Y1,s*Z],ua=U(0,v0+320),ub=U(1024,v0+320),uc=U(1024,v0),ud=U(0,v0);
  if(s>0)q(b,a,d,c,ub,ua,ud,uc);else q(a,b,c,d,ua,ub,uc,ud);
  // chaflán del techo
  const e=[X0+.008,Y2,s*z1],f=[xe-in1-.004,Y2,s*z1];if(s>0)q(c,d,f,e,...li(0));else q(d,c,e,f,...li(0));
  // esquinas del frente y de atrás
  const g=[X1,Y0,s*z1],h=[X1-in1-.001,Y1,s*z1],k0=s>0?0:400,k1=s>0?44:356;
  if(s>0)q(a,g,h,d,U(k0,1000),U(k1,1000),U(k1,640),U(k0,640));else q(g,a,d,h,U(k1,1000),U(k0,1000),U(k0,640),U(k1,640));
  const i=[X0,Y0,s*z1],j=[X0,Y1,s*z1],m0=s>0?810:410,m1=s>0?770:450;
  if(s>0)q(i,b,c,j,U(m1,1000),U(m0,1000),U(m0,640),U(m1,640));else q(b,i,j,c,U(m0,1000),U(m1,1000),U(m1,640),U(m0,640));
  // remates del techo en las esquinas
  if(s>0){q(d,h,f,f,...li(5));q(j,c,e,e,...li(0))}else{q(h,d,f,f,...li(5));q(c,j,e,e,...li(0))}}
 q([X1,Y0,z1],[X1,Y0,-z1],[X1-in1-.001,Y1,-z1],[X1-in1-.001,Y1,z1],U(44,1000),U(356,1000),U(356,640),U(44,640));
 q([X0,Y0,-z1],[X0,Y0,z1],[X0,Y1,z1],[X0,Y1,-z1],U(450,1000),U(770,1000),U(770,640),U(450,640));
 q([X1-in1-.001,Y1,z1],[X1-in1-.001,Y1,-z1],[xe-in1-.004,Y2,-z1],[xe-in1-.004,Y2,z1],...li(5));
 q([X0,Y1,-z1],[X0,Y1,z1],[X0+.008,Y2,z1],[X0+.008,Y2,-z1],...li(0));
 q([X0+.008,Y2,z1],[xe-in1-.004,Y2,z1],[xe-in1-.004,Y2,-z1],[X0+.008,Y2,-z1],...li(0));
 q([X0,Y0,-Z+.004],[X1-.004,Y0,-Z+.004],[X1-.004,Y0,Z-.004],[X0,Y0,Z-.004],...li(2));
 const L=[];{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();L.push(g)}
 const add=(g,k)=>{g=g.index?g.toNonIndexed():g;const w=U(836+k*32,666),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,w[0],w[1]);L.push(g)};
 const bx=(l,h,w,x,y,z,k)=>{const g=new THREE.BoxGeometry(l,h,w);g.translate(x,y,z);add(g,k)};
 bx(.05,.006,.034,-.03,.0795,0,0);bx(.034,.0045,.03,.045,.0788,0,1);bx(.01,.002,.012,.082,.078,0,1);bx(.012,.002,.012,.002,.078,0,1);   // aire acondicionado y trampillas
 for(const s of[1,-1]){bx(.002,.011,.0055,.111,.055,s*.0325,5);bx(.008,.0016,.0016,.107,.0615,s*.0305,5)}   // retrovisores
 if(typeof cm3Bus!=='function')for(const x of[.0605,-.067])for(const s of[1,-1]){const c=(r,w,z,k,n)=>{const g=new THREE.CylinderGeometry(r,r,w,n);g.rotateX(Math.PI/2);g.translate(x,.0115,s*z);add(g,k)};c(.0115,.008,.0246,2,18);c(.0066,.0084,.0247,3,12);c(.0026,.009,.0248,1,8)}
 VT.geo=mergeGeometries(L,false);
 const luz=(l)=>mergeGeometries(l.map(([w,h,x,y,z])=>{const g=new THREE.BoxGeometry(.0016,h,w);g.translate(x,y,z);return g}),false);
 VT.gF=luz([[.0085,.005,.1098,.0195,.0165],[.0085,.005,.1098,.0195,-.0165]]);VT.gP=luz([[.0045,.013,-.1102,.028,.0185],[.0045,.013,-.1102,.028,-.0185],[.004,.003,-.1085,.068,.017],[.004,.003,-.1085,.068,-.017]]);
 {const g=new THREE.PlaneGeometry(.0365,.0092);g.rotateY(Math.PI/2);g.rotateZ(.07);g.translate(.1068,.0645,0);VT.gL=g}
 {const a=new THREE.PlaneGeometry(.016,.0078);a.rotateY(-Math.PI/2);a.translate(-.1106,.0655,0);const b=new THREE.PlaneGeometry(.013,.0062);b.translate(.074,.0665,.0284);VT.gT=mergeGeometries([a,b],false)}
 return VT.geo}
function vtBus(){const g=new THREE.Group(),G=vtGeo(),M=(geo,m,n)=>{const o=new THREE.Mesh(geo,m);if(n)o.name=n;g.add(o);return o};M(G,vtMat(VT.k++%3===2?1:0));
 const FA=MV(0xfff6dc,.2),PI=MV(0xc83a2a,.3);if(!FA.userData.faro){FA.userData.faro='f';FA.emissive=new THREE.Color(0xfff2c0);PI.userData.faro='p';PI.emissive=new THREE.Color(0xff2a1a);FAROMATS.add(FA);FAROMATS.add(PI)}
 M(VT.gF,FA).userData.sinSombra=1;M(VT.gP,PI).userData.sinSombra=1;
 const f=new THREE.MeshBasicMaterial({map:vtLetrero('C1','CIRCULAR','CENTRO'),toneMapped:false}),t=new THREE.MeshBasicMaterial({map:vtLetrero('C1'),toneMapped:false});M(VT.gL,f).userData.sinSombra=1;M(VT.gT,t).userData.sinSombra=1;
 g.add(manchaSombra(.064,.24));g.add(hazFaros(.112,1.15));g.userData.vt={f,t};g.userData.tipo='bus';if(typeof cm3Bus==='function')cm3Bus(g,[.0605,-.067],.0288,false);return g}
// ---------- fin de vitrasa.js
