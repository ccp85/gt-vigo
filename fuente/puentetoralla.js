// ---------- Puente de Toralla: paso libre, barandillas y salto al mar (puentetoralla.js) ----------
// · Las farolas del borde engordaban hacia dentro en choquefijo.js y cerraban el carril: sobre el tablero ya no cuentan.
// · A pie, en coche y en moto las barandillas paran de verdad: el borde es la línea que se ve, no las celdas de 3,6 m del mapa.
//   Antes, al arrimarse a ellas, el muñeco se caía al agua.
// · A pie, junto a la barandilla y mirando al mar, E (o el botón de acción) salta de cabeza: sube a la barandilla, se tira y entra nadando.
// · Nadando se pasa por debajo del puente (antes el tablero contaba como orilla y te subía a él).
// Medidas: eje entre las dos barandillas (piezas_30 de la zona samil), HW hasta su cara interior. Estado en window.__PTQ.
const PTQ={A:[-2.26,78.78],B:[1.09,82.71],HW:.055,YB:.133,on:false,px:0,py:0,sal:null};window.__PTQ=PTQ;
{const dx=PTQ.B[0]-PTQ.A[0],dy=PTQ.B[1]-PTQ.A[1];PTQ.L=Math.hypot(dx,dy);PTQ.u=[dx/PTQ.L,dy/PTQ.L]}
// s: a lo largo desde la isla · l: a lo ancho (positivo hacia el oeste)
const ptqSL=(x,y)=>{const a=x-PTQ.A[0],b=y-PTQ.A[1],u=PTQ.u;return[a*u[0]+b*u[1],b*u[0]-a*u[1]]},ptqXY=(s,l)=>[PTQ.A[0]+PTQ.u[0]*s-PTQ.u[1]*l,PTQ.A[1]+PTQ.u[1]*s+PTQ.u[0]*l];
{const f0=CHQ.val;CHQ.val=(x,z)=>{if(x>-2.4&&x<1.2&&z>78.6&&z<82.9){const[s,l]=ptqSL(x,z);if(s>0&&s<PTQ.L&&Math.abs(l)<PTQ.HW+.02)return 0}return f0(x,z)}}
// lo que para al jugador cuando va por el tablero: true barandilla, false libre, undefined lo de siempre
function ptqEn(x,y){if(!PTQ.on)return undefined;const[s,l]=ptqSL(x,y),a=Math.abs(l);if(s<0||s>PTQ.L||a>PTQ.HW+.06)return undefined;return a>PTQ.HW}
// si un empujón (tráfico) o bajarse del coche lo deja fuera, vuelve dentro
function ptqDentro(){if(!PTQ.on)return;const[s,l]=ptqSL(P.x,P.y),m=PTQ.HW-(MODO==='pie'?.013:.023);if(s>0&&s<PTQ.L&&Math.abs(l)>m&&Math.abs(l)<.35)[P.x,P.y]=ptqXY(s,Math.sign(l)*m);PTQ.px=P.x;PTQ.py=P.y}
// nadando, lo de debajo del tablero es mar
function ptqMar(x,y){const c=cell(x,y);if(c.t!==4||x<-2.4||x>1.2||y<78.6||y>82.9)return c;const[s,l]=ptqSL(x,y);return s>.2&&s<PTQ.L-.35&&Math.abs(l)<.17?{t:0,z:0}:c}
// y el fondo allí es el de los lados
function ptqFondo(B,x,y){if(cell(x,y).t!==0&&ptqMar(x,y).t===0){const s=ptqSL(x,y)[0];return Math.min(...[-.2,.2].map(l=>B.hB(...ptqXY(s,l))))}return B.hB(x,y)}
// ¿puede saltar? Junto a la barandilla, mirando al mar y con agua debajo. Devuelve [s, lado]
function ptqBorde(){if(!PTQ.on||PTQ.sal||MODO!=='pie'||BUC.on||REP.on||P.tun||P.ferry)return null;const[s,l]=ptqSL(P.x,P.y),k=Math.sign(l)||1;if(s<.25||s>PTQ.L-.4||Math.abs(l)<PTQ.HW-.026)return null;
 if((-Math.cos(P.a)*PTQ.u[1]-Math.sin(P.a)*PTQ.u[0])*k<.35)return null;for(const d of[.17,.21,.26])if(cell(...ptqXY(s,k*(PTQ.HW+d-.03))).t!==0)return null;return[s,k]}
function ptqSalta(){const b=ptqBorde();if(!b)return false;const[s,k]=b,n=[-PTQ.u[1]*k,PTQ.u[0]*k];PTQ.sal={t:0,s,k,n,x0:P.x,y0:P.y,a0:P.a,a:Math.atan2(-n[1],n[0]),g0:P.gy??groundY(P.x,P.y),lx:P.x,ly:P.y};P.v=0;objetivo=null;document.getElementById('aviso').hidden=true;avisoT=0;return true}
function ptqPose(br,pi,rod){const u=persona.userData;if(u.brazos)u.brazos.children.forEach((b,i)=>{b.rotation.z=br;b.rotation.x=(i?-1:1)*.05;if(b.userData.codo)b.userData.codo.rotation.z=.05});
 if(u.piernas)u.piernas.children.forEach(l=>{l.rotation.z=pi;if(l.userData.rod)l.userData.rod.rotation.z=rod});if(u.tronco)u.tronco.rotation.set(0,0,0);if(u.cabeza)u.cabeza.rotation.set(0,0,0)}
function ptqFin(){PTQ.sal=null;persona.rotation.z=0;if(persona.userData.brazos)for(const b of persona.userData.brazos.children)b.rotation.x=0}
// en cada paso de updateCar: anota si va por el tablero y lleva el salto. Devuelve true mientras salta
function ptqPaso(dt){const S=PTQ.sal;
 if(!S){if(MODO!=='pie'&&MODO!=='coche'||REP.on||P.tun||P.ferry){PTQ.on=false;return false}
  const[s,l]=ptqSL(P.x,P.y),a=Math.abs(l),den=s>-.2&&s<PTQ.L+.2;if(den&&a<PTQ.HW+.005)PTQ.on=true;else if(!den||a>.35||Math.hypot(P.x-PTQ.px,P.y-PTQ.py)>.35)PTQ.on=false;ptqDentro();return false}
 if(MODO!=='pie'||Math.hypot(P.x-S.lx,P.y-S.ly)>.3){ptqFin();return false}
 S.t+=Math.min(dt,.05);const T1=.5,T2=.8,H=.083*window.ESC_PJ/2,V=.1,VY=.16,G=.42,ss=t=>t*t*(3-2*t),R0=PTQ.HW+.004,[bx,by]=ptqXY(S.s,S.k*R0);let x,y,z,inc=0;
 if(S.t<T1){const k=S.t/T1,e=ss(k);x=S.x0+(bx-S.x0)*e;y=S.y0+(by-S.y0)*e;z=S.g0+(PTQ.YB-S.g0)*e+Math.sin(k*Math.PI)*.016;ptqPose(.9*Math.sin(k*Math.PI),.9*Math.sin(k*Math.PI),-1.2*Math.sin(k*Math.PI));P.a=S.a0+Math.atan2(Math.sin(S.a-S.a0),Math.cos(S.a-S.a0))*e}
 else if(S.t<T2){const k=ss((S.t-T1)/(T2-T1));x=bx;y=by;z=PTQ.YB;P.a=S.a;inc=.3*k;ptqPose(3.05*k,0,0)}
 else{const t=S.t-T2,vy=VY-G*t,q=Math.min(1,t/.25);x=bx+S.n[0]*V*t;y=by+S.n[1]*V*t;const yc=PTQ.YB+H+VY*t-G*t*t/2;inc=.3+(Math.atan2(V,vy)-.3)*q;z=yc-H*Math.cos(inc);P.a=S.a;ptqPose(3.05,-.04,-.03);
  // el cuerpo gira por su centro
  x-=S.n[0]*H*Math.sin(inc);y-=S.n[1]*H*Math.sin(inc);
  if(yc<-.03+H*.7){ptqAgua(S,x+S.n[0]*H*Math.sin(inc),y+S.n[1]*H*Math.sin(inc));return true}}
 P.x=S.lx=x;P.y=S.ly=y;persona.position.set(x,z,y);persona.rotation.set(0,P.a,-inc);sombraPie.visible=false;estela.visible=false;
 // cámara: de lado y algo por fuera, para ver el salto entero
 const u=PTQ.u,f=Math.min(1,S.t/T2),cy=z+H*Math.cos(inc),want=new THREE.Vector3(x+u[0]*.17+S.n[0]*(.02+.1*f),Math.max(.02,cy+.045),y+u[1]*.17+S.n[1]*(.02+.1*f));pcam.position.lerp(want,1-Math.exp(-dt*5));
 look.set(x+S.n[0]*H*Math.sin(inc),cy,y+S.n[1]*H*Math.sin(inc));pcam.lookAt(look);pcam.fov=62;pcam.updateProjectionMatrix();document.getElementById('vel').firstChild.nodeValue=0;return true}
// entrada en el agua: se sigue nadando, hundido por el impulso
function ptqAgua(S,x,y){ptqFin();PTQ.on=false;P.a=S.a;nadoEntra(x,y);const B=BUC;P.v=.1;try{nadoMundo()}catch(e){console.warn('puentetoralla',e)}P.z=B.WY-.034;P.vz=-.2;
 try{naPool().visible=true;naSalpica(x,B.WY+.003,y,window.LITE?24:55,2.1)}catch(e){}try{if(AC&&soundOn){const t=AC.currentTime;sfxRuido(t,.5,900,.6,.3);sfxRuido(t+.08,.9,2400,.7,.12)}}catch(e){}padVibra(.5,.7,220)}
// ---------- fin de puentetoralla.js
