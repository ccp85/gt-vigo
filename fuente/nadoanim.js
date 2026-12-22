// ---------- animación del nadador y espuma al nadar (nadoanim.js)
// En la superficie, crol: tracción bajo el agua y recobro de la mano por fuera con el codo alto, giro del cuerpo con cada brazada,
// respiración a un lado cada dos brazadas y patada de seis tiempos con los pies en punta. Quieto en la superficie, "pedaleo"
// (brazos remando a los lados y piernas en batidora, con la cabeza fuera). Bajo el agua, braza. Las tres se mezclan suavemente.
// Espuma: salpicaduras al entrar y salir las manos del agua, gotas que caen de la mano, espuma blanca de la patada y a los lados
// del cuerpo al avanzar, chapuzón al meterse en el mar, al bucear y al salir a la superficie, y burbujas al respirar bajo el agua.
// window.__NADOANIM_OFF=true vuelve a la animación anterior (lo mete edit_nadoanim.py, en las siete páginas).
const NA={N:0,i:0,P:null,M:null};
const NA_V=new THREE.Vector3(),NA_M=new THREE.Matrix4(),NA_S=new THREE.Vector3(),NA_QF=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),NA_SP=.083/1.8;
const naR=a=>(Math.random()-.5)*a,naSS=x=>x<=0?0:x>=1?1:x*x*(3-2*x),naAng=d=>Math.atan2(Math.sin(d),Math.cos(d));
function naPool(){if(NA.M)return NA.M;const lt=!!window.LITE;NA.N=lt?150:340;
 const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,3,32,32,31);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
 for(let i=0;i<30;i++){g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(8+Math.random()*48,8+Math.random()*48,1+Math.random()*4,0,7);g.fill()}   // huecos: espuma con burbujas
 const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),NA.N);
 m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NA.N*3),3);m.frustumCulled=false;m.renderOrder=5;m.userData.submarino=true;   // se ve también bajo el agua (burbujas)
 NA.P=[];for(let i=0;i<NA.N;i++){NA.P.push({k:0,t:9,L:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,b:0,ph:0,off:0});NA_M.makeScale(0,0,0);m.setMatrixAt(i,NA_M)}
 scene.add(m);NA.M=m;return m}
// k: 0 espuma plana sobre el agua · 1 gota (cae y se apaga al tocar el agua) · 2 burbuja (sube y revienta en la superficie)
function naSpawn(k,x,y,z,vx,vy,vz,r,L,b){const d=NA.P[NA.i=(NA.i+1)%NA.N];d.k=k;d.t=0;d.L=L;d.x=x;d.y=y;d.z=z;d.vx=vx;d.vy=vy;d.vz=vz;d.r=r;d.b=b;d.ph=Math.random()*6.3;d.off=0}
function naSalpica(x,y,z,n,f){for(let k=0;k<n;k++){const a=Math.random()*6.2832,h=(.006+Math.random()*.02)*f;
  naSpawn(1,x+Math.cos(a)*.003,y+.001,z+Math.sin(a)*.003,Math.cos(a)*h,(.03+Math.random()*.05)*f,Math.sin(a)*h,.0011+Math.random()*.0016,3,.8)}
 for(let k=0;k<Math.ceil(n/2);k++){const a=Math.random()*6.2832;naSpawn(0,x+naR(.01),y,z+naR(.01),Math.cos(a)*.012*f,0,Math.sin(a)*.012*f,.004+Math.random()*.005,1+Math.random()*.8,.6)}}
function naTick(dt,SY){const M=NA.M,q=pcam.quaternion,ol=(x,z)=>NA.ola?mvH(x,z):0;
 for(let i=0;i<NA.N;i++){const d=NA.P[i];
  if(d.t>=d.L){if(!d.off){NA_M.makeScale(0,0,0);M.setMatrixAt(i,NA_M);d.off=1}continue}
  d.t+=dt;const k=Math.min(1,d.t/d.L);let c,r;
  if(d.k===0){d.x+=d.vx*dt;d.z+=d.vz*dt;const fr=Math.exp(-dt*1.6);d.vx*=fr;d.vz*=fr;r=d.r*(1+k*1.2);c=d.b*(1-k)*(1-k);NA_M.compose(NA_V.set(d.x,SY+ol(d.x,d.z)+.0006,d.z),NA_QF,NA_S.set(r,r,r))}
  else if(d.k===1){d.vy-=.5*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;
   if(d.y<SY&&d.vy<0){d.t=d.L;if(Math.random()<.35)naSpawn(0,d.x,SY,d.z,0,0,0,d.r*1.8,.6,.35);i--;continue}
   r=d.r;c=d.b*(1-k*.5);NA_M.compose(NA_V.set(d.x,d.y+ol(d.x,d.z),d.z),q,NA_S.set(r,r,r))}
  else{d.vy+=(.06-d.vy)*Math.min(1,dt*2);d.y+=d.vy*dt;d.x+=Math.sin(d.t*11+d.ph)*.006*dt;d.z+=Math.cos(d.t*9+d.ph)*.006*dt;
   if(d.y>SY-.002){d.t=d.L;i--;continue}r=d.r*(1+k*.6);c=d.b*(1-k*.4);NA_M.compose(NA_V.set(d.x,d.y,d.z),q,NA_S.set(r,r,r))}
  M.setMatrixAt(i,NA_M);M.instanceColor.setXYZ(i,c*.93,c*.97,c)}
 M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true}
function nadoAnimFin(){if(!NA.M)return;NA.M.visible=false;for(const d of NA.P){d.t=d.L=9;d.off=0}}
// braza: claves [u, flexión del hombro, abducción, codo] y piernas [u, cadera, abducción, rodilla, pie]
const NA_BB=[[0,3,.05,.05],[.15,3,.15,.1],[.45,1.9,.85,.6],[.6,1.3,.15,1.9],[.82,3,.05,.15],[1,3,.05,.05]],
 NA_BP=[[0,0,.05,-.05,-1],[.45,0,.05,-.1,-1],[.62,.4,.3,-2,.1],[.78,-.05,.45,-.3,-.2],[.9,0,.08,-.05,-1],[1,0,.05,-.05,-1]];
function naClave(K,u){for(let j=1;j<K.length;j++)if(u<=K[j][0]){const a=K[j-1],b=K[j],t=naSS((u-a[0])/(b[0]-a[0]));return a.map((v,n)=>v+(b[n]-v)*t).slice(1)}return K[K.length-1].slice(1)}
function naCrol(u){if(u<.62){const a=u/.62;return[Math.PI-Math.PI*naSS(a),.08*Math.sin(Math.PI*a),.25+.8*Math.sin(Math.PI*a)]}const r=(u-.62)/.38;return[-Math.PI*naSS(r),.5*Math.sin(Math.PI*r),.25+1.15*Math.sin(Math.PI*r)]}
function nadoAnim(dt,B,N_,bajo,tnow,sup){dt=Math.min(dt,.05);naPool();NA.M.visible=true;const lt=!!window.LITE;
 let A=N_.userData.na;
 if(!A){let f=N_.userData.f;
  if(f.userData.brazos){const piv=new THREE.Group();piv.position.copy(f.position);piv.rotation.copy(f.rotation);f.position.set(0,0,0);f.rotation.set(0,0,0);N_.remove(f);piv.add(f);N_.add(piv);   // figura de la misión: pivote propio para poder girarla sobre su eje
   piv.userData.br=f.userData.br||f.userData.brazos.children;piv.userData.pi=f.userData.pi||f.userData.piernas.children;N_.userData.f=f=piv}
  const p=f.children.find(c=>c.userData&&c.userData.brazos);if(!p)throw new Error('sin figura');
  const br=p.userData.brazos.children,pl=p.userData.piernas.children;
  p.position.y=-.0325*p.scale.y;   // el eje, en el centro del cuerpo
  A=N_.userData.na={piv:f,p,br,pl,cod:br.map(b=>b.userData.codo),rod:pl.map(l=>l.userData.rod),pie:pl.map(l=>l.userData.rod?l.userData.rod.children.find(c=>c.isGroup):null),
   tr:p.userData.tronco,cab:p.userData.cabeza,y0:f.position.y,uc:0,ut:0,ub:0,wB:bajo?1:0,wS:0,hy:[9,9],cd:[0,0],acc:0,bub:.6,pb:bajo,ini:!!B.libre&&!bajo}}
 const v=Math.abs(P.v),spd=Math.min(1,v/(B.pisc?.1:.2)),SY=B.sy!=null?B.sy+.0004:(B.WY!=null?B.WY:-.03)+.003,alza=typeof npAltura==='function'?npAltura(B,N_,sup):0,gi=P.giro||0,sp=typeof NP!=='undefined'&&NP.v&&NP.v.spr?1:0;NA.ola=!B.pisc&&B.sy!=null&&!bajo&&typeof mvH==='function';
 A.wB+=((bajo?1:0)-A.wB)*Math.min(1,dt*4);A.wS+=(Math.min(1,Math.max(0,(v-.01)/(B.pisc?.03:.06)))-A.wS)*Math.min(1,dt*3);
 const wB=A.wB,wS=A.wS,T2=6.2832;
 A.uc=(A.uc+dt*(.4+.3*spd+.45*sp))%1;A.ut=(A.ut+dt*.85)%1;A.ub=(A.ub+dt*(.3+.45*Math.min(1,v/(B.pisc?.1:.2))))%1;
 // ---- crol
 const uc=A.uc,ph=T2*uc*3,ar=[],pi=[];
 for(let i=0;i<2;i++){ar.push(naCrol((uc+i*.5)%1));const o=ph+i*Math.PI;pi.push([.28*Math.sin(o)*(.5+.5*wS),.05,-(.15+.35*(.5+.5*Math.sin(o+1.3))),-1.15])}
 const roll=-.5*Math.cos(T2*(uc-.31))*(.45+.55*spd),bre=uc>.18&&uc<.52?Math.sin(Math.PI*(uc-.18)/.34):0;
 let inc=-1.45,rl=(roll+gi*.3)*wS,hy=(roll*.4-.75*bre)*wS,hp=0,tw=roll*.3*wS,dy=.002+.0008*Math.sin(T2*uc*2);
 // ---- pedaleo quieto (se mezcla según lo despacio que vayas)
 const k1=1-wS;if(k1>.001){const ut=A.ut;
  for(let i=0;i<2;i++){const o=T2*ut+i*Math.PI,a=[.75+.35*Math.sin(o),1.15,.7+.25*Math.sin(o+1)],l=[.55+.25*Math.sin(o*1.2),.3,-1.25-.35*Math.sin(o*1.2+1.5),-.35];
   ar[i]=[ar[i][0]+naAng(a[0]-ar[i][0])*k1,...ar[i].slice(1).map((x,n)=>x+(a[n+1]-x)*k1)];pi[i]=pi[i].map((x,n)=>x+(l[n]-x)*k1)}
  inc+=(-.32-inc)*k1;hp+=(.3-hp)*k1;dy+=(-.0172+.0014*Math.sin(T2*ut*2)-dy)*k1}
 // ---- braza bajo el agua
 if(wB>.001){const ub=A.ub,a=naClave(NA_BB,ub),l=naClave(NA_BP,ub);
  for(let i=0;i<2;i++){ar[i]=[ar[i][0]+naAng(a[0]-ar[i][0])*wB,ar[i][1]+(a[1]-ar[i][1])*wB,ar[i][2]+(a[2]-ar[i][2])*wB];pi[i]=pi[i].map((x,n)=>x+(l[n]-x)*wB)}
  const iu=-Math.PI/2+Math.max(-1.25,Math.min(1.05,Math.atan2(P.vz,Math.max(v,.05))));inc+=(iu-inc)*wB;rl=rl*(1-wB)+gi*.55*wB;hy*=1-wB;tw*=1-wB;hp+=(.5-hp)*wB;dy*=1-wB}
 // ---- aplicar
 A.piv.rotation.z+=(inc-A.piv.rotation.z)*Math.min(1,dt*8);A.p.rotation.y=rl;
 for(let i=0;i<2;i++){const s=i?1:-1,b=A.br[i];b.rotation.z=ar[i][0];b.rotation.x=-s*(.07+ar[i][1]);if(A.cod[i])A.cod[i].rotation.z=ar[i][2];
  const L=A.pl[i];L.rotation.z=pi[i][0];L.rotation.x=-s*pi[i][1];if(A.rod[i])A.rod[i].rotation.z=pi[i][2];if(A.pie[i])A.pie[i].rotation.z=pi[i][3]}
 if(A.tr){A.tr.rotation.set(0,tw,0);A.tr.scale.y=1}if(A.cab){A.cab.rotation.y=hy;A.cab.rotation.z=hp}
 N_.position.set(P.x,P.z+dy+alza,P.y);N_.rotation.set(0,P.a,0);N_.updateMatrixWorld(true);
 // ---- espuma
 const sup_=!bajo&&wB<.5;
 if(A.ini){A.ini=false;naSalpica(P.x,SY,P.y,lt?10:22,1.1)}
 if(A.pb!==bajo){A.pb=bajo;if(A.cab){A.cab.localToWorld(NA_V.set(0,.1*NA_SP,0));naSalpica(NA_V.x,SY,NA_V.z,bajo?(lt?4:7):(lt?6:12),bajo?.5:.8)}}
 for(let i=0;i<2;i++){const c=A.cod[i];if(!c)continue;c.localToWorld(NA_V.set(0,-.29*NA_SP,0));const y=NA_V.y,py=A.hy[i];A.cd[i]-=dt;
  if(sup_&&py<5){
   if(py>SY&&y<=SY&&A.cd[i]<=0){naSalpica(NA_V.x,SY,NA_V.z,Math.round((lt?3:6)*(.5+.6*spd)),.5+.6*spd);A.cd[i]=.15}       // la mano entra
   else if(py<=SY&&y>SY&&A.cd[i]<=0){naSalpica(NA_V.x,SY,NA_V.z,lt?2:3,.35);A.cd[i]=.12}                                     // la mano sale
   else if(y>SY+.004&&Math.random()<dt*(lt?6:14))naSpawn(1,NA_V.x,y,NA_V.z,naR(.01),-.005,naR(.01),.0009+Math.random()*.0008,2,.7);   // gotas en el recobro
   if(k1>.5&&y<SY&&y>SY-.014&&Math.random()<dt*5)naSpawn(0,NA_V.x,SY,NA_V.z,naR(.02),0,naR(.02),.003+Math.random()*.002,1.1,.35)}  // remando quieto
  A.hy[i]=y}
 if(sup_&&wS>.3)for(let i=0;i<2;i++){const pe=A.pie[i];if(!pe)continue;pe.localToWorld(NA_V.set(.1*NA_SP,-.03*NA_SP,0));   // patada: agua blanca detrás
  if(NA_V.y>SY-.008&&Math.random()<dt*(lt?9:20)*(.3+spd))naSpawn(0,NA_V.x+naR(.006),SY,NA_V.z+naR(.006),naR(.01),0,naR(.01),.003+Math.random()*.003,.9+Math.random()*.7,.55);
  if(NA_V.y>SY&&Math.random()<dt*(lt?3:7)*spd)naSpawn(1,NA_V.x,SY+.001,NA_V.z,naR(.015),.02+Math.random()*.03,naR(.015),.001+Math.random()*.0008,2,.7)}
 if(sup_&&spd>.08&&A.cab){A.acc+=dt*(lt?9:20)*spd;A.cab.localToWorld(NA_V.set(0,.06*NA_SP,0));const fx=Math.cos(P.a),fz=-Math.sin(P.a);   // espuma a los lados del cuerpo
  while(A.acc>1){A.acc--;const sd=Math.random()<.5?1:-1,bk=Math.random()*.03;
   naSpawn(0,NA_V.x-fx*bk-fz*sd*.006,SY,NA_V.z-fz*bk+fx*sd*.006,-fz*sd*.02*spd-fx*.008,0,fx*sd*.02*spd-fz*.008,.003+Math.random()*.003,1+Math.random()*.9,.34)}}
 if(bajo&&A.cab){A.bub-=dt;if(A.bub<=0){A.bub=1.1+Math.random()*1.2;A.cab.localToWorld(NA_V.set(.09*NA_SP,.1*NA_SP,0));   // burbujas al soltar el aire
  for(let k=0;k<(lt?3:6);k++)naSpawn(2,NA_V.x+naR(.002),NA_V.y-k*.0015,NA_V.z+naR(.002),0,.02+Math.random()*.02,0,.0008+Math.random()*.0012,6,.55)}}
 naTick(dt,SY)}
// ---------- fin de nadoanim.js
