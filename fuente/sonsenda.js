// ---------- Sonido de la Senda do Lagares (sonsenda.js) ----------
// El agua, sintetizada; los pájaros, grabaciones de verdad (sonidos/aves.mp3, con sus créditos), en bici, a pie y en el minijuego. El juego trataba el río como si fuera playa: sonaban olas y gaviotas en Sárdoma.
//  · RÍO: suena desde el punto de agua más cercano. Arroyo de piedras donde hay pendiente (Lavadores, Cova da Serpe) y río manso en el llano. Son miles de
//    burbujas (un tono que sube y se apaga, como al formarse una burbuja de verdad) sobre un fondo de ruido filtrado.
//  · CASCADAS: la cortina de Cova da Serpe y la fervenza de Barreiro, cada una desde su sitio, cada vez más fuertes al acercarse.
//  · PÁJAROS por tramos, desde los árboles de alrededor: carbonero, petirrojo, mirlo, chochín y pinzón en la ribera; ruiseñor bastardo, buitrón, ánades y la
//    garza que protesta al levantar el vuelo en la xunqueira, con el viento en el carrizo. De noche, cárabo en la ribera y ranas en la xunqueira.
// Las olas, las gaviotas y el «no hay verde» del mar se apagan con ssdMar. ?sonsenda=0 lo quita; estado en __SSD.
const SSD={off:/[?&]sonsenda=0/.test(location.search),B:{},L:{},d:9,s:0,tp:2,tw:0,v:0,ok:0,n:{}};window.__SSD=SSD;
const ssdS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// cuánto mar hay de verdad: nada junto a la senda, y vuelve poco a poco hacia la desembocadura
function ssdMar(){return SSD.off||!SSD.ok?1:1-(1-ssdS(1.1,2.6,SSD.d))*(1-.45*ssdS(147,152,SSD.s))}
// junto al río, la ciudad y el tráfico se oyen de lejos; y la radio del coche no suena yendo en bici
function ssdRib(){return SSD.off||!SSD.ok?1:1-.6*(1-ssdS(.6,1.8,SSD.d))}
const ssdBici=()=>!SSD.off&&(LGR.on||MODO==='bici');
// ---- los bucles, hechos a trozos para no parar el juego
async function ssdHace(nom,seg,f){const R=AC.sampleRate,n=Math.round(R*seg),b=AC.createBuffer(2,n,R),X=[b.getChannelData(0),b.getChannelData(1)],cede=()=>new Promise(r=>setTimeout(r,0));await f(X,n,R,cede);let q=0;for(const d of X)for(let i=0;i<n;i+=7)q+=d[i]*d[i];const k=.1/Math.sqrt(q/(2*n/7)||1);for(const d of X)for(let i=0;i<n;i++)d[i]=Math.max(-.95,Math.min(.95,d[i]*k));SSD.B[nom]=b;await cede()}
// ruido que se repite sin costura: se filtra dos vueltas y se queda la segunda
function ssdRuido(d,n,lp,hp,v,am){const w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=Math.random()*2-1;let a=0,a2=0,h=0;for(let k=0;k<2;k++)for(let i=0;i<n;i++){a+=(w[i]-a)*lp;a2+=(a-a2)*lp;h+=(a2-h)*hp;if(k)d[i]+=(a2-h)*v*(am?am(i/n):1)}}
function ssdBurb(X,n,R,t,f,v,dec,sube){const p=Math.random(),l=Math.sqrt(1-p),r=Math.sqrt(p),N=Math.min(n,Math.floor(R*dec*5)),i0=Math.floor(t*n);let ph=0;for(let i=0;i<N;i++){const u=i/R;ph+=6.28318*f*(1+sube*u/dec*.2)/R;const s=Math.sin(ph)*Math.exp(-u/dec)*Math.min(1,i/24)*v,j=(i0+i)%n;X[0][j]+=s*l;X[1][j]+=s*r}}
async function ssdBucles(){const LT=!!window.LITE,pot=()=>Math.pow(Math.random(),2.2);
 await ssdHace('rio',LT?6:11,async(X,n,R,c)=>{for(const d of X)ssdRuido(d,n,.10,.012,.55,u=>.75+.25*Math.sin(6.283*(3*u+Math.random()*.0001))+.12*Math.sin(6.283*7*u));const K=Math.round(n/R*70);for(let k=0;k<K;k++){ssdBurb(X,n,R,Math.random(),240+900*Math.random()*Math.random(),.05+.16*pot(),.012+.03*Math.random(),.6+Math.random());if(k%90===0)await c()}});
 await ssdHace('arroyo',LT?6:11,async(X,n,R,c)=>{for(const d of X)ssdRuido(d,n,.30,.05,.42,u=>.85+.15*Math.sin(6.283*5*u));const K=Math.round(n/R*260);for(let k=0;k<K;k++){ssdBurb(X,n,R,Math.random(),420+2300*Math.pow(Math.random(),1.7),.05+.22*pot(),.005+.017*Math.random(),.5+1.2*Math.random());if(k%120===0)await c()}});
 await ssdHace('cascada',LT?4:7,async(X,n,R,c)=>{for(const d of X){ssdRuido(d,n,.75,.02,.55,u=>.9+.1*Math.sin(6.283*9*u));ssdRuido(d,n,.05,.004,2.2);await c()}const K=Math.round(n/R*320);for(let k=0;k<K;k++){ssdBurb(X,n,R,Math.random(),900+3600*Math.random(),.04+.16*pot(),.0025+.006*Math.random(),.3);if(k%200===0)await c()}});
 await ssdHace('carrizo',LT?5:9,async(X,n,R,c)=>{for(const d of X){const a=Math.random()*6.28;ssdRuido(d,n,.85,.42,1,u=>.35+.3*Math.pow(.5+.5*Math.sin(6.283*2*u+a),2)+.35*Math.pow(.5+.5*Math.sin(6.283*5*u+a*2),3));await c()}});
 SSD.ok=1;ssdCarga()}
// ---- fuentes
const ssdBus=()=>SR.ok&&SR.bus?SR.bus:master;
function ssdCapa(n,ref){let q=SSD.L[n];if(q)return q;if(!SSD.B[n])return null;const g=AC.createGain();g.gain.value=0;const s=AC.createBufferSource();s.buffer=SSD.B[n];s.loop=true;s.connect(g);q=SSD.L[n]={g,s,p:null};if(ref){q.p=SR.panea(ssdBus(),ref);g.connect(q.p)}else g.connect(ssdBus());s.start(0,Math.random()*SSD.B[n].duration);return q}
function ssdPon(n,v,ref,x,y,z,k=.35){if(v<.002&&!SSD.L[n])return;const q=ssdCapa(n,ref);if(!q)return;SR.a(q.g.gain,v,k);if(q.p&&x!=null&&v>.002)SR.sitio(q.p,x,y,z)}
// ---- pájaros: cada nota es un silbido con su curva; [cuándo, cuánto, tono inicial, tono final, fuerza, vibrato Hz, hondura]
function ssdCanto(N,vol,sitio,tipo='sine'){const t0=AC.currentTime+.03,sal=AC.createGain();sal.gain.value=vol;let p=null;if(sitio){p=SR.panea(ssdBus(),.55);if(p.positionX){p.positionX.value=sitio[0];p.positionY.value=sitio[1];p.positionZ.value=sitio[2]}else p.setPosition(...sitio);sal.connect(p)}else sal.connect(ssdBus());
 let fin=0;for(const[t,d,f0,f1,v=1,vb=0,ho=0]of N){const o=AC.createOscillator(),g=AC.createGain(),a=t0+t;o.type=tipo;o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+d);if(vb){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=vb;lg.gain.value=ho;l.connect(lg);lg.connect(o.frequency);l.start(a);l.stop(a+d+.03)}
  g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.014,d*.3));g.gain.setValueAtTime(v,a+d*.55);g.gain.linearRampToValueAtTime(0,a+d);o.connect(g);g.connect(sal);o.start(a);o.stop(a+d+.03);fin=Math.max(fin,t+d)}
 setTimeout(()=>{try{sal.disconnect();p&&p.disconnect()}catch(e){}},(fin+1)*1000)}
const ssdR=(a,b)=>a+Math.random()*(b-a);
const SSD_AVE={
 carbonero(){const N=[],h=ssdR(.94,1.06),n=3+Math.floor(Math.random()*4);for(let i=0;i<n;i++)N.push([i*.34,.11,4300*h,4150*h,.9],[i*.34+.15,.13,3250*h,3180*h,1]);return[N,.050]},
 petirrojo(){const N=[];let t=0;for(let i=0;i<9+Math.random()*7;i++){const f=ssdR(2600,6400),d=ssdR(.04,.17);N.push([t,d,f,f*ssdR(.7,1.35),ssdR(.4,1),Math.random()<.4?ssdR(24,46):0,ssdR(150,520)]);t+=d+ssdR(.015,.08)}return[N,.036]},
 mirlo(){const N=[];let t=0;for(let i=0;i<4+Math.random()*3;i++){const f=ssdR(1600,2700),d=ssdR(.13,.32);N.push([t,d,f,f*ssdR(.82,1.2),1,ssdR(5,9),ssdR(20,70)]);t+=d+ssdR(.03,.08)}for(let i=0;i<4;i++){const f=ssdR(4200,6800);N.push([t,.035,f,f*ssdR(.7,1.3),.32]);t+=.045}return[N,.062]},
 chochin(){const N=[];let t=0;for(let i=0;i<7;i++){const f=ssdR(4300,6300);N.push([t,.05,f,f*ssdR(.75,1.2),.8]);t+=.075}for(let i=0;i<16;i++){N.push([t,.026,5300,4500,.9]);t+=.036}for(let i=0;i<4;i++){const f=ssdR(4500,6000);N.push([t,.05,f,f*.8,.8]);t+=.08}return[N,.040]},
 pinzon(){const N=[];let t=0;for(let i=0;i<11;i++){const u=i/11;N.push([t,.055,5200-1900*u,3900-1500*u,.7+.3*u]);t+=.125-.055*u}N.push([t,.09,2700,4700,1],[t+.1,.16,4600,2300,1]);return[N,.046]},
 bastardo(){const N=[[0,.06,2900,3400,.7]];let t=.24;for(let i=0;i<7+Math.random()*3;i++){const f=i%2?3000:4000;N.push([t,.075,f*1.12,f*.88,1],[t+.02,.05,f*1.6,f*1.3,.35]);t+=.125}return[N,.085]},
 buitron(){const N=[];for(let i=0;i<5+Math.random()*4;i++)N.push([i*.52,.07,6900,5300,.9]);return[N,.030]},
 anade(){const N=[];let t=0;for(let i=0;i<3+Math.random()*5;i++){const k=1-i*.05;N.push([t,.13,390*k,250*k,Math.max(.35,1-i*.1),62,90]);t+=.2}return[N,.045,'sawtooth']},
 garza(){const N=[];for(let i=0;i<1+Math.random()*2;i++)N.push([i*.55,.34,330,205,1,88,170]);return[N,.085,'sawtooth']},
 carabo(){return[[[0,.62,760,690,1],[1.9,.10,700,760,.5],[2.15,1.15,740,660,1,9,34]],.060]},
 rana(){const N=[];let t=0;for(let i=0;i<4+Math.random()*7;i++){N.push([t,.16,1250,1050,ssdR(.5,1),46,420]);t+=ssdR(.23,.3)}return[N,.030]}};
// ---- grabaciones de verdad: [inicio, duración] de cada canto dentro de sonidos/aves.mp3 (lo escribe herramientas/aves_hornear.py)
const SSD_TR={carbonero:[[0.3,2.6],[3.15,4.16],[7.56,4.88],[12.69,4.22]],petirrojo:[[17.16,2.66],[20.07,2.14],[22.46,2.84],[25.55,1.54],[27.34,2.32]],mirlo:[[29.91,2.4],[32.56,2.5],[35.31,2.1],[37.66,1.56],[39.47,1.84]],chochin:[[41.56,5.9],[47.71,5.24],[53.2,5.66]],pinzon:[[59.11,3.02],[62.38,3.02],[65.65,4.3],[70.2,3.1]],bastardo:[[73.55,3.56],[77.36,2.94]],buitron:[[80.55,7.06],[87.86,5.06],[93.17,3.36]],anade:[[96.78,3.26],[100.29,4.56]],garza:[[105.1,1.16],[106.51,1.56]],carabo:[[108.32,3.06],[111.63,3.36]],rana:[[115.24,0.96],[116.45,1.86]]};
const SSD_VO={carbonero:.28,petirrojo:.22,mirlo:.35,chochin:.23,pinzon:.27,bastardo:.45,buitron:.18,anade:.26,garza:.46,carabo:.36,rana:.18};
// se descodifica a menos muestras para gastar poca memoria (la mitad en el móvil)
function ssdCarga(){if(SSD.pide||/[?&]avesint/.test(location.search))return;SSD.pide=1;fetch('sonidos/aves.mp3').then(r=>{if(!r.ok)throw new Error('aves '+r.status);return r.arrayBuffer()}).then(b=>{let C=AC;try{C=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,window.LITE?22050:32000)}catch(e){}return new Promise((si,no)=>C.decodeAudioData(b,si,no))}).then(b=>{SSD.av=b}).catch(e=>{SSD.erA=String(e);console.warn('aves',e)})}
function ssdTrozo(n,vol,sitio){const L=SSD_TR[n],u=SSD.ul||(SSD.ul={});let i=Math.floor(Math.random()*L.length);if(i===u[n])i=(i+1)%L.length;u[n]=i;const[t,d]=L[i],s=AC.createBufferSource(),g=AC.createGain(),q=ssdR(.97,1.04);s.buffer=SSD.av;s.playbackRate.value=q;g.gain.value=vol;s.connect(g);let p=null;
 if(sitio){p=SR.panea(ssdBus(),.55);if(p.positionX){p.positionX.value=sitio[0];p.positionY.value=sitio[1];p.positionZ.value=sitio[2]}else p.setPosition(...sitio);g.connect(p)}else g.connect(ssdBus());s.onended=()=>{try{g.disconnect();p&&p.disconnect()}catch(e){}};s.start(0,t,d);return d/q}
// canta; devuelve cuánto dura. Si la grabación no ha llegado, el canto sintetizado
function ssdAve(n,sitio,k=1){if(SSD.av&&SSD_TR[n]){SSD.n[n]=(SSD.n[n]||0)+1;SSD.real=(SSD.real||0)+1;return ssdTrozo(n,SSD_VO[n]*k,sitio)}const[N,v,ti]=SSD_AVE[n]();SSD.n[n]=(SSD.n[n]||0)+1;ssdCanto(N,v*k*1.3,sitio,ti||'sine');return 1}
// ---- cada 0,2 s: dónde está el agua, cuánto corre y qué canta
function ssdTick(){if(SSD.off||!AC||!master||!NB||!soundOn||!driving||typeof MAPA==='undefined'||!MAPA)return;const D=LGR.D;if(!D)return;
 const ahora=AC.currentTime,X=P.x,Y=P.y;{let b=1e9,bi=0;const ce=SSD.i!=null&&SSD.d<1.5,a=ce?Math.max(0,SSD.i-50):0,z=ce?Math.min(D.n,SSD.i+50):D.n,pa=ce?1:12;for(let i=a;i<z;i+=pa){const d=(D.X[i]-X)**2+(D.Z[i]-Y)**2;if(d<b){b=d;bi=i}}SSD.i=bi;SSD.d=Math.sqrt(b);SSD.s=bi*D.p}
 if(SSD.d>7)return;if(!SSD.ok){if(!SSD.haz){SSD.haz=1;ssdBucles().catch(e=>{SSD.err=String(e);console.warn('sonsenda',e)})}return}
 const o=SR.o||[X,lgrAt(SSD.s).y+.08,Y],cab=(MODO==='coche'||MODO==='motoc')&&CAMC===3?.4:1,heli=MODO==='heli'?.15:1,f=(P.tun?0:cab*heli)*(LGR.pausa?.35:1),s=SSD.s,pr=1-ssdS(1.4,3.2,SSD.d);
 // el agua más cercana, mirando en redondo
 if(--SSD.tw<=0){SSD.tw=2;let m=null;for(let r=.04;r<1.25&&!m;r+=.05){let sx=0,sz=0,n=0;for(let k=0;k<20;k++){const a=k/20*6.283,x=X+Math.cos(a)*r,z=Y+Math.sin(a)*r;if(cell(x,z).t===0){sx+=x;sz+=z;n++}}if(n)m=[sx/n,sz/n,r]}SSD.w=m}
 const w=SSD.w,i=SSD.i,c=Math.abs(D.Y[Math.min(D.n-1,i+30)]-D.Y[Math.max(0,i-30)])/(60*D.p),piedra=Math.max(ssdS(.014,.05,c),s<42?.45:0),hay=w?pr:0,tapa=1-.45*(1-ssdS(.4,1.6,SSD.dc??9)),y0=D.Y[i]-.02;
 if(w||SSD.L.rio){const x=w?w[0]:X,z=w?w[1]:Y;ssdPon('arroyo',hay*tapa*(.25+.75*piedra)*.68*f*(s>100?.35:1),.2,x,y0,z);ssdPon('rio',hay*tapa*(1-.6*piedra)*.44*f,.22,x,y0,z)}
 // cascadas
 if(!SSD.cs){const H=typeof SFO!=='undefined'&&SFO.D&&SFO.D.h;if(H||(typeof SFO!=='undefined'&&(SFO.off||SFO.listo))){SSD.cs=[];if(H){SSD.cs.push(H.serpe.map(q=>[q[3],q[2]+.03,q[4]]),[[H.barreiro[0],H.barreiro[2]+.03,H.barreiro[1]]])}else if(D.fv){const q=lgrEn(D.fv[0],D.fv[1]*D.fv[2]);SSD.cs.push([[q[0],q[1]+.05,q[2]]])}}}
 if(SSD.cs){let b=null,bd=1e9;SSD.cs.forEach((L,k)=>{for(const q of L){const d=Math.hypot(q[0]-X,q[2]-Y);if(d<bd){bd=d;b=[q,k]}}});if(b){SSD.dc=bd;ssdPon('cascada',(1-ssdS(2.2,4.2,bd))*(b[1]?2:3)*f,.3,...b[0],.25)}}
 const xun=ssdS(144,146,s)*pr,noc=!!night,llu=(typeof TIEMPO!=='undefined'&&TIEMPO.W&&TIEMPO.W.rain)||0;ssdPon('carrizo',xun*.16*f,0);
 // la garza que se levanta
 if(typeof XQ!=='undefined'&&XQ.ga)for(const g of XQ.ga){if(g.f&&!g.son){const q=g.g.position;if(Math.hypot(q.x-X,q.z-Y)<2)ssdAve('garza',[q.x,q.y,q.z])}g.son=g.f}
 if(ahora<SSD.tp||f<.2||pr<.3||llu>.55)return;
 const a=Math.random()*6.283,r=ssdR(.35,1.5),lug=[X+Math.cos(a)*r,o[1]+ssdR(.03,.25),Y+Math.sin(a)*r],el=L=>L[Math.floor(Math.random()*L.length)],mo=RACE&&RACE.on;if(mo)return;
 if(noc){if(xun>.5){ssdAve('rana',[lug[0],o[1]-.06,lug[2]]);SSD.tp=ahora+ssdR(.5,1.8)}else{SSD.tp=ahora+ssdAve('carabo',lug,f)+ssdR(9,24)}return}
 if(xun>.5){let du=1;const q=Math.random();if(q<.3&&typeof XQ!=='undefined'&&XQ.pa&&XQ.pa.length){const d=XQ.pa.slice().sort((a,b)=>Math.hypot(a.x-X,a.z-Y)-Math.hypot(b.x-X,b.z-Y))[Math.floor(Math.random()*3)];du=ssdAve('anade',d?[d.x,d.y+.01,d.z]:lug)}else du=ssdAve(q<.65?'bastardo':'buitron',[lug[0],o[1]-.02,lug[2]],f);SSD.tp=ahora+du*.6+ssdR(1.5,4.2)}
 else{const du=ssdAve(s<46?el(['chochin','petirrojo','chochin','mirlo','carbonero']):s<100?el(['mirlo','carbonero','pinzon','petirrojo','mirlo']):el(['carbonero','mirlo','pinzon','petirrojo']),lug,f);SSD.tp=ahora+(Math.random()<.3?ssdR(.6,1.4):du*.6+ssdR(1.2,4.5))}}
setInterval(()=>{try{ssdTick();if(SSD.ok&&SSD.d>7)for(const k in SSD.L)SR.a(SSD.L[k].g.gain,0,.5)}catch(e){if(!SSD.er2){SSD.er2=String(e);console.warn('sonsenda',e)}}},200);
// ---------- fin de sonsenda.js
