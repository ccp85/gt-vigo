// ---------- coches del tráfico mejorados (cochesmejor.js) ----------
// Los turismos, familiares, taxis, descapotables, pickups, deportivos y furgonetas del tráfico, los aparcados, los rivales de la
// carrera y los que coges en la calle eran cajas. Ahora la carrocería se modela por secciones a lo largo del coche (como el Ría GT):
// capó, aletas y maletero curvos, pasos de rueda recortados, cabina de cristal tintado con techo, pilares y retrovisores, faros y
// pilotos que envuelven la esquina, intermitentes, calandra, paragolpes, matrículas, manetas, escape, bajos y ruedas con
// neumático, llanta y buje. Cada tipo con su forma: utilitario de 5 puertas, berlina (taxi con su franja azul y el módulo del
// techo), familiar con barras, descapotable con asientos y parabrisas, pickup con la caja tapada, deportivo bajo con alerón y
// furgoneta alta con puertas traseras. La forma de cada tipo se calcula una vez y se comparte; la pintura sigue siendo de cada
// coche (copiaCoche, vestirCoche y los reflejos la encuentran igual por el nombre «carroceria»). En LITE, menos secciones.
// Por dentro y por fuera (2.ª pasada): cristal translúcido que deja ver el interior (salpicadero con cuadro y pantalla, volante, asientos
// con reposacabezas, consola, banqueta trasera, bandeja) y al conductor (cada coche con su ropa, piel y pelo; con los brazos al volante).
// Por fuera: juntas de puertas, capó y maletero, limpiaparabrisas, llantas de cinco radios, repetidores de intermitente, antinieblas,
// tercera luz de freno, antena, lamas cromadas en la calandra, limpia trasero y faldillas en furgoneta y pickup. El coche de la
// Policía Local también pasa a carrocería por secciones (berlina blanca con la banda de cuadros azules, puente de luces y defensa).
// Todas las piezas de un coche se juntan por material (unas 15 mallas por coche aunque tenga muchas más piezas).
// El conductor se llama «conductor»: no sale en los coches que dejas aparcados. Con window.__COCHES_VIEJOS=true antes de jugar, como antes.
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
 policia:{L:.106,W:.048,r:.0094,ej:[.034,-.034],
  top:[[.053,.0205],[.05,.0245],[.04,.0273],[.02,.0292],[0,.0302],[-.02,.031],[-.032,.0316],[-.045,.0318],[-.051,.03],[-.053,.0255]],
  bot:[[.053,.0115],[.048,.0075],[-.048,.0075],[-.053,.012]],
  anc:[[.053,.0178],[.049,.0215],[.04,.0231],[.02,.0237],[-.02,.0238],[-.042,.0235],[-.05,.0219],[-.053,.0192]],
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
 const pal=(A,B,rad,m,n)=>{const d=B.clone().sub(A),ge=new THREE.CylinderGeometry(rad,rad,d.length(),6);
  ge.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize()));const c=A.clone().add(B).multiplyScalar(.5);add(ge,m,c.x,c.y,c.z,0,0,0,1,1,1,n)};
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
  box(.009,.0042,.038,'N',-.036,top(-.036)+.0022,0);
  box(.0012,.0115,.04,'V',.0145,yS+.0055,0,.62);box(.0016,.0014,.041,'N',.0113,yS+.0102,0,.62)}
 // ---- por fuera: juntas de puertas, capó y maletero (una ranura oscura apenas por fuera de la chapa)
 const ranura=(x0,x1,a0,a1,nx=1)=>sup((xx,th)=>P(xx,th,bot(xx),top(xx),anc(xx),NE,0,1.004),x0,x1,nx,a0,a1,LT?4:8,'N',false);
 const vert=x=>{ranura(x+.00025,x-.00025,-1.2,.55);ranura(x+.00025,x-.00025,PI-.55,PI+1.2)};
 if(C){const pu=tipo==='furgoneta'?[.037,.001]:C.pilB!=null?[C.x0+.003,C.pilB,C.pilC?C.pilC[0]+.001:C.x1+.006]:
   tipo==='pickup'?[C.x0+.003,C.x1+.001]:[C.x0+.003,C.x1+(C.x0-C.x1)*.3];for(const x of pu)vert(x)}
 else vert(.014),vert(-.017);
 {const xh=L/2-.013,xc=C?C.x0+.002:.016;ranura(xh+.00025,xh-.00025,.58,PI-.58);
  if(xh>xc+.004){ranura(xh,xc,.5,.535,6);ranura(xh,xc,PI-.535,PI-.5,6)}}
 if(['taxi','policia','deportivo','descapotable','pickup'].includes(tipo)){const xt=-L/2+.012;ranura(xt+.00025,xt-.00025,.58,PI-.58)}
 // limpiaparabrisas, repetidores de intermitente, antinieblas, tercera luz de freno, antena, lamas de la calandra
 if(C){const xw=C.x0-.0013,yw=top(C.x0)+.0006;for(const zz of[-.0045,.0062])box(.0005,.0004,.0115,'N',xw,yw,zz,0,undefined);
  if(tipo==='turismo'||tipo==='familiar'){const xb=C.x1+.0032;box(.0004,.0004,.008,'N',xb,(gt(xb)+top(xb))/2,.001,.9)}}
 {const xi=S.ej[0]-ra-.0025,bi=bot(xi),ti=top(xi);for(const sz of[1,-1])box(.0022,.0008,.0003,'O',xi,bi+(ti-bi)*.72,sz*(anc(xi)+.00012))}
 if(!['pickup','furgoneta'].includes(tipo)){const gF=new THREE.SphereGeometry(.00105,8,6);for(const sz of[1,-1])add(gF,'F',L/2+.0006,bF+.0019,sz*anc(L/2)*.72,0,0,0,.5,1,1.4)}
 if(C){if(tipo==='furgoneta')box(.0008,.0008,.01,'R',-L/2-.0001,.0618,0);
  else if(tipo==='taxi'||tipo==='policia'){const x=C.x1+.0035;box(.0012,.0006,.008,'R',x,top(x)+.0012,0)}
  else if(tipo!=='pickup'){const x=C.techo[1]-.0012;box(.0012,.0006,.008,'R',x,gt(x)-.0007,0)}
  if(['turismo','familiar','taxi','policia'].includes(tipo)){const x=C.techo[1]+.0022;add(new THREE.CylinderGeometry(.00016,.00022,.0065,5),'N',x,gt(x)+.0029,-.004,0,0,.5)}}
 if(['turismo','familiar','taxi','policia'].includes(tipo))for(const dy of[-.0011,.0011])box(.0004,.00035,anc(L/2)*.95,'C',L/2+.0004,bF+hF*.6+dy,0);
 if(tipo==='furgoneta'||tipo==='pickup')for(const sz of[1,-1]){const x=S.ej[1]-ra-.0009;box(.0004,.0052,.0062,'N',x,bot(x)-.0022,sz*(W/2-.0034))};
 // llantas de cinco radios sobre la cara de fuera
 {const gR=new THREE.BoxGeometry(r*.42,r*.13,.0005),zW=W/2-(S.tw||.0078)*.45,tw=S.tw||.0078;
  for(const xa of S.ej)for(const sz of[1,-1])for(let k=0;k<5;k++){const an=k*PI*2/5+.3;add(gR,S.llanta||'L',xa+Math.cos(an)*r*.33,r+Math.sin(an)*r*.33,sz*(zW+tw/2+.0005),0,0,an)}}
 // ---- por dentro, a través del cristal: salpicadero, volante, asientos, consola, banqueta y el conductor
 let IN=null;
 if(C){const Lc=C.x0-C.x1,furg=tipo==='furgoneta',pick=tipo==='pickup',dos=furg||pick||tipo==='deportivo';
  const xs=furg?C.x0-Lc*.55:pick?C.x0-Lc*.5:C.x0-Lc*(tipo==='deportivo'?.45:.32),yF=bot(xs)+.0028,yR=gt(xs);
  IN={xa:C.x0,ya:top(C.x0),xs,yF,yR,zS:anc(xs)*.43,xr:dos?null:xs-.024,k:Math.max(.85,Math.min(1,(yR-yF)/.031))};
  IN.ys=Math.min(yR-.0045-.0185*IN.k,yF+.01)}
 else if(tipo==='descapotable'){const yS=top(-.01);IN={xa:.0145,ya:top(.0145),xs:-.002,yF:yS,yR:yS+.022,zS:.0086,xr:-.022,k:1,ys:yS+.0034,abierto:1}}
 if(IN){const {xa,ya,xs,ys,zS,k}=IN,zc=anc(xa);
  // salpicadero con visera del cuadro, pantalla central y consola con la palanca
  box(.0085,.0042,zc*1.75,'J',xa-.0035,ya-.0012,0);
  box(.0034,.0012,.0074,'J',xa-.0062,ya+.0011,-zS);box(.0004,.0027,.0046,'W',xa-.0078,ya+.0008,0,-.25);
  box(.012,.0026,.0042,'J',xs+.0042,ys-.0006,0);add(new THREE.SphereGeometry(.00062,8,6),'C',xs+.0082,ys+.0016,0);
  box(Math.max(.012,xa-(IN.xr??xs)+.004),.0008,zS*3,'J',(xa+(IN.xr??xs))/2-.004,IN.yF,0);
  // asientos delanteros con reposacabezas
  const asiento=(x,z,w)=>{box(.0086,.0022,w,'Q',x+.0006,ys-.0011,z);box(.0022,.0125*k,w*.96,'Q',x-.0047,ys+.0056*k,z,.2);box(.0018,.0032,Math.min(.0068,w*.6),'Q',x-.0062,ys+.0136*k,z,.2)};
  for(const sz of[1,-1])asiento(xs,sz*zS,.0118);
  if(IN.xr!=null){const xr=IN.xr;box(.0086,.0022,zS*3.05,'Q',xr+.0006,ys-.0007,0);box(.0022,.0112*k,zS*3.05,'Q',xr-.0046,ys+.0054*k,0,.22);
   for(const sz of[1,-1])box(.0018,.003,.0062,'Q',xr-.0062,ys+.0126*k,sz*zS,.22);
   if(C&&['turismo','taxi','policia'].includes(tipo)){const x=C.x1+.0065;box(.006,.0005,zS*3,'J',x,top(x)+.0003,0)}}
  // volante (se conduce por la izquierda) con su columna
  const xw=xs+.0095*k,yw=ys+.0085*k,zw=-zS;
  {const gV=new THREE.TorusGeometry(.0034,.00055,5,LT?12:18);gV.rotateY(PI/2);gV.rotateZ(-.45);add(gV,'N',xw,yw,zw);
   const gC=new THREE.CylinderGeometry(.001,.001,.0016,8);gC.rotateZ(PI/2);gC.rotateZ(-.45);add(gC,'J',xw+.0005,yw+.0002,zw)}
  pal(V3(xw+.0006,yw+.0003,zw),V3(xa-.0058,ya-.0008,zw),.00055,'J');
  // el conductor: tronco, cuello, cabeza con pelo y los brazos hasta el aro del volante
  const D='conductor',xh=xs-.0016;
  box(.0044,.0122*k,.0098,'S',xh-.0014,ys+.0068*k,zw,.18,D);
  add(new THREE.CylinderGeometry(.0011,.0012,.0022,8),'H',xh-.0034,ys+.0132*k,zw,0,0,.12,1,1,1,D);
  add(new THREE.SphereGeometry(.00255,LT?8:12,LT?6:10),'H',xh-.0036,ys+.0158*k,zw,0,0,0,1,1.12,.95,D);
  add(new THREE.SphereGeometry(.0027,LT?8:12,6,0,PI*2,0,PI*.52),'E',xh-.0042,ys+.0164*k,zw,0,0,.35,1,1.05,.98,D);
  for(const q of[1,-1]){const sh=V3(xh-.0034,ys+.0118*k,zw+q*.0046),mano=V3(xw-.0006,yw+.0014,zw+q*.0029),codo=V3(xh+.0018,ys+.0058*k,zw+q*.0054);
   pal(sh,codo,.00095,'S',D);pal(codo,mano,.00085,'S',D);add(new THREE.SphereGeometry(.00075,6,5),'H',mano.x,mano.y,mano.z,0,0,0,1,1,1,D)}}
 // ---- Policía Local: banda de cuadros azul claro y blanco sobre franja azul, puente de luces y defensa
 if(tipo==='policia'){const yT=gt(-.008);box(.0108,.0015,.022,'N',-.007,yT+.0008,0);
  box(.0092,.0022,.0098,'Z',-.007,yT+.0026,.0054);box(.0092,.0022,.0098,'Y',-.007,yT+.0026,-.0054);
  const zAt=(x,y)=>{const b=bot(x),t=top(x),yy=Math.min(1,Math.abs((y-(b+t)/2)/((t-b)/2)));return anc(x)*Math.pow(Math.max(0,1-Math.pow(yy,NE)),1/NE)};
  const x0=.036,x1=-.046,n=LT?10:16,dx=(x0-x1)/n,y0=.0206,hq=.0021;
  for(const sz of[1,-1]){for(let i=0;i<n;i++)for(let f=0;f<2;f++){const x=x0-dx*(i+.5),y=y0+hq*(f+.5);if(y<bot(x)+.0006)continue;
    box(dx*.98,hq*.98,.0003,(i+f)%2?'B':'U',x,y,sz*(zAt(x,y)+.00012),0)}
   for(let i=0;i<n;i++){const x=x0-dx*(i+.5),y=y0+hq*2+.0006;box(dx*1.01,.0012,.0003,'X',x,y,sz*(zAt(x,y)+.00012))}}
  box(.0016,.0036,.022,'N',L/2+.0016,bF+.0046,0);for(const sz of[1,-1])box(.0016,.0062,.0016,'N',L/2+.0016,bF+.0046,sz*.0105)}
 return CM2.geo[tipo]=cm2Junta(out)}
// junta las piezas que comparten material (y nombre) en una sola malla con la posición ya aplicada
function cm2Junta(out){if(typeof mergeGeometries!=='function')return out;
 const G=new Map();
 for(const q of out){const k=q.m+'|'+(q.n||'');let e=G.get(k);if(!e)G.set(k,e={m:q.m,n:q.n,gs:[]});
  const ge=q.g.clone();ge.applyMatrix4(new THREE.Matrix4().compose(q.p,new THREE.Quaternion().setFromEuler(q.r),q.s));
  for(const a of Object.keys(ge.attributes))if(a!=='position'&&a!=='normal')ge.deleteAttribute(a);e.gs.push(ge)}
 const res=[],P0=new THREE.Vector3(),R0=new THREE.Euler(),S1=new THREE.Vector3(1,1,1);
 for(const e of G.values()){let gs=e.gs;if(!gs.every(x=>x.index))gs=gs.map(x=>x.index?x.toNonIndexed():x);
  let mg=null;try{mg=gs.length>1?mergeGeometries(gs,false):gs[0]}catch(_){}
  if(!mg){for(const x of gs)res.push({g:x,m:e.m,p:P0,r:R0,s:S1,n:e.n});continue}
  mg.computeBoundingSphere();res.push({g:mg,m:e.m,p:P0,r:R0,s:S1,n:e.n})}
 return res}
// materiales del interior y del conductor: cada coche con su tapicería, su ropa, su piel y su pelo
const CM2R={Q:[0x2a2b30,0x1c1c20,0x4a4038,0x6b5a48,0x34383f],S:[0x2c3e6b,0xb8232a,0x2f4a36,0xd8d4ca,0x1d1f24,0x6a4c8c,0xc98a2a,0x5b6b7a],
 H:[0xe8b48a,0xd69a72,0xa86a46,0x6e4428,0xf0c8a8],E:[0x2a1c14,0x4a3220,0x111111,0x8a6a3a,0xb9b4ad]};
const cm2Az=a=>a[(Math.random()*a.length)|0];
function cm2SinConductor(g){if(g)g.traverse(o=>{if(o.name==='conductor')o.visible=false});return g}
function mkVehiculo(tipo,col){if(window.__COCHES_VIEJOS||!CM2S[tipo])return mkVehiculo0(tipo,col);
 let partes;try{partes=cm2Partes(tipo)}catch(e){console.warn('cochesmejor',e);return mkVehiculo0(tipo,col)}
 const g=new THREE.Group(),pint=pintura(col);
 const VID=MV(0x1b2233,.15),NEG=MV(0x1a1a22,.8),CROM=MV(0xc9ccd2,.3,.7),FARO=MV(0xfff6dc,.2),PILO=MV(0xc83a2a,.3);if(!VID.userData.ref){VID.userData.ref=1;VID.roughness=.06;VID.envMapIntensity=1.3;REFLEJAN.add(VID);CROM.roughness=.18;CROM.metalness=.9;REFLEJAN.add(CROM)}if(!FARO.userData.faro){FARO.userData.faro='f';FARO.emissive=new THREE.Color(0xfff2c0);PILO.userData.faro='p';PILO.emissive=new THREE.Color(0xff2a1a);FAROMATS.add(FARO);FAROMATS.add(PILO)}
 if(!CM2.taxi)CM2.taxi=new THREE.MeshBasicMaterial({color:0x3fe07a});
 // cristal translúcido (deja ver el interior y al conductor) que sigue reflejando el cielo
 if(!CM2.vid){CM2.vid=new THREE.MeshStandardMaterial({color:0x0f1720,roughness:.04,metalness:.15,transparent:true,opacity:.6,depthWrite:false,envMapIntensity:1.1});REFLEJAN.add(CM2.vid);
  const sir=k=>{const m=new THREE.MeshStandardMaterial({color:k?0x2a7bff:0x29b6f6,emissive:k?0x2a6bff:0x2fc4ff,emissiveIntensity:1,roughness:.2,metalness:.2});m.userData.sirena=k;try{SIRMATS.add(m)}catch(e){}return m};
  CM2.sir0=sir(0);CM2.sir1=sir(1);CM2.pant=new THREE.MeshStandardMaterial({color:0x10243a,roughness:.25,emissive:0x1d4a78,emissiveIntensity:.35})}
 const M={P:pint,V:CM2.vid,N:NEG,C:CROM,F:FARO,R:PILO,G:MV(0x141418,.92),L:MV(0xb9bec6,.3,.85),D:MV(0x2b2e35,.4,.6),I:MV(0x1d1e23,.85),B:MV(0xf2f2ee,.45),A:MV(0x1f4f8a,.45),O:MV(0xff9a1a,.3),K:MV(0x3a2a22,.85),T:CM2.taxi,
  J:MV(0x1c1d21,.75),W:CM2.pant,Q:MV(tipo==='taxi'||tipo==='policia'?0x1c1c20:cm2Az(CM2R.Q),.9),S:MV(tipo==='policia'?0x1f2c48:cm2Az(CM2R.S),.85),H:MV(cm2Az(CM2R.H),.7),E:MV(cm2Az(CM2R.E),.9),
  Z:CM2.sir0,Y:CM2.sir1,U:MV(0x3a8fd8,.4),X:MV(0x0b2a4a,.5)};
 for(const q of partes){const m=new THREE.Mesh(q.g,M[q.m]);m.position.copy(q.p);m.rotation.copy(q.r);m.scale.copy(q.s);if(q.n)m.name=q.n;g.add(m)}
 const S=CM2S[tipo];g.add(manchaSombra(S.W*1.25,S.L*1.08));g.add(hazFaros(S.L/2+.004,1));
 g.traverse(o=>{if(o.isMesh&&o.name!=='sombra'&&o.name!=='haz')o.castShadow=!o.material.transparent});g.userData.tipo=tipo;return g}
// el coche que dejas aparcado se queda sin conductor
if(typeof copiaCoche==='function'&&!copiaCoche.cm2){const cc0=copiaCoche;copiaCoche=function(col){return cm2SinConductor(cc0(col))};copiaCoche.cm2=1}
// ---------- fin de cochesmejor.js
