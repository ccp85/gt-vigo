// ---------- Sonido real (sonidoreal.js)
// Grabaciones de verdad (sonidos/, con sus créditos) en lugar de los tonos sintéticos, repartidas por el mundo:
//  - tu motor: dos grabaciones que se cruzan según las vueltas, con marchas, ralentí, carga al acelerar y tapado desde la cabina;
//    el Tesla no lleva motor, solo su zumbido eléctrico; ruedas sobre asfalto, losa o agua, viento y chirrido al derrapar
//  - los coches del tráfico más cercanos suenan donde están (3D), con su velocidad y su efecto Doppler
//  - ambiente según el sitio: tráfico lejano y ciudad, murmullo donde hay gente, olas, gaviotas, pájaros, viento, lluvia y grillos
//  - eco en el túnel y un poco entre edificios; pasos según el suelo; golpes, claxon, arranque y puerta grabados
// Se carga al encender el sonido; hasta entonces, o si falla, suena lo de antes. ?sonidoreal=0 lo quita. Estado en __SR.
const SR={on:!/[?&]sonidoreal=0/.test(location.search),ok:false,ini:false,B:{},L:{},V:[],rpm:900,g:0,cT:0,cg:1,urb:0,ver:0,gen:0,tA:0,tV:0,tG:4,mPrev:'',nave:false,elec:false,err:0,
 dur:{motor_bajo:3.57889,motor_alto:.47086,ruedas_chirrian:2.6,ciudad:22,trafico:52,olas:40,pajaros:40,viento:12.5,lluvia:18,grillos:20,murmullo:14},
 unos:['choque_flojo','choque_medio','choque_fuerte','claxon','arranque','puerta','paso_piedra','paso_grava','paso_hojas','gaviota1','gaviota2','gaviota3','gaviota4','gaviota5','gaviota6','gaviota7']};window.__SR=SR;
SR.carga=n=>fetch('sonidos/'+n+'.mp3').then(r=>{if(!r.ok)throw new Error(n+' '+r.status);return r.arrayBuffer()}).then(b=>new Promise((si,no)=>AC.decodeAudioData(b,si,no))).then(b=>{SR.B[n]=b}).catch(e=>{SR.err++;console.warn('sonido',e)});
SR.gan=(v,d)=>{const g=AC.createGain();g.gain.value=v;g.connect(d);return g};
SR.fil=(t,f,q,d)=>{const x=AC.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;x.connect(d);return x};
SR.a=(p,v,k=.08)=>p.setTargetAtTime(v,AC.currentTime,k);
// bucle grabado: los archivos traen el final fundido con el principio; se repite de 0,1 a 0,1+duración
SR.bucle=(n,d)=>{const s=AC.createBufferSource();s.buffer=SR.B[n];s.loop=true;s.loopStart=.1;s.loopEnd=.1+SR.dur[n];s.connect(d);s.start(0,.1+Math.random()*SR.dur[n]);return s};
SR.ruido=d=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;s.connect(d);s.start(0,Math.random());return s};
SR.panea=(d,ref=.16)=>{const p=AC.createPanner();p.panningModel='equalpower';p.distanceModel='inverse';p.refDistance=ref;p.rolloffFactor=1.5;p.maxDistance=20;p.connect(d);return p};
SR.sitio=(p,x,y,z)=>{if(p.positionX){SR.a(p.positionX,x,.03);SR.a(p.positionY,y,.03);SR.a(p.positionZ,z,.03)}else p.setPosition(x,y,z)};
// un golpe de sonido suelto; con sitio [x,y,z] suena desde allí
SR.uno=(n,vol=1,tono=1,sitio=null,eco=0)=>{const b=SR.B[n];if(!SR.ok||!b||!soundOn)return false;const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=tono;let d=SR.bus;
 if(sitio){d=SR.panea(SR.bus);if(d.positionX){d.positionX.value=sitio[0];d.positionY.value=sitio[1];d.positionZ.value=sitio[2]}else d.setPosition(...sitio)}
 const g=SR.gan(vol,d);if(eco)g.connect(SR.eco);s.connect(g);s.start();s.onended=()=>{g.disconnect();if(d!==SR.bus)d.disconnect()};return true};
function srMonta(){
 // todos los efectos pasan por aquí: con la radio sonando bajan a la mitad para que la música quede por encima
 SR.bus=SR.gan(1,master);
 // eco: respuesta de un túnel hecha con ruido que se apaga (1,9 s, más grave cada vez)
 const n=Math.floor(AC.sampleRate*1.9),ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n,k=.55-.47*t;lp+=((Math.random()*2-1)-lp)*k;d[i]=lp*Math.pow(1-t,3.2)*(i<400?i/400:1)}}
 const cv=AC.createConvolver();cv.buffer=ir;cv.connect(SR.bus);SR.eco=SR.gan(0,cv);
 // motor propio
 const M=SR.M={};M.sal=SR.gan(0,SR.bus);M.sal.connect(SR.eco);M.tapa=SR.fil('lowpass',9000,.5,M.sal);M.f=SR.fil('lowpass',1500,.6,M.tapa);
 M.gB=SR.gan(1,M.f);M.gA=SR.gan(0,M.f);M.b=SR.bucle('motor_bajo',M.gB);M.a=SR.bucle('motor_alto',M.gA);
 M.gE=SR.gan(0,M.tapa);M.e=[1,2.02,5.1].map((k,i)=>{const o=AC.createOscillator();o.type='sine';o.connect(SR.gan([1,.45,.16][i],M.gE));o.start();return[o,k]});
 // ruedas, agua y chirrido
 M.gR=SR.gan(0,M.tapa);M.fR=SR.fil('bandpass',500,.5,M.gR);SR.ruido(M.fR);M.gL=SR.gan(0,M.tapa);M.fL=SR.fil('lowpass',150,.7,M.gL);SR.ruido(M.fL);
 M.gH=SR.gan(0,M.tapa);SR.ruido(SR.fil('highpass',2600,.4,M.gH));M.gS=SR.gan(0,M.tapa);M.s=SR.bucle('ruedas_chirrian',M.gS);
 // voces del tráfico
 for(let i=0;i<(window.LITE?2:6);i++){const v={c:null,p:SR.panea(SR.bus)};v.g=SR.gan(0,v.p);v.f=SR.fil('lowpass',900,.5,v.g);v.m=SR.gan(.8,v.f);v.r=SR.gan(0,v.g);v.b=SR.bucle('motor_bajo',v.m);SR.ruido(SR.fil('bandpass',750,.45,v.r));SR.V.push(v)}
 SR.ok=true}
// ambiente: cada bucle entra cuando su archivo llega
const srAmb=(n,vol,k=.8)=>{if(!SR.B[n])return;let q=SR.L[n];if(!q){if(vol<.003)return;q=SR.L[n]={g:SR.gan(0,SR.bus)};q.s=SR.bucle(n,q.g)}SR.a(q.g.gain,vol,k)};
// marchas: el motor sube de vueltas, cambia (con su corte) y reduce al frenar
const SR_TOP=[26,46,70,98,150];
function srMotor(dt,sp,gas,moto){const kmh=sp*125,top=SR_TOP.map(x=>moto?x*1.05:x),mx=moto?9200:6300;SR.cT-=dt;let r=kmh/top[SR.g]*mx;
 if(SR.cT<=0){if(r>mx*(gas?.88:.52)&&SR.g<4){SR.g++;SR.cT=.32;SR.cg=.25}else if(SR.g>0&&r<mx*(gas?.4:.27)){SR.g--;SR.cT=.3}}
 r=kmh/top[SR.g]*mx;const ral=moto?1250:850;r=Math.max(ral,r,gas&&kmh<14?ral*2.4:0)+Math.sin(performance.now()*.011)*12;SR.rpm+=(r-SR.rpm)*Math.min(1,dt*(SR.cg<.9?14:9));SR.cg+=(1-SR.cg)*Math.min(1,dt*9);return SR.rpm}
function srOido(){const l=AC.listener,c=pcam,e=c.matrixWorld.elements,p=[e[12],e[13],e[14]],f=[-e[8],-e[9],-e[10]];if(!isFinite(p[0]+f[0]))return;
 if(l.positionX){SR.a(l.positionX,p[0],.03);SR.a(l.positionY,p[1],.03);SR.a(l.positionZ,p[2],.03);SR.a(l.forwardX,f[0],.03);SR.a(l.forwardY,f[1],.03);SR.a(l.forwardZ,f[2],.03);l.upX.value=0;l.upY.value=1;l.upZ.value=0}else{l.setPosition(...p);l.setOrientation(...f,0,1,0)}SR.o=p}
function srTrafico(){const mx=1.5,T=[];const vis=driving&&!RACE.on&&!P.tun&&typeof TRAF!=='undefined';
 if(vis)for(const c of TRAF){if(c.inact||!c.g.visible)continue;const d=Math.hypot(c.x-P.x,c.y-P.y);if(d<mx)T.push([d,c])}T.sort((a,b)=>a[0]-b[0]);const cerca=new Set(T.slice(0,SR.V.length).map(q=>q[1]));
 for(const v of SR.V)if(v.c&&!cerca.has(v.c)){v.c=null;SR.a(v.g.gain,0,.12);v.t=AC.currentTime+.3}else if(v.c)cerca.delete(v.c);
 for(const v of SR.V){if(!v.c&&cerca.size&&!(v.t>AC.currentTime)){v.c=[...cerca][0];cerca.delete(v.c);v.d0=null;const pp=v.p;if(pp.positionX){pp.positionX.cancelScheduledValues(0);pp.positionX.value=v.c.x;pp.positionZ.value=v.c.y}}
  const c=v.c;if(!c)continue;const y=c.g.position.y,vv=Math.abs(c.vv||0),moto=c.tipo==='moto',kmh=vv*125,o=SR.o||[P.x,0,P.y],d=Math.hypot(c.x-o[0],c.y-o[2]);
  const vr=v.d0==null?0:(v.d0-d)/Math.max(.02,AC.currentTime-v.td);v.d0=d;v.td=AC.currentTime;v.dop=(v.dop||0)+(Math.max(-1.2,Math.min(1.2,vr))-(v.dop||0))*.4;
  const pit=(moto?1.35:c.bus||c.tipo==='furgoneta'?.72:.95)*(.42+(kmh%34)/34*.5+kmh*.005)*(1+v.dop*.11);
  SR.sitio(v.p,c.x,y,c.y);SR.a(v.b.playbackRate,Math.max(.3,pit),.1);SR.a(v.f.frequency,500+kmh*16+(c.bus?0:250),.1);SR.a(v.m.gain,(c.bus?1.25:moto?1.1:.75)*(.45+Math.min(.6,kmh/90)),.1);SR.a(v.r.gain,Math.min(.75,kmh*kmh/5200),.1);SR.a(v.g.gain,.55,.12)}}
function srLugar(){let e=0,c=0,n=0;for(let k=0;k<16;k++){const a=k/16*6.283;for(const r of[.45,1.1]){const t=cell(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r).t;n++;if(t===3)e++;if(t===2)c++}}
 SR.urb=Math.min(1,e/n*2.1+c/n*.5);SR.ver=Math.max(0,1-SR.urb*1.7-mar*.8);let g=0;for(const q of PEA)if(q.x<1e4&&Math.abs(q.x-P.x)<.45&&Math.abs(q.y-P.y)<.45)g++;SR.gen=Math.min(1,g/16)}
function srElectrico(){let e=false;for(const o of car.children)if(o.name==='teslaCaja'){e=true;break}return e}
function srTick(t,dt){if(!SR.on)return;
 if(!SR.ini){SR.ini=true;Promise.all(['motor_bajo','motor_alto','ruedas_chirrian'].map(SR.carga)).then(()=>{if(SR.B.motor_bajo&&SR.B.motor_alto&&SR.B.ruedas_chirrian)try{srMonta()}catch(e){SR.ok=false;console.warn('sonido real',e)}
   return Promise.all(SR.unos.map(SR.carga))}).then(async()=>{for(const n of['ciudad','trafico','olas','murmullo','viento','pajaros','lluvia','grillos'])await SR.carga(n)});return}
 if(!SR.ok)return;
 {const Q=window.__RADIO;SR.a(SR.bus.gain,Q&&Q.run&&Q.au&&!Q.au.paused?.5:1,.3)}
 const M=SR.M,enC=(MODO==='coche'||MODO==='motoc')&&!window.MR_ON,agua=MODO==='moto'&&!window.MR_ON,moto=agua||MODO==='motoc'||car.userData.tipo==='moto',sp=Math.min(1.7,Math.abs(P.v)),gas=!!keys.up,cab=enC&&!moto&&CAMC===3?1:0,W=TIEMPO.W,llu=W.rain||0,moj=UMO.uWet.value;
 if(MODO!==SR.mPrev){if(enC){SR.elec=!moto&&srElectrico();SR.rpm=900;SR.g=0;if(SR.mPrev&&!moto)SR.uno('puerta',.5);if(SR.mPrev&&!SR.elec)SR.uno('arranque',.42)}else if(SR.mPrev==='coche'&&MODO==='pie')SR.uno('puerta',.55);SR.mPrev=MODO}
 const con=enC||agua,q=.05;
 if(con){const r=srMotor(dt,sp,gas,moto),x=Math.max(0,Math.min(1,(r-2100)/(moto?3800:2900))),k=x*x*(3-2*x),el=SR.elec&&!moto;
  SR.a(M.b.playbackRate,Math.min(3.2,r/2616),q);SR.a(M.a.playbackRate,Math.min(2.4,r/6120*(moto?1.15:1)),q);SR.a(M.gA.gain,Math.sin(k*1.5708)*.62*(el?0:1),q);
  SR.a(M.f.frequency,(480+r*.42)*(gas?1.55:.72),.09);SR.a(M.gE.gain,el?.018+.05*sp*(gas?1.3:.8):0,.1);for(const[o,m]of M.e)SR.a(o.frequency,(150+sp*760)*m,.08);
  SR.a(M.sal.gain,el?1:(.62+(gas?.55:.12)*SR.cg+.25*sp)*(REP.on?.45:1),.07);SR.a(M.gB.gain,Math.cos(k*1.5708)*(el?0:.62),q);
  const c=cell(P.x,P.y).t,losa=c===1||c===5,s=typeof CRL!=='undefined'&&enC?CRL.sk:0;
  SR.a(M.fR.frequency,losa?330+sp*500:620+sp*900,.1);SR.a(M.gR.gain,agua?0:sp*sp*.34*(moto?.6:1),.1);SR.a(M.gL.gain,agua?0:Math.min(1,sp*2)*(losa?.42:.17),.1);SR.a(M.gH.gain,agua?sp*.1:sp*sp*(.035+.22*moj),.12);
  SR.a(M.gS.gain,s>.12?Math.min(1,s)*.62*(1-.7*moj):0,.05);SR.a(M.s.playbackRate,.82+sp*.28+(1-Math.min(1,s))*.08,.08);SR.a(M.tapa.frequency,cab?1150:12000,.15)}
 else SR.a(M.sal.gain,0,.12);
 SR.tV-=dt;if(SR.tV<=0){SR.tV=.05;srOido();srTrafico()}
 SR.tA-=dt;if(SR.tA<=0){SR.tA=.35;srLugar();const tun=!!P.tun,f=tun?.12:cab?.45:1,noc=night?1:0,heli=MODO==='heli'?1:0,alt=heli?Math.max(0,Math.min(1,(HELI.alt||pcam.position.y)/3)):0,cl=RACE.on||RACE.nav?.4:1;
  SR.a(SR.eco.gain,tun?.6:.05*SR.urb,.3);
  srAmb('ciudad',SR.urb*(1-.45*noc)*.8*f*cl*(1-alt*.6));srAmb('trafico',(SR.urb*.5+.12*(1-mar))*(1-.6*noc)*.7*f*cl*(1-alt*.5));
  srAmb('olas',Math.min(1,mar*1.5)*1.15*f*(1-alt*.7));srAmb('pajaros',SR.ver*(1-noc)*(1-llu)*.95*f*(1-alt));srAmb('grillos',(SR.ver*.8+.1)*noc*(1-llu)*.6*f*(1-alt));
  srAmb('murmullo',SR.gen*(MODO==='pie'?.75:.3)*(1-.4*noc)*f*cl);srAmb('lluvia',llu*(cab?.55:1.05)*(tun?0:1),1.2);
  srAmb('viento',(tun?0:Math.min(1,.05+.12*SR.ver+.16*mar+.35*alt+(enC&&!cab?(moto?.75:.32):.1)*sp*sp+llu*.12))*.95,.5)}
 if(MODO==='pie'||enC){SR.tG-=dt;if(SR.tG<=0){const cg=GAV.cerca??1e9;SR.tG=cg<2.5?1.5+Math.random()*4:6+Math.random()*12;if((mar>.12||cg<3)&&!night&&llu<.6&&!P.tun){const a=Math.random()*6.283,d=.25+Math.random()*.7;SR.uno('gaviota'+(1+Math.floor(Math.random()*7)),.75,.92+Math.random()*.16,[P.x+Math.cos(a)*d,.5+Math.random()*.4,P.y+Math.sin(a)*d])}}}}
// pasos: piedra en acera y calzada, grava en la arena, hojas fuera de la ciudad
SR.paso=()=>{const t=cell(P.x,P.y).t,ar=typeof HU!=='undefined'&&ORI.Z.length&&ORI.h(P.x,P.y)!==null,n=ar?'paso_grava':SR.ver>.6&&t!==2?'paso_hojas':'paso_piedra';return SR.uno(n,(n==='paso_piedra'?.3:.4)*(.8+Math.random()*.4),.9+Math.random()*.2,null,P.tun?1:0)};
SR.golpe=()=>{const k=typeof CRL!=='undefined'?CRL.fza:.5;return SR.uno(k>.6?'choque_fuerte':k>.25?'choque_medio':'choque_flojo',Math.min(1,.45+k*.7),.92+Math.random()*.16,null,1)};
// ---------- fin de sonidoreal.js
