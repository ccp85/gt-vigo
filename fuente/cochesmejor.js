// ---------- coches del tráfico mejorados (cochesmejor.js) ----------
// Turismo, familiar, taxi, descapotable, pickup, deportivo, furgoneta y Policía Local: el tráfico, los aparcados, los rivales de la
// carrera y los que coges en la calle. 3.ª pasada (carrocería, faros con fondo, interior abierto, suciedad y suspensión):
//  - Carrocería: una malla ordenada en columnas (del morro a la cola, dando la vuelta a las esquinas) y filas (del bajo al capó), con línea
//    de cintura marcada, aletas, morro y cola redondeados, pasos de rueda limpios, juntas de puertas, capó, maletero y paragolpes.
//  - Faros y pilotos: hueco de verdad en la chapa, con fondo oscuro, proyectores cromados, tira de luz y tapa de cristal que sigue la forma
//    de la aleta. Las tomas de aire del morro también son huecos, con sus lamas.
//  - Interior: el habitáculo está abierto por debajo de las ventanillas (suelo, puertas, salpicadero, asientos, volante y conductor) y el
//    cristal es más claro; marco de goma, montante negro y techo de chapa con canto.
//  - Suciedad: una capa de polvo y salpicaduras pegada a la chapa (bajos, detrás de las ruedas, zaga y borde de los cristales), con cuatro
//    niveles: hay coches casi limpios y otros con barro (sobre todo furgonetas y pickups).
//  - Suspensión (cm3Tick, desde updateTraffic): la carrocería es un muelle con amortiguador sobre las ruedas. Clava el morro al frenar, se
//    sienta al arrancar, se inclina en las curvas, bota en los baches y se tumba con la cuesta; las ruedas giran, viran y suben y bajan.
//    También la llevan los rivales de la carrera (cm3Rival) y el coche que conduces (cmYoTick). Luces de freno en todos (cm3Freno).
//    En el tráfico solo se calcula en los coches que se ven de cerca. ?suspension=0 la apaga; estado en window.__SUSP.
// La forma de cada tipo se calcula una vez y se comparte. Las piezas van juntas por material con el color en los vértices: unas 13 mallas por
// coche (antes 18). De lejos se esconden el interior, el conductor y la suciedad. La pintura sigue siendo de cada coche («carroceria»).
// El conductor se llama «conductor»: no sale en los coches que dejas aparcados. Con window.__COCHES_VIEJOS=true antes de jugar, los de cajas.
const CM2={geo:{}};
// L largo · W ancho entre caras de rueda · r rueda · ej ejes · top hombro · bot bajo · anc media anchura · cR/cT redondeo del morro y de la cola
// cab: x0 base del parabrisas, xh fin del parabrisas, xc fin del techo, x1 base de la luneta, yh/yc alturas, tum caída hacia dentro,
// pil montantes, vent ventanillas [desde, hasta], lun luneta · faro/pil [medio ancho interior, x donde acaba] · puertas juntas
const CM2S={
 turismo:{L:.102,W:.0475,r:.0094,ej:[.0325,-.0325],cR:.013,cT:.008,
  top:[[.051,.0232],[.046,.0262],[.036,.0284],[.02,.0298],[0,.0304],[-.03,.0312],[-.046,.0312],[-.051,.0304]],
  bot:[[.051,.0088],[.045,.0068],[-.044,.0068],[-.051,.0092]],anc:[[.051,.0232],[.03,.0239],[0,.0241],[-.03,.0241],[-.051,.0228]],
  cab:{x0:.0235,xh:.0035,xc:-.0355,x1:-.0485,yh:.0428,yc:.0428,ym:.0442,tum:.34,vent:[[.021,-.0115],[-.0135,-.0345]],lun:1},
  faro:[.56,.0385],pilo:[.6,-.0445],filP:[7,12],puertas:[.0215,-.0125,-.0335],grille:[.5,.62],plast:0},
 taxi:{L:.108,W:.0475,r:.0094,ej:[.0345,-.0345],cR:.013,cT:.010,
  top:[[.054,.0228],[.049,.0258],[.04,.0279],[.022,.0294],[0,.0303],[-.03,.0312],[-.047,.0314],[-.054,.0306]],
  bot:[[.054,.0088],[.048,.0068],[-.047,.0068],[-.054,.0094]],anc:[[.054,.0232],[.03,.0239],[0,.0241],[-.03,.0241],[-.054,.0226]],
  cab:{x0:.0235,xh:.004,xc:-.0225,x1:-.0395,yh:.0426,yc:.0422,ym:.0438,tum:.34,vent:[[.021,-.0095],[-.0115,-.0305]],lun:1},
  faro:[.55,.041],pilo:[.5,-.046],filP:[7,11],puertas:[.0215,-.0105,-.0285],grille:[.52,.62],malet:-.0425,plast:0},
 familiar:{L:.11,W:.0478,r:.0098,ej:[.035,-.0355],cR:.013,cT:.0075,
  top:[[.055,.0236],[.05,.0266],[.04,.0286],[.022,.0299],[0,.0306],[-.03,.0314],[-.05,.0314],[-.055,.0306]],
  bot:[[.055,.0092],[.049,.0072],[-.048,.0072],[-.055,.0098]],anc:[[.055,.0232],[.03,.024],[0,.0242],[-.03,.0242],[-.055,.0232]],
  cab:{x0:.0235,xh:.004,xc:-.0455,x1:-.0525,yh:.0434,yc:.0434,ym:.0448,tum:.32,vent:[[.021,-.0105],[-.0125,-.0305],[-.0322,-.0445]],osc:2,lun:1},
  faro:[.55,.0415],pilo:[.62,-.0475],filP:[6,12],puertas:[.0215,-.0115,-.0315],grille:[.54,.66],plast:1,barras:1},
 deportivo:{L:.104,W:.0505,r:.0099,ej:[.0335,-.0325],cR:.017,cT:.010,llanta:0x2c2e34,
  top:[[.052,.0184],[.046,.0212],[.036,.0238],[.022,.025],[0,.0262],[-.02,.0278],[-.036,.0288],[-.047,.0286],[-.052,.0276]],
  bot:[[.052,.007],[.046,.0054],[-.044,.0056],[-.052,.0084]],anc:[[.052,.0242],[.034,.0254],[.01,.0248],[-.012,.0248],[-.034,.0258],[-.052,.0246]],
  cab:{x0:.0185,xh:-.002,xc:-.0165,x1:-.0405,yh:.0366,yc:.0366,ym:.0374,tum:.52,vent:[[.0155,-.0165],[-.0185,-.028]],lun:1},
  faro:[.6,.0335],pilo:[.3,-.0455],filP:[8,11],puertas:[.0155,-.0165],grille:[.3,.74],plast:0},
 descapotable:{L:.1,W:.0475,r:.0094,ej:[.0325,-.032],cR:.014,cT:.010,
  top:[[.05,.0218],[.045,.0246],[.035,.0265],[.018,.0277],[0,.0282],[-.03,.029],[-.044,.0288],[-.05,.0278]],
  bot:[[.05,.0084],[.044,.0066],[-.043,.0066],[-.05,.009]],anc:[[.05,.0232],[.03,.0239],[0,.0241],[-.03,.0241],[-.05,.0228]],
  cab:{x0:.0205,xh:.0065,x1:-.0285,yh:.0402,tum:.3,abierto:1},
  faro:[.55,.0375],pilo:[.5,-.0425],filP:[7,11],puertas:[.0175,-.0145],grille:[.46,.62],malet:-.0325,plast:0},
 pickup:{L:.116,W:.051,r:.0114,ej:[.038,-.0365],cR:.011,cT:.005,tw:.009,
  top:[[.058,.0308],[.053,.0332],[.043,.0348],[.026,.0358],[0,.0366],[-.05,.0368],[-.058,.0366]],
  bot:[[.058,.0126],[.052,.0102],[-.05,.0104],[-.058,.0132]],anc:[[.058,.0246],[.036,.0257],[0,.0255],[-.036,.0257],[-.058,.025]],
  cab:{x0:.029,xh:.012,xc:-.0125,x1:-.0165,yh:.053,yc:.053,ym:.0542,tum:.24,vent:[[.0265,.0045],[.0025,-.0125]],lun:1},
  faro:[.62,.0475],pilo:[.8,-.0545],filP:[5,12],puertas:[.0265,.0035,-.0135],grille:[.58,.6],plast:1,caja:[-.0195,-.0545,.024]},
 furgoneta:{L:.112,W:.0505,r:.0102,ej:[.0375,-.036],cR:.012,cT:.004,
  top:[[.056,.0278],[.051,.0312],[.043,.0336],[.034,.0348],[.02,.0352],[-.056,.0352]],
  bot:[[.056,.0098],[.05,.0078],[-.049,.008],[-.056,.0104]],anc:[[.056,.0242],[.036,.0252],[0,.0254],[-.056,.025]],
  cab:{x0:.044,xh:.0265,xc:-.0525,x1:-.0555,yh:.0615,yc:.0632,ym:.0642,tum:.07,vent:[[.0405,.0125]],lun:.62},
  faro:[.66,.0455],pilo:[.82,-.0525],filP:[4,12],puertas:[.0395,.0115,-.0185],grille:[.56,.62],plast:1}};
CM2S.policia={...CM2S.taxi};
const CM2X=0x15161a;   // plástico negro
function cm2Partes(tipo){if(CM2.geo[tipo])return CM2.geo[tipo];
 const S=CM2S[tipo],C=S.cab,W=S.W,r=S.r,xf=S.L/2,LT=!!window.LITE,PI=Math.PI,out=new Map(),ra=r*1.15,tw=S.tw||.0078;
 const curva=K=>x=>{if(x>=K[0][0])return K[0][1];const n=K.length;if(x<=K[n-1][0])return K[n-1][1];let i=0;while(K[i+1][0]>x)i++;
  const p0=K[Math.max(0,i-1)][1],p1=K[i][1],p2=K[i+1][1],p3=K[Math.min(n-1,i+2)][1],t=(K[i][0]-x)/(K[i][0]-K[i+1][0]);
  return .5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)};
 const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
 const top=curva(S.top),anc=curva(S.anc),bB=S.bot,bot=x=>x>S.ej[0]?bB[0][1]:x<S.ej[1]?bB[3][1]:bB[1][1];   // el bajo sube por delante y por detrás de las ruedas
 // ---- recogida de piezas: cada una va a su material, con el color en los vértices
 const _c=new THREE.Color();
 const saca=k=>{let o=out.get(k);if(!o)out.set(k,o={p:[],n:[],c:[],u:[]});return o};
 const cara=(k,ps,ns,col,a=1,us)=>{const o=saca(k);_c.setHex(col??0xffffff);for(let i=0;i<ps.length;i++){const m=ns[i];o.p.push(...ps[i]);o.n.push(...(Math.hypot(m[0],m[1],m[2])>.5?m:plana(ps[0],ps[1],ps[2])||[0,1,0]));   // una normal a cero deja la pantalla en negro
  o.c.push(_c.r,_c.g,_c.b,Array.isArray(a)?a[i]:a);if(us)o.u.push(...us[i])}};
 const plana=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);return l<1e-13?null:n.map(q=>q/l)};
 const tri=(k,a,b,c,col,al)=>{const n=plana(a,b,c);if(n)cara(k,[a,b,c],[n,n,n],col,al)};
 const E_=p=>[p[0],p[1],-p[2]];
 const cuad=(k,a,b,c,d,col,al)=>{tri(k,a,b,c,col,al);tri(k,a,c,d,col,al)};
 const cuad2=(k,a,b,c,d,col,al)=>{cuad(k,a,b,c,d,col,al);cuad(k,E_(d),E_(c),E_(b),E_(a),col,al)};
 const add=(geo,k,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const g=geo.index?geo.toNonIndexed():geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));
  const o=saca(k);_c.setHex(col??0xffffff);const n=g.attributes.position.count;for(const v of g.attributes.position.array)o.p.push(v);for(const v of g.attributes.normal.array)o.n.push(v);for(let i=0;i<n;i++)o.c.push(_c.r,_c.g,_c.b,1)};
 const box=(l,h,w,k,col,x,y,z,rz=0,ry=0)=>add(new THREE.BoxGeometry(l,h,w),k,col,x,y,z,0,ry,rz);
 const cil=(a,b,h,k,col,x,y,z,rx=0,rz=0,n=12)=>add(new THREE.CylinderGeometry(a,b,h,n),k,col,x,y,z,rx,0,rz);
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const pal=(A,B,rad,k,col)=>{const d=B.clone().sub(A),ge=new THREE.CylinderGeometry(rad,rad,d.length(),6);ge.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize()));add(ge,k,col,(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2)};
 // malla en columnas y filas (media: la otra media es su espejo); las normales se calculan enteras y luego se reparte por materiales
 const malla=G=>{const nc=G.length,nr=G[0].length,N=G.map(c=>c.map(()=>[0,0,0]));
  const sm=(p,q,s)=>{const n=[0,0,0],a=G[p[0]][p[1]],b=G[q[0]][q[1]],c=G[s[0]][s[1]];const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
   n[0]=u[1]*v[2]-u[2]*v[1];n[1]=u[2]*v[0]-u[0]*v[2];n[2]=u[0]*v[1]-u[1]*v[0];const l=Math.hypot(...n);if(l<1e-13)return;const w=Math.pow(l,-.5);for(const e of[p,q,s])for(let k=0;k<3;k++)N[e[0]][e[1]][k]+=n[k]*w};
  for(let i=0;i<nc-1;i++)for(let j=0;j<nr-1;j++){sm([i,j],[i,j+1],[i+1,j+1]);sm([i,j],[i+1,j+1],[i+1,j])}
  for(let i=0;i<nc;i++)for(let j=0;j<nr;j++){const n=N[i][j];if(Math.abs(G[i][j][2])<1e-7)n[2]=0;const l=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=l}
  // vértices pegados (columnas o filas aplastadas): comparten normal
  return N};
 const suelta=(G,N,i,j,k,col,al,des=0,uv)=>{const id=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],p=id.map(([a,b])=>{const q=G[a][b],n=N[a][b];return[q[0]+n[0]*des,q[1]+n[1]*des,q[2]+n[2]*des]}),n=id.map(([a,b])=>N[a][b]);
  const aa=al==null?[1,1,1,1]:Array.isArray(al)?al:[al,al,al,al],u=uv&&id.map(([a,b])=>uv[a][b]);
  for(const t of[[0,1,2],[0,2,3]]){if(!plana(p[t[0]],p[t[1]],p[t[2]]))continue;
   cara(k,t.map(q=>p[q]),t.map(q=>n[q]),col,t.map(q=>aa[q]),u&&t.map(q=>u[q]));const e=[t[0],t[2],t[1]];
   cara(k,e.map(q=>E_(p[q])),e.map(q=>E_(n[q])),col,e.map(q=>aa[q]),u&&e.map(q=>[u[q][0]+.37,u[q][1]]))}};
 // hueco en la chapa: paredes hacia dentro y fondo
 const hueco=(G,Q,ent,pared,fondo)=>{const E=new Map(),K=(a,b)=>a[0]+'_'+a[1]+'|'+b[0]+'_'+b[1];
  for(const[i,j]of Q){const v=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]];for(let k=0;k<4;k++){const a=v[k],b=v[(k+1)%4],inv=K(b,a);if(E.has(inv))E.delete(inv);else E.set(K(a,b),[a,b])}
   const q=v.map(e=>ent(G[e[0]][e[1]]));cuad2('T',q[0],q[1],q[2],q[3],fondo)}
  for(const[a,b]of E.values()){const p=G[a[0]][a[1]],q=G[b[0]][b[1]];if(Math.abs(p[2])+Math.abs(q[2])<1e-7)continue;cuad2('T',q,p,ent(p),ent(q),pared);cuad2('T',p,q,ent(q),ent(p),pared)}};
 // ==== carrocería ====
 const nF=3.1,nT=4.6,xj=xf-S.cR,xk=-xf+S.cT,wF=anc(xj),wT=anc(xk),[fz,fx]=S.faro,[pz,px]=S.pilo,[g1,g2]=S.grille,xmor=xf-S.cR-.0012;
 const xTR=S.caja?C.x1:Math.max(C.x1,px+.0035),cols=[];const cz=(z,s)=>s>0?{x:xf-S.cR+S.cR*Math.pow(Math.max(0,1-Math.pow(z,nF)),1/nF),z:z*wF}:{x:-xf+S.cT-S.cT*Math.pow(Math.max(0,1-Math.pow(z,nT)),1/nT),z:z*wT};
 const cx=x=>x>xj?{x,z:wF*Math.pow(1-Math.pow((x-xj)/S.cR,nF),1/nF)}:x<xk?{x,z:wT*Math.pow(1-Math.pow((xk-x)/S.cT,nT),1/nT)}:{x,z:anc(x)};
 {const orden=(L,s,e=.004)=>L.sort((a,b)=>s*(a-b)).filter((v,i,A)=>!i||Math.abs(v-A[i-1])>e);
  for(const z of orden([0,.16,.32,.46,.6,.7,.78,.85,fz,g1,g2].filter(z=>z<.86),1,.006))cols.push({...cz(z,1),f:z});
  const xa=cz(.86,1).x,xb=cz(.86,-1).x,X=[];
  for(let k=0;k<=(LT?4:7);k++)X.push(mix(xa,xj,k/(LT?4:7)));for(let k=0;k<=(LT?3:5);k++)X.push(mix(xb,xk,k/(LT?3:5)));
  for(let x=xj;x>xk;x-=LT?.007:.0042)X.push(x);X.push(fx,px,C.x0,C.x1,xTR,S.malet||xk);if(S.caja)X.push(S.caja[0],S.caja[1]);
  let Y=X.filter(x=>x<=xa+1e-9&&x>=xb-1e-9);
  // columnas propias de los arcos y de las juntas: se quitan las que caen encima
  const fijas=[];for(const e of S.ej)for(let k=0,n=LT?10:18;k<=n;k++)fijas.push(e+ra*Math.cos(k*PI/n));for(const e of S.ej)fijas.push(e+ra*1.16,e-ra*1.16);
  const jun=[];for(const p of S.puertas)jun.push(p+.00017,p-.00017);jun.push(xmor+.00017,xmor-.00017);if(S.malet)jun.push(S.malet+.00017,S.malet-.00017);
  const clave=[fx,px,C.x0,C.x1,xTR,...(S.caja?S.caja.slice(0,2):[])];
  const F2=fijas.filter(x=>jun.every(j=>Math.abs(j-x)>.0002));
  Y=Y.filter(x=>clave.includes(x)||(F2.every(f=>Math.abs(f-x)>.0009)&&jun.every(j=>Math.abs(j-x)>.0008)));
  for(const x of orden([...Y,...F2,...jun],-1,.00003))cols.push(cx(x));
  for(const z of orden([0,.2,.4,.55,.7,.8,pz].filter(z=>z<.86),-1,.006))cols.push({...cz(z,-1),t:z})}
 const nc=cols.length;for(let i=0;i<nc;i++){const a=cols[Math.max(0,i-1)],b=cols[Math.min(nc-1,i+1)];let nx=b.z-a.z,nz=a.x-b.x;if(i===0){nx=1;nz=0}if(i===nc-1){nx=-1;nz=0}const l=Math.hypot(nx,nz)||1;cols[i].nx=nx/l;cols[i].nz=nz/l}
 // filas: 0 bajo (centro) · 1-3 taloneras · 4 junta del paragolpes · 5-7 costado · 8-10 banda de faros · 11 cintura · 12-15 hombro · 16… capó
 const f1=curva([[1,.36],[.55,.2],[-.55,.2],[-1,.4]]),f2=curva([[1,.6],[.75,.62],[0,.62],[-.75,.62],[-1,.58]]),f3=curva([[1,.84],[.75,.84],[0,.82],[-.75,.86],[-1,.88]]);
 const TT=[.95,.865,.85,.5,.25,0],G=[],UV=[];let ll=0;const morro=x=>ss(xj-.012,xf-.004,x),cola=x=>ss(xk+.012,-xf+.003,x);
 for(let i=0;i<nc;i++){const c=cols[i],X=c.x/xf,M_=morro(c.x),Q_=cola(c.x),yb=bot(c.x),yt=top(c.x-c.nx*(.0032+.0019*M_+.0006*Q_)),h=yt-yb,a1=yb+h*f1(X),a2=yb+h*f2(X),a3=yb+h*f3(X),M=morro(c.x),Q=cola(c.x);
  const F=[[yb,.003],[mix(yb,a1,.4),.0011],[a1-.00015,.0002],[a1+.00015,.0002+.0004*(M+Q)],[mix(a1,a2,.35),.0002+.0006*M+.0003*Q],[mix(a1,a2,.7),.0004+.0008*M+.0004*Q],[a2,.0008+.0008*M+.0002*Q],[mix(a2,a3,.35),.0008+.0010*M+.0002*Q],[mix(a2,a3,.7),.0005+.0014*M+.0003*Q],[a3,.0001+.0018*M+.0005*Q],[a3+h*.018,.0005+.0019*M+.0006*Q]];
  const y0=a3+h*.018,i0=F[10][1],R_=.0027;for(let k=1;k<=4;k++){const t=k/4*PI/2;F.push([y0+(yt-y0)*Math.sin(t),i0+R_*(1-Math.cos(t))])}
  let arc=-1,xe=0;for(const e of S.ej){const d=Math.abs(c.x-e);if(d<ra*1.17){xe=e;if(d<=ra+1e-9)arc=r+Math.sqrt(Math.max(0,ra*ra-d*d))}}
  const col=[];for(const[y_,ins]of F){const y=Math.max(y_,arc);let n=ins;if(xe){const d=Math.hypot(c.x-xe,y-r);n=Math.max(0,n-.0007)-0*d;n=mix(ins,ins*.25-.0005,Math.exp(-Math.pow((d-ra)/.0026,2)))}
   let z=c.z-c.nz*n;if(c.z<1e-7)z=0;col.push([c.x-c.nx*n,y,Math.max(0,z)])}
  col.unshift([col[0][0],col[0][1],0]);const s=col[col.length-1],crown=.0013*ss(xf-.004,xf-.018,s[0])*ss(-xf,-xf+.008,s[0]);
  for(const t of TT)col.push([s[0],s[1]+crown*(1-t*t),s[2]*t]);
  if(i){const p=cols[i-1];ll+=Math.hypot(c.x-p.x,c.z-p.z)}UV.push(col.map((q,j)=>j>15?[q[0]*30,q[2]*30]:[ll*30,q[1]*30]));G.push(col)}
 const nr=G[0].length,HOM=15;
 // el capó y el maletero avanzan siempre en orden (sin pliegues en las esquinas)
 {const m=nc>>1;for(let i=1;i<m;i++)for(let j=HOM;j<nr;j++)G[i][j][0]=Math.min(G[i][j][0],G[i-1][HOM][0]-2e-6);for(let i=nc-2;i>=m;i--)for(let j=HOM;j<nr;j++)G[i][j][0]=Math.max(G[i][j][0],G[i+1][HOM][0]+2e-6);
  for(const c of G){const x=c[HOM][0],y=top(x),k=.0013*ss(xf-.004,xf-.018,x)*ss(-xf,-xf+.008,x);c[HOM][1]=Math.max(y,c[HOM-1][1]);TT.forEach((t,q)=>c[HOM+1+q][1]=y+k*(1-t*t))}}
 const N=malla(G);
 const abre=(x,a,b)=>x<=a+1e-6&&x>=b-1e-6,quF=[],quP=[],quG=[],quH=[];
 const sucio=(p,n)=>{const h=(p[1]-bot(p[0]))/(top(p[0])-bot(p[0]));let a=.95*(1-ss(.02,.62,h));
  for(const e of S.ej){const d=Math.hypot(p[0]-e,p[1]-r);a+=(p[0]<e?.75:.35)*Math.exp(-Math.pow(Math.max(0,d-ra)/.0065,2))*(h<1?1:0)}
  a+=.5*cola(p[0])*(1-.75*ss(.3,1.1,h));if(n[1]>.6)a=Math.max(a*.5,.16);return Math.min(1,a)};
 for(let i=0;i<nc-1;i++)for(let j=0;j<nr-1;j++){const a=G[i][j],b=G[i+1][j],xa=cols[i].x,xb=cols[i+1].x,xm=(xa+xb)/2,junta=Math.abs(xa-xb)<.0004,za=cols[i].f,ta=cols[i+1].t,front=xm>xj-.02,tras=xm<xk+.006;
  if(j===0){suelta(G,N,i,j,'T',0x0c0c0e);continue}
  if(j>=HOM){ // capó, techo del maletero y hueco del habitáculo
   if(j>HOM&&(abre(xa,C.x0,C.x1)&&abre(xb,C.x0,C.x1))){if(xa<=xTR+1e-6)suelta(G,N,i,j,'T',0x1a1b1f);continue}
   if(j>HOM&&S.caja&&abre(xa,S.caja[0],S.caja[1])&&abre(xb,S.caja[0],S.caja[1]))continue;
   const capo=xm<xmor+.0002&&xm>C.x0,mal=S.malet&&xm<S.malet+.0002&&xm>-xf+.004;
   if((j===HOM+2&&(capo||mal))||(j>HOM+2&&junta&&(Math.abs(xm-xmor)<.0003||(S.malet&&Math.abs(xm-S.malet)<.0003)))){suelta(G,N,i,j,'T',0x0a0a0c);continue}}
  else{
   if(za!=null&&cols[i+1].z<=g2*wF+1e-6&&j===2){quG.push([i,j]);continue}
   if(za!=null&&cols[i+1].z<=g1*wF+1e-6&&j>=(tipo==='pickup'?5:tipo==='deportivo'?99:7)&&j<10){quH.push([i,j]);continue}
   if(j>=7&&j<10&&xb>=fx-1e-6&&cols[i].z>=fz*wF-1e-6){quF.push([i,j]);continue}
   if(j>=S.filP[0]&&j<S.filP[1]&&xa<=px+1e-6&&cols[i+1].z>=pz*wT-1e-6){quP.push([i,j]);continue}
   if(j===3&&(xm>S.ej[0]+ra||xm<S.ej[1]-ra)){suelta(G,N,i,j,'T',0x0a0a0c);continue}
   if(junta&&j<HOM&&S.puertas.some(p=>Math.abs(p-xm)<.0003)){suelta(G,N,i,j,'T',0x08080a);continue}
   if(j===1||(S.plast&&j===2)||(tras&&j===2&&cols[i+1].t!=null&&cols[i+1].z<wT*.6)){suelta(G,N,i,j,'T',CM2X);suelta(G,N,i,j,'S',0x9a8a70,[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([p,q])=>sucio(G[p][q],N[p][q])*.8),.00009,UV);continue}
   // aleta de plástico alrededor de las ruedas (familiar, pickup, furgoneta)
   }
  suelta(G,N,i,j,'P');
  suelta(G,N,i,j,'S',0x9a8a70,[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([p,q])=>sucio(G[p][q],N[p][q])),.00009,UV)}
 // punto de la chapa en el morro o la cola (z como fracción, fila) y costado (x, y) → z
 const en=(z,j,s)=>{const L=cols.map((c,i)=>i).filter(i=>s>0?cols[i].f!=null:cols[i].t!=null),w=s>0?wF:wT;let a=L[0],b=L[1];for(let k=0;k<L.length-1;k++){const u=cols[L[k]].z/w,v=cols[L[k+1]].z/w;if((z-u)*(z-v)<=0){a=L[k];b=L[k+1];break}}
  const u=cols[a].z/w,v=cols[b].z/w,t=u===v?0:(z-u)/(v-u),j0=Math.floor(j),e=j-j0,p=(i,k)=>{const q=G[i][j0],m=G[i][Math.min(nr-1,j0+1)];return mix(q[k],m[k],e)};return[0,1,2].map(k=>mix(p(a,k),p(b,k),t))};
 const lado=(x,y)=>{let i=0;while(i<nc-2&&cols[i+1].x>x)i++;const t=(cols[i].x-x)/((cols[i].x-cols[i+1].x)||1),zz=k=>{const c=G[k];for(let j=1;j<HOM;j++)if(y>=c[j][1]&&y<=c[j+1][1]){const d=c[j+1][1]-c[j][1];return mix(c[j][2],c[j+1][2],d?(y-c[j][1])/d:0)}return y<c[1][1]?c[1][2]:c[HOM][2]};return mix(zz(i),zz(i+1),t)};
 // ---- faros: hueco, proyectores con aro, tira de luz de día e intermitente; tapa transparente con la forma de la aleta
 const yMed=Q=>{let s=0,n=0;for(const[i,j]of Q){s+=G[i][j][1]+G[i][j+1][1];n+=2}return s/n};
 if(quF.length){const ym=yMed(quF),dF=.0034;hueco(G,quF,p=>[p[0]-dF*(.55+.45*ss(xf-.012,xf-.002,p[0])),mix(ym,p[1],.86),p[2]-.0013*(p[2]/wF)],0x1a1b1f,0x24262b);
  for(const[i,j]of quF)suelta(G,N,i,j,'V',0xdfe9f2,.13);
  const gB=new THREE.CylinderGeometry(1,.55,1,LT?10:16,1,true),gD=new THREE.SphereGeometry(1,LT?8:12,LT?5:8);gB.rotateZ(-PI/2);
  const zs=S.faro[2]||[fz+.1,Math.min(.9,fz+.25)];
  for(const s of[1,-1]){zs.forEach((z,k)=>{const p=en(Math.min(.8,z),8.5,1),hL=en(Math.min(.8,z),10,1)[1]-en(Math.min(.8,z),7,1)[1],R0=Math.min(.0017,hL*.4),x=p[0]-.0019-(z>.8?(z-.8)*.02:0),zz=s*(z>.8?z*wF*.985:p[2]);
    const gg=gB.clone();const gi=gg.index.array;for(let q=0;q<gi.length;q+=3){const t=gi[q];gi[q]=gi[q+1];gi[q+1]=t}gg.computeVertexNormals();
    add(gg,'C',0,x,p[1]+hL*.06,zz,0,0,0,.0016,R0,R0);add(gB,'T',0x0d0d10,x,p[1]+hL*.06,zz,0,0,0,.0016,R0*1.02,R0*1.02);
    add(gD,'F',0,x-.0004,p[1]+hL*.06,zz,0,0,0,R0*.62,R0*.62,R0*.62)});
   // tira de luz de día por abajo, siguiendo el hueco
   const fi=quF.filter(q=>q[1]===7).map(q=>q[0]);for(const i of fi){const e=q=>{const p=G[q][7],u=G[q][10];return[p[0]-.0009*(cols[q].nx||0)-.0002,mix(p[1],u[1],.1),(p[2]-.0009*cols[q].nz)*s]};const a=e(i),b=e(i+1),t=.00042;const A2=[a[0],a[1]+t,a[2]],B2=[b[0],b[1]+t,b[2]];
    if(s>0)cuad('F',a,A2,B2,b);else cuad('F',b,B2,A2,a)}
   const q=fi[fi.length-1],o=G[q][8];box(.0016,.0009,.0004,'T',0xff8a14,o[0],o[1]+.0004,s*(o[2]-.0011))}}
 // ---- tomas de aire: hueco con lamas
 if(quG.length){const y=yMed(quG);hueco(G,quG,p=>[p[0]-.0032,mix(y,p[1],.9),p[2]*.97],0x0c0c0e,0x060607);const p=en(0,2.5,1);for(const d of LT?[0]:[-.0007,.0007])box(.0006,.0003,g2*wF*1.9,'T',0x26272c,p[0]-.0016,y+d,0)}
 if(quH.length){const y=yMed(quH),a=en(0,quH[0][1],1),b=en(0,10,1),h=b[1]-a[1],n=tipo==='pickup'?4:3;hueco(G,quH,p=>[p[0]-.0026,mix(y,p[1],.9),p[2]*.97],0x0c0c0e,0x060607);
  for(let k=0;k<n;k++){const t=(k+.5)/n;box(.0009,h*.09,g1*wF*1.86,tipo==='pickup'||tipo==='taxi'||tipo==='policia'?'C':'T',0x2b2c31,mix(a[0],b[0],t)-.0014,mix(a[1],b[1],t),0)}}
 // ---- pilotos: hueco rojo oscuro, barra de luz, marcha atrás e intermitente; tapa roja
 if(quP.length){const ym=yMed(quP);hueco(G,quP,p=>[p[0]+.0026,mix(ym,p[1],.88),p[2]-.001*(p[2]/wT)],0x3a0d0d,0x4a1010);for(const[i,j]of quP)suelta(G,N,i,j,'V',0xc01210,.5);
  const ja=S.filP[0],jb=S.filP[1],zi=pz+.05,zo=.86,a=en(zi,ja,-1),b=en(Math.min(.8,zo),ja,-1),u=en(zi,jb,-1),h=u[1]-a[1],alto=h>.007,za=a[2],zb=wT*(alto?.93:.84);
  for(const s of[1,-1]){if(alto){for(const z of[za+.0006,zb-.0012])box(.0006,h*.72,.0007,'R',0,a[0]+.0013,a[1]+h*.5,s*z);box(.0006,.0007,zb-za-.0014,'R',0,a[0]+.0013,a[1]+h*.82,s*(za+zb)/2);
     box(.0008,h*.16,Math.max(.0006,(zb-za)*.45),'T',0xffffff,a[0]+.0014,a[1]+h*.24,s*(za+zb)/2);box(.0008,h*.14,Math.max(.0006,(zb-za)*.45),'T',0xff8a14,a[0]+.0014,a[1]+h*.46,s*(za+zb)/2)}
   else{for(const t of[.26,.74])box(.0006,.0006,zb-za,'R',0,a[0]+.0013,a[1]+h*t,s*(za+zb)/2);box(.0007,h*.2,(zb-za)*.26,'T',0xffffff,a[0]+.0015,a[1]+h*.5,s*(za+(zb-za)*.2));box(.0007,h*.2,(zb-za)*.26,'T',0xff8a14,a[0]+.0015,a[1]+h*.5,s*(za+(zb-za)*.6))}}}
 // ---- matrículas (con sus siete signos), escape, bajos
 const matric=(x,y,s,rz)=>{box(.0005,.0029,.0128,'T',0x101114,x,y,0,rz);box(.0005,.0025,.0122,'T',0xf2f2ee,x+s*.00022,y,0,rz);box(.0005,.0025,.0012,'T',0x1f4f9a,x+s*.00026,y,-s*-.0055,rz);if(!LT)for(let k=0;k<7;k++)box(.0004,.0014,.00075,'T',0x14151a,x+s*.00034,y,s*(.0037-k*.0013-(k>3?.0006:0)),rz)};
 {const p=en(0,3.6,1);matric(p[0]+.0004,p[1]+(tipo==='deportivo'?-.0002:.0003),1,0);const q=en(0,S.filP[1]-S.filP[0]>5||tipo==='pickup'?6:6.4,-1);matric(q[0]-.0003,q[1],-1,0);
  const e=en(.55,1,-1);for(const s of tipo==='deportivo'?[1,-1]:[-1]){cil(.0011,.0011,.005,'C',0,e[0]+.0016,e[1]+.0004,s*e[2],0,PI/2,10);cil(.0009,.0009,.0051,'T',0x050505,e[0]+.0015,e[1]+.0004,s*e[2],0,PI/2,8)}}
 // caja negra entre las ruedas: cierra los pasos de rueda y los bajos
 for(const e of S.ej)box(ra*2.02,ra+r-bot(0)-.0004,W-tw*2-.0022,'T',0x09090b,e,(ra+r+bot(0))/2,0);box(S.L*.8,.003,W*.62,'T',0x0b0b0d,0,bot(0)+.0006,0);
 // ==== habitáculo ====
 const cuba=(x0,x1,yf,k,col)=>{const L=cols.map((c,i)=>i).filter(i=>abre(cols[i].x,x0,x1)),J=HOM+1;for(let q=0;q<L.length;q++){const i=L[q],p=G[i][J],f=[p[0],yf,p[2]*.94];
   if(q<L.length-1){const m=L[q+1],p2=G[m][J],f_=[p2[0],yf,p2[2]*.94];cuad2(k,f,f_,p2,p,col);cuad2(k,[p[0],yf,0],[p2[0],yf,0],f_,f,col)}
   if(q===0)cuad2(k,[p[0],yf,0],f,p,[p[0],p[1]+.0012,0],col);if(q===L.length-1)cuad2(k,f,[p[0],yf,0],[p[0],p[1]+.0012,0],p,col)}};
 const yS=bot(0)+.0024;cuba(C.x0,xTR,yS,'I',0x26272c);if(S.caja)cuba(S.caja[0],S.caja[1],S.caja[2],'T',0x1b1c20);
 // costuras de la caja de la pickup
 if(S.caja)for(let z=-.018;z<.0185;z+=.004)box(S.caja[0]-S.caja[1]-.001,.0006,.0012,'T',0x2b2c31,(S.caja[0]+S.caja[1])/2,S.caja[2]+.0003,z);
 let gt=()=>0;
 {const ze0=x=>{let i=0;while(i<nc-2&&cols[i+1].x>x)i++;const t=(cols[i].x-x)/((cols[i].x-cols[i+1].x)||1);return mix(G[i][HOM+1][2],G[i+1][HOM+1][2],t)-.0001},yB=x=>top(x)-.00015;
  const P=[],nW=LT?4:7,nR=LT?4:6;   // perfil: [x, y, zona] · 0 parabrisas · 1 techo · 2 luneta
  const y0=yB(C.x0),y1=C.abierto?0:yB(C.x1);
  for(let k=0;k<=nW;k++){const t=k/nW*(C.abierto?1:.94);P.push([mix(C.x0,C.xh,t),mix(y0,C.yh,t)+Math.sin(t*PI)*.0011,0])}
  if(!C.abierto){const pend=(C.yh-y0)/(C.x0-C.xh);const xt=x=>{const t=(C.xh-x)/(C.xh-C.xc);return mix(C.yh,C.yc,t)+(C.ym-(C.yh+C.yc)/2)*Math.pow(Math.max(0,1-Math.pow(Math.abs(2*t-1),2.2)),1)};
   const xs=[];for(let k=0;k<=(LT?5:9);k++)xs.push(mix(C.xh-.0004,C.xc,k/(LT?5:9)));for(const v of C.vent)for(const x of v)if(x<C.xh-.001&&x>C.xc+.0005)xs.push(x);
   xs.sort((a,b)=>b-a);xs.filter((v,i,A)=>!i||A[i-1]-v>.0005||C.vent.some(q=>q.includes(v))).forEach(x=>P.push([x,xt(x),1]));
   const n0=P.length;for(let k=1;k<=nR;k++){const t=k/nR;P.push([mix(C.xc-.0002,C.x1,t),mix(C.yc,y1,t)+Math.sin(t*PI)*(C.xc-C.x1>.01?.0011:.0004)-(k===1?.0002:0),2])}}
  gt=x=>{for(let i=0;i<P.length-1;i++)if(P[i][0]>=x&&P[i+1][0]<=x)return mix(P[i][1],P[i+1][1],(P[i][0]-x)/((P[i][0]-P[i+1][0])||1));return top(x)};
  const T2=[.985,.93,.895,.62,.32,0],H=[];
  for(const[x,y,z]of P){const b=yB(x),zb=ze0(x),h=Math.max(0,y-b),ze=zb-h*C.tum-.0006*ss(0,.004,h),bz=v=>mix(zb,ze,v)+.0022*h/.014*v*(1-v),m=.0017,col=[];
   const v1=Math.min(h,.0006),v3=Math.max(v1,h-m),v2=Math.max(v1,v3-.0005);for(const v of[0,v1,mix(v1,v2,.5),v2,v3,h])col.push([x,b+v-(v===h?Math.min(.0007,h*.4):0),bz(h?v/h:0)]);
   const bow=(z===0?.0042:z===2?-.0022*Math.min(1,(C.xc-C.x1)/.01):0)*(z===0?1-.55*(y-y0)/(C.yh-y0):1),cr=z===1?.0009:.0006;
   for(const t of T2)col.push([x+bow*(1-t*t),y-(t>.95?.00025:0)+cr*(1-t*t)*Math.min(1,h/.006),ze*t]);H.push(col)}
  const NH=malla(H),uvH=H.map((c,i)=>c.map(q=>[q[0]*30+q[2]*8,q[1]*30]));const vid=(i,j,osc,su)=>{suelta(H,NH,i,j,'V',osc?0x050608:0x0d1418,osc?.72:.4);suelta(H,NH,i,j,'S',0x9a8c76,su,.00009,uvH)};
  for(let i=0;i<P.length-1;i++){const xm=(P[i][0]+P[i+1][0])/2,z=P[i+1][2]===1&&P[i][2]===0?1:P[i+1][2],vi=C.abierto?-1:C.vent.findIndex(([a,b])=>xm<a&&xm>b),frg=C.lun<1&&z===2;
   for(let j=0;j<H[0].length-1;j++){
    if(j<5){if(C.abierto)continue;
     if(j===0){suelta(H,NH,i,j,'T',0x0a0a0c);continue}
     if(vi>=0&&j<3){vid(i,j,C.osc!=null&&vi>=C.osc,j===1?[.35,.1,.1,.35]:[.1,.08,.08,.1]);continue}
     if(vi>=0&&j===3){suelta(H,NH,i,j,'T',0x0a0a0c);continue}
     const entre=C.vent.some((v,k)=>k&&xm<C.vent[k-1][1]+1e-6&&xm>v[0]-1e-6);if(entre&&j<4){suelta(H,NH,i,j,'T',0x0a0a0c);continue}
     suelta(H,NH,i,j,'P');suelta(H,NH,i,j,'S',0x9a8a70,[.22,.14,.14,.22],.00009,uvH);continue}
    if(C.abierto){if(j===5||j===6||j===7)suelta(H,NH,i,j,'T',0x0f0f12);else suelta(H,NH,i,j,'V',0x0d1418,.3);continue}
    if(z===0||(z===2&&C.lun)){const v=z===2?(i-(P.length-1-nR)+.5)/nR:0;if(j<=6){suelta(H,NH,i,j,'P');continue}
     if(frg&&v>C.lun){suelta(H,NH,i,j,'P');continue}
     if(j===7||(frg&&j>9)){suelta(H,NH,i,j,'T',0x0a0a0c);continue}
     // el limpiaparabrisas deja limpio el centro
     const e=z===0?(j===8?[.34,.16,.16,.34]:.06):[.4,.34,.34,.4];vid(i,j,z===2&&(C.osc!=null||frg),e);continue}
    suelta(H,NH,i,j,'P');suelta(H,NH,i,j,'S',0x9a8a70,.13,.00009,uvH)}}
  if(C.abierto){const a=H[H.length-1];for(const s of[1,-1]){for(let i=0;i<H.length-1;i++)pal(V3(H[i][5][0],H[i][5][1],s*H[i][5][2]),V3(H[i+1][5][0],H[i+1][5][1],s*H[i+1][5][2]),.0006,'T',0x101114)}
   for(let j=5;j<a.length-1;j++)for(const s of[1,-1])pal(V3(a[j][0],a[j][1],s*a[j][2]),V3(a[j+1][0],a[j+1][1],s*a[j+1][2]),.0006,'T',0x101114)}
  // forro del techo (para que por dentro no se vea a través)
  if(!C.abierto)for(let i=0;i<P.length-1;i++)if(P[i][2]===1&&P[i+1][2]===1){const a=H[i][5],b=H[i+1][5];cuad2('I',[a[0],a[1]-.0006,0],[a[0],a[1]-.0006,a[2]],[b[0],b[1]-.0006,b[2]],[b[0],b[1]-.0006,0],0x8d8a82)}}
 // retrovisores: carcasa redondeada, pie y espejo mirando hacia atrás
 {const x=C.x0-.0052,y=top(x)+.0024,z=G.length&&lado(x,top(x)-.0004);const gR=new THREE.SphereGeometry(1,LT?8:14,LT?6:10);
  for(const s of[1,-1]){add(gR,'P',0,x,y,s*(z+.0021),0,s*.15,0,.0017,.0017,.0024);box(.0004,.0021,.0032,'C',0,x-.0017,y,s*(z+.0021),0,s*.15);box(.0014,.0007,.003,'T',CM2X,x+.0002,y-.0015,s*(z-.0002))}}
 // manetas, limpiaparabrisas, aleta de antena, tercera luz de freno, repetidores
 {const pu=S.puertas.slice(1);for(const p of pu){if(tipo==='furgoneta'&&p<0)continue;const x=p+.0042,y=mix(bot(x),top(x),.78);for(const s of[1,-1]){box(.0036,.0008,.0006,'P',0,x,y,s*(lado(x,y)+.0004));box(.003,.0010,.0002,'T',0x0a0a0c,x,y-.0003,s*(lado(x,y)+.00008))}}
  for(const zz of[-.0045,.0062]){const x=C.x0+.0036-Math.abs(zz)*.12;box(.0005,.0004,.0118,'T',0x08080a,x-.0009,top(C.x0)+.0016,zz,0,.06)}
  const xi=S.ej[0]-ra-.0022,yi=mix(bot(xi),top(xi),.66);for(const s of[1,-1])box(.0018,.0006,.0003,'T',0xff8a14,xi,yi,s*(lado(xi,yi)+.0001));
  if(!C.abierto&&tipo!=='furgoneta'&&tipo!=='pickup'){const x=C.xc+.003;add(new THREE.ConeGeometry(.0011,.0022,4),'P',0,x,gt(x)+.0015,0,0,PI/4,.5,1.3,1,.35);box(.0008,.0005,.007,'R',0,C.xc-.0006,gt(C.xc)-.0001,0)}
  if(tipo==='furgoneta')box(.0006,.0008,.01,'R',0,C.xc-.0008,gt(C.xc)-.0014,0)}
 // ---- lo propio de cada tipo
 if(tipo==='taxi'){const yT=gt(-.008);box(.0125,.0036,.0085,'T',0xf2f2ee,-.007,yT+.0024,0);box(.0042,.0026,.0034,'K',0,-.0012,yT+.0052,0);
  for(const s of[1,-1])for(let k=0;k<12;k++){const x=.0225-k*.0045,y=.0196;if(Math.abs(x)>.024)continue;box(.0046,.003,.0003,'T',0x1f4f8a,x,y,s*(lado(x,y)+.00012))}}
 if(S.barras)for(const s of[1,-1]){const z=s*(ZT(-.02)*.86);pal(V3(-.001,gt(-.001)+.0014,z),V3(-.042,gt(-.042)+.0014,z),.0006,'C');for(const x of[-.002,-.021,-.041])box(.0022,.0016,.0011,'T',CM2X,x,gt(x)+.0005,z)}
 if(tipo==='deportivo'){const y=top(-xf+.006);box(.0085,.0009,W*.84,'P',0,-xf+.0055,y+.0048,0,.1);for(const s of[1,-1]){box(.0036,.0046,.0008,'T',CM2X,-xf+.0062,y+.0024,s*.0135);box(.0072,.0032,.0005,'P',0,-xf+.0055,y+.0044,s*W*.42);
   box(.009,.00035,.0022,'T',0x0a0a0c,.032,top(.032)+.0011,s*.0085)}for(const z of[-.0085,-.0028,.0028,.0085])box(.004,.0026,.0004,'T',0x0a0a0c,-xf+.0016,bot(-xf)+.0004,z)}
 if(tipo==='pickup'){pal(V3(-.0185,.0368,.021),V3(-.0185,.047,.0165),.0009,'T',CM2X);pal(V3(-.0185,.0368,-.021),V3(-.0185,.047,-.0165),.0009,'T',CM2X);pal(V3(-.0185,.047,-.0165),V3(-.0185,.047,.0165),.0009,'T',CM2X);
  for(const s of[1,-1])box(.032,.0012,.0032,'T',0x17181c,.0045,bot(0)-.0008,s*(W/2-.0012))}
 if(tipo==='furgoneta'){for(const s of[1,-1]){const zz=x=>s*(ZT(x)+.0002);box(.047,.0006,.0004,'T',0x101114,-.0285,.0352,s*(lado(-.02,.0345)+.0003));
   box(.0003,.0235,.0004,'T',0x0a0a0c,-.0185,.0475,s*(anc(-.02)*.95-.0013))}
  pal(V3(-xf-.0001,.0268,0),V3(-xf-.0001,.035,0),.00025,'T',0x0a0a0c);pal(V3(C.x1+.0021,.036,0),V3(C.xc+.0001,C.yc,0),.00025,'T',0x0a0a0c);for(const s of[1,-1])for(const y of[.022])box(.0008,.0022,.0012,'T',CM2X,-xf+.0001,y,s*W*(y>.04?.4:.44))}
 function ZT(x){const b=top(x),h=gt(x)-b;return anc(x)*.94-.0026-h*C.tum}
 if(tipo==='furgoneta'||tipo==='pickup')for(const s of[1,-1]){const x=S.ej[1]-ra-.0006;box(.0004,.0062,.0062,'T',0x0a0a0c,x,bot(x)-.0016,s*(W/2-.0036))}
 // ---- por dentro: salpicadero, volante, asientos, consola, banqueta y el conductor (sale en varias ropas)
 const furg=tipo==='furgoneta',pick=tipo==='pickup',dos=furg||tipo==='deportivo'||tipo==='descapotable',Lc=C.x0-C.x1;
 const xs=furg?.0135:pick?.0065:tipo==='deportivo'?-.0075:C.abierto?-.0045:-.002,yR=C.abierto?top(xs)+.017:gt(xs),kk=Math.max(.84,Math.min(1.02,(yR-yS)/.0345)),ys=Math.min(yR-.0045-.0185*kk,yS+(furg||pick?.0135:.0095)),zS=anc(xs)*.42,xr=dos?null:pick?-.0095:xs-.0225;
 {const xa=C.x0-.0005,ya=top(C.x0),zc=anc(xa)*.9,xp=furg||pick?xs+.0165:Math.max(xs+.0155,C.x0-.0075);
  box(xa-xp,.0052,zc*1.86,'I',0x202126,(xa+xp)/2,ya-.0022,0);box(.0016,.0012,zc*1.84,'I',0x3a3b41,xp,ya-.0016,0);
  box(.0034,.0014,.0076,'I',0x18191d,xp+.0014,ya+.0009,-zS);box(.0005,.0032,.0062,'I',0x2d6fa8,xp-.0002,ya+.0012,0,-.15);box(.0004,.0014,.0056,'I',0x5fb2e6,xp-.0004,ya+.0006,-zS);
  for(const z of[-.6,-.2,.2,.8])box(.0004,.0011,.0028,'I',0x0a0a0c,xp-.0009,ya-.0012,z*zc);
  box(.016,.0044,.0044,'I',0x2a2b31,xs+.0052,ys-.0026,0);add(new THREE.SphereGeometry(.00075,8,6),'I',0xb9bec6,xs+.0085,ys+.0016,0);cil(.0002,.0002,.002,'I',0x0d0d10,xs+.0085,ys+.0005,0);
  if(!C.abierto){const xe=C.xh+.0022;box(.0008,.0016,.0056,'I',0x101114,xe,gt(C.xh)-.0024,0)}
  // asientos: base, respaldo con laterales y reposacabezas (la tapicería cambia de un coche a otro)
  const as=(x,z,w,k=kk)=>{box(.0092,.0026,w,'Q',0xffffff,x+.0006,ys-.0012,z);for(const s of[1,-1]){box(.0086,.0032,w*.16,'Q',0xb8b8b8,x+.0004,ys-.0006,z+s*w*.45);box(.0028,.0112*k,w*.15,'Q',0xb8b8b8,x-.0043,ys+.0054*k,z+s*w*.43,.2)}
    box(.0022,.013*k,w*.86,'Q',0xffffff,x-.005,ys+.0058*k,z,.2);box(.0018,.0034,Math.min(.0066,w*.6),'Q',0xe2e2e2,x-.0066,ys+.0142*k,z,.2)};
  for(const s of[1,-1])as(xs,s*zS,.0112);
  if(xr!=null){const zz=zS*3;box(.0086,.0026,zz,'Q',0xffffff,xr+.0006,ys-.0008,0);box(.0022,.0116*kk,zz,'Q',0xffffff,xr-.0048,ys+.0056*kk,0,.22);for(const z of[-1,0,1])box(.0016,.003,.006,'Q',0xd8d8d8,xr-.0064,ys+.0128*kk,z*zS*.98,.22);
   if(!pick){const x=(xr-.0066+C.x1)/2;box(Math.max(.002,xr-.0066-C.x1),.0006,zS*3.5,'I',0x1a1b1f,x,top(x)-.0003,0)}}
  if(furg)box(.0008,.0225,W*.76,'I',0x55585e,.0052,.0452,0);
  const xw=xs+.0095*kk,yw=ys+.0085*kk,zw=-zS;
  {const gV=new THREE.TorusGeometry(.0034,.0005,6,LT?12:20);gV.rotateY(PI/2);gV.rotateZ(-.45);add(gV,'I',0x0c0c0f,xw,yw,zw);const gC=new THREE.CylinderGeometry(.0012,.0012,.0014,10);gC.rotateZ(PI/2);gC.rotateZ(-.45);add(gC,'I',0x1a1b1f,xw+.0004,yw+.0002,zw);for(const a of[-1,1])box(.0004,.0006,.0026,'I',0x2a2b30,xw+.0002,yw,zw+a*.0021)}
  pal(V3(xw+.0006,yw+.0003,zw),V3(xp+.001,ya-.0016,zw),.0006,'I',0x101114);
  const xh=xs-.0016,D='D';
  add(new THREE.SphereGeometry(1,LT?8:12,LT?6:10),D+'S',0,xh-.0014,ys+.0066*kk,zw,0,0,.18,.0031,.0072*kk,.0054);
  add(new THREE.CylinderGeometry(.0011,.0012,.0024,8),D+'H',0,xh-.0034,ys+.0134*kk,zw,0,0,.12);
  add(new THREE.SphereGeometry(.0025,LT?8:14,LT?6:12),D+'H',0,xh-.0034,ys+.016*kk,zw,0,0,0,1,1.18,.88);add(new THREE.SphereGeometry(.0005,6,5),D+'H',0,xh-.0009,ys+.0158*kk,zw);
  add(new THREE.SphereGeometry(.00268,LT?8:14,7,0,PI*2,0,PI*.52),D+'E',0,xh-.0039,ys+.0165*kk,zw,0,0,.38,1,1.1,.92);
  for(const s of[1,-1]){box(.0002,.0003,.0005,D+'X',0,xh-.00103,ys+.0165*kk,zw+s*.0009);
   const sh=V3(xh-.003,ys+.0116*kk,zw+s*.0047),ma=V3(xw-.0006,yw+.0012,zw+s*.003),co=V3(xh+.0022,ys+.0058*kk,zw+s*.0056);pal(sh,co,.00105,D+'S');pal(co,ma,.00085,D+'S');add(new THREE.SphereGeometry(.0008,6,5),D+'H',0,ma.x,ma.y,ma.z);add(new THREE.SphereGeometry(.0013,6,5),D+'S',0,sh.x,sh.y,sh.z);
   pal(V3(xh+.0004,ys+.0014,zw+s*.0022),V3(xh+.0092,ys+.0022,zw+s*.0026),.0013,D+'X')}}
 // ---- Policía Local: banda de cuadros, puente de luces y defensa
 if(tipo==='policia'){const yT=gt(-.008);box(.0108,.0014,.022,'T',CM2X,-.007,yT+.0014,0);box(.0092,.0024,.0098,'Z',0,-.007,yT+.0032,.0054);box(.0092,.0024,.0098,'Y',0,-.007,yT+.0032,-.0054);
  const x0=.0225,x1=-.0225,n=LT?10:16,dx=(x0-x1)/n,yq=.0166,hq=.0021;
  for(const s of[1,-1])for(let i=0;i<n;i++){const x=x0-dx*(i+.5);for(let f=0;f<2;f++){const y=yq+hq*(f+.5);box(dx*.98,hq*.98,.0003,'T',(i+f)%2?0xf2f2ee:0x3a8fd8,x,y,s*(lado(x,y)+.00014))}const y=yq+hq*2+.0006;box(dx*1.01,.0012,.0003,'T',0x0b2a4a,x,y,s*(lado(x,y)+.00014))}
  const p=en(0,3,1);box(.0014,.0036,.022,'T',CM2X,p[0]+.0016,p[1]+.0008,0);for(const s of[1,-1])box(.0014,.0062,.0016,'T',CM2X,p[0]+.0014,p[1]+.0008,s*.0105)}
 // ==== rueda: neumático con flanco y hombros, llanta hundida de cinco radios dobles, disco de freno y buje (cara de fuera hacia +z) ====
 {const k='W',lat=(L,col)=>{const g=new THREE.LatheGeometry(L.map(([a,b])=>new THREE.Vector2(a*r,b*tw)),LT?14:26);g.rotateX(PI/2);g.computeVertexNormals();add(g,k,col)},ll_=S.llanta||0xb4b8be;
  // perfil [radio, eje]: el torno gira alrededor de Y y luego se tumba
  lat([[.62,-.5],[.9,-.5],[.98,-.42],[1,-.3],[1,.3],[.98,.42],[.93,.49],[.8,.53],[.7,.5],[.68,.47]],0x17171a);
  lat([[.7,.5],[.68,.52],[.655,.5],[.64,.42]],ll_);lat([[.64,.42],[.62,.2],[.6,-.1]],0x4a4c52);
  const di=(R0,z,col,n=22)=>{const g=new THREE.CircleGeometry(R0*r,LT?12:n);add(g,k,col,0,0,z*tw)};di(.62,.02,0x0b0b0d);di(.47,.1,0x7d7a78);di(.2,.16,0x24252a);
  box(r*.2,r*.42,.0006,k,0x3a3c42,-r*.34,r*.12,.14*tw);
  for(let q=0;q<5;q++)for(const e of[-.13,.13]){const an=q*PI*2/5+.3+e,g=new THREE.BoxGeometry(r*.52,r*.085,tw*.1);add(g,k,ll_,Math.cos(an)*r*.4,Math.sin(an)*r*.4,tw*.38,0,0,an+e*.8)}
  const gb=new THREE.CylinderGeometry(r*.13,r*.17,tw*.16,LT?8:14);gb.rotateX(PI/2);add(gb,k,ll_,0,0,tw*.4);const gc=new THREE.CylinderGeometry(r*.07,r*.07,tw*.17,8);gc.rotateX(PI/2);add(gc,k,0x24252a,0,0,tw*.41)}
 const GE=new Map();for(const[k,o]of out){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
  if('VS'.includes(k))g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,4));else if('TIQW'.includes(k)){const c=[];for(let i=0;i<o.c.length;i+=4)c.push(o.c[i],o.c[i+1],o.c[i+2]);g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
  if(k==='S')g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));if(k==='W')g.type='CylinderGeometry';   // vestirCoche no pinta la silueta de las ruedas
  g.computeBoundingSphere();GE.set(k,g)}
 return CM2.geo[tipo]={GE,var:{}}}
// junta varias piezas con un color cada una en una sola malla
function cm2Tinte(L){const p=[],n=[],c=[],q=new THREE.Color();for(const[g,col]of L){if(!g)continue;q.setHex(col);const a=g.attributes,k=a.color;for(const v of a.position.array)p.push(v);for(const v of a.normal.array)n.push(v);
  for(let i=0;i<a.position.count;i++)c.push(q.r*(k?k.getX(i):1),q.g*(k?k.getY(i):1),q.b*(k?k.getZ(i):1))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeBoundingSphere();return g}
// interior y conductor: tapicería, ropa, piel y pelo (unas cuantas combinaciones por tipo, compartidas)
const CM2R={Q:[0x3a3c42,0x2a2a30,0x6a5a4a,0x8a7458,0x4a5058],D:[[0x2c3e6b,0xe8b48a,0x2a1c14],[0xb8232a,0xd69a72,0x4a3220],[0x2f4a36,0xa86a46,0x111111],[0xd8d4ca,0x6e4428,0x111111],[0x33363d,0xf0c8a8,0x8a6a3a],[0xc98a2a,0xe8b48a,0xb9b4ad]]};
const cm2Az=a=>a[(Math.random()*a.length)|0];
function cm2SinConductor(g){if(g)g.traverse(o=>{if(o.name==='conductor')o.visible=false});return g}
// polvo y salpicaduras: textura que se repite, solo cambia la transparencia
function cm2Mugre(){if(CM2.mug)return CM2.mug;const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 g.fillStyle='rgba(255,255,255,.5)';g.fillRect(0,0,n,n);const man=(x,y,R0,a,q)=>{for(const dx of[-n,0,n])for(const dy of[-n,0,n]){if(x+dx<-R0||x+dx>n+R0||y+dy<-R0||y+dy>n+R0)continue;const d=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,R0);d.addColorStop(0,`rgba(255,255,255,${a})`);d.addColorStop(q,`rgba(255,255,255,${a*.8})`);d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(x+dx-R0,y+dy-R0,R0*2,R0*2)}};
 g.globalCompositeOperation='destination-out';for(let k=0;k<46;k++)man(rnd()*n,rnd()*n,12+rnd()*30,.16+rnd()*.2,.3);
 g.globalCompositeOperation='source-over';for(let k=0;k<40;k++)man(rnd()*n,rnd()*n,8+rnd()*22,.12+rnd()*.22,.4);for(let k=0;k<900;k++)man(rnd()*n,rnd()*n,.8+rnd()*rnd()*3.4,.35+rnd()*.6,.6);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 CM2.mug=[.4,.7,.92,1].map(o=>new THREE.MeshStandardMaterial({color:o===1?0xd9c3a4:0xffffff,map:t,vertexColors:true,transparent:true,opacity:o,depthWrite:false,roughness:1,metalness:0,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));return CM2.mug}
function mkVehiculo(tipo,col){if(tipo==='moto'&&typeof motoHay==='function'&&motoHay())try{return motoTrafico(col)}catch(e){console.warn('motosreal',e)}if(window.__COCHES_VIEJOS||!CM2S[tipo])return mkVehiculo0(tipo,col);
 let D;try{D=cm2Partes(tipo)}catch(e){console.warn('cochesmejor',e);return mkVehiculo0(tipo,col)}
 const g=new THREE.Group(),S=CM2S[tipo],GE=D.GE;
 const CROM=MV(0xc9ccd2,.3,.7),FARO=MV(0xfff6dc,.2),PILO=MV(0xc83a2a,.3);if(!CROM.userData.ref){CROM.userData.ref=1;CROM.roughness=.18;CROM.metalness=.9;REFLEJAN.add(CROM)}if(!FARO.userData.faro){FARO.userData.faro='f';FARO.emissive=new THREE.Color(0xfff2c0);PILO.userData.faro='p';PILO.emissive=new THREE.Color(0xff2a1a);FAROMATS.add(FARO);FAROMATS.add(PILO)}
 if(!CM2.vid){CM2.taxi=new THREE.MeshBasicMaterial({color:0x3fe07a});
  // cristal, tapas de faro y pilotos: un solo material con el color y la transparencia en los vértices
  CM2.vid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:0,transparent:true,depthWrite:false,envMapIntensity:1.2,side:THREE.DoubleSide});REFLEJAN.add(CM2.vid);
  CM2.trim=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0});CM2.dent=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0});
  CM2.rued=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25});
  const sir=k=>{const m=new THREE.MeshStandardMaterial({color:k?0x2a7bff:0x29b6f6,emissive:k?0x2a6bff:0x2fc4ff,emissiveIntensity:1,roughness:.2,metalness:.2});m.userData.sirena=k;try{SIRMATS.add(m)}catch(e){}return m};CM2.sir0=sir(0);CM2.sir1=sir(1)}
 const iq=(Math.random()*CM2R.Q.length)|0,id=(Math.random()*CM2R.D.length)|0,pol=tipo==='policia';
 const INT=D.var['q'+iq]||(D.var['q'+iq]=cm2Tinte([[GE.get('I'),0xffffff],[GE.get('Q'),CM2R.Q[iq]]])),cd=CM2R.D[id];
 const CON=D.var['d'+id]||(D.var['d'+id]=cm2Tinte([[GE.get('DS'),pol?0x1f2c48:cd[0]],[GE.get('DH'),cd[1]],[GE.get('DE'),cd[2]],[GE.get('DX'),0x1a1b22]]));
 const m_=(geo,mat,n,cerca)=>{if(!geo)return;const m=new THREE.Mesh(geo,mat);if(n)m.name=n;if(cerca)m.userData.cerca=1;if(cerca||mat.transparent)m.userData.sinSombra=1;g.add(m);return m};
 m_(GE.get('P'),pintura(col),'carroceria');m_(GE.get('T'),CM2.trim);m_(GE.get('C'),CROM);m_(GE.get('F'),FARO);m_(GE.get('R'),PILO);m_(GE.get('K'),CM2.taxi);m_(GE.get('Z'),CM2.sir0);m_(GE.get('Y'),CM2.sir1);
 m_(INT,CM2.dent,'interior',1);m_(CON,CM2.dent,'conductor',1);m_(GE.get('V'),CM2.vid);
 const u=Math.random(),tr=tipo==='furgoneta'||tipo==='pickup'?.28:tipo==='policia'||tipo==='deportivo'||tipo==='taxi'?-.3:0,v=u+tr,ns=v<.18?0:v<.5?1:v<.82?2:3;m_(GE.get('S'),cm2Mugre()[ns],'suciedad',1);
 const tw=S.tw||.0078,R=[];for(const x of S.ej)for(const s of[1,-1]){const m=m_(GE.get('W'),CM2.rued,'rueda');m.position.set(x,S.r,s*(S.W/2-tw*.5-.0004));m.rotation.y=s>0?0:Math.PI;R.push(m)}
 g.add(manchaSombra(S.W*1.25,S.L*1.08));g.add(hazFaros(S.L/2+.004,1));
 g.traverse(o=>{if(o.isMesh&&o.name!=='sombra'&&o.name!=='haz')o.castShadow=!o.userData.sinSombra});g.userData.tipo=tipo;
 g.userData.cm3={R,B:g.children.filter(o=>o.isMesh&&!['rueda','sombra','haz'].includes(o.name)),r:S.r,ej:S.ej,L:S.ej[0]-S.ej[1],h:S.r*1.1};return g}
// ---- suspensión del tráfico: muelle y amortiguador en cabeceo, balanceo y altura; ruedas que giran, viran y siguen el suelo
const SUSP={on:!/[?&]suspension=0/.test(location.search),k:1,R:2.6,n:0};window.__SUSP=SUSP;
// deja las piezas en su sitio (al subirte al coche, vestirCoche las copia tal como están)
function cm3Quieto(g){if(g&&g.userData.fre)cm3Freno(g,false);const D=g&&g.userData.cm3;if(!D)return g;if(D.b){for(const[m,b]of D.b){m.position.copy(b.p);m.quaternion.copy(b.q)}g.rotation.x=g.rotation.z=0;return g}for(const m of D.B){m.position.set(0,0,0);m.rotation.set(0,0,0);if(m.userData.cerca&&m.userData.lejos){m.visible=true;m.userData.lejos=0}}
 D.R.forEach((m,i)=>{m.position.y=D.r;m.rotation.set(0,i%2?Math.PI:0,0)});g.rotation.x=g.rotation.z=0;return g}
function cm3Pose(g,pit,rol,alt,vir,gir,hs){const D=g.userData.cm3;if(!D)return;if(D.b){cm3PoseG(D,pit,rol,alt,vir,gir,hs);return}
 for(const m of D.B){m.rotation.x=rol;m.rotation.z=pit;m.position.set(D.h*pit,alt,-D.h*rol)}
 for(let i=0;i<4;i++){const m=D.R[i],iz=i%2;m.position.y=D.r+(hs?hs[i]:0);m.rotation.y=(iz?Math.PI:0)+(i<2?vir:0);m.rotation.z=iz?gir:-gir}}
// los que no son de cochesmejor (autobús, carrozas, motos, los de cajas): cada pieza se mueve respecto a su sitio
const _cq=new THREE.Quaternion(),_ce=new THREE.Euler(),_cv=new THREE.Vector3();
function cm3PoseG(D,pit,rol,alt,vir,gir,hs){_cq.setFromEuler(_ce.set(rol,0,pit));
 for(const m of D.B){const b=D.b.get(m);if(!b)continue;m.quaternion.copy(_cq).multiply(b.q);_cv.copy(b.p);_cv.y-=D.h;_cv.applyQuaternion(_cq);m.position.set(_cv.x,_cv.y+D.h+alt,_cv.z)}
 for(const m of D.R){const b=D.b.get(m),d=b.p.x>0,i=(d?0:2)+(b.p.z<0?1:0);m.position.set(b.p.x,b.p.y+(hs?hs[i]:0),b.p.z);m.rotation.set(0,(b.iz?Math.PI:0)+(d?vir:0),b.iz?gir:-gir)}}
function cm3Gen(g){const D={B:[],R:[],b:new Map(),r:0,ej:[.034,-.034],L:.068,h:.012};let a=0,z=0;
 for(const m of g.children){if(m.name==='sombra'||m.name==='haz')continue;D.b.set(m,{p:m.position.clone(),q:m.quaternion.clone(),iz:Math.abs(m.rotation.y)>1.5});
  if(m.name==='rueda'){const q=m.geometry;if(!q.boundingBox)q.computeBoundingBox();D.r=Math.max(D.r,q.boundingBox.max.y*m.scale.y);a=Math.max(a,m.position.x);z=Math.min(z,m.position.x);D.R.push(m)}else D.B.push(m)}
 if(a&&z){D.ej=[a,z];D.L=a-z}D.r=D.r||.011;D.h=/moto/.test(g.userData.tipo||'')?0:D.r*1.1;return g.userData.cm3=D}
// autobuses: cuatro ruedas sueltas. xs ejes, zf cara de fuera, paso: disco negro detrás (el Vitrasa ya lo trae dibujado)
function cm3Bus(g,xs=[.062,-.056],zf=.0268,paso=true){if(!CM2.vid)mkVehiculo('turismo',0xffffff);const S=CM2S.pickup,W=cm2Partes('pickup').GE.get('W'),k=1.02,r=S.r*k,NEG=MV(0x0b0b0d,.9),ga=new THREE.CircleGeometry(r*1.2,20,-.35,Math.PI+.7);
 for(const x of xs)for(const s of[1,-1]){if(paso){const a=new THREE.Mesh(ga,NEG);a.position.set(x,r,s*.0262);if(s<0)a.rotation.y=Math.PI;a.name='paso';g.add(a)}
  const m=new THREE.Mesh(W,CM2.rued);m.name='rueda';m.scale.setScalar(k);m.position.set(x,r,s*(zf-S.tw*k*.5));m.rotation.y=s>0?0:Math.PI;m.castShadow=true;g.add(m)}
 g.userData.tipo='bus';cm3Gen(g);return g}
// ruedas de las carrozas de Navidad: una malla por material, centrada en su eje
function cm3RuedaZ(g,L,x,y,z){const G=new Map();for(const[ge,m]of L){if(!G.has(m))G.set(m,[]);const q=ge.index?ge.toNonIndexed():ge;for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal')q.deleteAttribute(k);G.get(m).push(q)}
 for(const[m,A]of G){const q=mergeGeometries(A,false);if(!q)continue;q.translate(-x,-y,-z);q.computeBoundingSphere();q.type='CylinderGeometry';const o=new THREE.Mesh(q,m);o.name='rueda';o.position.set(x,y,z);g.add(o)}}
// Cinquecento: sus cuatro ruedas vienen dentro de la misma malla pero sin tocar la carrocería; se sacan por su sitio
function cm3Suelta500(geo,mat){const P=geo.attributes.position,I=geo.index?geo.index.array:null,n=I?I.length:P.count,C=[];for(const x of[.0481,-.0563])for(const s of[1,-1])C.push({x,s,ix:[]});const cu=[],R0=.0145;
 for(let t=0;t<n;t+=3){let q=null;for(const c of C){let ok=true;for(let k=0;k<3&&ok;k++){const i=I?I[t+k]:t+k,z=P.getZ(i)*c.s;ok=z>.0262&&z<.0378&&Math.hypot(P.getX(i)-c.x,P.getY(i)-.01415)<R0}if(ok){q=c;break}}
  for(let k=0;k<3;k++)(q?q.ix:cu).push(I?I[t+k]:t+k)}
 if(C.some(c=>c.ix.length<900))return{cuerpo:geo,ruedas:[]};
 const saca=ix=>{const g=new THREE.BufferGeometry(),mp=new Map(),nx=[],L=[];for(const i of ix){let v=mp.get(i);if(v==null){v=L.length;mp.set(i,v);L.push(i)}nx.push(v)}
  for(const k in geo.attributes){const a=geo.attributes[k],A=new Float32Array(L.length*a.itemSize);L.forEach((i,v)=>{for(let c=0;c<a.itemSize;c++)A[v*a.itemSize+c]=a.getComponent(i,c)});g.setAttribute(k,new THREE.BufferAttribute(A,a.itemSize))}g.setIndex(nx);return g};
 return{cuerpo:saca(cu),ruedas:C.map(c=>{const g=saca(c.ix);g.computeBoundingBox();const b=g.boundingBox,x=(b.min.x+b.max.x)/2,y=(b.min.y+b.max.y)/2,z=(b.min.z+b.max.z)/2;g.translate(-x,-y,-z);g.computeBoundingSphere();g.computeBoundingBox();g.type='CylinderGeometry';
  const m=new THREE.Mesh(g,mat);m.name='rueda';m.position.set(x,y,z);m.castShadow=true;return m})}}
// firme: ondulación suave y algún bache o tapa de registro; la misma calle da siempre los mismos
function cm3Firme(x,y){const a=Math.sin(x*61+Math.sin(y*37)*2)*Math.sin(y*67+Math.sin(x*43)*2),q=Math.sin(x*17.3+y*5.1)*Math.sin(y*19.7-x*7.3);return a*.00022-(q>.93?(q-.93)*.012:0)}
const cm3Clp=(v,m)=>v<-m?-m:v>m?m:v;
// luces de freno: mientras frena o está parado, los pilotos pasan a un material encendido (compartido) y luego vuelven al suyo
let FRENO_M=null;function frenoMat(){return FRENO_M||(FRENO_M=new THREE.MeshStandardMaterial({color:0xd01208,emissive:0xff0a04,emissiveIntensity:1.7,roughness:.3}))}
// (la carrocería del Vitrasa también lleva faro 'p' por las ventanillas de noche, pero tiene dibujo: no es un piloto)
function cm3EsPilo(o){const m=o.isMesh&&o.material;return !!(m&&m.userData&&m.userData.faro==='p'&&!m.map)}
function cm3Freno(g,on){const u=g.userData;if(!!u.fre===on)return;u.fre=on;if(!u.pil){u.pil=[];g.traverse(o=>{if(cm3EsPilo(o))u.pil.push([o,o.material])});
  // los que no traen pilotos (autobuses): dos luces atrás que solo se ven al frenar
  if(!u.pil.length&&!/moto/.test(u.tipo||''))try{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),b=new THREE.Box3(),t=new THREE.Box3(),q=new THREE.Matrix4();
   g.traverse(o=>{if(!o.isMesh||o.name==='haz'||o.name==='sombra')return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.union(t.copy(o.geometry.boundingBox).applyMatrix4(q.multiplyMatrices(inv,o.matrixWorld)))});
   const h=b.max.y-b.min.y,w=b.max.z-b.min.z;u.luz=[1,-1].map(z=>{const m=new THREE.Mesh(new THREE.BoxGeometry(h*.02,h*.12,w*.07),frenoMat());m.name='luzfreno';m.visible=false;m.position.set(b.min.x-h*.004,b.min.y+h*.34,(b.min.z+b.max.z)/2+z*w*.4);g.add(m);const D=u.cm3;if(D&&D.b){D.b.set(m,{p:m.position.clone(),q:m.quaternion.clone()});D.B.push(m)}return m})}catch(e){}}
 if(u.luz)for(const m of u.luz)m.visible=on;
 for(const[o,m]of u.pil)o.material=on?frenoMat():m}
function cm3Frena(c,dt){const v=c.vv||0,a=(v-(c.fv??v))/Math.max(.001,dt);c.fv=v;c.fa=(c.fa||0)+(cm3Clp(a,2)-(c.fa||0))*Math.min(1,dt*12);
 // con un poco de memoria, para que no parpadeen
 if(c.fa<-.1||v<.015)c.ft=.25;else if(c.ft>0)c.ft-=dt;cm3Freno(c.g,c.ft>0)}
function cm3Tick(c,ang,dt,fr){const g=c.g,D=g.userData.cm3||cm3Gen(g);cm3Frena(c,dt);if(!SUSP.on)return;const moto=c.tipo==='moto';let fx,fy;try{fx=driving?P.x:F.x;fy=driving?P.y:F.y}catch(e){fx=F.x;fy=F.y}
 const d=Math.hypot(c.x-fx,c.y-fy),lej=d>SUSP.R*(window.LITE?.45:1)?1:0,s=c.su||(c.su={p:0,vp:0,r:0,vr:0,z:0,vz:0,g:0,a:0,w:0,vi:0,cu:0,cl:0,cu1:0,cl1:0,v:c.vv||0,an:ang,x:c.x,y:c.y,ko:0,h:[0,0,0,0]});
 if(s.lej!==lej){s.lej=lej;for(const m of D.B)if(m.userData.cerca){if(lej){if(m.visible){m.visible=false;m.userData.lejos=1}}else if(m.userData.lejos){m.visible=true;m.userData.lejos=0}}}
 const salto=Math.hypot(c.x-s.x,c.y-s.y)>.2;const v=c.vv||0;dt=Math.min(.05,Math.max(.001,dt));
 if(salto){s.p=s.vp=s.r=s.vr=s.z=s.vz=s.a=s.w=0;s.v=v;s.an=ang;s.nc=0}s.x=c.x;s.y=c.y;
 if(lej){s.v=v;s.an=ang;return}
 let da=ang-s.an;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;s.an=ang;
 const K=Math.min(1,dt*10);s.a+=(cm3Clp((v-s.v)/dt,1.6)-s.a)*K;s.v=v;s.w+=(cm3Clp(da/dt,3)-s.w)*K;
 const ca=Math.cos(ang),sa=-Math.sin(ang),e=g.scale.x;
 // cuesta: se mira el suelo delante, detrás y a los lados cada pocos fotogramas
 if(!s.nc||fr%8===0){s.nc=1;const l=D.L*e*.5,t=.02*e,h=(x,y)=>groundY(x,y),A=h(c.x+ca*l,c.y+sa*l),B=h(c.x-ca*l,c.y-sa*l),I=h(c.x+sa*t,c.y-ca*t),J=h(c.x-sa*t,c.y+ca*t),m=(A+B)/2;
  if(Math.abs(A-B)<l*.9)s.cu1=Math.atan2(A-B,2*l);if(Math.abs(I-J)<t*.6)s.cl1=Math.atan2(I-J,2*t);s.dz=Math.max(-.001,cm3Clp(m-(c.z??m),.004));if(salto){s.cu=s.cu1;s.cl=s.cl1}}
 s.cu+=(s.cu1-s.cu)*Math.min(1,dt*7);s.cl+=(s.cl1-s.cl)*Math.min(1,dt*7);
 g.rotation.order='YZX';g.rotation.z=s.cu;g.rotation.x=s.cl;g.position.y+=s.dz||0;
 // ruedas sobre el firme
 let hm=0,hd=0,hl=0;for(let i=0;i<4;i++){const ex=(i<2?D.ej[0]:D.ej[1])*e,ez=(i%2?-1:1)*.021*e,hh=cm3Firme(c.x+ca*ex-sa*ez,c.y+sa*ex+ca*ez)*Math.min(1,v*8)+s.h[i]*(1-Math.min(1,v*8));s.h[i]=hh;hm+=hh/4;hd+=(i<2?.5:-.5)*hh;hl+=(i%2?-.5:.5)*hh}
 // golpe: el coche se bambolea
 if(c.ko>0&&!(s.ko>0)){s.vr+=(Math.random()<.5?-1:1)*(.5+Math.random()*.5);s.vp+=(Math.random()-.5)*.8;s.vz+=.015}s.ko=c.ko;
 const q=SUSP.k*(c.sk||1),bl=c.tipo==='furgoneta'?1.45:c.tipo==='pickup'?1.25:c.tipo==='deportivo'?.5:c.tipo==='familiar'?1.1:c.bus?.8:D.b&&!D.R.length?.7:1;
 const tp=cm3Clp(s.a*.085*q*bl,.06)+hd/D.L*.8,tr=moto?cm3Clp(-v*s.w*.5,.5):cm3Clp(v*s.w*.075*q*(c.bus?1.3:bl),.075)-hl/.042*.8,w=c.tipo==='deportivo'?15:c.bus?7.5:c.tipo==='furgoneta'?9.5:moto?7:11.5,ze=moto?.8:c.tipo==='deportivo'?.42:.24;   // las motos se tumban hacia dentro de la curva
 // dos pasos cortos: estable aunque baje el ritmo de imágenes
 for(let k=0,h=dt/2;k<2;k++){s.vp+=(w*w*(tp-s.p)-2*ze*w*s.vp)*h;s.p+=s.vp*h;s.vr+=(w*w*(tr-s.r)-2*ze*w*s.vr)*h;s.r+=s.vr*h;s.vz+=(w*w*1.5*(hm*1.1-s.z)-2*ze*w*1.2*s.vz)*h;s.z+=s.vz*h}
 s.p=cm3Clp(s.p,.085);s.r=cm3Clp(s.r,moto?.55:.1);s.z=cm3Clp(s.z,.0014);
 s.g=(s.g+v*dt/(D.r*e))%6.28318;s.vi+=(cm3Clp(Math.atan2(D.L*e*s.w,Math.max(.06,v)),.55)*(v>.02?1:.9)-s.vi)*Math.min(1,dt*8);
 cm3Pose(g,s.p,s.r,s.z,s.vi,s.g,s.h);SUSP.n++}
// los rivales de la carrera: igual que el tráfico, con el muelle más duro porque van más rápido
function cm3Rival(r,dt,fr){const c=r.sus||(r.sus={g:r.g,tipo:r.t,sk:.42,ko:0});c.x=r.x;c.y=r.y;c.z=r.z;c.vv=r.v;cm3Tick(c,r.g.rotation.y,dt,fr)}
// ---- el coche que conduces: cabeceo, balanceo, baches y cuesta; ruedas que giran y viran; luces de freno. Las motos ya traen lo
// suyo; el Tesla toma de aquí el cabeceo y el balanceo (tesla3.js). Cada pieza guarda su sitio (YO.b) y se mueve respecto a él, así sirve para cualquier coche.
const YO={b:new WeakMap(),s:null,k0:null,L:[],fre:false,m:new Map(),q:new THREE.Quaternion(),e:new THREE.Euler(),v:new THREE.Vector3()};window.__YOSUSP=YO;
function cmYoQuieto(){for(const m of car.children){const b=YO.b.get(m);if(b){m.position.copy(b.p);m.quaternion.copy(b.q)}}for(const[o,m]of YO.m)o.material=m;YO.m.clear();YO.fre=false;YO.s=null;if(car.userData.tipo!=='moto')car.rotation.z=0}
function cmYoTick(dt){if(!SUSP.on||car.userData.tipo==='moto'){if(YO.s)cmYoQuieto();return}
 dt=Math.min(.05,Math.max(.001,dt));const v=P.v,ang=P.a,E=car.scale.x;let s=YO.s;
 if(!s||s.c0!==car.children[0]||Math.hypot(P.x-s.x,P.y-s.y)>.3){if(s)for(const m of car.children){const b=YO.b.get(m);if(b){m.position.copy(b.p);m.quaternion.copy(b.q)}}
  s=YO.s={c0:car.children[0],n:0,x:P.x,y:P.y,v,an:ang,a:0,w:0,p:0,vp:0,r:0,vr:0,z:0,vz:0,g:0,vi:0,cu:0,cl:0,cu1:0,cl1:0,f:0,h:[0,0,0,0]}}
 // reparto de piezas (se rehace si se añade o quita algo, como la luz del taxi)
 if(s.n!==car.children.length){s.n=car.children.length;s.R=[];s.B=[];s.tesla=false;let rr=0;
  for(const m of car.children){if(m.name==='teslaCaja')s.tesla=true;if(m.name==='sombra'||m.name==='haz'||m.name==='teslaCaja')continue;
   if(!YO.b.has(m))YO.b.set(m,{p:m.position.clone(),q:m.quaternion.clone(),iz:Math.abs(m.rotation.y)>1.5});
   if(m.name==='rueda'){const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();rr=Math.max(rr,g.boundingBox.max.y*m.scale.y);s.R.push(m)}else s.B.push(m)}
  let a=0,b=0;for(const m of s.R){const x=YO.b.get(m).p.x;a=Math.max(a,x);b=Math.min(b,x)}s.rr=rr||.016;s.xa=a||.055;s.xb=b||-.055;s.suelto=s.R.length>0}
 let da=ang-s.an;while(da>Math.PI)da-=6.2832;while(da<-Math.PI)da+=6.2832;s.an=ang;s.x=P.x;s.y=P.y;
 const K=Math.min(1,dt*12);s.a+=(cm3Clp((v-s.v)/dt,5)-s.a)*K;s.v=v;s.w+=(cm3Clp(da/dt,4)-s.w)*K;
 const ca=Math.cos(ang),sa=-Math.sin(ang),L=(s.xa-s.xb)*E;
 // cuesta (la cámara interior la nota también)
 if(!s.q||frameN%4===0){const h0=P.gy,l=L/2,t=.014,h=(x,y)=>{try{return sueloVeh(x,y,h0)}catch(e){return h0}};const A=h(P.x+ca*l,P.y+sa*l),B=h(P.x-ca*l,P.y-sa*l),I=h(P.x+sa*t,P.y-ca*t),J=h(P.x-sa*t,P.y+ca*t);
  if(Math.abs(A-B)<l*1.1)s.cu1=Math.atan2(A-B,2*l);if(Math.abs(I-J)<t*.6)s.cl1=Math.atan2(I-J,2*t);s.dy1=Math.max(-.001,cm3Clp((A+B)/2-h0,.008));if(!isFinite(s.dy1))s.dy1=0;if(!isFinite(s.cu1))s.cu1=0;if(!isFinite(s.cl1))s.cl1=0;if(!s.q){s.q=1;s.dy=s.dy1;s.cu=s.cu1;s.cl=s.cl1}}
 s.cu+=(s.cu1-s.cu)*Math.min(1,dt*8);s.cl+=(s.cl1-s.cl)*Math.min(1,dt*8);s.dy+=(s.dy1-s.dy)*Math.min(1,dt*8);car.position.y+=s.dy;car.rotation.z=s.cu;car.rotation.x=(car.userData.lean||0)+s.cl;
 // freno
 const fr=!!(keys.down&&v>.02);if(fr!==YO.fre){YO.fre=fr;if(fr){for(const m of car.children)if(cm3EsPilo(m)){YO.m.set(m,m.material);m.material=frenoMat()}}else{for(const[o,m]of YO.m)o.material=m;YO.m.clear()}}
 let hm=0,hd=0,hl=0;const av=Math.abs(v);for(let i=0;i<4;i++){const ex=(i<2?s.xa:s.xb)*E,ez=(i%2?-1:1)*.013,hh=cm3Firme(P.x+ca*ex-sa*ez,P.y+sa*ex+ca*ez)*Math.min(1,av*5);s.h[i]=hh;hm+=hh/4;hd+=(i<2?.5:-.5)*hh;hl+=(i%2?-.5:.5)*hh}
 const t=car.userData.tipo,bl=(t==='furgoneta'||t==='bus'?1.25:t==='pickup'?1.15:t==='deportivo'?.6:1)*(s.suelto||s.tesla?1:.7)*SUSP.k;
 const tp=(cm3Clp(s.a*.03,.062)+hd/L)*bl,tr=(cm3Clp(v*s.w*.03,.07)-hl/.026)*bl,w=t==='deportivo'?14:11.5,ze=t==='deportivo'?.42:.28;
 for(let k=0,h=dt/2;k<2;k++){s.vp+=(w*w*(tp-s.p)-2*ze*w*s.vp)*h;s.p+=s.vp*h;s.vr+=(w*w*(tr-s.r)-2*ze*w*s.vr)*h;s.r+=s.vr*h;s.vz+=(w*w*1.5*(hm*1.1-s.z)-2*ze*w*1.2*s.vz)*h;s.z+=s.vz*h}
 s.p=cm3Clp(s.p,.085);s.r=cm3Clp(s.r,.09);s.z=cm3Clp(s.z,.001);
 let st=(keys.left?1:0)-(keys.right?1:0);try{if(typeof JOY!=='undefined'&&JOY.act)st*=JOY.k}catch(e){}s.vi+=(st*(.5-.32*Math.min(1,av*1.6))-s.vi)*Math.min(1,dt*9);
 s.g=(s.g+v*dt/(s.rr*E))%6.28318;
 YO.q.setFromEuler(YO.e.set(s.r,0,s.p));const piv=s.rr*1.1;
 for(const m of s.B){const b=YO.b.get(m);m.quaternion.copy(YO.q).multiply(b.q);YO.v.copy(b.p);YO.v.y-=piv;YO.v.applyQuaternion(YO.q);m.position.set(YO.v.x,YO.v.y+piv+s.z/E,YO.v.z)}
 for(const m of s.R){const b=YO.b.get(m),d=b.p.x>0,i=(d?0:2)+(b.p.z<0?1:0);m.position.set(b.p.x,b.p.y+s.h[i]/E,b.p.z);m.rotation.set(0,(b.iz?Math.PI:0)+(d?s.vi:0),b.iz?s.g:-s.g)}
 YO.n=(YO.n||0)+1}
// el coche que dejas aparcado se queda sin conductor
if(typeof copiaCoche==='function'&&!copiaCoche.cm2){const cc0=copiaCoche;copiaCoche=function(col){cmYoQuieto();return cm2SinConductor(cc0(col))};copiaCoche.cm2=1}
// ---------- fin de cochesmejor.js
