// ---------- Pérgolas y parterres de la Gran Vía (pergolasgv.js)
// El bulevar de las rampas mecánicas, de Nicaragua a Urzáiz, como en Street View (2026) y la ortofoto del IGN (geometría y
// texturas propias). Sustituye a los pórticos en fila, el cristal y las flores de cubo de rampaGV (edit_rampas2.py):
// · Se corta en los cruces (PGV_T): Venezuela, Ecuador y las demás transversales pasan de lado a lado, sin pérgola en medio.
// · Pórticos de acero de sección cuadrada que se retuercen: de carpa alta con un faldón de cristal casi hasta el suelo a
//   cubierta baja de lamas, y vuelta (PGV_K, formas clave que se mezclan pórtico a pórtico).
// · El arcoíris de verdad (PGV_C): amarillo y lima al sur, verde azulado antes de Venezuela, violeta y azul delante de El Corte
//   Inglés, turquesa en Ecuador, y otra vez verde, lima, amarillo y naranja hacia Urzáiz.
// · Parterres anchos con bordillo, arbustos de hoja, setos altos en cono, árboles y trepadoras, todo con hojas recortadas.
// · pgvAcera (la llama corteingles.js): el parterre de arces japoneses de la acera de El Corte Inglés.
// ?pergolasgv=0 (o window.__PGV_OFF=true) deja las de antes; estado en window.__PGV.
const PGV={on:!window.__PGV_OFF&&!/[?&]pergolasgv=0/.test(location.search),n:{}};window.__PGV=PGV;
// tramos de t (a lo largo de RAMPA_P) con pérgola, y tramos de paseo entre cruce y cruce
const PGV_T=[[1.74,2.5],[2.82,3.74],[4.2,4.32],[4.4,4.8],[4.88,4.98],[5.29,6.18],[6.44,6.8]],PGV_S=[[-.05,2.53],[2.785,3.765],[4.165,5.01],[5.26,6.21],[6.405,6.87]];
const PGV_C=[[1.55,0xe07b26],[1.95,0xe9a21c],[2.3,0xe3bb1f],[2.75,0xb4c92c],[3.05,0x93c23a],[3.3,0x36a56a],[3.6,0x2aa69a],[3.9,0x5b4fae],[4.18,0x5c53b4],[4.4,0x3563bd],[4.6,0x2f7fcd],[4.8,0x3aa0cf],[4.98,0x3db3bd],[5.35,0x2fa58c],[5.6,0x3fae5c],[5.85,0xa9c832],[6.12,0xdcb82a],[6.4,0xe08a2c],[6.55,0xcf5c2c],[6.68,0xb23a3a],[6.8,0x99355c]];
// formas clave del pórtico: [desplazamiento lateral (+ = acera de El Corte Inglés), altura, avance a lo largo], de un pie al otro
const PGV_K=[[[.036,0,0],[.0345,.060,0],[.008,.068,0],[-.0345,.064,0],[-.036,0,0]],[[.0365,0,-.004],[.038,.020,0],[-.010,.100,.018],[-.0345,.064,.008],[-.036,0,0]],[[.036,0,0],[.0345,.067,.002],[0,.062,0],[-.0345,.073,-.002],[-.036,0,0]],[[.036,0,0],[.0345,.062,.008],[.010,.098,.018],[-.038,.021,0],[-.0365,0,-.004]]];
// sitios (t) de los setos altos con luces de Navidad de corteluces.js, en el parterre del lado de El Corte Inglés
const PGV_LUZ=[4.942,4.83,4.71,4.59,4.47,4.35,4.235,5.325];
function pgvCintas(L){const R=[];for(const[a,b]of PGV_T){if(b-a<.3)continue;const n=Math.max(1,Math.round((b-a)/.62)),p=(b-a)/n;for(let i=0;i<n;i++)R.push([a+p*i+.02,Math.min(L,a+p*(i+1)-.03)])}return R}
function pgvColor(t){const C=PGV_C;let i=1;while(i<C.length-1&&C[i][0]<t)i++;const f=Math.max(0,Math.min(1,(t-C[i-1][0])/(C[i][0]-C[i-1][0]))),c=new THREE.Color(C[i-1][1]).lerp(new THREE.Color(C[i][1]),f);const m=c.r*.3+c.g*.55+c.b*.15,s=v=>v+(m-v)*.33;return[s(c.r),s(c.g),s(c.b)]}
// ---- plantas de hojas recortadas: geometrías en metros (y hacia arriba) que se repiten con la escala del juego
function pgvPlantas(){if(PGV.pl)return PGV.pl;let sd=77;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const hojas=(f)=>{const S=window.LITE?128:256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.scale(S/256,S/256);f(x);x.globalCompositeOperation='source-over';x.fillStyle='#5b4a3a';x.fillRect(0,228,28,28);x.fillStyle='#6d5a48';for(let i=0;i<5;i++)x.fillRect(i*6,228,2,28);x.fillStyle='#2c3d1e';x.fillRect(0,192,28,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 const hoja=(x,X,Y,a,l,w,c,n)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.45,-w,l,0);x.quadraticCurveTo(l*.45,w,0,0);x.fill();x.strokeStyle=n;x.lineWidth=1;x.beginPath();x.moveTo(0,0);x.lineTo(l*.9,0);x.stroke();x.restore()};
 const tV=hojas(x=>{for(let i=0;i<150;i++){const a=rn()*6.28,r=Math.sqrt(rn())*92,v=.62+rn()*.5+r*.0015;hoja(x,138+Math.cos(a)*r*.8,122+Math.sin(a)*r*.8,a+(rn()-.5)*1.6,24+rn()*20,6+rn()*4,`rgb(${88*v|0},${124*v|0},${56*v|0})`,`rgba(225,235,180,.35)`)}});
 // arce japonés: hojas de cinco puntas muy finas, granate
 const tA=hojas(x=>{for(let i=0;i<230;i++){const a=rn()*6.28,r=Math.sqrt(rn())*98,X=138+Math.cos(a)*r*.95,Y=118+Math.sin(a)*r*.85,b=rn()*6.28,v=.6+rn()*.75,c=rn()<.12?`rgb(${150*v|0},${92*v|0},${62*v|0})`:`rgb(${128*v|0},${50*v|0},${58*v|0})`;for(let k=-2;k<3;k++)hoja(x,X,Y,b+k*.55,(17+rn()*7)*(1-Math.abs(k)*.14),3.2,c,'rgba(240,170,160,.2)')}});
 const tS=hojas(x=>{for(let i=0;i<420;i++){const a=rn()*6.28,r=Math.sqrt(rn())*104,v=.55+rn()*.6;hoja(x,136+Math.cos(a)*r*.95,120+Math.sin(a)*r*.95,rn()*6.28,9+rn()*9,3+rn()*2,`rgb(${96*v|0},${134*v|0},${66*v|0})`,'rgba(200,225,160,.2)')}});
 const mat=t=>new THREE.MeshStandardMaterial({map:t,alphaTest:.3,roughness:.92});
 // n hojas-tarjeta colocadas por f(i) = [x,y,z,tamaño,normal] y, si hace falta, troncos [x0,y0,z0,x1,y1,z1,radio]
 const planta=(n,f,tr=[],nuc=null)=>{const P=[],N=[],U=[];const k=window.LITE?.6:1;n=Math.round(n*k);
  for(let i=0;i<n;i++){const[x,y,z,s0,m]=f(i),s=s0/Math.sqrt(k),nv=new THREE.Vector3(...m).normalize(),a=new THREE.Vector3(rn()-.5,rn()-.5,rn()-.5),d=nv.clone().addScaledVector(a,1.1).normalize(),u=new THREE.Vector3(0,1,0).cross(d).normalize(),w=d.clone().cross(u),g=rn()*6.28,cu=u.clone().multiplyScalar(Math.cos(g)).addScaledVector(w,Math.sin(g)),cw=u.clone().multiplyScalar(-Math.sin(g)).addScaledVector(w,Math.cos(g)),ln=nv.clone().add(new THREE.Vector3(0,.55,0)).normalize();
   const V=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[x+(cu.x*p+cw.x*q)*s/2,y+(cu.y*p+cw.y*q)*s/2,z+(cu.z*p+cw.z*q)*s/2]),T=[[.13,.13],[.98,.13],[.98,.98],[.13,.98]];for(const j of[0,1,2,0,2,3,0,2,1,0,3,2]){P.push(...V[j]);N.push(ln.x,ln.y,ln.z);U.push(...T[j])}}
  for(const[x0,y0,z0,x1,y1,z1,r]of tr)for(let j=0;j<5;j++){const a=j*1.2566,b=a+1.2566,A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)],q=r*.65,V=[[x0+A[0]*r,y0,z0+A[1]*r],[x0+B[0]*r,y0,z0+B[1]*r],[x1+B[0]*q,y1,z1+B[1]*q],[x1+A[0]*q,y1,z1+A[1]*q]];for(const i of[0,2,1,0,3,2]){P.push(...V[i]);N.push((A[0]+B[0])/2,.1,(A[1]+B[1])/2);U.push(.02+.03*(i%2),.02+.04*(i>1?1:0))}}
  if(nuc)for(let i=1;i<nuc.length;i++)for(let j=0;j<8;j++){const a=j*.7854,b=a+.7854,[r0,h0]=nuc[i-1],[r1,h1]=nuc[i],V=[[Math.cos(a)*r0,h0,Math.sin(a)*r0],[Math.cos(b)*r0,h0,Math.sin(b)*r0],[Math.cos(b)*r1,h1,Math.sin(b)*r1],[Math.cos(a)*r1,h1,Math.sin(a)*r1]];for(const k of[0,2,1,0,3,2]){P.push(...V[k]);N.push(Math.cos(a+.39),.3,Math.sin(a+.39));U.push(.03+.05*(k%2),.15+.04*(k>1?1:0))}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return g};
 const esf=()=>{const a=rn()*6.283,y=rn(),r=Math.sqrt(1-y*y);return[Math.cos(a)*r,y,Math.sin(a)*r]};
 const PL=PGV.pl={
  mata:[planta(24,()=>{const e=esf(),k=.55+rn()*.45;return[e[0]*.55*k,.12+e[1]*.62*k,e[2]*.55*k,.46,e]}),mat(tV)],
  seto:[planta(120,()=>{const h=rn(),a=rn()*6.283,r=.62*(h<.12?.85:h<.7?1-.25*(h-.12):.86*Math.sqrt(Math.max(0,1-Math.pow((h-.7)/.31,2))));return[Math.cos(a)*r*.86,.1+h*2.75,Math.sin(a)*r*.86,.52,[Math.cos(a),.25,Math.sin(a)]]},[[0,0,0,0,.4,0,.06]],[[.4,.12],[.52,.5],[.46,1.9],[.3,2.5],[0,2.78]]),mat(tS)],
  arbol:[planta(150,()=>{const e=esf(),s=rn()<.28?-1:1,k=.62+rn()*.38;return[e[0]*1.6*k,3+e[1]*s*1.05*k,e[2]*1.6*k,.85,[e[0],e[1]*s,e[2]]]},[[0,0,0,.04,2.2,.02,.07],[.04,2.1,.02,.5,3.1,.2,.04],[.04,2.1,.02,-.45,3.2,-.2,.04],[.04,2.1,.02,.05,3.6,-.1,.045]]),mat(tS)],
  // copa de sombrilla en tres pisos, con las ramas a la vista
  arce:[planta(150,i=>{const p=i%3,a=rn()*6.283,r=Math.sqrt(rn())*[1.3,1.15,.75][p],o=[[.18,0],[-.22,.14],[.02,-.1]][p];return[Math.cos(a)*r+o[0],[.95,1.4,1.85][p]-r*r*.27+(rn()-.5)*.16,Math.sin(a)*r+o[1],.6,[Math.cos(a)*r*.7,1,Math.sin(a)*r*.7]]},[[0,0,0,.05,.6,.02,.05],[.05,.55,.02,.5,1,.2,.03],[.05,.55,.02,-.5,1.25,-.1,.03],[.05,.55,.02,.05,1.7,-.12,.03],[.05,.5,.02,-.1,1.05,.5,.025]]),mat(tA)],
  // trepadora que cuelga del borde de la cubierta
  hiedra:[planta(44,()=>{const x=(rn()-.5)*1.7,h=rn();return[x,-h*h*(.6+.9*Math.abs(Math.sin(x*3+1))),(rn()-.5)*.3,.4,[(rn()-.5),.4,(rn()-.5)*2]]}),mat(tS)]};
 return PL}
// L: [x, y del suelo, z, escala, giro, color]
function pgvPone(G,k,L){if(!L.length)return;const[geo,mat]=pgvPlantas()[k],im=new THREE.InstancedMesh(geo,mat,L.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(),c=new THREE.Color();
 L.forEach(([x,y,z,s,r,col],i)=>{m.compose(V.set(x,y,z),q.setFromEuler(e.set(0,r,0)),S.set(.0139*s,.025*s,.0139*s));im.setMatrixAt(i,m);im.setColorAt(i,c.setHex(col))});
 im.name='gv_'+k;im.castShadow=!window.LITE;im.receiveShadow=true;im.userData.noLote=true;im.computeBoundingSphere();G.add(im);PGV.n[k]=(PGV.n[k]||0)+L.length}
function pgvMalla(G,q,mat,n,so=1){if(!q.n())return;const o=new THREE.Mesh(q.geo(),mat);o.name='gv_'+n;o.castShadow=!!so&&!window.LITE;o.receiveShadow=true;o.userData.noLote=true;G.add(o);return o}
const PGV_VERDE=[0xe2ded2,0xcfd0b0,0xb4bca8,0xd8d6b4,0xc0c49c];
// ---- las pérgolas, los parterres y lo que llevan (la llama rampaGV con sus ayudas)
function pgvMonta(G,{at,gy,angT}){let sd=41;const rn=()=>(sd=sd*16807%2147483647)/2147483647,LT=!!window.LITE;
 const gs=(t,o)=>{const p=at(t,o),c=gy(t),h=sueloRap(p[0],p[1]);return h==null||Math.abs(h-c)>.03?c:h};
 const ac=cinQ(),vi=cinQ(),pl=cinQ(),la=cinQ(),TW=.0014,hie=[],K=PGV_K.length;let np=0;
 for(const[a,b]of PGV_T){const n=Math.max(4,Math.round((b-a)/.027)),M=[],ch=b-a<.3;
  for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;let f=ch?1.15+.5*i/n:((t*7.4)%K+K)%K;const k0=Math.floor(f)%K,k1=(k0+1)%K;let w=f-Math.floor(f);w=Math.max(0,Math.min(1,(w-.25)/.5));const A=PGV_K[k0],B=PGV_K[k1],y=gy(t)+.004,
    P=A.map((p,j)=>{const o=p[0]+(B[j][0]-p[0])*w,h=p[1]+(B[j][1]-p[1])*w,dt=p[2]+(B[j][2]-p[2])*w,q=at(t+dt,o);return[q[0],y+h,q[1],o,h]});
   M.push({t,P,w:(k0&1?1-w:w)>.5||ch,k:k0})}
  for(let i=0;i<=n;i++){const{t,P}=M[i],c=pgvColor(t),r=.94+rn()*.12,co=c.map(v=>v*r),u=at(t+.01,0),z=at(t-.01,0),l=Math.hypot(u[0]-z[0],u[1]-z[1]),T=[(u[0]-z[0])/l,(u[1]-z[1])/l],O=[-T[1],T[0]];np++;
   // cada barra: caja de 20 x 28 cm, con el canto en el plano del pórtico
   for(let j=0;j<4;j++){const p=P[j],q=P[j+1],dO=q[3]-p[3],dH=(q[4]-p[4])*.556,m=Math.hypot(dO,dH)||1e-9,no=-dH/m*.002,nh=dO/m*.002/.556,eo=dO/m*.0012,eh=dH/m*.0012/.556,
     e=(v,k,s,s2)=>[v[0]+T[0]*TW*s+O[0]*(no*s2+eo*k),v[1]+nh*s2+eh*k,v[2]+T[1]*TW*s+O[1]*(no*s2+eo*k)],B=(v,k)=>[e(v,k,-1,-1),e(v,k,1,-1),e(v,k,1,1),e(v,k,-1,1)];ac.prisma(B(p,-1),B(q,1),co,1)}
   if(i===n)break;const N=M[i+1],Q=N.P,carpa=M[i].w,mz=(a_,b_,f)=>[a_[0]+(b_[0]-a_[0])*f,a_[1]+(b_[1]-a_[1])*f,a_[2]+(b_[2]-a_[2])*f];
   // costados de cristal; arriba, cristal en la carpa y lamas (o placas solares) en la cubierta baja
   for(const j of[0,3])if(carpa||(i+j)%7!==3)vi.q(P[j],P[j+1],Q[j+1],Q[j],null);
   for(const j of[1,2]){if(carpa){vi.q(P[j],P[j+1],Q[j+1],Q[j],null);continue}
    if((M[i].k===2)&&j===1){const h=v=>[v[0],v[1]+.0035,v[2]];pl.q(h(mz(P[j],Q[j],.1)),h(mz(P[j+1],Q[j+1],.1)),h(mz(P[j+1],Q[j+1],.9)),h(mz(P[j],Q[j],.9)),[0,1,0]);continue}
    for(const f of LT?[.5]:[.25,.5,.75]){const p=mz(P[j],Q[j],f),q=mz(P[j+1],Q[j+1],f),s=TW*.75,d=(v,k,y)=>[v[0]+T[0]*s*k,v[1]+y,v[2]+T[1]*s*k];la.prisma([d(p,-1,-.0015),d(p,1,-.0015),d(q,1,-.0015),d(q,-1,-.0015)],[d(p,-1,.0015),d(p,1,.0015),d(q,1,.0015),d(q,-1,.0015)],co.map(v=>v*.55+.45),0)}}
   if(!carpa&&!ch&&rn()<.34){const j=rn()<.5?1:3,v=mz(P[j],Q[j],.5);hie.push([v[0],v[1]+.004,v[2],.85+rn()*.4,angT(t),PGV_VERDE[rn()*5|0]])}}}
 PGV.porticos=np;
 pgvMalla(G,ac,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.42,metalness:.12}),'porticos');
 pgvMalla(G,la,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5,metalness:.1}),'lamas');
 {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#16233a';x.fillRect(0,0,64,64);x.strokeStyle='#5f7899';x.lineWidth=1.5;for(let i=0;i<=64;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,64);x.moveTo(0,i);x.lineTo(64,i);x.stroke()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;pgvMalla(G,pl,new THREE.MeshStandardMaterial({map:t,roughness:.22,metalness:.4,side:THREE.DoubleSide}),'placas')}
 {const o=pgvMalla(G,vi,new THREE.MeshStandardMaterial({color:0x9cb9cc,roughness:.07,metalness:.25,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false}),'cristal',0);if(o)o.renderOrder=2}
 // ---- parterres: bordillo de granito, tierra y plantas; en la punta de cada tramo, un seto alto a cada lado
 const bo=cinQ(),ti=cinQ(),L={mata:[],seto:[],arbol:[]},ANCHO={1:[.0415,.070],[-1]:[.0415,.081]};
 for(const[a0,b0]of PGV_S){const a=Math.max(a0+.03,1.74),b=Math.min(b0-.03,6.82);if(b-a<.1)continue;
  for(const sd_ of[-1,1]){const[o0,o1]=ANCHO[sd_],n=Math.ceil((b-a)/.05),X=(t,o,h)=>{const p=at(t,sd_*o);return[p[0],gs(t,sd_*o)+h,p[1]]};
   for(let i=0;i<n;i++){const t=a+(b-a)*i/n,s=a+(b-a)*(i+1)/n;ti.q(X(t,o0,.0062),X(s,o0,.0062),X(s,o1,.0062),X(t,o1,.0062),[0,1,0],[[t*9,0],[s*9,0],[s*9,.5],[t*9,.5]]);
    for(const o of[o0,o1])bo.prisma([X(t,o-.0014,-.004),X(s,o-.0014,-.004),X(s,o+.0014,-.004),X(t,o+.0014,-.004)],[X(t,o-.0014,.0078),X(s,o-.0014,.0078),X(s,o+.0014,.0078),X(t,o+.0014,.0078)])}
   for(const t of[a,b])bo.prisma([X(t-.0014,o0,-.004),X(t+.0014,o0,-.004),X(t+.0014,o1,-.004),X(t-.0014,o1,-.004)],[X(t-.0014,o0,.0078),X(t+.0014,o0,.0078),X(t+.0014,o1,.0078),X(t-.0014,o1,.0078)]);
   for(const t of[a+.016,b-.016]){const p=X(t,(o0+o1)/2,.006);L.seto.push([p[0],p[1],p[2],.95+rn()*.12,rn()*6,PGV_VERDE[rn()*5|0]])}
   let pa=a+.12+rn()*.08;for(let t=a+.04;t<b-.034;t+=.0125){const p=X(t,o0+.006+rn()*(o1-o0-.012),.006),r=rn();
    if(t>pa&&!(sd_>0&&PGV_LUZ.some(q=>Math.abs(q-t)<.05))){pa=t+.15+rn()*.05;const q=X(t,(o0+o1)/2,.006);if(rn()<.1)L.seto.push([q[0],q[1],q[2],.75+rn()*.2,rn()*6,PGV_VERDE[rn()*5|0]]);else L.arbol.push([q[0],q[1],q[2],.82+rn()*.3,rn()*6,PGV_VERDE[rn()*5|0]])}
    if(r<.94)L.mata.push([p[0],p[1],p[2],.62+rn()*.5,rn()*6,r<.07?0xd98a84:r<.2?0xf2e08a:PGV_VERDE[rn()*5|0]])}}}
 pgvMalla(G,bo,new THREE.MeshStandardMaterial({color:0xaaa69d,roughness:.9}),'bordillo',0);pgvMalla(G,ti,new THREE.MeshStandardMaterial({color:0x4a4a2c,roughness:1}),'tierra',0);
 for(const k in L)pgvPone(G,k,L[k]);pgvPone(G,'hiedra',hie);let v=0;const iv=setInterval(()=>{try{pgvLimpia()}catch(e){PGV.err=String(e)}if(++v>60)clearInterval(iv)},2000)}
// los arbolitos en hilera del modelo caían en el parterre y, al abrir los cruces, en medio de la calzada: fuera
function pgvLimpia(){const A=new THREE.Matrix4(),W=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),RP=window.__GVU_OFF?RAMPA_P:[...RAMPA_P,[97.27,22.1]];scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.pgvL===o.count||!/^(arboles|centro|puerto)/.test(o.name)&&!(o.parent&&/^(arboles|puerto_extras)/.test(o.parent.name))||/^gv_/.test(o.name)||o.count>20000)return;o.userData.pgvL=o.count;let ch=false;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,A);W.multiplyMatrices(o.matrixWorld,A);const e=W.elements,x=e[12],z=e[14];if(x<94.4||x>97.4||z<22.02||z>28||e[5]<1e-3)continue;let m=9;for(let k=1;k<RP.length;k++){const p=RP[k-1],q=RP[k],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-p[0]-t*dx,z-p[1]-t*dz))}if(m>.09)continue;o.setMatrixAt(i,Z);ch=true;PGV.n.fuera=(PGV.n.fuera||0)+1}
  if(ch)o.instanceMatrix.needsUpdate=true})}
// ---- parterre de la acera de El Corte Inglés, entre el bordillo de la Gran Vía y el soportal: arces japoneses y arbustos
function pgvAcera(G){let sd=19;const rn=()=>(sd=sd*16807%2147483647)/2147483647,bo=cinQ(),ti=cinQ(),arc=[],mat=[],K=[];
 for(let s=4.4;s<5.7;s+=.01){const p=gvdEje(s,gvdBorde(s,3)),q=cinUV(p[0],p[1]);K.push([q[1],q[0]])}
 const ku=v=>{let i=1;while(i<K.length-1&&K[i][0]<v)i++;const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(v-a[0])/((b[0]-a[0])||1e-9)};PGV.acera=[.3,.6,.9].map(v=>[+ku(v).toFixed(3),+cinUG(v).toFixed(3)]);
 const X=(v,d,h)=>{const p=cinP(ku(v)+d,v),g=pgbAlto(p[0],p[1]);return[p[0],(g==null?CIN.suelo:g)+h,p[1]]};
 for(const[a,b]of[[.27,.56],[.63,.965]]){const n=Math.ceil((b-a)/.04),d0=.005,d1=.0265;
  for(let i=0;i<n;i++){const v=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n;ti.q(X(v,d0,.0075),X(w,d0,.0075),X(w,d1,.0075),X(v,d1,.0075),[0,1,0]);for(const d of[d0,d1])bo.prisma([X(v,d-.0014,-.01),X(w,d-.0014,-.01),X(w,d+.0014,-.01),X(v,d+.0014,-.01)],[X(v,d-.0014,.0095),X(w,d-.0014,.0095),X(w,d+.0014,.0095),X(v,d+.0014,.0095)])}
  for(const v of[a,b])bo.prisma([X(v-.0014,d0,-.01),X(v+.0014,d0,-.01),X(v+.0014,d1,-.01),X(v-.0014,d1,-.01)],[X(v-.0014,d0,.0095),X(v+.0014,d0,.0095),X(v+.0014,d1,.0095),X(v-.0014,d1,.0095)]);
  for(let v=a+.024;v<b-.015;v+=.043+rn()*.014){const p=X(v,.0155,.007);arc.push([p[0],p[1],p[2],.92+rn()*.36,rn()*6,[0xe0c8cc,0xc8aeb6,0xd8bcb0,0xbca4ac][rn()*4|0]])}
  for(let v=a+.008;v<b-.006;v+=.0095){const p=X(v,.009+rn()*.013,.0065);mat.push([p[0],p[1],p[2],.5+rn()*.42,rn()*6,rn()<.2?0xf4ea9a:PGV_VERDE[rn()*5|0]])}}
 pgvMalla(G,bo,new THREE.MeshStandardMaterial({color:0xaaa69d,roughness:.9}),'acera_bordillo',0);pgvMalla(G,ti,new THREE.MeshStandardMaterial({color:0x4a4a2c,roughness:1}),'acera_tierra',0);
 pgvPone(G,'arce',arc);pgvPone(G,'mata',mat)}
// ---------- fin de pergolasgv.js
