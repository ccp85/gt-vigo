// ---------- Coches aparcados en las calles del centro (aparcadoscentro.js)
// Llena las plazas en línea que pinta lineas_hornear.mjs (vigo_aparcados.json) con los modelos del tráfico, por apcCampa (aparcados.js): enteros
// solo los más cercanos y en silueta los demás. Se choca con ellos. En el móvil (LITE) no salen. ?aparcadoscentro=0 los quita; estado en window.__APN.
const APN={J:null,A:null,n:0};window.__APN=APN;
if(APC.on&&!/[?&]aparcadoscentro=0/.test(location.search))fetch('vigo_aparcados.json').then(r=>r.ok?r.json():null).then(j=>{APN.J=j}).catch(e=>console.warn('aparcados centro',e));
function apnTick(){if(!APN.J)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='centro'&&q.root.parent);if(!z)return;
 if(APN.n){if(!APN.A)APN.A=APC.AS.find(a=>a.apn)||APC.AS.find(a=>a.root===APN.r)||null;if(APN.A&&APN.A.root!==z.root)APN.A.root=z.root;return}
 const TT=['turismo','familiar','furgoneta','taxi','deportivo'],CO=[0xf1f1ee,0xb9bdc2,0x6f757c,0x1e2024,0x24466f,0xa52a24,0xd8d2c2,0x31503f],K=APN.K=new Map(),L=APN.J.map(([x,zz,y,a,pe,e,t,c])=>{const W=CM2S[TT[t]],k=Math.floor(x/.3)+','+Math.floor(zz/.3);if(!K.has(k))K.set(k,[]);K.get(k).push([x,zz,y,Math.cos(a),-Math.sin(a),W.L*e/2,W.W*e/2]);return[x,zz,y,a,0,CO[c],TT[t],pe,e]});
 APN.r=z.root;APN.n=L.length;apcCampa(L,z.root);}
// choque del coche o la moto del jugador con los aparcados (se llama en cada paso, en coche, carroza, moto o a pie): te saca y pierdes la velocidad con la que entrabas
function apnChoca(){const K=APN.K;if(!K||!APN.n||window.__CHOQUE_ON===false||APN.A&&!APN.A.root.visible)return;const i0=Math.floor(P.x/.3),j0=Math.floor(P.y/.3),mo=MODO==='pie'?.007:MODO==='motoc'?.012:.022;let gy=null;let vx=Math.cos(P.a)*P.v,vy=-Math.sin(P.a)*P.v,to=0;
 for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const l=K.get(i+','+j);if(l)for(const[x,z,y,c,s,hl,hw]of l){const rx=P.x-x,ry=P.y-z;if(Math.abs(rx)>.13||Math.abs(ry)>.13)continue;if(gy===null)gy=groundY(P.x,P.y);if(Math.abs(gy-y)>.06)continue;
   const u=rx*c+ry*s,w=-rx*s+ry*c,m=mo*.95,qu=Math.max(-hl,Math.min(hl,u)),qw=Math.max(-hw,Math.min(hw,w));let nu=u-qu,nw=w-qw,d=Math.hypot(nu,nw),sale;if(d>=m)continue;
   if(d<1e-6){const a=hl-Math.abs(u),b=hw-Math.abs(w);if(a<b){nu=u<0?-1:1;nw=0;sale=a+m}else{nu=0;nw=w<0?-1:1;sale=b+m}}else{nu/=d;nw/=d;sale=m-d}
   const nx=nu*c-nw*s,ny=nu*s+nw*c;P.x+=nx*sale;P.y+=ny*sale;const vn=vx*nx+vy*ny;if(vn<0){vx-=nx*vn*1.2;vy-=ny*vn*1.2;to=Math.max(to,-vn)}}}
 if(to){P.v=vx*Math.cos(P.a)-vy*Math.sin(P.a);const t=performance.now();if(to>.08&&MODO!=='pie'&&t-(APN.tg||0)>350){APN.tg=t;golpe();padVibra(Math.min(1,.3+to),Math.min(1,to*1.4),160)}}}
APN.choca=apnChoca;
setInterval(()=>{try{apnTick()}catch(e){if(!APN.err){APN.err=String(e);console.warn('aparcados centro',e)}}},1500);
// ---------- fin de aparcadoscentro.js
