// ---------- Gente de Navidad y aceras de verdad (gentenavidad.js)
//  1) GENTE: las figuras de cono y bola del mercadillo de Vialia, Príncipe y Porta do Sol se cambian por peatones como los de las aceras, que
//     andan. Son un grupo aparte dentro de PEA (q.gn): caminan libres por la zona, rodean puestos y adornos y se apartan del coche.
//  2) ACERAS: el mapa de celdas es de 3,6 m, así que un peatón «en la acera» podía ir por la calzada. gnAcera mira la malla del suelo que pisa.
//  3) PASOS DE CEBRA: el mapa guardaba los pasos viejos y casi ninguno coincide con los pintados. Los de ahora salen de las bandas pintadas al
//     cargar cada zona (lineasrectas.js) y de los de cuadros de Gran Vía (granviademarcas.js). Solo se cruza por ellos, y por dentro.
// Vale para esta gente y para los peatones de siempre. ?gentenav=0 lo quita; estado en window.__GN.
var GN={on:!/[?&]gentenav=0/.test(location.search),Z:[],ZH:new Map(),bi:0,li:0,sup:new Map(),ng:-1,S:null,O:null,OH:null,hi:true,pu:[],objs:null,t0:0,N:0,n:{pasos:0,anda:0,cruzan:0}};window.__GN=GN;let PEA_N0=0;
const GN_O=new THREE.Vector3(),GN_D=new THREE.Vector3(0,-1,0),GN_RC=new THREE.Raycaster();
// ---- pasos pintados: bandas seguidas y paralelas = un paso {x,z centro; u dirección de la calle; n la de cruzar; l y e medias medidas}
function gnMete(x,z,ux,uz,nx,nz,l,e){const Z={x,z,ux,uz,nx,nz,l,e};GN.Z.push(Z);const m=.09;for(let a=-l-m;a<=l+m+.05;a+=.05)for(let b=-e-m;b<=e+m+.05;b+=.05){const k=Math.floor((x+ux*a+nx*b)/.1)+','+Math.floor((z+uz*a+nz*b)/.1);let L=GN.ZH.get(k);if(!L)GN.ZH.set(k,L=[]);if(L[L.length-1]!==Z&&!L.includes(Z))L.push(Z)}}
function gnCebras(){const B=window.__CEB_B||[];if(GN.bi<B.length){let C=null;const cierra=()=>{if(C&&C.n>=3){const a=C.p,b=C.q,d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;gnMete((a[0]+b[0])/2,(a[1]+b[1])/2,a[2],a[3],(b[0]-a[0])/d,(b[1]-a[1])/d,.0273,d/2+.0046)}C=null};
  for(;GN.bi<B.length;GN.bi++){const r=B[GN.bi];if(C){const q=C.q,dx=r[0]-q[0],dz=r[1]-q[1],d=Math.hypot(dx,dz);if(d>.012&&d<.024&&Math.abs(r[2]*q[2]+r[3]*q[3])>.99&&Math.abs(dx*r[2]+dz*r[3])<.25*d){C.q=r;C.n++;continue}cierra()}C={p:r,q:r,n:1}}cierra()}
 const L=window.__CEB_L||[];for(;GN.li+1<L.length;GN.li+=2){const[a,b]=L[GN.li],[c,d]=L[GN.li+1];const m=[(a[0]+c[0])/2,(a[1]+c[1])/2],k=[(b[0]+d[0])/2,(b[1]+d[1])/2],e=Math.hypot(k[0]-m[0],k[1]-m[1])||1,l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;gnMete((m[0]+k[0])/2,(m[1]+k[1])/2,(c[0]-a[0])/l,(c[1]-a[1])/l,(k[0]-m[0])/e,(k[1]-m[1])/e,l/2,e/2)}
 GN.n.pasos=GN.Z.length}
// paso de cebra en (x,z), con un margen a lo largo de la calle (mu) y al cruzar (me)
function gnPaso(x,z,mu=0,me=.02){const L=GN.ZH.get(Math.floor(x/.1)+','+Math.floor(z/.1));if(!L)return null;for(const Z of L){const a=x-Z.x,b=z-Z.z;if(Math.abs(a*Z.ux+b*Z.uz)<=Z.l+mu&&Math.abs(a*Z.nx+b*Z.nz)<=Z.e+me)return Z}return null}
// (la hierba solo vale en los caminos peatonales de los parques, rutas «P»: GN.hi)
// ---- qué se pisa: 0 calzada, 1 acera o plaza, 2 hierba, 3 no se sabe. Se mira con un rayo y se guarda por cuadros de 0,01 (~70 cm)
function gnSuelo(x,z){if(GN.ng!==GROUND.length||GN.sup.size>60000){GN.ng=GROUND.length;GN.sup.clear()}const k=Math.round(x*100)*131072+Math.round(z*100);let r=GN.sup.get(k);if(r!==undefined)return r;r=3;
 GN_O.set(x,9,z);GN_RC.set(GN_O,GN_D);GN_RC.far=12;const h=GN_RC.intersectObjects(enPunto(GROUND,x,z),false),m=groundMap(x,z);let b=null,bd=1e9;for(const q of h){const d=Math.abs(q.point.y-m);if(q.point.y<=m+.06&&(!b||q.point.y>b.point.y)||!b){b=q;bd=d}}
 if(b){const n=b.object.name||'';r=/^(calzada|lineas|carril)/.test(n)?0:/^(verde|cesped)/.test(n)?2:1}GN.sup.set(k,r);return r}
function gnAcera(x,y){const t=cell(x,y).t;if(t!==1&&t!==5&&t!==2)return false;if(!GN.on)return t!==2;const s=gnSuelo(x,y);return t===2?s===1:s===2?GN.hi:s!==0}
function gnPisa(x,y){if(gnAcera(x,y))return true;if(!GN.on||!GN.Z.length){const c=cell(x,y);return c.t===2&&c.c}return !!gnPaso(x,y,.004,.05)}
// el peatón de ruta que va a cruzar: ¿hay un paso pintado aquí mismo? Lo guarda en q.gz para llevarlo por dentro de las bandas
function gnCruza(q,x,y){if(!GN.on||!GN.Z.length)return cell(x,y).c;const Z=gnPaso(x,y,.035,.05);if(Z)q.gz=Z;return !!Z}
// empuja al que cruza (o está a punto) hacia dentro del paso
function gnCentra(q,dt){if(!GN.on)return;let T=0;const Z=q.cruza?q.gz:null;if(Z){const u=(q.x-Z.x)*Z.ux+(q.y-Z.z)*Z.uz,m=Z.l*.7;T=Math.max(-m,Math.min(m,u))-u}q.gc=(q.gc||0)+(T-(q.gc||0))*Math.min(1,dt*6);if(!Z&&Math.abs(q.gc)<.0005)q.gc=0;
 if(q.gc){const z=Z||q.gz;if(z){const x=q.x+z.ux*q.gc,y=q.y+z.uz*q.gc;if(gnPisa(x,y)){q.x=x;q.y=y}else if(!Z)q.gc=0}}}
// ---- gente de Navidad
// la llama navMundo en lugar de crear las figuras: pu son los puestos del mercadillo y objs, todos los adornos
function gnDecora(pu,objs){GN.pu=pu.map(p=>[p[0],p[1]]);GN.objs=objs;GN.O=null;GN.S=null;GN.t0=performance.now()}
function gnObst(){const O=GN.pu.map(p=>[p[0],p[1],.075]),b=new THREE.Box3();for(const o of GN.objs||[]){if(!o||o.isInstancedMesh||o.isPoints||o.isLight||o.isSprite)continue;try{b.setFromObject(o)}catch(e){continue}if(!isFinite(b.min.x))continue;const w=b.max.x-b.min.x,d=b.max.z-b.min.z,x=(b.min.x+b.max.x)/2,z=(b.min.z+b.max.z)/2;if(Math.max(w,d)>.6||Math.max(w,d)<.004||b.max.y-b.min.y<.02||b.min.y>groundMap(x,z)+.035)continue;O.push([x,z,Math.max(w,d)*.45+.008])}
 GN.O=O;GN.OH=new Map();for(const q of O){const r=q[2];for(let i=Math.floor((q[0]-r)/.2);i<=Math.floor((q[0]+r)/.2);i++)for(let j=Math.floor((q[1]-r)/.2);j<=Math.floor((q[1]+r)/.2);j++){const k=i+','+j;if(!GN.OH.has(k))GN.OH.set(k,[]);GN.OH.get(k).push(q)}}}
function gnEstorbo(x,y){const L=GN.OH&&GN.OH.get(Math.floor(x/.2)+','+Math.floor(y/.2));if(L)for(const q of L)if(Math.hypot(q[0]-x,q[1]-y)<q[2])return true;return false}
function gnLibre(x,y){return gnAcera(x,y)&&gnSuelo(x,y)!==2&&!gnEstorbo(x,y)}
// sitios donde aparecen: la explanada de Vialia y las aceras de Príncipe y Porta do Sol
function gnSitios(){const S=[];for(let x=106.1;x<110.5;x+=.07)for(let y=14.8;y<18.5;y+=.07)if(cell(x,y).t===1&&Math.hypot(x-108.3,y-16.6)>.3)S.push([x,y]);
 const P_=[];if(CALLES)for(const[nm,,ls]of CALLES)if(nm==='Rúa do Príncipe'||nm==='Porta do Sol')for(const l of ls)for(let i=0;i+3<l.length;i+=2){const ax=l[i],ay=l[i+1],L=Math.hypot(l[i+2]-ax,l[i+3]-ay);if(L<1e-6)continue;const tx=(l[i+2]-ax)/L,ty=(l[i+3]-ay)/L;for(let s=0;s<L;s+=.04)for(let q=-.15;q<=.151;q+=.03){const x=ax+tx*s-ty*q,y=ay+ty*s+tx*q,t=cell(x,y).t;if(t===1||t===5||t===2)P_.push([x,y])}}
 GN.S=[S,P_].filter(q=>q.length)}
function gnActiva(){return GN.on&&NAV.on&&!!GN.objs&&!RACE.on&&performance.now()-GN.t0>2500}
function gnColoca(q){for(let k=0;k<8;k++){const L=GN.S[Math.random()*GN.S.length|0],p=L[Math.random()*L.length|0],x=p[0]+(Math.random()-.5)*.03,y=p[1]+(Math.random()-.5)*.03,d=Math.hypot(x-F.x,y-F.y);if(d>F.Rp*.62||d<(driving?.35:0)||!gnLibre(x,y))continue;
  if(PEA.some(o=>o!==q&&Math.abs(o.x-x)<.02&&Math.abs(o.y-y)<.02))continue;q.x=x;q.y=y;if(driving&&!GN.ini&&d<1.6&&pdVisto(q)){q.x=1e5;continue}
  Object.assign(q,{bx:x,by:y,a:Math.random()*6.283,ta:null,tw:0,cr:null,z:null,ex:0,ey:0,caido:0,esq:0,enfT:0,tilt:0,charla:0,pausa:0,espera:0,mal:0,cruza:false,dA:null});q.ta=q.a;return true}q.x=1e5;return false}
function gnGira(q,x,y){const s=q.sd||(q.sd=Math.random()<.5?1:-1);for(const d of[.35,.7,1.05,1.5,2,2.6,3.14])for(const g of[s,-s]){const a=q.a+g*d,c=Math.cos(a),n=-Math.sin(a);if(gnLibre(x+c*.014,y+n*.014)&&gnLibre(x+c*.032,y+n*.032)){q.sd=g;return a}}return null}
function gnMueve(q,i,dt){const k=i-PEA_N0;if(!gnActiva()||k>=GN.N*QF*DENS.p){if(q.x<1e4||q.nuevo!==false){q.x=1e5;q.nuevo=false;PEA_G.hide(i)}return}
 if(!GN.S){gnSitios();gnObst()}if(!GN.S.length)return;pvIni(q,i);
 if(q.x>1e4||Math.hypot(q.x-F.x,q.y-F.y)>F.Rp*.7){if(!gnColoca(q)){PEA_G.hide(i);return}}
 q.x=q.bx;q.y=q.by;const vr=peaReacciona(q,dt);let x=q.bx,y=q.by,v=0;
 if(!(q.caido>0||q.esq>0||q.enfT>0)){
  const hx=()=>Math.cos(q.a),hy=()=>-Math.sin(q.a);
  if(q.pausa>0){q.pausa-=dt}
  else if(q.cr){// cruzando: recto y por dentro de las bandas
   const Z=q.cr,sg=q.cs,u=(x-Z.x)*Z.ux+(y-Z.z)*Z.uz,n=((x-Z.x)*Z.nx+(y-Z.z)*Z.nz)*sg,k_=Math.max(-.6,Math.min(.6,-(u-Math.max(-Z.l*.6,Math.min(Z.l*.6,u)))*40));q.ta=Math.atan2(-(Z.nz*sg+Z.uz*k_),Z.nx*sg+Z.ux*k_);
   if(n<-Z.e+.01&&q.espera>=0&&q.espera<14&&pvRojo({x,y,a:q.ta})){q.espera+=dt;v=0}else{q.cruza=n>-Z.e-.01&&n<Z.e+.01;v=q.v*1.6}
   q.ct+=dt;if(n>Z.e-.004&&gnLibre(x,y)||q.ct>30){q.cr=null;q.cruza=false;q.espera=0;q.tw=4}}
  else{v=q.v*PV_GAIT[q.gt][0];const p=d=>gnLibre(x+hx()*d,y+hy()*d);q.tw-=dt;
   if(!p(.014)||!p(.032)){// delante no hay acera: cruzar por un paso, si lo hay, o darse la vuelta
    const Z=q.gc_>0?null:gnPaso(x+hx()*.035,y+hy()*.035,.02,.05);let cz=false;if(Z&&!gnEstorbo(x+hx()*.03,y+hy()*.03)){const d=hx()*Z.nx+hy()*Z.nz,sg=Math.sign(d)||1;if(Math.abs(d)>.45&&((x-Z.x)*Z.nx+(y-Z.z)*Z.nz)*sg<0&&Math.random()<.7&&(gnLibre(Z.x+Z.nx*sg*(Z.e+.015),Z.z+Z.nz*sg*(Z.e+.015))||gnLibre(Z.x+Z.nx*sg*(Z.e+.035),Z.z+Z.nz*sg*(Z.e+.035)))){q.cr=Z;q.cs=sg;q.ct=0;q.espera=0;cz=true;GN.n.cruzan++}else q.gc_=3}
    if(!cz){const a=gnGira(q,x,y);if(a==null){q.ta=q.a+3.1;q.mal+=dt}else{q.ta=a;q.mal=Math.max(0,q.mal-dt)}v*=.5}}
   else if(q.tw<=0){q.tw=3+Math.random()*7;q.ta=q.a+(Math.random()-.5)*.8;if(Math.random()<.16){q.pausa=1.5+Math.random()*4;q.pzAng=q.a+(Math.random()-.5)*2}}
   if(q.gc_>0)q.gc_-=dt;
   for(let j=0;j<PEA.length;j++){const o=PEA[j];if(o===q||o.x>1e4)continue;const dx=o.x-x,dy=o.y-y;if(Math.abs(dx)>.03||Math.abs(dy)>.03)continue;const al=dx*hx()+dy*hy(),la=dx*-hy()+dy*hx();if(al>0&&al<.028&&Math.abs(la)<.012){q.ta+=(la>0?1:-1)*dt*2.4;if(al<.013)v*=.35}}}
  let da=(q.ta??q.a)-q.a;da=Math.atan2(Math.sin(da),Math.cos(da));q.a+=Math.max(-dt*4,Math.min(dt*4,da));if(Math.abs(da)>.9)v*=.25;
  if(v>0){const nx=x+hx()*v*dt,ny=y+hy()*v*dt;if(q.cr?(gnPaso(nx,ny,.006,.06)||gnLibre(nx,ny)):gnLibre(nx,ny)){q.bx=nx;q.by=ny}else{v=0;q.mal+=dt}}
  if(q.mal>2.5&&(!driving||!pdVisto(q))){q.x=1e5;PEA_G.hide(i);return}if(q.mal>8){q.x=1e5;PEA_G.hide(i);return}}
 q.vEf=v;q.x=q.bx+(q.ex||0);q.y=q.by+(q.ey||0);if((q.ex||q.ey)&&!gnPisa(q.x,q.y)){q.ex=q.ey=0;q.x=q.bx;q.y=q.by}
 if(!(q.caido>0||q.esq>0)&&(q.ex||q.ey)&&gnLibre(q.x,q.y)){q.bx=q.x;q.by=q.y;q.ex=q.ey=0}
 q.nuevo=false;let ang=q.a;if(vr!=null)ang=vr;if(q.z===null||(i+frameN)%4===0)q.z=sueloPea(q.x,q.y);const corre=q.esq>0||q.enfT>0,bob=Math.abs(Math.sin(performance.now()/160+q.ph))*.0025;
 PEA_G.set(i,q.x,q.z+(q.caido>0?0:bob*.6*pvBob(q)),q.y,pvAng(q,ang,dt),q.caido>0?0:pvSw(q,corre,false,dt),q.esc||(q.esc=.92+((i*37)%17)/100),(q.tilt||0)+pvLean(q))}
// cuántos: la reserva se crea con los peatones (crearPeatones)
function gnReserva(){return !GN||!GN.on?0:(GN.N=window.LITE?14:matchMedia('(pointer:coarse)').matches?30:70)}
setInterval(()=>{try{gnCebras();let a=0;for(let i=PEA_N0;i<PEA.length;i++)if(PEA[i].x<1e4)a++;GN.n.anda=a;GN.ini=performance.now()-GN.t0<6000}catch(e){GN.err=String(e)}},1000);
// ---------- fin de gentenavidad.js
