// ---------- restos de la marea y arena contra el muro (restosplaya.js, lo mete edit_arenafina.py) ----------
// Línea de la pleamar de verdad: algas secas enredadas, conchas, palos y piedrecitas donde llega la marea (a la misma cota en que
// orilla.js pinta la mancha de restos), y alguno suelto por la arena seca. Solo se ponen los de alrededor de la cámara (unos 1,3 de
// mapa); cada sitio tiene siempre los mismos y crecen al acercarse, así que no aparecen de golpe. Son cuatro dibujos en total.
// En Samil, además, la arena se amontona contra el muro del paseo. ?restosplaya=0 lo quita; estado en window.__RPL.
const RPL={off:/[?&]restosplaya=0/.test(location.search)||!!window.__RPL_OFF,B:.25,R:window.LITE?.8:1.3,m:null,cx:1e9,cz:1e9,cy:0,nz:-1,C:new Map(),muro:0,n:[0,0,0,0]};window.__RPL=RPL;
const rplRng=s=>{s=(Math.abs(s|0)%2147483646)+1;return()=>(s=(s*16807)%2147483647)/2147483647};
function rplGeos(){const V=()=>({p:[],c:[],i:[]}),fin=(o,plano)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));g.setIndex(o.i);if(plano){const q=g.toNonIndexed();q.computeVertexNormals();return q}g.computeVertexNormals();return g};
 // manojo de algas: cintas finas enredadas, pardas y verdosas
 const A=V(),r=rplRng(77);for(let k=0;k<(window.LITE?7:13);k++){let a=r()*6.283,x=(r()-.5)*.7,z=(r()-.5)*.5,y=.02+r()*.05;const w=.022+r()*.035,n=7,t=r(),c=t<.55?[.060,.040,.018]:t<.8?[.105,.066,.028]:[.050,.060,.022],b=A.p.length/3;
  for(let j=0;j<=n;j++){const u=j/n,ww=w*(1-.7*u*u),l=.75+.5*r(),sx=-Math.sin(a)*ww,sz=Math.cos(a)*ww,h=y+.07*Math.sin(u*3.14)*r();A.p.push(x+sx,h,z+sz,x-sx,h+.02*r(),z-sz);for(let q=0;q<2;q++)A.c.push(c[0]*l,c[1]*l,c[2]*l);
   if(j<n){const o=b+j*2;A.i.push(o,o+2,o+1,o+1,o+2,o+3)}a+=(r()-.5)*1.5;x+=Math.cos(a)*.1;z+=Math.sin(a)*.1}}
 // concha: abanico abombado con costillas
 const C=V(),nr=12,na=4;C.p.push(0,.05,-.5);C.c.push(.62,.5,.4);for(let j=1;j<=na;j++)for(let i=0;i<=nr;i++){const u=j/na,an=(i/nr-.5)*2.5,R=u*(1-.05*Math.abs(Math.sin(an*1.6))),co=i%2?1:.72,y=.05+.3*Math.sin(u*2.5)*(1-.45*Math.abs(an)/1.25)+(i%2?.035*u:0);C.p.push(Math.sin(an)*R*.62,j===na?0:y,-.5+Math.cos(an)*R);const k=co*(.78+.22*Math.cos(j*2.2));C.c.push(k,k*.95,k*.88)}
 for(let i=0;i<nr;i++)C.i.push(0,1+i,2+i);for(let j=0;j<na-1;j++)for(let i=0;i<nr;i++){const o=1+j*(nr+1)+i,q=o+nr+1;C.i.push(o,q,o+1,o+1,q,q+1)}
 // palo de madera lavada, torcido y con una ramita
 const P_=V(),rama=(x,y,z,a,l,w,n)=>{let b0=-1;for(let j=0;j<=n;j++){const ww=w*(1-.6*j/n),b=P_.p.length/3;for(let q=0;q<5;q++){const t=q*1.2566;P_.p.push(x-Math.sin(a)*Math.cos(t)*ww,y+Math.sin(t)*ww,z+Math.cos(a)*Math.cos(t)*ww);const k=.24+.10*r();P_.c.push(k,k*.88,k*.72)}
   if(b0>=0)for(let q=0;q<5;q++){const e=(q+1)%5;P_.i.push(b0+q,b0+e,b+q,b0+e,b+e,b+q)}b0=b;a+=(r()-.5)*.5;x+=Math.cos(a)*l/n;z+=Math.sin(a)*l/n;y+=(r()-.5)*.02}};
 rama(-.5,.035,0,0,1,.038,6);rama(-.05,.04,0,.8,.34,.02,3);
 // piedra de granito gastada
 const g=new THREE.IcosahedronGeometry(.5,1),pp=g.attributes.position,S=V();for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),k=1+.16*Math.sin(x*7+1)*Math.cos(z*6)+.1*Math.sin(y*9+x*4);S.p.push(x*k,y*k*.62+.14,z*k*.8);const l=.8+.2*Math.sin(x*23+z*31);S.c.push(l,l,l);S.i.push(i)}
 return[fin(A),fin(C),fin(P_),fin(S)]}
// tipos: 0 algas, 1 conchas, 2 palos, 3 piedras → [x, y, z, giro, tamaño, tono, inclinación]
function rplSitio(bi,bj){const B=RPL.B,r=rplRng(bi*73856093^bj*19349663),L=[[],[],[],[]],LT=!!window.LITE;for(let q=0;q<5;q++)r();
 const buena=r()*.9+.3;   // hay tramos con más restos que otros
 for(let k=0,N=LT?160:460;k<N;k++){const x=(bi+r())*B,z=(bj+r())*B,u=r(),v=r(),w=r(),s=r(),h=ORI.h(x,z);if(h===null)continue;const hw=h-ORI.WY,d=Math.abs(hw-.0215);if(hw<.0165)continue;
  const li=d<.0035;if(!li&&(hw>.07||w>.05))continue;if(li&&w>buena)continue;
  const t=li?(u<.52?0:u<.80?1:u<.87?2:3):(u<.12?0:u<.62?1:u<.72?2:3),tam=t===0?.0035+.0075*s*s:t===1?.0009+.0008*s:t===2?.005+.012*s*s:.0008+.0020*s*s*s;L[t].push([x,h,z,v*6.283,tam,s,(w*37%1-.5)])}
 return L}
const RPL_MAX=window.LITE?[260,160,50,90]:[1100,900,220,420];
function rplPone(cx,cz){const B=RPL.B,R_=RPL.R,n=[0,0,0,0],m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color(),K=Math.ceil(R_/B),bi=Math.floor(cx/B),bj=Math.floor(cz/B);
 if(RPL.C.size>900)RPL.C.clear();
 const Q=[];for(let a=-K;a<=K;a++)for(let b=-K;b<=K;b++)Q.push([a*a+b*b,a,b]);Q.sort((x,y)=>x[0]-y[0]);   // de cerca a lejos: si se llena, faltan los lejanos
 for(const[,a,b]of Q){const k=(bi+a)+','+(bj+b);let L=RPL.C.get(k);if(!L)RPL.C.set(k,L=rplSitio(bi+a,bj+b));
  for(let t=0;t<4;t++)for(const o of L[t]){if(n[t]>=RPL_MAX[t])break;const d=Math.hypot(o[0]-cx,o[2]-cz),lim=t===1||t===3?R_*.6:R_;if(d>lim)continue;const f=o[4]*(1-oriSS(lim*.65,lim,d));
   e.set(t===1?o[6]*.7:0,o[3],t===1?o[6]*.5:0);m4.compose(p.set(o[0],o[1]-(t===3?f*.12:0),o[2]),q.setFromEuler(e),s.set(f,t===0?f*(.8+.9*o[5]):f,f));const M=RPL.m[t];M.setMatrixAt(n[t],m4);
   if(t===1)c.setRGB(.86-.10*o[5],.80-.22*o[5],.70-.20*o[5]);else if(t===3)c.setScalar(.16+.34*o[5]);else c.setScalar(.8+.5*o[5]);M.setColorAt(n[t]++,c)}}
 for(let t=0;t<4;t++){const M=RPL.m[t];M.count=n[t];M.visible=n[t]>0;M.instanceMatrix.needsUpdate=true;if(M.instanceColor)M.instanceColor.needsUpdate=true}RPL.n=n}
function rplMuro(){RPL.muro=1;const C=SMN.C,Z0=C[0][1]+.02,Z1=C[C.length-1][1]-.02,dz=.03,P_=[],I=[],nu=6,X=z=>smnEn(2,z);let fil=0;
 for(let z=Z0;z<=Z1;z+=dz){const a=Math.atan2(X(Math.min(Z1,z+.25))-X(Math.max(Z0,z-.25)),.5),x0=X(z),k=oriRuido(z*5.1,3.3),j=oriRuido(z*1.7,8.1),al=.0025+.016*k*k*(.4+j),an=.022+.05*k*j;
  for(let i=0;i<=nu;i++){const t=i/nu,u=-an*(1-t)+.003*t,x=x0+u*Math.cos(a),zz=z-u*Math.sin(a),h0=ORI.h(x,zz),h=h0===null?sueloRap(x,zz):h0;P_.push(x,(h==null?0:h)+al*Math.pow(t,1.7)-(i?0:.0004),zz)}
  if(fil){const b=(fil-1)*(nu+1);for(let i=0;i<nu;i++)I.push(b+i,b+nu+1+i,b+i+1,b+i+1,b+nu+1+i,b+nu+2+i)}fil++}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setIndex(I);g.computeVertexNormals();
 const m=new THREE.Mesh(g,arenaReal(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),1));m.name='arena_muro';m.receiveShadow=true;m.userData.noLote=1;SMN.G.add(m)}
function restosTick(){if(RPL.off||!ORI.Z.length)return;
 if(!RPL.muro&&typeof SMN!=='undefined'&&SMN.G&&SMN.C&&SMN.G.parent&&ORI.Z.some(e=>e.root.name==='samil'&&e.root.parent))rplMuro();
 const c=pcam.position,nz=ORI.Z.reduce((a,e)=>a+(e.root.parent?1:0),0);
 if(nz!==RPL.nz){RPL.nz=nz;RPL.C.clear();RPL.cx=1e9}
 if(Math.hypot(c.x-RPL.cx,c.z-RPL.cz)<.07)return;
 if(!RPL.m){const G=rplGeos(),mt=(o)=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.95,metalness:0},o));
  RPL.m=G.map((g,t)=>{const M=new THREE.InstancedMesh(g,mt({side:t<2?THREE.DoubleSide:THREE.FrontSide,roughness:t===1?.5:.95}),RPL_MAX[t]);M.name='restos_playa';M.userData.noLote=1;M.frustumCulled=false;M.receiveShadow=true;M.castShadow=false;M.count=0;M.visible=false;M.setColorAt(0,new THREE.Color(1,1,1));scene.add(M);return M})}
 RPL.cx=c.x;RPL.cz=c.z;
 if(c.y>1.5||RACE.on){for(const M of RPL.m)M.visible=false;return}   // desde el aire no se ven
 rplPone(c.x,c.z)}
// ---------- fin de restosplaya.js
