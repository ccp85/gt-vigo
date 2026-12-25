// ---------- luces de villancico colgadas de las calles (lucesvillancico.js)
// Los arcos reales de la Navidad de Vigo 2026, según las fotos del autor: filas de motivos de tubo LED que cruzan la calle de
// fachada a fachada, con FUN FUN FUN, RIN RIN, pandereta y zambomba entre notas y claves de sol, en ámbar y blanco frío.
// Calles: Venezuela, Urzaiz, Policarpo Sanz y la Alameda (Praza de Compostela).
// La Gran Vía lleva los suyos (k = 'gv'): filas de cuadros de marco blanco, con hilos de puntos azulados, cintas doradas
// entrelazadas, una estrella de hielo en el centro y otra violeta en una esquina, en dos dibujos que se alternan.
// Colón también (k = 'co'): un medallón a un lado (alternando) y dos paneles de olas enfrentados, con cintas azules y doradas,
// bolas, media luna y lluvia de puntos; y los troncos de sus palmeras (urzaizcolon.js), forrados de luz cálida.
// · Son planos de una sola cara dibujada: por detrás se leen del revés, como en la calle.
// · El ámbar y el blanco van por separado y se alternan, como los de verdad. De día se ven los tubos apagados.
// · En la misión «Encendido de luces» empiezan apagados: cada fila se enciende al pasar por debajo o al encender el arco de la misión que tiene al lado, y Venezuela, el este de Urzaiz,
//   el final de Colón y la Alameda se encienden en cadena al llegar a su cruce. Al acabar la misión están todos encendidos.
// Todo va en cuatro mallas (cables, tubos, halo y luz en el suelo), así que apenas cuesta. ?villancico=0 lo quita.
const LVN={A:[],m:null,ruta:null,t:0,tex:null,off:/[?&]villancico=0/.test(location.search)};window.__LVN=LVN;
// calle, hacia dónde mira quien la lee del derecho, zona y si se enciende en cadena (desde qué y)
const LVN_C=[
 {n:['Avenida da Gran Vía'],d:[.4,-.92],k:'gv',ok:(x,y)=>y>22.1&&y<29.45&&x>93},
 {n:['Rúa de Urzaiz','Rúa de Urzáiz'],d:[-1,-.35],k:'ur',ok:(x,y)=>x>93.6&&x<105,onda:(x,y)=>x>97.5},
 {n:['Rúa Colón'],d:[0,-1],k:'co',ok:(x,y)=>y>15.5&&y<20,onda:(x,y)=>y<17.5},
 {n:['Rúa Policarpo Sanz'],d:[-1,.05],k:'po',ok:(x,y)=>x>88.35&&x<92.9},
 {n:['Rúa de Venezuela'],d:[-1,-.32],k:'ve',ok:(x,y)=>x>87.3&&x<98.6&&!(x>92.2&&x<94.4&&y<24.87+(x-92.5)*.318),onda:()=>true},
 {n:['Praza de Compostela'],d:[-1,.2],k:'al',ok:(x,y)=>x>88.9&&x<92.95,onda:()=>true}];
const LVN_PASO=.46,LVN_H=.056,LVN_W=.062,LVN_Y=.19,LVN_MAX=.5;
// ---- dibujo de los motivos: 4 columnas (FUN, zambomba, RIN, pandereta) y 2 filas (ámbar y blanco)
function lvnTex(){if(LVN.tex)return LVN.tex;const S=window.LITE?256:512,c=document.createElement('canvas');c.width=S*4;c.height=S*6;const x=c.getContext('2d');
 const AMB=['#e08a10','#ffc04a'],BLA=['#8fc4cc','#eefcff'];x.lineJoin='round';x.lineCap='round';
 // tubo: trazo de color con los LED encima
 const tubo=(p,col,w=2)=>{x.setLineDash([]);x.lineWidth=w;x.strokeStyle=col[0];x.stroke(p);x.lineWidth=w*.62;x.strokeStyle=col[1];x.setLineDash([.01,w*.95]);x.stroke(p);x.setLineDash([])};
 const punto=(a,b,r,col)=>{x.fillStyle=col[0];x.beginPath();x.arc(a,b,r*1.35,0,6.2832);x.fill();x.fillStyle=col[1];x.beginPath();x.arc(a,b,r*.85,0,6.2832);x.fill()};
 const en=(i,j,f)=>{x.save();x.beginPath();x.rect(i*S,j*S,S,S);x.clip();x.translate(i*S,j*S);x.scale(S/100,S/100);f();x.restore()};
 // letras de tubo, solo el contorno, con remates
 const L={F:'M0 0H15V6H11V4.5H6.5V9H12V13H6.5V20H9V24H0V20H2V4H0Z',U:'M0 0H8V4H6.5V17Q6.5 20 9 20Q11.5 20 11.5 17V4H10V0H18V4H16V17Q16 24 9 24Q2 24 2 17V4H0Z',N:'M0 0H6.5L12 13V4H10V0H18V4H16.3V24H11.5L6 11V20H8V24H0V20H1.7V4H0Z',
  R:'M0 0H10Q17 0 17 7Q17 12 13 13.5L16 20H18V24H12L8 14.5H6.5V20H8V24H0V20H2V4H0ZM6.5 4.5V10H9.5Q12.3 10 12.3 7.2Q12.3 4.5 9.5 4.5Z',I:'M0 0H9V4H7V20H9V24H0V20H2V4H0Z'};
 const AN={F:15.5,U:18.5,N:18.5,R:18.5,I:9.5};
 const texto=(t,a,b,k,col,w)=>{for(const h of t){const p=new Path2D();p.addPath(new Path2D(L[h]),new DOMMatrix([k,0,0,k,a,b]));x.save();x.globalAlpha=.22;x.fillStyle=col[0];x.fill(p,'evenodd');x.restore();tubo(p,col,w);a+=(AN[h]+1.4)*k}};
 const clave=(a,b,k,col,w)=>{const p=new Path2D();p.addPath(new Path2D('M10 47Q5 52 8 56Q14 59 15 52L10 14Q9 2 14 1Q19 4 15 14Q12 20 6 25Q-1 32 3 39Q9 46 17 40Q22 32 14 28Q6 28 7 35Q8 38 11 38'),new DOMMatrix([k,0,0,k,a,b]));tubo(p,col,w)};
 const pareja=(a,b,k,col,w)=>{const p=new Path2D();p.addPath(new Path2D('M5 22V0H24V22M5 6H24M5 22A4.5 4 0 1 1 4.9 21.4M24 22A4.5 4 0 1 1 23.9 21.4'),new DOMMatrix([k,0,0,k,a,b]));tubo(p,col,w)};
 const nota=(a,b,k,g,col,w)=>{const p=new Path2D();p.addPath(new Path2D('M4 0V26M4 26A5 4.6 0 1 1 3.9 25.4'),new DOMMatrix([k*Math.cos(g),k*Math.sin(g),-k*Math.sin(g),k*Math.cos(g),a,b]));tubo(p,col,w)};
 const aro=(cx,cy,r,a0,a1,col)=>{for(let a=a0;a<=a1;a+=.17)punto(cx+Math.cos(a)*r,cy+Math.sin(a)*r,.75,col)};
 let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 // 0 · FUN FUN FUN
 en(0,0,()=>{texto('FUN',29,8,1,AMB,1.8);texto('FUN',38,37.5,1,AMB,1.8);texto('FUN',22,67,1,AMB,1.8)});
 en(0,1,()=>{clave(8,6,.92,BLA,1.9);pareja(6,68,.86,BLA,1.9);nota(28,44,.75,.35,BLA,1.7);aro(52,50,45,-1.5,1.75,BLA)});
 // 1 · zambomba
 en(1,0,()=>{pareja(24,7,1.35,AMB,2);nota(10,42,1.5,-.18,AMB,2);nota(39,48,1.05,.2,AMB,2);
  for(let k=0;k<46;k++){const a=rn()*6.283,r=Math.sqrt(rn());punto(74+Math.cos(a)*r*15,76+Math.sin(a)*r*12.5+2,.75,AMB)}
  for(let k=0;k<34;k++){const t=k/33;punto(64+t*31+(rn()-.5)*5,6+t*t*42+(rn()-.5)*5,.75,AMB)}});
 en(1,1,()=>{tubo(new Path2D('M61 5L70 53M65 5L74 53'),BLA,1.8);tubo(new Path2D('M56 54Q74 47 92 54Q74 61 56 54Q50 72 57 88L64 95H84L91 88Q98 72 92 54'),BLA,2);tubo(new Path2D('M55 58Q58 69 65 61Q70 73 77 62Q84 72 93 58'),BLA,1.8)});
 // 2 · RIN RIN
 en(2,0,()=>{pareja(24,7,1.3,AMB,2);nota(9,42,1.45,-.18,AMB,2);nota(37,50,.95,.2,AMB,2);aro(52,50,45,-1.5,1.9,AMB)});
 en(2,1,()=>{texto('RIN',45,20,1.05,BLA,1.8);texto('RIN',34,52,1.05,BLA,1.8)});
 // 3 · pandereta con clave y notas
 en(3,0,()=>{const e=(cx,cy,a,b)=>{const p=new Path2D();p.ellipse(cx,cy,a,b,-.42,0,6.2832);return p},arco=(cx,cy,a,b,i,f)=>{const p=new Path2D();p.ellipse(cx,cy,a,b,-.42,i,f);return p};
  tubo(e(38,46,23,40),AMB,2.2);tubo(arco(34.5,48.5,23,40,1.2,4.35),AMB,1.8);tubo(arco(30,51.5,23,40,1.2,4.35),AMB,2.2);
  for(const[a,b,g]of[[9,28,-.1],[11,60,-.5],[29,87,-1]]){const p=new Path2D();p.ellipse(a,b,3.6,8,g,0,6.2832);tubo(p,AMB,1.7)}});
 en(3,1,()=>{for(let k=0;k<105;k++){const a=rn()*6.283,r=Math.sqrt(rn())*.9,u=Math.cos(a)*r*23,v=Math.sin(a)*r*40;punto(38+u*Math.cos(.42)+v*Math.sin(.42),46-u*Math.sin(.42)+v*Math.cos(.42),.75,BLA)}
  clave(68,5,.95,BLA,1.9);pareja(64,69,.82,BLA,1.9);nota(92,52,.72,.35,BLA,1.7)});
 // cuadros de la Gran Vía: filas 2 (dorado) y 3 (blanco, azul y violeta); columnas 0 y 1, dos dibujos; 2 y 3, los mismos del revés
 const AZU=['#2f7fae','#c4ecff'],VIO=['#4a42cc','#c3bfff'],ORO=['#d98a0c','#ffcb4d'];
 const CTA=[['M22 4Q34 22 60 27Q84 36 87 60','M96 10Q80 18 72 33','M87 60Q82 84 56 82Q40 82 28 68Q16 56 4 62','M12 22Q28 34 24 58','M50 80Q30 82 26 97'],
  ['M30 94Q10 66 22 42Q34 18 52 24Q66 32 52 50Q38 66 14 58','M40 72Q66 66 74 40Q80 20 96 12','M62 96Q82 84 78 62Q74 44 95 40','M8 34Q20 20 14 6']].map(l=>l.map(d=>new Path2D(d)));
 const estrella=(cx,cy,R,n,col,w)=>{const q=new Path2D();for(let k=0;k<n;k++){const a=k*6.2832/n-1.5708,f=(t,g)=>[cx+Math.cos(a+g)*R*t,cy+Math.sin(a+g)*R*t],L=(A,B)=>{q.moveTo(...A);q.lineTo(...B)};L([cx,cy],f(1,0));if(n<8){L(f(.55,0),f(.82,.3));L(f(.55,0),f(.82,-.3))}else L(f(.5,.3927),[cx,cy])}tubo(q,col,w)};
 for(let c0=0;c0<4;c0++){const v=c0%2,esp=c0>1,C=CTA[v],gira=f=>()=>{if(esp){x.translate(100,0);x.scale(-1,1)}f()},enCinta=(a,b,w)=>{x.lineWidth=w;const m=x.getTransform();return C.some(q=>x.isPointInStroke(q,m.a*a+m.e,m.d*b+m.f))};
  en(c0,2,gira(()=>{x.beginPath();x.rect(4,4,92,92);x.clip();x.lineCap='butt';// cinta: dos tubos paralelos con la banda de puntos dorados dentro
   for(const q of C){x.globalAlpha=.3;x.strokeStyle=ORO[0];x.lineWidth=9;x.stroke(q);x.globalAlpha=1}
   for(const q of C){const o=document.createElement('canvas');o.width=o.height=S;const g=o.getContext('2d');g.scale(S/100,S/100);g.lineCap='butt';g.strokeStyle=ORO[1];g.lineWidth=10.6;g.stroke(q);g.globalCompositeOperation='destination-out';g.lineWidth=7.6;g.stroke(q);x.drawImage(o,0,0,100,100)}
   for(let k=0;k<1500;k++){const a=4+rn()*92,b=4+rn()*92;if(enCinta(a,b,7))punto(a,b,.62,ORO)}}));
  en(c0,3,gira(()=>{x.fillStyle='rgba(30,90,150,.13)';x.fillRect(4,4,92,92);for(let a=6.5;a<95;a+=2.5)for(let b=6+rn()*3;b<94;b+=2+rn()*2.4)if(!enCinta(a,b,12))punto(a+(rn()-.5)*.8,b,.6,rn()<.9?AZU:BLA);
   estrella(...(v?[60,56,15]:[48,54,19]),8,BLA,1.5);estrella(...(v?[34,76,15]:[15,14,11]),6,VIO,1.9);
   const m=new Path2D();m.rect(3.5,3.5,93,93);tubo(m,BLA,2.6)}))}
 // Colón: filas 4 (dorado) y 5 (azul, blanco y violeta). Columnas 0-1, el panel de olas (200 x 100; el otro es su espejo);
 // columna 2, el medallón; columna 3 (las dos filas), los puntos del forro de las palmeras
 {const zona=(i,j,w,h,f)=>{x.save();x.beginPath();x.rect(i*S,j*S,w*S,h*S);x.clip();x.translate(i*S,j*S);x.scale(S/100,S/100);f();x.restore()};
  // cinta: curva de Bézier con ancho que nace y muere en punta; dv, los puntos de la línea central
  const cinta=(z,w)=>{const L=[];for(let i=0;i+7<z.length;i+=6)for(let k=0;k<(i+13<z.length?24:25);k++){const t=k/24,u=1-t,b=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];L.push([0,1].map(d=>b[0]*z[i+d]+b[1]*z[i+2+d]+b[2]*z[i+4+d]+b[3]*z[i+6+d]))}
   const n=L.length,A=[],B=[];L.forEach((q,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=w/2*Math.pow(Math.sin(Math.PI*(.02+.96*i/(n-1))),.45);A.push([q[0]-(b[1]-a[1])/l*e,q[1]+(b[0]-a[0])/l*e]);B.unshift([q[0]+(b[1]-a[1])/l*e,q[1]-(b[0]-a[0])/l*e])});
   const o=new Path2D();[...A,...B].forEach((q,i)=>i?o.lineTo(...q):o.moveTo(...q));o.closePath();o.L=L;return o};
  const bola=(a,b,q)=>{const o=new Path2D();o.arc(a,b,q,0,6.2832);return o};
  const llena=(o,n,X0,Y0,X1,Y1,C,fuera=[])=>{const m=x.getTransform(),en=(o,a,b,g)=>x.isPointInPath(o,m.a*a+m.e,m.d*b+m.f,g||'nonzero');for(let k=0;k<n;k++){const a=X0+rn()*(X1-X0),b=Y0+rn()*(Y1-Y0);if(en(o,a,b)&&!fuera.some(f=>en(f,a,b)))punto(a,b,.62,C)}};
  const velo=(o,c)=>{x.fillStyle=c;x.fill(o)},rombo=(a,b,q)=>{const o=new Path2D();o.moveTo(a,b-q);o.quadraticCurveTo(a+q*.2,b-q*.2,a+q,b);o.quadraticCurveTo(a+q*.2,b+q*.2,a,b+q);o.quadraticCurveTo(a-q*.2,b+q*.2,a-q,b);o.quadraticCurveTo(a-q*.2,b-q*.2,a,b-q);return o};
  const HIE=['#5fa4cc','#dcf4ff'],AGU=['#1f8a86','#a8f2e6'];
  const ola1=cinta([14,34,46,34,58,74,82,79,104,92,122,92,140,81,162,68,166,45,196,45],8),ola2=cinta([104,42,130,48,148,38,162,28,174,20,184,18,197,19],8),oro=cinta([1,60,15,88,30,89,48,89,76,89,92,62,132,62,150,62,158,72,166,78],8.5);
  const luna=new Path2D('M118 8Q104 -1 94 8Q84 20 91 32Q95 37 102 40Q93 24 100 13Q106 6 118 8Z');
  zona(0,4,2,1,()=>{velo(oro,'rgba(190,120,10,.28)');llena(oro,2600,0,50,170,96,ORO);tubo(oro,ORO,1.5);
   for(const[a,b,q,n]of[[180,80,14.5,420],[101,53,10.5,220],[128,14,7,110],[28,61,16,260]]){const o=bola(a,b,q);llena(o,n,a-q,b-q,a+q,b+q,ORO);tubo(o,ORO,1.7)}punto(128,5.4,1.3,ORO);
   tubo(bola(68,26,18),ORO,1.7);const d=rombo(68,26,16);llena(d,700,50,8,86,44,ORO);tubo(d,ORO,1.4)});
  zona(0,5,2,1,()=>{// lluvia de puntos que cuelga de la ola de abajo
   for(const q of ola1.L)if(q[0]>32&&q[0]<192)for(let k=0;k<5;k++){const b=q[1]+5+rn()*rn()*24;if(b<97&&!(q[0]>98&&q[0]<102))punto(q[0]+(rn()-.5)*2,b,.62,AGU)}
   for(const[o,Y0,Y1]of[[ola1,28,96],[ola2,12,50]]){velo(o,'rgba(30,110,130,.3)');llena(o,2600,10,Y0,198,Y1,AGU);tubo(o,HIE,1.6)}velo(luna,'rgba(30,110,130,.3)');llena(luna,900,84,0,119,42,AGU);tubo(luna,HIE,1.5);
   tubo(bola(40,25,7),HIE,1.7);tubo(bola(78,53,7),HIE,1.7);
   estrella(89,81,9,8,VIO,1.3);estrella(101,39,8,8,VIO,1.3);const c=new Path2D('M190 4V34M184 19H196M160 50V82M153 66H167');tubo(c,HIE,1.5)});
  const ast=new Path2D('M62 20Q70 37 88 40Q80 58 86 76Q66 62 42 72Q58 48 62 20Z'),mo=bola(27,38,15.5);
  zona(2,4,1,1,()=>{llena(bola(50,50,36),1500,12,12,88,88,ORO,[ast,mo]);tubo(mo,ORO,1.7);tubo(bola(50,50,47),ORO,1.6);const o=new Path2D();o.arc(24,34,24,-.5,1.1);tubo(o,ORO,1.4)});
  zona(2,5,1,1,()=>{const a=bola(50,50,46);velo(a,'rgba(20,90,110,.12)');llena(a,2600,3,3,97,97,AGU,[bola(50,50,39)]);tubo(bola(50,50,37.5),HIE,1.6);tubo(ast,HIE,1.7);estrella(82,74,11,8,VIO,1.5);estrella(17,30,9,8,VIO,1.2)});
  zona(3,4,1,2,()=>{for(let k=0;k<620;k++)punto(1+rn()*98,3+rn()*194,1.15,rn()<.8?['#c98a14','#ffd25a']:['#d8a030','#fff0b8'])})}
 // halo: el mismo dibujo, encogido y vuelto a agrandar
 const re=(o,w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;const g=q.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(o,0,0,w,h);return q};
 let h=c;for(const w of[1024,512,256,128])if(w<h.width)h=re(h,w,w*1.5);h=re(h,64,96);h=re(h,128,192);h=re(h,256,384);
 const T=(q,mip)=>{const t=new THREE.CanvasTexture(q);t.colorSpace=THREE.SRGBColorSpace;if(!mip){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}else t.anisotropy=4;return t};
 return LVN.tex={t:T(c,true),h:T(h,false)}}
// ---- sitios: un arco cada 33 m, centrado entre las dos fachadas (o con poste en la acera donde no hay fachada)
function lvnSitios(){const S=[],calz=t=>t===2||t===4||t===5;
 // distancia a la fachada; si no hay, al borde de la acera (poste)
 const lado=(x,y,nx,ny)=>{let ac=0;for(let o=.02;o<LVN_MAX;o+=.01){const t=cell(x+nx*o,y+ny*o).t;if(t===3&&cell(x+nx*(o+.04),y+ny*(o+.04)).t===3&&cell(x+nx*(o+.09),y+ny*(o+.09)).t===3)return{o:o-.006,f:1};if(t===0||t===-1)break;if(!ac&&t===1&&o>.05&&cell(x+nx*(o+.03),y+ny*(o+.03)).t===1)ac=o+.02}return ac?{o:ac,f:0}:null};
 for(const C of LVN_C)for(const[n,,ls]of CALLES){if(!C.n.includes(n))continue;for(const l of ls){let ac=.1;for(let i=0;i+3<l.length;i+=2){const ax=l[i],ay=l[i+1],L=Math.hypot(l[i+2]-ax,l[i+3]-ay);if(L<1e-6)continue;let tx=(l[i+2]-ax)/L,ty=(l[i+3]-ay)/L;const s=tx*C.d[0]+ty*C.d[1]<0?-1:1,ux=tx*s,uy=ty*s;
   for(;ac<L;ac+=.05){let x=ax+tx*ac,y=ay+ty*ac;if(!C.ok(x,y)||!calz(cell(x,y).t))continue;
    const nx=-uy,ny=ux;if(S.some(q=>Math.hypot(q.x-x,q.y-y)<LVN_PASO&&Math.abs((q.x-x)*ux+(q.y-y)*uy)<LVN_PASO||Math.hypot(q.x-x,q.y-y)<.3))continue;
    const a=lado(x,y,nx,ny),b=lado(x,y,-nx,-ny);if(!a||!b||(!a.f&&!b.f&&C.k!=='al'))continue;const w=a.o+b.o;if(w<.24||w>.95)continue;
    const mx=C.k==='gv'?.24:.1,m=Math.max(-mx,Math.min(mx,(a.o-b.o)/2));x+=nx*m;y+=ny*m;if(S.some(q=>Math.hypot(q.x-x,q.y-y)<(q.k===C.k?LVN_PASO*.93:.3)))continue;
    S.push({x,y,nx,ny,ux,uy,w,la:a.o-m,lb:b.o+m,k:C.k,fa:a.f,fb:b.f,onda:!!(C.onda&&C.onda(x,y))})}
   ac-=L}}}
 return S}
function lvnSuelo(x,y){let h;try{h=groundY(x,y)}catch(e){}return h==null||!isFinite(h)?groundMap(x,y):h}
function lvnCrea(objs){if(LVN.m)for(const k in LVN.m)LVN.m[k].geometry.dispose();LVN.m=null;LVN.A=[];if(LVN.off||!CALLES||!MAPA)return;const A=lvnSitios();if(!A.length)return;const T=lvnTex();
 const P=[],U=[],I=[],cab=[],SP=[],SU=[],SI=[],Y=new THREE.Vector3(0,1,0),q=new THREE.Quaternion(),v=new THREE.Vector3();
 const barra=(a,b,r)=>{v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=v.length(),g=new THREE.CylinderGeometry(r,r,L,4,1,true);g.applyQuaternion(q.setFromUnitVectors(Y,v.divideScalar(L)));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);cab.push(g.toNonIndexed())};
 A.forEach((a,ia)=>{a.z=lvnSuelo(a.x,a.y);a.med=0;a.enc=1;a.v=0;a.te=9;const y0=a.z+LVN_Y,w=Math.min(a.la,a.lb)*2,pt=(l,h)=>[a.x+a.nx*l,y0+h,a.y+a.ny*l];
  const an=Math.max(.16,Math.min(w-.03,.5)),gv=a.k==='gv',co=a.k==='co',N=co?3:Math.max(2,Math.round(an/(gv?.07:LVN_W))),W=co?Math.min(.084,an/5):Math.min(gv?.074:LVN_W*1.12,an/N),H=co?W*.92:gv?W*.98:LVN_H*W/LVN_W,mw=gv?.44:.5;a.N=N;a.W=W;a.v0=P.length/3;
  for(let i=0;i<N;i++){let mo=(i+ia*(gv?1:3))%4,l=(i-(N-1)/2)*W,m=mw,u0=mo/4,u1=(mo+1)/4,fi=gv?2:0;
   // Colón: medallón, olas en espejo y olas; una fila sí y otra no, el medallón va al otro lado
   if(co){const z=ia%2,q=z?2-i:i;fi=4;l=(q?q===1?-.5:1.5:-2)*W*(z?-1:1);m=q?.985:.485;u0=q?0:.5;u1=q?.5:.75;if(q&&(q===1)!==!!z)[u0,u1]=[u1,u0]}
   for(let j=0;j<2;j++){const k=P.length/3;for(const[s,h]of[[-1,0],[1,0],[1,1],[-1,1]]){P.push(a.x+a.nx*(l+s*W*m),y0+h*H,a.y+a.ny*(l+s*W*m));U.push(s>0?u1:u0,(5-fi-j+h)/6)}I.push(k,k+1,k+2,k,k+2,k+3)}}
  a.v1=P.length/3;a.c0=cab.reduce((s,g)=>s+g.attributes.position.count,0);
  // cables de fachada a fachada, bastidores y, sin fachada, poste
  barra(pt(-a.lb,H+.002),pt(a.la,H+.002),.0011);barra(pt(-a.lb,-.001),pt(a.la,-.001),.0007);for(let i=0;i<=(co?5:N);i++){const l=(i-(co?5:N)/2)*W;barra(pt(l,-.001),pt(l,H+.002),.0006)}
  if(!a.fa)barra(pt(a.la,-LVN_Y),pt(a.la,H+.006),.0032);if(!a.fb)barra(pt(-a.lb,-LVN_Y),pt(-a.lb,H+.006),.0032);
  a.c1=cab.reduce((s,g)=>s+g.attributes.position.count,0);
  // luz en el suelo
  a.s0=SP.length/3;for(let j=0;j<=4;j++)for(let i=0;i<=6;i++){const s=i/3-1,t=j/2-1;SP.push(a.x+a.nx*s*an*.55+a.ux*t*.17,a.z+.003,a.y+a.ny*s*an*.55+a.uy*t*.17);SU.push(i/6,j/4);if(i<6&&j<4){const k=a.s0+j*7+i;SI.push(k,k+1,k+7,k+1,k+8,k+7)}}a.s1=SP.length/3});
 // forro de luces de las palmeras de Colón: un cilindro por tronco, que se enciende con el arco más cercano
 LVN.F=[];{const D=typeof UZC_D!=='undefined'&&!window.__UZC_OFF&&UZC_D.CB&&UZC_D.CB.P||[],co=A.filter(a=>a.k==='co');if(co.length)for(let i=0;i+5<D.length;i+=6){const x=D[i]/1000,y=D[i+1]/1000,z=D[i+2]/1000,v0=P.length/3,n=9,g=i*.7;let a=co[0];for(const b of co)if(Math.hypot(b.x-x,b.y-z)<Math.hypot(a.x-x,a.y-z))a=b;
  for(let k=0;k<=n;k++)for(let h=0;h<2;h++){const t=k/n*6.2832+g,R=h?.0062:.0068;P.push(x+Math.cos(t)*R+.0012*h,y+.062+h*.1,z+Math.sin(t)*R);U.push(.752+.246*k/n,h?.332:.002);if(k<n&&!h){const b=v0+k*2;I.push(b,b+1,b+3,b,b+3,b+2)}}LVN.F.push({v0,v1:P.length/3,a})}}
 const geo=(p,u,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(p.length),3));g.setIndex(i);return g};
 const mat=o=>new THREE.MeshBasicMaterial(Object.assign({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false},o));
 const add=(g,m,n,ro)=>{const o=new THREE.Mesh(g,m);o.name='villancico_'+n;o.frustumCulled=false;o.renderOrder=ro;o.castShadow=o.receiveShadow=false;o.matrixAutoUpdate=false;Object.assign(o.userData,{noLote:true});scene.add(o);objs.push(o);return o};
 const cg=mergeGeometries(cab);for(const g of cab)g.dispose();
 const tub=geo(P,U,I),hal=new THREE.BufferGeometry();hal.setAttribute('position',tub.attributes.position);hal.setAttribute('uv',tub.attributes.uv);hal.setAttribute('color',new THREE.BufferAttribute(new Float32Array(P.length),3));hal.setIndex(I);
 LVN.m={cab:add(cg,new THREE.MeshStandardMaterial({color:0x2a2c31,roughness:.6,metalness:.4}),'cables',0),tub:add(tub,mat({map:T.t}),'tubos',4),
  hal:add(hal,mat({map:T.h,blending:THREE.AdditiveBlending,fog:false}),'halo',5),
  sue:add(geo(SP,SU,SI),mat({map:lsuTex('arco'),blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),'suelo',2)};
 LVN.A=A;LVN.t=0;LVN.tp=0}
// al acercarte se vuelve a medir el suelo (al crearlos, esa calle podía no estar cargada)
function lvnMide(a){a.med=1;const z=lvnSuelo(a.x,a.y),d=z-a.z,M=LVN.m;if(Math.abs(d)>.002){for(const[o,i,j]of[[M.tub,a.v0,a.v1],[M.cab,a.c0,a.c1]]){const p=o.geometry.attributes.position;for(let k=i;k<j;k++)p.setY(k,p.getY(k)+d);p.needsUpdate=true}a.z=z}
 const p=M.sue.geometry.attributes.position;for(let k=a.s0;k<a.s1;k++){const h=lvnSuelo(p.getX(k),p.getZ(k));p.setY(k,(Math.abs(h-z)<.12?h:z)+.003)}p.needsUpdate=true}
function lvnTick(dt){const M=LVN.m;if(!M||!LVN.A.length)return;LVN.t+=dt;const mis=LUZ.on;
 // misión de encendido: todo apagado al empezar
 if(mis&&LVN.ruta!==LUZ.ruta){LVN.ruta=LUZ.ruta;for(const a of LVN.A){a.enc=0;a.te=0;a.v=0}}
 if((LVN.tp-=dt)>0)return;const d0=.07-LVN.tp;LVN.tp=.07;const T=LVN.t,nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0,noc=Math.max(nf,LUZ.noche?1:0);
 let mide=0;for(const a of LVN.A){a.d=Math.hypot(a.x-P.x,a.y-P.y);if(!a.med&&a.d<4&&mide<2){lvnMide(a);mide++}}
 for(const a of LVN.A){
  if(!mis){if(!a.enc){a.enc=1;a.te=0}}
  else if(!a.enc){if(a.d<.42||LUZ.arcos.some(b=>b.lit&&Math.hypot(a.x-b.x,a.y-b.y)<.95))a.enc=1;else if(a.onda)for(const b of LVN.A)if(b.enc&&b.te>.16&&Math.hypot(a.x-b.x,a.y-b.y)<(b.k===a.k?1.35:1.1)){a.enc=1;break}if(a.enc)a.te=0}
  if(a.enc)a.te+=d0}
 const c=M.tub.geometry.attributes.color,h=M.hal.geometry.attributes.color,s=M.sue.geometry.attributes.color;
 for(const a of LVN.A){// al encenderse da un par de parpadeos; luego el ámbar y el blanco de cada motivo se alternan
  const on=a.enc?(a.te<.55?(Math.sin(a.te*46)>0?.9:.15):1):0,des=1.35*Math.max(0,1-Math.max(0,a.te-.55)/.9)*(a.enc&&a.te<2?1:0),lej=1-THREE.MathUtils.smoothstep(a.d,7,15);let k=a.v0,sum=0;
  for(let i=0;i<a.N;i++)for(let j=0;j<2;j++){const f=T*.9+i*1.9+j*3.1416+a.x*3,al=a.k==='gv'||a.k==='co'?.8+.2*Math.sin(f):.5+.5*Math.tanh(2.6*Math.sin(f)),lu=on*(.42+.68*al+des*.3);sum+=lu;
   const v=(.2+.3*(1-noc))+(1.12*noc+.35*(1-noc))*lu,g=lu*noc*lej*(.6+des*.5)*(a.k==='gv'?j?.25:.5:a.k==='co'?.6:1);
   for(let q=0;q<4;q++,k++){c.setXYZ(k,v,v,v);h.setXYZ(k,g,g,g)}}
  a.lu=sum/(a.N*2);a.lej=lej;const g=a.lu*noc*lej*(.34+des*.3);for(let q=a.s0;q<a.s1;q++)s.setXYZ(q,g,g*.8,g*.5)}
 for(const f of LVN.F){const l=f.a.lu*(1+.06*Math.sin(T*1.3+f.v0)),v=(.12+.25*(1-noc))+(1.05*noc+.3*(1-noc))*l,g=l*noc*f.a.lej*.55;for(let k=f.v0;k<f.v1;k++){c.setXYZ(k,v,v,v);h.setXYZ(k,g,g,g)}}
 c.needsUpdate=h.needsUpdate=s.needsUpdate=true;M.hal.visible=M.sue.visible=noc>.02}
// ---------- fin de lucesvillancico.js
