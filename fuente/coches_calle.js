// ---- Coches de calle y motos grandes (coches_calle.js, metido por edit_cochescalle.py dentro de GTV_OF, antes de C3):
// Toyota Yaris, BMW Z3, Tesla Model 3, BYD Atto 3, SEAT Ibiza y Fiat 500 como coches oficiales (y el Bouzas 4x4 y el Samil Spider rehechos), y tres motos de gran cilindrada
// (Castrelos 1800 custom, Galiñeiro 1250 maxitrail y Atlántica 1800 gran turismo). Medidas reales en metros, frente en +x, suelo en y=0.
// La carrocería se hace por secciones a lo largo del coche (como el Ría GT 300): perfil de arriba (top), de abajo (bot), ancho (anc)
// y, encima, la cabina de cristal con techo y pilares de chapa. Sin logotipos ni insignias.
const CCALLE=(()=>{
const curva=K=>x=>{if(x>=K[0][0])return K[0][1];const n=K.length;if(x<=K[n-1][0])return K[n-1][1];let i=0;while(K[i+1][0]>x)i++;
 const p0=K[Math.max(0,i-1)][1],p1=K[i][1],p2=K[i+1][1],p3=K[Math.min(n-1,i+2)][1],t=(K[i][0]-x)/(K[i][0]-K[i+1][0]);
 return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)};
const se=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
const P=(x,th,yb,yt,w,n,tumble,s=1)=>{const cy=(yb+yt)/2,h=(yt-yb)/2,c=Math.cos(th),sn=Math.sin(th),yy=se(sn,2/n),zz=se(c,2/n)*w*(1-tumble*Math.max(0,yy));
 return [x,cy+h*yy*s,zz*s]};
const sup=(g,fn,x0,x1,nx,a0,a1,na,mat,tapas,name)=>{const pos=[],idx=[];
 for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx;for(let j=0;j<=na;j++)pos.push(...fn(x,a0+(a1-a0)*j/na))}
 for(let i=0;i<nx;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;idx.push(a,a+1,b,b,a+1,b+1)}
 if(tapas)for(const i of [0,nx]){const c=pos.length/3;let sx=0,sy=0,sz=0;for(let j=0;j<=na;j++){const k=(i*(na+1)+j)*3;sx+=pos[k];sy+=pos[k+1];sz+=pos[k+2]}
  pos.push(sx/(na+1),sy/(na+1),sz/(na+1));for(let j=0;j<na;j++){const a=i*(na+1)+j;i?idx.push(c,a,a+1):idx.push(c,a+1,a)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,mat);if(name)m.name=name;g.add(m);return m};

// d: col, xF/xR (morro y cola), top/bot/anc (perfiles), n (cuadratura de la sección), cab {x0,x1,top,w,t} (cabina; null = descapotable),
// techo ('chapa' | 'cristal'), pil (material de los pilares: 'pintura' | 'negro'), rd {xf,xr,r,z,a,radios,llanta}, arco ('pintura' | 'negro')
// y extra(k) para faros, pilotos, parrilla y detalles de cada modelo.
// el conductor: tronco, cuello, cabeza con pelo y los brazos hasta el aro del volante. (hx,hy) cadera, z su lado; (vx,vy,vz) centro del volante
const piloto3=(K,hx,hy,z,vx,vy,vz,ropa=0x1e293b,pelo=0x2a1c14)=>{const {g,caja,bola,ad}=K,P2=T('otro',ropa,{roughness:.86}),PIEL=T('otro',0xe8b48a,{roughness:.7}),PE=T('otro',pelo,{roughness:.9});
 caja(.24,.52,.4,P2,hx-.06,hy+.27,z,0,0,.18);ad(new THREE.CylinderGeometry(.05,.055,.1,10),PIEL,hx-.12,hy+.56,z);
 bola(PIEL,hx-.13,hy+.68,z,.1,.115,.095);ad(new THREE.SphereGeometry(.106,14,10,0,Math.PI*2,0,Math.PI*.55),PE,hx-.145,hy+.695,z,0,0,.35);
 [-1,1].forEach(q=>{const sh=[hx-.12,hy+.48,z+q*.19],codo=[hx+.1,hy+.27,z+q*.25],mano=[vx-.02,vy+.05,vz+q*.13];
  tubo(g,sh,codo,.045,P2);tubo(g,codo,mano,.04,P2);bola(PIEL,mano[0],mano[1],mano[2],.042,.042,.042)})};
function turismo(d,o={}){
 const g=new THREE.Group(),{chrome}=base();
 const paint=T('pintura',d.col,{metalness:.7,roughness:.22,envMapIntensity:1.4});
 const glass=T('cristal',0x0b1020,{metalness:.9,roughness:.06,transparent:true,opacity:.42});
 const goma=T('negro',0x111114,{metalness:.1,roughness:.8}),plastico=T('negro',0x16171b,{metalness:.3,roughness:.45});
 const negroBrillo=T('negro',0x0d0f13,{metalness:.4,roughness:.18});
 const top=curva(d.top),bot=curva(d.bot),anc=curva(d.anc),n=d.n||5;
 const cuerpo=(x,th,s=1)=>P(x,th,bot(x),top(x),anc(x),n,0,s);
 sup(g,cuerpo,d.xF,d.xR,64,0,Math.PI*2,40,paint,true,'carroceria');
 const ad=(geo,mat,x,y,z,rx=0,ry=0,rz=0,name)=>{const m=mesh(geo,mat,x,y,z,name);m.rotation.set(rx,ry,rz);g.add(m);return m};
 const caja=(w,h,dd,mat,x,y,z,rx,ry,rz,name)=>ad(new THREE.BoxGeometry(w,h,dd),mat,x,y,z,rx,ry,rz,name);
 const bola=(mat,x,y,z,sx,sy,sz,ry=0,rz=0)=>{const m=ad(new THREE.SphereGeometry(1,18,12),mat,x,y,z,0,ry,rz);m.scale.set(sx,sy,sz);return m};
 const C=d.cab;let gTop=null,cabina=null;
 if(C){gTop=curva(C.top);
  cabina=(x,th,s=1)=>{const yb=top(x)-.04,yt=Math.max(yb+.01,gTop(x));return P(x,th,yb-(yt-yb)*.15,yt,anc(x)*(C.w||.8),3,C.t??.28,s)};
  sup(g,cabina,C.x0,C.x1,40,-.9,Math.PI+.9,36,glass,false);
  const pil=d.pil==='negro'?negroBrillo:paint,nm=d.pil==='negro'?'':'carroceria';
  const chapa=(x0,x1,a0,a1,m=paint,name='carroceria')=>sup(g,(x,th)=>cabina(x,th,1.012),x0,x1,Math.max(2,Math.round(Math.abs(x1-x0)*14)),a0,a1,8,m,false,name);
  const L=C.x0-C.x1;
  if(d.techo!=='cristal')chapa(C.x0-L*.24,C.x1+L*.2,.62,Math.PI-.62,d.techoCol?T('otro',d.techoCol,{roughness:.35}):paint,d.techoCol?'':'carroceria');
  else chapa(C.x0-L*.2,C.x1+L*.16,.7,Math.PI-.7,T('cristal',0x05070c,{metalness:.9,roughness:.04}),'');
  chapa(C.x0,C.x1,.46,.62,pil,nm);chapa(C.x0,C.x1,Math.PI-.62,Math.PI-.46,pil,nm);         // pilares A y canaletas
  const xc=C.x1+L*(C.c??.24);chapa(xc,C.x1,-.9,.46,pil,nm);chapa(xc,C.x1,Math.PI-.46,Math.PI+.9,pil,nm); // pilar C
  const xb=C.x0-L*(C.b??.46);chapa(xb+.035,xb-.035,-.9,.5,negroBrillo,'');chapa(xb+.035,xb-.035,Math.PI-.5,Math.PI+.9,negroBrillo,'');
 }
 // ruedas: neumático, flanco, llanta de radios, disco y pinza; pasos de rueda oscuros con ceja
 const R=d.rd,wheels=[],llanta=T('otro',R.llanta||0xc4c8cf,{metalness:.75,roughness:.28}),disco=T('otro',0x8a8d93,{metalness:.9,roughness:.4});
 [[R.xf,1],[R.xf,-1],[R.xr,1],[R.xr,-1]].forEach(([x,s])=>{const w=new THREE.Group();w.position.set(x,R.r,R.z*s);
  const r=R.r,ri=r*.66,a=R.a;
  const banda=mesh(new THREE.CylinderGeometry(r,r,a,32,1,true),goma);banda.rotation.x=Math.PI/2;w.add(banda);
  const fl=mesh(new THREE.RingGeometry(ri,r,32),goma,0,0,a/2*s);if(s<0)fl.rotation.y=Math.PI;w.add(fl);
  const barril=mesh(new THREE.CylinderGeometry(ri,ri,a*.92,24,1,true),T('otro',0x2b2e35,{metalness:.8,roughness:.3}));barril.rotation.x=Math.PI/2;w.add(barril);
  const fondo=mesh(new THREE.CircleGeometry(ri,24),goma,0,0,-.1*s);if(s<0)fondo.rotation.y=Math.PI;w.add(fondo);
  const dc=mesh(new THREE.CylinderGeometry(ri*.8,ri*.8,.02,24),disco,0,0,-.03*s);dc.rotation.x=Math.PI/2;w.add(dc);
  const nr=R.radios||5;
  if(R.tapa){const tp=mesh(new THREE.CircleGeometry(ri,24),llanta,0,0,(a/2-.005)*s);if(s<0)tp.rotation.y=Math.PI;w.add(tp);
   for(let k=0;k<nr;k++){const an=k*Math.PI*2/nr,h=mesh(new THREE.BoxGeometry(ri*.45,ri*.16,.01),goma,Math.cos(an)*ri*.55,Math.sin(an)*ri*.55,(a/2)*s);h.rotation.z=an;w.add(h)}}
  else for(let k=0;k<nr;k++){const an=k*Math.PI*2/nr,sp=mesh(new THREE.BoxGeometry(ri*.9,ri*.17,.035),llanta,Math.cos(an)*ri*.5,Math.sin(an)*ri*.5,(a/2-.02)*s);sp.rotation.z=an;w.add(sp)}
  w.add(mesh(new THREE.TorusGeometry(ri*.98,.014,6,28),llanta,0,0,(a/2-.015)*s));
  const hub=mesh(new THREE.CylinderGeometry(ri*.2,ri*.2,a*.9+.04,12),llanta);hub.rotation.x=Math.PI/2;w.add(hub);
  if(!R.tapa){const pz=mesh(new THREE.BoxGeometry(ri*.4,ri*.6,.06),T('otro',R.pinza||0x3a3d44,{metalness:.5,roughness:.3}),x-ri*.45,r+ri*.35,R.z*s-.02*s);pz.rotation.z=.6;g.add(pz)}
  g.add(w);wheels.push(w);
  const zc=(anc(x)+.004)*s,ra=r+.06;
  ad(new THREE.CircleGeometry(ra,24,0,Math.PI),goma,x,r-.02,zc,0,s>0?0:Math.PI,0);
  ad(new THREE.TorusGeometry(ra,d.arco==='negro'?.05:.024,6,24,Math.PI),d.arco==='negro'?plastico:paint,x,r-.02,zc-.02*s,0,0,0,d.arco==='negro'?'':'carroceria')});
 // retrovisores, tiradores y línea de puertas (comunes)
 const K={g,paint,glass,goma,plastico,negroBrillo,chrome,top,bot,anc,gTop,cabina,caja,ad,bola,faro,piloto,
  luz:(c=0xffffff,e=0xeaf4ff)=>T('luz',c,{emissive:e}),zl:(x,s,e=.003)=>(anc(x)+e)*s};
 if(C&&d.espejo!==false)[-1,1].forEach(s=>{const xe=C.x0-.12,ye=top(xe)+.07;
  const e=bola(d.espejoNegro?plastico:paint,xe-.05,ye,(anc(xe)+.07)*s,.09,.055,.07);if(!d.espejoNegro)e.name='carroceria';
  caja(.05,.03,.1,plastico,xe-.02,ye-.04,(anc(xe)+.03)*s);ad(new THREE.PlaneGeometry(.11,.07),T('cromo',0xdfe3ea,{metalness:1,roughness:.05}),xe-.15,ye,(anc(xe)+.07)*s,0,-Math.PI/2,0)});
 if(d.puertas)d.puertas.forEach(x=>[-1,1].forEach(s=>caja(.01,(top(x)-bot(x))*.62,.01,plastico,x,(top(x)+bot(x))/2+.04,K.zl(x,s))));
 if(d.tiradores)d.tiradores.forEach(x=>[-1,1].forEach(s=>caja(.12,.025,.02,d.tiradorCol?T('otro',d.tiradorCol,{metalness:.6,roughness:.3}):plastico,x,top(x)-.1,K.zl(x,s,.008))));
 // matrícula delante y detrás
 const mat=T('otro',0xf4f6f8,{metalness:.08,roughness:.42}),azul=T('otro',0x1d3fa8,{roughness:.5});
 if(d.matF!==false){const y=d.matF||(bot(d.xF)+top(d.xF))/2-.04;caja(.012,.11,.52,mat,d.xF+.004,y,0);caja(.014,.11,.05,azul,d.xF+.006,y,.235)}
 {const y=d.matR||(bot(d.xR)+top(d.xR))/2;caja(.012,.11,.52,mat,d.xR-.004,y,0);caja(.014,.11,.05,azul,d.xR-.006,y,-.235)}
 if(d.extra)d.extra(K);
 // interior (se ve por los cristales): salpicadero, volante, asientos delanteros con reposacabezas y banqueta trasera
 if(C&&d.int){const I=d.int,sal=T('otro',I.sal,{roughness:.7}),as=T('otro',I.as,{roughness:.75}),L=C.x0-C.x1;
  const xd=C.x0-.2,yd=top(xd);caja(.34,.14,anc(xd)*1.55,sal,xd,yd-.02,0);caja(.3,.02,anc(xd)*1.5,T('negro',0x0d0f13,{roughness:.5}),xd-.02,yd+.055,0);
  const zv=-anc(xd)*.4,vol=ad(new THREE.TorusGeometry(.17,.024,8,24),T('negro',I.vol??0x16171b,{roughness:.6}),xd-.24,yd+.08,zv,0,Math.PI/2,0);vol.rotation.x=0;vol.rotation.z=-.45;
  caja(.04,.04,.24,T('negro',0x16171b,{roughness:.6}),xd-.24,yd+.08,zv,0,0,0);
  const xs=C.x0-L*.45,ys=top(xs);
  [-1,1].forEach(s=>{const z=anc(xs)*.4*s;caja(.46,.11,.46,as,xs,ys-.33,z);caja(.13,.58,.46,as,xs-.28,ys-.02,z,0,0,.18);caja(.1,.16,.26,as,xs-.33,Math.min(ys+.37,gTop(xs-.33)-.1),z,0,0,.12)});
  if(L>2.2&&!I.sinAtras){const xr=C.x0-L*.76,yr=top(xr);caja(.44,.11,anc(xr)*1.45,as,xr,yr-.33,0);caja(.13,.52,anc(xr)*1.45,as,xr-.25,yr-.03,0,0,0,.2);
   [-1,0,1].forEach(s=>caja(.09,.13,.24,as,xr-.3,Math.min(yr+.3,gTop(xr-.3)-.1),anc(xr)*.45*s,0,0,.15))}
  caja(.5,.16,.2,sal,xd-.45,top(xd-.45)-.28,0);
  // consola con la palanca, pantalla central, cuadro y retrovisor interior
  caja(.62,.1,.2,sal,xs+.12,ys-.29,0);bola(chrome,xs+.32,ys-.19,0,.035,.035,.035);ad(new THREE.CylinderGeometry(.012,.012,.08,6),plastico,xs+.32,ys-.23,0);
  caja(.02,.15,.26,T('luz',0x0c1a2a,{emissive:0x10304e}),xd-.16,yd+.1,0,0,0,.3);
  caja(.02,.07,.2,T('luz',0x0c1a2a,{emissive:0x0e2a44}),xd-.13,yd+.07,zv,0,0,.25);
  {const xm=C.x0-L*.24;caja(.03,.06,.22,plastico,xm,gTop(xm)-.09,0);caja(.06,.02,.02,plastico,xm+.01,gTop(xm)-.04,0)}}
 if(o.piloto&&C){const xs=C.x0-(C.x0-C.x1)*.45,ys=top(xs),xd=C.x0-.2,yd=top(xd),dy=Math.min(0,gTop(xs)-.06-(ys+.535));
  piloto3(K,xs-.05,ys-.27+dy,-anc(xs)*.4,xd-.24,yd+.08,-anc(xd)*.4,d.ropa)}
 g.userData.wheels=wheels;return g}

// ---- Bouzas 4x4 (rehecho por secciones): todoterreno cuadrado mostaza con aletas negras, ruedas gordas, defensa tubular,
// faros redondos, baca con barra de luces, snorkel, estribos y rueda de repuesto en el portón; por dentro, tapicería marrón
function bouzas2(o){return turismo({col:0xe0a43a,xF:2.1,xR:-2.06,n:10,
 bot:[[2.1,.66],[1.95,.54],[0,.5],[-1.95,.54],[-2.06,.66]],
 top:[[2.1,1.06],[2.05,1.15],[1.85,1.2],[1.2,1.23],[.92,1.26],[0,1.3],[-1.5,1.32],[-1.98,1.32],[-2.06,1.24]],
 anc:[[2.1,.8],[2.02,.86],[1.4,.88],[0,.88],[-1.4,.88],[-1.98,.86],[-2.06,.82]],
 cab:{x0:.9,x1:-1.98,top:[[.9,1.26],[.74,1.56],[.6,1.86],[.48,1.99],[-.4,2.03],[-1.5,2.03],[-1.9,2.0],[-1.98,1.36]],w:.93,t:.06,c:.14,b:.46},
 int:{sal:0x3a3226,as:0x5c4a36,vol:0x1b1712},pil:'pintura',arco:'negro',ropa:0x3d5a46,
 rd:{xf:1.36,xr:-1.38,r:.5,z:.86,a:.38,radios:6,llanta:0x2a2d36,pinza:0xff5a36},puertas:[.84,-.48],tiradores:[.3,-.95],matF:.72,matR:.98,
 extra(K){const {g,caja,bola,ad,faro,piloto,plastico,chrome,goma,top,anc,luz}=K;
  const tubN=T('negro',0x16171b,{metalness:.5,roughness:.35});
  // morro: rejilla de ranuras, faros redondos con aro, intermitentes y defensa tubular
  caja(.04,.26,.74,plastico,2.09,1.0,0);for(let k=-3;k<=3;k++)caja(.05,.2,.05,goma,2.1,1.0,k*.1);
  [-1,1].forEach(s=>{ad(new THREE.CylinderGeometry(.15,.15,.06,22),faro(),2.1,1.0,.6*s,0,0,Math.PI/2);ad(new THREE.TorusGeometry(.15,.025,8,22),chrome,2.13,1.0,.6*s,0,Math.PI/2,0);
   caja(.04,.06,.12,luz(0xffa040,0xff8a20),2.1,.82,.62*s);
   tubo(g,[2.26,.55,.46*s],[2.26,1.1,.46*s],.04,tubN);tubo(g,[2.26,1.1,.46*s],[2.1,1.16,.66*s],.035,tubN);
   // estribos, pilotos verticales y snorkel por el pilar derecho
   caja(1.5,.06,.2,plastico,0,.5,(anc(0)+.08)*s);caja(.06,.3,.14,piloto(),-2.07,1.06,.68*s)});
  tubo(g,[2.27,.62,-.46],[2.27,.62,.46],.04,tubN);tubo(g,[2.27,1.0,-.46],[2.27,1.0,.46],.04,tubN);caja(.1,.12,.8,plastico,2.17,.58,0);
  tubo(g,[1.05,1.2,.93],[.72,1.98,.93],.06,tubN);caja(.16,.1,.14,tubN,.7,2.03,.93);
  // baca con barra de luces
  [-1,1].forEach(s=>caja(2.1,.05,.05,tubN,-.6,2.12,.74*s));for(let k=0;k<5;k++)caja(.05,.05,1.5,tubN,.4-k*.5,2.12,0);
  [-1,1].forEach(s=>caja(.05,.08,.05,tubN,.4,2.07,.74*s));caja(.12,.14,1.3,tubN,.42,2.2,0);
  [-.48,-.16,.16,.48].forEach(z=>caja(.04,.1,.22,faro(),.49,2.2,z));
  // rueda de repuesto en el portón y gancho de remolque
  {const rp=new THREE.Group();rp.position.set(-2.2,1.25,0);rp.rotation.z=Math.PI/2;g.add(rp);
   rp.add(mesh(new THREE.CylinderGeometry(.45,.45,.28,28),goma));const ll=mesh(new THREE.CylinderGeometry(.28,.28,.3,6),T('otro',0x2a2d36,{metalness:.8,roughness:.35}));rp.add(ll);
   const cu=mesh(new THREE.CylinderGeometry(.1,.1,.32,10),T('otro',0xff5a36,{emissive:0x5a1000}));rp.add(cu)}
  caja(.12,.06,.2,tubN,-2.12,.58,0);caja(.1,.14,1.7,plastico,-2.09,.66,0);
  // dentro: asideros y barra antivuelco
  tubo(g,[-.9,1.3,.72],[-.9,1.95,.62],.03,tubN);tubo(g,[-.9,1.3,-.72],[-.9,1.95,-.62],.03,tubN);tubo(g,[-.9,1.95,.62],[-.9,1.95,-.62],.03,tubN)}},o)}

// ---- Samil Spider (rehecho por secciones): descapotable retro verde agua de capó largo, faros redondos con visera cromada,
// parachoques cromados con topes, ruedas de banda blanca, volante de madera, cuero tostado y capota plegada
function spider2(o){return turismo({col:0x4fc9b3,xF:2.22,xR:-2.16,n:4,
 bot:[[2.22,.44],[2.02,.33],[0,.31],[-1.9,.34],[-2.16,.46]],
 top:[[2.22,.64],[2.14,.74],[1.85,.83],[1.4,.87],[.9,.88],[.4,.88],[-.3,.85],[-1.0,.86],[-1.5,.9],[-1.95,.88],[-2.16,.76]],
 anc:[[2.22,.48],[2.1,.7],[1.65,.82],[1.3,.84],[.8,.79],[0,.78],[-.8,.8],[-1.35,.84],[-1.8,.8],[-2.1,.7],[-2.16,.54]],
 cab:null,rd:{xf:1.38,xr:-1.36,r:.38,z:.73,a:.22,radios:16,llanta:0xe6e8ec,pinza:0x5a5d66},puertas:[.42,-.66],tiradores:[-.52],matF:.36,matR:.5,espejo:false,
 extra(K){const {g,caja,bola,ad,faro,piloto,plastico,chrome,goma,top,anc,glass,luz}=K;
  const cuero=T('otro',0x9a5530,{roughness:.55,metalness:.05}),hueco=T('negro',0x141416,{roughness:.9}),madera=T('otro',0x7a4a26,{roughness:.45,metalness:.05}),
   blanco=T('otro',0xf6f2e6,{roughness:.5}),crema=T('otro',0xeee6d2,{roughness:.6});
  // habitáculo abierto: hueco, alfombra, asientos de cuero con pespunte, salpicadero del color del coche con relojes redondos
  const hz=ad(new THREE.CircleGeometry(1,40),hueco,-.28,top(-.28)+.006,0,-Math.PI/2,0,0);hz.scale.set(.8,.68,1);
  [-1,1].forEach(s=>{caja(.5,.12,.46,cuero,-.4,.9,.33*s);caja(.12,.56,.46,cuero,-.7,1.12,.33*s,0,0,.2);
   for(let k=-1;k<=1;k++)caja(.122,.52,.012,crema,-.69,1.12,.33*s+k*.12,0,0,.2)});
  caja(.24,.12,1.34,K.paint,.36,.93,0);caja(.04,.1,1.3,madera,.25,.98,0);
  [-.48,-.22].forEach(z=>{ad(new THREE.CircleGeometry(.06,16),T('otro',0xf4efe0,{roughness:.4}),.229,1.0,z,0,-Math.PI/2,0);ad(new THREE.TorusGeometry(.06,.01,6,16),chrome,.23,1.0,z,0,Math.PI/2,0)});
  // volante de madera con radios cromados
  {const v=new THREE.Group();v.position.set(.12,1.08,-.33);v.rotation.set(0,Math.PI/2,0);v.rotateX(.4);g.add(v);
   v.add(mesh(new THREE.TorusGeometry(.18,.022,8,28),madera));for(const a of [0,2.1,4.2]){const r=mesh(new THREE.BoxGeometry(.18,.016,.012),chrome,Math.cos(a)*.09,Math.sin(a)*.09,0);r.rotation.z=a;v.add(r)}
   v.add(mesh(new THREE.CylinderGeometry(.035,.035,.03,12),chrome).rotateX(Math.PI/2))}
  if(o&&o.piloto)piloto3(K,-.48,.92,-.33,.12,1.0,-.33,0xf2efe6,0x5a3a22);
  // parabrisas con marco cromado y capota plegada con su funda
  caja(.025,.4,1.42,glass,.52,1.1,0,0,0,.55);caja(.05,.04,1.48,chrome,.42,1.28,0,0,0,.55);[-1,1].forEach(s=>caja(.42,.035,.035,chrome,.52,1.1,.72*s,0,0,-1.0));
  caja(.42,.14,1.32,crema,-1.1,.94,0);caja(.36,.02,1.24,T('otro',0xdcd2bc,{roughness:.7}),-1.1,1.02,0);
  // faros redondos con visera, pilotos redondos, parachoques cromados con topes, moldura lateral y adorno del capó
  [-1,1].forEach(s=>{ad(new THREE.CylinderGeometry(.15,.15,.1,22),faro(),2.0,.76,.6*s,0,0,Math.PI/2);ad(new THREE.TorusGeometry(.15,.03,8,22),chrome,2.04,.76,.6*s,0,Math.PI/2,0);
   ad(new THREE.SphereGeometry(.17,16,8,0,Math.PI*2,0,Math.PI/2),K.paint,1.97,.77,.6*s,0,0,-Math.PI/2).scale.set(.5,1,1);
   ad(new THREE.CylinderGeometry(.08,.08,.06,18),piloto(),-2.14,.74,.58*s,0,0,Math.PI/2);ad(new THREE.TorusGeometry(.08,.015,6,18),chrome,-2.17,.74,.58*s,0,Math.PI/2,0);
   ad(new THREE.CylinderGeometry(.045,.045,.05,12),luz(0xffa040,0xff8a20),2.18,.5,.5*s,0,0,Math.PI/2);
   caja(.1,.2,.08,chrome,2.28,.52,.32*s);caja(.1,.2,.08,chrome,-2.22,.56,.32*s);
   caja(3.2,.025,.02,chrome,-.1,.66,(anc(0)+.01)*s);
   // bandas blancas de las ruedas (no giran: son un anillo)
   for(const x of[1.38,-1.36])ad(new THREE.TorusGeometry(.29,.04,8,28),blanco,x,.38,(.73+.115)*s)});
  [2.3,-2.24].forEach(x=>caja(.08,.1,1.66,chrome,x,.47,0));caja(.06,.14,.7,chrome,2.22,.56,0);for(let k=0;k<6;k++)caja(.05,.14,.012,chrome,2.21,.56,-.3+k*.12);
  bola(chrome,2.05,.85,0,.08,.04,.03);caja(.4,.03,.06,chrome,1.85,.87,0);
  // portaequipajes cromado en la cola
  [-1,1].forEach(s=>tubo(g,[-1.55,.92,.4*s],[-1.95,.9,.4*s],.015,chrome));for(let k=0;k<4;k++)tubo(g,[-1.6-k*.11,.93,-.4],[-1.6-k*.11,.93,.4],.012,chrome)}},o)}

// ---- Tesla Model 3 (tesla3.js): superficies paramétricas, puertas, rig de ruedas con Ackermann, interior y conductor con IK.
// Si tesla3.js no está, sale el Tesla de antes.
function teslaM3(o){const A=window.GTV_TESLA&&window.GTV_TESLA(THREE);if(!A)return tesla(o);
 const g=A.crear({T,frente:'+x',piloto:!(o&&o.piloto===false)});return g}

// faro o piloto con forma de lágrima/tira pegado al borde de la carrocería (x a lo largo, y alto, z lado)
const tira=(K,mat,x,y,z,sx,sy,sz,ry=0,rz=0)=>K.bola(mat,x,y,z,sx,sy,sz,ry,rz);

// ---- Toyota Yaris: utilitario híbrido de 5 puertas, rojo, morro bajo con parrilla grande en trapecio y faros afilados
function yaris(o){return turismo({col:0xb5121b,xF:1.97,xR:-1.97,n:5,
 bot:[[1.97,.38],[1.75,.25],[1.0,.21],[-1.0,.21],[-1.75,.27],[-1.97,.42]],
 top:[[1.97,.6],[1.86,.72],[1.5,.82],[1.0,.9],[.68,.95],[0,.98],[-.8,1.0],[-1.5,1.02],[-1.85,1.0],[-1.97,.9]],
 anc:[[1.97,.55],[1.86,.72],[1.5,.84],[1.0,.87],[0,.86],[-1.0,.87],[-1.6,.85],[-1.9,.76],[-1.97,.62]],
 cab:{x0:.72,x1:-1.9,top:[[.72,.96],[.3,1.24],[-.1,1.43],[-.5,1.49],[-1.2,1.48],[-1.62,1.42],[-1.84,1.24],[-1.9,1.02]],w:.82,t:.26,c:.3,b:.44},
 int:{sal:0x2e3034,as:0x3d3f45},pil:'negro',techoCol:0x111216,rd:{xf:1.19,xr:-1.37,r:.32,z:.74,a:.2,radios:10,llanta:0x9aa0a8},puertas:[.62,-.38],tiradores:[.1,-.9],
 extra(K){const {caja,bola,faro,piloto,plastico,chrome,luz,top}=K;
  // parrilla inferior grande en trapecio, con malla
  caja(.05,.24,1.1,plastico,1.95,.36,0);for(let k=-5;k<=5;k++)caja(.02,.2,.01,T('negro',0x2a2c31,{roughness:.5}),1.98,.36,k*.09);
  caja(.03,.05,.7,plastico,1.98,.58,0);
  [-1,1].forEach(s=>{tira(K,faro(),1.84,.7,.6*s,.15,.035,.11,-.6*s,-.25);caja(.14,.01,.03,luz(),1.86,.67,.63*s,0,-.6*s,-.2);
   tira(K,piloto(),-1.9,.96,.62*s,.08,.05,.18,.4*s);caja(.02,.03,.36,piloto(),-1.96,.86,.5*s)});
  }},o)}

// ---- BMW Z3: roadster biplaza azul, capó largo, cola corta, parrilla doble, branquias cromadas en las aletas y arcos tras los asientos
function z3(o){return turismo({col:0x1d3a6e,xF:2.02,xR:-2.02,n:5,
 bot:[[2.02,.36],[1.8,.24],[0,.22],[-1.8,.26],[-2.02,.4]],
 top:[[2.02,.58],[1.9,.69],[1.5,.77],[.9,.83],[.4,.86],[-.2,.88],[-1.0,.9],[-1.6,.9],[-1.95,.85],[-2.02,.74]],
 anc:[[2.02,.48],[1.9,.68],[1.45,.84],[.9,.81],[0,.81],[-.9,.85],[-1.45,.86],[-1.9,.78],[-2.02,.6]],
 cab:null,rd:{xf:1.28,xr:-1.18,r:.32,z:.72,a:.22,radios:5,llanta:0xd0d4da,pinza:0x5a5d66},puertas:[.58,-.5],tiradores:[-.38],matF:.42,
 extra(K){const {g,caja,bola,ad,faro,piloto,plastico,chrome,top,anc,glass,goma,luz}=K;
  const cuero=T('otro',0xc9a27a,{roughness:.55,metalness:.05}),hueco=T('negro',0x141416,{roughness:.9});
  // habitáculo abierto: hueco oscuro, asientos, volante y salpicadero
  const hz=ad(new THREE.CircleGeometry(1,40),hueco,-.3,top(-.3)+.006,0,-Math.PI/2,0,0);hz.scale.set(.78,.66,1);
  [-1,1].forEach(s=>{caja(.5,.12,.46,cuero,-.42,.9,.33*s);const r=caja(.12,.56,.46,cuero,-.72,1.12,.33*s,0,0,.2);
   bola(cuero,-.78,1.46,.33*s,.06,.08,.15);
   const a=ad(new THREE.TorusGeometry(.2,.028,8,20,Math.PI),chrome,-.95,.92,.33*s,0,Math.PI/2,0)});
  caja(.25,.1,1.3,hueco,.32,.92,0);
  const vol=ad(new THREE.TorusGeometry(.17,.025,8,24),goma,.12,1.08,-.33,0,Math.PI/2,0);vol.rotation.x=.35;
  if(o&&o.piloto)piloto3(K,-.5,.92,-.33,.12,1.0,-.33,0x2b3a55,0x4a3220);
  // parabrisas con marco
  const ws=caja(.025,.42,1.46,glass,.55,1.1,0,0,0,.62);caja(.05,.04,1.5,plastico,.43,1.28,0,0,0,.62);
  [-1,1].forEach(s=>caja(.42,.035,.035,plastico,.55,1.1,.73*s,0,0,-.95));
  // capota plegada tras los asientos
  caja(.36,.1,1.3,T('negro',0x1b1c20,{roughness:.8}),-1.1,.93,0);
  // morro: parrilla doble, faros alargados bajo cristal, antiniebla
  [-1,1].forEach(s=>{const r=ad(new THREE.CylinderGeometry(.09,.09,.04,16),plastico,2.0,.62,.11*s,0,0,Math.PI/2);r.scale.set(1,1,.75);r.scale.set(1.2,1,.7);
   ad(new THREE.TorusGeometry(.09,.012,6,18),chrome,2.02,.62,.11*s,0,Math.PI/2,0).scale.set(1.2,.75,1);
   tira(K,faro(),1.86,.66,.5*s,.26,.045,.12,-.38*s,-.12);tira(K,glass,1.86,.67,.5*s,.28,.055,.14,-.38*s,-.12);
   const af=ad(new THREE.CylinderGeometry(.05,.05,.02,14),luz(0xffffff,0xfff4d0),2.0,.36,.5*s,0,0,Math.PI/2);
   // branquias cromadas tras la rueda delantera
   for(let k=0;k<3;k++)caja(.16,.012,.012,chrome,.74,.58+k*.04,(anc(.74)+.006)*s);
   tira(K,piloto(),-1.95,.8,.58*s,.07,.06,.2,.35*s);tira(K,luz(0xffa040,0xff8a20),-1.93,.74,.66*s,.04,.03,.08,.4*s)});
  caja(.03,.07,1.0,plastico,2.02,.34,0);
  ad(new THREE.CylinderGeometry(.04,.045,.14,12),chrome,-2.05,.3,.35,0,0,Math.PI/2);ad(new THREE.CylinderGeometry(.04,.045,.14,12),chrome,-2.05,.3,.48,0,0,Math.PI/2)}},o)}

// ---- Tesla Model 3: berlina eléctrica blanca, sin parrilla, techo de cristal, pilotos en L y llantas aero
function tesla(o){return turismo({col:0xeef0f2,xF:2.35,xR:-2.35,n:5,
 bot:[[2.35,.36],[2.1,.24],[0,.2],[-2.0,.24],[-2.35,.42]],
 top:[[2.35,.56],[2.2,.68],[1.8,.78],[1.2,.87],[.9,.91],[0,.95],[-1.2,.98],[-1.9,1.0],[-2.25,.96],[-2.35,.82]],
 anc:[[2.35,.6],[2.2,.8],[1.8,.9],[1.4,.93],[0,.92],[-1.4,.94],[-1.9,.9],[-2.25,.8],[-2.35,.66]],
 cab:{x0:.98,x1:-1.95,top:[[.98,.92],[.55,1.18],[.1,1.37],[-.4,1.44],[-1.0,1.42],[-1.5,1.3],[-1.95,1.0]],w:.8,t:.3,c:.2,b:.5},
 int:{sal:0x1a1b1d,as:0xeeeeec},techo:'cristal',pil:'negro',espejoNegro:false,rd:{xf:1.51,xr:-1.365,r:.34,z:.8,a:.24,radios:5,tapa:true,llanta:0x2b2e35},puertas:[.9,-.4],tiradores:[.25,-.85],tiradorCol:0xd8dbe0,
 extra(K){const {caja,faro,piloto,plastico,luz}=K;
  caja(.03,.08,.9,plastico,2.33,.34,0);
  [-1,1].forEach(s=>{tira(K,faro(),2.17,.64,.66*s,.16,.028,.11,-.55*s,-.2);
   caja(.18,.01,.03,luz(),2.15,.65,.7*s,0,-.55*s,-.1);
   tira(K,piloto(),-2.2,.92,.68*s,.16,.05,.16,.5*s);tira(K,piloto(),-2.3,.86,.5*s,.05,.04,.16,.2*s)});
  caja(.02,.02,.3,plastico,-2.34,.92,0)}},o)}

// ---- BYD Atto 3: SUV eléctrico compacto azul, faros unidos por una tira, pilotos de lado a lado, barras de techo y plásticos en los bajos
function atto3(o){return turismo({col:0x5a86a3,xF:2.23,xR:-2.23,n:6,
 bot:[[2.23,.48],[2.0,.32],[0,.3],[-2.0,.34],[-2.23,.52]],
 top:[[2.23,.78],[2.1,.9],[1.7,.98],[1.0,1.05],[.72,1.08],[0,1.1],[-1.2,1.13],[-1.9,1.15],[-2.18,1.08],[-2.23,.96]],
 anc:[[2.23,.62],[2.1,.82],[1.7,.92],[1.3,.94],[0,.93],[-1.3,.94],[-1.9,.9],[-2.18,.8],[-2.23,.66]],
 cab:{x0:.74,x1:-2.06,top:[[.74,1.09],[.32,1.36],[-.1,1.55],[-.6,1.61],[-1.4,1.6],[-1.85,1.52],[-2.03,1.3],[-2.06,1.16]],w:.84,t:.22,c:.24,b:.44},
 int:{sal:0x2b3a48,as:0x2f6f8f},pil:'negro',techoCol:0x101114,arco:'negro',rd:{xf:1.43,xr:-1.29,r:.36,z:.81,a:.24,radios:6,llanta:0x3c4048},puertas:[.66,-.42],tiradores:[.12,-.95],
 extra(K){const {caja,bola,faro,piloto,plastico,chrome,luz,top,anc}=K;
  const plata=T('cromo',0xc0c6ce,{metalness:.85,roughness:.25});
  // morro: tira de luz que une los faros, parrilla cerrada, toma baja y protector plateado
  caja(.02,.025,1.0,luz(),2.18,.86,0);
  [-1,1].forEach(s=>{tira(K,faro(),2.13,.86,.64*s,.14,.035,.12,-.55*s,-.15);
   caja(.04,.14,.2,plastico,2.17,.56,.62*s,0,.3*s,0);
   // plásticos laterales
   caja(2.1,.1,.02,plastico,0,.4,(anc(0)+.012)*s);
   // barras de techo
   caja(1.6,.04,.04,plata,-.75,1.62,.5*s);
   tira(K,piloto(),-2.12,1.06,.62*s,.12,.05,.18,.45*s)});
  caja(.04,.05,1.3,piloto(),-2.215,1.02,0);
  caja(.05,.24,1.1,plastico,2.21,.62,0);caja(.03,.06,1.0,plata,2.2,.38,0);caja(.03,.06,1.0,plata,-2.22,.44,0);
  }},o)}

// ---- SEAT Ibiza: utilitario de líneas afiladas, naranja, faros triangulares de LED, parrilla hexagonal y pilotos en flecha
function ibiza(o){return turismo({col:0xe2622b,xF:2.03,xR:-2.03,n:6,
 bot:[[2.03,.36],[1.8,.24],[0,.22],[-1.8,.26],[-2.03,.42]],
 top:[[2.03,.6],[1.92,.72],[1.5,.82],[1.0,.9],[.66,.94],[0,.97],[-1.0,1.0],[-1.7,1.02],[-1.95,.98],[-2.03,.86]],
 anc:[[2.03,.56],[1.92,.74],[1.5,.85],[1.0,.88],[0,.87],[-1.0,.89],[-1.6,.86],[-1.95,.76],[-2.03,.62]],
 cab:{x0:.7,x1:-1.95,top:[[.7,.95],[.3,1.2],[-.1,1.38],[-.5,1.44],[-1.2,1.43],[-1.65,1.36],[-1.88,1.18],[-1.95,1.0]],w:.82,t:.28,c:.32,b:.44},
 int:{sal:0x222326,as:0x2c2d31,vol:0x18191b},pil:'pintura',rd:{xf:1.23,xr:-1.33,r:.32,z:.76,a:.21,radios:5,llanta:0x3a3e46,pinza:0xd63b2a},puertas:[.6,-.4],tiradores:[.08,-.92],
 extra(K){const {caja,bola,ad,faro,piloto,plastico,chrome,luz,anc}=K;
  // parrilla hexagonal y toma baja
  caja(.04,.16,.62,plastico,2.0,.52,0);
  caja(.02,.015,.62,chrome,2.02,.64,0);
  caja(.04,.1,1.2,plastico,1.97,.32,0);
  [-1,1].forEach(s=>{tira(K,faro(),1.89,.7,.6*s,.15,.03,.11,-.6*s,-.28);
   caja(.15,.01,.025,luz(),1.9,.67,.64*s,0,-.6*s,-.3);
   tira(K,piloto(),-1.92,.95,.6*s,.1,.05,.2,.45*s,.1);
   // nervio lateral marcado
   caja(2.6,.012,.01,T('pintura',0xc4521f,{metalness:.7,roughness:.25}),-.2,.86,(anc(-.2)+.004)*s)});
  caja(.03,.04,.9,piloto(),-2.01,.86,0);
  ad(new THREE.CylinderGeometry(.03,.03,.1,10),chrome,-2.06,.3,-.4,0,0,Math.PI/2)}},o)}

// ---- Fiat 500: pequeño y redondo, verde menta, faros redondos, bigote cromado y techo blanco
function fiat500(o){return turismo({col:0x9fd2c4,xF:1.785,xR:-1.785,n:4,
 bot:[[1.785,.38],[1.6,.25],[0,.22],[-1.6,.27],[-1.785,.42]],
 top:[[1.785,.64],[1.7,.76],[1.4,.86],[1.0,.92],[.7,.95],[0,.97],[-1.0,.98],[-1.55,.97],[-1.75,.9],[-1.785,.8]],
 anc:[[1.785,.56],[1.7,.71],[1.4,.79],[1.0,.81],[0,.81],[-1.0,.81],[-1.5,.78],[-1.75,.7],[-1.785,.6]],
 cab:{x0:.74,x1:-1.68,top:[[.74,.96],[.36,1.24],[0,1.43],[-.4,1.49],[-1.0,1.48],[-1.42,1.4],[-1.62,1.2],[-1.68,1.0]],w:.85,t:.24,c:.3,b:.5},
 int:{sal:0xf0ebdf,as:0xb8302a,vol:0xf3efe6},pil:'pintura',techoCol:0xf3f1ea,rd:{xf:1.08,xr:-1.22,r:.3,z:.69,a:.18,radios:8,llanta:0xd8dce2},puertas:[.66],tiradores:[.02],
 extra(K){const {caja,bola,ad,faro,piloto,plastico,chrome,luz}=K;
  // bigote cromado, faros redondos con aro y luces de día debajo, pilotos verticales
  caja(.02,.03,.5,chrome,1.785,.72,0);
  [-1,1].forEach(s=>{const f=ad(new THREE.CylinderGeometry(.1,.1,.06,24),faro(),1.69,.76,.52*s,0,-.6*s,Math.PI/2);
   ad(new THREE.TorusGeometry(.1,.016,8,24),chrome,1.71,.76,.53*s,0,Math.PI/2-.6*s,0);
   const r=ad(new THREE.CylinderGeometry(.06,.06,.04,20),luz(),1.75,.55,.48*s,0,-.5*s,Math.PI/2);
   tira(K,piloto(),-1.74,.86,.6*s,.05,.11,.08,.3*s);ad(new THREE.TorusGeometry(.08,.012,6,18),chrome,-1.76,.86,.6*s,0,Math.PI/2+.3*s,0).scale.set(1,1.4,1);
   caja(1.6,.02,.012,chrome,-.1,.6,(K.anc(-.1)+.005)*s)});
  caja(.05,.12,.9,plastico,1.75,.38,0);caja(.04,.08,1.0,plastico,-1.77,.42,0)}},o)}

// ================= motos de gran cilindrada =================
const tubo=(g,a,b,r,m)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],(b[2]||0)-(a[2]||0)),L=v.length(),o=mesh(new THREE.CylinderGeometry(r,r,L,10),m,(a[0]+b[0])/2,(a[1]+b[1])/2,((a[2]||0)+(b[2]||0))/2);
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());g.add(o);return o};
const ruedaGorda=(g,x,r,t,llanta,radios=0)=>{const w=new THREE.Group();w.position.set(x,r,0);
 w.add(mesh(new THREE.TorusGeometry(r-t,t,14,36),T('negro',0x111114,{metalness:.1,roughness:.75})));
 const d=mesh(new THREE.CylinderGeometry(r-t*1.6,r-t*1.6,.05,32),llanta);d.rotation.x=Math.PI/2;
 if(radios){for(let k=0;k<radios;k++){const sp=mesh(new THREE.BoxGeometry(.012,(r-t)*1.9,.012),llanta);sp.rotation.z=k*Math.PI/radios;w.add(sp)}
  const h=mesh(new THREE.CylinderGeometry(.06,.06,.14,14),llanta);h.rotation.x=Math.PI/2;w.add(h)}else w.add(d);
 [-1,1].forEach(s=>{const dc=mesh(new THREE.CylinderGeometry((r-t)*.6,(r-t)*.6,.012,24),T('otro',0x8a8d93,{metalness:.9,roughness:.35}),0,0,.07*s);dc.rotation.x=Math.PI/2;w.add(dc)});
 g.add(w);return w};

// ---- Castrelos 1800 (custom): crucero negra y cromo, horquilla lanzada, depósito en gota, motor V2 a la vista, manillar ancho
function custom(o={}){
 const {black,chrome}=base(),g=new THREE.Group(),paint=T('pintura',0x14161c,{metalness:.75,roughness:.18,envMapIntensity:1.5}),wheels=[];
 const cuero=T('otro',0x3a2418,{roughness:.6}),motor=T('otro',0x2a2d34,{metalness:.8,roughness:.32}),aleta=T('otro',0x9aa0a8,{metalness:.85,roughness:.3});
 wheels.push(ruedaGorda(g,1.02,.36,.1,chrome,24),ruedaGorda(g,-.9,.36,.13,chrome,24));
 // guardabarros envolventes
 const gf=mesh(new THREE.TorusGeometry(.4,.05,8,24,Math.PI*.7),paint,1.02,.36,0,'carroceria');gf.rotation.z=Math.PI*.18;gf.scale.z=3;g.add(gf);
 const gt=mesh(new THREE.TorusGeometry(.42,.07,8,24,Math.PI*.75),paint,-.9,.36,0,'carroceria');gt.rotation.z=Math.PI*.18;gt.scale.z=2.6;g.add(gt);
 // depósito en gota y asiento bajo
 const dep=mesh(new THREE.SphereGeometry(1,24,16),paint,.32,.98,0,'carroceria');dep.scale.set(.42,.15,.19);dep.rotation.z=-.08;g.add(dep);
 caja3(g,.5,.08,.34,cuero,-.22,.8,0,.05);caja3(g,.28,.1,.26,cuero,-.55,.88,0,-.2);
 // chasis y horquilla lanzada
 tubo(g,[.62,1.0],[1.02,.36],.035,chrome);[-.11,.11].forEach(z=>tubo(g,[.66,1.1,z],[1.02,.36,z],.028,chrome));
 tubo(g,[.62,1.0],[-.1,.55],.03,black);tubo(g,[-.1,.55],[-.9,.36],.03,black);
 // motor V2: cárter y dos cilindros en V con aletas
 g.add(mesh(new THREE.BoxGeometry(.46,.24,.26),motor,.12,.44,0));
 [[.32,.4],[-.06,-.4]].forEach(([x,a])=>{const c=new THREE.Group();c.position.set(x,.68,0);c.rotation.z=a;
  for(let k=0;k<6;k++)c.add(mesh(new THREE.CylinderGeometry(.1,.1,.018,18),aleta,0,-.08+k*.035,0));
  c.add(mesh(new THREE.CylinderGeometry(.08,.08,.24,14),chrome));c.add(mesh(new THREE.BoxGeometry(.14,.06,.16),chrome,0,.13,0));g.add(c)});
 const fil=mesh(new THREE.CylinderGeometry(.11,.11,.06,24),chrome,.1,.68,.17);fil.rotation.x=Math.PI/2;g.add(fil);
 // escapes dobles largos
 [.42,.5].forEach((y,k)=>{tubo(g,[.25,y,.18],[-.15,y-.12,.2],.035,chrome);tubo(g,[-.15,y-.12,.2],[-1.05,y-.06+k*.02,.22],.045,chrome)});
 // manillar ancho, faro grande redondo, intermitentes
 tubo(g,[.62,1.18,0],[.5,1.25,.36],.018,chrome);tubo(g,[.62,1.18,0],[.5,1.25,-.36],.018,chrome);
 const fr=mesh(new THREE.SphereGeometry(.12,18,14),chrome,.8,1.02,0);g.add(fr);
 {const f=mesh(new THREE.CylinderGeometry(.1,.1,.03,20),faro(),.91,1.02,0);f.rotation.z=Math.PI/2;g.add(f)}
 g.add(mesh(new THREE.BoxGeometry(.05,.04,.14),piloto(),-1.26,.78,0));
 // estribos para los pies adelantados
 [-.22,.22].forEach(z=>g.add(mesh(new THREE.BoxGeometry(.2,.03,.1),black,.58,.42,z)));
 if(o.piloto)motorista(g,paint,{hip:[-.3,.96],knee:[.3,.98],peg:[.58,.48],grip:[.5,1.25],lean:-.08});
 g.userData.wheels=wheels;return g}
function caja3(g,l,h,w,m,x,y,z,rz=0){const b=mesh(new THREE.BoxGeometry(l,h,w),m,x,y,z);b.rotation.z=rz;g.add(b);return b}

// ---- Galiñeiro 1250 (maxitrail): maxitrail blanca y azul, rueda delantera grande, pico, cúpula alta, cilindros bóxer a los lados y maletas
function trail(o={}){
 const {black,chrome}=base(),g=new THREE.Group(),paint=T('pintura',0xeef1f4,{metalness:.6,roughness:.25,envMapIntensity:1.4}),wheels=[];
 const azul=T('otro',0x1f4fa8,{metalness:.5,roughness:.3}),alu=T('otro',0x9aa0a8,{metalness:.85,roughness:.3}),oro=T('otro',0xd4a52a,{metalness:.9,roughness:.25});
 wheels.push(ruedaGorda(g,.86,.44,.09,alu,36),ruedaGorda(g,-.82,.4,.11,alu,36));
 // pico delantero y guardabarros
 caja3(g,.42,.05,.2,paint,1.02,.92,0,-.25).name='carroceria';
 // horquilla dorada, depósito alto con carenado, cúpula
 [-.1,.1].forEach(z=>tubo(g,[.62,1.32,z],[.86,.44,z],.035,oro));
 g.add(ext([[-.05,1.0],[.4,.98],[.66,1.16],[.76,1.36],[.6,1.42],[.3,1.34],[-.1,1.3]],.32,paint,.05,'carroceria'));
 g.add(ext([[.42,.96],[.68,1.14],[.74,1.28],[.6,1.26],[.4,1.04]],.38,azul,.02));
 const cup=mesh(new THREE.BoxGeometry(.03,.34,.3),T('otro',0x3a5a70,{transparent:true,opacity:.55,metalness:.9,roughness:.05}),.74,1.56,0);cup.rotation.z=-.4;g.add(cup);
 [-.06,.06].forEach(z=>g.add(mesh(new THREE.BoxGeometry(.04,.07,.09),faro(),.78,1.3,z*1.4)));
 // asiento escalonado y portaequipajes
 caja3(g,.5,.08,.32,black,-.3,1.3,0,.04);caja3(g,.32,.08,.28,black,-.68,1.38,0,-.05);
 caja3(g,.3,.02,.3,black,-.95,1.38,0);
 // motor bóxer: cilindros saliendo a los lados
 g.add(mesh(new THREE.BoxGeometry(.4,.32,.3),T('otro',0x2a2d34,{metalness:.8,roughness:.32}),.1,.66,0));
 [-1,1].forEach(s=>{const c=mesh(new THREE.CylinderGeometry(.1,.11,.3,16),alu,.25,.68,.28*s);c.rotation.x=Math.PI/2;g.add(c);
  g.add(mesh(new THREE.BoxGeometry(.16,.18,.06),black,.25,.68,.44*s));
  // maletas laterales de aluminio
  g.add(mesh(new THREE.BoxGeometry(.4,.3,.13),alu,-.8,1.06,.3*s));g.add(mesh(new THREE.BoxGeometry(.42,.02,.14),black,-.8,1.22,.3*s))});
 tubo(g,[.1,.5,.16],[-.6,.92,.22],.04,chrome);{const e=mesh(new THREE.CylinderGeometry(.07,.07,.32,14),chrome,-.72,.96,.24);e.rotation.z=1.3;g.add(e)}
 tubo(g,[0,.6],[-.82,.44],.04,black);
 const hb=mesh(new THREE.CylinderGeometry(.02,.02,.82,10),black,.56,1.48,0);hb.rotation.x=Math.PI/2;g.add(hb);
 g.add(mesh(new THREE.BoxGeometry(.05,.05,.16),piloto(),-1.06,1.34,0));
 if(o.piloto)motorista(g,azul,{hip:[-.3,1.42],knee:[.12,1.12],peg:[.0,.72],grip:[.56,1.5],lean:.12});
 g.userData.wheels=wheels;return g}

// ---- Atlántica 1800 (gran turismo): gran turismo burdeos, carenado ancho con cúpula, baúl trasero, maletas y respaldo de pasajero
function tourer(o={}){
 const {black,chrome}=base(),g=new THREE.Group(),paint=T('pintura',0x6b1424,{metalness:.75,roughness:.18,envMapIntensity:1.5}),wheels=[];
 const gris=T('otro',0x2a2d34,{metalness:.7,roughness:.35});
 wheels.push(ruedaGorda(g,.95,.36,.1,gris,0),ruedaGorda(g,-.88,.36,.12,gris,0));
 caja3(g,.5,.06,.22,paint,.98,.76,0,-.2).name='carroceria';
 // carenado delantero ancho
 g.add(ext([[.25,.62],[.7,.64],[1.08,.95],[1.06,1.2],[.8,1.34],[.42,1.28],[.15,1.1]],.58,paint,.08,'carroceria'));
 const cup=mesh(new THREE.BoxGeometry(.03,.42,.56),T('otro',0x3a5a70,{transparent:true,opacity:.5,metalness:.9,roughness:.05}),.9,1.55,0);cup.rotation.z=-.62;g.add(cup);
 [-1,1].forEach(s=>{g.add(mesh(new THREE.BoxGeometry(.06,.06,.16),faro(),1.08,1.04,.16*s));
  // maletas laterales y espejos en el carenado
  {const m=ext([[-1.16,.7],[-.62,.7],[-.58,1.02],[-1.1,1.02]],.2,paint,.05,'carroceria');m.position.z=.3*s;g.add(m)}
  g.add(mesh(new THREE.BoxGeometry(.1,.06,.12),black,.84,1.26,.36*s))});
 // depósito/consola, asiento doble y respaldo, baúl trasero
 g.add(ext([[-.15,1.02],[.25,1.02],[.4,1.2],[-.05,1.22]],.46,paint,.05,'carroceria'));
 caja3(g,.55,.12,.42,black,-.32,1.08,0,.03);caja3(g,.38,.14,.42,black,-.78,1.18,0,-.04);
 g.add(ext([[-1.28,1.14],[-.94,1.14],[-.92,1.44],[-1.26,1.42]],.5,paint,.06,'carroceria'));
 g.add(mesh(new THREE.BoxGeometry(.05,.06,.42),piloto(),-1.3,1.28,0));g.add(mesh(new THREE.BoxGeometry(.04,.04,.9),piloto(),-1.22,1.04,0));
 const resp=mesh(new THREE.BoxGeometry(.1,.3,.36),black,-.95,1.4,0);resp.rotation.z=.2;g.add(resp);
 // motor plano de seis cilindros y escapes
 g.add(mesh(new THREE.BoxGeometry(.6,.3,.56),gris,.15,.54,0));
 [-1,1].forEach(s=>{tubo(g,[.1,.42,.22*s],[-1.2,.5,.26*s],.05,chrome);
  g.add(mesh(new THREE.BoxGeometry(.5,.06,.16),chrome,.1,.4,.34*s))});
 const hb=mesh(new THREE.CylinderGeometry(.02,.02,.72,10),black,.5,1.32,0);hb.rotation.x=Math.PI/2;g.add(hb);
 if(o.piloto)motorista(g,paint,{hip:[-.32,1.2],knee:[.2,1.08],peg:[.12,.64],grip:[.5,1.34],lean:.12});
 g.userData.wheels=wheels;return g}

return{yaris,z3,tesla,atto3,ibiza,fiat500,custom,trail,tourer,bouzas2,spider2,teslaM3}})();
const {yaris,z3,tesla,atto3,ibiza,fiat500,bouzas2,spider2,teslaM3}=CCALLE,custom=CCALLE.custom,trail=CCALLE.trail,tourer=CCALLE.tourer;
// ---- fin de coches_calle.js
