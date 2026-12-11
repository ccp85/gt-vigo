// ---------- coches del tráfico mejorados (cochesmejor.js) ----------
// Los turismos, familiares, taxis, descapotables, pickups, deportivos y furgonetas del tráfico, los aparcados, los rivales de la
// carrera y los que coges en la calle eran cajas. Ahora la carrocería se modela por secciones a lo largo del coche (como el Ría GT):
// capó, aletas y maletero curvos, pasos de rueda recortados, cabina de cristal tintado con techo, pilares y retrovisores, faros y
// pilotos que envuelven la esquina, intermitentes, calandra, paragolpes, matrículas, manetas, escape, bajos y ruedas con
// neumático, llanta y buje. Cada tipo con su forma: utilitario de 5 puertas, berlina (taxi con su franja azul y el módulo del
// techo), familiar con barras, descapotable con asientos y parabrisas, pickup con la caja tapada, deportivo bajo con alerón y
// furgoneta alta con puertas traseras. La forma de cada tipo se calcula una vez y se comparte; la pintura sigue siendo de cada
// coche (copiaCoche, vestirCoche y los reflejos la encuentran igual por el nombre «carroceria»). En LITE, menos secciones.
// La moto, la policía, las carrozas y el autobús no cambian. Con window.__COCHES_VIEJOS=true antes de jugar, como antes.
const CM2={geo:{}};
const CM2S={
 turismo:{L:.102,W:.047,r:.0093,ej:[.033,-.032],
  top:[[.051,.0205],[.048,.0245],[.04,.0272],[.03,.0284],[.019,.0292],[0,.0302],[-.025,.031],[-.04,.0308],[-.048,.0285],[-.051,.0235]],
  bot:[[.051,.0115],[.046,.0075],[-.046,.0075],[-.051,.012]],
  anc:[[.051,.0175],[.047,.0212],[.04,.0228],[.02,.0234],[-.02,.0235],[-.04,.0231],[-.048,.0215],[-.051,.019]],
  cab:{x0:.019,x1:-.048,w:.86,tum:.24,techo:[0,-.041],pilB:-.012,pilC:[-.036,-.048],
   top:[[.019,.0292],[.012,.0345],[.004,.0395],[-.006,.0428],[-.02,.0438],[-.034,.0436],[-.043,.041],[-.048,.034]]}},
 taxi:{L:.106,W:.047,r:.0093,ej:[.034,-.034],
  top:[[.053,.0205],[.05,.0245],[.04,.0273],[.02,.0292],[0,.0302],[-.02,.031],[-.032,.0316],[-.045,.0318],[-.051,.03],[-.053,.0255]],
  bot:[[.053,.0115],[.048,.0075],[-.048,.0075],[-.053,.012]],
  anc:[[.053,.0175],[.049,.0212],[.04,.0228],[.02,.0234],[-.02,.0235],[-.042,.0232],[-.05,.0216],[-.053,.019]],
  cab:{x0:.02,x1:-.034,w:.86,tum:.24,techo:[.001,-.02],pilB:-.008,pilC:[-.024,-.034],
   top:[[.02,.0292],[.012,.035],[.004,.0398],[-.006,.0428],[-.018,.0434],[-.026,.0412],[-.034,.0316]]}},
 familiar:{L:.108,W:.047,r:.0094,ej:[.035,-.035],
  top:[[.054,.0205],[.051,.0245],[.042,.0273],[.02,.0292],[0,.0302],[-.03,.031],[-.046,.031],[-.052,.029],[-.054,.024]],
  bot:[[.054,.0115],[.049,.0075],[-.049,.0075],[-.054,.012]],
  anc:[[.054,.0175],[.05,.0212],[.04,.0228],[.02,.0234],[-.02,.0235],[-.045,.0232],[-.052,.0216],[-.054,.019]],
  cab:{x0:.02,x1:-.052,w:.86,tum:.22,techo:[0,-.046],pilB:-.012,pilC:[-.041,-.052],barras:1,
   top:[[.02,.0292],[.012,.035],[.004,.0398],[-.006,.0432],[-.02,.0442],[-.04,.0442],[-.048,.042],[-.052,.034]]}},
 deportivo:{L:.104,W:.05,r:.0098,ra:1.15,ej:[.034,-.034],llanta:'D',
  top:[[.052,.0175],[.048,.021],[.04,.0232],[.028,.0245],[.014,.026],[0,.0268],[-.02,.0275],[-.035,.0282],[-.046,.0278],[-.052,.0235]],
  bot:[[.052,.0095],[.046,.0062],[-.046,.0062],[-.052,.01]],
  anc:[[.052,.019],[.046,.0228],[.034,.0248],[.015,.0238],[0,.0236],[-.02,.0242],[-.034,.025],[-.046,.0238],[-.052,.021]],
  cab:{x0:.016,x1:-.038,w:.78,tum:.3,techo:[-.002,-.022],pilC:[-.026,-.038],
   top:[[.016,.026],[.008,.031],[0,.035],[-.01,.0372],[-.02,.0372],[-.03,.0335],[-.038,.0282]]}},
 descapotable:{L:.1,W:.047,r:.0093,ej:[.033,-.032],
  top:[[.05,.0195],[.046,.0235],[.036,.0262],[.02,.0272],[0,.0278],[-.03,.0282],[-.044,.0278],[-.05,.0235]],
  bot:[[.05,.0115],[.045,.0075],[-.045,.0075],[-.05,.012]],
  anc:[[.05,.0175],[.046,.0212],[.036,.0228],[.02,.0234],[-.02,.0235],[-.04,.0231],[-.047,.0215],[-.05,.019]]},
 pickup:{L:.114,W:.05,r:.0112,ra:1.15,ej:[.038,-.036],tw:.0088,
  top:[[.057,.026],[.053,.031],[.044,.0335],[.026,.035],[.02,.0355],[0,.0365],[-.05,.0365],[-.057,.035]],
  bot:[[.057,.014],[.05,.01],[-.05,.01],[-.057,.014]],
  anc:[[.057,.02],[.052,.0238],[.04,.025],[-.05,.025],[-.057,.0245]],
  cab:{x0:.024,x1:-.014,w:.88,tum:.14,techo:[.006,-.01],
   top:[[.024,.0355],[.016,.044],[.008,.051],[0,.0545],[-.008,.0548],[-.012,.051],[-.014,.0366]]}},
 furgoneta:{L:.11,W:.05,r:.0102,ej:[.036,-.036],n:8,
  top:[[.055,.023],[.051,.0285],[.044,.0325],[.036,.0345],[.028,.036],[.014,.0375],[.008,.05],[.003,.064],[-.05,.0645],[-.055,.062]],
  bot:[[.055,.0125],[.049,.0085],[-.05,.0085],[-.055,.012]],
  anc:[[.055,.019],[.05,.0232],[.04,.0246],[0,.025],[-.055,.0245]],
  cab:{x0:.035,x1:0,w:.94,tum:.06,techo:[.012,0],base:[[.035,.0343],[0,.0372]],
   top:[[.035,.0345],[.028,.043],[.02,.052],[.012,.059],[.004,.0635],[0,.0645]]}}};
function cm2Partes(tipo){if(CM2.geo[tipo])return CM2.geo[tipo];
 const S=CM2S[tipo],L=S.L,W=S.W,r=S.r,out=[],LT=!!window.LITE,PI=Math.PI;
 // curva suave por puntos (Catmull-Rom), x de delante (+) hacia atrás (-)
 const curva=K=>x=>{if(x>=K[0][0])return K[0][1];const n=K.length;if(x<=K[n-1][0])return K[n-1][1];let i=0;while(K[i+1][0]>x)i++;
  const p0=K[Math.max(0,i-1)][1],p1=K[i][1],p2=K[i+1][1],p3=K[Math.min(n-1,i+2)][1],t=(K[i][0]-x)/(K[i][0]-K[i+1][0]);
  return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)};
 const se=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
 const top=curva(S.top),bot0=curva(S.bot),anc=curva(S.anc),ra=r*(S.ra||1.17);
 // pasos de rueda: el bajo de la carrocería sube en arco sobre cada eje
 const bot=x=>{let y=bot0(x);for(const xa of S.ej){const d=Math.abs(x-xa);if(d<ra)y=Math.max(y,r+Math.sqrt(ra*ra-d*d))}return y};
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const add=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,n)=>{out.push({g:geo,m,p:V3(x,y,z),r:new THREE.Euler(rx,ry,rz),s:V3(sx,sy,sz),n})};
 const box=(l,h,w,m,x,y,z,rz=0,n)=>add(new THREE.BoxGeometry(l,h,w),m,x,y,z,0,0,rz,1,1,1,n);
 const P=(x,th,yb,yt,w,n,tum,s=1)=>{const cy=(yb+yt)/2,h=(yt-yb)/2,c=Math.cos(th),sn=Math.sin(th),yy=se(sn,2/n),zz=se(c,2/n)*w*(1-tum*Math.max(0,yy));
  return [x,cy+h*yy*s,zz*s]};
 const sup=(fn,x0,x1,nx,a0,a1,na,m,tapas,n)=>{const pos=[],idx=[];
  for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx;for(let j=0;j<=na;j++)pos.push(...fn(x,a0+(a1-a0)*j/na))}
  for(let i=0;i<nx;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;idx.push(a,a+1,b,b,a+1,b+1)}
  if(tapas)for(const i of [0,nx]){const c=pos.length/3;let sx=0,sy=0,sz=0;for(let j=0;j<=na;j++){const k=(i*(na+1)+j)*3;sx+=pos[k];sy+=pos[k+1];sz+=pos[k+2]}
   pos.push(sx/(na+1),sy/(na+1),sz/(na+1));for(let j=0;j<na;j++){const a=i*(na+1)+j;i?idx.push(c,a,a+1):idx.push(c,a+1,a)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  add(geo,m,0,0,0,0,0,0,1,1,1,n)};
 // carrocería
 const NE=S.n||5,cuerpo=(x,th)=>P(x,th,bot(x),top(x),anc(x),NE,0);
 sup(cuerpo,L/2,-L/2,LT?30:56,0,PI*2,LT?14:26,'P',true,'carroceria');
 // bajos entre las ruedas
 box(L*.78,.005,W*.56,'N',0,.0075,0);
 // cabina: cristal tintado y, encima, techo y pilares de chapa
 const C=S.cab;let gt=null;
 if(C){gt=curva(C.top);const gb=C.base?curva(C.base):(x=>top(x)-.002);
  const cab=(x,th,s=1)=>{const yb=gb(x),yt=Math.max(yb+.0004,gt(x));return P(x,th,yb-(yt-yb)*.18,yt,anc(x)*C.w,3,C.tum,s)};
  const nx=d=>Math.max(2,Math.round(Math.abs(d)*(LT?260:520)));
  sup(cab,C.x0,C.x1,nx(C.x0-C.x1),-.9,PI+.9,LT?14:26,'V',false);
  const chapa=(x0,x1,a0,a1,m='P')=>sup((x,th)=>cab(x,th,1.015),x0,x1,nx(x0-x1),a0,a1,m==='P'?8:4,m,false,m==='P'?'carroceria':undefined);
  chapa(C.techo[0],C.techo[1],.62,PI-.62);                               // techo
  chapa(C.x0,C.x1,.48,.62);chapa(C.x0,C.x1,PI-.62,PI-.48);              // pilares A y marco de las ventanillas
  if(C.pilB!=null){chapa(C.pilB+.0016,C.pilB-.0016,-.9,.48,'N');chapa(C.pilB+.0016,C.pilB-.0016,PI-.48,PI+.9,'N')}
  if(C.pilC){chapa(C.pilC[0],C.pilC[1],-.9,.48);chapa(C.pilC[0],C.pilC[1],PI-.48,PI+.9)}
  // retrovisores
  for(const sz of[1,-1]){const x=C.x0-.0025,z=sz*(anc(x)*.94+.0024),y=top(C.x0)+.0026;box(.0034,.0028,.0042,'P',x,y,z,0,'carroceria');box(.0004,.0022,.0034,'V',x+.0019,y,z);box(.0016,.0008,.0016,'N',x+.0004,y-.0016,z-sz*.0016)}}
 // frente: faros que envuelven la esquina, intermitentes, calandra, paragolpes y matrícula
 const xf=L/2-.0026,bf=bot(xf),hf=top(xf)-bf,yF=bf+hf*.66,bF=bot(L/2),hF=top(L/2)-bF;
 const gFaro=new THREE.SphereGeometry(.0042,LT?8:14,LT?6:10),gInt=new THREE.SphereGeometry(.0015,8,6);
 for(const sz of[1,-1]){add(gFaro,'F',xf,yF,sz*anc(xf)*.6,0,0,0,.6,.55,1.25);add(gInt,'O',xf-.0006,yF-.0006,sz*anc(xf)*.94,0,0,0,.8,.8,1.2)}
 box(.003,Math.max(.002,hF*.26),anc(L/2)*1.05,'N',L/2-.0012,bF+hF*.6,0);
 box(.003,.0032,anc(L/2)*1.9,'N',L/2-.0008,bF+.0016,0);
 box(.0008,.0034,.0118,'B',L/2+.0003,bF+.0033,0);box(.0009,.0034,.0018,'A',L/2+.00035,bF+.0033,-.005);
 // trasera: pilotos, paragolpes, matrícula y escape
 const xr=-L/2+.0024,br=bot(xr),hr=top(xr)-br,bR=bot(-L/2),hR=top(-L/2)-bR;
 for(const sz of[1,-1])add(gFaro,'R',xr,br+hr*.72,sz*anc(xr)*.64,0,0,0,.5,.6,1.45);
 box(.003,.0034,anc(-L/2)*1.9,'N',-L/2+.0008,bR+.0017,0);
 box(.0008,.0034,.0118,'B',-L/2-.0003,bR+hR*.42,0);
 add(new THREE.CylinderGeometry(.0011,.0011,.005,8),'C',-L/2+.0005,bR+.0006,-W*.26,0,0,PI/2);
 // manetas de las puertas
 if(C&&tipo!=='furgoneta'){const xs=C.pilB!=null?[C.pilB+.006,C.pilB-.012]:[C.x0-.016];
  for(const x of xs)for(const sz of[1,-1]){const b=bot(x),t=top(x),yy=.55,h=(t-b)/2;box(.0034,.0007,.0005,'C',x,(t+b)/2+h*yy,sz*(anc(x)*.986+.00025))}}
 // ruedas: neumático, llanta, centro hundido y buje
 const tw=S.tw||.0078,zW=W/2-tw*.45,sg=LT?12:20;
 const gT=new THREE.CylinderGeometry(r,r,tw,sg),gL=new THREE.CylinderGeometry(r*.64,r*.64,tw+.0006,sg),gD=new THREE.CylinderGeometry(r*.47,r*.47,tw+.0009,LT?10:16),gH=new THREE.CylinderGeometry(r*.15,r*.15,tw+.0013,8);
 for(const xa of S.ej)for(const sz of[1,-1]){add(gT,'G',xa,r,sz*zW,PI/2);add(gL,S.llanta||'L',xa,r,sz*zW,PI/2);add(gD,'D',xa,r,sz*zW,PI/2);add(gH,'C',xa,r,sz*zW,PI/2)}
 // lo propio de cada tipo
 if(tipo==='taxi'){const yT=gt(-.008);box(.0125,.0042,.0085,'B',-.007,yT+.0021,0);box(.0042,.0028,.0034,'T',-.0012,yT+.0046,0);
  for(const sz of[1,-1])box(L*.5,.0032,.0004,'A',-.002,(top(0)+bot(0))/2+.001,sz*(anc(0)+.00022))}
 if(tipo==='familiar')for(const sz of[1,-1]){box(.042,.0011,.0012,'C',-.022,gt(-.022)+.0009,sz*anc(-.022)*C.w*.64);for(const x of[-.003,-.041])box(.0024,.0014,.0016,'N',x,gt(x)+.0006,sz*anc(x)*C.w*.64)}
 if(tipo==='deportivo'){box(.0075,.0011,W*.86,'P',-L/2+.004,top(-L/2+.004)+.0032,0,.08,'carroceria');for(const sz of[1,-1])box(.0022,.003,.0018,'N',-L/2+.0045,top(-L/2+.0045)+.0015,sz*.013);
  box(.006,.0026,W*.62,'N',-L/2+.002,bR+.0008,0);add(new THREE.CylinderGeometry(.0011,.0011,.005,8),'C',-L/2+.0005,bR+.0006,W*.26,0,0,PI/2);
  for(const sz of[1,-1])box(.012,.0004,.0026,'N',.026,top(.026)+.0002,sz*.007)}                     // tomas del capó
 if(tipo==='pickup'){const x0=-.016,x1=-.054,xm=(x0+x1)/2;box(x0-x1,.0009,anc(xm)*1.66,'I',xm,top(xm)+.00035,0);
  box(.0022,.004,anc(-.015)*1.7,'P',-.0152,top(-.015)+.0018,0,0,'carroceria');
  box(.0025,hf*.5,anc(L/2)*1.5,'C',L/2-.0008,bF+hF*.55,0)}                                           // calandra cromada grande
 if(tipo==='furgoneta'){box(.0006,.046,.0008,'N',-L/2-.0002,.039,0);for(const sz of[1,-1]){box(.0006,.011,.016,'V',-L/2-.0002,.053,sz*.0105);
  box(.042,.0008,.0005,'N',-.026,.057,sz*(anc(-.026)*.95+.0004));box(.0005,.042,.0005,'N',-.004,.04,sz*(anc(-.004)+.0002))}}
 if(tipo==='descapotable'){const yS=top(-.01);box(.046,.0012,anc(-.01)*1.52,'I',-.009,yS+.0004,0);
  for(const sz of[1,-1]){box(.0085,.0032,.0105,'K',-.002,yS+.0022,sz*.0086);box(.0026,.0095,.0105,'K',-.008,yS+.0058,sz*.0086,.22);box(.002,.0028,.006,'K',-.0095,yS+.0115,sz*.0086,.22)}
  box(.008,.0032,.03,'K',-.022,yS+.0022,0);box(.0026,.0075,.03,'K',-.027,yS+.0052,0,.25);box(.009,.0042,.038,'N',-.036,top(-.036)+.0022,0);
  box(.0012,.0115,.04,'V',.0145,yS+.0055,0,.62);box(.0016,.0014,.041,'N',.0113,yS+.0102,0,.62);
  add(new THREE.CylinderGeometry(.0042,.0042,.0008,LT?10:16),'N',.0055,yS+.0058,-.0086,0,0,1.15)}          // volante (se conduce por la izquierda)
 return CM2.geo[tipo]=out}
function mkVehiculo(tipo,col){if(window.__COCHES_VIEJOS||!CM2S[tipo])return mkVehiculo0(tipo,col);
 let partes;try{partes=cm2Partes(tipo)}catch(e){console.warn('cochesmejor',e);return mkVehiculo0(tipo,col)}
 const g=new THREE.Group(),pint=pintura(col);
 const VID=MV(0x1b2233,.15),NEG=MV(0x1a1a22,.8),CROM=MV(0xc9ccd2,.3,.7),FARO=MV(0xfff6dc,.2),PILO=MV(0xc83a2a,.3);if(!VID.userData.ref){VID.userData.ref=1;VID.roughness=.06;VID.envMapIntensity=1.3;REFLEJAN.add(VID);CROM.roughness=.18;CROM.metalness=.9;REFLEJAN.add(CROM)}if(!FARO.userData.faro){FARO.userData.faro='f';FARO.emissive=new THREE.Color(0xfff2c0);PILO.userData.faro='p';PILO.emissive=new THREE.Color(0xff2a1a);FAROMATS.add(FARO);FAROMATS.add(PILO)}
 if(!CM2.taxi)CM2.taxi=new THREE.MeshBasicMaterial({color:0x3fe07a});
 const M={P:pint,V:VID,N:NEG,C:CROM,F:FARO,R:PILO,G:MV(0x141418,.92),L:MV(0xb9bec6,.3,.85),D:MV(0x2b2e35,.4,.6),I:MV(0x1d1e23,.85),B:MV(0xf2f2ee,.45),A:MV(0x1f4f8a,.45),O:MV(0xff9a1a,.3),K:MV(0x3a2a22,.85),T:CM2.taxi};
 for(const q of partes){const m=new THREE.Mesh(q.g,M[q.m]);m.position.copy(q.p);m.rotation.copy(q.r);m.scale.copy(q.s);if(q.n)m.name=q.n;g.add(m)}
 const S=CM2S[tipo];g.add(manchaSombra(S.W*1.25,S.L*1.08));g.add(hazFaros(S.L/2+.004,1));
 g.traverse(o=>{if(o.isMesh&&o.name!=='sombra'&&o.name!=='haz')o.castShadow=true});g.userData.tipo=tipo;return g}
// ---------- fin de cochesmejor.js
