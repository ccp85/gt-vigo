// ---------- edificios por dentro y a pie de calle: sombreado (edificios_base.js)
// Cristales hundidos con una habitación falsa detrás ("interior mapping"): el rayo de la cámara entra por el cristal y se busca
// dónde toca una caja del tamaño del piso (fondo, lados, suelo y techo), con una capa intermedia de muebles y con cortinas. No hay
// geometría de más: todo sale del sombreado. Tres láminas dibujadas en canvas: fondos, muebles y frentes (escaparates y portales).
// La versión ligera (LITE) queda como estaba. ?edif=0 lo quita para comparar.
const EDF={on:!window.LITE&&!/[?&]edif=0/.test(location.search),T:null};window.__EDF=EDF;
// azar que da lo mismo aquí y en la tarjeta gráfica: así los balcones de verdad caen justo delante de sus puertas
EDF.az=(a,b,c)=>{const f=Math.fround,fr=v=>f(v-Math.floor(v));let x=fr(f(f(a)*f(.1031))),y=fr(f(f(b)*f(.1031))),z=fr(f(f(c)*f(.1031)));const d=f(x*f(z+31.32)+y*f(y+31.32)+z*f(x+31.32));x=f(x+d);y=f(y+d);z=f(z+d);return fr(f(f(x+y)*z))};
// color del material algo menos saturado (motor nuevo)
EDF.rl=()=>typeof RL!=='undefined'&&RL.on;
EDF.tono=(c,o)=>{const l=c.r*.21+c.g*.72+c.b*.07;return o.setRGB(l+(c.r-l)*.7,l+(c.g-l)*.7,l+(c.b-l)*.7)};
EDF.BAL=.38;   // parte de las columnas de ventanas que llevan balcón
EDF.tex=()=>{if(EDF.T)return EDF.T;let s=7;const rr=()=>(s=(s*16807)%2147483647)/2147483647,rn=(a,b)=>a+(b-a)*rr();
 const lam=(N,P,fn,alfa)=>{const c=document.createElement('canvas');c.width=c.height=N*P;const g=c.getContext('2d');for(let k=0;k<N*N;k++){g.save();g.translate((k%N)*P,(N-1-Math.floor(k/N))*P);g.beginPath();g.rect(0,0,P,P);g.clip();g.scale(P/100,P/100);fn(g,k);g.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
 const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},pal=a=>a[Math.floor(rr()*a.length)];
 const libros=(g,x,y,w,h,cs)=>{let q=x;while(q<x+w-1){const a=rn(1,2.6),b=h*rn(.65,.96);R(g,q,y+h-b,a-.2,b,pal(cs));q+=a}},balda=(g,x,y,w,n,dy,f,m='#6d5138')=>{for(let i=0;i<n;i++){f(x+1,y+i*dy+1,w-2,dy-2.4);R(g,x,y+(i+1)*dy-1.4,w,1.4,m)}};
 const LIB=['#7a2f2a','#2f4a63','#c9b58a','#3f5a41','#8a6a3c','#d8d0c0','#4b3a55','#a8492e'];
 const cuadro=(g,x,y,w,h)=>{R(g,x-1,y-1,w+2,h+2,pal(['#3a2c20','#c8a65a','#f0ece4','#1f1f22']));R(g,x,y,w,h,pal(['#8fa9b5','#c9a27a','#7d8f6a','#b86b52']));g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w*.4,y+h*.4);g.lineTo(x+w,y+h);g.fill()};
 // 0-7 pisos · 8 ropa · 9 panadería · 10 farmacia · 11 bar · 12 librería · 13 expositor · 14 frutería · 15 portal
 const fondo=lam(4,256,(g,k)=>{const casa=['#cfc3ad','#b9c2c2','#d8cdb8','#c4a890','#a9b39c','#d9d6cf','#b8a9a0','#9fb0bd'];
  if(k<8){R(g,0,0,100,100,casa[k]);const gr=g.createLinearGradient(0,0,0,100);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(60,40,20,.18)');g.fillStyle=gr;g.fillRect(0,0,100,100);R(g,0,95,100,5,'#efe9dd');
   if(k===0){R(g,18,62,64,28,'#5f6f78');R(g,14,66,10,24,'#54626b');R(g,76,66,10,24,'#54626b');R(g,28,56,20,12,'#c98d4a');R(g,54,57,18,11,'#d9d2c4');cuadro(g,30,22,40,24)}
   else if(k===1){R(g,12,14,46,81,'#7a5a3c');balda(g,14,16,42,6,13,(x,y,w,h)=>libros(g,x,y,w,h,LIB));cuadro(g,68,30,20,26);R(g,66,78,26,17,'#8a6a48')}
   else if(k===2){R(g,8,10,84,26,'#efece4');for(let i=0;i<4;i++)R(g,9+i*21,11,19.5,24,'#e2ddd1');R(g,8,36,84,18,'#c7d2cf');for(let i=0;i<12;i++)R(g,8+i*7,36,.5,18,'#a5b3b0');R(g,8,54,84,3,'#4d4a46');R(g,8,57,84,38,'#ddd8cb');for(let i=0;i<4;i++){R(g,9+i*21,58,19.5,36,'#d2ccbd');R(g,16+i*21,60,6,1,'#777')}R(g,38,56,20,1.6,'#22252a')}
   else if(k===3){R(g,10,50,80,34,'#6b4a35');R(g,14,60,72,30,'#e9e2d6');R(g,18,56,28,12,'#f7f3ea');R(g,54,56,28,12,'#f7f3ea');R(g,10,76,80,16,'#7d8fa0');cuadro(g,36,20,28,18)}
   else if(k===4){R(g,34,12,34,83,'#efe9dc');R(g,37,15,28,80,'#8b6a4c');R(g,41,20,20,30,'#7a5b40');R(g,41,56,20,32,'#7a5b40');R(g,61,52,2.4,4,'#d9c07a');cuadro(g,8,30,18,24);cuadro(g,76,34,16,16)}
   else if(k===5){R(g,14,70,72,20,'#3f3a36');R(g,22,34,56,33,'#15171b');R(g,23,35,54,31,'#2a3340');libros(g,16,60,8,10,LIB);R(g,46,67,8,4,'#15171b')}
   else if(k===6){cuadro(g,12,20,16,20);cuadro(g,34,16,22,28);cuadro(g,62,22,14,18);cuadro(g,80,26,12,12);R(g,22,72,56,6,'#6b4a30');R(g,26,78,4,17,'#6b4a30');R(g,70,78,4,17,'#6b4a30');R(g,44,62,8,10,'#4f7a58')}
   else{R(g,8,18,34,77,'#e9e5da');R(g,24.6,18,.8,77,'#a9a294');R(g,22,54,1.4,8,'#777');R(g,56,66,34,24,'#8c5a44');R(g,52,70,8,22,'#7d4e3a');R(g,86,70,8,22,'#7d4e3a');cuadro(g,58,26,28,22)}
   return}
  if(k===8){R(g,0,0,100,100,'#e6e1d8');for(const x of[6,38,70]){R(g,x,20,26,70,'#f4f1ea');R(g,x,28,26,1.2,'#8b8b8b');for(let i=0;i<9;i++)R(g,x+1+i*2.7,29,2.2,rn(24,34),pal(['#2f3a4a','#a8433a','#d8c7a6','#6f7f69','#c9a0a0','#1f1f22','#e8e4da']));R(g,x,70,26,1.4,'#b9a684');for(let i=0;i<3;i++)R(g,x+2+i*8,63,6.4,7,pal(['#44566b','#b98f55','#e5ded0','#7a3b36']))}return}
  if(k===9){R(g,0,0,100,100,'#8a6340');balda(g,6,16,88,4,14,(x,y,w,h)=>{for(let q=x;q<x+w-6;q+=rn(6,9)){g.fillStyle=pal(['#c98a43','#dca45a','#a8682f','#e2b979']);g.beginPath();g.ellipse(q+3.4,y+h-2.6,3.4,rn(2.4,4),0,0,7);g.fill()}},'#5a3b22');R(g,0,74,100,26,'#d9c4a0');R(g,0,72,100,3,'#f1e7d3');return}
  if(k===10){R(g,0,0,100,100,'#f3f6f3');balda(g,4,14,92,5,12,(x,y,w,h)=>{for(let q=x;q<x+w-3;q+=3.4)R(g,q,y+h*.2,3,h*.8,pal(['#ffffff','#7fb7a0','#d98c8c','#8cb4d9','#e9d58a','#dfe8ea']))},'#cfd8d2');R(g,0,76,100,24,'#e3ece6');R(g,0,74,100,2.4,'#3f9a62');return}
  if(k===11){R(g,0,0,100,100,'#5a3f2c');R(g,10,14,80,46,'#8fa0a6');balda(g,10,14,80,3,15,(x,y,w,h)=>{for(let q=x;q<x+w-2;q+=3.3){const c=pal(['#3f5a35','#7a4a22','#b98a3c','#dfe5e2','#5a2320']);R(g,q,y+h*.35,2.2,h*.65,c);R(g,q+.7,y+h*.08,.8,h*.3,c)}},'#3a281b');R(g,0,68,100,5,'#2f2018');R(g,0,73,100,27,'#7a5638');for(let i=0;i<9;i++)R(g,i*12,73,.8,27,'#54391f');return}
  if(k===12){R(g,0,0,100,100,'#6a4c33');balda(g,2,8,96,7,12.4,(x,y,w,h)=>libros(g,x,y,w,h,LIB));return}
  if(k===13){R(g,0,0,100,100,'#dfe3e6');for(let j=0;j<3;j++)for(let i=0;i<4;i++){R(g,6+i*23,16+j*22,19,17,'#f8f9fa');R(g,8+i*23,18+j*22+rn(0,4),15,9,pal(['#22252b','#56708a','#b0b7bd','#8a2f35']))}R(g,0,84,100,16,'#c8cdd1');return}
  if(k===14){R(g,0,0,100,100,'#d9d2bf');balda(g,2,24,96,4,18,(x,y,w,h)=>{for(let q=x;q<x+w-10;q+=12){const c=pal(['#c8452f','#e0922e','#7fa13a','#e5c642','#5f7f35','#8a3550']);R(g,q,y+h*.55,11,h*.45,'#a87f4d');for(let i=0;i<14;i++){g.fillStyle=c;g.beginPath();g.arc(q+1.5+rr()*8,y+h*.5+rr()*3,1.5,0,7);g.fill()}}},'#7d5c39');return}
  R(g,0,0,100,100,'#d6cdbb');R(g,0,58,100,42,'#b8a98f');R(g,6,40,26,26,'#8b8f92');for(let j=0;j<4;j++)for(let i=0;i<3;i++)R(g,7+i*8.4,41+j*6.2,7.6,5.4,'#b3b7ba');R(g,40,18,22,78,'#9ba0a3');R(g,42,20,8.6,76,'#b9bec1');R(g,51.4,20,8.6,76,'#b9bec1');for(let i=0;i<7;i++)R(g,68,96-i*8,32,8,i%2?'#cfc7b8':'#bdb4a3')});
 const mueble=lam(4,256,(g,k)=>{const planta=(x,y,h)=>{R(g,x-4,y-9,8,9,'#a5623f');for(let i=0;i<9;i++){g.strokeStyle=pal(['#3f6b3a','#4f7f45','#2f5530']);g.lineWidth=2.2;g.beginPath();g.moveTo(x,y-8);g.quadraticCurveTo(x+rn(-6,6),y-h*.7,x+rn(-14,14),y-h*rn(.6,1));g.stroke()}},
   lampara=(x,y,c)=>{R(g,x-.8,y,1.6,96-y,'#2b2b2d');g.fillStyle=c;g.beginPath();g.moveTo(x-5,y-10);g.lineTo(x+5,y-10);g.lineTo(x+9,y+3);g.lineTo(x-9,y+3);g.fill()},silla=x=>{R(g,x,58,3,40,'#6b4a30');R(g,x,74,18,3,'#6b4a30');R(g,x+15,76,3,22,'#6b4a30');R(g,x,60,14,3,'#6b4a30')},
   colgante=(x,y)=>{R(g,x-.3,0,.6,y,'#222');g.fillStyle='#e9e2d2';g.beginPath();g.arc(x,y,6,Math.PI,0);g.fill()},maniqui=(x,c,d)=>{g.fillStyle='#e8dfd3';g.beginPath();g.ellipse(x,30,3.6,5,0,0,7);g.fill();R(g,x-1.4,34,2.8,5,'#e8dfd3');g.fillStyle=c;g.beginPath();g.moveTo(x-9,39);g.lineTo(x+9,39);g.lineTo(x+6,60);g.lineTo(x-6,60);g.fill();g.fillStyle=d;g.beginPath();g.moveTo(x-6,60);g.lineTo(x+6,60);g.lineTo(x+7,92);g.lineTo(x-7,92);g.fill();R(g,x-8,92,16,2,'#999')};
  if(k===0){lampara(84,46,'#ead9b0');planta(14,98,40)}else if(k===1){R(g,30,80,42,4,'#5a3f2a');R(g,34,84,3,14,'#5a3f2a');R(g,66,84,3,14,'#5a3f2a');colgante(50,22)}else if(k===2){R(g,22,72,56,4,'#caa77a');R(g,26,76,3,22,'#caa77a');R(g,72,76,3,22,'#caa77a');silla(8);colgante(50,26)}else if(k===3){lampara(14,54,'#f0e2c4')}
  else if(k===4)planta(80,98,56);else if(k===5){R(g,8,74,34,24,'#7c8b72');R(g,8,62,9,30,'#6f7d66')}else if(k===6){silla(18);silla(62)}else if(k===7){planta(22,98,30);colgante(66,24)}
  else if(k===8){maniqui(24,'#2f4a63','#cbb68c');maniqui(52,'#a8433a','#2b2b30');maniqui(80,'#e5ded0','#6f7f69')}
  else if(k===9){R(g,6,70,88,28,'#6d4b2f');R(g,6,56,88,14,'rgba(215,228,232,.55)');for(let q=10;q<88;q+=8){g.fillStyle=pal(['#d79a4d','#e8c58c','#b4552f','#f3e4cf']);g.beginPath();g.ellipse(q+3,66,3.4,3,0,0,7);g.fill()}}
  else if(k===10){R(g,10,72,40,26,'#f4f7f4');R(g,10,70,40,2.4,'#3f9a62');R(g,72,40,18,58,'#e8eeea');for(let j=0;j<4;j++)R(g,74,44+j*13,14,9,pal(['#8cb4d9','#e9d58a','#d98c8c']))}
  else if(k===11){for(const x of[18,50,80]){R(g,x-6,68,12,3,'#2b211a');R(g,x-1,71,2,27,'#2b211a')}for(const x of[26,50,74])colgante(x,24)}
  else if(k===12){for(const x of[6,54]){R(g,x,74,40,24,'#8a6848');for(let j=0;j<4;j++)libros(g,x+2,64+j*2.4,36,8,['#a8492e','#2f4a63','#d8b04a','#e8e2d4','#3f5a41'])}}
  else if(k===13){for(const x of[10,40,70]){R(g,x,66,20,32,'#f4f5f6');R(g,x+4,56,12,10,pal(['#2a2d33','#8a2f35','#56708a','#c8a34a']))}}
  else if(k===14){for(const x of[4,36,68]){g.fillStyle='#a87f4d';g.beginPath();g.moveTo(x,70);g.lineTo(x+28,70);g.lineTo(x+28,98);g.lineTo(x,98);g.fill();const c=pal(['#c8452f','#e0922e','#7fa13a','#e5c642']);for(let i=0;i<40;i++){g.fillStyle=c;g.beginPath();g.arc(x+2+rr()*24,66+rr()*6,2,0,7);g.fill()}}}});
 // frentes: lo transparente es cristal. 0 aluminio · 1 madera verde · 2 blanco · 3 café · 4 farmacia · 5 carteles · 6 frutería · 7 persiana
 // 8 y 11 portal de madera · 9 hierro y cristal · 10 aluminio · 12 garaje · 13 y 14 galería · 15 persiana a medias
 const frente=lam(4,EDF.P||512,(g,k)=>{const hueco=(x,y,w,h)=>g.clearRect(x,y,w,h),bisel=(x,y,w,h,a,b)=>{R(g,x,y,w,.7,b);R(g,x,y+h-.7,w,.7,a);R(g,x,y,.6,h,b);R(g,x+w-.6,y,.6,h,a)},cerco=(x,y,w,h)=>{g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=.6;g.strokeRect(x-.3,y-.3,w+.6,h+.6)},
   tirador=(x,y,h,c='#c9ccd0')=>{R(g,x,y,1.3,h,c);R(g,x+.9,y,.4,h,'rgba(0,0,0,.4)')};
  const marco=(c,z,zc,pu)=>{R(g,0,0,100,100,c);bisel(0,0,100,100,'rgba(0,0,0,.35)','rgba(255,255,255,.22)');const L=pu?[[3,3,58,94-z],[66,3,31,93]]:[[3,3,46,94-z],[51,3,46,94-z]];if(z>0)R(g,3,97-z,pu?58:94,z,zc);for(const[x,y,w,h]of L){hueco(x,y,w,h);cerco(x,y,w,h)}if(pu)tirador(68.5,44,20)};
  const persiana=(y0,y1,c1,c2,c3)=>{for(let y=y0;y<y1;y+=2.6){R(g,0,y,100,2.6,c1);R(g,0,y,100,.6,c2);R(g,0,y+1.9,100,.7,c3)}};
  if(k===0)marco('#2f3236',12,'#55534f',true);
  else if(k===1){marco('#2f4a3c',22,'#28402f',true);bisel(7,79,50,16,'rgba(0,0,0,.5)','rgba(255,255,255,.18)');R(g,3,18,94,2,'#2f4a3c')}
  else if(k===2)marco('#dfe0df',5,'#c9cac8',true);
  else if(k===3){marco('#5b3a24',24,'#4d301d',true);R(g,3,20,94,2.4,'#5b3a24');for(const x of[17,32,47])R(g,x,3,1.4,18,'#5b3a24');bisel(7,77,22,16,'rgba(0,0,0,.5)','rgba(255,220,180,.18)');bisel(33,77,24,16,'rgba(0,0,0,.5)','rgba(255,220,180,.18)')}
  else if(k===4){marco('#eef1ee',14,'#e2e8e3',true);const c='#1f9a52';R(g,24,30,18,6,c);R(g,30,24,6,18,c)}
  else if(k===5){marco('#44474c',10,'#6a6762',true);for(let j=0;j<3;j++)for(let i=0;i<4;i++){R(g,7+i*13,14+j*20,11,16,'#f6f4ee');R(g,8+i*13,15+j*20,9,8,pal(['#8fb0c4','#c9a27a','#a8b58c','#d6c9b0']));R(g,8+i*13,25+j*20,6,.9,'#777');R(g,8+i*13,27+j*20,8,.9,'#aaa')}}
  else if(k===6)marco('#7a7f7c',3,'#5f6360',true);
  else if(k===7||k===15){R(g,0,0,100,100,'#3a3d41');if(k===15){hueco(3,40,94,57);cerco(3,40,94,57)}persiana(0,k===7?96:42,'#9a9da0','#c0c3c5','#6f7275');R(g,0,k===7?95:41,100,3,'#54575a');if(k===7){g.globalAlpha=.55;g.lineWidth=3;for(const[c,a]of[['#3b6ea5',0],['#c9493a',9]]){g.strokeStyle=c;g.beginPath();g.moveTo(14+a,72);for(let i=1;i<7;i++)g.quadraticCurveTo(12+a+i*10,rn(42,86),18+a+i*10,rn(54,76));g.stroke()}g.globalAlpha=1}}
  else if(k===8||k===11){const c=k===8?'#5a3822':'#3f4a3f',o=k===8?'#40260f':'#2a332b',l='rgba(255,230,200,.2)';R(g,0,0,100,100,c);hueco(6,5,88,16);cerco(6,5,88,16);R(g,34,5,2,16,c);R(g,64,5,2,16,c);R(g,0,22,100,3,o);for(const x of[5,52]){if(k===8){R(g,x,29,43,32,o);R(g,x+2,31,39,28,c);bisel(x+2,31,39,28,'rgba(0,0,0,.45)',l)}else{hueco(x+6,30,31,30);cerco(x+6,30,31,30);for(let i=0;i<4;i++)R(g,x+11+i*7,30,1.2,30,'#1d1f1e')}R(g,x,66,43,28,o);R(g,x+2,68,39,24,c);bisel(x+2,68,39,24,'rgba(0,0,0,.45)',l)}R(g,49.4,25,1.2,75,o);R(g,45,56,2.4,8,'#c9a24a');R(g,53,56,2.4,8,'#c9a24a');R(g,0,95,100,5,'#6b6258')}
  else if(k===9){R(g,0,0,100,100,'#1f2123');for(const[x,y,w,h]of[[5,5,90,16],[5,25,43,70],[52,25,43,70]]){hueco(x,y,w,h);cerco(x,y,w,h)}g.strokeStyle='#1f2123';g.lineWidth=1.3;for(let i=1;i<9;i++){R(g,5+i*10,5,1,16,'#1f2123')}for(const x of[5,52]){for(let i=1;i<5;i++)R(g,x+i*8.6-.5,25,1.1,70,'#1f2123');for(const y of[40,58,76]){for(let i=0;i<3;i++){g.beginPath();g.arc(x+8+i*13.5,y,5.4,0,7);g.stroke()}}R(g,x,84,43,11,'#1f2123')}tirador(46,50,14,'#c9a24a')}
  else if(k===10){R(g,0,0,100,100,'#8d9194');for(const[x,y,w,h]of[[4,4,56,92],[64,4,32,92]]){hueco(x,y,w,h);cerco(x,y,w,h)}tirador(61,38,28,'#e3e5e7');R(g,66,46,9,16,'#c3c6c8');for(let j=0;j<5;j++)for(let i=0;i<2;i++)R(g,67.4+i*3.6,47.6+j*2.8,2.4,1.6,'#54575a')}
  else if(k===12){R(g,0,0,100,100,'#8b8a84');for(let j=0;j<5;j++)for(let i=0;i<4;i++){R(g,3+i*24,4+j*18.6,22,16.6,'#97968f');bisel(3+i*24,4+j*18.6,22,16.6,'rgba(0,0,0,.35)','rgba(255,255,255,.3)')}R(g,0,97,100,3,'#3c3b38')}
  else{const n=k===13?4:3,w=100/n;R(g,0,0,100,100,'#eeefec');bisel(0,0,100,100,'rgba(0,0,0,.3)','#fff');for(let i=0;i<n;i++){for(const[y,h]of[[4,18],[25,k===13?48:42]]){hueco(i*w+2.2,y,w-4.4,h);cerco(i*w+2.2,y,w-4.4,h)}const y=k===13?77:71;R(g,i*w+2.2,y,w-4.4,95-y,'#e2e3df');bisel(i*w+2.2,y,w-4.4,95-y,'#fff','rgba(0,0,0,.28)');if(k===13&&i%2)R(g,i*w+2.2,25,w-4.4,16,'#d8d4c8')}}});
 return EDF.T={fondo,mueble,frente}};
const EDF_GLSL=`uniform sampler2D uEdF,uEdM;uniform float uEdDia;
float azF(vec3 p){vec3 q=fract(p*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
vec3 edCuarto(vec2 p,vec3 d,float tile,float sem,vec2 gx,vec2 gy,vec3 lam){vec3 iv=1./max(abs(d),vec3(1e-4));vec2 t2=mix(p,1.-p,step(vec2(0.),d.xy))*iv.xy;float t=min(iv.z,min(t2.x,t2.y));vec3 h=vec3(p+d.xy*t,d.z*t),c;
 vec2 tl=vec2(mod(tile,4.),floor(tile*.25));
 if(t>iv.z-1e-5)c=textureGrad(uEdF,(tl+clamp(h.xy,.012,.988))*.25,gx,gy).rgb;
 else if(t2.x<t2.y)c=mix(vec3(.62,.55,.44),vec3(.50,.55,.55),sem)*(h.y<.05?1.25:1.);
 else if(d.y<0.)c=(tile>7.5?vec3(.42,.39,.35):vec3(.36,.22,.12))*(.8+.3*fract(floor(h.x*9.)*.37+floor(h.z*3.+floor(h.x*9.)*.5)*.61));
 else c=vec3(.8,.79,.76);
 float tm=.45*iv.z;if(t>tm){vec2 pm=p+d.xy*tm;vec4 m=textureGrad(uEdM,(tl+clamp(pm,.012,.988))*.25,gx,gy);c=mix(c,m.rgb,m.a);h=mix(h,vec3(pm,.45),m.a);}
 vec3 l=(h-vec3(.5,.96,.5))*vec3(1.,.8,1.);return c*(mix(1.,.2,h.z)*(1.15-.55*h.y)*.72*uEdDia+lam/(1.+3.*dot(l,l)));}
vec3 edCielo(vec3 Rr,vec3 hor,vec3 zen,float s){float a=smoothstep(.12,.3,Rr.y+.12*s);return mix(hor*vec3(.36,.35,.34),mix(hor,zen,clamp(Rr.y*1.2,0.,1.)),a);}
`;
const UEDF={uEdDia:{value:1},uEdMon:{value:0}};   // uEdMon: hasta dónde está todo montado alrededor
EDF.uni=()=>{const T=EDF.tex();return Object.assign(UEDF,{uEdF:{value:T.fondo},uEdM:{value:T.mueble},uEdA:{value:T.frente}})};
// lo mismo en TSL (motor nuevo)
EDF.tsl=()=>{if(EDF.N)return EDF.N;const{vec2,vec3,float,floor,fract,mix,smoothstep,step,max,min,clamp,abs,dot,select,texture,Fn,If}=TSL,T=EDF.tex(),dia=GT.U(UEDF.uEdDia);
 const az=Fn(([p])=>{const q=fract(p.mul(.1031)).toVar();q.addAssign(dot(q,q.zyx.add(31.32)));return fract(q.x.add(q.y).mul(q.z))}).setLayout({name:'edfAz',type:'float',inputs:[{name:'p',type:'vec3'}]});
 const cuarto=(p,d,tile,sem,gx,gy,lam)=>{const iv=vec3(1).div(max(abs(d),vec3(1e-4))).toVar(),t2=mix(p,vec2(1).sub(p),step(vec2(0),d.xy)).mul(iv.xy).toVar(),t=min(iv.z,min(t2.x,t2.y)).toVar();
  const h=vec3(p.add(d.xy.mul(t)),d.z.mul(t)).toVar(),tl=vec2(tile.mod(4),floor(tile.mul(.25))).toVar();
  const tab=floor(h.x.mul(9)),sue=select(tile.greaterThan(7.5),vec3(.42,.39,.35),vec3(.36,.22,.12)).mul(fract(tab.mul(.37).add(floor(h.z.mul(3).add(tab.mul(.5))).mul(.61))).mul(.3).add(.8));
  const c=select(t.greaterThan(iv.z.sub(1e-5)),texture(T.fondo,tl.add(clamp(h.xy,.012,.988)).mul(.25)).grad(gx,gy).rgb,select(t2.x.lessThan(t2.y),mix(vec3(.62,.55,.44),vec3(.5,.55,.55),sem).mul(select(h.y.lessThan(.05),float(1.25),float(1))),select(d.y.lessThan(0),sue,vec3(.8,.79,.76)))).toVar();
  const tm=iv.z.mul(.45),pm=p.add(d.xy.mul(tm)),m=texture(T.mueble,tl.add(clamp(pm,.012,.988)).mul(.25)).grad(gx,gy),ma=m.a.mul(step(tm,t)).toVar();
  c.assign(mix(c,m.rgb,ma));h.assign(mix(h,vec3(pm,.45),ma));const l=h.sub(vec3(.5,.96,.5)).mul(vec3(1,.8,1)).toVar();
  return c.mul(mix(1,.2,h.z).mul(h.y.mul(-.55).add(1.15)).mul(.72).mul(dia).add(lam.div(dot(l,l).mul(3).add(1))))};
 const cielo=(Rr,s)=>{const hor=GT.U(SKYU.uHor),zen=GT.U(SKYU.uZen);return mix(hor.mul(vec3(.36,.35,.34)),mix(hor,zen,clamp(Rr.y.mul(1.2),0,1)),smoothstep(.12,.3,Rr.y.add(s.mul(.12)))).mul(GT.U(SKYU.uNight).mul(.75).oneMinus())};
 return EDF.N={az,cuarto,cielo}};
// marco de una pared a partir de derivadas: cuánto avanza el mundo por cada unidad de u y de v
const EDF_MARCO=`vec3 pxW=dFdx(vWF),pyW=dFdy(vWF);float dtE=e1.x*e2.y-e2.x*e1.y;dtE=abs(dtE)<1e-14?1e-14:dtE;vec3 dPu=(pxW*e2.y-pyW*e1.y)/dtE,dPv=(pyW*e1.x-pxW*e2.x)/dtE;
 vec3 Nn=normalize(cross(pxW,pyW));vec3 Vw=normalize(vWF-cameraPosition);if(dot(Nn,Vw)>0.)Nn=-Nn;float vz=max(-dot(Vw,Nn),.1);vec2 dv=vec2(dot(Vw,dPu)/max(dot(dPu,dPu),1e-12),dot(Vw,dPv)/max(dot(dPv,dPv),1e-12))/vz;`;
// la dirección del rayo sale de la normal del vértice: con derivadas temblaba de cerca
const EDF_FINO=`{if(dot(vNW,vNW)>1e-8){vec3 nw=normalize(vNW);Nn=dot(nw,Vw)>0.?-nw:nw;vz=max(-dot(Vw,Nn),.1);}vec3 Tw=normalize(vec3(Nn.z+1e-5,0.,-Nn.x));dv=vec2(dot(Vw,Tw)*sign(dot(dPu,Tw))*20.,Vw.y*13.333)/vz;}`;
const EDF_REFLEJO=`{vec3 Rr=reflect(edV,edN);float fr=.07+.6*pow(1.-clamp(-dot(edV,edN),0.,1.),5.);outgoingLight=mix(outgoingLight,edCielo(Rr,uHor,uZen,edS)*(1.-.75*uNf),gla*fr);}
    #include <opaque_fragment>`;
// cortinas: dos paños con pliegues pegados al cristal (x0..x1 = hueco de la ventana)
const EDF_CORT=`{float hc=azF(edC+vec3(3.,1.,7.));if(hc>.5){float pc=p.x+d.x*.05,an=(x1-x0)*(hc>.86?.52:.12+.3*fract(hc*7.3)),dl=min(pc-x0,x1-pc);if(dl<an){vec3 te=hc<.62?vec3(.80,.78,.73):hc<.8?vec3(.66,.60,.50):vec3(.45,.50,.52);edI=te*(.82+.18*sin(pc*120.+sin(p.y*5.)))*(.42*uEdDia+lam*.32);}}}`;
EDF.glFr=(m,k)=>{const b=k==='b';
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UF,EDF.uni(),{uZen:SKYU.uZen,uHor:SKYU.uHor,uNf:SKYU.uNight});
  sh.vertexShader='attribute float fsh;attribute vec4 fcol;varying float vFs;varying vec4 vFc;varying vec3 vWF,vNW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vNW=mat3(modelMatrix)*normal;vWF=(modelMatrix*vec4(transformed,1.)).xyz;vFs=fsh;vFc=fcol;');
  sh.fragmentShader='uniform float uLuz,uNf;uniform vec3 uZen,uHor;varying vec3 vWF,vNW;varying float vFs;varying vec4 vFc;float gla,edS;vec3 edI,edN,edV;\nfloat hF(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+EDF_GLSL+sh.fragmentShader
   .replace('#include <map_fragment>',`
    vec2 uvF=vMapUv;float plr=(1.-uvF.y)*18.-vFs,pl=max(plr,0.);float fl=floor(pl),bay=floor(uvF.x);vec2 cu=vec2(fract(uvF.x),fract(pl));vec2 e1=vec2(dFdx(uvF.x),dFdx(plr)),e2=vec2(dFdy(uvF.x),dFdy(plr));
    ${EDF_MARCO}${EDF_FINO}edN=Nn;edV=Vw;vec2 sq=floor((vWF+dPu*(.5-cu.x)).xz*1.6);vec3 edC=vec3(bay,sq)+vec3(0.,fl*3.,fl*5.);
    float hb=azF(vec3(bay,sq)),hp=azF(edC+vec3(5.,2.,3.));edS=hp-.5;
    float var_=fl<.5?floor(azF(vec3(bay,sq+7.))*3.999):(hb<${EDF.BAL.toFixed(3)}?1.:(hp<.12?3.:(hp<.55?0.:2.)));float fila=fl<.5?0.:1.;
    vec2 dx=vec2(e1.x*.25,e1.y*.5),dy=vec2(e2.x*.25,e2.y*.5);vec4 smp=textureGrad(map,vec2((var_+cu.x)*.25,(fila+cu.y)*.5),dx,dy);
    vec4 Rw=vec4(.203,.24,.797,.823);float rp=.0042;bool tie=false;
    if(fl>.5){if(abs(var_-1.)<.5)Rw=vec4(.234,.156,.766,.885);${b?'else if(var_>2.5){Rw=vec4(.04,.115,.96,.9);rp=.0018;}':''}}
    else{${b?'if(var_<.5){Rw=vec4(.047,.031,.953,.74);tie=true;}else if(var_<1.5){Rw=vec4(.281,.031,.719,.80);rp=.008;}else if(var_<2.5){Rw=vec4(.0625,.031,.9375,.79);rp=.006;}else{Rw=vec4(.047,.031,.953,.625);tie=true;}'
      :'if(var_>2.5){Rw=vec4(.094,.031,.906,.76);rp=.006;}else if(abs(var_-1.)>.5){Rw=vec4(.344,.031,.656,.72);rp=.006;}'}}
    vec2 c2=cu;if(cu.x>Rw.x&&cu.x<Rw.z&&cu.y>Rw.y&&cu.y<Rw.w){c2=cu+dv*rp;
     if(c2.x<Rw.x||c2.x>Rw.z)smp=vec4(vec3(.55),1.);else if(c2.y>Rw.w)smp=vec4(vec3(.36),1.);else if(c2.y<Rw.y)smp=vec4(vec3(.82),1.);
     else{smp=textureGrad(map,vec2((var_+c2.x)*.25,(fila+c2.y)*.5),dx,dy);float ed=min(min(c2.x-Rw.x,Rw.z-c2.x)*.05,min(c2.y-Rw.y,Rw.w-c2.y)*.075);smp.rgb*=mix(.5,1.,smoothstep(0.,.0032,ed))*mix(.6,1.,smoothstep(0.,.006,(Rw.w-c2.y)*.075));}}
    gla=1.-smoothstep(.82,.9,smp.a);
    if(vFc.a>1.5){vec3 base=vFc.rgb;
     if(vFc.a>2.5){float ry=vWF.y*115.;float row=floor(ry);float u=(vWF.x+vWF.z)*58.+fract(row*.5);float jh=smoothstep(.0,.07,fract(ry))*smoothstep(1.,.93,fract(ry)),jv=smoothstep(.0,.05,fract(u))*smoothstep(1.,.95,fract(u));
      float bl=hF(vec3(floor(u),row,7.));base*=(.9+.13*bl)*mix(.78,1.,jh*jv);}
     else base*=.97+.05*hF(floor(vWF*240.));
     diffuseColor.rgb=base*mix(vec3(1.),smp.rgb*1.12,.85);}
    else diffuseColor.rgb*=smp.rgb;
    diffuseColor.rgb*=mix(.7,1.,smoothstep(0.,.5,pl))*(1.-gla);edI=vec3(0.);
    if(gla>.01){float hl=hF(vec3(bay,fl,0.)+sq.xyx);vec3 lam=tie?vec3(1.,.85,.64)*(.42*uEdDia+1.1*uLuz):vec3(1.,.74,.45)*(step(.5,hl)*uLuz*(1.1+.8*fract(hl*17.)));
     float x0=Rw.x,x1=Rw.z;vec2 p=clamp(c2,.002,.998);vec3 d=vec3(dv*(tie?.075:.058),1.);float ti=tie?8.+floor(hp*6.99):floor(azF(edC+vec3(9.,4.,1.))*7.99);
     edI=edCuarto(p,d,ti,hp,vec2(e1)*.4,vec2(e2)*.4,lam);if(!tie)${EDF_CORT}}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.08,gla);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=edI*gla;')
   .replace('#include <opaque_fragment>',EDF_REFLEJO)};
 m.customProgramCacheKey=()=>'edFr'+k;m.needsUpdate=true};
// fachadas de granito y de galería (textura pequeña): la habitación entra por los huecos oscuros de la foto
EDF.glFv=m=>{const gal=/galeria/.test(m.name||'');if(!gal&&!/granito/.test(m.name||''))return false;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UF,EDF.uni(),{uZen:SKYU.uZen,uHor:SKYU.uHor,uNf:SKYU.uNight});
  sh.vertexShader='varying vec3 vWF;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWF=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='uniform float uLuz,uNf;uniform vec3 uZen,uHor;varying vec3 vWF;float gla,edS;vec3 edI,edN,edV;\nfloat hF(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+EDF_GLSL+sh.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec2 cE=vec2(vMapUv.x*${gal?'1.':'2.'},(1.-vMapUv.y)*18.);vec2 e1=dFdx(cE),e2=dFdy(cE);${EDF_MARCO}edN=Nn;edV=Vw;vec3 sR=sampledDiffuseColor.rgb;
    gla=max(1.-smoothstep(.30,.42,dot(sR,vec3(.333))),step(dot(sR,vec3(.333)),.74)*step(.04,sR.b-sR.r))*step(1.,cE.y);diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.55,cE.y))*(1.-gla);
    vec3 edC=vec3(floor(cE),floor((vWF+dPu*(.5-fract(cE.x))).x*3.));edS=azF(edC)-.5;edI=vec3(0.);
    if(gla>.01){float hl=azF(edC+5.);vec3 lam=vec3(1.,.74,.45)*(step(.5,hl)*uLuz*1.5);float x0=${gal?'.04':'.2'},x1=${gal?'.96':'.8'};vec2 p=clamp(fract(cE)+dv*.003,.002,.998);vec3 d=vec3(dv*.055,1.);
     edI=edCuarto(p,d,floor(azF(edC+9.)*7.99),hl,e1*.4,e2*.4,lam);${EDF_CORT}}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.08,gla);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=edI*gla;')
   .replace('#include <opaque_fragment>',EDF_REFLEJO)};
 m.customProgramCacheKey=()=>'edFv'+(gal?1:0);m.needsUpdate=true;return true};
// --- lo mismo en TSL
EDF.nMarco=(u,v)=>{const{dFdx,dFdy,cross,normalize,select,dot,vec2,max,abs,cameraPosition,positionWorld:W}=TSL,px=dFdx(W).toVar(),py=dFdy(W).toVar(),e1=vec2(dFdx(u),dFdx(v)).toVar(),e2=vec2(dFdy(u),dFdy(v)).toVar();
 const d0=e1.x.mul(e2.y).sub(e2.x.mul(e1.y)),dt=select(abs(d0).lessThan(1e-14),TSL.float(1e-14),d0).toVar(),dPu=px.mul(e2.y).sub(py.mul(e1.y)).div(dt).toVar(),dPv=py.mul(e1.x).sub(px.mul(e2.x)).div(dt).toVar();
 const Vw=normalize(W.sub(cameraPosition)).toVar(),N0=normalize(cross(px,py)),Nn=select(dot(N0,Vw).greaterThan(0),N0.negate(),N0).toVar(),vz=max(dot(Vw,Nn).negate(),.1);
 return{e1,e2,dPu,Vw,Nn,dv:vec2(dot(Vw,dPu).div(max(dot(dPu,dPu),1e-12)),dot(Vw,dPv).div(max(dot(dPv,dPv),1e-12))).div(vz).toVar()}};
EDF.nFino=M=>{const{vec2,vec3,select,dot,max,normalize,sign,normalWorldGeometry:g}=TSL,N=select(dot(g,M.Vw).greaterThan(0),g.negate(),g).toVar(),T=normalize(vec3(N.z.add(1e-5),0,N.x.negate())),vz=max(dot(M.Vw,N).negate(),.1);M.Nn=N;M.dv=vec2(dot(M.Vw,T).mul(sign(dot(M.dPu,T))).mul(20),M.Vw.y.mul(13.333)).div(vz).toVar();return M};
EDF.nReflejo=(M,s)=>{const{reflect,pow,clamp,dot}=TSL,F=pow(clamp(dot(M.Vw,M.Nn).negate(),0,1).oneMinus(),5).mul(.6).add(.07);return{F,c:EDF.tsl().cielo(reflect(M.Vw,M.Nn),s)}};
// cuarto con cortinas; se calcula solo donde hay cristal
EDF.nInterior=(gla,p0,dv,prof,tile,C,x0,x1,gx,gy,lam,cort)=>{const{Fn,If,vec3,clamp,min,select,sin,fract}=TSL,N=EDF.tsl(),dia=GT.U(UEDF.uEdDia);
 return Fn(()=>{const o=vec3(0).toVar();If(gla.greaterThan(.01),()=>{const p=clamp(p0,.002,.998).toVar(),d=vec3(dv.mul(prof),1).toVar();o.assign(N.cuarto(p,d,tile,N.az(C.add(5)),gx,gy,lam));
  const hc=N.az(C.add(vec3(3,1,7))).toVar(),pc=p.x.add(d.x.mul(.05)),an=x1.sub(x0).mul(select(hc.greaterThan(.86),TSL.float(.52),fract(hc.mul(7.3)).mul(.3).add(.12)));
  If(hc.greaterThan(.5).and(cort).and(min(pc.sub(x0),x1.sub(pc)).lessThan(an)),()=>{o.assign(select(hc.lessThan(.62),vec3(.8,.78,.73),select(hc.lessThan(.8),vec3(.66,.6,.5),vec3(.45,.5,.52))).mul(sin(pc.mul(120).add(sin(p.y.mul(5)))).mul(.18).add(.82)).mul(dia.mul(.42).add(lam.mul(.32))))})});return o})()};
EDF.gpuFr=(m,k,map,uvF)=>{const{vec2,vec3,vec4,float,floor,fract,mix,smoothstep,step,max,min,select,texture,uniform,attribute,positionWorld:W}=TSL,N=EDF.tsl(),b=k==='b',uLuz=GT.U(UF.uLuz),dia=GT.U(UEDF.uEdDia);
 const fsh=attribute('fsh','float'),fcol=attribute('fcol','vec4'),plr=uvF.y.oneMinus().mul(18).sub(fsh),pl=max(plr,0),fl=floor(pl).toVar(),bay=floor(uvF.x).toVar(),cu=vec2(fract(uvF.x),fract(pl)).toVar();
 const M=EDF.nFino(EDF.nMarco(uvF.x,plr)),{e1,e2,dv}=M,sq=floor(W.add(M.dPu.mul(cu.x.oneMinus().sub(.5))).xz.mul(1.6)).toVar(),C=vec3(bay,sq).add(vec3(0,fl.mul(3),fl.mul(5))).toVar();
 const hb=N.az(vec3(bay,sq)),hp=N.az(C.add(vec3(5,2,3))).toVar(),pb=fl.lessThan(.5);
 const var_=select(pb,floor(N.az(vec3(bay,sq.add(7))).mul(3.999)),select(hb.lessThan(EDF.BAL),float(1),select(hp.lessThan(.12),float(3),select(hp.lessThan(.55),float(0),float(2))))).toVar(),fila=select(pb,float(0),float(1)).toVar();
 const es=n=>var_.greaterThan(n-.5).and(var_.lessThan(n+.5)),V4=(x,y,z,w)=>vec4(x,y,z,w),ven=V4(.203,.24,.797,.823);
 const arr=select(es(1),V4(.234,.156,.766,.885),b?select(es(3),V4(.04,.115,.96,.9),ven):ven);
 const baj=b?select(es(0),V4(.047,.031,.953,.74),select(es(1),V4(.281,.031,.719,.8),select(es(2),V4(.0625,.031,.9375,.79),V4(.047,.031,.953,.625)))):select(es(3),V4(.094,.031,.906,.76),select(es(1),ven,V4(.344,.031,.656,.72)));
 const Rw=select(pb,baj,arr).toVar(),rp=select(pb,b?select(es(1),float(.008),select(es(2),float(.006),float(.0042))):select(es(1),float(.0042),float(.006)),b?select(es(3),float(.0018),float(.0042)):float(.0042));
 const tie=b?pb.and(es(0).or(es(3))):pb.and(fl.lessThan(-1));
 const dx=vec2(e1.x.mul(.25),e1.y.mul(.5)),dy=vec2(e2.x.mul(.25),e2.y.mul(.5)),S=c=>texture(map,vec2(var_.add(c.x).mul(.25),fila.add(c.y).mul(.5))).grad(dx,dy);
 const den=cu.x.greaterThan(Rw.x).and(cu.x.lessThan(Rw.z)).and(cu.y.greaterThan(Rw.y)).and(cu.y.lessThan(Rw.w)),c2=select(den,cu.add(dv.mul(rp)),cu).toVar();
 const ed=min(min(c2.x.sub(Rw.x),Rw.z.sub(c2.x)).mul(.05),min(c2.y.sub(Rw.y),Rw.w.sub(c2.y)).mul(.075)),s2=S(c2).toVar(),fon=vec4(s2.rgb.mul(select(den,mix(.5,1,smoothstep(0,.0032,ed)).mul(mix(.6,1,smoothstep(0,.006,Rw.w.sub(c2.y).mul(.075)))),float(1))),s2.a);
 const smp=select(den.and(c2.x.lessThan(Rw.x).or(c2.x.greaterThan(Rw.z))),vec4(vec3(.55),1),select(den.and(c2.y.greaterThan(Rw.w)),vec4(vec3(.36),1),select(den.and(c2.y.lessThan(Rw.y)),vec4(vec3(.82),1),fon))).toVar();
 const gla=smoothstep(.82,.9,smp.a).oneMinus().toVar(),uCol=uniform(new THREE.Color(1,1,1)).onObjectUpdate(({material:o},n)=>{if(o&&o.color)EDF.tono(o.color,n.value)});   // el color de cada edificio: con un uniform fijo todos salían con el del primero
 const ry=W.y.mul(115),row=floor(ry),uu=W.x.add(W.z).mul(58).add(fract(row.mul(.5))),jh=smoothstep(0,.07,fract(ry)).mul(smoothstep(1,.93,fract(ry))),jv=smoothstep(0,.05,fract(uu)).mul(smoothstep(1,.95,fract(uu)));
 const base=fcol.rgb.mul(select(fcol.a.greaterThan(2.5),GT.hF(vec3(floor(uu),row,7)).mul(.13).add(.9).mul(mix(.78,1,jh.mul(jv))),GT.hF(floor(W.mul(240))).mul(.05).add(.97)));
 const col=select(fcol.a.greaterThan(1.5),base.mul(mix(vec3(1),smp.rgb.mul(1.12),.85)),uCol.mul(smp.rgb)),R=EDF.nReflejo(M,hp.sub(.5));
 const cel=vec3(bay,fl,0).add(vec3(sq.x,sq.y,sq.x)),lam=select(tie,vec3(1,.85,.64).mul(dia.mul(.42).add(uLuz.mul(1.1))),GT.ventanaCol(cel).mul(GT.ventanaOn(cel)).mul(uLuz).mul(1.1));
 const int=EDF.nInterior(gla,c2,dv,select(tie,float(.075),float(.058)),select(tie,floor(hp.mul(6.99)).add(8),floor(N.az(C.add(vec3(9,4,1))).mul(7.99))),C,Rw.x,Rw.z,e1.mul(.4),e2.mul(.4),lam,tie.not());
 m.colorNode=col.mul(mix(.7,1,smoothstep(0,.5,pl))).mul(gla.oneMinus());m.roughnessNode=mix(.82,.08,gla);m.emissiveNode=mix(int,R.c,R.F).mul(gla);m.customProgramCacheKey=()=>'edFr'+k;m.needsUpdate=true};
// con el modo realista: la pared es la suya (rlVivienda) y aquí se ponen el hueco hundido y la habitación detrás de su cristal
EDF.capaRl=(m,gla,{M,c2,dv,C,Rw,tie,lam,rev})=>{const{float,select,mix,floor,vec3}=TSL,N=EDF.tsl(),h=N.az(C.add(vec3(5,2,3))),R=EDF.nReflejo(M,h.sub(.5)),g=(rev?select(rev,float(0),gla):gla).toVar();
 const int=EDF.nInterior(g,c2,dv,select(tie,float(.075),float(.058)),select(tie,floor(h.mul(6.99)).add(8),floor(N.az(C.add(vec3(9,4,1))).mul(7.99))),C,Rw.x,Rw.z,M.e1.mul(.4),M.e2.mul(.4),lam.mul(.75),tie.not());
 const c=rev?select(rev,vec3(.27,.26,.245),m.colorNode):m.colorNode;m.colorNode=c.mul(g.oneMinus());m.emissiveNode=mix(int,R.c,R.F).mul(g)};
EDF.gpuRl=(m,k,uvF)=>{const{vec2,vec3,vec4,float,floor,fract,select,max,clamp,attribute,positionWorld:W}=TSL,N=EDF.tsl(),b=k==='b',uLuz=GT.U(UF.uLuz),dia=GT.U(UEDF.uEdDia);
 const fsh=attribute('fsh','float'),fcol=attribute('fcol','vec4'),plr=uvF.y.oneMinus().mul(18).sub(fsh),pl=max(plr,0),fl=floor(pl).toVar(),bay=floor(uvF.x).toVar(),cu0=vec2(fract(uvF.x),fract(pl)).toVar();
 const M=EDF.nFino(EDF.nMarco(uvF.x,plr)),{e1,e2,dv}=M,sq=floor(W.add(M.dPu.mul(cu0.x.oneMinus().sub(.5))).xz.mul(1.6)).toVar(),C=vec3(bay,sq).add(vec3(0,fl.mul(3),fl.mul(5))).toVar(),hp=N.az(C.add(vec3(5,2,3))),pb=fl.lessThan(.5);
 const var_=select(pb,floor(N.az(vec3(bay,sq.add(7))).mul(3.999)),select(N.az(vec3(bay,sq)).lessThan(EDF.BAL),float(1),select(hp.lessThan(.12),float(3),select(hp.lessThan(.55),float(0),float(2))))).toVar(),fila=select(pb,float(0),float(1)).toVar();
 // huecos del atlas horneado que van hundidos (las galerías y los escaparates sobresalen y se dejan)
 const es=n=>var_.greaterThan(n-.5).and(var_.lessThan(n+.5)),Rw=(b?select(es(1),vec4(.276,.085,.724,.818),vec4(.262,.318,.738,.788)):select(es(1),vec4(.347,.085,.653,.818),vec4(.347,.3,.653,.808))).toVar(),hun=pb.not().and(b?es(3).not():fl.greaterThan(-1));
 const den=hun.and(cu0.x.greaterThan(Rw.x)).and(cu0.x.lessThan(Rw.z)).and(cu0.y.greaterThan(Rw.y)).and(cu0.y.lessThan(Rw.w)),c2=select(den,cu0.add(dv.mul(.0032)),cu0).toVar(),rev=den.and(c2.x.lessThan(Rw.x).or(c2.x.greaterThan(Rw.z)).or(c2.y.greaterThan(Rw.w)).or(c2.y.lessThan(Rw.y)));
 // de cerca ya está el balcón de verdad: se borra el pintado (de lejos se queda)
 const cu1=select(den,clamp(c2,Rw.xy,Rw.zw),c2),bor=pb.not().and(es(1)).and(cu1.y.lessThan(.43)).and(TSL.length(W.sub(TSL.cameraPosition)).lessThan(GT.U(UEDF.uEdMon))),cu=select(bor,select(den,vec2(cu1.x,.43),vec2(.06,cu1.y.max(.1))),cu1).toVar(),at=vec2(var_.add(cu.x).div(4),fila.add(cu.y).div(2)),dx=vec2(e1.x.mul(.25),e1.y.mul(.5)),dy=vec2(e2.x.mul(.25),e2.y.mul(.5)),sd=vec3(sq.x.mul(1.7),0,sq.y.mul(2.3)),cel=vec3(bay,fl,0).add(vec3(sq.x,sq.y,sq.x));
 const tie=b?pb.and(es(2).not()):pb.and(fl.lessThan(-1)),X=vec4(select(hun,Rw.x,float(.04)),0,select(hun,Rw.z,float(.96)),1);
 rlVivienda(m,k,{u:uvF.x,pl,fcol,bay,fl,sd,var_,fila,cu,at,dx,dy,uLuz,edf:{M,c2:cu1,dv,C,Rw:X,rev,tie,lam:select(tie,vec3(1,.85,.64).mul(dia.mul(.5).add(uLuz.mul(1.2))),GT.ventanaCol(cel).mul(GT.ventanaOn(cel)).mul(uLuz).mul(1.1))}})};
EDF.gpuFv=(m,uvF,sm)=>{const gal=/galeria/.test(m.name||'');if(!gal&&!/granito/.test(m.name||''))return false;const{vec2,vec3,float,floor,fract,mix,smoothstep,step,max,dot,positionWorld:W}=TSL,N=EDF.tsl(),uLuz=GT.U(UF.uLuz);
 const c=vec2(uvF.x.mul(gal?1:2),uvF.y.oneMinus().mul(18)),M=EDF.nMarco(c.x,c.y),lu=dot(sm.rgb,vec3(.333)),gla=max(smoothstep(.3,.42,lu).oneMinus(),step(lu,.74).mul(step(.04,sm.b.sub(sm.r)))).mul(step(1,c.y)).toVar();
 const C=vec3(floor(c),floor(W.add(M.dPu.mul(fract(c.x).oneMinus().sub(.5))).x.mul(3))).toVar(),R=EDF.nReflejo(M,N.az(C).sub(.5)),lam=GT.ventanaCol(C).mul(GT.ventanaOn(C)).mul(uLuz);
 const int=EDF.nInterior(gla,fract(c).add(M.dv.mul(.003)),M.dv,.055,floor(N.az(C.add(9)).mul(7.99)),C,float(gal?.04:.2),float(gal?.96:.8),M.e1.mul(.4),M.e2.mul(.4),lam,lam.x.greaterThan(-1));
 GT.cadena(m,b=>b.mul(mix(.62,1,smoothstep(0,.55,c.y))).mul(gla.oneMinus()));m.roughnessNode=mix(.85,.08,gla);m.emissiveNode=mix(int,R.c,R.F).mul(gla);m.customProgramCacheKey=()=>'edFv'+(gal?1:0);m.needsUpdate=true;return true};
// huecos de pie de calle (escaparates, portales, garajes y galerías): un cuadro con su frente dibujado, hundido según el tipo, y el
// local o el portal detrás. Atributo dat = [frente, interior, azar, hundido]
EDF.mHueco=()=>{if(EDF.MH)return EDF.MH;const m=EDF.MH=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,map:EDF.tex().frente});m.name='edf_huecos';m.userData.noMate=1;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UF,EDF.uni(),{uZen:SKYU.uZen,uHor:SKYU.uHor,uNf:SKYU.uNight});
  sh.vertexShader='attribute vec4 dat;attribute vec2 tam;varying vec4 vDa;varying vec2 vTa;varying vec3 vWF,vNW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWF=(modelMatrix*vec4(transformed,1.)).xyz;vDa=dat;vTa=tam;vNW=mat3(modelMatrix)*normal;');
  sh.fragmentShader='uniform float uLuz,uNf;uniform vec3 uZen,uHor;varying vec3 vWF,vNW;varying vec4 vDa;varying vec2 vTa;float gla,edS;vec3 edI,edN,edV;\n'+EDF_GLSL+sh.fragmentShader
   .replace('#include <map_fragment>',`vec2 cu=vMapUv;vec2 e1=dFdx(cu),e2=dFdy(cu);vec3 Nn=normalize(vNW),Vw=normalize(vWF-cameraPosition);float vz=max(-dot(Vw,Nn),.1);vec2 dv=vec2(dot(Vw,vec3(Nn.z,0.,-Nn.x))/vTa.x,Vw.y/vTa.y)/vz;edN=Nn;edV=Vw;float fr=floor(vDa.x+.5),ti=floor(vDa.y+.5);edS=vDa.z-.5;vec2 c2=cu+dv*vDa.w,tl=vec2(mod(fr,4.),floor(fr*.25));vec4 smp;
    if(c2.x<0.||c2.x>1.)smp=vec4(vec3(.40,.385,.36),1.);else if(c2.y>1.)smp=vec4(vec3(.26,.25,.24),1.);else if(c2.y<0.)smp=vec4(vec3(.50,.49,.46),1.);
    else{smp=textureGrad(map,(tl+clamp(c2,.004,.996))*.25,e1*.25,e2*.25);smp.rgb/=max(smp.a,.05);if(vDa.w>.001){float ed=min(min(c2.x,1.-c2.x),1.-c2.y);smp.rgb*=mix(.5,1.,smoothstep(0.,.12,ed));}}
    gla=1.-smp.a;diffuseColor.rgb*=smp.rgb*smp.a;edI=vec3(0.);
    if(gla>.01){vec3 edC=vec3(floor(vDa.z*977.),ti,fr);bool ho=ti<7.5;float hl=azF(edC+1.);vec3 lam=ho?vec3(1.,.74,.45)*(step(.5,hl)*uLuz*1.6):vec3(1.,.86,.66)*((ti>14.5?.16:.42)*uEdDia+(ti>14.5?.8:1.15)*uLuz);
     float x0=0.,x1=1.;vec2 p=clamp(c2,.002,.998);vec3 d=vec3(dv*(ho?.05:.075),1.);edI=edCuarto(p,d,ti,vDa.z,e1*.4,e2*.4,lam);if(ho)${EDF_CORT}}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.06,gla);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=edI*gla;')
   .replace('#include <opaque_fragment>',EDF_REFLEJO)};
 m.customProgramCacheKey=()=>'edHue';
 if(typeof TSL!=='undefined'&&typeof GT!=='undefined'&&GT.U){GT.ini();const{vec2,vec3,vec4,float,floor,mix,smoothstep,min,max,clamp,select,texture,attribute,uv}=TSL,N=EDF.tsl(),uLuz=GT.U(UF.uLuz),dia=GT.U(UEDF.uEdDia),da=attribute('dat','vec4'),cu=uv(),M=(()=>{const{normalize,dot,dFdx,dFdy,cameraPosition,positionWorld:W,normalWorldGeometry:Nn}=TSL,ta=attribute('tam','vec2'),Vw=normalize(W.sub(cameraPosition)).toVar();return{e1:dFdx(cu),e2:dFdy(cu),Vw,Nn,dv:vec2(dot(Vw,vec3(Nn.z,0,Nn.x.negate())).div(ta.x),Vw.y.div(ta.y)).div(max(dot(Vw,Nn).negate(),.1)).toVar()}})(),fr=floor(da.x.add(.5)),ti=floor(da.y.add(.5)).toVar(),c2=cu.add(M.dv.mul(da.w)).toVar();
  const t0=texture(EDF.T.frente,vec2(fr.mod(4),floor(fr.mul(.25))).add(clamp(c2,.004,.996)).mul(.25)).grad(M.e1.mul(.25),M.e2.mul(.25)).toVar(),ed=min(min(c2.x,c2.x.oneMinus()),c2.y.oneMinus());
  const smp=select(c2.x.lessThan(0).or(c2.x.greaterThan(1)),vec4(.4,.385,.36,1),select(c2.y.greaterThan(1),vec4(.26,.25,.24,1),select(c2.y.lessThan(0),vec4(.5,.49,.46,1),vec4(t0.rgb.div(max(t0.a,.05)).mul(select(da.w.greaterThan(.001),mix(.5,1,smoothstep(0,.12,ed)),float(1))),t0.a)))).toVar();
  const gla=smp.a.oneMinus().toVar(),C=vec3(floor(da.z.mul(977)),ti,fr).toVar(),ho=ti.lessThan(7.5),hall=ti.greaterThan(14.5),R=EDF.nReflejo(M,da.z.sub(.5));
  const lam=select(ho,GT.ventanaCol(C).mul(GT.ventanaOn(C)).mul(uLuz).mul(1.1),vec3(1,.86,.66).mul(dia.mul(select(hall,float(.16),float(.42))).add(uLuz.mul(select(hall,float(.8),float(1.15))))));
  const int=EDF.nInterior(gla,c2,M.dv,select(ho,float(.05),float(.075)),ti,C,float(0),float(1),M.e1.mul(.4),M.e2.mul(.4),lam,ho);
  m.colorNode=smp.rgb.mul(smp.a);m.roughnessNode=mix(.6,.06,gla);m.emissiveNode=mix(int,R.c,R.F).mul(gla)}
 return m};
// ---------- fin de edificios_base.js
