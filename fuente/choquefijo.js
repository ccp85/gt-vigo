// ---------- Choque con las paredes de verdad (choquefijo.js) ----------
// Hasta ahora un edificio solo paraba al jugador si la celda del mapa (0,05 u, unos 3,6 m) era «edificio» y además había un
// tejado con colisión encima. Los modelos puestos después (El Corte Inglés, las casas de Baiona, Sabarís, Panxón, Canido y
// Cangas, singulares...) no cumplían alguna de las dos cosas y se atravesaban. Aquí manda lo que se ve: alrededor del jugador,
// por losetas de 0,5 u con paso de 0,005 u (unos 36 cm), se cortan las mallas de edificios a dos alturas (1,2 y 2,6 m sobre el
// suelo) y donde hay pared en las dos, no se pasa. Marquesinas, soportales, arcos y bordillos quedan libres. La pared se
// engorda hacia dentro (unos 4 m, o hasta la cara de enfrente si es un pilar o un muro) para no saltársela a toda velocidad.
// Solo añade: lo que ya chocaba sigue igual. Entra por CPS.en (cascopaso.js), que ya consultan jugador, peatones y cámara.
// Mallas: por nombre (CHQ.SI, de la pieza o de sus dos padres; CHQ.NO las quita). Una pieza nueva con otro nombre entra con
// userData.choca=true (o queda fuera con false). ?choquefijo=0 lo quita; estado en window.__CHQ.
const CHQ={off:/[?&]choquefijo=0/.test(location.search)||!!window.SOLO_CARRERA,E:200,T:.5,L:new Map(),BIN:new WeakMap(),M:[],t:0,fuera:false,cam:0,n:0,ms:0,
 // núcleos rehechos casa a casa: allí las celdas de 3,6 m cerraban rúas de 3 m, así que mandan solo las paredes
 NUC:[[-52,172.3,-36.3,184],[-24,177.5,-8,191.5],[-30,138,-11,171],[-38,88,5,140],[6,-16.4,38,1]],
 SI:/^(edificios|casas_nucleo|corte_ingles|calzoa_edificio|casa_das_artes|corx_paredes|lepanto_cuerpos|castrelos|panxon_piezas|muralla_|muros_|piezas_|CdM_|gv_(enfrente|fachadas|porticos)|vz_fachadas|pgb$|psf$|concatedral_solida|puerto$)/,
 INS:/^(muros_|puerto$)/,   // repetidas (instancias): solo muros de parcela y contenedores
 NO:/arbol|arce|tronco|arbust|planta|copas|seto|sebe|hoja|luces|_luz|farol|cristal_|barand|suelo|aceras|calles|tejado|playa|barco|bosque|_choque/i};window.__CHQ=CHQ;
const chqK=(i,j)=>(i+4000)*10000+j+4000;
// macizos: manzanas con escaparates y puertas de cristal por las que se colaría el jugador. si(): el modelo está puesto
CHQ.MAC=[{c:[95.95,24.9,97.6,26.45],si:()=>typeof CIN!=='undefined'&&!!CIN.G&&!!CIN.G.parent,en:(x,z)=>{const[u,v]=cinUV(x,z);return v>.205&&v<1&&u<.8&&u>cinUG(v)+.08}}];   // El Corte Inglés, detrás del soportal
CHQ.val=(x,z)=>{for(const m of CHQ.MAC){const c=m.c;if(x>c[0]&&x<c[2]&&z>c[1]&&z<c[3]&&m.si()&&m.en(x,z))return 2}
 const i=Math.floor(x/CHQ.T),j=Math.floor(z/CHQ.T),q=CHQ.L.get(chqK(i,j));if(!q)return-1;if(!q.M)return 0;return q.M[Math.min(99,(z-j*CHQ.T)*CHQ.E|0)*100+Math.min(99,(x-i*CHQ.T)*CHQ.E|0)]};
// lo que pregunta el juego: true si hay pared; si no, lo de siempre. La cámara (CHQ.cam) no se acerca por un pilar suelto
{const f0=CPS.en;CPS.en=(x,z)=>{const q=f0(x,z);if(q!==undefined||CHQ.off||CHQ.fuera||!CHQ.L.size)return q;const v=CHQ.val(x,z);if(v>0&&(!CHQ.cam||v===2))return true;if(v>=0)for(const c of CHQ.NUC)if(x>c[0]&&x<c[2]&&z>c[1]&&z<c[3])return cell(x,z).t===3?false:undefined;return undefined};
 CPS.cam=(x,z)=>{CHQ.cam=1;try{return CPS.en(x,z)}finally{CHQ.cam=0}};
 if(typeof proLibre==='function'){const g0=proLibre;proLibre=function(...a){CHQ.cam=1;try{return g0.apply(this,a)}finally{CHQ.cam=0}}}}
function chqVale(o){if(!o.isMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.attributes.position)return false;const u=o.userData.choca;if(u!==undefined)return!!u;
 const p=o.parent,n=o.name||'';if(o.isInstancedMesh&&(!CHQ.INS.test(n)||o.count>20000))return false;const a=p&&p.name||'',b=p&&p.parent&&p.parent.name||'';if(o.userData.suelo||CHQ.NO.test(n)||a==='lite_lotes')return false;if(!CHQ.SI.test(n)&&!CHQ.SI.test(a)&&!CHQ.SI.test(b))return false;
 const m=Array.isArray(o.material)?o.material[0]:o.material;return!!m&&m.visible!==false&&!(m.transparent&&m.opacity<.12)}
// triángulos de pared (verticales y de más de ~80 cm) de cada malla, repartidos por losetas; a trozos, para no dar tirones
const _chM=new THREE.Matrix4();function chqMat(o,q){if(!o.isInstancedMesh)return o.matrixWorld;o.getMatrixAt(q,_chM);return _chM.premultiply(o.matrixWorld)}
function*chqReparte(o,f){const g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,NI=o.isInstancedMesh?o.count:1,R=new Map(),T=CHQ.T,X=[0,0,0],Y=[0,0,0],Z=[0,0,0],V=[0,0,0];let k=0;
 for(let w=0;w<NI;w++){const e=chqMat(o,w).elements.slice();for(let t=0;t+2<n;t+=3){if(++k>=2500){k=0;yield}for(let q=0;q<3;q++)V[q]=I?I.getX(t+q):t+q;if(V[0]===V[1]||V[1]===V[2]||V[0]===V[2])continue;
  for(let q=0;q<3;q++){const x=P.getX(V[q]),y=P.getY(V[q]),z=P.getZ(V[q]);X[q]=e[0]*x+e[4]*y+e[8]*z+e[12];Y[q]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[q]=e[2]*x+e[6]*y+e[10]*z+e[14]}
  if(Math.max(Y[0],Y[1],Y[2])-Math.min(Y[0],Y[1],Y[2])<.011)continue;
  const nx=(Y[1]-Y[0])*(Z[2]-Z[0])-(Z[1]-Z[0])*(Y[2]-Y[0]),ny=(Z[1]-Z[0])*(X[2]-X[0])-(X[1]-X[0])*(Z[2]-Z[0]),nz=(X[1]-X[0])*(Y[2]-Y[0])-(Y[1]-Y[0])*(X[2]-X[0]);if(ny*ny>nx*nx+nz*nz||nx*nx+nz*nz<1e-14)continue;
  const i0=Math.floor((Math.min(X[0],X[1],X[2])-.07)/T),i1=Math.floor((Math.max(X[0],X[1],X[2])+.07)/T),j0=Math.floor((Math.min(Z[0],Z[1],Z[2])-.07)/T),j1=Math.floor((Math.max(Z[0],Z[1],Z[2])+.07)/T);if((i1-i0+1)*(j1-j0+1)>400)continue;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=chqK(i,j);let l=R.get(c);if(!l)R.set(c,l=[]);l.push(t+w*n)}}}
 CHQ.BIN.set(o,{f,R})}
const chqFirma=o=>{const g=o.geometry,e=o.matrixWorld.elements;return g.id+':'+(g.index?g.index.version+'_'+g.index.count:'')+':'+(g.attributes.position.version||0)+(o.isInstancedMesh?'i'+o.count+'_'+o.instanceMatrix.version:'')+':'+g.attributes.position.count+':'+(e[12]+e[13]*3+e[14]*7+e[0]*11+e[8]*13).toFixed(4)};
const _chX=new THREE.Box3();function chqLista(){const L=[];const R=4;scene.traverse(o=>{const c0=o.isMesh&&!o.isInstancedMesh&&o.userData.chqB;if(c0&&c0.x===o.matrixWorld.elements[12]&&c0.z===o.matrixWorld.elements[14]&&(c0.b.min.x-P.x>R+2||P.x-c0.b.max.x>R+2||c0.b.min.z-P.y>R+2||P.y-c0.b.max.z>R+2))return;if(!chqVale(o))return;let q=o;while(q){if(!q.visible)return;q=q.parent}
  const f=chqFirma(o);let b=o.userData.chqB;if(!b||b.f!==f){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();let c=g.boundingBox.clone();if(o.isInstancedMesh){c.makeEmpty();for(let q=0;q<o.count;q++)c.union(_chX.copy(g.boundingBox).applyMatrix4(chqMat(o,q)))}else c.applyMatrix4(o.matrixWorld);b={f,b:c,x:o.matrixWorld.elements[12],z:o.matrixWorld.elements[14]};Object.defineProperty(o.userData,'chqB',{value:b,enumerable:false,configurable:true,writable:true})}
  b=b.b;const dx=Math.max(b.min.x-P.x,0,P.x-b.max.x),dz=Math.max(b.min.z-P.y,0,P.y-b.max.z);if(dx<R&&dz<R)L.push({o,f,b,d:dx*dx+dz*dz})});L.sort((a,b)=>a.d-b.d);CHQ.M=L}
// una loseta: cortes a dos alturas en una rejilla con margen, y paredes engordadas hacia dentro
const _chF=new Uint8Array(16384),_chH=new Uint8Array(16384),_chA=new Uint8Array(16384),_chB=new Uint8Array(16384),_chS=new Uint8Array(16384),CHD=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
function chqLoseta(i,j,ms){const W=128,E=CHQ.E,X0=i*CHQ.T-.07,Z0=j*CHQ.T-.07,k=chqK(i,j),A=_chA,B=_chB,S=_chS;A.fill(0);B.fill(0);S.fill(0);const F=_chF;F.fill(0);const G=new Map(),X=[0,0,0],Y=[0,0,0],Z=[0,0,0];let hay=false;
 const gs=(x,z)=>{const a=Math.round((x-X0)/.08),b=Math.round((z-Z0)/.08),c=a*100+b;let v=G.get(c);if(v===undefined){v=sueloRap(X0+a*.08,Z0+b*.08);if(v==null)v=groundY(X0+a*.08,Z0+b*.08);G.set(c,v)}return v};
 for(const{o}of ms){const R=CHQ.BIN.get(o).R.get(k);if(!R)continue;const g=o.geometry,P_=g.attributes.position,I=g.index,N=I?I.count:P_.count;let e=null,fl=1,wa=-1;
  for(const tw of R){const w_=Math.floor(tw/N),t=tw-w_*N;if(w_!==wa){wa=w_;const m=chqMat(o,w_);e=m.elements.slice();fl=m.determinant()<0?-1:1}for(let q=0;q<3;q++){const v=I?I.getX(t+q):t+q,x=P_.getX(v),y=P_.getY(v),z=P_.getZ(v);X[q]=e[0]*x+e[4]*y+e[8]*z+e[12];Y[q]=e[1]*x+e[5]*y+e[9]*z+e[13];Z[q]=e[2]*x+e[6]*y+e[10]*z+e[14]}
   const mx=Math.max(X0,Math.min(X0+.64,(X[0]+X[1]+X[2])/3)),mz=Math.max(Z0,Math.min(Z0+.64,(Z[0]+Z[1]+Z[2])/3)),s=gs(mx,mz),ma=Math.max(Y[0],Y[1],Y[2]),mi=Math.min(Y[0],Y[1],Y[2]);
   const nx=((Y[1]-Y[0])*(Z[2]-Z[0])-(Z[1]-Z[0])*(Y[2]-Y[0]))*fl,nz=((X[1]-X[0])*(Y[2]-Y[0])-(Y[1]-Y[0])*(X[2]-X[0]))*fl,bit=1<<((Math.round(Math.atan2(-nz,-nx)/.785398)+8)%8);
   for(let c=0;c<2;c++){const h=s+(c?.065:.03);if(ma<=h||mi>=h)continue;const q=[];for(let a=0;a<3;a++){const b=(a+1)%3;if((Y[a]>h)===(Y[b]>h))continue;const f=(h-Y[a])/(Y[b]-Y[a]);q.push(X[a]+(X[b]-X[a])*f,Z[a]+(Z[b]-Z[a])*f)}if(q.length<4)continue;
    const n=Math.min(800,Math.max(1,Math.ceil(Math.hypot(q[2]-q[0],q[3]-q[1])*E*1.5))),D=c?B:A;for(let a=0;a<=n;a++){const u=Math.floor((q[0]+(q[2]-q[0])*a/n-X0)*E),v=Math.floor((q[1]+(q[3]-q[1])*a/n-Z0)*E);if(u<0||v<0||u>=W||v>=W)continue;D[v*W+u]|=bit;hay=true}}}}
 if(!hay)return null;
 // alta: la pared sigue a la altura de la cabeza (justo encima o a menos de 1 m, por los setos y taludes de los muros)
 const alta=(u,v)=>{if(!A[v*W+u])return false;if(B[v*W+u])return true;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(u+a>=0&&v+b>=0&&u+a<W&&v+b<W&&B[(v+b)*W+u+a])return true;return false};
 const H=_chH;H.fill(0);for(let v=0;v<W;v++)for(let u=0;u<W;u++)if(alta(u,v))H[v*W+u]=1;
 for(let v=0;v<W;v++)for(let u=0;u<W;u++){const c=v*W+u;if(!H[c])continue;if(!S[c])S[c]=1;let m=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(u+a>=0&&v+b>=0&&u+a<W&&v+b<W)m|=A[(v+b)*W+u+a];
  for(let d=0;d<8;d++){const op=1<<((d+4)%8)|1<<((d+3)%8)|1<<((d+5)%8);if(!(A[c]>>d&1)||(m&op))continue;const[dx,dz]=CHD[d],R=d&1?8:12;let n=1;for(;n<=R;n++){const a=u+dx*n,b=v+dz*n;if(a<0||b<0||a>=W||b>=W){n=R+1;break}if(n>1&&H[b*W+a]&&(A[b*W+a]&op))break}
   for(let q=0;q<Math.min(n,R+1);q++){const a=u+dx*q,b=v+dz*q;if(a<0||b<0||a>=W||b>=W)break;F[b*W+a]=1;if(d&1&&a+dx>=0&&a+dx<W&&q<n-1)F[b*W+a+dx]=1}}}
 // el relleno solo vale donde hace bulto (5 pasos de ancho, ~1,8 m): los rayos sueltos de postes y aletas se borran
 {const T=_chA,U=_chB;T.set(F);for(let k=0;k<4;k++){U.set(T);const er=k<2;for(let v=1;v<W-1;v++)for(let u=1;u<W-1;u++){const c=v*W+u;if(er){if(T[c]&&!(T[c-1]&&T[c+1]&&T[c-W]&&T[c+W]&&T[c-W-1]&&T[c-W+1]&&T[c+W-1]&&T[c+W+1]))U[c]=0}else if(!T[c]&&(T[c-1]||T[c+1]||T[c-W]||T[c+W]||T[c-W-1]||T[c-W+1]||T[c+W-1]||T[c+W+1]))U[c]=1}T.set(U)}
  for(let c=0;c<W*W;c++)if(T[c]&&F[c])S[c]=2}
 // núcleos: a la pared se le quitan dos pasos (70 cm, el hueco que ya guarda el cuerpo del jugador) para caber por las rúas
 {const x=(i+.5)*CHQ.T,z=(j+.5)*CHQ.T;if(CHQ.NUC.some(c=>x>c[0]&&x<c[2]&&z>c[1]&&z<c[3])){const T=_chA,U=_chB;T.set(S);for(let k=0;k<2;k++){U.set(T);for(let v=1;v<W-1;v++)for(let u=1;u<W-1;u++){const c=v*W+u;if(T[c]&&!(T[c-1]&&T[c+1]&&T[c-W]&&T[c+W]))U[c]=0}T.set(U)}
  for(let v=4;v<W-4;v++)for(let u=4;u<W-4;u++){const c=v*W+u;if(!S[c]||T[c])continue;let g=false;for(let b=-3;b<=3&&!g;b++)for(let a=-3;a<=3;a++)if(T[c+b*W+a]){g=true;break}if(g)S[c]=0}}
  // fuera de ellos, los muros finos y las verjas se engordan un paso a cada lado, para que un coche rápido no los salte
  else{const T=_chA;T.set(S);for(let v=1;v<W-1;v++)for(let u=1;u<W-1;u++){const c=v*W+u;if(!T[c]&&(T[c-1]===1||T[c+1]===1||T[c-W]===1||T[c+W]===1))S[c]=1}}}
 const M=new Uint8Array(10000);let n=0;for(let v=0;v<100;v++)for(let u=0;u<100;u++)if(M[v*100+u]=S[(v+14)*W+u+14])n++;return n?M:null}
function chqActivo(){if(CHQ.off||!driving||!MAPA||!MI||P.tun)return false;if(MODO!=='pie'&&MODO!=='coche'&&MODO!=='motoc')return false;try{if(RACE.on||(REP.on&&REP.red))return false}catch(e){}return true}
function chqTick(){if(!chqActivo()){CHQ.fuera=true;CHQ.lx=null;return}const t0=performance.now();
 if(t0-CHQ.t>5000||Math.hypot(P.x-CHQ.x,P.y-CHQ.y)>1.5){CHQ.t=t0;CHQ.x=P.x;CHQ.y=P.y;CHQ.sx=null;chqLista()}
 // si el jugador aparece dentro de una pared (inicio, viaje rápido, loseta recién hecha) se le deja salir; si se ha colado
 // rozando una esquina, vuelve al último sitio libre
 if(CHQ.val(P.x,P.y)<=0){CHQ.fuera=false;CHQ.lx=P.x;CHQ.ly=P.y}
 else if(!CHQ.fuera){if(CHQ.lx!=null&&Math.hypot(P.x-CHQ.lx,P.y-CHQ.ly)<.12&&CHQ.val(CHQ.lx,CHQ.ly)<=0){P.x=CHQ.lx;P.y=CHQ.ly;P.v*=.3}else CHQ.fuera=true}
 const tope=window.LITE?2.5:4,T=CHQ.T,ci=Math.floor(P.x/T),cj=Math.floor(P.y/T);
 // 1) repartir las mallas que falten, la más cercana primero
 if(CHQ.gen){while(performance.now()-t0<tope){let r;try{r=CHQ.gen.next()}catch(e){r={done:true};CHQ.err=String(e)}if(r.done){CHQ.gen=null;break}}if(CHQ.gen)return}
 for(const m of CHQ.M){const b=CHQ.BIN.get(m.o);if(b&&b.f===m.f)continue;const p_=m.o.geometry.attributes.position;if(!p_||!p_.array||!p_.array.length)continue;CHQ.gen=chqReparte(m.o,m.f);CHQ.sx=null;break}
 if(!CHQ.gen&&CHQ.sx!=null&&Math.hypot(P.x-CHQ.sx,P.y-CHQ.sy)<.1){CHQ.ms*=.98;return}   // todo hecho y sin moverse: nada que mirar
 // 2) losetas alrededor, las de delante primero
 const vx=Math.cos(P.a)*Math.sign(P.v||1),vz=-Math.sin(P.a)*Math.sign(P.v||1);let best=null,bd=1e9,ms=null,bf='';
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const i=ci+a,j=cj+b,x=(i+.5)*T,z=(j+.5)*T,dx=x-P.x,dz=z-P.y,d=Math.hypot(dx,dz)-.35*(dx*vx+dz*vz);if(d>=bd)continue;const x0=i*T-.07,x1=x0+.64,z0=j*T-.07,z1=z0+.64,L=[];let f='',ok=true;
  for(const m of CHQ.M){if(m.b.max.x<x0||m.b.min.x>x1||m.b.max.z<z0||m.b.min.z>z1)continue;const q=CHQ.BIN.get(m.o);if(!q||q.f!==m.f){ok=false;continue}if(q.R.has(chqK(i,j))){L.push(m);f+=m.o.id+'.'+m.f+'|'}}
  f+=GROUND.length;const q=CHQ.L.get(chqK(i,j));if(q&&(q.f===f||!ok))continue;best=[i,j];bd=d;ms=L;bf=f}
 if(best){if(CHQ.L.size>1500)CHQ.L.clear();let M=null;try{M=ms.length?chqLoseta(best[0],best[1],ms):null}catch(e){CHQ.err=String(e)+' '+String(e.stack).slice(0,300)}CHQ.L.set(chqK(...best),{f:bf,M});CHQ.n++;CHQ.sx=null}else if(!CHQ.gen){CHQ.sx=P.x;CHQ.sy=P.y}
 CHQ.ms=Math.max(CHQ.ms*.98,performance.now()-t0)}
if(!CHQ.off)setInterval(()=>{try{chqTick()}catch(e){CHQ.err=String(e)}},40);
// ---------- fin de choquefijo.js
