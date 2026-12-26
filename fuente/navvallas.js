// ---------- Calles valladas del reparto de Navidad · navvallas.js (lo mete edit_navvallas.py) ----------
// Las calles de la línea azul quedan cerradas por los dos lados con vallas hinchables de caramelo, también las bocacalles y la salida.
// No se choca con ellas: la carroza rebota, da un saltito, suena un muelle y queda otra vez en el circuito mirando hacia la ruta, sin
// perder casi velocidad. El pasillo es la unión de los tramos de la ruta, cada uno con el ancho de su calzada (sin los coches
// aparcados): F(x,y) = lo que falta hasta la valla (negativo fuera). De esa misma F salen el rebote y el dibujo, así que coinciden.
// Dentro del pasillo no hay tráfico. En carroza no suena nunca el golpe de chapa. ?navvallas=0 lo quita; estado en window.__NVA.
const NVA={off:/[?&]navvallas=0/.test(location.search),on:false,S:[],G:new Map(),V:[],m:null,vx:0,vy:0,giro:0,gT:0,salto:9,fz:0,n:0,col:[],est:[]};window.__NVA=NVA;
const NVA_L=window.LITE?.09:.07,NVA_R=.021;   // largo de cada valla; radio de la carroza
const nvaCoche=()=>!NVA.off&&REP.on&&!REP.heli&&!!REP.red&&MODO==='coche'&&!P.tun;
// lo que falta hasta la valla; con out, además el sentido de la ruta ahí
function nvaF(x,y,out){const l=NVA.G.get(Math.floor(x*4)*100003+Math.floor(y*4));let f=-9;if(l)for(const s of l){let t=((x-s[0])*s[6]+(y-s[1])*s[7])/s[8];t=t<0?0:t>1?1:t;const v=s[4]+(s[5]-s[4])*t-Math.hypot(x-s[0]-(s[2]-s[0])*t,y-s[1]-(s[3]-s[1])*t);if(v>f){f=v;if(out)out.s=s}}return f}
function nvaGrad(x,y){const e=.006,gx=nvaF(x+e,y)-nvaF(x-e,y),gy=nvaF(x,y+e)-nvaF(x,y-e),l=Math.hypot(gx,gy);return l>1e-6&&l<9?[gx/l,gy/l]:null}
const nvaFuera=(x,y)=>NVA.on&&nvaF(x,y)<0;
// un coche aparcado en ese punto (aparcadoscentro.js)
function nvaAparcado(x,y){const K=APN.K;if(!K||!APN.n)return false;const i=Math.floor(x/.3),j=Math.floor(y/.3);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const[X,Z,,c,s,hl,hw]of K.get((i+a)+','+(j+b))||[]){const rx=x-X,ry=y-Z;if(Math.abs(rx*c+ry*s)<hl+.012&&Math.abs(-rx*s+ry*c)<hw+.009)return true}return false}
function nvaPasillo(Q){// 1) ruta a paso fijo, desde donde estás
 const R=[[P.x,P.y]],paso=.04;const en=(x,y)=>{let a=R[R.length-1],d=Math.hypot(x-a[0],y-a[1]);while(d>=paso){a=[a[0]+(x-a[0])*paso/d,a[1]+(y-a[1])*paso/d];R.push(a);d=Math.hypot(x-a[0],y-a[1])}};
 for(let i=Math.max(0,GPS.idx-1);i<Q.length;i++){if(i===GPS.idx-1)continue;en(Q[i][0],Q[i][1])}if(R.length<4)return null;
 const N=R.length,T=R.map((_,i)=>{const a=R[Math.max(0,i-2)],b=R[Math.min(N-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]});
 // 2) ancho a cada lado hasta el bordillo o el coche aparcado; en los cruces se queda con el ancho de la calle, así se cierran las bocacalles
 const M=.18,lado=sg=>{const L=R.map((p,i)=>{let o=0;while(o<M){const x=p[0]-T[i][1]*(o+.012)*sg,y=p[1]+T[i][0]*(o+.012)*sg;if(!mnvLibre(x,y)||nvaAparcado(x,y))break;o+=.012}return o});
  const K=9,A=L.map((_,i)=>{const q=L.slice(Math.max(0,i-K),i+K+1).sort((a,b)=>a-b);return q[Math.floor(q.length*.35)]});
  return A.map((_,i)=>{let s=0,n=0;for(let k=-4;k<=4;k++)if(A[i+k]!==undefined){s+=A[i+k];n++}return s/n})};
 const I=lado(1),D=lado(-1),C=R.map((p,i)=>{let a=I[i],b=D[i],r=(a+b)/2,c=(a-b)/2;if(r<.062)r=.062;return[p[0]-T[i][1]*c,p[1]+T[i][0]*c,r+.004]});
 // 3) sitio al salir (por si hay que dar la vuelta) y al llegar (para frenar o seguir)
 const S=[],tr=(a,b,ra,rb,tx,ty)=>{const vx=b[0]-a[0],vy=b[1]-a[1];S.push([a[0],a[1],b[0],b[1],ra,rb,vx,vy,vx*vx+vy*vy||1e-9,tx,ty])};
 const sigue=(x,y,dx,dy,mx)=>{let d=0;while(d<mx&&mnvLibre(x+dx*(d+.03),y+dy*(d+.03)))d+=.03;return d};
 {const fx=Math.cos(P.a),fy=-Math.sin(P.a),d=sigue(P.x,P.y,fx,fy,.24);tr([P.x-fx*.03,P.y-fy*.03],[P.x+fx*d,P.y+fy*d],.1,.075,T[0][0],T[0][1]);tr([P.x,P.y],C[0],.1,C[0][2],T[0][0],T[0][1])}
 for(let i=1;i<N;i++)tr(C[i-1],C[i],C[i-1][2],C[i][2],T[i][0],T[i][1]);
 {const c=C[N-1],t=T[N-1],d=sigue(c[0],c[1],t[0],t[1],.4),e=Q[Q.length-1];tr(c,[c[0]+t[0]*d,c[1]+t[1]*d],Math.max(.085,c[2]),Math.max(.075,c[2]*.8),t[0],t[1]);tr(c,e,.085,.085,t[0],t[1])}
 return{S,C,T}}
// borde del pasillo: cuadrícula de 3 cm, curva de nivel F=0 y a trozos iguales
function nvaBorde(){const h=.03,F=new Map(),cel=new Set(),k=(i,j)=>i*200003+j,f=(i,j)=>{const q=k(i,j);let v=F.get(q);if(v===undefined){v=nvaF(i*h,j*h);if(Math.abs(v)<1e-5)v=1e-5;F.set(q,v)}return v};
 for(const s of NVA.S){const r=Math.max(s[4],s[5])+h,i0=Math.floor((Math.min(s[0],s[2])-r)/h),i1=Math.ceil((Math.max(s[0],s[2])+r)/h),j0=Math.floor((Math.min(s[1],s[3])-r)/h),j1=Math.ceil((Math.max(s[1],s[3])+r)/h);for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++)cel.add(k(i,j))}
 // cada arista cruzada une dos puntos: se siguen hasta cerrar la vuelta
 const E=new Map(),pt=new Map(),une=(a,b)=>{for(const[u,v]of[[a,b],[b,a]]){const l=E.get(u);if(l)l.push(v);else E.set(u,[v])}};
 const ar=(i,j,d)=>{const q=k(i,j)*2+d;if(!pt.has(q)){const a=f(i,j),b=d?f(i,j+1):f(i+1,j),t=a/(a-b);pt.set(q,d?[i*h,(j+t)*h]:[(i+t)*h,j*h])}return q};
 for(const c of cel){const j=((c%200003)+200003)%200003,i=(c-j)/200003,a=f(i,j)>0,b=f(i+1,j)>0,d=f(i+1,j+1)>0,e=f(i,j+1)>0,n=a+b+d+e;if(!n||n===4)continue;const x=[];
  if(a!==b)x.push(ar(i,j,0));if(b!==d)x.push(ar(i+1,j,1));if(d!==e)x.push(ar(i,j+1,0));if(e!==a)x.push(ar(i,j,1));
  if(x.length===2)une(x[0],x[1]);else if(a){une(x[0],x[1]);une(x[2],x[3])}else{une(x[0],x[3]);une(x[1],x[2])}}
 const vis=new Set(),V=[];for(const a of E.keys()){if(vis.has(a))continue;const L=[];let q=a;while(q!==undefined&&!vis.has(q)){vis.add(q);L.push(pt.get(q));q=E.get(q).find(z=>!vis.has(z))}if(L.length<8)continue;L.push(L[0]);
  let t=0;for(let i=1;i<L.length;i++)t+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);const n=Math.max(4,Math.round(t/NVA_L)),st=t/n,O=[L[0]];let ac=0,m=st;
  for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i],d=Math.hypot(B[0]-A[0],B[1]-A[1]);while(ac+d>=m-1e-9&&O.length<=n){const u=(m-ac)/(d||1);O.push([A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u]);m+=st}ac+=d}
  for(let i=1;i<O.length;i++){const A=O[i-1],B=O[i],l=Math.hypot(B[0]-A[0],B[1]-A[1]);if(l>.01)V.push({ax:A[0],ay:A[1],bx:B[0],by:B[1],x:(A[0]+B[0])/2,y:(A[1]+B[1])/2,l,h:null,t:0,d:0})}}
 return V}
// malla: tubos hinchables a rayas con su poste, bola de luz encima y flechas en las curvas
function nvaCrea(){if(NVA.m||NVA.off)return;const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const ray=lienzo(128,64,q=>{q.fillStyle='#fff8ee';q.fillRect(0,0,128,64);q.fillStyle='#e01a2b';for(const x of[-64,0,64,128]){q.beginPath();q.moveTo(x,64);q.lineTo(x+32,64);q.lineTo(x+64,0);q.lineTo(x+32,0);q.fill()}});
 const fle=lienzo(128,64,q=>{q.fillStyle='#c4101f';q.fillRect(0,0,128,64);q.fillStyle='#ffe14a';for(const x of[8,72]){q.beginPath();q.moveTo(x,6);q.lineTo(x+20,6);q.lineTo(x+46,32);q.lineTo(x+20,58);q.lineTo(x,58);q.lineTo(x+26,32);q.fill()}});
 const lados=window.LITE?5:8,tubo=(r,y)=>new THREE.CylinderGeometry(r,r,1,lados,1).rotateZ(Math.PI/2).translate(0,y,0),gira=(g,k)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*k,u.getX(i));return g};
 // el largo del tubo se ajusta con la escala x de cada pieza (1 = NVA_L)
 const T=[gira(tubo(.0078,.0105),1),gira(tubo(.0068,.0265),1)];for(const g of T)g.scale(NVA_L*1.06,1,1);
 const po=new THREE.CylinderGeometry(.0028,.0034,.043,6).translate(-NVA_L/2,.0215,0);gira(po,1.5);T.push(po);
 const max=window.LITE?900:1500,mt=new THREE.MeshStandardMaterial({map:ray,emissiveMap:ray,emissive:0xffffff,emissiveIntensity:.38,roughness:.35});
 const a=new THREE.InstancedMesh(mergeGeometries(T),mt,max),b=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.0062,1).translate(-NVA_L/2,.047,0),new THREE.MeshBasicMaterial({toneMapped:false}),max),
  c=new THREE.InstancedMesh(new THREE.PlaneGeometry(.1,.04).translate(0,.066,0),new THREE.MeshBasicMaterial({map:fle,side:THREE.DoubleSide,toneMapped:false}),160),
  e=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.0045,0),new THREE.MeshBasicMaterial({toneMapped:false}),14);
 const CO=[0xffd24a,0x3fe07a,0xff4a5a,0x4ac8ff].map(x=>new THREE.Color(x));for(let i=0;i<max;i++)b.setColorAt(i,CO[i%4]);for(let i=0;i<14;i++)e.setColorAt(i,CO[i%2?0:3]);
 const g=new THREE.Group();g.name='nav_vallas';for(const o of[a,b,c,e]){o.count=0;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.userData.noLote=true;g.add(o)}
 NVA.m={g,a,b,c,e,fle,max};NVA.o=new THREE.Object3D();NVA.o.rotation.order='YZX';g.visible=false;scene.add(g)}
function nvaPon(i){const v=NVA.V[i],o=NVA.o,m=NVA.m;if(!v||i>=m.max)return;let e=1;if(v.t<1){const t=v.t;e=t<=0?.001:1+Math.pow(2,-9*t)*Math.sin((t*9-.75)*2.1);if(e<.001)e=.001}
 const ha=v.h?v.h[0]:0,hb=v.h?v.h[1]:0,k=v.d;o.position.set(v.x+v.nx*k,(ha+hb)/2,v.y+v.ny*k);o.rotation.set(-k*9,Math.atan2(-(v.by-v.ay),v.bx-v.ax),Math.atan2(hb-ha,v.l));
 o.scale.set(v.l/NVA_L,e*(1-Math.min(.4,Math.abs(k)*9)),1);if(!v.h)o.scale.setScalar(1e-4);o.updateMatrix();m.a.setMatrixAt(i,o.matrix);m.b.setMatrixAt(i,o.matrix);
 if(v.f!==undefined){o.rotation.x=0;o.scale.set(v.fs,e,1);if(!v.h)o.scale.setScalar(1e-4);o.updateMatrix();m.c.setMatrixAt(v.f,o.matrix);m.c.instanceMatrix.needsUpdate=true}NVA.up=true}
function nvaMonta(){const Q=GPS.pts;NVA.pts=Q;const t0=performance.now(),r=nvaPasillo(Q);if(!r)return;nvaCrea();NVA.S=r.S;NVA.G=new Map();
 for(const s of r.S){const k=Math.max(s[4],s[5])+.13;for(let i=Math.floor((Math.min(s[0],s[2])-k)*4);i<=Math.floor((Math.max(s[0],s[2])+k)*4);i++)for(let j=Math.floor((Math.min(s[1],s[3])-k)*4);j<=Math.floor((Math.max(s[1],s[3])+k)*4);j++){const q=i*100003+j,l=NVA.G.get(q);if(l)l.push(s);else NVA.G.set(q,[s])}}
 // las que ya estaban no vuelven a salir del suelo
 const an=new Set(),kk=(x,y)=>Math.round(x*12)+','+Math.round(y*12);if(NVA.on)for(const v of NVA.V)if(v.t>=1)an.add(kk(v.x,v.y));
 let V=nvaBorde();if(LUZ.on){const c=r.S[r.S.length-2];V=V.filter(v=>(v.x-c[2])*c[9]+(v.y-c[3])*c[10]<.02||Math.hypot(v.x-c[2],v.y-c[3])>c[5]+.03)}   // de arco en arco: sin cierre a la vista al final
 for(const v of V)v.dj=Math.hypot(v.x-P.x,v.y-P.y);V.sort((a,b)=>a.dj-b.dj);if(V.length>NVA.m.max)V=V.slice(0,NVA.m.max);
 // sentido y curva de la ruta más cercana, para las flechas (por fuera de la curva)
 const C=r.C,T=r.T;let nf=0;for(const v of V){const g=nvaGrad(v.x,v.y)||[0,0];v.nx=-g[0];v.ny=-g[1];v.t=an.has(kk(v.x,v.y))?1:-Math.min(1.2,v.dj*.09);
  let bi=0,bd=1e9;for(let i=0;i<C.length;i+=2){const d=Math.hypot(C[i][0]-v.x,C[i][1]-v.y);if(d<bd){bd=d;bi=i}}const a=T[Math.max(0,bi-6)],b=T[Math.min(T.length-1,bi+6)],cr=a[0]*b[1]-a[1]*b[0],dt=a[0]*b[0]+a[1]*b[1],gi=Math.atan2(cr,dt);
  if(Math.abs(gi)>.38&&nf<160&&(T[bi][0]*v.ny-T[bi][1]*v.nx)*gi<0&&(Math.round(v.x*20)+Math.round(v.y*20))%2===0){v.f=nf++;v.fs=(v.bx-v.ax)*T[bi][0]+(v.by-v.ay)*T[bi][1]>0?1:-1}}
 // la línea azul, por el centro del pasillo y con puntos seguidos (así el GPS no recalcula sin motivo)
 {const e=Q[Q.length-1],L=[[P.x,P.y]];for(let i=2;i<C.length;i+=2){let x=0,y=0,n=0;for(let k=-3;k<=3;k++){const c=C[i+k];if(c){x+=c[0];y+=c[1];n++}}L.push([x/n,y/n])}L.push(e);const A=[0];for(let i=1;i<L.length;i++)A.push(A[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));
  Object.assign(GPS,{pts:L,acc:A,idx:0,fuera:0});NVA.pts=L;gpsGiros();gpsMalla()}
 NVA.V=V;NVA.m.a.count=NVA.m.b.count=V.length;NVA.m.c.count=nf;NVA.m.g.visible=true;NVA.q=0;NVA.ng=GROUND.length;for(let i=0;i<V.length;i++)nvaPon(i);NVA.on=true;NVA.n++;NVA.ms=Math.round(performance.now()-t0)}
function nvaQuita(){NVA.on=false;NVA.S=[];NVA.G=new Map();NVA.V=[];NVA.pts=null;NVA.vx=NVA.vy=0;NVA.gT=0;NVA.salto=9;if(NVA.m){NVA.m.g.visible=false;NVA.m.a.count=NVA.m.b.count=NVA.m.c.count=NVA.m.e.count=0}NVA.est=[]}
// ---- rebote: muelle, saltito y morro otra vez hacia la ruta
function nvaBoing(f=1){const n=performance.now();if(n-(NVA.tS||0)<170)return;NVA.tS=n;padVibra(.35,.1,90);movilVibra(18);if(!AC||!soundOn)return;const t=AC.currentTime,k=(.82+Math.random()*.5)*(1.12-.2*Math.min(1,f)),v=.13+.12*Math.min(1,f);
 for(const[ty,m,a]of[['triangle',1,1],['sine',2.01,.35]]){const o=AC.createOscillator(),g=AC.createGain(),q=o.frequency;o.type=ty;q.setValueAtTime(150*k*m,t);let u=t;for(const[d,h]of[[.06,430],[.07,215],[.065,365],[.06,235],[.055,320],[.05,250],[.05,290]]){u+=d;q.exponentialRampToValueAtTime(h*k*m,u)}env(g,t,.006,v*a,.46);o.connect(g);g.connect(master);o.start(t);o.stop(t+.55)}
 {const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(520*k,t);o.frequency.exponentialRampToValueAtTime(1300*k,t+.07);env(g,t,.003,v*.6,.08);o.connect(g);g.connect(master);o.start(t);o.stop(t+.12)}
 try{sonCascabel(.03)}catch(e){}}
// en el reparto en carroza, el golpe de chapa se cambia por el muelle (carros, peatones, farolas…)
function nvaGolpe(){if(!nvaCoche())return false;nvaBoing(.5);return true}
function nvaRebota(n,dx,dy,dt){const A={},F0=NVA.on?nvaF(P.x,P.y,A):-9,g=F0>-.05&&F0<.06?nvaGrad(P.x,P.y):null;if(g)n=g;let vx=dx/dt,vy=dy/dt;const vn=vx*n[0]+vy*n[1];
 if(vn>=0){P.x+=dx+n[0]*.002;P.y+=dy+n[1]*.002;return}
 const imp=-vn;P.x+=(vx-n[0]*vn)*dt+n[0]*.003;P.y+=(vy-n[1]*vn)*dt+n[1]*.003;
 {const q=NVA.vx*n[0]+NVA.vy*n[1];if(q<0){NVA.vx-=q*n[0];NVA.vy-=q*n[1]}}
 if(imp<.07&&NVA.salto<.5)return;   // aún rebotando: solo resbala
 // hacia dentro, más o menos hasta media calle
 const s=A.s,r=s?(s[4]+s[5])/2:.08,K=Math.min(1,imp/.8),D=Math.min(.085,r*(.42+.4*K));NVA.vx=n[0]*D*7;NVA.vy=n[1]*D*7;
 // rumbo: el de la ruta (si ibas al revés, media vuelta); contra un cierre, hacia dentro
 let hx=Math.cos(P.a),hy=-Math.sin(P.a);if(P.v<0){hx=-hx;hy=-hy}let tx,ty;
 if(s){const c=n[0]*s[9]+n[1]*s[10];if(Math.abs(c)>.75){tx=n[0];ty=n[1]}else{tx=s[9];ty=s[10]}}
 else{const q=hx*n[0]+hy*n[1];tx=hx-2*q*n[0];ty=hy-2*q*n[1]}
 tx+=n[0]*.12;ty+=n[1]*.12;NVA.rum=Math.atan2(-ty,tx);NVA.gT=.34;
 P.v=P.v<0?.18:Math.max(.4,P.v*(imp>P.v*.75?.72:.93));P.turn=null;P.stuck=0;P.chkT=0;
 if(imp>.045){NVA.reb=(NVA.reb||0)+1;NVA.salto=0;NVA.fz=.45+.55*K;NVA.lado=Math.sign(n[0]*Math.sin(P.a)+n[1]*Math.cos(P.a))||1;nvaBoing(K);REP.shake=Math.max(REP.shake||0,.12);
  const px=P.x-n[0]*.05,py=P.y-n[1]*.05;NVA.V.forEach((v,i)=>{const d=Math.hypot(v.x-px,v.y-py);if(d<.2&&v.h)NVA.col.push({i,v,t:0,a:.03*(.5+.5*K)*(1-d/.2)})});
  NVA.est=[];for(let i=0;i<14;i++)NVA.est.push([px,P.gy+.03,py,n[0]*.25*Math.random()+(Math.random()-.5)*.35,.25+Math.random()*.3,n[1]*.25*Math.random()+(Math.random()-.5)*.35]);NVA.eT=0;
  const el=document.getElementById('nPop'),no=performance.now();if(el&&el.hidden&&no-(NVA.tP||0)>1600){NVA.tP=no;repPop(['¡Boing!','¡Boiiing!','¡Yuju!','¡Uy!','¡Rebote!','¡Hop!'][Math.random()*6|0])}}}
// en cada paso de la carroza, antes de moverse: empujón que se apaga y giro hacia la ruta
function nvaEmpuja(dt){const k=Math.exp(-dt*7);NVA.vx*=k;NVA.vy*=k;if(NVA.gT>0){NVA.gT-=dt;const d=Math.atan2(Math.sin(NVA.rum-P.a),Math.cos(NVA.rum-P.a));P.a+=d*(1-Math.exp(-dt*13))}}
function nvaTick(dt){const ok=nvaCoche()&&!INTRO.on;if(!ok){if(NVA.on&&!P.tun)nvaQuita();return}
 if(GPS.on&&GPS.pts&&!GPS.libre&&GPS.pts!==NVA.pts){if(performance.now()-(NVA.tM||0)>250){NVA.tM=performance.now();try{nvaMonta()}catch(e){NVA.err=String(e&&e.stack||e);console.warn('vallas',e);nvaQuita();NVA.pts=GPS.pts}}}
 if(!NVA.on)return;const m=NVA.m,F=nvaF(P.x,P.y);
 // te han llevado a otro sitio (misión nueva, atasco): fuera vallas hasta la próxima ruta. Si solo asomas, para dentro
 if(F<-.09){nvaQuita();return}if(F<NVA_R){const g=nvaGrad(P.x,P.y);if(g){const d=Math.min(NVA_R-F,.25*dt+.002);P.x+=g[0]*d;P.y+=g[1]*d}}
 // calle cerrada: sin tráfico dentro
 for(const c of TRAF)if(c.g.visible&&Math.abs(c.x-P.x)<9&&Math.abs(c.y-P.y)<9&&nvaF(c.x,c.y)>-.035)c.g.visible=false;
 // alturas del suelo poco a poco (empieza por las cercanas) y, si se carga más suelo, otra vez
 if(NVA.ng!==GROUND.length&&NVA.q>=NVA.V.length){NVA.ng=GROUND.length;NVA.q=0}
 for(let k=0,n=window.LITE?20:NVA.q<160?80:36;k<n&&NVA.q<NVA.V.length;k++){const v=NVA.V[NVA.q];v.h=[groundY(v.ax,v.ay)-.002,groundY(v.bx,v.by)-.002];nvaPon(NVA.q++)}
 for(let i=0;i<NVA.V.length;i++){const v=NVA.V[i];if(v.t<1&&v.h){v.t+=dt*1.5;if(v.t>1)v.t=1;nvaPon(i)}}
 for(const c of NVA.col){if(NVA.V[c.i]!==c.v){c.t=9;continue}c.t+=dt;c.v.d=c.t>.7?0:c.a*Math.exp(-c.t*5)*Math.cos(c.t*26);nvaPon(c.i)}NVA.col=NVA.col.filter(c=>c.t<=.7);
 if(NVA.up){NVA.up=false;m.a.instanceMatrix.needsUpdate=m.b.instanceMatrix.needsUpdate=true}m.fle.offset.x=(m.fle.offset.x-dt*.9)%1;
 // chispas
 if(NVA.est.length){NVA.eT+=dt;const o=NVA.o,q=Math.max(0,1-NVA.eT/.65);NVA.est.forEach((s,i)=>{s[4]-=1.5*dt;s[0]+=s[3]*dt;s[1]+=s[4]*dt;s[2]+=s[5]*dt;o.position.set(s[0],s[1],s[2]);o.rotation.set(NVA.eT*9+i,NVA.eT*7,0);o.scale.setScalar(q||1e-4);o.updateMatrix();m.e.setMatrixAt(i,o.matrix)});m.e.count=q?NVA.est.length:0;m.e.instanceMatrix.needsUpdate=true;if(!q)NVA.est=[]}
 // saltito con aplastado y estirado
 NVA.salto+=dt;const t=NVA.salto;if(t<.85){const z=NVA.fz,y=t<.36?Math.sin(t/.36*Math.PI)*.032*z:t<.58?Math.sin((t-.36)/.22*Math.PI)*.01*z:0,a=Math.exp(-t*4.5)*Math.cos(t*21)*.26*z,s=car.scale.x;
  car.position.y+=y;car.scale.set(s*(1+a*.55),s*(1-a),s*(1+a*.55));car.rotation.x+=NVA.lado*Math.exp(-t*4)*Math.sin(t*17)*.3*z}}
// ---------- fin de navvallas.js
