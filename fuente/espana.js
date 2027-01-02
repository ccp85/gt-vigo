// ---------- Praza de España y Os Redeiros (espana.js)
// Tramo de Gran Vía entre Urzáiz y Praza de España (las rampas ya están en edit_rampas.py / edit_rampas2.py; aquí no se tocan).
//  · Praza de España: en la isleta de la rotonda, Os Cabalos de Juan José Oliveira (1991), con Street View (2026) de referencia: cinco
//    caballos de bronce verdoso que suben por una cinta de roca calada que da casi una vuelta (~12,5 m), con el agua cayendo al pie;
//    bordillo de granito, césped, macizos de arbustos rojizos con flor roja, señales de rotonda y proyectores de noche (CIELO.nf).
//  · Os Redeiros (Monumento ao Traballo, Ramón Conde, 1991): siete figuras de bronce tirando de la red sobre un pedestal
//    de granito, en el bulevar de Gran Vía justo debajo de la primera rampa, casi en el cruce con Urzáiz.
// Isleta medida en vigo_mapa.png (celdas tipo 3): centro [93.717,30.15], radio ~0,155 u. 1 u = 64 m.
const PZE={C:[93.717,30.15],R:.152,RD:[96.845,23.0],plaza:0,red:0,G:null,GR:null};window.__PZE=PZE;
function pzeChk(){if(typeof sueloRap!=='function')return;
 if(!PZE.plaza&&sueloRap(PZE.C[0],PZE.C[1])!=null&&sueloRap(PZE.C[0]+.1,PZE.C[1])!=null){PZE.plaza=1;setTimeout(async ()=>{try{await tzMonta(()=>pzePlaza())}catch(e){console.warn('espana',e);PZE.err=String(e);PZE.plaza=0}},600)}
 if(!PZE.red&&sueloRap(PZE.RD[0],PZE.RD[1])!=null){PZE.red=1;setTimeout(()=>{try{pzeRedeiros()}catch(e){console.warn('redeiros',e);PZE.errR=String(e);PZE.red=0}},700)}}
// material de bronce compartido: de noche lo calientan los proyectores
const PZE_BRONCE=new THREE.MeshStandardMaterial({color:0x868c7b,roughness:.5,metalness:.15});
const PZE_ROCA=new THREE.MeshStandardMaterial({color:0x74776a,roughness:.75,metalness:.1});
function pzeNoche(){let n=0;try{n=CIELO.nf||0}catch(e){}const k=THREE.MathUtils.smoothstep(n,.15,.6);
 PZE_BRONCE.emissive.setRGB(.075*k,.05*k,.024*k);PZE_ROCA.emissive.setRGB(.04*k,.03*k,.018*k);if(PZE.lente)PZE.lente.emissiveIntensity=.2+2.8*k}
// oculta lo que el modelo genérico ponía encima de una zona (triángulos por encima del suelo dentro del radio)
function pzeOculta(cx,cz,r,skip,raiz=scene){const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;
 raiz.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||(typeof GROUND!=='undefined'&&GROUND.includes(o))||o.userData.pze)return;
  let p=o;while(p){if(p===skip||p===PZE.G||p===PZE.GR||(typeof RAMPA!=='undefined'&&p===RAMPA.G))return;p=p.parent}
  const g=o.geometry,ix=g.index,pos=g.attributes&&g.attributes.position;if(!ix||!pos)return;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);
  const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<cx-r||bb.min.x>cx+r||bb.max.z<cz-r||bb.min.z>cz+r)return;const mw=o.matrixWorld;let ch=0;
  for(const t of fluTris(o,cx-r,cz-r,cx+r,cz+r)){a.fromBufferAttribute(pos,ix.getX(t)).applyMatrix4(mw);b.fromBufferAttribute(pos,ix.getX(t+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,ix.getX(t+2)).applyMatrix4(mw);
   const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3,my=Math.max(a.y,b.y,c.y);if(Math.hypot(mx-cx,mz-cz)>r)continue;
   let gy=null;try{gy=sueloRap(mx,mz)}catch(e){}if(gy==null)continue;if(my>gy+.006){const i0=ix.getX(t);ix.setX(t+1,i0);ix.setX(t+2,i0);ch++}}
  if(ch){ix.needsUpdate=true;k+=ch;if(g.boundsTree){try{g.computeBoundsTree()}catch(e){}}}});return k}
// piezas sueltas a geometría sin índice para poder juntarlas
function pzeNI(g){const n=g.index?g.toNonIndexed():g;if(n.attributes.uv)n.deleteAttribute('uv');return n}
// tubo de secciones elípticas a lo largo de una curva: P = [x, y, z, radio en vertical, radio en z]; superficie suave, sin aristas
function pzeTubo(P,n,ld){const C=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'centripetal'),K=P.length-1,pos=[],idx=[],S=new THREE.Vector3(),N=new THREE.Vector3();
 for(let i=0;i<=n;i++){const t=i/n,c=C.getPoint(t),d=C.getTangent(t),f=t*K,j=Math.min(K-1,Math.floor(f)),u=f-j,w=u*u*(3-2*u),a=P[j][3]+(P[j+1][3]-P[j][3])*w,b=P[j][4]+(P[j+1][4]-P[j][4])*w;
  S.set(0,0,1).addScaledVector(d,-d.z).normalize();N.crossVectors(S,d);
  for(let k=0;k<ld;k++){const q=k/ld*Math.PI*2,A=Math.cos(q)*a,B=Math.sin(q)*b;pos.push(c.x+N.x*A+S.x*B,c.y+N.y*A+S.y*B,c.z+N.z*A+S.z*B)}}
 for(let i=0;i<n;i++)for(let k=0;k<ld;k++){const p=i*ld+k,q=i*ld+(k+1)%ld;idx.push(p,p+ld,q,q,p+ld,q+ld)}
 for(const[o,s]of[[0,1],[n*ld,-1]])for(let k=1;k<ld-1;k++)s>0?idx.push(o,o+k,o+k+1):idx.push(o,o+k+1,o+k);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// caballo de bronce al galope cuesta arriba (mira a +x, cascos traseros en el origen, tronco = 1): modelado con tubos suaves
function pzeCaballo(v){const P=[],L=window.LITE?6:10,T=(p,n,l)=>P.push(pzeNI(pzeTubo(p,n,l||L))),g0=(v%3-1)*.09,al=v%2;
 T([[-.6,.05,0,.05,.05],[-.52,.07,0,.2,.16],[-.36,.06,0,.265,.215],[-.12,.01,0,.225,.195],[.1,-.01,0,.225,.2],[.3,.02,0,.255,.195],[.45,.06,0,.22,.15],[.55,.1,0,.08,.07]],22,L+4);   // tronco: grupa, vientre y pecho
 T([[.3,.12,0,.2,.12],[.47,.3,0,.18,.095],[.6,.5,g0*.4,.13,.075],[.69,.68,g0*.8,.1,.065],[.72,.76,g0,.05,.045]],14);   // cuello
 T([[.62,.76,g0,.05,.045],[.7,.75,g0,.1,.075],[.82,.67,g0*1.2,.09,.062],[.95,.55,g0*1.4,.058,.046],[1.03,.47,g0*1.5,.055,.046],[1.07,.43,g0*1.5,.02,.02]],14);   // cabeza
 for(const s of[-1,1]){const o=new THREE.ConeGeometry(.026,.11,5);o.rotateZ(.35);o.translate(.655,.87,g0+s*.045);P.push(pzeNI(o))}
 for(let k=0;k<9;k++){const t=k/8,x=.66-.3*t,y=.82-.56*t;T([[x,y,g0*(1-t),.04,.018],[x-.12,y+.05,g0*(1-t)+(k%2?.03:-.03),.032,.014],[x-.25,y+.02+.03*(k%3),g0*(1-t)+(k%2?.05:-.05),.006,.004]],4,5)}   // crin al viento
 for(const s of[-1,1]){const z=s*.115,d=s<0?.12:-.1;   // patas traseras: muslo, jarrete, caña y casco
  T([[-.36,.05,z*.8,.2,.1],[-.33,-.2,z,.15,.09],[-.27+d*.4,-.4,z,.085,.062],[-.44+d*.8,-.62,z,.05,.042],[-.42+d,-.84,z,.036,.034],[-.36+d,-.9,z,.045,.042],[-.31+d,-.93,z,.05,.045]],14,L-2)}
 for(const s of[-1,1]){const z=s*.115,e=(s>0)===!!al;   // delanteras: una estirada y otra recogida
  T(e?[[.36,0,z*.8,.15,.08],[.52,-.17,z,.1,.062],[.76,-.23,z,.056,.046],[.95,-.38,z,.036,.034],[1.02,-.43,z,.046,.04],[1.07,-.48,z,.045,.04]]
     :[[.36,0,z*.8,.15,.08],[.46,-.22,z,.1,.062],[.67,-.36,z,.056,.046],[.56,-.57,z,.036,.034],[.52,-.62,z,.046,.04],[.47,-.66,z,.045,.04]],14,L-2)}
 for(const s of[-1,0,1])T([[-.55,.15,0,.05,.04],[-.7,.21,s*.03,.06,.035],[-.9,.1+s*.03,s*.07+(al?.05:-.05),.07,.035],[-1.05,-.16+s*.05,s*.1+(al?.09:-.09),.05,.025],[-1.12,-.42+s*.08,s*.12+(al?.12:-.12),.006,.005]],12,6);   // cola
 const g=mergeGeometries(P);g.translate(.36,.93,0);return g}
// figura de redeiro tirando de la cuerda (mira a +x, se echa hacia atrás; pies en el origen, altura = 1)
function pzeRedeiro(v){const P=[];
 const cil=(r1,r2,x0,y0,z0,x1,y1,z1)=>{const g=new THREE.CylinderGeometry(r2,r1,1,7);const d=new THREE.Vector3(x1-x0,y1-y0,z1-z0),l=d.length();g.scale(1,l,1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);P.push(pzeNI(g))};
 const esf=(r,sx,sy,sz,x,y,z)=>{const g=new THREE.SphereGeometry(r,8,6);g.scale(sx,sy,sz);g.translate(x,y,z);P.push(pzeNI(g))};
 const lean=.32+(v%3)*.07,hx=-.06,nx=hx-Math.sin(lean)*.42,ny=.52+Math.cos(lean)*.42;
 // piernas abiertas: la de delante clavada y doblada, la de atrás estirada
 cil(.085,.06,hx,.52,.08,.1,.27,.09);cil(.06,.045,.1,.27,.09,.16,.02,.09);esf(.05,1.5,.6,1,.19,.02,.09);
 cil(.085,.06,hx,.52,-.08,-.14,.27,-.08);cil(.06,.045,-.14,.27,-.08,-.24,.02,-.08);esf(.05,1.5,.6,1,-.21,.02,-.08);
 // tronco ancho y musculoso inclinado hacia atrás, hombros y cabeza gacha
 cil(.16,.2,hx,.5,0,nx,ny,0);esf(.5,.26,.2,.48,nx+.01,ny-.04,0);cil(.05,.05,nx,ny,0,nx+.03,ny+.06,0);esf(.075,1,1.15,.95,nx+.05,ny+.11,0);
 // brazos hacia delante agarrando la cuerda a la altura de la cintura
 for(const s of[-1,1]){const sx=nx+.01,sy=ny-.05,sz=s*.2;cil(.06,.05,sx,sy,sz,(sx+.24)/2,(sy+.45)/2,s*.13);cil(.05,.04,(sx+.24)/2,(sy+.45)/2,s*.13,.24,.45,s*.03);esf(.045,1,1,1,.25,.45,s*.03)}
 const g=mergeGeometries(P);g.computeVertexNormals();return g}
// adornos de Navidad de la isleta: la fuente genérica sobra (ya está la de verdad) y los muñecos de nieve, más pequeños, van al césped sin tapar los caballos
function pzeNavidad(){let n=0;scene.traverse(o=>{if(o.isMesh||o.userData.pzeN||!o.children.length||Math.abs(o.position.x-93.72)>.17||Math.abs(o.position.z-30.14)>.17||o===PZE.G)return;const x=o.position.x-93.72,z=o.position.z-30.14,r=Math.hypot(x,z);
  if(r<.002){o.visible=false}else if(Math.abs(r-.16)<.002){const a=Math.atan2(z,x)+.24;o.position.x=PZE.C[0]+Math.cos(a)*.13;o.position.z=PZE.C[1]+Math.sin(a)*.13;o.position.y+=.01;o.scale.setScalar(.42)}else return;
  o.userData.pzeN=1;o.traverse(q=>{q.userData.pze=1});o.updateMatrix();o.updateMatrixWorld(true);n++});return n}
async function pzePlaza(){const[cx,cz]=PZE.C,R=PZE.R,LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='prazaEspana';await tzCede();PZE.G=G;
 let y0=sueloRap(cx,cz);if(y0==null)y0=groundY(cx,cz);let rs=29;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const sh=o=>{o.castShadow=!LT;o.receiveShadow=true;o.userData.pze=1;G.add(o);return o};
 const tx=(f,n=256)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const motas=(x,n,k,C,r0,r1)=>{for(let i=0;i<k;i++){x.fillStyle=C[(rn()*C.length)|0];x.beginPath();x.arc(rn()*n,rn()*n,r0+rn()*(r1-r0),0,7);x.fill()}};
 const cesT=tx((x,n)=>{x.fillStyle='#5b8a36';x.fillRect(0,0,n,n);motas(x,n,2600,['#4b7a2c','#6a9a40','#54822f','#7aa84c'],.6,2)}),
  setT=tx((x,n)=>{x.fillStyle='#4a4a2c';x.fillRect(0,0,n,n);motas(x,n,2600,['#5d5a34','#3c4526','#6e4a3c','#7d5648','#55602f'],1.5,4);motas(x,n,520,['#c98f94','#dcb4b2','#a8646c'],1,2.3)}),
  florT=tx((x,n)=>{x.fillStyle='#2f5a26';x.fillRect(0,0,n,n);motas(x,n,900,['#3f6d30','#264c20'],2,5);motas(x,n,700,['#c9182b','#e02a3a','#a81224'],3,6.5)});
 await tzCede();cesT.repeat.set(4,4);const GRAN=new THREE.MeshStandardMaterial({color:0xa9a498,roughness:.9}),CES=new THREE.MeshStandardMaterial({map:cesT,roughness:1}),SET=new THREE.MeshStandardMaterial({map:setT,roughness:1}),FLO=new THREE.MeshStandardMaterial({map:florT,roughness:.9});
 // bordillo de granito en piezas y césped algo abombado hasta los macizos
 await tzCede();{const P=[],n=44;await tzCede();for(let i=0;i<n;i++){await tzCede();const a=(i+.5)/n*6.2832,g=new THREE.BoxGeometry(.0075,.0145,R*6.2832/n*.965);g.translate(R-.0038,.0045,0);g.rotateY(-a);g.translate(cx,y0,cz);P.push(pzeNI(g))}await tzCede();sh(new THREE.Mesh(mergeGeometries(P),GRAN));
  const g=new THREE.RingGeometry(.02,R-.006,64,6);await tzCede();g.rotateX(-Math.PI/2);const p=g.attributes.position;await tzCede();for(let i=0;i<p.count;i++){await tzCede();const r=Math.hypot(p.getX(i),p.getZ(i))/R;p.setY(i,.01+.014*(1-r*r))}await tzCede();g.computeVertexNormals();await tzCede();g.translate(cx,y0,cz);await tzCede();sh(new THREE.Mesh(g,CES))}
 // macizos de arbustos rojizos en flor, redondeados, y rodales de flor roja entre ellos
 await tzCede();{const S=[],F=[],bulto=(L,a,r,sx,sy,sz,y)=>{const g=new THREE.SphereGeometry(1,LT?12:22,LT?7:12,0,6.2832,0,1.75),p=g.attributes.position,o=rn()*9;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=1+.07*Math.sin(x*7+o)*Math.cos(z*6+o)+.045*Math.sin(x*17+z*13+o);p.setXYZ(i,x*k,p.getY(i)*k,z*k)}
    const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*1.2);g.scale(sx,sy,sz);g.computeVertexNormals();g.rotateY(-a);g.translate(cx+Math.cos(a)*r,y0+y,cz+Math.sin(a)*r);L.push(g)};
  await tzCede();for(let i=0;i<8;i++){await tzCede();const a=i/8*6.2832+.25;bulto(S,a,.084+(i%2)*.004,.021,.026+rn()*.007,.03,.017);bulto(F,a+.3927,.106,.013,.0075,.02,.016)}
  await tzCede();sh(new THREE.Mesh(mergeGeometries(S),SET));await tzCede();sh(new THREE.Mesh(mergeGeometries(F),FLO))}
 // charco de la fuente al pie de la roca
 await tzCede();{const a=new THREE.CircleGeometry(.05,40);await tzCede();a.rotateX(-Math.PI/2);await tzCede();a.translate(cx,y0+.0265,cz);const m=new THREE.Mesh(a,new THREE.MeshStandardMaterial({color:0x2c4a50,roughness:.08,metalness:.2}));await tzCede();m.receiveShadow=true;await tzCede();m.userData.pze=1;await tzCede();G.add(m);
  const t=new THREE.TorusGeometry(.051,.004,6,40);await tzCede();t.rotateX(Math.PI/2);await tzCede();t.translate(cx,y0+.026,cz);await tzCede();sh(new THREE.Mesh(t,GRAN))}
 // la cinta de roca de bronce: nace en el centro, sale hacia el oeste por el norte y vuelve por el sur hasta lo alto, al sureste.
 // Está calada, hecha de lascas sueltas con huecos, como la de verdad. u = 1 m (más que el del mapa: escala de las personas)
 await tzCede();const u=.0225,base=y0+.02,suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},hel=s=>({a:.35-s*5.85,r:.006+.058*suave(s/.42),h:u*(1.1+7.1*s)});await tzCede();PZE.hel=hel;
 await tzCede();{const P=[],g0=new THREE.IcosahedronGeometry(1,LT?0:1),q=new THREE.Quaternion(),lasca=(x,y,z,s,nx,ny,nz)=>{const g=g0.clone(),p=g.attributes.position,o=rn()*50;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=1+.32*Math.sin(X*4.1+o)*Math.sin(Y*3.7+o*1.7)*Math.cos(Z*4.3+o)+.12*Math.sin(X*9+Z*8+o);p.setXYZ(i,X*k,Y*k*.42,Z*k)}
    g.scale(s*(.8+rn()*.6),s,s*(.8+rn()*.6));g.applyQuaternion(q.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(nx,ny,nz).normalize()));g.translate(x,y,z);P.push(pzeNI(g))};
  const N=LT?46:92,M=LT?6:9;await tzCede();for(let i=0;i<=N;i++){await tzCede();const s=i/N,e=hel(s),an=u*(1.25-.35*s),al=u*(.72-.2*s);await tzCede();for(let k=0;k<M;k++){await tzCede();if(rn()<.27)continue;const t=(k+rn()*.7)/M*6.2832,c=Math.cos(t),w=Math.sin(t),r=e.r+c*an;
    lasca(cx+Math.cos(e.a)*r+(rn()-.5)*.004,base+e.h-al+w*al,cz+Math.sin(e.a)*r+(rn()-.5)*.004,u*(.3+rn()*.17),Math.cos(e.a)*c,w*1.3,Math.sin(e.a)*c)}}
  await tzCede();for(let i=0;i<(LT?30:70);i++){await tzCede();const t=rn()*6.2832,h=rn(),r=u*(1.05-.25*h+.5*Math.pow(1-h,3));lasca(cx+Math.cos(t)*r,base-.004+h*u*2.6,cz+Math.sin(t)*r,u*(.34+rn()*.2),Math.cos(t),.25,Math.sin(t))}
  await tzCede();const rg=mergeGeometries(P);await tzCede();rg.computeVertexNormals();await tzCede();sh(new THREE.Mesh(rg,PZE_ROCA))}
 // agua: chorros que caen desde lo bajo de la cinta al charco
 await tzCede();{const at=tx((x,n)=>{x.clearRect(0,0,n,n);for(let i=0;i<150;i++){x.fillStyle=`rgba(255,255,255,${.25+rn()*.6})`;x.fillRect(rn()*n,rn()*n,1+rn()*3,14+rn()*46)}},128);const M=new THREE.MeshStandardMaterial({map:at,roughness:.2,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,color:0xeaf6ff,emissive:0x1a2a32}),P=[];
  await tzCede();for(const[s,w]of[[.17,.012],[.26,.016],[.33,.009]]){await tzCede();const e=hel(s),h=e.h-u*.7,g=new THREE.CylinderGeometry(w*.35,w*.6,h,10,1,true);const x=cx+Math.cos(e.a)*(e.r*.8+.008),z=cz+Math.sin(e.a)*(e.r*.8+.008);g.translate(x,base+h/2,z);P.push(pzeNI2(g))}
  await tzCede();const cas=new THREE.Mesh(mergeGeometries(P),M);await tzCede();cas.renderOrder=2;await tzCede();cas.userData.pze=1;await tzCede();G.add(cas);await tzCede();cas.onBeforeRender=()=>{at.offset.y=(performance.now()/1000*1.3)%1;pzeNoche()}}
 // los cinco caballos: uno encabritado al pie, tres subiendo y el último, arriba del todo, levantado de manos
 await tzCede();[[.13,.62,.022,.8],[.36,.34,0,1],[.6,.24,0,1],[.79,.3,0,1],[.955,.98,0,1]].forEach(([s,ca,ex,k0],i)=>{const e=hel(s),d=hel(Math.min(1,s+.02)),m=new THREE.Mesh(pzeCaballo(i),PZE_BRONCE),r=e.r+ex;
  const px=cx+Math.cos(e.a)*r,pz=cz+Math.sin(e.a)*r,dx=Math.sin(e.a),dz=-Math.cos(e.a);m.position.set(px-dx*u*.9,base+(i?hel(Math.max(0,s-.04)).h-u*.1:.004),pz-dz*u*.9);m.rotation.order='YXZ';m.rotation.y=Math.atan2(-dz,dx);m.rotation.z=ca;
  const k=.078*k0;m.scale.set(k,k,k);sh(m)});
 // proyectores (de noche) y las señales azules de rotonda
 await tzCede();{const cuerpo=new THREE.MeshStandardMaterial({color:0x34373c,roughness:.5,metalness:.6}),lente=new THREE.MeshStandardMaterial({color:0xfff1d0,emissive:0xffd28a,emissiveIntensity:.2,roughness:.3});await tzCede();PZE.lente=lente;const A=[],B=[];
  await tzCede();for(let i=0;i<8;i++){await tzCede();const a=i/8*6.2832+.64,x=cx+Math.cos(a)*.122,z=cz+Math.sin(a)*.122,b=new THREE.BoxGeometry(.007,.006,.007);b.translate(x,y0+.018,z);A.push(pzeNI(b));const l=new THREE.CircleGeometry(.003,10);l.rotateX(-Math.PI/2);l.translate(x,y0+.0215,z);B.push(pzeNI(l))}
  await tzCede();sh(new THREE.Mesh(mergeGeometries(A),cuerpo));await tzCede();sh(new THREE.Mesh(mergeGeometries(B),lente));
  const st=tx((x,n)=>{x.fillStyle='#0f55a8';x.fillRect(0,0,n,n);x.strokeStyle='#fff';x.lineWidth=n*.035;x.beginPath();x.arc(n/2,n/2,n*.45,0,7);x.stroke();x.lineWidth=n*.085;for(let k=0;k<3;k++){const a=k*2.0944;x.beginPath();x.arc(n/2,n/2,n*.25,a+1.55,a+.25,true);x.stroke();
     x.save();x.translate(n/2+Math.cos(a+.2)*n*.25,n/2+Math.sin(a+.2)*n*.25);x.rotate(a+.2);x.fillStyle='#fff';x.beginPath();x.moveTo(-n*.1,0);x.lineTo(n*.1,0);x.lineTo(0,-n*.13);x.fill();x.restore()}},128);
  const SM=new THREE.MeshStandardMaterial({map:st,roughness:.5}),PO=[],SE=[];await tzCede();for(let i=0;i<4;i++){await tzCede();const a=i*1.5708+.55,x=cx+Math.cos(a)*(R-.016),z=cz+Math.sin(a)*(R-.016);const p=new THREE.CylinderGeometry(.0009,.0009,.05,6);p.translate(x,y0+.034,z);PO.push(pzeNI(p));
   const c=new THREE.CircleGeometry(.0095,24);c.translate(0,0,.0012);c.rotateY(Math.PI/2-a);c.translate(x,y0+.058,z);SE.push(c)}await tzCede();sh(new THREE.Mesh(mergeGeometries(PO),GRAN));await tzCede();sh(new THREE.Mesh(mergeGeometries(SE),SM))}
 await tzCede();scene.add(G);await tzCede();G.updateMatrixWorld(true);
 // quita lo que hubiera en la isleta (árbol o pieza genérica) y vuelve a mirar cuando cargan más piezas de la zona
 await tzCede();await tzPara(G,o=>{o.userData.noLote=true});await tzCede();try{pzeNavidad()}catch(e){}await tzCede();PZE.oc=pzeOculta(cx,cz,R-.003,G);await tzCede();for(const t of[9000,20000,40000]){await tzCede();setTimeout(()=>{try{pzeNavidad()}catch(e){}},t);}await tzCede();setTimeout(()=>{try{pzeNavidad()}catch(e){}PZE.oc+=pzeOculta(cx,cz,R-.003,G)},4000);
 // colisión: un cilindro alrededor de la roca y los macizos (el coche no atraviesa el monumento)
 await tzCede();{const g=new THREE.CylinderGeometry(.075,.1,.2,14);await tzCede();g.translate(cx,y0+.1,cz);const c=new THREE.Mesh(g,new THREE.MeshBasicMaterial());await tzCede();c.visible=false;await tzCede();c.name='prazaEspana_choque';await tzCede();c.userData.pze=1;await tzCede();c.userData.noLote=true;await tzCede();G.add(c);await tzCede();c.updateMatrixWorld(true);await tzCede();try{colaBVH(c,false)}catch(e){}}
 await tzCede();PZE.listo=1}
const pzeNI2=g=>g.index?g.toNonIndexed():g;
function pzeRedeiros(){const[cx,cz]=PZE.RD,G=new THREE.Group();G.name='osRedeiros';PZE.GR=G;
 // eje del bulevar en este tramo (de Praza de España hacia Urzáiz)
 const dx=.348,dz=-.938,ang=Math.atan2(-dz,dx),at=(u,o)=>[cx+dx*u-dz*o,cz+dz*u+dx*o];
 let y0=sueloRap(cx,cz);if(y0==null)y0=groundY(cx,cz);
 const GRAN=new THREE.MeshStandardMaterial({color:0x9d988e,roughness:.9});
 const ped=new THREE.Mesh(new THREE.BoxGeometry(.075,.012,.028),GRAN);ped.position.set(cx,y0+.006,cz);ped.rotation.y=ang;ped.castShadow=!window.LITE;ped.receiveShadow=true;G.add(ped);
 const ped2=new THREE.Mesh(new THREE.BoxGeometry(.08,.003,.033),GRAN);ped2.position.set(cx,y0+.0015,cz);ped2.rotation.y=ang;ped2.receiveShadow=true;G.add(ped2);
 // siete redeiros en fila, al tresbolillo, echados hacia atrás tirando hacia Praza de España (cuesta arriba)
 const top=y0+.012,figs=[];for(let i=0;i<7;i++){const u=.03-i*.0095,o=(i%2?1:-1)*.0045;figs.push([u,o])}
 figs.forEach(([u,o],i)=>{const m=new THREE.Mesh(pzeRedeiro(i),PZE_BRONCE);const p=at(u,o);m.position.set(p[0],top,p[1]);m.rotation.y=ang+Math.PI+(i%2?.12:-.12);
  const k=.036+(i%3)*.002;m.scale.set(k,k,k);m.castShadow=!window.LITE;m.receiveShadow=true;m.userData.pze=1;G.add(m)});
 // la cuerda que pasa por todas las manos y la red amontonada al final
 {const p0=at(.04,0),p1=at(-.03,0),y=top+.018,v=new THREE.Vector3(p1[0]-p0[0],0,p1[1]-p0[1]),L=v.length();
  const g=new THREE.CylinderGeometry(.0012,.0012,L,6);g.rotateZ(Math.PI/2);const c=new THREE.Mesh(g,PZE_BRONCE);c.position.set((p0[0]+p1[0])/2,y,(p0[1]+p1[1])/2);c.rotation.y=ang;G.add(c);
  const pr=at(-.031,0),red=new THREE.Mesh(new THREE.IcosahedronGeometry(.008,1),PZE_BRONCE);red.scale.set(1.3,.55,1);red.position.set(pr[0],top+.004,pr[1]);red.castShadow=!window.LITE;G.add(red)}
 scene.add(G);G.updateMatrixWorld(true);PZE.ocR=pzeOculta(cx,cz,.04,G);
 try{colaBVH(ped,false)}catch(e){}PZE.listoR=1}
// ---------- fin de espana.js
