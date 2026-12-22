// ---------- Tesla Model 3 de GT Vigo (tesla3.js, metido por edit_tesla3.py al principio del script de los vehículos oficiales) ----------
// Modelo a escala real 1:1 (1 unidad = 1 m), ruedas apoyadas en y = 0, centrado en X/Z y frente hacia +Z
// (con {frenteEnMenosZ:true} mira a −Z y con {frente:'+x'} a +X, como los coches de GT Vigo). Blanco perla, matrícula GTVIGO.
// Medidas del Model 3 (2024): largo 4,72, ancho 1,85 sin espejos, alto 1,44, batalla 2,875, vías 1,58, ruedas 235/45 R18.
// · Carrocería con superficies paramétricas de doble curvatura (crearMallaParametrica comprueba que los triángulos miren hacia fuera):
//   capó, morro y aletas en una sola superficie; costados con cintura, hombros traseros abombados y pasos de rueda redondos;
//   techo, parabrisas y luneta en otra superficie curva de cristal. Las puertas salen de la MISMA rejilla que los costados (sin escalones)
//   y se abren sobre su bisagra. Cierre hermético: fondo plano, mamparos delantero y trasero, fosos oscuros en las ruedas y pilares A/B/C
//   curvos con TubeGeometry.
// · Ruedas: neumático torneado con hombros redondeados y banda de rodadura dibujada, llanta aero de cinco radios dobles, disco y pinza.
//   Rig: steerPivot (dirección con geometría de Ackermann) → spinPivot (giro ω = v / R); la pinza va en steerPivot.
// · Interior: salpicadero curvo con la tira de madera y la salida de aire, pantalla central HD (1024×512) que solo se redibuja si cambian
//   los datos, consola, paneles de puerta, asientos ergonómicos, banqueta y el conductor articulado: manos en gripLeft / gripRight (9 y 3)
//   y brazos con cinemática inversa de 2 segmentos sin NaN ni reservas de memoria por fotograma; la cabeza se esconde en 1.ª persona.
// · bodyPivot con cabeceo y balanceo suaves; luces por materiales emisivos (sin luces de verdad); anclajes de cámara en
//   coche.userData.cameraAnchors {firstPerson, chase, hood}.
// API: crearTeslaModel3(opciones) → THREE.Group · actualizarTeslaModel3(coche, dt, {speed, steer, brake, accel, turnSignal, lightsOn,
//   isPlayerInside, isFirstPerson, doorsOpen}) · disposeTeslaModel3(coche) · setDetailLOD(coche, bool) · teslaFov(aspecto)
// Sin logotipos de la marca: el escudo es el de GT Vigo.
window.GTV_TESLA=function(THREE){
if(window.__TESLA_API&&window.__TESLA_API.THREE===THREE)return window.__TESLA_API;
const V3=THREE.Vector3,PI=Math.PI,clamp=THREE.MathUtils.clamp;
const se=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
// curva suave por puntos (Catmull-Rom) con las claves de mayor a menor x
const curva=K=>x=>{if(x>=K[0][0])return K[0][1];const n=K.length;if(x<=K[n-1][0])return K[n-1][1];let i=0;while(K[i+1][0]>x)i++;
 const p0=K[Math.max(0,i-1)][1],p1=K[i][1],p2=K[i+1][1],p3=K[Math.min(n-1,i+2)][1],t=(K[i][0]-x)/(K[i][0]-K[i+1][0]);
 return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)};

// ---- medidas
const M3={L:4.72,W:1.85,H:1.44,WB:2.875,TF:1.58,R:.334,AN:.235,ZF:1.5,ZR:-1.375,ZC0:.9,ZC1:-1.8,RA:.405,XD:.37};
// perfiles de la carrocería baja a lo largo de z (de delante a detrás)
const bot0=curva([[2.36,.38],[2.24,.24],[2.0,.17],[1.0,.15],[-1.0,.15],[-1.9,.17],[-2.2,.25],[-2.36,.38]]);
const topB=curva([[2.36,.6],[2.31,.71],[2.2,.79],[1.95,.85],[1.5,.9],[1.1,.94],[.9,.965],[.5,.98],[0,.99],[-.8,1.0],[-1.45,1.03],[-1.8,1.05],[-2.1,1.05],[-2.27,1.03],[-2.33,.99],[-2.36,.92]]);
const anc=curva([[2.36,.6],[2.32,.76],[2.2,.86],[1.9,.905],[1.5,.915],[1.0,.9],[.3,.895],[-.5,.9],[-1.1,.918],[-1.45,.925],[-1.9,.912],[-2.2,.87],[-2.3,.8],[-2.36,.68]]);
const techo=curva([[.9,.99],[.78,1.07],[.6,1.18],[.35,1.31],[.1,1.4],[-.2,1.44],[-.6,1.44],[-.95,1.41],[-1.25,1.33],[-1.5,1.22],[-1.68,1.13],[-1.8,1.06]]);
const N=5,TH=Math.asin(Math.pow(.877,N/2));       // altura (87,7 %) donde la carrocería se abre para la cabina
const bot=z=>{let y=bot0(z);for(const za of [M3.ZF,M3.ZR]){const d=Math.abs(z-za);if(d<M3.RA)y=Math.max(y,M3.R+Math.sqrt(M3.RA*M3.RA-d*d))}return y};
// punto de la carrocería: z a lo largo, θ alrededor (0 = costado izquierdo +x, π/2 arriba); k = desplazamiento hacia fuera (m)
const capo=z=>z>.95?Math.min(1,(z-.95)/.5)*Math.min(1,(2.36-z)/.12):0;
function cuerpo(z,th,out,k=0){const yb=bot(z),yt=topB(z),yc=(yb+yt)/2,h=(yt-yb)/2,w=anc(z),c=Math.cos(th),s=Math.sin(th);
 const yy=se(s,2/N),xx=se(c,2/N)*(1-.07*Math.max(0,yy)*Math.max(0,yy))*(1-.09*Math.pow(Math.max(0,-yy),2));
 const hund=yy>0?.035*capo(z)*Math.pow(1-xx*xx,1.5)*yy:0;          // el capó baja entre las dos aletas
 out.set(xx*w+Math.sign(xx)*k*Math.abs(c),yc+h*yy-hund+k*s,z);return out}
// punto del invernadero (cristales): φ de 0 (izquierda) a π (derecha), apoyado justo donde se abre la carrocería
const _b=new V3();
function cabina(z,ph,out,k=0){cuerpo(z,TH,_b);const W=_b.x,yb=_b.y,H=Math.max(.004,techo(z)-yb),c=Math.cos(ph),s=Math.sin(ph);
 const yy=se(s,2/3);out.set(W*se(c,2/3)*(1-.26*yy)+k*c,yb+H*yy+k*s,z);return out}

// ---- malla paramétrica: fn(u,v,out) con u,v en [0,1]; comprueba el sentido de los triángulos (normales hacia fuera de o.dentro)
function crearMallaParametrica(fn,nu,nv,o={}){
 const cu=!!o.cerrarU,cv=!!o.cerrarV,NU=cu?nu:nu+1,NV=cv?nv:nv+1,pos=new Float32Array(NU*NV*3),p=new V3();
 for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){fn(i/nu,j/nv,p);const k=(i*NV+j)*3;pos[k]=p.x;pos[k+1]=p.y;pos[k+2]=p.z}
 const idx=[],grupo=[];
 for(let i=0;i<nu;i++){const i1=cu?(i+1)%NU:i+1;for(let j=0;j<nv;j++){const j1=cv?(j+1)%NV:j+1;
  const g=o.grupo?o.grupo(i,j,(i+.5)/nu,(j+.5)/nv):0;if(g===null)continue;
  const a=i*NV+j,b=i1*NV+j,c=i1*NV+j1,d=i*NV+j1;idx.push(a,b,d,b,c,d);grupo.push(g,g)}}
 // sentido: cuenta los triángulos cuya normal apunta hacia dentro; si son mayoría, se dan la vuelta todos
 const A=new V3(),B=new V3(),C=new V3(),n=new V3(),e=new V3(),cen=new V3(),ref=new V3();let malos=0,total=0;
 const dentro=o.dentro||((q,r)=>r.set(0,q.y,q.z));
 for(let t=0;t<idx.length;t+=3){A.fromArray(pos,idx[t]*3);B.fromArray(pos,idx[t+1]*3);C.fromArray(pos,idx[t+2]*3);
  n.subVectors(B,A).cross(e.subVectors(C,A));if(n.lengthSq()<1e-14)continue;cen.copy(A).add(B).add(C).multiplyScalar(1/3);
  dentro(cen,ref);total++;if(n.dot(e.subVectors(cen,ref))<0)malos++}
 if(malos>total/2)for(let t=0;t<idx.length;t+=3){const x=idx[t+1];idx[t+1]=idx[t+2];idx[t+2]=x}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 if(o.uv){const uv=new Float32Array(NU*NV*2);for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){uv[(i*NV+j)*2]=i/nu;uv[(i*NV+j)*2+1]=j/nv}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
 if(!o.grupo)return geo;
 // trozos que comparten los mismos vértices y normales (encajan sin escalones): una geometría por grupo
 const out=new Map();for(let t=0;t<grupo.length;t++){const g=grupo[t];if(!out.has(g))out.set(g,[]);out.get(g).push(idx[t*3],idx[t*3+1],idx[t*3+2])}
 const res=new Map();for(const [g,ix] of out){const q=new THREE.BufferGeometry();q.setAttribute('position',geo.attributes.position);q.setAttribute('normal',geo.attributes.normal);
  if(geo.attributes.uv)q.setAttribute('uv',geo.attributes.uv);q.setIndex(ix);q.computeBoundingSphere();res.set(g,q)}
 return res}
// superelipsoide (asientos, espejos, manos...): semiejes rx, ry, rz y cuadratura n
const elipsoide=(rx,ry,rz,n=3,seg=18)=>crearMallaParametrica((u,v,o)=>{const th=(u-.5)*PI,ph=v*2*PI,ct=Math.cos(th),st=Math.sin(th);
 o.set(rx*se(ct,2/n)*se(Math.cos(ph),2/n),ry*se(st,2/n),rz*se(ct,2/n)*se(Math.sin(ph),2/n));return o},seg,seg,{cerrarV:true,dentro:(q,r)=>r.set(0,0,0)});

// ---- texturas dibujadas (CanvasTexture en sRGB)
function lienzo(w,h,dib){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');dib(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function texRodadura(){const t=lienzo(512,128,(g,w,h)=>{g.fillStyle='#141416';g.fillRect(0,0,w,h);g.fillStyle='#0a0a0b';
 for(const y of [.3,.5,.7])g.fillRect(0,h*y-3,w,6);for(let x=0;x<w;x+=16){g.save();g.translate(x,0);g.fillRect(0,h*.06,5,h*.2);g.fillRect(6,h*.74,5,h*.2);g.restore()}
 g.fillStyle='#1d1d20';for(let x=0;x<w;x+=16)g.fillRect(x+8,h*.36,3,h*.1)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,1);return t}
function texMatricula(txt){return lienzo(520,112,(g,w,h)=>{g.fillStyle='#f6f7f9';g.fillRect(0,0,w,h);g.strokeStyle='#1c1c1c';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6);
 g.fillStyle='#1f45b5';g.fillRect(6,6,52,h-12);g.fillStyle='#ffd21f';for(let k=0;k<12;k++){const a=k/12*2*PI;g.beginPath();g.arc(32+Math.cos(a)*13,40+Math.sin(a)*13,2.2,0,7);g.fill()}
 g.fillStyle='#fff';g.font='700 26px Arial,sans-serif';g.textAlign='center';g.fillText('E',32,92);
 g.fillStyle='#111';g.font='700 74px "DIN Alternate","Arial Narrow",Arial,sans-serif';g.textBaseline='middle';g.fillText(txt,58+(w-58)/2,h/2+4)})}
function texEscudo(){return lienzo(256,256,(g,w,h)=>{g.fillStyle='#c9ccd2';g.beginPath();g.moveTo(128,8);g.lineTo(236,48);g.quadraticCurveTo(232,180,128,248);g.quadraticCurveTo(24,180,20,48);g.closePath();g.fill();
 g.fillStyle='#1d2a44';g.beginPath();g.moveTo(128,26);g.lineTo(218,60);g.quadraticCurveTo(212,170,128,228);g.quadraticCurveTo(44,170,38,60);g.closePath();g.fill();
 g.fillStyle='#e8ecf2';g.font='800 84px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GT',128,118);g.font='700 34px Arial,sans-serif';g.fillText('VIGO',128,182)})}
// pantalla central (el cuadro del Model 3): solo se redibuja si cambia algo
function pantalla(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const P={tex:t,hash:'',dibuja(d){const kmh=Math.round(Math.abs(d.kmh||0)),marcha=d.marcha||'P',h=[kmh,marcha,d.bat|0,d.int|0,d.luces?1:0,d.freno?1:0,d.hora||''].join('|');if(h===P.hash)return;P.hash=h;
  const W=1024,H=512;g.fillStyle='#0b0d11';g.fillRect(0,0,W,H);
  // izquierda: estado del coche
  const L=340;g.fillStyle='#14171d';g.fillRect(0,0,L,H);g.fillStyle='#8a93a3';g.font='600 22px Arial,sans-serif';g.textAlign='left';
  ['P','R','N','D'].forEach((m,i)=>{g.fillStyle=m===marcha?'#ffffff':'#4b5262';g.font=(m===marcha?'800 ':'600 ')+'30px Arial,sans-serif';g.fillText(m,24+i*34,48)});
  g.fillStyle='#e9edf3';g.font='700 26px Arial,sans-serif';g.textAlign='right';g.fillText((d.bat|0)+' %',L-24,48);
  g.fillStyle='#2d3340';g.fillRect(L-150,30,64,22);g.fillStyle=(d.bat|0)>20?'#36d07c':'#ff5a3c';g.fillRect(L-148,32,60*(d.bat|0)/100,18);
  g.textAlign='center';g.fillStyle='#ffffff';g.font='800 128px Arial,sans-serif';g.fillText(kmh,L/2,196);g.fillStyle='#8a93a3';g.font='600 26px Arial,sans-serif';g.fillText('km/h',L/2,240);
  // el coche visto desde atrás y arriba, con las luces de freno
  g.save();g.translate(L/2,360);g.fillStyle='#d9dde4';g.beginPath();g.ellipse(0,0,62,104,0,0,7);g.fill();g.fillStyle='#2b313c';g.beginPath();g.ellipse(0,-8,48,58,0,0,7);g.fill();
  g.fillStyle=d.freno?'#ff2a2a':'#7a1c1c';g.fillRect(-56,86,30,8);g.fillRect(26,86,30,8);if(d.luces){g.fillStyle='rgba(120,200,255,.5)';g.fillRect(-50,-112,24,8);g.fillRect(26,-112,24,8)}g.restore();
  g.fillStyle='#8a93a3';g.font='600 20px Arial,sans-serif';g.fillText((d.int|0)+' °C',L/2,494);
  // derecha: mapa sencillo con la ruta y la hora
  g.fillStyle='#1a2230';g.fillRect(L,0,W-L,H);g.strokeStyle='#26324a';g.lineWidth=10;for(let k=0;k<9;k++){g.beginPath();g.moveTo(L,40+k*58);g.lineTo(W,10+k*64);g.stroke()}
  g.strokeStyle='#30405c';g.lineWidth=16;for(let k=0;k<6;k++){g.beginPath();g.moveTo(L+40+k*120,0);g.lineTo(L+90+k*110,H);g.stroke()}
  g.strokeStyle='#3b8cff';g.lineWidth=12;g.lineCap='round';g.beginPath();g.moveTo(L+330,H-40);g.lineTo(L+330,300);g.quadraticCurveTo(L+330,220,L+430,200);g.lineTo(W-40,190);g.stroke();
  g.fillStyle='#ffffff';g.beginPath();g.moveTo(L+330,H-110);g.lineTo(L+312,H-70);g.lineTo(L+348,H-70);g.closePath();g.fill();
  g.fillStyle='rgba(11,13,17,.82)';g.fillRect(L+16,16,250,54);g.fillStyle='#fff';g.font='700 30px Arial,sans-serif';g.textAlign='left';g.fillText(d.hora||'12:00',L+30,54);
  g.font='600 22px Arial,sans-serif';g.fillStyle='#c9d2e0';g.fillText('GT VIGO',L+150,52);
  t.needsUpdate=true}};P.dibuja({kmh:0,marcha:'P',bat:82,int:21,hora:'12:00'});t.userData.pant=P;return P}

// ---- materiales (T es el proveedor del juego o del menú; si no hay, se hacen aquí)
function materiales(T){
 const def=(rol,c,o={})=>{const b={color:c,roughness:o.roughness??.5,metalness:o.metalness??.1};
  if(rol==='pintura')return new THREE.MeshPhysicalMaterial({...b,roughness:.28,metalness:.35,clearcoat:1,clearcoatRoughness:.06});
  if(rol==='cristal')return new THREE.MeshPhysicalMaterial({color:c,roughness:.03,metalness:0,transparent:true,opacity:o.opacity??.22});
  const m=new THREE.MeshStandardMaterial(b);if(o.emissive!=null){m.emissive=new THREE.Color(o.emissive);m.emissiveIntensity=o.emissiveIntensity??1}return m};
 const F=T||def,M={};
 M.pint=F('pintura',0xeef0f2,{metalness:.35,roughness:.28,envMapIntensity:1.4});
 if(M.pint.isMeshPhysicalMaterial){M.pint.clearcoat=1;M.pint.clearcoatRoughness=.06}M.pint.side=THREE.DoubleSide;
 const vid=(op,c)=>{const m=F('cristal',c,{metalness:.1,roughness:.03,transparent:true,opacity:op});m.transparent=true;m.opacity=op;m.depthWrite=false;m.side=THREE.DoubleSide;return m};
 M.vid=vid(.22,0x0a1018);M.vid.side=THREE.BackSide;M.vidF=vid(.64,0x0a1018);M.vidF.side=THREE.FrontSide;M.vidF.envMapIntensity=1.1;M.techo=vid(.5,0x05080d);M.techoF=vid(.9,0x05080d);M.techoF.envMapIntensity=.7;M.techoF.side=THREE.FrontSide;M.techo.side=THREE.BackSide;
 const o=(c,r=.6,me=.05,rol='otro')=>F(rol,c,{roughness:r,metalness:me});
 M.negro=o(0x0d0e11,.35,.3,'negro');M.plast=o(0x16171a,.7,.05,'negro');M.goma=o(0x121214,.85,0,'negro');M.foso=o(0x050506,.95,0,'negro');M.foso.side=THREE.DoubleSide;
 M.cromo=F('cromo',0xc9ccd2,{metalness:1,roughness:.15});M.llanta=o(0x9aa0a8,.3,.8);M.llantaOsc=o(0x2a2d33,.35,.7);M.disco=o(0x8a8d93,.45,.9);M.pinza=o(0x3a3d44,.4,.5);
 M.alfombra=o(0x1a1b1e,.95,0);M.sal=o(0x1b1c1f,.7,.05);M.salB=o(0xece9e2,.55,.02);M.madera=o(0x8a6a48,.55,.05);M.asiento=o(0xeeeeec,.62,.02);M.asientoO=o(0x26272b,.7,.02);
 M.piel=o(0xe0a98a,.7,0);M.ropa=o(0x1e293b,.86,0);M.vaquero=o(0x2b3a55,.85,0);M.pelo=o(0x2a1c14,.9,0);M.zap=o(0x15161a,.6,0);
 M.faro=F('faro',0xffffff,{emissive:0xfff3d0,emissiveIntensity:2.5});M.faroJuego=!!T;
 M.piloto=F('piloto',0xff0010,{emissive:0xff1020,emissiveIntensity:2.5});
 const luz=(c,e)=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.3,metalness:.1,emissive:e,emissiveIntensity:.05});m.userData.tesla=1;return m};
 M.freno=luz(0x5a0a0a,0xff1a1a);M.inter=luz(0x5a3a10,0xffa020);M.atras=luz(0xd8dade,0xffffff);M.drl=luz(0xdfe8f5,0xeaf4ff);M.drl.emissiveIntensity=1.2;
 M.rod=o(0x1a1a1c,.88,0);M.rod.map=texRodadura();M.rod.needsUpdate=true;
 M.mat=new THREE.MeshStandardMaterial({map:texMatricula('GTVIGO'),roughness:.4,metalness:.05});
 M.escudo=new THREE.MeshStandardMaterial({map:texEscudo(),roughness:.25,metalness:.6,transparent:true,alphaTest:.05});
 M.pant=pantalla();M.pantM=new THREE.MeshBasicMaterial({map:M.pant.tex});
 return M}

// ---- construcción
function crear(op={}){
 const M=materiales(op.T),raiz=new THREE.Group();raiz.name='teslaRaiz';raiz.userData.tesla=1;
 const orient=new THREE.Group();orient.name='teslaOrient';raiz.add(orient);
 if(op.frente==='+x')orient.rotation.y=PI/2;else if(op.frenteEnMenosZ)orient.rotation.y=PI;
 const coche=new THREE.Group();coche.name='teslaCoche';orient.add(coche);
 const cuerpoP=new THREE.Group();cuerpoP.name='bodyPivot';cuerpoP.position.set(0,.45,0);coche.add(cuerpoP);
 const B=new THREE.Group();B.position.set(0,-.45,0);cuerpoP.add(B);           // dentro de bodyPivot, en coordenadas del coche
 const detalle=[],sombraNo=new Set();
 const malla=(geo,mat,par=B,nom)=>{const m=new THREE.Mesh(geo,mat);if(nom)m.name=nom;m.castShadow=!mat.transparent;m.receiveShadow=true;par.add(m);return m};
 const q=new V3();
 // carrocería: una rejilla (z, θ); se abre arriba entre el parabrisas y la luneta; las puertas son trozos de la misma rejilla
 const NZ=op.lite?70:128,NT=op.lite?40:72,zA=2.36,zB=-2.36,dz=(zA-zB);
 const PU=[[.88,-.26],[-.26,-1.07]],TA=-1.12;            // puertas (z de delante y de detrás) y borde bajo
 const trozos=crearMallaParametrica((u,v,o)=>cuerpo(zA-dz*u,v*2*PI,o),NZ,NT,{cerrarV:true,dentro:(c,r)=>r.set(0,(bot(c.z)+topB(c.z))/2,c.z),
  grupo:(i,j,u,v)=>{const z=zA-dz*u,th=v*2*PI,thn=th>PI?th-2*PI:th;
   if(z<M3.ZC0&&z>M3.ZC1&&th>TH&&th<PI-TH)return null;                    // hueco de la cabina
   for(let k=0;k<2;k++)if(z<PU[k][0]&&z>PU[k][1]){if(thn>TA&&thn<TH)return 'pi'+k;if(th>PI-TH&&th<PI-TA)return 'pd'+k}
   return 'c'}});
 malla(trozos.get('c'),M.pint,B,'carroceria');
 for(const [z0,sg] of [[zA,1],[zB,-1]]){const yc=(bot(z0)+topB(z0))/2,cas=crearMallaParametrica((u,v,o)=>{cuerpo(z0,v*2*PI,o);const t=1-u;o.x*=t;o.y=yc+(o.y-yc)*t;o.z=z0+sg*.042*(1-t*t);return o},8,NT,{cerrarV:true,dentro:(c,r)=>r.set(0,yc,z0-sg*.3)});
  malla(cas,M.pint,B,'carroceria')}
 // puertas con su bisagra delantera
 const puertas=[];
 for(const lado of ['i','d'])for(let k=0;k<2;k++){const geo=trozos.get('p'+lado+k);if(!geo)continue;const s=lado==='i'?1:-1;cuerpo(PU[k][0],lado==='i'?0:PI,q);
  const piv=new THREE.Group();piv.name='puerta'+lado+k;piv.position.set(q.x,.6,PU[k][0]);B.add(piv);const m=malla(geo,M.pint,piv,'carroceria');m.position.set(-q.x,-.6,-PU[k][0]);
  piv.userData.abre=-s*1.05;puertas.push(piv.name);
  // panel interior de la puerta: la misma superficie 7 cm hacia dentro, con tira clara, reposabrazos y tirador
  const a0=lado==='i'?-.55:PI-TH,a1=lado==='i'?TH:PI+.55;
  const pan=crearMallaParametrica((u,v,o)=>{cuerpo(PU[k][0]-.03-(PU[k][0]-PU[k][1]-.06)*u,a0+(a1-a0)*v,o,-.07);return o},16,14,{dentro:(c,r)=>r.set(c.x*2,c.y,c.z)});
  const pm=malla(pan,M.sal,piv);pm.position.copy(m.position);
  const tira=crearMallaParametrica((u,v,o)=>{const th=lado==='i'?.38+.1*v:PI-.48+.1*v;cuerpo(PU[k][0]-.06-(PU[k][0]-PU[k][1]-.12)*u,th,o,-.075);return o},14,3,{dentro:(c,r)=>r.set(c.x*2,c.y,c.z)});
  const tm=malla(tira,M.salB,piv);tm.position.copy(m.position);
  const ra=malla(elipsoide(.045,.03,.2,4,12),M.sal,piv);cuerpo((PU[k][0]+PU[k][1])/2,lado==='i'?.1:PI-.1,q,-.11);ra.position.set(q.x-piv.position.x,q.y-piv.position.y,q.z-piv.position.z);
  // tirador enrasado por fuera
  const tg=crearMallaParametrica((u,v,o)=>{const th=lado==='i'?.5+.06*v:PI-.56+.06*v;cuerpo(PU[k][0]-.1-.18*u,th,o,.003);return o},6,2,{dentro:(c,r)=>r.set(0,c.y,c.z)});
  const tt=malla(tg,M.negro,piv);tt.position.copy(m.position)}
 // invernadero: parabrisas, cristales laterales y luneta en una superficie; el techo de cristal más oscuro
 const gh=crearMallaParametrica((u,v,o)=>cabina(M3.ZC0-(M3.ZC0-M3.ZC1)*u,v*PI,o),op.lite?40:80,op.lite?24:48,{dentro:(c,r)=>{cuerpo(c.z,TH,_b);return r.set(0,_b.y,c.z)},
  grupo:(i,j,u,v)=>{const z=M3.ZC0-(M3.ZC0-M3.ZC1)*u,ph=v*PI;return z<.18&&z>-1.22&&ph>.55&&ph<PI-.55?'t':'v'}});
 malla(gh.get('v'),M.vid);malla(gh.get('v'),M.vidF).renderOrder=1;malla(gh.get('t'),M.techo);malla(gh.get('t'),M.techoF).renderOrder=1;
 // pilares A, B y C curvos (TubeGeometry) y marcos
 const tubo=(pts,r,mat,seg=40)=>malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),seg,r,8,false),mat);
 const linea=(n,f)=>{const a=[];for(let i=0;i<=n;i++)a.push(f(i/n,new V3()));return a};
 for(const s of [1,-1]){const P=s>0?.43:PI-.43,R=s>0?.56:PI-.56,B0=s>0?.02:PI-.02;
  tubo(linea(30,(t,o)=>{const z=M3.ZC0-.02-(M3.ZC0+1.22)*t,f=Math.min(1,Math.max(0,(.3-z)/.3));return cabina(z,P+(R-P)*f,o,.012)}),.03,M.negro,90);   // A y larguero del techo
  tubo(linea(8,(t,o)=>cabina(-.27,B0+(R-B0)*t,o,.012)),.04,M.negro);                                                    // B
  tubo(linea(10,(t,o)=>cabina(-1.2-.56*t,P,o,.008)),.024,M.negro);                                    // C
  tubo(linea(24,(t,o)=>cabina(.8-2.3*t,B0,o,.008)),.012,M.negro)}                                                       // marco bajo de las ventanillas
 // remates del hueco de la cabina (sin rendijas): bajo el parabrisas y tras la luneta
 tubo(linea(20,(t,o)=>cabina(M3.ZC0-.01,t*PI,o,.005)),.022,M.plast);tubo(linea(20,(t,o)=>cabina(M3.ZC1+.012,t*PI,o,.005)),.026,M.pint).name='carroceria';
 // fondo plano, fosos de las ruedas y mamparos
 {const f=malla(new THREE.PlaneGeometry(1.62,3.9),M.plast);f.rotation.x=PI/2;f.position.set(0,.16,-.05)}
 for(const za of [M3.ZF,M3.ZR])for(const s of [1,-1]){const g=new THREE.CylinderGeometry(M3.RA-.012,M3.RA-.012,.32,28,1,true,0,PI);g.rotateZ(PI/2);
  const m=malla(g,M.foso);m.position.set(s*(M3.TF/2-.02),M3.R,za);m.castShadow=false;
  const tapa=malla(new THREE.CircleGeometry(M3.RA-.012,28,0,PI),M.foso);tapa.rotation.y=PI/2;tapa.position.set(s*(M3.TF/2-.18),M3.R,za)}
 {const m=malla(new THREE.PlaneGeometry(1.6,.7),M.plast);m.position.set(0,.55,M3.ZC0-.04);const m2=malla(new THREE.PlaneGeometry(1.6,.75),M.plast);m2.position.set(0,.55,-1.42)}
 // luces sobre la propia superficie: faros finos, luz de día, intermitentes, pilotos, freno y marcha atrás; tomas y difusor
 const parche=(z0,z1,t0,t1,mat,k=.004,nz=8,nt=4,nom)=>{for(const s of [1,-1]){const g=crearMallaParametrica((u,v,o)=>{const th=t0+(t1-t0)*v;cuerpo(z0+(z1-z0)*u,s>0?th:PI-th,o,k);return o},nz,nt,{dentro:(c,r)=>r.set(0,(bot(c.z)+topB(c.z))/2,c.z)});malla(g,mat,B,nom)}};
 parche(2.3,2.08,.22,.5,M.faro,.005,10,4);parche(2.3,2.08,.19,.22,M.negro,.006,10,1);parche(2.31,2.12,.5,.56,M.drl,.006,10,2);parche(2.25,2.16,.08,.2,M.inter,.005,6,3);
 parche(-2.06,-2.355,.3,.72,M.piloto,.004,10,6);parche(-2.2,-2.35,.42,.58,M.freno,.007,8,3);parche(-2.26,-2.35,.2,.3,M.inter,.006,6,2);parche(-2.31,-2.36,.06,.16,M.atras,.006,4,2);
 parche(1.3,1.24,.1,.16,M.inter,.004,3,2);                                                                             // repetidor de la aleta
 {const g=crearMallaParametrica((u,v,o)=>{const th=-PI/2-1.1+2.2*v;cuerpo(2.34-.12*u,th,o,.004);return o},6,20,{dentro:(c,r)=>r.set(0,(bot(c.z)+topB(c.z))/2,c.z)});malla(g,M.plast)}
 {const g=crearMallaParametrica((u,v,o)=>{const th=-PI/2-1.0+2.0*v;cuerpo(-2.22-.13*u,th,o,.004);return o},6,20,{dentro:(c,r)=>r.set(0,(bot(c.z)+topB(c.z))/2,c.z)});malla(g,M.plast)}
 // matrículas, escudos y espejos
 {const f=malla(new THREE.PlaneGeometry(.52,.112),M.mat);f.position.set(0,.43,2.408);f.rotation.x=-.12;const r=malla(new THREE.PlaneGeometry(.52,.112),M.mat);r.position.set(0,.74,-2.405);r.rotation.y=PI;r.rotation.x=.1}
 for(const [z,y,ry] of [[2.22,topB(2.22)+.006,0],[-2.22,topB(-2.22)+.004,PI]]){const e=malla(new THREE.CircleGeometry(.045,24),M.escudo);e.position.set(0,y,z);e.rotation.set(ry?-1.35:-1.25,ry,0)}
 for(const s of [1,-1]){const e=malla(elipsoide(.11,.065,.07,3,14),M.pint,B,'carroceria');cuerpo(.72,s>0?.6:PI-.6,q);e.position.set(q.x+s*.13,q.y+.02,.68);e.rotation.y=-s*.15;
  const pie=malla(elipsoide(.06,.02,.035,3,8),M.negro);pie.position.set(q.x+s*.05,q.y,.7);
  const es=malla(new THREE.CircleGeometry(.055,16),M.cromo);es.scale.set(1.6,.95,1);es.position.set(q.x+s*.14,q.y+.02,.61);es.rotation.y=PI-s*.15}
 // ---- ruedas: dirección (steerPivot) → giro (spinPivot)
 const perfil=[];{const r=M3.R,hw=M3.AN/2,ri=.229;const P=[[ri,-hw*.86],[r-.045,-hw],[r-.018,-hw+.006],[r-.006,-hw+.03],[r,-hw+.06],[r,hw-.06],[r-.006,hw-.03],[r-.018,hw-.006],[r-.045,hw],[ri,hw*.86]];
  for(const [a,b] of P)perfil.push(new THREE.Vector2(a,b))}
 const gNeu=new THREE.LatheGeometry(perfil,op.lite?28:56);gNeu.rotateX(PI/2);
 const gBarril=new THREE.CylinderGeometry(.226,.226,.2,40,1,true);gBarril.rotateX(PI/2);
 const gCara=new THREE.LatheGeometry([new THREE.Vector2(.0,.018),new THREE.Vector2(.07,.016),new THREE.Vector2(.18,.0),new THREE.Vector2(.226,-.03)],40);gCara.rotateX(PI/2);
 const radio=(()=>{const s=new THREE.Shape();s.moveTo(.06,-.016);s.lineTo(.215,-.03);s.quadraticCurveTo(.222,0,.215,.03);s.lineTo(.06,.016);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.005,bevelSize:.005,bevelSegments:2,curveSegments:6});g.translate(0,0,-.009);return g})();
 const gDisco=new THREE.CylinderGeometry(.168,.168,.026,36);gDisco.rotateX(PI/2);
 const gPinza=(()=>{const s=new THREE.Shape();s.absarc(0,0,.205,PI*.35,PI*.75,false);s.absarc(0,0,.135,PI*.75,PI*.35,true);
  const g=new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:3,curveSegments:10});g.translate(0,0,-.03);return g})();
 const ruedas=[],rd={};
 for(const [nom,x,z] of [['FL',1,M3.ZF],['FR',-1,M3.ZF],['RL',1,M3.ZR],['RR',-1,M3.ZR]]){
  const st=new THREE.Group();st.name='steer'+nom;st.position.set(x*M3.TF/2,M3.R,z);coche.add(st);
  const mon=new THREE.Group();mon.rotation.y=PI/2;st.add(mon);const sp=new THREE.Group();sp.name='spin'+nom;mon.add(sp);
  const fuera=x;   // en el montaje, +z local apunta a +x del coche: la cara de fuera queda en z = fuera·...
  malla(gNeu,M.rod,sp);malla(gBarril,M.llantaOsc,sp);
  const cara=malla(gCara,M.llanta,sp);cara.position.z=fuera*.085;if(fuera<0)cara.rotation.y=PI;
  for(let k=0;k<10;k++){const r=malla(radio,k%2?M.llanta:M.llantaOsc,sp);r.rotation.z=(Math.floor(k/2)*2*PI/5)+(k%2?.13:-.13);r.position.z=fuera*.09}
  const tapa=malla(new THREE.CircleGeometry(.038,20),M.escudo,sp);tapa.position.z=fuera*.112;if(fuera<0)tapa.rotation.y=PI;
  const di=malla(gDisco,M.disco,sp);di.position.z=-fuera*.01;detalle.push(di);
  const pz=malla(gPinza,M.pinza,st);pz.rotation.y=PI/2;pz.rotation.x=0;pz.position.x=-fuera*.005;pz.rotation.z=0;detalle.push(pz);
  ruedas.push(sp);rd[nom]=1}
 // ---- interior
 const IN=new THREE.Group();IN.name='teslaInterior';B.add(IN);detalle.push(IN);
 {const f=malla(new THREE.PlaneGeometry(1.5,2.1),M.alfombra,IN);f.rotation.x=-PI/2;f.position.set(0,.205,-.25)}
 // salpicadero curvo de lado a lado (perfil en z,y barrido en x)
 const salP=curva([[1,.0],[.75,.07],[.5,.11],[.3,.115],[.15,.09],[0,0]]);
 const sal=crearMallaParametrica((u,v,o)=>{const x=-.78+1.56*u,t=v,z=.86-.43*t-.06*Math.pow(Math.abs(x)/.78,3),y=.9+salP(t)-.35*Math.pow(Math.max(0,t-.82)/.18,2);
  return o.set(x,y,z)},40,20,{dentro:(c,r)=>r.set(c.x,.6,.85)});malla(sal,M.sal,IN);
 const fr=crearMallaParametrica((u,v,o)=>{const x=-.78+1.56*u;return o.set(x,.555-.2*v,.43+.18*v*v)},30,6,{dentro:(c,r)=>r.set(c.x,.6,.85)});malla(fr,M.sal,IN);
 const tira=crearMallaParametrica((u,v,o)=>{const x=-.76+1.52*u,z=.47-.04*Math.pow(Math.abs(x)/.76,3);return o.set(x,.905-.06*v,z-.015*v)},30,3,{dentro:(c,r)=>r.set(c.x,.85,.75)});malla(tira,M.madera,IN);
 {const g=crearMallaParametrica((u,v,o)=>{const x=-.74+1.48*u,z=.475-.04*Math.pow(Math.abs(x)/.76,3);return o.set(x,.912+.006*v,z+.002)},30,1,{dentro:(c,r)=>r.set(c.x,.85,.75)});malla(g,M.negro,IN)}
 // pantalla central horizontal
 {const p=new THREE.Group();p.position.set(0,1.085,.5);p.rotation.set(-.22,0,0);IN.add(p);const ca=malla(elipsoide(.2,.125,.012,8,10),M.negro,p);
  const pl=malla(new THREE.PlaneGeometry(.37,.231),M.pantM,p);pl.position.z=-.0135;pl.rotation.y=PI;const pie=malla(elipsoide(.03,.06,.02,3,8),M.negro,p);pie.position.set(0,-.13,.02)}
 // consola central
 const cons=crearMallaParametrica((u,v,o)=>{const z=.44-1.0*u,ang=v*2*PI,top=.62+.06*Math.max(0,-z-.2),yc=(.21+top)/2,h=(top-.21)/2,w=.135-.015*Math.max(0,z);
  return o.set(w*se(Math.cos(ang),2/6),yc+h*se(Math.sin(ang),2/6),z)},24,24,{cerrarV:true,dentro:(c,r)=>r.set(0,.42,c.z)});malla(cons,M.asientoO,IN);
 for(const [z,w] of [[.25,.2],[.02,.16]]){const b=malla(new THREE.PlaneGeometry(.2,w),M.negro,IN);b.rotation.x=-PI/2;b.position.set(0,.623,z)}
 for(const x of [-.05,.05]){const c=malla(new THREE.CircleGeometry(.038,16),M.foso,IN);c.rotation.x=-PI/2;c.position.set(x,.624,-.12)}
 // asientos (cojín, respaldo con laterales y cabecero integrado)
 const asiento=(x,z,ancho=1)=>{const g=new THREE.Group();g.position.set(x,0,z);IN.add(g);
  const coj=malla(elipsoide(.25*ancho,.065,.27,4,18),M.asiento,g);coj.position.set(0,.47,.02);coj.rotation.x=-.08;
  for(const s of [1,-1]){const l=malla(elipsoide(.06,.075,.25,3,12),M.asiento,g);l.position.set(s*.22*ancho,.5,.02)}
  const r=new THREE.Group();r.position.set(0,.5,-.24);r.rotation.x=-.32;g.add(r);
  malla(elipsoide(.24*ancho,ancho===1?.33:.28,.075,4,18),M.asiento,r).position.y=ancho===1?.33:.28;
  if(ancho===1){for(const s of [1,-1]){const l=malla(elipsoide(.06,.26,.09,3,12),M.asiento,r);l.position.set(s*.22,.3,.02)}
   malla(elipsoide(.14,.11,.07,4,14),M.asiento,r).position.y=.74}
  else for(const s of [-1,0,1])malla(elipsoide(.12,.08,.06,4,12),M.asiento,r).position.set(s*.42,.6,0);
  return g};
 asiento(M3.XD,-.42);asiento(-M3.XD,-.42);asiento(0,-1.12,2.9);
 // pedales
 for(const x of [M3.XD-.08,M3.XD+.1]){const p=malla(elipsoide(.04,.06,.012,4,8),M.negro,IN);p.position.set(x,.33,.62);p.rotation.x=.5}
 // columna y volante (gira con la dirección); agarres a las 9 y a las 3
 const vol=new THREE.Group();vol.name='volante';vol.position.set(M3.XD,.95,.1);vol.rotation.x=.36;IN.add(vol);
 {const col=malla(new THREE.CylinderGeometry(.03,.045,.32,14),M.negro,IN);col.position.set(M3.XD,.9,.27);col.rotation.x=PI/2+.3}
 const volR=new THREE.Group();volR.name='volanteGiro';vol.add(volR);
 malla(new THREE.TorusGeometry(.185,.021,12,48),M.negro,volR);
 malla(new THREE.LatheGeometry([new THREE.Vector2(0,.035),new THREE.Vector2(.05,.033),new THREE.Vector2(.07,.018),new THREE.Vector2(.072,-.01)],24),M.sal,volR).rotation.x=PI/2;
 for(const s of [1,-1]){tuboEn(volR,[new V3(s*.06,0,.005),new V3(s*.12,-.01,.01),new V3(s*.172,0,.004)],.016,M.sal);const r=malla(new THREE.CylinderGeometry(.012,.012,.012,12),M.cromo,volR);r.rotation.z=PI/2;r.position.set(s*.1,.0,-.004)}
 tuboEn(volR,[new V3(0,-.05,.01),new V3(0,-.12,.012),new V3(0,-.175,.004)],.014,M.sal);
 function tuboEn(par,pts,r,mat){const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,r,8,false),mat);par.add(m);return m}
 const gripL=new THREE.Object3D();gripL.name='gripLeft';gripL.position.set(.185,0,-.012);volR.add(gripL);
 const gripR=new THREE.Object3D();gripR.name='gripRight';gripR.position.set(-.185,0,-.012);volR.add(gripR);
 // ---- conductor articulado
 const DR=new THREE.Group();DR.name='conductor';B.add(DR);detalle.push(DR);DR.visible=op.piloto!==false;
 {const pel=malla(elipsoide(.17,.1,.15,3,14),M.vaquero,DR);pel.position.set(M3.XD,.56,-.37);
  const tor=malla(new THREE.CapsuleGeometry(.155,.32,6,16),M.ropa,DR);tor.position.set(M3.XD,.84,-.43);tor.rotation.x=-.3;tor.scale.set(1.12,1,.72);
  const cu=malla(new THREE.CylinderGeometry(.045,.05,.1,12),M.piel,DR);cu.position.set(M3.XD,1.07,-.475)}
 const cab=new THREE.Group();cab.name='cabezaGrupo';cab.position.set(M3.XD,1.17,-.45);DR.add(cab);
 {malla(elipsoide(.085,.11,.1,2.4,18),M.piel,cab);const pe=malla(new THREE.SphereGeometry(.094,18,12,0,2*PI,0,PI*.55),M.pelo,cab);pe.position.set(0,.015,-.012);pe.rotation.x=-.35;
  const na=malla(elipsoide(.016,.025,.02,2.5,8),M.piel,cab);na.position.set(0,-.005,.098);for(const s of [1,-1]){const o=malla(elipsoide(.012,.025,.018,2.5,8),M.piel,cab);o.position.set(s*.086,0,-.005)}}
 // piernas hasta los pedales (quietas)
 for(const s of [1,-1]){const x=M3.XD+s*.1,h=new V3(x,.55,-.32),k=new V3(x+s*.02,.62,.12),p=new V3(x+s*.02,.32,.5);
  segmento(DR,h,k,.075,M.vaquero);segmento(DR,k,p,.055,M.vaquero);const z=malla(elipsoide(.05,.045,.12,3,10),M.zap,DR);z.position.set(p.x,p.y-.02,p.z+.06);z.rotation.x=.5}
 function segmento(par,a,b,r,mat){const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,1,4,10),mat);m.castShadow=true;par.add(m);coloca(m,a,b);return m}
 // brazos: hombro → codo → muñeca (IK); manos agarradas al aro (dentro del volante, giran con él)
 const brazos=[];
 for(const [lado,grip] of [[1,gripL],[-1,gripR]]){const br=malla(new THREE.CapsuleGeometry(.05,1,4,10),M.ropa,DR),an=malla(new THREE.CapsuleGeometry(.042,1,4,10),M.ropa,DR);
  br.name='brazo';an.name='antebrazo';
  const mano=new THREE.Group();mano.name='mano';mano.position.set(0,0,0);grip.add(mano);
  const palma=malla(elipsoide(.042,.05,.02,3,10),M.piel,mano);palma.position.set(lado*.012,0,-.016);
  for(let k=0;k<4;k++){const d=malla(new THREE.TorusGeometry(.03,.0105,6,10,PI*1.25),M.piel,mano);d.position.set(lado*.004,.03-k*.02,0);d.position.z=.012;d.rotation.set(PI/2,0,lado>0?.9:PI-.9-PI*.25)}
  const pul=malla(new THREE.CapsuleGeometry(.011,.04,3,8),M.piel,mano);pul.position.set(-lado*.008,.04,-.01);pul.rotation.z=lado*.6;
  brazos.push({lado,br,an,grip,hom:new V3(M3.XD+lado*.2,1.02,-.42)})}
 // ---- anclajes de cámara
 const anc1=new THREE.Object3D();anc1.name='camFirstPerson';anc1.position.set(M3.XD,1.18,-.36);B.add(anc1);
 const anc2=new THREE.Object3D();anc2.name='camChase';anc2.position.set(0,2.3,-6.2);coche.add(anc2);
 const anc3=new THREE.Object3D();anc3.name='camHood';anc3.position.set(0,1.24,1.35);B.add(anc3);
 raiz.traverse(o=>{if(o.isMesh&&o.material.transparent)o.castShadow=false});M.pint.shadowSide=THREE.BackSide;
 // referencias (no enumerables: el juego copia userData con JSON)
 Object.defineProperty(raiz.userData,'cameraAnchors',{value:{firstPerson:anc1,chase:anc2,hood:anc3},enumerable:false,configurable:true});
 Object.defineProperty(raiz.userData,'wheels',{value:ruedas,enumerable:false,configurable:true});
 Object.defineProperty(raiz.userData,'mats',{value:M,enumerable:false,configurable:true});
 const R=rig(raiz);for(const b of R.brazos)ikBrazo(R,b);
 return raiz}

// ---- referencias del rig (sirven también para copias hechas con clone(), buscando por nombre)
const RIGS=new WeakMap();
function rig(raiz){let r=RIGS.get(raiz);if(r)return r;const n=k=>raiz.getObjectByName(k);
 let M=raiz.userData.mats;if(!M){M={};raiz.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.tesla){const e=o.material.emissive.getHex();
   if(e===0xff1a1a)M.freno=o.material;else if(e===0xffa020)M.inter=o.material;else if(e===0xffffff)M.atras=o.material}
  if(o.isMesh&&o.material&&o.material.map&&o.material.map.userData&&o.material.map.userData.pant){M.pantM=o.material;M.pant=o.material.map.userData.pant}})}
 r={raiz,cuerpo:n('bodyPivot'),steer:{FL:n('steerFL'),FR:n('steerFR')},spin:['FL','FR','RL','RR'].map(k=>n('spin'+k)),vol:n('volanteGiro'),cab:n('cabezaGrupo'),DR:n('conductor'),
  puertas:[n('puertai0'),n('puertai1'),n('puertad0'),n('puertad1')].filter(Boolean),M,giro:0,pitch:0,roll:0,abre:0,t:0,brazos:[],det:null,
  anclas:{firstPerson:n('camFirstPerson'),chase:n('camChase'),hood:n('camHood')}};
 if(!raiz.userData.cameraAnchors)Object.defineProperty(raiz.userData,'cameraAnchors',{value:r.anclas,enumerable:false,configurable:true});
 if(r.DR){const br=[],an=[];r.DR.traverse(o=>{if(o.name==='brazo')br.push(o);if(o.name==='antebrazo')an.push(o)});
  const gl=n('gripLeft'),gr=n('gripRight');if(br.length===2&&gl&&gr)r.brazos=[{lado:1,br:br[0],an:an[0],grip:gl,hom:new V3(M3.XD+.2,1.02,-.42)},{lado:-1,br:br[1],an:an[1],grip:gr,hom:new V3(M3.XD-.2,1.02,-.42)}]}
 RIGS.set(raiz,r);return r}

// ---- cinemática inversa de 2 segmentos (sin NaN, sin crear objetos por fotograma)
const _S=new V3(),_T=new V3(),_D=new V3(),_P=new V3(),_E=new V3(),_W=new V3(),_Y=new V3(0,1,0),_Q=new THREE.Quaternion(),_M=new THREE.Matrix4();
const LBR=.29,LAN=.27;
function ikBrazo(R,b){const DRp=R.DR;if(!DRp)return;
 DRp.updateWorldMatrix(true,false);b.grip.updateWorldMatrix(true,false);_M.copy(DRp.matrixWorld).invert();
 _T.setFromMatrixPosition(b.grip.matrixWorld).applyMatrix4(_M);                                   // muñeca en ejes del conductor
 _T.z-=.035;_S.copy(b.hom);
 _D.subVectors(_T,_S);let d=_D.length();if(!(d>1e-5)){_D.set(0,0,1);d=1e-5}_D.multiplyScalar(1/d);d=clamp(d,.05,LBR+LAN-.002);
 const ca=clamp((LBR*LBR+d*d-LAN*LAN)/(2*LBR*d),-1,1),sa=Math.sqrt(Math.max(0,1-ca*ca));
 _P.set(b.lado*.6,-1,-.15);_P.addScaledVector(_D,-_P.dot(_D));if(_P.lengthSq()<1e-8)_P.set(0,-1,0);_P.normalize();   // el codo hacia abajo y hacia fuera
 _E.copy(_S).addScaledVector(_D,LBR*ca).addScaledVector(_P,LBR*sa);_W.copy(_S).addScaledVector(_D,d);
 coloca(b.br,_S,_E);coloca(b.an,_E,_W)}
function coloca(m,a,b){const l=Math.max(1e-4,a.distanceTo(b)),rr=m.geometry.parameters.radius;_D.subVectors(b,a).multiplyScalar(1/l);
 m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(_Y,_D);m.scale.set(1,Math.max(.01,l/(1+2*rr)),1)}

// ---- cada fotograma
function actualizar(raiz,dt,e={}){const R=rig(raiz);if(!R.cuerpo)return;dt=clamp(dt||0,0,.1);R.t+=dt;
 const v=e.speed||0,st=clamp(e.steer||0,-1,1),br=clamp(e.brake||0,0,1),ac=clamp(e.accel||0,0,1);
 // dirección con Ackermann: la rueda de dentro gira más
 const d=st*.55;let di=0,de=0;if(Math.abs(d)>1e-4){const Rg=M3.WB/Math.tan(Math.abs(d));di=Math.atan(M3.WB/Math.max(.3,Rg-M3.TF/2))*Math.sign(d);de=Math.atan(M3.WB/(Rg+M3.TF/2))*Math.sign(d)}
 if(R.steer.FL)R.steer.FL.rotation.y=d>0?di:de;if(R.steer.FR)R.steer.FR.rotation.y=d>0?de:di;
 // giro de las ruedas ω = v / R
 R.giro=(R.giro+v/M3.R*dt)%(2*PI);for(const s of R.spin)if(s)s.rotation.z=R.giro;
 // cabeceo (frena: morro abajo; acelera: arriba) y balanceo con la aceleración lateral
 const lat=v*v*Math.tan(d)/M3.WB,tp=clamp(br*.03-ac*.02,-.03,.035),tr=clamp(-lat*.004,-.045,.045),k=Math.min(1,dt*5);
 R.pitch+=(tp-R.pitch)*k;R.roll+=(tr-R.roll)*k;{const yo=e.isPlayerInside&&window.__YOSUSP&&window.__YOSUSP.s;if(yo&&yo.tesla)R.cuerpo.rotation.set(-yo.p,0,yo.r);else R.cuerpo.rotation.set(R.pitch,0,R.roll)}
 if(R.vol)R.vol.rotation.z=-st*1.6;
 // luces (emisivas): freno, intermitentes (1,5 Hz), marcha atrás y faros si no los lleva el juego
 const M=R.M,on=!!e.lightsOn,parp=(R.t*1.5)%1<.5;
 if(M.freno)M.freno.emissiveIntensity=br>.05?3.2:on?.7:.05;
 if(M.inter)M.inter.emissiveIntensity=e.turnSignal&&parp?2.6:.05;
 if(M.atras)M.atras.emissiveIntensity=v<-.2?2:.03;
 if(M.faro&&!M.faroJuego)M.faro.emissiveIntensity=on?2.5:.4;
 // puertas
 R.abre+=((e.doorsOpen?1:0)-R.abre)*Math.min(1,dt*3);for(const p of R.puertas)p.rotation.y=(p.name.includes('i')?-1:1)*1.05*R.abre;
 // cabeza fuera en 1.ª persona; pantalla e IK solo con el jugador dentro
 if(R.cab)R.cab.visible=!e.isFirstPerson;
 if(e.isPlayerInside){if(M.pant&&M.pant.dibuja){const h=new Date();M.pant.dibuja({kmh:v*3.6,marcha:v<-.2?'R':Math.abs(v)<.05&&!ac?'P':'D',bat:82-Math.min(60,R.t/90),int:21,luces:on,freno:br>.05,hora:e.hora||String(h.getHours()).padStart(2,'0')+':'+String(h.getMinutes()).padStart(2,'0')})}
  for(const b of R.brazos)ikBrazo(R,b)}}
function setDetailLOD(raiz,alto){raiz.traverse(o=>{if(o.name==='teslaInterior'||o.name==='conductor')o.visible=!!alto});const R=rig(raiz);R.lod=!!alto}
function dispose(raiz){const t=new Set();raiz.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];
 for(const m of ms){for(const k of ['map','emissiveMap','normalMap','roughnessMap'])if(m[k])t.add(m[k]);m.dispose()}});for(const x of t)x.dispose();RIGS.delete(raiz)}
// FOV de la 1.ª persona según el ancho de la pantalla: en vertical se abre a 74–82° para ver el volante entero, las manos y la pantalla
const teslaFov=asp=>asp<1?clamp(74+(1-asp)*16,74,82):clamp(66-(asp-1)*4,60,66);
const api={THREE,crear,actualizar,dispose,setDetailLOD,teslaFov,rig,crearMallaParametrica,M3};
window.crearTeslaModel3=crear;window.actualizarTeslaModel3=actualizar;window.disposeTeslaModel3=dispose;window.setDetailLODTesla=setDetailLOD;window.teslaFov=teslaFov;
return window.__TESLA_API=api};
// ---------- fin de tesla3.js
