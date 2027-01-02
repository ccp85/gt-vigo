// ---------- A Panificadora (panificadora.js) ----------
// La antigua fábrica de pan de la Falperra (Manuel Gómez Román y Otto Werner, 1924; silos de 1931 y 1951), entre las rúas
// Falperra, Cachamuíña y Santiago, tal como está hoy: abandonada. Con Street View (2025-2026), la ortofoto del IGN,
// OpenStreetMap y la ficha 013 de vigoindustrial.com como referencia; toda la geometría y las texturas son propias. Zona 'puerto'.
// · Silos: cuatro cilindros de hormigón (22 m) con la sala de distribución octogonal, su terraza con balaustrada, el
//   edículo y el miradoiro redondo encima; y seis silos ovalados (1951) con la galería corrida de cubierta inclinada.
// · Bloque de la molienda, de seis plantas, con su torreta y la pasarela de celosía a los silos; en el este, las tres
//   tolvas sobre ménsulas de granito.
// · Edificio principal: azoteas de hormigón, la parte sin tejado con la chimenea de ladrillo desmochada y los muros en
//   ruina con los huecos vacíos; almacén de fariñas de cubierta plana (la que se inundaba para enfriarla).
// · Edificio de la rúa Falperra en sus cinco tramos, con ventanas industriales pareadas, locales cerrados y pintadas
//   inventadas; corredor cubierto de fibrocemento, tendejón en diente de sierra, muro de placas de Cachamuíña y maleza.
// · Ladera entre la Rúa de Santiago y la Praza do Rei: maleza sobre un muro de contención de granito, en lugar de los
//   bloques genéricos y las explanadas blancas; barandilla roja en el borde de la plaza con sus bancos y papelera, la
//   casita del final de la cuesta y restos de una casa. Su suelo es pisable (entra como suelo del juego).
// Los contornos salen de la ortofoto, pasados al juego con el ajuste de castro_osm.json corregido (-0,20; -0,24) para esta manzana.
// window.__PAN_OFF=true (o ?panificadora=0) lo deja como antes; estado en window.__PAN.
const PAN={hecha:0,off:/[?&]panificadora=0/.test(location.search)};window.__PAN=PAN;
function panChk(){if(PAN.off||window.__PAN_OFF||!MAPA||!MI)return;const n=performance.now();if(n-(PAN.t||0)<700)return;PAN.t=n;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);if(!z)return;
 // si la zona se descarga al alejarse y vuelve a cargarse, hay que montarlo otra vez en la nueva
 if(PAN.hecha){if(!PAN.root||PAN.root===z.root)return;PAN.hecha=0;PAN.esp=0;PAN.G=null}
 if(sueloRap(84.06,21.86)==null||sueloRap(83.5,22.6)==null||sueloRap(84.1,23)==null)return;
 let k=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;k++;if(o.geometry.boundsTree)nb++});if(!k||nb<k*.8&&(PAN.esp=(PAN.esp||0)+1)<60)return;
 PAN.hecha=1;const r=PAN.root=z.root;setTimeout(async ()=>{if(!r.parent){PAN.hecha=0;return}try{await tzMonta(()=>panCrea(r))}catch(e){console.warn('panificadora',e);PAN.err=String(e)+' '+String(e.stack).slice(0,600)}},600)}
async function panCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='panificadora';
 const K=.0139,m=v=>v*K,VM=.0185;// 1 m = .0139 en horizontal; en vertical, a la escala de las plantas de alrededor
 const gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let s=4127;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 // ---- texturas
 const lienzo=(w,h,f,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const ruido=(x,W,H,n,a=.3)=>{for(let i=0;i<n;i++){const g=rn()<.5?20:250;x.fillStyle=`rgba(${g},${g},${g},${rn()*a})`;x.fillRect(rn()*W,rn()*H,1+rn()*2,1+rn()*2)}};
 const manchas=(x,W,H,n,c,r0,r1,a)=>{for(let i=0;i<n;i++){const px=rn()*W,py=rn()*H,r=r0+rn()*(r1-r0),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${c},${rn()*a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}};
 await tzCede();const churretes=(x,W,H,n,a,y0=0)=>{for(let i=0;i<n;i++){const px=rn()*W,w=1+rn()*5,l=H*(.15+rn()*.6),g=x.createLinearGradient(0,y0,0,y0+l);g.addColorStop(0,`rgba(38,34,28,${a*(.4+rn()*.6)})`);g.addColorStop(1,'rgba(38,34,28,0)');x.fillStyle=g;x.fillRect(px,y0,w,l)}};
 const sillar=(x,X,Y,W,H,hh,base=[158,152,139])=>{x.fillStyle='#6d685d';x.fillRect(X,Y,W,H);let j=0;for(let y=Y;y<Y+H-1;y+=hh,j++){let i=X-(j%2)*hh;while(i<X+W){const w=hh*(1.7+rn()*.9),v=(rn()-.5)*26,a=Math.max(X,i),b=Math.min(X+W,i+w);x.fillStyle=`rgb(${base[0]+v|0},${base[1]+v|0},${base[2]+v|0})`;if(b-a>1)x.fillRect(a+.5,y+.5,b-a-1,hh-1);i+=w}}};
 // ventana industrial de cuarterones, con cristales rotos y persianas de lamas
 const vent=(x,X,Y,W,H,nx,ny,rota=.3)=>{x.fillStyle='#23272a';x.fillRect(X,Y,W,H);const cw=W/nx,ch=H/ny;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const r=rn();if(r<rota)x.fillStyle='#14171a';else{const v=95+rn()*75|0;x.fillStyle=`rgb(${v},${v+7},${v+9})`}x.fillRect(X+i*cw+1,Y+j*ch+1,cw-2,ch-2)}
  x.strokeStyle='#5a5a54';x.lineWidth=1.5;for(let i=0;i<=nx;i++){x.beginPath();x.moveTo(X+i*cw,Y);x.lineTo(X+i*cw,Y+H);x.stroke()}for(let j=0;j<=ny;j++){x.beginPath();x.moveTo(X,Y+j*ch);x.lineTo(X+W,Y+j*ch);x.stroke()}};
 // hormigón de los silos: anillos del encofrado deslizante y churretes
 await tzCede();const tSILO=lienzo(512,1024,(x,W,H)=>{x.fillStyle='#b5ac9a';x.fillRect(0,0,W,H);for(let y=0;y<H;y+=22){const v=(rn()-.5)*14;x.fillStyle=`rgba(${v>0?255:40},${v>0?250:36},${v>0?235:30},${Math.abs(v)/90})`;x.fillRect(0,y,W,22);x.fillStyle='rgba(70,62,50,.22)';x.fillRect(0,y,W,1.5)}
  manchas(x,W,H,50,'96,86,70',20,110,.3);manchas(x,W,H,30,'214,206,190',20,90,.35);churretes(x,W,H,90,.4);const g=x.createLinearGradient(0,H*.86,0,H);g.addColorStop(0,'rgba(60,64,44,0)');g.addColorStop(1,'rgba(54,60,38,.55)');x.fillStyle=g;x.fillRect(0,H*.86,W,H*.14);ruido(x,W,H,16000,.13)});
 const tHOR=lienzo(256,256,(x,W,H)=>{x.fillStyle='#aaa292';x.fillRect(0,0,W,H);manchas(x,W,H,26,'100,92,78',12,60,.26);manchas(x,W,H,16,'206,198,184',10,50,.3);churretes(x,W,H,30,.32);ruido(x,W,H,7000,.16)});
 // cara de la sala de distribución: bloque encalado, ventana grande de cuarterones
 await tzCede();const tCAB=lienzo(256,256,(x,W,H)=>{x.fillStyle='#c4bcaa';x.fillRect(0,0,W,H);for(let j=0;j<20;j++)for(let i=0;i<13;i++){const v=(rn()-.5)*20;x.fillStyle=`rgb(${197+v|0},${190+v|0},${174+v|0})`;x.fillRect(i*20-(j%2)*10+.7,j*12.8+.7,18.6,11.4)}
  churretes(x,W,H,24,.35);x.fillStyle='#8f8778';x.fillRect(84,64,88,122);vent(x,90,70,76,110,5,6,.55);x.fillStyle='#948c7d';x.fillRect(0,0,W,12);x.fillRect(0,H-14,W,14);ruido(x,W,H,5000,.14)});
 const tGAL=lienzo(512,64,(x,W,H)=>{x.fillStyle='#a8a08f';x.fillRect(0,0,W,H);churretes(x,W,H,40,.3);for(let i=0;i<3;i++)vent(x,56+i*170,20,84,24,8,2,.7);x.fillStyle='rgba(150,96,50,.55)';x.fillRect(0,56,W,4);ruido(x,W,H,3000,.16)});
 // bloque de la molienda: revoco sucio, huecos pequeños casi todos sin carpintería (2 vanos x 2 plantas)
 const tBLO=lienzo(512,512,(x,W,H)=>{x.fillStyle='#a69c8b';x.fillRect(0,0,W,H);manchas(x,W,H,60,'92,84,72',14,90,.3);manchas(x,W,H,34,'198,188,170',14,70,.4);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const X=i*128+40,Y=j*256+66;x.fillStyle='#8b8272';x.fillRect(X-6,Y-8,60,8);x.fillRect(X-6,Y+104,60,9);x.fillStyle='#15171a';x.fillRect(X,Y,48,104);const q=rn();if(q<.4)vent(x,X,Y,48,104,3,5,.6);else if(q<.6){x.fillStyle='#6d4a38';x.fillRect(X,Y,22,104)}x.save();x.beginPath();x.rect(X-4,Y+112,58,130);x.clip();x.translate(X-4,0);churretes(x,58,300,8,.5,Y+112);x.restore()}
  x.fillStyle='rgba(60,54,44,.35)';x.fillRect(0,0,W,4);x.fillRect(0,256,W,4);ruido(x,W,H,14000,.16)});
 // edificio principal: sillería abajo y revoco arriba, ventanas altas
 await tzCede();const tMAI=lienzo(512,256,(x,W,H)=>{sillar(x,0,0,W,H,21,[164,154,136]);manchas(x,W,H,30,'60,54,44',14,70,.35);for(let i=0;i<4;i++){const X=i*128+34;x.fillStyle='#a49a87';x.fillRect(X-7,46,74,150);vent(x,X,54,60,134,4,7,.55)}churretes(x,W,H,40,.35);x.fillStyle='#8d8474';x.fillRect(0,0,W,10);ruido(x,W,H,8000,.15)});
 // muros en ruina: los huecos son agujeros de verdad
 const tRUI=lienzo(512,256,(x,W,H)=>{sillar(x,0,0,W,H,21,[156,146,128]);manchas(x,W,H,40,'76,72,56',14,80,.32);manchas(x,W,H,20,'84,98,54',10,50,.4);churretes(x,W,H,50,.4);ruido(x,W,H,8000,.16);for(let i=0;i<4;i++){const X=i*128+34;x.fillStyle='#8d836f';x.fillRect(X-7,46,74,152);x.clearRect(X,54,60,136)}
  x.globalCompositeOperation='destination-out';for(let i=0;i<W;i+=16){x.fillRect(i,0,16,rn()*rn()*26)}x.globalCompositeOperation='source-over'},true);
 // Falperra: tres franjas (de arriba abajo) de sillería: ventanas pareadas con guardapolvo, ventanal ancho y locales
 await tzCede();const tFA=lienzo(1024,256,(x,W,H)=>{sillar(x,0,0,W,H,28);for(let i=0;i<4;i++){const X=i*256+48;x.fillStyle='#7d776a';x.fillRect(X-10,40,180,13);x.fillStyle='rgba(20,18,15,.4)';x.fillRect(X-6,53,172,8);for(const d of[0,92]){vent(x,X+d,60,68,140,3,6,.4);if(rn()<.5){x.fillStyle='#33363a';for(let k=0;k<5;k++)x.fillRect(X+d+2,152+k*9,64,6)}}}
  churretes(x,W,H,90,.45);manchas(x,W,H,40,'50,46,38',20,90,.35);ruido(x,W,H,12000,.15)});
 const tFB=lienzo(1024,256,(x,W,H)=>{sillar(x,0,0,W,H,28);for(let i=0;i<4;i++){const X=i*256+26;x.fillStyle='#857e70';x.fillRect(X-8,44,220,150);if(i===2){x.fillStyle='#c9ced2';x.fillRect(X,52,204,134);x.fillStyle='rgba(120,130,140,.5)';x.fillRect(X+60,52,3,134);x.fillRect(X+130,52,3,134)}else vent(x,X,52,204,134,6,3,.12)}
  x.strokeStyle='#22211e';x.lineWidth=3;x.beginPath();x.moveTo(0,228);for(let i=0;i<=16;i++)x.lineTo(i*64,226+Math.sin(i*1.963)*4);x.stroke();churretes(x,W,H,70,.4);manchas(x,W,H,30,'50,46,38',20,90,.35);ruido(x,W,H,12000,.15)});
 await tzCede();const tFC=lienzo(1024,384,(x,W,H)=>{sillar(x,0,0,W,H,28);const CO=['#7b5ea7','#e8e4d8','#2f7fb8','#d9a22f','#c94f5c','#4d9a72'];
  for(let i=0;i<4;i++){const X=i*256+30,w=196;if(i===1){x.fillStyle='#2b3034';x.fillRect(X,50,w,334);x.fillStyle='#59636a';x.fillRect(X+8,60,w-16,50);for(let k=0;k<11;k++){x.fillStyle=['#d8d3c4','#c8553d','#e9e6dd','#33658a','#1d1d1f','#e0b13a'][k%6];x.fillRect(X+10+(k%4)*46+rn()*5,120+(k/4|0)*66+rn()*6,40,56)}}
   else{x.fillStyle='#a7a79f';x.fillRect(X,50,w,334);x.fillStyle='rgba(60,60,58,.5)';for(let y=56;y<384;y+=12)x.fillRect(X,y,w,2.5)}
   // pintadas inventadas: formas de colores, sin letras
   if(i!==1){x.save();x.beginPath();x.rect(X-18,150,w+36,226);x.clip();const c=CO[rn()*6|0],c2=CO[rn()*6|0],c3=CO[rn()*6|0];x.lineJoin='round';
    if(i===0){x.fillStyle=c;x.globalAlpha=.85;x.beginPath();for(let k=0;k<=24;k++){const a=k/24*6.283,q=1+Math.sin(a*5+1)*.18+rn()*.08;x.lineTo(X+98+Math.cos(a)*112*q,262+Math.sin(a)*70*q)}x.fill();x.globalAlpha=1;for(let k=0;k<4;k++){const px=X+18+k*52,an=26+rn()*16,al=58+rn()*34,gi=(rn()-.5)*.5;x.save();x.translate(px,262+(rn()-.5)*22);x.rotate(gi);x.beginPath();x.moveTo(-an,al*.8);x.quadraticCurveTo(-an*1.3,-al*.2,-an*.4,-al*.7);x.lineTo(an*.9,-al*.55);x.quadraticCurveTo(an*.1,-al*.1,an*1.1,al*.25);x.lineTo(an*.5,al*.85);x.closePath();x.fillStyle=k%2?c2:c3;x.fill();x.strokeStyle='#17181c';x.lineWidth=6;x.stroke();x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=2.5;x.beginPath();x.moveTo(-an*.6,-al*.4);x.lineTo(an*.1,-al*.45);x.stroke();x.restore()}}
    else if(i===2){for(let k=0;k<3;k++){x.strokeStyle=k%2?'#1b1c20':c;x.lineWidth=5+rn()*4;x.beginPath();let px=X+6+rn()*20,py=226+k*48;x.moveTo(px,py);for(let q=0;q<5;q++){const nx=px+30+rn()*14,ny=226+k*44+(rn()-.5)*54;x.bezierCurveTo(px+26,py-44,nx-34,ny+40,nx,ny);px=nx;py=ny}x.stroke()}}
    else{x.fillStyle=c2;x.fillRect(X-18,176,w+36,200);for(let k=0;k<5;k++){x.fillStyle=[c,c3,'#e8e4d8'][k%3];x.beginPath();x.moveTo(X-18+k*50,376);x.quadraticCurveTo(X+10+k*46,190+rn()*60,X+60+k*50,250+rn()*60);x.lineTo(X+70+k*50,376);x.fill()}x.fillStyle='#e0b13a';x.beginPath();x.arc(X+150,222,24,0,7);x.fill()}
    x.restore()}}
  x.fillStyle='#857e70';x.fillRect(0,30,W,10);churretes(x,W,H,60,.35);const g=x.createLinearGradient(0,H-60,0,H);g.addColorStop(0,'rgba(40,36,30,0)');g.addColorStop(1,'rgba(40,36,30,.45)');x.fillStyle=g;x.fillRect(0,H-60,W,60);ruido(x,W,H,14000,.14)});
 // torre de la Falperra: ventanales verticales de arriba abajo entre pilastras claras
 await tzCede();const tFT=lienzo(512,512,(x,W,H)=>{x.fillStyle='#c3bba9';x.fillRect(0,0,W,H);for(let i=0;i<4;i++){const X=i*128+36;x.fillStyle='#8a8375';x.fillRect(X-6,36,68,440);vent(x,X,42,56,428,3,22,.35);x.fillStyle='#8f8878';for(let k=1;k<4;k++)x.fillRect(X-6,36+k*110,68,14)}churretes(x,W,H,60,.35);manchas(x,W,H,20,'80,72,60',20,80,.3);ruido(x,W,H,9000,.14)});
 const tSIL=lienzo(256,256,(x,W,H)=>{sillar(x,0,0,W,H,25.6);manchas(x,W,H,30,'62,70,40',10,60,.4);churretes(x,W,H,30,.35);ruido(x,W,H,6000,.18)});
 const tPLA=lienzo(256,128,(x,W,H)=>{x.fillStyle='#a49d8f';x.fillRect(0,0,W,H);x.fillStyle='#8b8477';for(const i of[0,128])x.fillRect(i,0,9,H);x.fillRect(0,0,W,7);churretes(x,W,H,40,.5);manchas(x,W,H,20,'70,74,44',10,50,.4);ruido(x,W,H,4000,.18)});
 await tzCede();const tTEJ=lienzo(256,256,(x,W,H)=>{x.fillStyle='#9c5b3b';x.fillRect(0,0,W,H);for(let j=0;j<16;j++)for(let i=0;i<13;i++){const v=(rn()-.5)*46;x.fillStyle=`rgb(${172+v|0},${106+v*.8|0},${72+v*.6|0})`;x.fillRect(i*20-(j%2)*10+.8,j*16+1,18.4,14)}manchas(x,W,H,24,'70,72,50',10,54,.5);manchas(x,W,H,10,'40,34,28',8,30,.5);ruido(x,W,H,5000,.15)});
 const tFIB=lienzo(256,256,(x,W,H)=>{for(let i=0;i<32;i++){const g=x.createLinearGradient(i*8,0,i*8+8,0);g.addColorStop(0,'#77766f');g.addColorStop(.5,'#a3a199');g.addColorStop(1,'#77766f');x.fillStyle=g;x.fillRect(i*8,0,8,H)}for(let y=0;y<H;y+=64){x.fillStyle='rgba(40,40,36,.4)';x.fillRect(0,y,W,2)}manchas(x,W,H,26,'84,86,66',8,46,.3);manchas(x,W,H,10,'150,92,56',8,40,.35);ruido(x,W,H,6000,.15)});
 await tzCede();const tAZO=lienzo(512,512,(x,W,H)=>{x.fillStyle='#a19a8c';x.fillRect(0,0,W,H);manchas(x,W,H,40,'98,100,76',14,70,.3);manchas(x,W,H,34,'82,76,66',14,80,.3);manchas(x,W,H,20,'204,196,180',20,80,.4);ruido(x,W,H,16000,.2)});
 const tAGU=lienzo(512,512,(x,W,H)=>{x.fillStyle='#5c5a54';x.fillRect(0,0,W,H);manchas(x,W,H,50,'34,34,32',20,110,.6);manchas(x,W,H,18,'150,142,128',20,80,.5);manchas(x,W,H,24,'70,80,48',14,60,.4);ruido(x,W,H,14000,.18)});
 const tMAL=lienzo(512,512,(x,W,H)=>{x.fillStyle='#6f7a45';x.fillRect(0,0,W,H);manchas(x,W,H,40,'142,120,84',20,90,.6);manchas(x,W,H,50,'62,84,38',16,80,.6);for(let i=0;i<16000;i++){const q=rn();x.fillStyle=q<.45?`rgba(46,70,28,${rn()*.45})`:q<.85?`rgba(150,166,88,${rn()*.4})`:`rgba(186,166,116,${rn()*.4})`;x.fillRect(rn()*W,rn()*H,1.2,2+rn()*5)}});
 await tzCede();const tCAS=lienzo(512,512,(x,W,H)=>{x.fillStyle='#8a7a66';x.fillRect(0,0,W,H);for(let i=0;i<2600;i++){const v=(rn()-.5)*60,q=rn();x.fillStyle=q<.5?`rgb(${150+v|0},${138+v|0},${120+v|0})`:q<.8?`rgb(${158+v|0},${92+v*.7|0},${62+v*.5|0})`:`rgb(${84+v*.6|0},${72+v*.5|0},${54+v*.4|0})`;x.save();x.translate(rn()*W,rn()*H);x.rotate(rn()*6);x.fillRect(0,0,3+rn()*14,2+rn()*7);x.restore()}manchas(x,W,H,24,'72,90,40',14,60,.55)});
 const tLAD=lienzo(128,256,(x,W,H)=>{x.fillStyle='#8c7f6e';x.fillRect(0,0,W,H);for(let j=0;j<32;j++)for(let i=0;i<7;i++){const v=(rn()-.5)*50;x.fillStyle=`rgb(${156+v|0},${88+v*.7|0},${64+v*.5|0})`;x.fillRect(i*21-(j%2)*10+.8,j*8+.8,19.4,6.4)}churretes(x,W,H,16,.5);ruido(x,W,H,2000,.2)});
 // hiedra: hojas sueltas sobre transparente
 await tzCede();const tHIE=lienzo(256,256,(x,W,H)=>{x.clearRect(0,0,W,H);const hoja=(px,py)=>{const v=rn()*46,r=2.5+rn()*4;x.fillStyle=`rgb(${58+v|0},${78+v|0},${40+v*.5|0})`;x.beginPath();x.ellipse(px,py,r,r*.65,rn()*3,0,7);x.fill()};for(let k=0;k<11;k++){let px=W*(.12+.076*k);const al=H*(k%3===1?.75+rn()*.2:.2+rn()*.42),n=al/2.1|0;for(let i=0;i<n;i++){px+=(rn()-.5)*7;const t=i/n;for(let j=0;j<3-2*t;j++)hoja(px+(rn()+rn()-1)*24*(1-t*.7),H-t*al)}}},false);
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.92},o)),W=0xffffff,DS=THREE.DoubleSide;
 const po=n=>({polygonOffset:true,polygonOffsetFactor:n,polygonOffsetUnits:n});
 const SILO=M(W,{map:tSILO}),HOR=M(W,{map:tHOR}),CAB=M(W,{map:tCAB}),GAL=M(W,{map:tGAL}),BLO=M(W,{map:tBLO}),MAI=M(W,{map:tMAI}),RUI=M(W,{map:tRUI,alphaTest:.5,side:DS}),FA=M(W,{map:tFA}),FB=M(W,{map:tFB}),FC=M(W,{map:tFC}),FT=M(W,{map:tFT}),
  SIL=M(W,{map:tSIL}),PLA=M(W,{map:tPLA}),TEJ=M(W,{map:tTEJ}),FIB=M(W,{map:tFIB}),AZO=M(W,{map:tAZO}),AGU=M(W,{map:tAGU,roughness:.45}),MAL=M(W,Object.assign({map:tMAL},po(-3))),CAS=M(W,Object.assign({map:tCAS},po(-3))),LAD=M(W,{map:tLAD}),
  HIE=M(W,{map:tHIE,alphaTest:.5,side:DS}),CORN=M(0x978f80),GRA=M(0x9b9485),NEG=M(0x4a443c,{metalness:.35,roughness:.7}),OXI=M(0x7b4a30,{roughness:.95}),OSC=M(0x17191b),MAD=M(0x5c4838),MAT1=M(0x48622c,{flatShading:true}),MAT2=M(0x647c3a,{flatShading:true});
 // ---- piezas
 await tzCede();const PARTS=new Map(),SOLID=new Map(),RAW=new Map(),RAWS=new Map();
 const prep=(g,uv)=>{g=g.index?g.toNonIndexed():g.clone();if(!uv&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,sol=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const Q=sol?SOLID:PARTS;if(!Q.has(mat))Q.set(mat,[]);Q.get(mat).push(g)};
 const raw=(mat,p,u,sol)=>{const Q=sol?RAWS:RAW;if(!Q.has(mat))Q.set(mat,{p:[],u:[]});const R=Q.get(mat);R.p.push(...p);R.u.push(...u)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,n=8,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o);
 await tzCede();const caja=(a,b,c,esc=m(4))=>{const g=cub(a,b,c),u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++){const w=Math.abs(n.getX(i))>.5?c:a,h=Math.abs(n.getY(i))>.5?c:b*K/VM;u.setXY(i,u.getX(i)*w/esc,u.getY(i)*h/esc)}return g};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
 const cen=P=>{let x=0,z=0;for(const p of P){x+=p[0];z+=p[1]}return[x/P.length,z/P.length]};
 const outN=(P,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];if(dentroP(P,(a[0]+b[0])/2+n[0]*.003,(a[1]+b[1])/2+n[1]*.003))n=[-n[0],-n[1]];return n};
 const quad=(mat,A,B,C,D,uv,sol,no)=>{if(no){const e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];if(n[0]*no[0]+n[1]*no[1]+n[2]*no[2]<0){[B,D]=[D,B];uv=[uv[0],uv[1],uv[6],uv[7],uv[4],uv[5],uv[2],uv[3]]}}
  raw(mat,[...A,...B,...C,...A,...C,...D],[uv[0],uv[1],uv[2],uv[3],uv[4],uv[5],uv[0],uv[1],uv[4],uv[5],uv[6],uv[7]],sol)};
 // pared vertical a-b, por trozos de ~3 m que siguen el terreno; franjas [mat, alto (0 = hasta el suelo), metros por vuelta de textura, alto de la textura]
 await tzCede();const pared=(P,a,b,yt,fr,sol=true,ymin=null)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4)return;const no=outN(P,a,b),N=[no[0],0,no[1]],n=Math.max(1,Math.round(L/m(3)));let y1=yt;
  for(const[mat,h,mu,hv]of fr){const V=Math.max(1,Math.round(L/m(mu))),U=L<m(mu)*.75?L/m(mu):V,y0=h?y1-h:null;for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];
    const ga=ymin??gy(p[0]+no[0]*.004,p[1]+no[1]*.004)-.012,gb=ymin??gy(q[0]+no[0]*.004,q[1]+no[1]*.004)-.012,ya=y0==null?ga:Math.max(y0,ga),yb=y0==null?gb:Math.max(y0,gb);if(ya>=y1&&yb>=y1)continue;const A=Math.min(ya,y1),B=Math.min(yb,y1);
    quad(mat,[p[0],A,p[1]],[q[0],B,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],[U*k/n,1-(y1-A)/hv,U*(k+1)/n,1-(y1-B)/hv,U*(k+1)/n,1,U*k/n,1],sol,N)}
   if(y0==null)break;y1=y0}};
 await tzCede();const paredes=(P,yt,fr,sol=true,ymin=null,salta=[])=>{for(let i=0;i<P.length;i++)if(!salta.includes(i))pared(P,P[i],P[(i+1)%P.length],yt,typeof fr==='function'?fr(i):fr,sol,ymin)};
 const tapa=(P,y,mat,esc,sol=true)=>{const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){u.setXY(i,p.getX(i)/esc,p.getZ(i)/esc);p.setY(i,y)}add(g,mat,0,0,0,0,sol)};
 const barra=(A,B,r,mat,n=5)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d);if(L<1e-6)return;const g=cil(r,r,L,n);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(d[0]/L,d[1]/L,d[2]/L)));add(g,mat,...A)};
 // remate corrido (cornisa o peto) alrededor de un polígono
 await tzCede();const corona=(P,y,h,w,mat,sol=false,vuela=0,salta=[])=>{for(let i=0;i<P.length;i++){if(salta.includes(i))continue;const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),[nx,nz]=outN(P,a,b),e=vuela-w/2;add(mat.map?caja(L+vuela*2,h,w):cub(L+vuela*2,h,w),mat,(a[0]+b[0])/2+nx*e,y+h/2,(a[1]+b[1])/2+nz*e,-Math.atan2(b[1]-a[1],b[0]-a[0]),sol)}};
 // tejado a dos aguas (o a cuatro, con ret>0) sobre un cuadrilátero P con los lados largos P0-P1 y P3-P2
 const tejado=(P,y,h,mat,esc,ret=0,vu=m(.5))=>{const c=cen(P),Q=P.map(p=>{const dx=p[0]-c[0],dz=p[1]-c[1],d=Math.hypot(dx,dz);return[p[0]+dx/d*vu,p[1]+dz/d*vu]}),mi=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let e=mi(Q[0],Q[3]),f=mi(Q[1],Q[2]);const dl=[f[0]-e[0],f[1]-e[1]],Lc=Math.hypot(...dl);
  if(ret){const r=Math.min(ret/Lc,.45);[e,f]=[[e[0]+dl[0]*r,e[1]+dl[1]*r],[f[0]-dl[0]*r,f[1]-dl[1]*r]]}const V=(p,q)=>[p[0],q,p[1]],E=V(e,y+h),F=V(f,y+h),w=Math.hypot(Q[0][0]-Q[3][0],Q[0][1]-Q[3][1])/2/esc,l=Lc/esc,up=[0,1,0];
  quad(mat,V(Q[0],y),V(Q[1],y),F,E,[0,0,l,0,l-ret/esc,w,ret/esc,w],true,up);quad(mat,V(Q[3],y),V(Q[2],y),F,E,[0,0,l,0,l-ret/esc,w,ret/esc,w],true,up);
  const hp=ret?mat:HOR,q1=[Q[0][0]-Q[1][0],0,Q[0][1]-Q[1][1]];for(const[a,b,t,s_]of[[Q[0],Q[3],E,1],[Q[1],Q[2],F,-1]])quad(hp,V(a,y),V(b,y),t,t,[0,0,w*2,0,w,w,w,w],true,ret?up:[q1[0]*s_,0,q1[2]*s_])};
 // suelo de maleza o cascotes pegado al terreno
 await tzCede();const manto=(P,mat,esc,dy=.003,paso=.02)=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const mem=new Map(),h=(i,j)=>{const k=i*1e4+j;if(!mem.has(k))mem.set(k,gy(x0+i*paso,z0+j*paso)+dy);return mem.get(k)};
  for(let j=0;j<(z1-z0)/paso;j++)for(let i=0;i<(x1-x0)/paso;i++){const x=x0+i*paso,z=z0+j*paso;if(!dentroP(P,x+paso/2,z+paso/2))continue;quad(mat,[x,h(i,j),z],[x,h(i,j+1),z+paso],[x+paso,h(i+1,j+1),z+paso],[x+paso,h(i+1,j),z],[x/esc,z/esc,x/esc,(z+paso)/esc,(x+paso)/esc,(z+paso)/esc,(x+paso)/esc,z/esc],false,[0,1,0])}};
 const mata=(x,z,r,y=null)=>{const yy=y??gy(x,z);const g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=Math.sin(p.getX(i)*911+p.getZ(i)*577+p.getY(i)*313+x*71)*.16+1;p.setXYZ(i,p.getX(i)*q,p.getY(i)*q*.85,p.getZ(i)*q)}g.computeVertexNormals();add(g,rn()<.5?MAT1:MAT2,x,yy+r*.4,z,rn()*6)};
 await tzCede();const hiedra=(a,b,y0,y1,no,d=.004)=>{const p=[a[0]+no[0]*d,a[1]+no[1]*d],q=[b[0]+no[0]*d,b[1]+no[1]*d];quad(HIE,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],[0,0,1,0,1,1,0,1],false,[no[0],0,no[1]])};

 // ---- contornos (ortofoto → juego)
 const BT=[[83.7485,22.0628],[84.2531,22.0884],[84.2628,22.2061],[83.7247,22.1876]],BL=[[83.9536,22.0325],[83.9947,22.0353],[83.9834,22.1039],[83.9423,22.1011]],
  MA=[[83.7294,22.188],[83.9746,22.197],[83.9322,22.502],[83.6979,22.497]],MB=[[83.6978,22.497],[83.9321,22.502],[83.8853,22.7895],[83.646,22.793]],MC=[[83.6459,22.793],[83.8852,22.7895],[83.8719,22.876],[84.0144,22.8781],[83.9967,22.9526],[83.6258,22.964]],
  UN=[[[83.9735,22.2072],[84.1326,22.2163],[84.1251,22.262],[83.9684,22.259]],[[83.9407,22.4442],[84.0919,22.4488],[84.0828,22.4948],[83.9335,22.4934]]],AL=[[84.1294,22.202],[84.2907,22.208],[84.1711,22.9448],[83.9975,23.0447]],
  F=[[[83.5505,21.7901],[83.7008,21.8147],[83.6157,22.2404],[83.4699,22.242]],[[83.4699,22.242],[83.5966,22.2435],[83.5715,22.483],[83.4354,22.4798]],[[83.4354,22.4798],[83.5715,22.483],[83.5499,22.7092],[83.4001,22.7192]],[[83.4001,22.7192],[83.5499,22.7092],[83.4774,23.1734],[83.3325,23.1614]],[[83.3325,23.1614],[83.4497,23.1694],[83.4285,23.3128],[83.4568,23.3797],[83.341,23.4495],[83.3006,23.4211]]],
  CO=[[83.657,22.1096],[83.7204,22.1088],[83.6368,22.9049],[83.5355,22.8907]],TA=[[83.5303,23.1689],[83.947,22.9766],[83.9926,23.0535],[83.5749,23.284]],
  PA=[[83.9587,21.5899],[84.2846,21.6163],[84.2271,22.1118],[84.2929,22.2648],[84.2606,22.4768],[84.4556,22.7201],[84.3717,22.7815],[84.3954,22.8445],[83.9683,23.0734],[83.4568,23.3797],[83.341,23.4495],[83.28,23.4211],[83.31,23.16],[83.375,22.72],[83.41,22.48],[83.445,22.24],[83.535,21.79],[83.71,21.808],[83.86,21.83]];
 // ladera de la Praza do Rei (LD: superficie; LQ: donde se quitan bloques)
 await tzCede();const LD=[[84.502,21.45],[84.63,21.45],[84.64,21.02],[84.727,21.02],[84.727,22.24],[84.722,22.33],[84.655,22.35],[84.6,22.43],[84.545,22.42],[84.48,22.28],[84.458,22.15],[84.478,22.0],[84.492,21.85],[84.5,21.65]],
  LQ=[[84.48,21.47],[84.74,21.47],[84.74,22.26],[84.66,22.3],[84.58,22.3],[84.47,22.28],[84.44,22.15]];
 // ---- fuera los bloques del catastro de la finca (por encima del suelo)
 await tzCede();{const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let n=0;await tzCede();root.updateMatrixWorld(true);
  await tzCede();await tzPara(root,o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<83.2||bb.min.x>84.75||bb.max.z<21.5||bb.min.z>23.5)return;
   let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(o.matrixWorld);const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3;
    if((dentroP(PA,x,z)||dentroP(LQ,x,z))&&Math.max(a.y,b.y,c.y)>gy(x,z)+.004){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;n+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});await tzCede();PAN.oc=n;
  const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),wv=new THREE.Vector3();let k=0;
  await tzCede();await tzPara(root,o=>{if(!o.isInstancedMesh||o.userData.arrB||o.count>20000)return;let ch=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,mm);mm.decompose(pp,q,sc);if(sc.x<=0)continue;wv.copy(pp).applyMatrix4(o.matrixWorld);if(wv.x<83.42||wv.x>84.73||wv.z<21.0||wv.z>23.4||!(dentroP(PA,wv.x,wv.z)||dentroP(LD,wv.x,wv.z)))continue;sc.setScalar(0);mm.compose(pp,q,sc);o.setMatrixAt(i,mm);ch=true;k++}if(ch)o.instanceMatrix.needsUpdate=true});await tzCede();PAN.inst=k}

 await tzCede();const S1=[84.0609,21.8622],S2=[84.1014,21.6393],AX=[.078,.997],AN=[.997,-.078],yS=gy(S1[0],S1[1]);await tzCede();PAN.y=yS;
 // ======================= silos de 1931: cuatro cilindros, sala octogonal y miradoiro =======================
 const pt=(C,u,v)=>[C[0]+AN[0]*u+AX[0]*v,C[1]+AN[1]*u+AX[1]*v],ryS=-Math.atan2(AN[1],AN[0]),R1=m(2.575),yB=yS+.405;
 const silo=(x,z,rx,rz,y1)=>{const y0=gy(x,z)-.03,g=cil(1,1,y1-y0,LT?18:30,true);g.scale(rx,1,rz);g.computeVertexNormals();const u=g.attributes.uv,dd=rn();for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*1+dd);add(g,SILO,x,(y0+y1)/2,z,ryS,true)};
 await tzCede();for(const a of[-1,1]){await tzCede();for(const b of[-1,1]){await tzCede();const p=pt(S1,a*m(2.75),b*m(2.75));silo(p[0],p[1],R1,R1,yB)}}
 await tzCede();add(cub(m(3),yB-yS,m(3)),OSC,S1[0],(yB+yS)/2,S1[1],ryS);
 const oct=r=>[[-1,-.52],[-.52,-1],[.52,-1],[1,-.52],[1,.52],[.52,1],[-.52,1],[-1,.52]].map(([u,v])=>pt(S1,u*r,v*r));
 const yC=yB+.088,O1=oct(m(5.75));await tzCede();tapa(oct(m(5.95)),yB+.0005,CORN,m(3),false);await tzCede();corona(O1,yB-.006,.009,m(.7),CORN,false,m(.3));
 await tzCede();{const sh=new THREE.Shape(O1.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(sh);await tzCede();g.rotateX(Math.PI/2);const p=g.attributes.position;await tzCede();for(let i=0;i<p.count;i++){await tzCede();p.setZ(i,-p.getZ(i));}await tzCede();add(new THREE.BufferGeometry().copy(g),OSC,0,yB-.005,0)}
 await tzCede();for(let i=0;i<8;i++){await tzCede();const a=O1[i],b=O1[(i+1)%8],no=outN(O1,a,b);quad(CAB,[a[0],yB,a[1]],[b[0],yB,b[1]],[b[0],yC,b[1]],[a[0],yC,a[1]],[0,0,1,0,1,1,0,1],true,[no[0],0,no[1]])}
 await tzCede();corona(O1,yC,.007,m(.8),CORN,false,m(.45));await tzCede();tapa(oct(m(6.1)),yC+.0068,AZO,m(6));
 // balaustrada de la terraza
 await tzCede();{const P=oct(m(5.95)),yt=yC+.007,h=.021;await tzCede();corona(P,yt+h,.004,m(.3),CORN,true);await tzCede();for(let i=0;i<8;i++){await tzCede();const a=P[i],b=P[(i+1)%8],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/m(.55));add(cub(m(.42),h+.006,m(.42)),CORN,a[0],yt+h/2+.003,a[1],ryS);await tzCede();for(let k=1;k<n;k++){await tzCede();add(cil(m(.07),m(.12),h,5),CORN,a[0]+(b[0]-a[0])*k/n,yt+h/2,a[1]+(b[1]-a[1])*k/n)}}}
 // edículo del montacargas, torreón del miradoiro con su barandilla, escalera de caracol y antena
 await tzCede();{const y0=yC+.007,h=.05,E=[[-3,-2],[2.6,-2],[2.6,2.4],[-3,2.4]].map(([u,v])=>pt(S1,m(u),m(v)));await tzCede();paredes(E,y0+h,[[HOR,h,4,.08]],true,y0);await tzCede();tapa(E,y0+h+.004,CORN,m(3));await tzCede();corona(E,y0+h,.005,m(.6),CORN,false,m(.35));
  await tzCede();for(let i=0;i<4;i++){await tzCede();const a=E[i],b=E[(i+1)%4],no=outN(E,a,b);await tzCede();for(const t of[.27,.73]){await tzCede();add(cub(m(1.35),h*.45,m(.1)),OSC,a[0]+(b[0]-a[0])*t+no[0]*m(.03),y0+h*.62,a[1]+(b[1]-a[1])*t+no[1]*m(.03),-Math.atan2(b[1]-a[1],b[0]-a[0]))}}
  await tzCede();const c=pt(S1,m(.4),m(.1)),Rm=m(1.75),yt=y0+h+.004,H=.062;await tzCede();add(cil(Rm,Rm,H,20),HOR,c[0],yt+H/2,c[1],0,true);await tzCede();add(cil(Rm*1.22,Rm*1.22,.005,20),CORN,c[0],yt+H+.0025,c[1]);
  await tzCede();{const p=pt(c,Rm*.98,0);await tzCede();add(cub(m(.12),.036,m(.8)),OSC,p[0],yt+.02,p[1],ryS)}
  await tzCede();const rr=Rm*1.15,yr=yt+H+.005;await tzCede();for(let i=0;i<14;i++){await tzCede();const a=i/14*6.283,a2=(i+1)/14*6.283,p=[c[0]+Math.cos(a)*rr,c[1]+Math.sin(a)*rr],q=[c[0]+Math.cos(a2)*rr,c[1]+Math.sin(a2)*rr];barra([p[0],yr,p[1]],[p[0],yr+.02,p[1]],m(.035),NEG,4);await tzCede();for(const h2 of[.01,.02]){await tzCede();barra([p[0],yr+h2,p[1]],[q[0],yr+h2,q[1]],m(.03),NEG,4)}}
  await tzCede();const e=pt(S1,-m(2.55),m(.1));await tzCede();barra([e[0],yt,e[1]],[e[0],yr+.02,e[1]],m(.07),NEG);await tzCede();for(let i=0;i<18;i++){await tzCede();const a=i*.62;add(cub(m(.85),.0022,m(.3)),NEG,e[0]+Math.cos(a)*m(.45),yt+i*.0037,e[1]+Math.sin(a)*m(.45),-a)}
  await tzCede();const an=pt(S1,-m(3.2),-m(1.2));await tzCede();barra([an[0],yt-.02,an[1]],[an[0],yr+.13,an[1]],m(.045),NEG,4);await tzCede();{const g=cil(m(.95),m(.95),.004,16),p=pt(S1,m(3.6),m(1.8));await tzCede();add(g,CORN,p[0],y0+h*.82,p[1]);await tzCede();barra([p[0],y0,p[1]],[p[0],y0+h*.82,p[1]],m(.1),CORN)}}
 // ======================= silos de 1951: seis ovalados y la galería de cubierta inclinada =======================
 await tzCede();{const RX=m(2.72),RZ=m(2.98),y1=yB+.018,dz=m(5.75);await tzCede();for(const a of[-1,1]){await tzCede();for(let b=-1;b<=1;b++){await tzCede();const p=pt(S2,a*m(2.62),b*dz);silo(p[0],p[1],RX,RZ,y1)}}await tzCede();add(cub(m(4.4),y1-yS,m(15)),OSC,S2[0],(y1+yS)/2,S2[1],ryS);
  const L=m(8.75),w0=m(5.3),w1=m(2.5),yk=y1+.034,yg=yk+.033,Q=(u,v)=>pt(S2,u,v),V=(p,y)=>[p[0],y,p[1]];
  // remate de los cilindros: faldón de hormigón, plano inclinado y galería con ventanas corridas
  const P0=[Q(-w0,-L),Q(w0,-L),Q(w0,L),Q(-w0,L)];await tzCede();paredes(P0,y1+.008,[[HOR,.014,5,.1]],true,y1-.006);await tzCede();{const sh=new THREE.Shape(P0.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(sh);await tzCede();g.rotateX(-Math.PI/2);const gi=g.toNonIndexed(),pp=gi.attributes.position;await tzCede();for(let i=0;i<pp.count;i+=3){await tzCede();const t=[pp.getX(i+1),pp.getZ(i+1)];pp.setX(i+1,pp.getX(i+2));pp.setZ(i+1,pp.getZ(i+2));pp.setX(i+2,t[0]);pp.setZ(i+2,t[1])}await tzCede();gi.computeVertexNormals();await tzCede();add(gi,HOR,0,y1-.0055,0)}
  await tzCede();for(const sg of[-1,1]){await tzCede();const no=[AN[0]*sg,.6,AN[1]*sg];quad(HOR,V(Q(w0*sg,-L),y1+.008),V(Q(w0*sg,L),y1+.008),V(Q(w1*sg,L),yk),V(Q(w1*sg,-L),yk),[0,0,4,0,4,.8,0,.8],true,no);
   quad(GAL,V(Q(w1*sg,-L),yk),V(Q(w1*sg,L),yk),V(Q(w1*sg,L),yg),V(Q(w1*sg,-L),yg),[0,0,1,0,1,1,0,1],true,[AN[0]*sg,0,AN[1]*sg]);
   const n2=[AX[0]*sg,0,AX[1]*sg];quad(HOR,V(Q(-w0,L*sg),y1+.008),V(Q(w0,L*sg),y1+.008),V(Q(w1,L*sg),yk),V(Q(-w1,L*sg),yk),[0,0,2,0,1.5,.8,.5,.8],true,n2);quad(HOR,V(Q(-w1,L*sg),yk),V(Q(w1,L*sg),yk),V(Q(w1,L*sg),yg),V(Q(-w1,L*sg),yg),[0,0,1,0,1,.6,0,.6],true,n2)}
  await tzCede();add(caja(w1*2+m(.9),.005,L*2+m(.8)),AZO,S2[0],yg+.0025,S2[1],ryS,true);
  // hiedra en la junta de los dos grupos y al pie
  await tzCede();for(const sg of[-1,1]){await tzCede();const c=[(S1[0]*1.05+S2[0]*.95)/2+AN[0]*sg*m(4.6),(S1[1]*1.12+S2[1]*.88)/2+AN[1]*sg*m(4.6)];hiedra([c[0]-AX[0]*m(1.5),c[1]-AX[1]*m(1.5)],[c[0]+AX[0]*m(1.5),c[1]+AX[1]*m(1.5)],yS-.03,yB-.03,[AN[0]*sg,AN[1]*sg],.006)}}

 // ======================= bloque de la molienda (seis plantas), torreta y pasarela =======================
 await tzCede();const yT=yS+.425,FH=.071;
 await tzCede();paredes(BT,yT,[[BLO,0,14.5,FH*2]]);await tzCede();corona(BT,yT-.002,.006,m(.7),CORN,false,m(.35));await tzCede();tejado(BT.map(p=>p.slice()),yT+.004,.032,TEJ,m(4),0,m(.35));
 await tzCede();paredes(BL,yT+.075,[[HOR,0,5,.1]]);await tzCede();tapa(BL,yT+.0755,CORN,m(3));await tzCede();corona(BL,yT+.075,.005,m(.5),CORN,false,m(.25));await tzCede();{const a=BL[0],b=BL[1],no=outN(BL,a,b);await tzCede();hiedra([a[0]-m(2),a[1]],[b[0]+m(1.5),b[1]],gy(a[0],a[1]),yT-.08,no);const c=[83.80,22.066],d=[83.93,22.073];await tzCede();hiedra(c,d,gy(...c),yT-.17,outN(BT,BT[0],BT[1]))}
 // las tres tolvas del este: medio octógono de hormigón sobre ménsula escalonada
 await tzCede();{const a=BT[1],b=BT[2],no=outN(BT,a,b),tx=(b[0]-a[0]),tz=(b[1]-a[1]),L=Math.hypot(tx,tz),ux=tx/L,uz=tz/L,y0=yT-.235;await tzCede();for(let i=0;i<3;i++){await tzCede();const t=(i+.5)/3,c=[a[0]+tx*t,a[1]+tz*t],w=L/3*.42,F2=(r,y)=>{const Q=[[-1,0],[-1,.45],[-.45,1],[.45,1],[1,.45],[1,0]].map(([u,v])=>[c[0]+ux*u*w*r+no[0]*v*m(1.6)*r,c[1]+uz*u*w*r+no[1]*v*m(1.6)*r]);return Q};
   const Q=F2(1);await tzCede();for(let k=0;k<5;k++){await tzCede();const p=Q[k],q=Q[k+1],mx=(p[0]+q[0])/2-c[0],mz=(p[1]+q[1])/2-c[1];quad(HOR,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],yT-.012,q[1]],[p[0],yT-.012,p[1]],[k*.2,0,k*.2+.2,0,k*.2+.2,2,k*.2,2],true,[mx,0,mz])}await tzCede();tapa(Q,yT-.012,CORN,m(3));
   await tzCede();for(let k=0;k<3;k++){await tzCede();const r=1.12-k*.3,P=F2(r);paredes(P,y0-k*.012,[[SIL,.012,3,.05]],false,y0-(k+1)*.012);tapa(P,y0-k*.012,GRA,m(3),false)}}}
 // pasarela de celosía entre la última planta y la sala de los silos
 await tzCede();{const A=[83.974,22.034],B=pt(S1,-m(1.6),m(5.6)),ya=yT-.045,yb=yB+.006,d=[B[0]-A[0],B[1]-A[1]],L=Math.hypot(...d),n=[-d[1]/L*m(.9),d[0]/L*m(.9)],Pp=(t,s_,h)=>[A[0]+d[0]*t+n[0]*s_,ya+(yb-ya)*t+h,A[1]+d[1]*t+n[1]*s_],N=8;
  await tzCede();quad(CORN,Pp(0,-1,0),Pp(0,1,0),Pp(1,1,0),Pp(1,-1,0),[0,0,1,0,1,1,0,1],true,[0,1,0]);await tzCede();quad(CORN,Pp(0,-1,-.003),Pp(0,1,-.003),Pp(1,1,-.003),Pp(1,-1,-.003),[0,0,1,0,1,1,0,1],false,[0,-1,0]);
  await tzCede();for(const s_ of[-1,1]){await tzCede();for(const h of[-.016,.002,.034]){await tzCede();barra(Pp(0,s_,h),Pp(1,s_,h),m(.12),CORN,4);}await tzCede();for(let k=0;k<=N;k++){await tzCede();barra(Pp(k/N,s_,-.016),Pp(k/N,s_,.034),m(.08),CORN,4);if(k<N)barra(Pp(k/N,s_,k%2?.002:-.016),Pp((k+1)/N,s_,k%2?-.016:.002),m(.07),CORN,4)}}}

 // ======================= edificio principal =======================
 await tzCede();const yM=yS+.275,yR=yS+.262,fM=[[MAI,.1,15,.1],[MAI,.1,15,.1],[SIL,0,6,.06]],fR=[[RUI,.1,15,.1],[RUI,.1,15,.1],[SIL,0,6,.06]];
 await tzCede();paredes(MA,yM,fM);await tzCede();tapa(MA,yM-.006,AZO,m(18));await tzCede();corona(MA,yM-.006,.014,m(.4),HOR,true);
 await tzCede();{const a=[MA[0][0]+(MA[3][0]-MA[0][0])*.36,MA[0][1]+(MA[3][1]-MA[0][1])*.36],b=[MA[1][0]+(MA[2][0]-MA[1][0])*.33,MA[1][1]+(MA[2][1]-MA[1][1])*.33];await tzCede();add(caja(Math.hypot(b[0]-a[0],b[1]-a[1]),.016,m(.5)),HOR,(a[0]+b[0])/2,yM+.002,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0]))}
 await tzCede();for(const U of UN){await tzCede();paredes(U,yM-.015,[[MAI,.1,7,.1],[HOR,0,6,.1]]);tapa(U,yM-.015,AZO,m(9))}
 // parte de la chimenea: el tejado hundido sobre el forjado, con cascotes, vigas caídas y maleza
 await tzCede();const cl=(P,f)=>{const c=cen(P);return P.map(p=>[c[0]+(p[0]-c[0])*f,c[1]+(p[1]-c[1])*f])};
 await tzCede();paredes(MB,yR,fR);const yF=yR-.05;await tzCede();tapa(cl(MB,.985),yF,CAS,m(12));
 await tzCede();for(let i=0;i<16;i++){await tzCede();const x=83.69+rn()*.19,z=22.53+rn()*.23;if(!dentroP(cl(MB,.86),x,z))continue;const a=rn()*3,l=m(2+rn()*3);barra([x,yF+.004,z],[x+Math.cos(a)*l,yF+.004+rn()*.035,z+Math.sin(a)*l],m(.13),rn()<.6?MAD:CORN,4);if(i%3===0)add(new THREE.IcosahedronGeometry(m(.5+rn()*.7),0),CORN,x,yF+.004,z,a);if(i%4===0)mata(x,z,m(.9),yF)}
 await tzCede();{const c=[83.7342,22.563],h=.2,r0=m(1.05),r1=m(.72);const g=cil(r1,r0,h,16,true),u=g.attributes.uv;await tzCede();for(let i=0;i<u.count;i++){await tzCede();u.setXY(i,u.getX(i)*3,u.getY(i)*4);}await tzCede();add(g,LAD,c[0],yF+h/2,c[1],0,true);await tzCede();add(cub(m(2.5),.03,m(2.5)),CORN,c[0],yF+.015,c[1]);await tzCede();add(cil(r1*1.12,r1*1.12,.006,16),CORN,c[0],yF+h*.86,c[1]);await tzCede();for(let i=0;i<7;i++){await tzCede();const a=i*.9,q=.004+rn()*.018;add(cub(m(.55),q,m(.24)),OXI,c[0]+Math.cos(a)*r1*.92,yF+h+q/2,c[1]+Math.sin(a)*r1*.92,-a+1.57)}await tzCede();add(cil(r1*.9,r1*.9,.002,12),OSC,c[0],yF+h-.004,c[1])}
 // cuerpo sur, sin tejado: solo los muros, los tabiques y las cerchas de hormigón
 await tzCede();paredes(MC,yR,fR);await tzCede();for(const[a,b]of[[[83.72,22.793],[83.705,22.96]],[[83.80,22.792],[83.79,22.957]],[[83.64,22.88],[83.872,22.876]]]){await tzCede();pared([[0,0],[1,0],[0,1]],a,b,yR-.012,[[RUI,.1,15,.1],[SIL,0,6,.06]]);}
 await tzCede();for(let i=0;i<5;i++){await tzCede();const t=(i+.6)/5.4,a=[83.645+.225*t,22.795],b=[83.628+.36*t*.62,22.96];if(i!==2)barra([a[0],yR-.02,a[1]],[b[0],yR-.02-(i%2)*.05,b[1]],m(.16),CORN,4)}
 await tzCede();manto(cl(MC,.97),CAS,m(12),.006);await tzCede();for(const[x,z,r]of[[83.68,22.84,1.6],[83.76,22.93,1.3],[83.93,22.92,1.5],[83.84,22.84,1.1]])mata(x,z,m(r));
 // almacén de fariñas: sillería, cubierta plana con peto (la piscina de lluvia) y el lucernario
 await tzCede();{const y=yS+.248;await tzCede();paredes(AL,y,[[FA,.085,17,.085],[SIL,0,6,.06]]);await tzCede();tapa(AL,y-.004,AGU,m(24));await tzCede();corona(AL,y-.004,.013,m(.45),HOR,true,m(.1));await tzCede();add(cub(m(1.2),.03,m(3.6)),CORN,84.075,y+.012,22.74,-.16)}

 // ======================= edificio de la rúa Falperra, por tramos (de norte a sur, cuesta arriba) =======================
 await tzCede();const yF1=gy(83.5,22)+.262,TOP=[yF1,yF1+.135,yF1+.045,yF1+.085,gy(83.33,23.35)+.15];await tzCede();PAN.top=TOP;
 await tzCede();{const fF=[[FA,.074,22,.074],[FB,.07,22,.07],[FC,0,22,.118]];
  await tzCede();F.forEach((P,i)=>{const y=TOP[i],fr=i===1?[[FT,.21,14,.21],[FB,.07,14,.07],[FC,0,14,.118]]:i===4?[[FA,.085,11,.085],[SIL,0,6,.06]]:fF;paredes(P,y,fr);corona(P,y-.001,.006,m(.7),CORN,false,m(.35));
   if(i===4)tapa(P,y+.004,TEJ,m(4));else{const Q=[P[0],P[3],P[2],P[1]];tejado(Q,y+.004,i===3?.018:.03,i===3?FIB:TEJ,m(i===3?6:4),i===0?m(4.5):0,m(.3))}});
  // conserjería: tejado a cuatro aguas
  await tzCede();{const P=[[83.3325,23.1614],[83.4497,23.1694],[83.4478,23.385],[83.3006,23.4211]];await tzCede();tejado([P[0],P[3],P[2],P[1]],TOP[4]+.005,.036,TEJ,m(4),m(4),m(.6))}
  await tzCede();add(cub(m(3.4),.055,m(2.4)),HOR,83.515,TOP[1]+.035,22.265)}
 // corredor cubierto de fibrocemento entre la Falperra y el edificio principal, con sus dos puentes
 await tzCede();{const y=yS+.165,V=(p,h)=>[p[0],y+h,p[1]],l=Math.hypot(CO[1][0]-CO[2][0],CO[1][1]-CO[2][1]);await tzCede();quad(FIB,V(CO[0],.018),V(CO[3],.018),V(CO[2],0),V(CO[1],0),[0,0,l/m(8),0,l/m(8),1,0,1],true,[0,1,0]);await tzCede();quad(FIB,V(CO[0],.0165),V(CO[3],.0165),V(CO[2],-.0015),V(CO[1],-.0015),[0,0,l/m(8),0,l/m(8),1,0,1],false,[0,-1,0]);
  await tzCede();for(let i=0;i<=9;i++){await tzCede();const t=i/9,p=[CO[1][0]+(CO[2][0]-CO[1][0])*t-.004,CO[1][1]+(CO[2][1]-CO[1][1])*t],q=[CO[0][0]+(CO[3][0]-CO[0][0])*t,CO[0][1]+(CO[3][1]-CO[0][1])*t],g=gy(...p);barra([p[0],g-.01,p[1]],[p[0],y,p[1]],m(.14),CORN,6);barra([p[0],y-.004,p[1]],[q[0],y+.014,q[1]],m(.09),NEG,4)}
  await tzCede();add(caja(m(9.5),.05,m(2.2)),HOR,83.655,yS+.225,22.485,0,true)}
 // tendejón en diente de sierra, junto al muro de Cachamuíña
 await tzCede();{const n=5,a=TA[0],b=TA[1],c=TA[2],d=TA[3],L=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];await tzCede();for(let i=0;i<n;i++){await tzCede();const p=L(a,b,i/n),q=L(a,b,(i+1)/n),r=L(d,c,(i+1)/n),s_=L(d,c,i/n),y=Math.max(gy(...p),gy(...s_),gy(...q))+.055,V=(k,h)=>[k[0],y+h,k[1]];
   quad(FIB,V(p,.002),V(s_,.002),V(r,.03),V(q,.03),[0,0,1.5,0,1.5,1,0,1],true,[0,1,0]);quad(FIB,V(p,.0005),V(s_,.0005),V(r,.0285),V(q,.0285),[0,0,1.5,0,1.5,1,0,1],false,[0,-1,0]);await tzCede();for(const k of[p,s_,q,r]){await tzCede();barra([k[0],gy(...k)-.01,k[1]],[k[0],y+(k===q||k===r?.03:.002),k[1]],m(.1),NEG,4)}}}

 // ======================= cierres: muro de placas y pilares de Cachamuíña, muro bajo de Santiago =======================
 await tzCede();const cierre=(A,hb,hp,sal=[])=>{for(let i=1;i<A.length;i++){const a=A[i-1],b=A[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/m(4.6))),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],c=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(sal.some(P=>dentroP(P,...c)))continue;const g0=Math.min(gy(...p),gy(...q))-.012,g1=Math.max(gy(...p),gy(...q)),l=L/n;
   add(caja(l+.001,g1+hb-g0,m(.45),m(5)),SIL,c[0],(g0+g1+hb)/2,c[1],ry,true);if(hp){const w=cub(l,hp,m(.16));add(w,PLA,c[0],g1+hb+hp/2,c[1],ry,true);add(cub(m(.42),hp+hb*.6,m(.5)),CORN,p[0],g1+hb*.7+hp/2,p[1],ry)}}}};
 await tzCede();cierre([[83.4568,23.3797],[83.9683,23.0734],[84.3954,22.8445]],.022,.04,[AL]);await tzCede();cierre([[84.3717,22.7815],[84.4556,22.7201],[84.2606,22.4768],[84.2929,22.2648]],.026,0);
 // ======================= maleza: patios, plaza de los silos y huerta del este =======================
 await tzCede();manto([[83.9587,21.6],[84.2746,21.62],[84.2271,22.08],[83.755,22.06],[83.72,21.86],[83.86,21.84]],MAL,m(16));await tzCede();manto([[83.985,22.2],[84.125,22.21],[84.01,22.87],[83.89,22.87]],MAL,m(16));await tzCede();manto([[84.285,22.27],[84.2606,22.4768],[84.4456,22.7201],[84.3617,22.7815],[84.3854,22.84],[84.0,23.05],[84.175,22.94]],MAL,m(16));
 await tzCede();manto([[83.482,23.17],[83.545,22.93],[84.0,22.96],[83.99,23.05],[83.47,23.36],[83.44,23.31]],MAL,m(16));await tzCede();manto([[83.66,22.11],[83.72,22.11],[83.625,22.91],[83.55,22.89]],AZO,m(14),.0025);
 await tzCede();{const Z=[[[84.16,21.9],[84.235,21.65],[84.27,21.66],[84.225,22.07],[84.17,22.06]],[[83.76,21.88],[83.95,21.72],[83.97,22.02],[83.78,22.04]],[[84.28,22.5],[84.42,22.71],[84.35,22.79],[84.22,22.9],[84.24,22.6]],[[83.98,22.52],[84.04,22.52],[83.99,22.85],[83.91,22.85]],[[83.52,22.99],[83.62,22.985],[83.6,23.1],[83.51,23.14]]];let n=0;
  await tzCede();for(const P of Z){await tzCede();const b=[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))];await tzCede();for(let i=0;i<(LT?14:30);i++){await tzCede();const x=b[0]+rn()*(b[1]-b[0]),z=b[2]+rn()*(b[3]-b[2]);if(!dentroP(P,x,z))continue;mata(x,z,m(.6+rn()*rn()*2));n++}}
  await tzCede();for(const[x,z,h]of[[84.2,21.98,5],[84.31,22.62,6],[84.35,22.75,5],[84.25,22.86,5.5],[83.83,21.93,5],[84.0,22.65,4.5]]){await tzCede();const y=gy(x,z);await tzCede();try{if(arbPon(x,y,z,m(2.2),m(h)*1.3,'fr'))continue}catch(e){}await tzCede();add(cil(m(.1),m(.16),m(h),5),MAD,x,y+m(h)/2,z);mata(x,z,m(2.2),y+m(h))}await tzCede();PAN.matas=n}


 // ======================= ladera de maleza entre la Rúa de Santiago y la Praza do Rei =======================
 await tzCede();{const paso=.0125,x0=84.44,z0=21.0,nx=24,nz=116,id=(i,j)=>j*(nx+1)+i,B=new Float32Array((nx+1)*(nz+1)),H=new Float32Array(B.length),D=new Uint8Array(B.length);
  // superficie tensa por encima del terreno y de los escalones de las aceras viejas: se posa y no los deja asomar
  await tzCede();for(let j=0;j<=nz;j++){await tzCede();for(let i=0;i<=nx;i++){await tzCede();const x=x0+i*paso,z=z0+j*paso;let b=-9;await tzCede();for(const[a,c]of[[0,0],[.006,0],[-.006,0],[0,.006],[0,-.006]])b=Math.max(b,gy(x+a,z+c));await tzCede();B[id(i,j)]=H[id(i,j)]=b+.003;D[id(i,j)]=dentroP(LD,x,z)?1:0}}
  await tzCede();for(let n=0;n<160;n++){await tzCede();for(let j=1;j<nz;j++){await tzCede();for(let i=1;i<nx;i++){const k=id(i,j);if(D[k])H[k]=Math.max(B[k],(H[k-1]+H[k+1]+H[k-nx-1]+H[k+nx+1])/4)}}}
  await tzCede();const alt=(x,z)=>{const u=Math.min(nx-1e-3,Math.max(0,(x-x0)/paso)),v=Math.min(nz-1e-3,Math.max(0,(z-z0)/paso)),i=u|0,j=v|0,a=u-i,b=v-j;return(H[id(i,j)]*(1-a)+H[id(i+1,j)]*a)*(1-b)+(H[id(i,j+1)]*(1-a)+H[id(i+1,j+1)]*a)*b};await tzCede();PAN.ladera=alt;
  const P=[],U=[],e=m(16);await tzCede();for(let j=0;j<nz;j++){await tzCede();for(let i=0;i<nx;i++){await tzCede();const x=x0+i*paso,z=z0+j*paso;if(!dentroP(LD,x+paso/2,z+paso/2))continue;const V=(a,b)=>[x+a*paso,H[id(i+a,j+b)],z+b*paso],t=(a,b)=>[(x+a*paso)/e,(z+b*paso)/e];
   P.push(...V(0,0),...V(0,1),...V(1,1),...V(0,0),...V(1,1),...V(1,0));U.push(...t(0,0),...t(0,1),...t(1,1),...t(0,0),...t(1,1),...t(1,0))}}
  await tzCede();raw(MAL,P,U,false);await tzCede();{const g=new THREE.BufferGeometry();await tzCede();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));await tzCede();g.computeVertexNormals();const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));await tzCede();o.name='suelo_ladeira';await tzCede();o.visible=false;await tzCede();G.add(o);await tzCede();PAN.suelo=o}
  // las celdas de los bloques quitados dejan de ser edificio (menos la casita)
  await tzCede();const CS=[84.528,22.155],enCasa=(x,z)=>Math.abs(x-CS[0])<.05&&Math.abs(z-CS[1])<.055;let nc=0;await tzCede();for(let z=21.0;z<22.45;z+=.5/MAPA.res){await tzCede();for(let x=84.44;x<84.74;x+=.5/MAPA.res){await tzCede();if(!dentroP(LD,x,z)||z<21.47)continue;const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);if(enCasa(x,z)){if(t!==3)MI[o]=120}else if(t===3){MI[o]=40;nc++}}}await tzCede();try{EDR.clear()}catch(q){}await tzCede();PAN.celdas=nc;
  // muro de contención de la Rúa de Santiago, y su remate
  const MU=[[84.5,21.46],[84.498,21.65],[84.49,21.85],[84.476,22.0],[84.457,22.14],[84.478,22.28],[84.543,22.42],[84.6,22.432]];await tzCede();for(let i=1;i<MU.length;i++){await tzCede();const a=MU[i-1],b=MU[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/m(3.5))),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   await tzCede();for(let k=0;k<n;k++){await tzCede();const p=[a[0]+(b[0]-a[0])*(k+.5)/n,a[1]+(b[1]-a[1])*(k+.5)/n];if(enCasa(p[0]+.03,p[1]))continue;const g0=gy(p[0]-.02,p[1])-.012,y1=Math.max(alt(p[0]+.012,p[1]),gy(p[0]-.02,p[1])+.03)+.014;add(caja(L/n+.002,y1-g0,m(.7),m(5)),SIL,p[0],(g0+y1)/2,p[1],ry,true);add(cub(L/n+.002,.005,m(.9)),GRA,p[0],y1+.002,p[1],ry);if(rn()<.4)mata(p[0]+.012,p[1],m(.8),y1-.01)}}
  // barandilla roja en el borde de la plaza, sobre bordillo de granito, con bancos y papelera
  await tzCede();const ROJ=M(0xb02a3a,{metalness:.25,roughness:.55}),xb=84.732,yp=z=>gy(xb+.012,z);
  await tzCede();{const z1=21.03,z2=22.245,n=22,l=(z2-z1)/n;await tzCede();for(let i=0;i<n;i++){await tzCede();const a=z1+i*l,b=a+l,ya=yp(a),yb=yp(b),y=(ya+yb)/2;add(cub(m(.4),.016,l+.0005),GRA,xb,y+.001,a+l/2);barra([xb,ya+.05,a],[xb,yb+.05,b],m(.09),ROJ,6);barra([xb,ya+.014,a],[xb,yb+.014,b],m(.05),ROJ,5);add(cub(m(.16),.054,m(.16)),ROJ,xb,ya+.027,a);
    await tzCede();for(let k=1;k<8;k++){await tzCede();add(cub(m(.05),.036,m(.05)),ROJ,xb,ya+(yb-ya)*k/8+.032,a+l*k/8)}}
   await tzCede();const g=new THREE.BoxGeometry(.004,.055,z2-z1);await tzCede();g.translate(xb,(yp(21.03)+yp(22.2))/2+.02,(z1+z2)/2);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial());await tzCede();o.name='barandilla_rei';await tzCede();o.visible=false;await tzCede();G.add(o);await tzCede();PAN.bar=o;
   const banco=(z,pie)=>{const x=xb+m(1.9),y=gy(x,z);if(pie){add(cub(m(.75),.006,m(2.7)),GRA,x,y+.021,z,0,true);add(cub(m(.14),.022,m(2.7)),GRA,x-m(.34),y+.034,z,0,true);for(const s_ of[-1,1])add(cub(m(.85),.034,m(.2)),GRA,x,y+.017,z+s_*m(1.3))}
     else{for(let k=0;k<3;k++)add(cub(m(.2),.0025,m(3)),MAD,x+m(.25*(k-1)),y+.021,z);for(let k=0;k<2;k++)add(cub(m(.07),.007,m(3)),MAD,x-m(.42),y+.03+k*.01,z);for(const s_ of[-1,1])add(cub(m(.75),.02,m(.12)),NEG,x,y+.01,z+s_*m(1.15),0,true)}};
   await tzCede();for(const[z,p]of[[21.42,0],[21.62,0],[21.8,1],[21.93,1],[22.08,0]])banco(z,p);await tzCede();{const x=xb+m(1.2),z=21.52,y=gy(x,z);await tzCede();add(cil(m(.42),m(.36),.036,10),NEG,x,y+.018,z,0,true);await tzCede();add(cil(m(.46),m(.46),.004,10),GRA,x,y+.037,z)}}
  // casita blanca de teja, medio metida en la cuesta
  await tzCede();{const w=.044,d=.046,Q=[[CS[0]-w,CS[1]-d],[CS[0]-w,CS[1]+d],[CS[0]+w,CS[1]+d],[CS[0]+w,CS[1]-d]],BLA=M(0xd9d3c6),y0=gy(CS[0]-w-.02,CS[1]),yt=Math.max(y0+.115,alt(CS[0]+w,CS[1])+.06);await tzCede();paredes(Q,yt,[[BLA,0,4,.1]],true,y0-.02);await tzCede();corona(Q,yt-.002,.005,m(.6),BLA,false,m(.3));await tzCede();tejado(Q,yt+.003,.022,TEJ,m(4),0,m(.35));
   await tzCede();for(const[z,h,b]of[[-.022,.06,.022],[.02,.026,.022]]){await tzCede();for(const v of b===.022&&h===.06?[0]:[.03,.085]){await tzCede();add(cub(m(.12),h,m(1.4)),v?OSC:MAD,CS[0]-w-.0005,y0+v+(v?0:h/2)+(v?.005:0),CS[1]+z);}}await tzCede();for(const z of[-.02,.02]){await tzCede();add(cub(m(.12),.028,m(1.3)),OSC,CS[0]+w+.0005,yt-.028,CS[1]+z)}}
  // restos de una casa: muretes de granito
  await tzCede();for(const[a,b]of[[[84.53,21.58],[84.62,21.575]],[[84.62,21.575],[84.622,21.68]],[[84.53,21.58],[84.532,21.69]]]){await tzCede();const n=5,l=Math.hypot(b[0]-a[0],b[1]-a[1])/n,ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);await tzCede();for(let k=0;k<n;k++){await tzCede();const p=[a[0]+(b[0]-a[0])*(k+.5)/n,a[1]+(b[1]-a[1])*(k+.5)/n],h=.018+rn()*.026,y=alt(...p);add(caja(l+.0005,h+.01,m(.5),m(4)),SIL,p[0],y+h/2-.005,p[1],ry,true)}}
  // zarzas, matas y cañas (bajas junto a la barandilla, para que se vean los silos) y unos pocos árboles
  await tzCede();let n=0;await tzCede();for(let i=0;i<(LT?70:210);i++){await tzCede();const x=84.48+rn()*.24,z=21.04+rn()*1.36;if(!dentroP(LD,x-.012,z)||!dentroP(LD,x+.01,z)||enCasa(x+.01,z)||enCasa(x-.01,z))continue;const q=Math.max(.45,Math.min(1,(84.74-x)/.12));mata(x,z,m(.45+rn()*rn()*1.9)*q,alt(x,z)-.002);n++}
  await tzCede();const CAN=M(0x8f9c56,{side:THREE.DoubleSide});await tzCede();for(let i=0;i<(LT?60:190);i++){await tzCede();const c=[[84.69,21.56],[84.67,21.86],[84.6,22.06],[84.64,21.75]][i%4],x=c[0]+(rn()-.5)*.045,z=c[1]+(rn()-.5)*.09,h=.026+rn()*.028,g=new THREE.PlaneGeometry(m(.16),h);g.translate(0,h/2,0);g.rotateZ((rn()-.5)*.5);if(dentroP(LD,x,z))add(g,CAN,x,alt(x,z)-.002,z,rn()*3)}
  await tzCede();for(const[x,z,h]of[[84.67,21.2,5],[84.69,21.36,4.5],[84.65,22.2,5.5],[84.6,22.27,5],[84.66,22.3,4.5],[84.56,21.98,3.6]]){await tzCede();const y=alt(x,z);await tzCede();try{if(arbPon(x,y,z,m(h*.42),m(h)*1.3,'fr'))continue}catch(q){}await tzCede();add(cil(m(.1),m(.16),m(h),5),MAD,x,y+m(h)/2,z);mata(x,z,m(2),y+m(h))}await tzCede();PAN.zarzas=n}

 // aceras de la Rúa de Santiago y esquina norte de la plaza: losas de granito en vez de blanco liso
 await tzCede();{const tLOS=lienzo(256,256,(x,W,H)=>{x.fillStyle='#a8a296';x.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=(rn()-.5)*22;x.fillStyle=`rgb(${206+v*.7|0},${200+v*.7|0},${188+v*.7|0})`;x.fillRect(i*64-(j%2)*32+1.2,j*64+1.2,61.6,61.6);if(j%2&&i===0)x.fillRect(224+1.2,j*64+1.2,61.6,61.6)}manchas(x,W,H,16,'120,116,104',10,50,.18);ruido(x,W,H,6000,.16)}),LOS=M(W,Object.assign({map:tLOS},po(-3))),e=m(5);
  const banda=(P,w)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.014),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;for(let k=0;k<n;k++)for(let c=0;c<3;c++){const V=(t,q)=>{const x=a[0]+(b[0]-a[0])*t+nx*w*(q-.5),z=a[1]+(b[1]-a[1])*t+nz*w*(q-.5);return[x,gy(x,z)+.0028,z]},A=V(k/n,c/3),B=V((k+1)/n,c/3),C=V((k+1)/n,(c+1)/3),D=V(k/n,(c+1)/3);if(Math.max(A[1],B[1],C[1],D[1])-Math.min(A[1],B[1],C[1],D[1])>.018)continue;quad(LOS,A,B,C,D,[A,B,C,D].flatMap(q=>[q[0]/e,q[2]/e]),false,[0,1,0])}}};
  await tzCede();banda([[84.325,21.1],[84.328,21.5],[84.318,21.85],[84.29,22.1],[84.283,22.25]],.034);await tzCede();banda([[84.482,21.1],[84.481,21.5],[84.474,21.85],[84.442,22.12]],.03);/* la esquina norte de la plaza la pone sansebastian.js */}

 // ===================== juntar por material =====================
 await tzCede();const BV=[];let tr=0;const pon=(g,mat,sol)=>{const o=new THREE.Mesh(g,mat);o.name=sol?'piezas_panificadora_solidas':'piezas_panificadora';o.castShadow=!LT&&mat!==MAL&&mat!==CAS;o.receiveShadow=true;G.add(o);tr+=g.attributes.position.count/3;if(sol)BV.push(o)};
 await tzCede();for(const[Q,sol]of[[RAW,false],[RAWS,true]]){await tzCede();for(const[mat,R]of Q){await tzCede();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();pon(g,mat,sol)}}
 await tzCede();for(const[Q,sol]of[[PARTS,false],[SOLID,true]]){await tzCede();for(const[mat,gs]of Q){await tzCede();pon(mergeGeometries(gs),mat,sol);}}
 await tzCede();root.add(G);await tzCede();G.updateMatrixWorld(true);await tzCede();for(const o of[...BV,PAN.bar]){await tzCede();try{colaBVH(o)}catch(e){}}await tzCede();try{colaBVH(PAN.suelo,true)}catch(e){}await tzCede();PAN.G=G;await tzCede();PAN.tri=Math.round(tr);await tzCede();PAN.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Panificadora/.test(d[0])))DESTINOS.push(["🥖 A Panificadora",83.41,22.35])}catch(e){}},0);
// ---------- fin de panificadora.js
