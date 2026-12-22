// ---------- Conducción con peso (conducreal.js)
// Solo en el mundo abierto y con coche o moto de calle (las carreras, el reparto y la autoescuela siguen como estaban):
//  - acelera y frena con más inercia y la carrocería cabecea y se inclina; a mucha velocidad el coche se va de lado en las curvas
//  - freno de mano con la barra espaciadora: la trasera desliza; en mojado agarra menos
//  - marcas de goma en el suelo y humo de las ruedas al derrapar o frenar fuerte
//  - los golpes abollan la chapa por donde has dado, y la cámara se sacude según la fuerza
// ?conducreal=0 o window.__CRL_OFF=true vuelve a lo de antes. Estado en __CRL.
const CRL={on:!/[?&]conducreal=0/.test(location.search),lat:0,sk:0,fza:.4,mano:false,shk:0,ax:0,cab:0,lad:0,va:0,ab:0,N:window.LITE?300:1100,i:0,r:null};window.__CRL=CRL;
function crlOn(){return CRL.on&&!window.__CRL_OFF&&driving&&(MODO==='coche'||MODO==='motoc')&&!RACE.on&&!REP.on&&!AE.on&&!P.tun&&!P.ferry}
const crlMoto=()=>MODO==='motoc'||car.userData.tipo==='moto';
{const esc=e=>/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||'');
 addEventListener('keydown',e=>{if(e.code==='Space'&&crlOn()&&!esc(e)){e.preventDefault();CRL.mano=true}});
 addEventListener('keyup',e=>{if(e.code==='Space'){if(CRL.mano)e.preventDefault();CRL.mano=false}});addEventListener('blur',()=>{CRL.mano=false})}
// pedales
function crlPedal(dt,vmax){const m=crlMoto()?1.25:1,v=P.v,moj=UMO.uWet.value;
 if(keys.up&&v>=-.01)P.v+=(.62-.43*Math.min(1,Math.max(0,v)/1.05))*m*dt;else if(keys.up)P.v+=1.7*dt;
 else if(keys.down)P.v-=(v>.01?1.55-.35*moj:.42)*dt;else P.v-=Math.sign(v)*Math.min(Math.abs(v),(.09+.16*Math.abs(v))*dt);
 if(CRL.mano)P.v-=Math.sign(P.v)*Math.min(Math.abs(P.v),.36*dt);
 P.v=Math.max(-.2,P.v);if(P.v>vmax)P.v=Math.max(vmax,P.v-1.2*dt)}
// agarre: el morro gira ya, pero el coche sigue un momento hacia donde iba; lo que las ruedas no aguantan, desliza
function crlDeriva(dt,dx,dy,a0){if(P.turn){CRL.lat=0;CRL.sk=0;return[dx,dy]}
 const v=P.v,av=Math.abs(v),moj=UMO.uWet.value,mano=CRL.mano&&av>.12,st=((keys.left?1:0)-(keys.right?1:0))*(JOY.act?JOY.k:1);
 if(mano)P.a+=st*.8*dt*Math.sign(v)*Math.min(1,av*3);
 const d=P.a-a0;let l=CRL.lat*Math.cos(d)-v*Math.sin(d);const mu=(crlMoto()?1.9:1.28)*(1-.3*moj)*(mano?.24:1);
 l-=Math.sign(l)*Math.min(Math.abs(l),Math.min(Math.abs(l)*22,mu)*dt);const mx=av*(mano?.75:.42);l=Math.max(-mx,Math.min(mx,l));CRL.lat=l;
 const al=Math.abs(l);P.v-=Math.sign(v)*Math.min(av,al*(mano?.25:.7)*dt);
 let s=Math.max(0,(al-.07)/.2);if(mano)s=Math.max(s,Math.min(1,av*1.6));if(keys.down&&v>.3)s=Math.max(s,Math.min(.75,(v-.22)*1.3));if(keys.up&&v>.02&&v<.13)s=Math.max(s,.3);
 s=Math.min(1,s);CRL.sk+=(s-CRL.sk)*Math.min(1,dt*14);
 return[dx-Math.sin(P.a)*l*dt,dy-Math.cos(P.a)*l*dt]}
// balanceo de la carrocería, humo y goma, y sacudida de la cámara
function crlCuerpo(dt){if(!crlOn()){if(CRL.act){CRL.act=false;car.rotation.z=0;CRL.lat=CRL.sk=0;CRL.r=null}return}
 CRL.act=true;const g=1-Math.exp(-dt*7),a=(P.v-CRL.va)/Math.max(dt,.001);CRL.va=P.v;CRL.ax+=(Math.max(-1.6,Math.min(1.6,a))-CRL.ax)*g;
 const moto=crlMoto(),tes=!!(SR.elec),giro=((keys.left?1:0)-(keys.right?1:0))*Math.min(1,Math.abs(P.v)*1.4);CRL.lad+=(giro-CRL.lad)*g;
 if(!moto&&!tes){car.rotation.z=CRL.ax*.017;car.rotation.x=CRL.lad*.026+CRL.lat*.05}else if(moto)car.rotation.z=CRL.ax*.02;
 if(CRL.shk>.01){const k=CRL.shk*.02;pcam.position.x+=(Math.random()-.5)*k;pcam.position.y+=(Math.random()-.5)*k;pcam.position.z+=(Math.random()-.5)*k;CRL.shk*=Math.exp(-dt*7)}
 crlGoma(moto)}
// marcas: tiras pegadas al suelo que dejan las ruedas de atrás; se reciclan las más viejas
function crlIni(){const n=CRL.N,g=new THREE.BufferGeometry(),ix=new Uint32Array(n*6);for(let i=0;i<n;i++)ix.set([i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3],i*6);
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*12),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*16),4).setUsage(THREE.DynamicDrawUsage));g.setIndex(new THREE.BufferAttribute(ix,1));
 const m=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 CRL.m=new THREE.Mesh(g,m);CRL.m.name='marcas_goma';CRL.m.frustumCulled=false;CRL.m.renderOrder=2;scene.add(CRL.m)}
function crlGoma(moto){const s=CRL.sk;if(s<.16||UMO.uWet.value>.55){CRL.r=null;if(s<.16)return}
 const fx=Math.cos(P.a),fz=-Math.sin(P.a),sx=-fz,sz=fx,L=moto?[0]:[.0125,-.0125],y=car.position.y,w=moto?.0014:.0021;
 if(HU.ruedas&&HU.ruedas.some(r=>r)){CRL.r=null;return}   // en la arena ya hay surcos
 const pun=L.map(k=>[P.x-fx*.021+sx*k,P.y-fz*.021+sz*k]);
 if(UMO.uWet.value<=.55){if(!CRL.m)crlIni();const o=CRL.r;
  if(!o||o.length!==pun.length)CRL.r=pun.map(p=>[p[0],p[1],sueloVeh(p[0],p[1],y)??y,0]);
  else if(Math.hypot(pun[0][0]-o[0][0],pun[0][1]-o[0][1])>.006){const A=CRL.m.geometry.attributes,Q=A.position.array,C=A.color.array,al=Math.min(.62,s*.75);
   CRL.r=pun.map((p,k)=>{const q=o[k],dx=p[0]-q[0],dz=p[1]-q[1],l=Math.hypot(dx,dz);let yy=sueloVeh(p[0],p[1],y)??y;if(Math.abs(yy-y)>.02)yy=y;
    if(l<.12){const nx=-dz/l*w,nz=dx/l*w,i=CRL.i++%CRL.N,j=i*12,c=i*16,e=.0011;Q.set([q[0]+nx,q[2]+e,q[1]+nz,q[0]-nx,q[2]+e,q[1]-nz,p[0]+nx,yy+e,p[1]+nz,p[0]-nx,yy+e,p[1]-nz],j);
     for(let v=0;v<4;v++)C.set([.018,.017,.018,v<2?q[3]:al],c+v*4)}return[p[0],p[1],yy,al]});A.position.needsUpdate=true;A.color.needsUpdate=true}}
 if(HU.pts&&s>.35&&Math.random()<(window.LITE?.25:.7)*s)for(const p of pun)huEmite(0,p[0]+rnd(-.003,.003),y+.003,p[1]+rnd(-.003,.003),fx*P.v*.1+rnd(-.01,.01),rnd(.008,.022),fz*P.v*.1+rnd(-.01,.01),rnd(.7,1.5),.007,rnd(.03,.05),.1+.16*s,y)}
// golpe: fuerza (0 a 1) y dirección hacia lo que has tocado
function crlGolpe(f,nx,ny){CRL.fza=Math.max(0,Math.min(1,f));if(!crlOn())return;CRL.lat*=.4;const t=performance.now();if(f>.14&&t-CRL.ab>260){CRL.ab=t;CRL.shk=Math.min(1,.25+f);if(!crlMoto())try{crlAbolla(CRL.fza,nx,ny)}catch(e){console.warn('abolladura',e)}}}
const CRL_NO=/rueda|neum|llanta|disco|pinza|volante|brazo|mano|conduc|piloto|persona|cabeza|sombra|haz|teslaCaja/i;
function crlPiezas(){const L=[];const va=o=>{if(o.name&&CRL_NO.test(o.name)&&o.name!=='teslaCaja')return;if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.name!=='teslaCaja'&&o.geometry&&o.geometry.attributes.position)L.push(o);for(const c of o.children)va(c)};for(const c of car.children)va(c);return L}
function crlAbolla(f,nx,ny){car.updateMatrixWorld(true);const inv=car.matrixWorld.clone().invert(),L=crlPiezas(),bb=new THREE.Box3(),b1=new THREE.Box3(),M=new THREE.Matrix4();if(!L.length)return;
 for(const m of L){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();bb.union(b1.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv,m.matrixWorld)))}
 const S=bb.getSize(new THREE.Vector3()),C=bb.getCenter(new THREE.Vector3()),D=new THREE.Vector3(nx,0,ny).transformDirection(inv);D.y=0;D.normalize();
 const k=1/Math.max(Math.abs(D.x)/(S.x/2),Math.abs(D.z)/(S.z/2),1e-6),P0=new THREE.Vector3(C.x+D.x*k,bb.min.y+S.y*(.42+Math.random()*.14),C.z+D.z*k),LL=Math.max(S.x,S.z),Rr=LL*(.13+.13*f),pro=LL*(.03+.07*f),tope=LL*.1,hechas=new Map();
 const v=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Vector3(),ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};let tot=0;
 for(const m of L){M.multiplyMatrices(inv,m.matrixWorld);const Mi=M.clone().invert();b1.copy(m.geometry.boundingBox).applyMatrix4(M);if(b1.distanceToPoint(P0)>Rr)continue;
  let g=hechas.get(m.geometry);if(g){m.geometry=g;continue}const g0=m.geometry;g=g0.userData.crl?g0:g0.clone();if(!g0.userData.crl)g.userData={...g0.userData,crl:new Float32Array(g0.attributes.position.count)};hechas.set(g0,g);
  const A=g.attributes.position,N=g.attributes.normal,H=g.userData.crl;let any=false;
  for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i).applyMatrix4(M);const r=v.distanceTo(P0)/Rr;if(r>=1)continue;const w=(1-r*r)*(1-r*r)*ss(bb.min.y+S.y*.14,bb.min.y+S.y*.36,v.y),a1=(v.x*41+v.y*67)/LL,a2=(v.z*47-v.y*38)/LL,ar=.62+.38*Math.sin(a1)*Math.sin(a2),h=Math.min(pro*w*ar,tope-H[i]);if(h<=1e-7)continue;H[i]+=h;any=true;tot++;
   if(N){n.fromBufferAttribute(N,i).transformDirection(M);q.copy(v).sub(P0).multiplyScalar(1/Rr);const gr=-4*(1-r*r)*pro/Rr*n.dot(D);n.addScaledVector(q,gr);n.x+=Math.cos(a1)*Math.sin(a2)*.6*w;n.y+=Math.sin(a1*1.3+a2)*.45*w;n.z+=Math.sin(a1)*Math.cos(a2)*.6*w;n.normalize().transformDirection(Mi);N.setXYZ(i,n.x,n.y,n.z)}
   v.addScaledVector(D,-h).applyMatrix4(Mi);A.setXYZ(i,v.x,v.y,v.z)}
  if(any){A.needsUpdate=true;if(N)N.needsUpdate=true}if(g!==g0){m.geometry=g}}
 CRL.nAb=(CRL.nAb||0)+1;CRL.nV=tot}
// ---------- fin de conducreal.js
