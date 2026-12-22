// ---------- moto de agua realista y espuma (motoagua.js)
// mkMoto(conPiloto,color): moto de agua moderna de tres plazas, en metros de verdad (3,2 x 1,2 m) y pasada a la escala del muñeco.
// Casco en V con pantoque, cubierta esculpida (capó, reposapiés hundidos, plataforma de popa), pintura con laca y su decoración,
// alfombrillas de goma, asiento de dos alturas con costuras, manillar que gira, pantalla, parabrisas, espejos, luces, defensa,
// alerones y tobera. El piloto va sentado de verdad, con neopreno y chaleco, y las manos agarran el manillar (también al girar).
// Espuma (ESPA): estela en cinta que se posa en las olas y se deshace en encaje, láminas de agua que salen del pantoque (más en la
// curva), chorro de popa, gotas, bruma y golpe al caer de una ola. Vale para la moto, las lanchas y barcos que llevas y el minijuego.
// ?motoagua=0 deja la moto y la espuma de antes.
var ESPA=window.__ESPA={off:!!window.__ESPA_OFF||/[?&]motoagua=0/.test(location.search),F:new Map(),n:0};
function motoLienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// ---- formas del casco y la cubierta, en metros: x hacia proa, y=0 en la línea de flotación
function motoF(){const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mx=(a,b,k)=>a+(b-a)*k,X0=-1.6,LX=3.25,X=t=>X0+LX*t;
 const W=t=>{const s=Math.max(0,(t-.45)/.55);return(.57+.04*ss(0,.35,t))*Math.pow(Math.max(0,1-Math.pow(s,2.5)),.72)},YG=t=>.20+.08*ss(.1,.6,t)+.24*Math.pow(Math.max(0,(t-.5)/.5),1.7),
  pr=t=>Math.max(0,(t-.55)/.45),YK=t=>-.22+.62*Math.pow(pr(t),2.2),YC=t=>-.07+.46*Math.pow(pr(t),2),ZC=t=>W(t)*(.82-.25*pr(t));
 const H=(x,z)=>{const t=(x-X0)/LX,w=Math.max(W(t),1e-3),q=Math.min(Math.abs(z),w),e=w-q,yg=YG(t),f=ss(-1.06,-.94,x)*(1-ss(.36,.62,x)),st=1-ss(-1.16,-1.04,x);
  let c=x<.55?mx(.50,.80,ss(.12,.55,x)):.80-.27*Math.pow((x-.55)/1.07,1.45);c=mx(c,.215,st);
  const b=.165,r1=1-ss(b*.8,b+.055,q),r2=1-Math.pow(Math.min(1,q/w),2.4),r=mx(r1,r2,ss(.30,.78,x)),base=mx(yg+.055,mx(.17,.205,st),Math.max(f,st)*ss(.075,.125,e));
  return mx(yg,base+(c-base)*r,ss(0,.045,e))};
 return{ss,mx,X,W,YG,YK,YC,ZC,H,X0,LX}}
function motoPiezas(col){const C_=motoPiezas.C||(motoPiezas.C=new Map());if(C_.has(col))return C_.get(col);
 const LT=!!window.LITE,F=motoF(),{ss,mx,X,W,YG,YK,YC,ZC,H,X0,LX}=F,G=new Map(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const hex='#'+new THREE.Color(col).getHexString(),osc='#'+new THREE.Color(col).multiplyScalar(.55).getHexString();
 const add=(k,g)=>{g=g.index?g.toNonIndexed():g;for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal'&&a!=='uv')g.deleteAttribute(a);if(!G.has(k))G.set(k,[]);G.get(k).push(g);return g};
 // rejilla de puntos -> malla suave; fuera(p) dice hacia dónde mira
 const red=(k,nu,nv,f,fuera)=>{const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);uv.push(q[3]??i/nu,q[4]??j/nv)}
  const R=nv+1;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*R+j;ix.push(a,a+1,a+R,a+1,a+R+1,a+R)}const hacer=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g};
  let g=hacer(),s=0;const n=g.attributes.normal;for(let i=0;i<n.count;i++){const d=fuera(p[i*3],p[i*3+1],p[i*3+2]);s+=n.getX(i)*d[0]+n.getY(i)*d[1]+n.getZ(i)*d[2]}if(s<0){for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}g=hacer()}return add(k,g)};
 const NT=LT?30:64,arr=()=>[0,1,0],T_=u=>u<.6?u*.75/.6:.75+(u-.6)*.249/.4;   // más puntos hacia la proa
 const tubo=(k,P,r,n=24,s=8)=>add(k,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),LT?Math.ceil(n/2):n,r,LT?5:s,false)),
  pon=(k,g,x,y,z,rx=0,ry=0,rz=0)=>{g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));g.translate(x,y,z);return add(k,g)};
 // casco: fondo en V con dos redanes y costado abierto
 for(const s of[-1,1]){const lat=()=>[0,-.3,s];
  red('fondo',NT,8,(u,v)=>{const t=T_(u),z=ZC(t)*v,re=v>.3&&v<.36||v>.66&&v<.72?-.014:0;return[X(t),mx(YK(t),YC(t),Math.pow(v,1.12))+re*(1-pr01(t)),s*z]},lat);
  red('costado',NT,7,(u,v)=>{const t=T_(u),b=Math.sin(v*Math.PI)*.012;return[X(t),mx(YC(t),YG(t),v),s*(mx(ZC(t),W(t),Math.pow(v,.8))+b),s>0?t:1-t,(s>0?.5:0)+v*.5]},()=>[0,0,s])}
 function pr01(t){return ss(.6,.95,t)}
 // cubierta
 red('cubierta',NT,LT?22:52,(u,v)=>{const t=T_(u),q=v*2-1,z=W(t)*Math.sign(q)*(1-Math.pow(1-Math.abs(q),1.35));return[X(t),H(X(t),z),z,t,z/1.3+.5]},arr);
 // espejo de popa
 red('negro',1,12,(u,v)=>{const q=v*2-1,z=W(0)*q,yb=Math.abs(q)<.82?mx(YK(0),YC(0),Math.abs(q)/.82):mx(YC(0),YG(0),(Math.abs(q)-.82)/.18);return[X0,mx(yb,YG(0),u),z]},()=>[-1,0,0]);
 // piel pegada a la cubierta: alfombrillas, capó y luces
 const piel=(k,x0,x1,z0,z1,off,nu=20,nv=8)=>red(k,LT?nu>>1:nu,nv,(u,v)=>{const x=mx(x0,x1,u),z=mx(z0(x),z1(x),v);return[x,H(x,z)+off,z,x*2.2,z*2.2]},arr);
 for(const s of[-1,1]){piel('goma',-1.0,.40,()=>s*.225,x=>s*(W((x-X0)/LX)-.135),.004);
  piel('goma',-1.575,-1.10,()=>s*.012,()=>s*.47,.004,8,8);
  piel('plast',.72,1.22,x=>s*(.10+.10*(1.22-x)),x=>s*(.19+.24*(1.22-x)),.005,14,4);                                                       // toma de aire del capó
  piel('acento',.60,1.52,x=>s*(.03+.02*(1.52-x)),x=>s*(.045+.055*(1.52-x)),.004,18,2);
  const L=[];for(let i=0;i<=8;i++){const t=.80+i*.021;L.push(V(X(t),mx(YC(t),YG(t),.74),s*(mx(ZC(t),W(t),.79)+.016)))}tubo('luz',L,.0095,14,6);                 // luces de proa
  pon('rojo',new THREE.BoxGeometry(.012,.035,.13),X0-.006,.155,s*.42);
  // alerón, estribo y defensa
  pon('negro',new THREE.BoxGeometry(.72,.085,.035),-1.12,-.055,s*(ZC(.12)+.025),s*.35);
  const D=[];for(let i=0;i<=26;i++){const t=.002+.985*i/26;D.push(V(X(t),YG(t)-.004,s*(W(t)+.006)))}D.push(V(X(.9975),YG(.9975),0));tubo('negro',D,.027,LT?26:60,8);
  tubo('acento',D.slice(3,25).map(p=>V(p.x,p.y+.004,p.z+s*.0225)),.0075,40,5);
  // espejos
  {const x=.80,z=s*.40,y=H(x,z)+.11,e=new THREE.SphereGeometry(1,LT?10:18,LT?7:12);e.scale(.10,.052,.095);pon('acento',e,x,y,z,0,s*.18);const c=new THREE.CircleGeometry(1,18);c.scale(.082,.040,1);pon('cromo',c,x-.092,y,z,0,-Math.PI/2+s*.12);
   tubo('negro',[V(x+.02,H(x,z)-.01,z-s*.05),V(x+.02,y-.03,z-s*.02)],.02,4,6)}
  tubo('negro',[V(-1.12,.66,s*.02),V(-1.18,.62,s*.10),V(-1.16,.52,s*.15)],.014,10,6)}
 tubo('negro',[V(-1.12,.66,-.02),V(-1.12,.66,.02)],.014,2,6);
 pon('cromo',new THREE.TorusGeometry(.035,.009,6,14),X0-.02,.10,0,0,Math.PI/2);pon('cromo',new THREE.TorusGeometry(.03,.008,6,14),X(.985)+.01,YG(.985)-.12,0);
 // tobera y su cazoleta
 pon('metal',new THREE.CylinderGeometry(.085,.105,.24,LT?10:20,1,true),X0-.08,-.045,0,0,0,Math.PI/2);pon('negro',new THREE.CircleGeometry(.09,16),X0-.06,-.045,0,0,-Math.PI/2);pon('negro',new THREE.TorusGeometry(.105,.018,7,18),X0-.01,-.045,0,0,Math.PI/2);
 pon('metal',new THREE.BoxGeometry(.05,.02,.20),X0-.17,.065,0,0,0,-.35);
 // asiento de dos alturas
 const ys=x=>mx(mx(.735,.79,ss(-.02,.28,x)),.815,1-ss(-.62,-.46,x))-.09*(1-ss(-1.12,-.86,x)),ws=x=>mx(.20,.125,ss(-.45,.25,x));
 red('asiento',LT?20:44,LT?10:20,(u,v)=>{const x=mx(-1.10,.30,u),a=v*Math.PI,k=Math.min(1,Math.min(u,1-u)/.05),c=Math.cos(a),sn=Math.sin(a),w=ws(x)*mx(.72,1,Math.sqrt(k)),y=ys(x)-.05*(1-Math.sqrt(k));return[x,mx(.44,y,Math.pow(sn,.42)),-w*Math.sign(c)*Math.pow(Math.abs(c),.62),u,v]},(x,y,z)=>[0,1,z*4]);
 for(const e of[[-1.10,-1],[.30,1]])red('plast',4,10,(u,v)=>{const x=e[0],a=v*Math.PI,c=Math.cos(a),y=mx(.44,ys(x)-.05,Math.pow(Math.sin(a),.42));return[x+e[1]*.01*(1-u),mx(.44,y,u),-ws(x)*.72*Math.sign(c)*Math.pow(Math.abs(c),.62)*mx(.6,1,u)]},()=>[e[1],0,0]);
 // columna, cuadro y parabrisas
 {const e=new THREE.SphereGeometry(1,LT?12:22,LT?8:14);e.scale(.20,.13,.13);pon('plast',e,.47,.835,0,0,0,.35)}
 red('cristal',12,8,(u,v)=>{const a=(u*2-1)*1.05,r=.27+.02*v;return[.50+Math.cos(a)*r*.62-.13*v,mx(H(.50+Math.cos(a)*r*.62,Math.sin(a)*r)-.01,1.045-.05*Math.abs(u*2-1),v),Math.sin(a)*r*(1-.14*v)]},(x,y,z)=>[1,.4,z*2]);
 // manillar (aparte: gira)
 const MA=new Map(),dentro=(k,g)=>{const l=G.get(k);l.splice(l.indexOf(g),1);if(!MA.has(k))MA.set(k,[]);MA.get(k).push(g)};
 dentro('negro',tubo('negro',[V(-.05,.02,-.37),V(-.02,.035,-.22),V(0,.02,-.09),V(0,.02,.09),V(-.02,.035,.22),V(-.05,.02,.37)],.0135,24,8));
 {const e=new THREE.SphereGeometry(1,16,10);e.scale(.075,.045,.115);dentro('plast',pon('plast',e,.01,.02,0))}
 for(const s of[-1,1]){dentro('goma',pon('goma',new THREE.CapsuleGeometry(.0195,.095,3,LT?7:12),-.043,.024,s*.315,Math.PI/2+s*.08));dentro('plast',pon('plast',new THREE.BoxGeometry(.05,.035,.05),-.012,.035,s*.225));dentro('metal',tubo('metal',[V(.012,.036,s*.235),V(.032,.03,s*.29),V(.022,.026,s*.35)],.006,8,5))}
 // ---- materiales
 const S=(c,r,m=0,x={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},x)),laca=x=>LT?new THREE.MeshStandardMaterial(Object.assign({roughness:.25,metalness:.05},x)):new THREE.MeshPhysicalMaterial(Object.assign({roughness:.34,metalness:.08,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.2},x));
 const K=motoPiezas.K||(motoPiezas.K={fondo:laca({color:0x14161b}),negro:S(0x101114,.5,.1),plast:S(0x1a1c20,.62,.05),cromo:S(0xdfe5ea,.08,1),metal:S(0x8d949b,.32,.9),luz:S(0xf4fbff,.3,0,{emissive:0xdff1ff,emissiveIntensity:1.6}),rojo:S(0x7a0a0a,.25,0,{emissive:0xff1a10,emissiveIntensity:.8}),
  cristal:new THREE.MeshStandardMaterial({color:0x0c1520,roughness:.05,metalness:.3,transparent:true,opacity:.62,side:THREE.DoubleSide}),
  goma:S(0xffffff,.92,0,{map:motoLienzo(128,128,(x,w,h)=>{x.fillStyle='#23262b';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='#14161a';x.fillRect(0,i*16,w,5);x.fillStyle='#343941';x.fillRect(0,i*16+5,w,1.6)}})}),
  pant:new THREE.MeshBasicMaterial({map:motoLienzo(256,160,(x,w,h)=>{x.fillStyle='#04070b';x.fillRect(0,0,w,h);x.strokeStyle='#21c4e8';x.lineWidth=9;x.beginPath();x.arc(w/2,h*.62,58,Math.PI*.9,Math.PI*1.75);x.stroke();x.fillStyle='#fff';x.font='700 56px Arial';x.textAlign='center';x.fillText('92',w/2,h*.72);x.font='700 17px Arial';x.fillStyle='#8fb3c4';x.fillText('km/h',w/2,h*.86);x.fillStyle='#35e08a';x.fillRect(16,h-22,64,8);x.fillStyle='#ff9a2e';x.fillRect(w-80,h-22,42,8)})})});
 K.goma.map.wrapS=K.goma.map.wrapT=THREE.RepeatWrapping;
 const M=Object.assign({},K,{acento:laca({color:col}),
  asiento:S(0xffffff,.72,0,{map:motoLienzo(512,256,(x,w,h)=>{x.fillStyle='#17191d';x.fillRect(0,0,w,h);x.fillStyle='#1f2227';x.fillRect(0,h*.34,w,h*.32);x.fillStyle='#0c0d10';for(let i=6;i<w;i+=8)for(let j=h*.36;j<h*.65;j+=8)x.fillRect(i,j,2.4,2.4);x.fillStyle=hex;x.fillRect(0,h*.315,w,6);x.fillRect(0,h*.665,w,6);x.fillStyle=osc;x.beginPath();for(const y of[h*.08,h*.92-26]){x.fillRect(w*.42,y,w*.4,26)}x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1.3;x.setLineDash([5,4]);for(const y of[h*.30,h*.70]){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}x.setLineDash([]);x.fillStyle='#08090b';x.fillRect(w*.405,0,4,h)})}),
  // costado: decoración, nombre y matrícula; arriba el lado de babor (visto al revés) y abajo el de estribor
  costado:laca({map:motoLienzo(2048,512,(x,w,h)=>{for(const l of[0,1]){x.save();x.translate(0,l?0:h/2);x.beginPath();x.rect(0,0,w,h/2);x.clip();x.save();if(!l){}else{}const m=l?u=>u*w:u=>(1-u)*w,q=h/2,pol=(c,P)=>{x.fillStyle=c;x.beginPath();P.forEach((p,i)=>i?x.lineTo(m(p[0]),p[1]*q):x.moveTo(m(p[0]),p[1]*q));x.fill()};
    x.fillStyle='#f3f5f6';x.fillRect(0,0,w,q);pol('#15171c',[[0,1],[0,.62],[.30,.74],[.62,.70],[.86,.40],[1,.30],[1,1]]);pol(hex,[[0,.60],[0,.42],[.34,.62],[.62,.56],[.88,.20],[1,.10],[1,.28],[.86,.38],[.62,.69],[.30,.73]]);pol(osc,[[.10,.52],[.34,.62],[.62,.56],[.70,.45],[.62,.51],[.34,.575]]);pol('#c9ced3',[[0,.36],[.36,.55],[.60,.50],[.60,.485],[.36,.53],[0,.335]]);
    x.restore();x.fillStyle='#15171c';x.textBaseline='middle';x.textAlign='center';x.font='italic 900 74px Arial';x.fillText('RÍA 300',m(.47),q*.27);x.font='700 26px Arial';x.fillText('7ª-VI-5-128-26',m(.74),q*.20);x.fillStyle='#fff';x.font='italic 800 30px Arial';x.fillText('VIGO',m(.16),q*.86);x.restore()}})}),
  cubierta:laca({map:motoLienzo(1024,512,(x,w,h)=>{x.fillStyle='#f3f5f6';x.fillRect(0,0,w,h);const pol=(c,P)=>{for(const s of[1,-1]){x.fillStyle=c;x.beginPath();P.forEach((p,i)=>{const X_=p[0]*w,Y_=(.5+s*p[1]/1.3)*h;i?x.lineTo(X_,Y_):x.moveTo(X_,Y_)});x.fill()}};
    pol('#16181d',[[0,0],[0,.53],[.17,.53],[.19,.24],[.60,.24],[.60,0]]);pol(hex,[[.60,0],[.58,.20],[.66,.42],[.74,.52],[.80,.50],[.90,.24],[1,.05],[1,0]]);pol('#16181d',[[.62,0],[.64,.12],[.72,.20],[.88,.09],[.97,0]]);pol('#f3f5f6',[[.70,.47],[.76,.53],[.80,.505],[.885,.27],[.87,.26],[.78,.46]]);pol(osc,[[.60,.27],[.66,.42],[.70,.47],[.72,.44],[.63,.26]])})})});
 const jun=m=>[...m].map(([k,l])=>{const g=mergeGeometries(l);g.scale(.0438,.0438,.0438);g.computeBoundingSphere();return[g,M[k]]});
 const R={cuerpo:jun(G),manillar:jun(MA),M,F};C_.set(col,R);return R}
// ---- el piloto: sentado, pies en los reposapiés y manos en el manillar
function motoBrazos(p,man){const U=.0438,tr=p.userData.tronco,v=new THREE.Vector3(),q=new THREE.Quaternion(),aba=new THREE.Vector3(0,-1,0);man.updateMatrix();p.updateMatrix();tr.updateMatrix();const inv=new THREE.Matrix4().multiplyMatrices(p.matrix,tr.matrix).invert(),S=.083/1.8;
 p.userData.brazos.children.forEach((b,i)=>{const s=i?1:-1,T=v.set(-.043*U,.045*U,s*.312*U).applyMatrix4(man.matrix).applyMatrix4(inv).clone(),A=b.position.clone(),d=T.sub(A),l=.31*S,m=.285*S,D=Math.min(d.length(),(l+m)*.995);d.normalize();
  const a=(l*l-m*m+D*D)/(2*D),h=Math.sqrt(Math.max(0,l*l-a*a)),hint=new THREE.Vector3(-.25,-.55,s*.8);hint.addScaledVector(d,-hint.dot(d)).normalize();const E=d.clone().multiplyScalar(a).addScaledVector(hint,h);
  b.quaternion.setFromUnitVectors(aba,E.clone().normalize());const c=b.userData.codo;if(c){const f=d.clone().multiplyScalar(D).sub(E).normalize().applyQuaternion(q.copy(b.quaternion).invert());c.quaternion.setFromUnitVectors(aba,f)}})}
function motoPiloto(col){const U=.0438,S=.083/1.8,p=mkPersonaR({mangas:true,c:{ROPA:0x17191f,ROPA2:0x24272f,PANT:0x17191f,PANT2:0x24272f,ZAP:0x1b1d22,SUELA:0x0c0d0f,FRANJA:col,CORDON:0x2a2d34}});
 p.scale.setScalar(.95);p.position.set(-.24*U,(.80-.93)*U+.0019,0);const tr=p.userData.tronco;tr.rotation.z=-.33;
 p.userData.piernas.children.forEach((pv,i)=>{const s=i?1:-1;pv.rotation.order='YZX';pv.rotation.set(-s*.20,-s*.36,1.12);const rod=pv.userData.rod;if(rod){rod.rotation.z=-1.60;const pie=rod.children.find(c=>c.isGroup);if(pie)pie.rotation.z=.48}});
 if(p.userData.cabeza)p.userData.cabeza.rotation.z=.26;
 // chaleco: espuma en paneles, cremallera, dos correas con hebilla y hombreras
 const mv=new THREE.MeshStandardMaterial({color:col,roughness:.78}),mn=new THREE.MeshStandardMaterial({color:0x111318,roughness:.8}),G=[[],[]],sc=(g,x,y,z)=>{g.scale(x*S,y*S,z*S);return g.index?g.toNonIndexed():g};
 const la=(P,n=22)=>new THREE.LatheGeometry(P.map(([y,r])=>new THREE.Vector2(r,y)),n);G[0].push(sc(la([[.07,.186],[.075,.212],[.20,.212],[.21,.202],[.22,.212],[.36,.222],[.37,.212],[.38,.222],[.47,.216],[.53,.172],[.55,.12]]),.70,1,1.02));
 for(const y of[.15,.29])G[1].push(sc(la([[y,.216],[y+.004,.225],[y+.032,.226],[y+.036,.216]]),.70,1,1.02));
 {const z=new THREE.BoxGeometry(.012,.40,.022);z.translate(.158,.29,0);G[1].push(sc(z,1,1,1));for(const y of[.166,.306]){const h=new THREE.BoxGeometry(.018,.036,.06);h.translate(.160,y,.0);G[1].push(sc(h,1,1,1))}}
 G.forEach((l,i)=>tr.add(new THREE.Mesh(mergeGeometries(l),i?mn:mv)));return p}
function mkMoto(conPiloto,color){if(ESPA.off)return mkMoto_v1(conPiloto);let R;const col=color??0xe0553a;try{R=motoPiezas(col)}catch(e){console.warn('motoagua',e);ESPA.err=String(e);return mkMoto_v1(conPiloto)}
 const g=new THREE.Group(),U=.0438;for(const[ge,m]of R.cuerpo){const o=new THREE.Mesh(ge,m);o.position.y=.0019;o.userData.noLote=1;g.add(o)}
 const man=new THREE.Group();man.name='manillar';man.position.set(.43*U,.985*U+.0019,0);man.rotation.order='ZYX';man.rotation.z=.22;for(const[ge,m]of R.manillar)man.add(new THREE.Mesh(ge,m));
 const pa=new THREE.Mesh(motoPiezas.PA||(motoPiezas.PA=new THREE.PlaneGeometry(.0062,.0039)),R.M.pant);pa.rotation.set(0,-Math.PI/2,0);pa.rotation.order='ZYX';pa.rotation.z=-.75;pa.position.set(.40*U,.945*U+.0019,0);g.add(man,pa);
 if(conPiloto){const p=motoPiloto(col);g.add(p);try{motoBrazos(p,man)}catch(e){console.warn('brazos moto',e)}g.userData.pil=p}
 g.userData.man=man;g.traverse(o=>{if(o.isMesh)o.castShadow=!o.material.transparent&&o!==pa});g.scale.setScalar(.85);return g}
// girar: manillar, manos y cuerpo hacia dentro de la curva
function motoGira(g,k,dt,v){const u=g.userData;if(!u.man||!u.pil)return;u.gk=(u.gk||0)+(k-(u.gk||0))*Math.min(1,dt*7);if(Math.abs(u.gk-(u.gu??9))<.004)return;u.gu=u.gk;u.man.rotation.y=u.gk*.34;const t=u.pil.userData.tronco;t.rotation.x=-u.gk*.24*Math.min(1,.3+v);t.rotation.y=u.gk*.10;if(u.pil.userData.cabeza)u.pil.userData.cabeza.rotation.x=u.gk*.16;motoBrazos(u.pil,u.man)}

// ================= espuma =================
// texturas: encaje (celdas de Worley que se repiten) y agua batida
function espTex(){const N=256,cel=(n,sd)=>{const P=[];let s=sd;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n*n;i++)P.push([r(),r()]);return(x,y)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y);let a=9,b=9;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const q=P[((j+v+n)%n)*n+(i+u+n)%n],d=Math.hypot(i+u+q[0]-x,j+v+q[1]-y);if(d<a){b=a;a=d}else if(d<b)b=d}return[a,b]}};
 const A=cel(5,71),B=cel(11,913),C=cel(23,377),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},hz=f=>{const d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4;d[k]=d[k+1]=d[k+2]=255;d[k+3]=Math.round(255*Math.max(0,Math.min(1,f(i/N,j/N))))}
   const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
 const ond=(x,y,f)=>f((x+.035*Math.sin(y*12.566+x*6.283)+1)%1,(y+.035*Math.sin(x*12.566)+1)%1);
 const kel=(()=>{const n=128,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/(n-1),v=j/n,w=Math.sin(6.2832*(v*2+u*1.15)+.7*Math.sin(6.2832*(v+u*.5))),k=(j*n+i)*4,cl=w>0;d[k]=cl?196:14;d[k+1]=cl?220:44;d[k+2]=cl?234:74;d[k+3]=Math.round(255*Math.pow(Math.abs(w),cl?2.6:1.3)*Math.pow(Math.sin(Math.PI*u),1.3)*(cl?.60:.42))}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
 return{kel,enc:hz((x,y)=>{const o=6.2832,tw=(a,b,k,m)=>[(a+k*(Math.sin(o*(b*2+a))+.6*Math.sin(o*(b*5-a*2+.3))+.35*Math.sin(o*(b*9+a*4+.7)))+2)%1,(b+k*(Math.sin(o*(a*2-b+.2))+.6*Math.sin(o*(a*4+b*3+.5))+.35*Math.sin(o*(a*8-b*5+.1)))+2)%1];
   const p=tw(x,y,.030),q=tw(x,y,.017),a=A(p[0],p[1]),b=B(q[0],q[1]),c=C(q[0],q[1]),e=B((x+.37)%1,(y+.61)%1);
   const m1=ss(-.15,.75,.5*Math.sin(o*(x+y*2+.15))+.5*Math.sin(o*(x*2-y+.4))+.45*Math.sin(o*(x*3+y*2+.8))),m2=1-ss(.25,.85,a[0]),g=.05+.16*m1;
   const h1=(1-ss(.01,g+.05,a[1]-a[0]))*(.30+.70*m1),h2=(1-ss(.0,.10+.16*m1,b[1]-b[0]))*(.12+.88*m1*m1),h3=(1-ss(0,.16,c[1]-c[0]))*m1*.35;
   return Math.min(1,h1*.62+h2*.66+h3+.22*m1*(1-ss(.1,.5,c[0]))+.30*(1-ss(.0,.16,e[0]))*(1-m1))*(.72+.28*m2)}),
  bat:hz((x,y)=>{const o=6.2832,k=.034,p=(x+k*(Math.sin(o*(y*2+x))+.7*Math.sin(o*(y*5-x*3+.3))+.4*Math.sin(o*(y*9+x*6)))+2)%1,q=(y+k*(Math.sin(o*(x*2-y+.2))+.7*Math.sin(o*(x*5+y*2+.5))+.4*Math.sin(o*(x*8-y*7)))+2)%1,a=A(p,q),b=B(p,q),c=C(p,q),d=C((x+.43)%1,(y+.29)%1);
   const m=.5+.28*Math.sin(o*(x+y*2))*Math.sin(o*(x*3-y+.2))+.22*Math.sin(o*(x*2+y*3+.6));return .34+.62*m*(1-ss(.10,.75,a[0]))+.42*(1-ss(.05,.6,b[0]))+.30*(1-ss(.05,.55,c[0]))+.22*(1-ss(0,.3,d[0]))-.34*ss(.35,.75,b[0])*(1-m)})}}
// sprites 2x2: gotas, lámina rota, bruma y borbotón
function espSprites(){return motoLienzo(512,768,(x,w)=>{let s=4177;const r=()=>(s=(s*16807)%2147483647)/2147483647,c=w/4,gota=(X,Y,q,a)=>{const g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.55,`rgba(255,255,255,${a*.75})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(X,Y,q,0,7);x.fill()};
  for(let i=0;i<150;i++){const a=r()*6.28,d=Math.pow(r(),.8)*104;gota(c+Math.cos(a)*d*.8,c+Math.sin(a)*d,1.6+Math.pow(r(),3)*8,.55+.45*r())}
  // lámina rota: velo de agua con huecos, más denso abajo, que se deshace en gotas
  {const vn=(()=>{const T=Array.from({length:4096},r);return(a,b)=>{const i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,q=(u,v)=>T[((u&63)+(v&63)*64)];const e=f*f*(3-2*f),h=g*g*(3-2*g);return(q(i,j)*(1-e)+q(i+1,j)*e)*(1-h)+(q(i,j+1)*(1-e)+q(i+1,j+1)*e)*h}})();
   const im=x.createImageData(w/2,w/2),D=im.data;for(let Y=0;Y<w/2;Y++)for(let X=0;X<w/2;X++){const u=X/c-1,v=1-Y/c,an=.34+.42*(v*.5+.5),bo=Math.max(0,1-Math.pow(Math.abs(u)/an,3))*Math.min(1,(v+.94)*1.5)*Math.max(0,1-Math.pow(Math.max(0,v*.5+.5),2.2));
    const n=vn(X*.045+9,Y*.022)*.5+vn(X*.11,Y*.06+7)*.3+vn(X*.27+3,Y*.17)*.2,a=Math.max(0,Math.min(1,(n*1.5+bo*.75-1.02)*2.6))*Math.min(1,bo*3),k=(Y*w/2+X)*4;D[k]=D[k+1]=D[k+2]=255;D[k+3]=a*225}x.putImageData(im,w/2,0)}
  for(let i=0;i<190;i++){const v=Math.pow(r(),.8),y=c*1.8-v*c*1.66;gota(c*3+(r()-.5)*c*(.6+1.1*v),y,.9+Math.pow(r(),3)*5,.35+.55*r())}
  for(let i=0;i<60;i++){const a=r()*6.28,d=Math.pow(r(),.7)*70;gota(c+Math.cos(a)*d,c*3+Math.sin(a)*d,24+r()*26,.075)}
  for(let i=0;i<260;i++){const a=r()*6.28,d=Math.pow(r(),.65)*88;gota(c*3+Math.cos(a)*d,c*3+Math.sin(a)*d,3+Math.pow(r(),2)*15,.18+.4*r())}
  // aro de un remo o de una gota grande, y remolino liso
  for(let k=0;k<3;k++)for(let i=0;i<260;i++){const a=i/260*6.283,q=(52+k*21)*(1+.05*Math.sin(a*3+k)+.03*Math.sin(a*7));gota(c+Math.cos(a)*q,c*5+Math.sin(a)*q,3.6-k*.6,(.20-.05*k)*(.6+.4*Math.sin(a*2+k*2)))}
  for(let m=0;m<3;m++)for(let i=0;i<150;i++){const t=i/150,a=m*2.09+t*4.4,q=8+t*92;gota(c*3+Math.cos(a)*q,c*5+Math.sin(a)*q,2+6*t*(1-t)*2.2,.20*(1-t*.75))}})}
function espIni(){const E=ESPA,LT=!!window.LITE,N=E.N=LT?260:1100;E.T=espTex();E.LV=.025;
 const g=new THREE.BufferGeometry(),ix=new Uint32Array(N*6);for(let i=0;i<N;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);
 g.setAttribute('position',new THREE.BufferAttribute(E.p=new Float32Array(N*12),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(E.u=new Float32Array(N*8),2).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(E.c=new Float32Array(N*16),4).setUsage(THREE.DynamicDrawUsage));g.setIndex(new THREE.BufferAttribute(ix,1));
 const m=new THREE.MeshBasicMaterial({map:espSprites(),transparent:true,depthWrite:false,vertexColors:true,side:THREE.DoubleSide});m.userData.noMate=true;m.name='salpicaduras';E.me=new THREE.Mesh(g,m);E.me.name='salpicaduras';E.me.frustumCulled=false;E.me.renderOrder=6;E.me.userData.noLote=1;E.me.raycast=()=>{};scene.add(E.me);
 E.P=Array.from({length:N},()=>({t:9,L:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,g:0,k:0,a:0,gi:0,s:1}));E.k=0;
 const mk=(t,o)=>{const q=new THREE.MeshStandardMaterial({map:t,color:0xf4f9fb,roughness:.95,metalness:0,transparent:true,depthWrite:false,vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});q.name='estela_'+o;q.userData.noMate=true;return q};E.mE=mk(E.T.enc,'encaje');E.mB=mk(E.T.bat,'batida');E.mK=mk(E.T.kel,'olas');E.mK.color.set(0xffffff);E.mK.roughness=.55;
 E.v=[0,1,2,3,4].map(()=>new THREE.Vector3());E.ok=1}
var ESP_COL=[-1,-.72,-.42,-.16,.16,.42,.72,1],ESP_AB=[0,.10,.62,1,1,.62,.10,0],ESP_AE=[0,1,.75,.45,.45,.75,1,0],ESP_NP=15,ESP_CP=[0,.22,.5,.78,1],ESP_NK=34;
// Cómo mueve el agua cada embarcación:
//  an/ab ancho de la estela al salir (en mangas) y cuánto se abre · vi segundos que dura · de/tD agua batida y su prisa en irse · en/tE encaje · es tamaño del dibujo
//  la/laT/laH láminas del casco: cantidad, tamaño, altura · st de dónde salen (en esloras: 0 centro, .5 proa) · ch/chH chorro o hélice y su altura · br bruma
//  pr/ph/ro bigote de proa: fuerza, altura (en esloras) y largo de la entrada (roma .2, fina .45) · kv olas en V · pl planea · go golpe contra la ola · v velocidad de referencia
var ESP_T={
 moto:{an:1,ab:.045,vi:7.5,de:1.15,tD:1.15,en:1,tE:.26,es:1,la:1,laT:1,laH:1,st:[-.08,.22],ch:1,chH:1,br:1,pr:.25,ph:.02,ro:.4,kv:.35,pl:1,go:1,v:.95},
 lancha:{an:.78,ab:.055,vi:9,de:1.25,tD:.95,en:1,tE:.24,es:1.1,la:.95,laT:1.15,laH:.62,st:[-.10,.12],ch:.7,chH:.42,br:.7,pr:.85,ph:.030,ro:.42,kv:.85,pl:1,go:1.1,v:.88},
 bote:{an:.8,ab:.05,vi:7,de:1.1,tD:1.1,en:.9,tE:.3,es:.9,la:.8,laT:1,laH:.55,st:[-.05,.16],ch:.6,chH:.35,br:.4,pr:.7,ph:.028,ro:.35,kv:.7,pl:.8,go:.9,v:.62},
 pla:{an:.8,ab:.06,vi:10,de:1.35,tD:.85,en:1,tE:.22,es:1.2,la:1,laT:1.15,laH:.6,st:[-.12,.10],ch:1,chH:.6,br:.9,pr:.8,ph:.026,ro:.45,kv:.9,pl:1,go:1.1,v:.6},
 yate:{an:.85,ab:.05,vi:12,de:1.2,tD:.65,en:1,tE:.19,es:1.3,la:.7,laT:.95,laH:.42,st:[.05,.28],ch:.5,chH:.25,br:.5,pr:1.1,ph:.026,ro:.42,kv:1,pl:.6,go:.7,v:.8},
 bateeira:{an:.95,ab:.035,vi:9,de:1.15,tD:.75,en:.9,tE:.24,es:1.1,la:.40,laT:.95,laH:.36,st:[.20,.42],ch:.5,chH:.18,br:.2,pr:1,ph:.030,ro:.22,kv:.9,pl:.25,go:.6,v:.55},
 velero:{mg:.27,an:.42,ab:.016,vi:8,de:.30,tD:1.1,en:.62,tE:.30,es:.75,la:.16,laT:.6,laH:.34,st:[.30,.47],ch:0,chH:0,br:.04,pr:.65,ph:.020,ro:.45,kv:.8,pl:0,go:.35,v:.5},
 gamela:{an:.55,ab:.02,vi:4,de:0,tD:1,en:.16,tE:.55,es:.6,la:0,laT:1,laH:0,st:[.3,.4],ch:0,chH:0,br:0,pr:.14,ph:.012,ro:.25,kv:.6,pl:0,go:.12,v:.26,rem:1,mg:.36},
 arr:{an:1.1,ab:.036,vi:14,de:1.2,tD:.42,en:1,tE:.17,es:1.4,la:.42,laT:1,laH:.42,st:[.28,.46],ch:.4,chH:.14,br:.2,pr:1.35,ph:.034,ro:.22,kv:1.1,pl:0,go:.7,v:.52},
 rem:{an:1.25,ab:.045,vi:15,de:1.5,tD:.38,en:1,tE:.17,es:1.5,la:.45,laT:1,laH:.36,st:[.26,.46],ch:.9,chH:.22,br:.25,pr:1.6,ph:.040,ro:.18,kv:1.2,pl:0,go:.5,v:.56},
 ferry:{an:.92,ab:.034,vi:16,de:1.25,tD:.40,en:1,tE:.15,es:1.4,la:.5,laT:.85,laH:.38,st:[.26,.46],ch:.45,chH:.14,br:.3,pr:1.25,ph:.026,ro:.40,kv:1.05,pl:0,go:.5,v:.62},
 carabela:{an:.9,ab:.024,vi:9,de:.42,tD:.8,en:.75,tE:.26,es:1.1,la:.34,laT:.9,laH:.34,st:[.26,.45],ch:0,chH:0,br:.1,pr:1.5,ph:.036,ro:.18,kv:.95,pl:0,go:.6,v:.36},
 gra:{an:.72,ab:.045,vi:34,de:1.05,tD:.13,en:.9,tE:.06,es:3,la:.30,laT:.42,laH:.24,st:[.34,.48],ch:.12,chH:.06,br:.5,pr:1.9,ph:.014,ro:.16,kv:.9,pl:0,go:0,v:.45},
 crucero:{an:.70,ab:.05,vi:38,de:1.1,tD:.11,en:.9,tE:.05,es:3.2,la:.34,laT:.40,laH:.22,st:[.36,.48],ch:.12,chH:.05,br:.6,pr:1.9,ph:.013,ro:.30,kv:.95,pl:0,go:0,v:.55}};
ESP_T.cerco=ESP_T.arr;ESP_T.con=ESP_T.ro=ESP_T.gra;
function espCinta(){const n=window.LITE?36:112,c=ESP_COL.length,dy=(m,k)=>new THREE.BufferAttribute(new Float32Array(m*k),k).setUsage(THREE.DynamicDrawUsage),
  // tiras: varias bandas de filas x columnas en una sola malla
  tira=(m,ro,nb,nf,nc,pos,uv,sup)=>{const g=new THREE.BufferGeometry(),ix=[],N=nb*nf*nc;for(let b=0;b<nb;b++)for(let i=0;i<nf-1;i++)for(let j=0;j<nc-1;j++){const a=(b*nf+i)*nc+j;b?ix.push(a,a+1,a+nc,a+1,a+nc+1,a+nc):ix.push(a,a+nc,a+1,a+1,a+nc,a+nc+1)}
   g.setIndex(ix);const nr=new Float32Array(N*3);for(let i=1;i<nr.length;i+=3)nr[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(nr,3));g.setAttribute('position',pos||dy(N,3));g.setAttribute('uv',uv||dy(N,2));g.setAttribute('color',dy(N,4));
   const q=new THREE.Mesh(g,m);q.name='estela_espuma';q.frustumCulled=false;q.renderOrder=ro;q.receiveShadow=false;q.castShadow=false;q.userData.noLote=1;q.raycast=()=>{};q.visible=false;scene.add(q);return q};
 const pos=dy(n*c,3),uv=dy(n*c,2),o={n,N:[],pos,uv,s:0};o.me=[tira(ESPA.mE,4,1,n,c,pos,uv),tira(ESPA.mB,5,1,n,c,pos,uv)];o.K=tira(ESPA.mK,3,2,ESP_NK,5);o.B=tira(ESPA.mB,5,2,ESP_NP,ESP_CP.length);o.todas=[...o.me,o.K,o.B];return o}
function espY(x,z){const M=window.__MAR3;if(M&&M.m&&M.m.visible)return M.BY+mvH(x,z);const h=typeof ARF!=='undefined'?ARF.h:-.0289;return h>-.04&&h<-.02?h:-.0289}
function espGota(k,x,y,z,vx,vy,vz,r,L,a,g){const E=ESPA,p=E.P[E.k=(E.k+1)%E.N];p.t=0;p.L=L;p.k=k;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.r=r;p.a=a;p.g=g;p.gi=Math.random()*6.283;p.s=Math.random()<.5?-1:1}
// golpe contra el agua (salto, caída o pantocazo)
function espGolpe(x,z,k,vx=0,vz=0){if(ESPA.off)return false;if(!ESPA.ok)espIni();const y=espY(x,z),n=Math.round((window.LITE?14:44)*Math.min(2,k)),R=Math.random;for(let i=0;i<n;i++){const a=R()*6.283,f=(.07+.17*R())*Math.sqrt(k),c=Math.cos(a),s=Math.sin(a),t=i%4;
  espGota(t===3?2:t===2?0:1,x+c*.03,y+.002,z+s*.03,c*f+vx*.4,(.06+.13*R())*Math.sqrt(k)*(t===3?.4:1),s*f+vz*.4,(t===3?.036:.015)*(.7+.6*R())*Math.sqrt(k),.5+.5*R(),t===3?.22:.8,t===3?.05:.45)}return true}
// una fuente de espuma: moto o barco que navega. tp = tipo (ESP_T); L eslora, M manga
function espFuente(id,x,z,a,v,L,M,tp,giro,aire,dt,cerca){const E=ESPA,T=ESP_T[tp]||ESP_T.lancha;let f=E.F.get(id);if(!f)E.F.set(id,f={c:espCinta(),ac:0,am:0,ag:0,rm:0,T});const dx=Math.cos(a),dz=-Math.sin(a),nx=-dz,nz=dx,C=f.c,B=Math.min(M||L*.38,L*(T.mg||.42)),px=x-dx*L*.46,pz=z-dz*L*.46,N=C.N,u=N[0];
 const vr=Math.max(0,v/T.v),vn=Math.min(1,vr*1.6),pl=T.pl*Math.max(0,Math.min(1,(vr-.32)/.33)),paso=Math.max(.022,v*T.vi/(C.n-6));f.vivo=E.n;f.T=T;f.id=id;Object.assign(f,{x,z,dx,dz,nx,nz,L,B,vn,vr,pl,aire,cerca});
 if(u&&Math.hypot(u.x-px,u.z-pz)>.5+L*.3)N.length=0;
 const nu=()=>({x:px,z:pz,nx,nz,t:0,v:aire?0:vn,s:C.s,b:B*T.an,pl});if(!N.length)N.unshift(nu(),nu());
 else{const w=N[1],d=Math.hypot(w.x-px,w.z-pz);N[0]=Object.assign(nu(),{s:w.s+d});if(d>paso){C.s=N[0].s;N.unshift(Object.assign({},N[0]));if(N.length>C.n)N.length=C.n}}
 if(aire||!cerca)return;const R=Math.random,y=espY(x,z);
 // remos: dos aros y unas gotas en cada palada
 if(T.rem&&v>.02){f.rm+=dt*(.45+v*1.6);if(f.rm>1){f.rm-=1;for(const s of[-1,1]){const X=x+nx*s*(B*.5+.042)+dx*.006,Z=z+nz*s*(B*.5+.042)+dz*.006;espGota(4,X,y,Z,0,0,0,.020+.006*R(),1.7,.62,0);espGota(5,X,y,Z,-dx*.03,0,-dz*.03,.017,1.5,.5,0);for(let i=0;i<4;i++)espGota(0,X,y+.002,Z,(R()-.5)*.05,.04+.04*R(),(R()-.5)*.05,.0045,.3,.5,.45)}}}
 if(vr<.07)return;
 const yo=id.startsWith('yo'),q=(window.LITE?.35:1)*(yo?1:.45),sq=Math.sqrt(L/.12),k=Math.min(1.25,vr*.95),tam=T.laT*Math.min(sq,2.6);
 // láminas que abre el casco: navegando despacio salen de la proa; al planear, del centro; en la curva, mucho más por fuera
 f.ac+=dt*(40+210*k)*q*T.la*(T.pl?.25+.75*Math.max(pl,k*.5):k)*Math.min(3,Math.max(1,L/.5));let tope=0;while(f.ac>1){f.ac--;if(++tope>40){f.ac=0;break}const s=R()<.5+.36*giro?1:-1,car=1+Math.abs(giro)*.75*(s*giro>0?1:-.4)*(T.pl?1:.35),e0=T.st[0]+(1-pl)*T.pl*.30,e1=T.st[1]+(1-pl)*T.pl*.30,at=e0+(e1-e0)*R(),fr=Math.max(0,.5-at),hb=B*.5*Math.min(1,Math.pow(fr/T.ro,.6)),at2=L*at-v*dt*R(),X=x+dx*at2+nx*s*hb,Z=z+dz*at2+nz*s*hb,la=(.10+.16*R())*k*car*Math.min(sq,2),ad=v*(.30+.25*R()),t=R();
  espGota(t<.45?1:t<.85?0:3,X,y+.001+L*T.ph*.4*(1-pl),Z,dx*ad+nx*s*la,(.035+.095*R())*k*(.6+.4*car)*Math.min(sq,2)*T.laH,dz*ad+nz*s*la,(.0065+.0095*R())*tam*(.65+.4*k)*(.6+.4*car),(.22+.30*R())*(T.laH<.5?.85:1),.42+.3*R(),.50)}
 // chorro o hélice en la popa
 f.ag+=dt*(16+120*k)*q*T.ch*Math.min(4,Math.max(1,B/.05));tope=0;while(f.ag>1){f.ag--;if(++tope>40){f.ag=0;break}const ab=(R()-.5)*.10*k,t=R(),re=.004+v*dt*R(),an=(R()-.5)*B*T.an*(T.chH<.5?.8:.2);espGota(t<.5?3:t<.8?1:0,px-dx*re+nx*an,y+.002,pz-dz*re+nz*an,-dx*(.04+.16*R())*k+dx*v*.35+nx*ab,(.07+.12*R())*k*Math.min(1.5,sq)*Math.max(.3,T.chH),-dz*(.04+.16*R())*k+dz*v*.35+nz*ab,(.0065+.0095*R())*Math.min(sq,2.2),(.28+.32*R())*Math.max(.55,T.chH),.55,.48)}
 // bruma que se queda atrás (en los grandes, sobre todo en la proa)
 f.am+=dt*30*k*k*q*T.br;while(f.am>1){f.am--;const s=R()-.5,pro=L>1.2&&R()<.6,X=pro?x+dx*L*.42+nx*Math.sign(s)*B*.3:px+nx*s*B,Z=pro?z+dz*L*.42+nz*Math.sign(s)*B*.3:pz+nz*s*B;espGota(2,X,y+.012*Math.min(sq,2.5),Z,dx*v*.22+nx*s*.1,.03+.03*R(),dz*v*.22+nz*s*.1,(.030+.03*R())*Math.min(sq,3),.7+.7*R(),.13+.09*R(),.035)}}
function espCintaTick(f,dt){const C=f.c,N=C.N,c=ESP_COL.length,T=f.T,V=T.vi*(window.LITE?.5:1);for(let i=1;i<N.length;i++)N[i].t+=dt;while(N.length>2&&N[N.length-1].t>V)N.pop();const vis=N.length>2&&N.some(n=>n.v>.04),viva=f.vivo>=ESPA.n-2;for(const m of C.me)m.visible=vis;C.K.visible=vis&&T.kv>0;C.B.visible=viva&&!f.aire&&f.vn>.05&&T.pr>0&&!!f.cerca;
 const lv=ESPA.LV*T.es*4*Math.max(1,Math.pow(f.B/.05,.55)),sube=.0024+Math.min(.016,Math.max(0,f.vr*T.v*T.vi/(C.n-6)-.06)*.07),ru=(a,b)=>{const i=Math.floor(a),q=a-i,h=k=>{const z=Math.sin(k*127.1+b*311.7)*43758.5453;return z-Math.floor(z)},e=q*q*(3-2*q);return h(i)*(1-e)+h(i+1)*e};
 if(vis){const P=C.pos.array,U=C.uv.array,A=C.me[0].geometry.attributes.color.array,Bc=C.me[1].geometry.attributes.color.array,sb=Math.min(2.5,Math.sqrt(f.B/.045));
 for(let i=0;i<C.n;i++){const n=N[Math.min(i,N.length-1)],t=n.t,w=n.b*.5*(1+.35*Math.min(1,t*3))+n.v*T.ab*sb*Math.pow(t,.75),fin=Math.max(0,1-t/V)*(i>=N.length-1?0:1),ini=Math.min(1,i/2),b=n.v*T.de*Math.exp(-t*T.tD)*fin,e=n.v*T.en*Math.min(1,.25+t*1.6)*Math.exp(-t*T.tE)*fin*ini,ho=Math.min(.006,.0045*sb)*n.v*Math.exp(-t*1.4);
  for(let j=0;j<c;j++){const o=ESP_COL[j]*w,x=n.x+n.nx*o,z=n.z+n.nz*o,k=i*c+j;P[k*3]=x;P[k*3+1]=espY(x,z)+sube+(j===1||j===6?ho:0);P[k*3+2]=z;U[k*2]=o/lv;U[k*2+1]=n.s/lv;const man=.55+.75*ru(n.s/lv*.9,j)*(.6+.8*ru(n.s/lv*.23,j+20));
   A[k*4]=A[k*4+1]=A[k*4+2]=1;A[k*4+3]=Math.min(1,e*ESP_AE[j]*man);Bc[k*4]=Bc[k*4+1]=Bc[k*4+2]=1;Bc[k*4+3]=Math.min(1,b*ESP_AB[j]*(1+(man-1)*Math.min(1,t*.5)))}}
 C.pos.needsUpdate=C.uv.needsUpdate=true;for(const m of C.me)m.geometry.attributes.color.needsUpdate=true}
 // olas en V que abre el casco (19,5 grados navegando; más cerradas al planear)
 if(C.K.visible){const g=C.K.geometry.attributes,P=g.position.array,U=g.uv.array,A=g.color.array,L=f.L,B=f.B,s0=N[0].s,esc=Math.max(.10,L*.42),AL=[0,.8,1,.7,0],nf=Math.min(N.length-1,C.n-1);
  for(let b=0;b<2;b++){const s=b?1:-1;for(let i=0;i<ESP_NK;i++){const h=i<3,n=h?N[0]:N[Math.min(N.length-1,Math.round((i-3)/(ESP_NK-4)*nf))],av=h?L*.94*(1-i/3):0,D=h?L*i/3*.94:(s0-n.s)+L*.94,ta=.34-.17*(n.pl||0),w=B*.14+D*.085,ce=B*.18*Math.min(1,i)+D*ta,ba=n.v*T.kv*.46*Math.exp(-D/(L*5+.9))*Math.min(1,i*.6)*(i===ESP_NK-1?0:1),hi=Math.min(.012,L*T.ph*.35)*n.v*Math.exp(-D/(L*3+.4));
    const bx=n.x+n.nz*av,bz=n.z-n.nx*av;   // hacia la proa (el rumbo es la normal girada)
    for(let j=0;j<5;j++){const o=s*(ce+(j/4-.5)*2*w),x=bx+n.nx*o,z=bz+n.nz*o,k=(b*ESP_NK+i)*5+j;P[k*3]=x;P[k*3+1]=espY(x,z)+.0017+hi*(j===2?1:j===1||j===3?.6:0);P[k*3+2]=z;U[k*2]=j/4;U[k*2+1]=(h?s0+av:n.s)/esc;A[k*4]=A[k*4+1]=A[k*4+2]=1;A[k*4+3]=Math.min(1,ba*AL[j])}}}
  g.position.needsUpdate=g.uv.needsUpdate=g.color.needsUpdate=true}
 // bigote de proa y espuma pegada a los costados
 if(C.B.visible){const g=C.B.geometry.attributes,P=g.position.array,U=g.uv.array,A=g.color.array,{L,B,x,z,dx,dz,nx,nz,vn,pl}=f,nc=ESP_CP.length,HP=[.75,1,.62,.2,0],AP=[.85,1,.72,.34,0],s1=N[0].s,H=L*T.ph*vn*vn*(1-.75*pl);
  for(let b=0;b<2;b++){const s=b?1:-1;for(let i=0;i<ESP_NP;i++){const q=Math.pow(i/(ESP_NP-1),1.35),fr=q*.97,ax=L*(.492-fr),hb=B*.5*Math.min(1,Math.pow(fr/T.ro,.62))*.96,wd=B*(.05+.42*Math.min(1,fr*2.2))*(.35+.65*vn),ona=Math.exp(-Math.pow((fr-.07-.38*pl)/(.16+.1*pl),2)),al=T.pr*vn*(ona*(1-.35*pl)+.30*Math.min(1,fr*4))*(i===0?.25:1)*(i===ESP_NP-1?.5:1),h=H*ona;
    for(let j=0;j<nc;j++){const o=s*(hb+wd*ESP_CP[j]),X=x+dx*ax+nx*o,Z=z+dz*ax+nz*o,k=(b*ESP_NP+i)*nc+j;P[k*3]=X;P[k*3+1]=espY(X,Z)+.0026+h*HP[j];P[k*3+2]=Z;U[k*2]=o/lv;U[k*2+1]=(s1+ax)/lv;A[k*4]=A[k*4+1]=A[k*4+2]=1;A[k*4+3]=Math.min(1,al*AP[j])}}}
  g.position.needsUpdate=g.uv.needsUpdate=g.color.needsUpdate=true}}
// barcos que navegan solos cerca de la cámara: ferris, veleros, lanchas, gamelas, los del puerto y el pesquero
var ESP_M=new Map();
function espMundo(dt){const E=ESPA,cx=pcam.position.x,cz=pcam.position.z,now=performance.now();if(now-(E.tM||0)>700){E.tM=now;const L=[],p=(g,l,b,t)=>{if(!g||!g.isObject3D||!g.visible||!g.parent)return;const d=Math.hypot(g.position.x-cx,g.position.z-cz);if(d<4+l*3)L.push({g,L:l,B:b,t,d:d-l})};
  if(typeof RIA!=='undefined')for(const b of RIA.barcos){const D=b.g.userData.esp||(b.g.userData.esp=typeof bcjMide==='function'&&espMed(b.g)||{L:.34,B:.1});p(b.g,D.L,D.B,'ferry')}
  if(typeof VELAS!=='undefined')for(const b of VELAS.lista){const s=b.g.scale.x||1,v=b.k==='vela';p(b.g,(v?.17:.2)*s,(v?.052:.074)*s,v?'velero':b.k==='motora'?'lancha':'bateeira')}
  if(typeof GAM!=='undefined')for(const b of GAM.lista)if(b.rema)p(b.g,.1,.036,'gamela');
  if(typeof BCJS!=='undefined'&&BCJS.pto)for(const b of BCJS.pto.mov)if(!b.fuera)p(b.g,b.L,b.B,b.k);
  const Q=window.__PESQ;if(Q&&Q.G&&Q.G.parent===scene)for(const o of Q.G.children)if(!o.userData.bcjFuera&&o.isGroup)p(o,.26,.078,'cerco');
  L.sort((a,b)=>a.d-b.d);E.lM=L.slice(0,window.LITE?1:5);const S=new Set(E.lM.map(o=>o.g));for(const b of[...(typeof RIA!=='undefined'?RIA.barcos:[]),...(typeof VELAS!=='undefined'?VELAS.lista:[])]){const e=b.g&&b.g.userData.est;if(e)e.visible=!S.has(b.g)}
  if(ESP_M.size>60)ESP_M.clear()}
 for(const o of E.lM||[]){if(!o.g.visible||!o.g.parent)continue;const x=o.g.position.x,z=o.g.position.z;let m=ESP_M.get(o.g);if(!m){ESP_M.set(o.g,m={x,z,v:0,a:null,id:'m'+(E.nM=(E.nM||0)+1)});continue}const ux=x-m.x,uz=z-m.z,d=Math.hypot(ux,uz);m.x=x;m.z=z;if(d>.4){m.v=0;continue}const vi=d/Math.max(dt,.004);m.v+=(vi-m.v)*Math.min(1,dt*2.5);if(d>2e-5){const a=Math.atan2(-uz,ux);if(m.a==null)m.a=a;m.a+=Math.atan2(Math.sin(a-m.a),Math.cos(a-m.a))*Math.min(1,dt*4)}if(m.a==null)continue;
  espFuente(m.id,x,z,m.a,m.v,o.L,o.B,o.t,0,false,dt,o.d<2.8)}}
// eslora y manga de un barco suelto, sin contar la estela ni su giro
function espMed(g){try{const p=g.position.clone(),q=g.quaternion.clone();g.position.set(0,0,0);g.quaternion.identity();const D=bcjMide(g);g.position.copy(p);g.quaternion.copy(q);g.updateMatrixWorld(true);return D}catch(e){return null}}
// cada imagen, con la cámara ya colocada
function espTick(dt){const E=ESPA;if(E.off||!driving)return;if(typeof ESP!=='undefined')ESP.visible=false;dt=Math.min(dt,.05);E.n++;const mr=typeof MR!=='undefined'&&MR.on&&MR.motos,agua=MODO==='moto'&&!mr&&!window.__BAJO&&!(typeof SG!=='undefined'&&SG.on);if(!E.ok){if(!agua&&!mr&&!(typeof ARF!=='undefined'&&ARF.vis))return;espIni()}
 if(agua){const C=window.__BCJ,L=C?C.L||.2:P.lancha?.2:.12,g=(keys.left?1:0)-(keys.right?1:0);E.gk=(E.gk||0)+((P.turn?P.turn.side:g*(JOY.act?JOY.k:1))-(E.gk||0))*Math.min(1,dt*5);const gi=-E.gk*Math.min(1,P.v*1.4);
  const tp=C?(ESP_T[C.tipo]?C.tipo:'lancha'):P.lancha?'lancha':'moto',TT=ESP_T[tp];espFuente('yo_'+tp,P.x,P.y,P.a,Math.max(0,P.v),L,C?C.B:P.lancha?.074:.045,tp,gi,false,dt,true);if(!C&&!P.lancha)motoGira(moto,E.gk,dt,P.v);
  // pantocazo: la proa cae en el valle y choca con la ola siguiente
  const h=espY(P.x+Math.cos(P.a)*L*.4,P.y-Math.sin(P.a)*L*.4),vh=(h-(E.h0??h))/Math.max(dt,.004);E.h0=h;E.vs=(E.vs||0)+(vh-(E.vs||0))*Math.min(1,dt*12);E.tg=(E.tg||0)-dt;if(E.vs>.035&&(E.va||0)<.012&&P.v>TT.v*.42&&TT.go>0&&E.tg<0){E.tg=.55;espGolpe(P.x+Math.cos(P.a)*L*.32,P.y-Math.sin(P.a)*L*.32,TT.go*Math.min(1.1,.35+P.v*.5)*Math.min(2,L/.12),Math.cos(P.a)*P.v,-Math.sin(P.a)*P.v)}E.va=E.vs}
 if(mr)for(let i=0;i<MR.motos.length;i++){const o=MR.motos[i];if(o.wx==null||!o.g.visible)continue;const pr=o.yo||Math.hypot(o.wx-pcam.position.x,o.wz-pcam.position.z)<3,g=Math.max(-1,Math.min(1,(o.yaw||0)*.9));espFuente(o.yo?'yo_mr':'r'+i,o.wx,o.wz,-o.phi,Math.max(0,o.v),.12,.045,'moto',g,o.air||!!o.caida||o.y>MR_WY+.012,dt,pr);const m=o.g.children[0];if(m&&pr)motoGira(m,-g,dt,o.v)}
 if(!mr&&!window.__BAJO)espMundo(dt);let ord=0;
 for(const[id,f]of E.F){f.dtA=(f.dtA||0)+dt;if(!id.startsWith('yo')&&((ord++ +E.n)&1))continue;const h=f.dtA;f.dtA=0;if(f.vivo<E.n-2)for(const q of f.c.N)if(q===f.c.N[0])q.t+=h;espCintaTick(f,h);if(f.vivo<E.n-900){for(const m of f.c.todas){scene.remove(m);m.geometry.dispose()}E.F.delete(id)}}
 // salpicaduras: cuadraditos hacia la cámara, estirados en la dirección en que van
 const[ej,ar,ha,ve,la]=E.v,p=E.p,u=E.u,c=E.c;pcam.updateMatrixWorld();ej.setFromMatrixColumn(pcam.matrixWorld,0);ar.setFromMatrixColumn(pcam.matrixWorld,1);const nf=CIELO.nf||0,du=SKYU.uDusk.value*(1-nf),cr=(1-nf)*.94+.13,cg=cr*(1-.13*du),cb=cr*(1-.26*du)+.05*nf;let viv=0;
 for(let i=0;i<E.N;i++){const q=E.P[i],b=i*4;if(q.t>=q.L){if(c[b*4+3]!==0||p[b*3+1]!==-9){for(let j=0;j<4;j++){p[(b+j)*3]=0;p[(b+j)*3+1]=-9;p[(b+j)*3+2]=0;c[(b+j)*4+3]=0}}continue}viv++;
  q.t+=dt;q.vy-=q.g*dt;const fr=Math.exp(-dt*(q.k===2?2.2:1.1));q.vx*=fr;q.vz*=fr;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const s=espY(q.x,q.z);if(q.k>3)q.y=s+.0022;else if(q.k!==2&&q.vy<0&&q.y<s+.0005){q.t=q.L;continue}if(q.k===2&&q.y<s+.004)q.y=s+.004;
  const f=Math.min(1,q.t/q.L),r=q.r*(q.k>3?.35+1.25*Math.sqrt(f):q.k===2?.6+1.7*f:q.k===0?.75+.7*f:.45+1.15*Math.sqrt(f)),al=q.a*Math.min(1,f*9)*(q.k>3?1-f:q.k===2?(1-f)*(1-f):(1-f*f)*(q.vy<0?Math.max(0,1+q.vy*6.5):1));
  ha.set(pcam.position.x-q.x,pcam.position.y-q.y,pcam.position.z-q.z);const lej=ha.length();ha.divideScalar(lej||1);let l1=r,l2=r;const vm=Math.hypot(q.vx,q.vy,q.vz);
  if(q.k>3){const co=Math.cos(q.gi+(q.k===5?q.t*1.6*q.s:0)),si=Math.sin(q.gi+(q.k===5?q.t*1.6*q.s:0));la.set(co,0,si);ve.set(-si,0,co)}
  else if(q.k<2&&vm>.03){ve.set(q.vx,q.vy,q.vz).addScaledVector(ha,-(q.vx*ha.x+q.vy*ha.y+q.vz*ha.z));if(ve.lengthSq()<1e-8)ve.copy(ar);ve.normalize();la.crossVectors(ve,ha).normalize();l2=r*(1+Math.min(1.3,vm*2.6))}
  else{const co=Math.cos(q.gi+q.t*.6*q.s),si=Math.sin(q.gi+q.t*.6*q.s);la.copy(ej).multiplyScalar(co).addScaledVector(ar,si);ve.copy(ar).multiplyScalar(co).addScaledVector(ej,-si)}
  const cer=Math.max(0,Math.min(1,(lej-.05)/.07)),U0=(q.k&1)*.5,V0=(2-(q.k>>1))/3,al2=al*cer;for(let j=0;j<4;j++){const a=j===0||j===3?-1:1,d=j<2?-1:1,n=b+j;p[n*3]=q.x+la.x*a*l1*q.s+ve.x*d*l2;p[n*3+1]=q.y+la.y*a*l1*q.s+ve.y*d*l2;p[n*3+2]=q.z+la.z*a*l1*q.s+ve.z*d*l2;u[n*2]=U0+(a>0?.495:.005);u[n*2+1]=V0+(d>0?.33:.0033);c[n*4]=cr;c[n*4+1]=cg;c[n*4+2]=cb;c[n*4+3]=al2}}
 E.vivas=viv;E.me.visible=viv>0;const g=E.me.geometry.attributes;g.position.needsUpdate=g.uv.needsUpdate=g.color.needsUpdate=true}
// el reflejo del mar se dibuja sin la espuma (la mancharía de oscuro)
function espVer(v){const E=ESPA;if(E.off||!E.ok)return;if(!v){E.oc=[E.me];for(const f of E.F.values())E.oc.push(...f.c.todas);E.oc=E.oc.filter(m=>m.visible)}for(const m of E.oc||[])m.visible=v}
// para probar desde la consola, llevando la moto de agua: __ESPA.sube('velero'), 'gamela', 'arr', 'crucero', 'ferry'…
ESPA.sube=t=>{if(typeof bcjSube!=='function'||MODO!=='moto')return null;const x=P.x,y=P.y,a=P.a;if(t==='ferry'){P.ferry=RIA.barcos[0];bcjTimon()}else{try{bcjPrepara()}catch(e){}const c=bcjCandidatos(P.x,P.y,1e9).find(q=>q.tipo===t);if(!c)return null;bcjSube({c})}Object.assign(P,{x,y,a,v:0});camInit=false;const C=window.__BCJ;return C&&[C.tipo,C.L,C.B]};
// __ESPA.avanza(12): pone la estela como si llevaras 12 s navegando recto a toda vela
ESPA.avanza=(t=10,k=.95)=>{const C=window.__BCJ,tp=C?(ESP_T[C.tipo]?C.tipo:'lancha'):P.lancha?'lancha':'moto',v=ESP_T[tp].v*k,L=C?C.L:P.lancha?.2:.12,B=C?C.B:P.lancha?.074:.045,h=.05;for(const f of ESPA.F.values())for(const m of f.c.todas){scene.remove(m);m.geometry.dispose()}ESPA.F.clear();P.v=v;for(let q=t;q>=0;q-=h){const x=P.x-Math.cos(P.a)*v*q,y=P.y+Math.sin(P.a)*v*q;ESPA.n++;espFuente('yo_'+tp,x,y,P.a,v,L,B,tp,0,false,h,q<.8);for(const f of ESPA.F.values())espCintaTick(f,h)}return[tp,L,B,v]};
// ---------- fin de motoagua.js
