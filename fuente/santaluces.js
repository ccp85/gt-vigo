// ---------- Papá Noel gigante de luces en Policarpo Sanz (santaluces.js)
// La figura luminosa de la Navidad de Vigo 2026, según la foto del autor: Papá Noel con campana y saco sobre un caballo balancín
// dorado, cubiertos de miles de LED, sobre alfombra roja y con vallas de cristal. Casi llegando a la Porta do Sol, a un lado de la
// calle para dejar paso. Entra con los adornos de Navidad (navMundo). En la misión «Encendido de luces» empieza apagado y se
// enciende al acercarse. Cada LED es una pieza diminuta repartida por la superficie, en tres grupos que centellean por turnos.
// ?santa=0 lo quita; estado en window.__STA.
const STA={G:null,m:null,ruta:null,enc:1,te:9,t:0,x:88.24,y:17.882,a:.16,U:.0185,off:/[?&]santa=0/.test(location.search)};window.__STA=STA;
// piezas: [material, geometría]; unidad interior 1 = U; el caballo mira hacia +x
function staPiezas(){const L=[],pon=(m,g)=>L.push([m,g]),V3=p=>new THREE.Vector3(p[0],p[1],p[2]);
 // tubo de grosor variable: P = [x,y,z,radio vertical,radio lateral]
 const tubo=(m,P,nl=20,nr=14)=>{const c=new THREE.CatmullRomCurve3(P.map(V3),false,'centripetal'),N=P.length-1,pos=[],ix=[],R=(t,k)=>{const q=t*N,i=Math.min(N-1,q|0),f=q-i,s=f*f*(3-2*f),A=P[i][k]??P[i][3],B=P[i+1][k]??P[i+1][3];return A*(1-s)+B*s};
  for(let i=0;i<=nl;i++){const t=i/nl,C=c.getPoint(t),T=c.getTangent(t).normalize(),B=new THREE.Vector3(0,0,1);B.addScaledVector(T,-B.dot(T)).normalize();const W=new THREE.Vector3().crossVectors(T,B),rv=R(t,3),rl=R(t,4);for(let j=0;j<nr;j++){const g=j/nr*6.28319,e=Math.cos(g)*rl,f=Math.sin(g)*rv;pos.push(C.x+B.x*e+W.x*f,C.y+B.y*e+W.y*f,C.z+B.z*e+W.z*f)}}
  for(let i=0;i<nl;i++)for(let j=0;j<nr;j++){const p=i*nr+j,q=i*nr+(j+1)%nr;ix.push(p,q,p+nr,q,q+nr,p+nr)}
  for(const e of[0,nl]){const k=pos.length/3,q=c.getPoint(e/nl);pos.push(q.x,q.y,q.z);for(let j=0;j<nr;j++){const a=e*nr+j,b=e*nr+(j+1)%nr;e?ix.push(k,a,b):ix.push(k,b,a)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();pon(m,g)};
 const bola=(m,x,y,z,r,s=[1,1,1],rz=0)=>{const g=new THREE.SphereGeometry(r,18,13);g.scale(...s);if(rz)g.rotateZ(rz);g.translate(x,y,z);pon(m,g)},caja=(m,w,h,d,x,y,z,rz=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rz)g.rotateZ(rz);g.translate(x,y,z);pon(m,g)};
 // ---- balancín de madera y caballo
 const yr=x=>.05*x*x;for(const s of[-1,1])for(let i=0;i<14;i++){const x0=-5+i*10/14,x1=x0+10/14,y0=yr(x0),y1=yr(x1);caja('MAD',Math.hypot(x1-x0,y1-y0)+.03,.32,.2,(x0+x1)/2,(y0+y1)/2+.16,s*.72,Math.atan2(y1-y0,x1-x0))}
 for(const x of[-4.1,-1.5,1.9,4.1])caja('MAD',.5,.14,1.7,x,yr(x)+.38,0,Math.atan(.1*x));
 tubo('ORO',[[-3.05,4.35,0,.25],[-2.75,4.4,0,.95,.8],[-1.9,4.35,0,1.35,1.12],[-.6,4.1,0,1.3,1.1],[.8,3.95,0,1.25,1.08],[1.9,4.05,0,1.25,1.0],[2.6,4.2,0,.85,.75],[2.85,4.25,0,.25]],34,22);
 tubo('ORO',[[1.75,4.3,0,1.1,.85],[2.0,5.2,0,.85,.6],[2.0,6.1,0,.66,.5],[1.95,6.6,0,.4,.36]],16,16);
 tubo('ORO',[[1.75,6.75,0,.3,.28],[2.1,6.65,0,.6,.48],[2.65,6.25,0,.52,.42],[3.15,5.8,0,.42,.38],[3.4,5.6,0,.22,.22]],20,16);
 for(const s of[-1,1]){const g=new THREE.ConeGeometry(.17,.55,10);g.rotateZ(.25);g.translate(1.75,7.3,s*.28);pon('ORO',g);bola('NEG',2.55,6.55,s*.42,.09)}
 tubo('ROS',[[2.0,7.2,0,.16,.14],[1.55,7.0,0,.3,.2],[1.2,6.2,0,.34,.22],[1.0,5.4,0,.25,.18]],14,10);
 tubo('ORO',[[-2.95,4.9,0,.2],[-3.55,4.75,0,.3,.26],[-3.85,3.9,0,.34,.28],[-3.7,3.0,0,.2,.16],[-3.85,2.5,0,.06]],18,10);
 for(const P of[[[-2.3,4.0,.62,.95,.55],[-2.9,3.0,.72,.62,.45],[-3.45,2.35,.72,.36,.32],[-3.75,1.7,.72,.28,.26],[-4.2,1.42,.72,.34,.32]],[[-2.0,3.9,-.62,.9,.55],[-1.95,2.9,-.7,.6,.42],[-2.15,2.1,-.72,.36,.32],[-1.75,1.2,-.72,.28,.26],[-1.5,.72,-.72,.34,.32]],
  [[1.55,3.7,.6,.85,.5],[1.55,2.7,.7,.48,.38],[1.5,1.9,.72,.32,.3],[1.65,1.1,.72,.27,.26],[1.95,.74,.72,.34,.32]],[[2.2,3.8,-.6,.8,.5],[2.95,3.0,-.7,.46,.38],[3.4,2.4,-.72,.32,.3],[3.75,1.75,-.72,.27,.26],[4.15,1.42,-.72,.34,.32]]]){const q=P[0];P.unshift([q[0],q[1]+q[3]*.75,q[2]*.8,.2,.15]);tubo('ORO',P,28,14)}
 // manta roja con borlas blancas
 for(const s of[-1,1]){bola('ROJ',-.55,4.45,s*.86,.85,[1,1,.42]);bola('BLA',-.35,3.6,s*1.14,.42)}
 // ---- Papá Noel
 tubo('ROJ',[[-.75,5.3,0,.5,.6],[-.55,5.6,0,1.15,1.2],[-.3,6.4,0,1.18,1.18],[0,7.3,0,1.08,1.1],[.25,8.1,0,.85,.95],[.4,8.6,0,.42,.45]],28,22);
 {const g=new THREE.TorusGeometry(1.2,.24,12,34);g.rotateX(Math.PI/2);g.rotateZ(.32);g.translate(-.42,6.0,0);pon('BLA',g)}bola('BLA',1.0,7.0,0,.2);bola('BLA',.88,7.55,0,.2);
 for(const s of[-1,1]){tubo('ROJ',[[-.6,5.55,s*.6,.7,.6],[.5,5.45,s*1.15,.78,.62],[1.6,5.0,s*1.38,.66,.56],[2.6,4.45,s*1.4,.52,.48]],18,14);tubo('BLA',[[2.45,4.55,s*1.4,.5,.48],[2.75,4.35,s*1.4,.62,.58],[3.15,4.1,s*1.4,.56,.52]],8,14);
  tubo('NEG',[[3.05,4.15,s*1.4,.44,.42],[3.6,3.8,s*1.4,.42,.4],[4.0,3.65,s*1.4,.5,.4],[4.4,4.1,s*1.4,.36,.36],[4.75,4.6,s*1.4,.24,.28]],18,12)}
 // brazos: el de fuera a las riendas y el otro con la campana
 tubo('ROJ',[[.2,8.05,.75,.5,.45],[.75,7.25,1.2,.46,.44],[1.5,6.95,1.1,.42,.4],[2.05,7.1,.8,.38,.36]],18,12);tubo('BLA',[[1.95,7.08,.85,.46,.44],[2.35,7.2,.65,.5,.48]],5,12);bola('NEG',2.65,7.3,.5,.36);
 tubo('ROJ',[[.2,8.05,-.75,.5,.45],[.95,7.6,-1.2,.46,.44],[1.7,7.9,-1.15,.42,.4],[2.1,8.4,-1.1,.38,.36]],18,12);tubo('BLA',[[2.02,8.3,-1.1,.46,.44],[2.25,8.65,-1.1,.5,.48]],5,12);bola('NEG',2.4,8.95,-1.1,.36);
 {const g=new THREE.LatheGeometry([[0,.95],[.2,.92],[.3,.7],[.34,.35],[.52,.08],[.56,0],[.44,0],[.0,.1]].map(p=>new THREE.Vector2(...p)),20);g.rotateZ(-.45);g.translate(2.5,9.2,-1.1);pon('ORO',g);bola('ORO',2.52,9.2,-1.1,.15)}
 // cabeza, barba, gorro
 bola('PIE',.8,9.25,0,.66,[1,1.05,.95]);bola('PIE',1.47,9.25,0,.17);for(const s of[-1,1]){bola('NEG',1.33,9.48,s*.24,.075);bola('BLA',1.38,9.06,s*.2,.22,[.8,.6,1.4])}
 tubo('BLA',[[.75,9.0,0,.62,.68],[1.1,8.6,0,.62,.66],[1.25,8.1,0,.5,.52],[1.35,7.7,0,.2,.22]],12,16);bola('BLA',.3,9.1,0,.68,[.85,1,1.05]);
 {const g=new THREE.TorusGeometry(.68,.2,12,28);g.rotateX(Math.PI/2);g.rotateZ(.3);g.translate(.68,9.72,0);pon('BLA',g)}
 tubo('ROJ',[[.72,9.7,0,.72,.72],[.45,10.3,0,.66,.64],[-.15,10.6,0,.5,.5],[-.75,10.35,0,.38,.38],[-1.0,9.8,0,.24,.24]],20,16);bola('BLA',-1.05,9.5,0,.32);
 // saco a la espalda, con los regalos amarillos de estrellas encima
 for(const[x,z,h,r]of[[-2.75,.45,1.15,.1],[-1.75,-.4,1.3,-.08],[-2.7,-.65,.9,-.12]]){caja('REG',.95,h,.9,x,8.75+h/2,z,r);for(const q of[-1,1])for(let i=0;i<4;i++){const g=new THREE.BoxGeometry(.8,.07,.05);g.rotateZ(i*Math.PI/4);g.translate(x,8.75+h/2,z+q*.46);pon(i%2?'VER':'ROS',g)}}
 bola('SAC',-2.25,7.0,0,1.4,[1,1.05,.95]);tubo('SAC',[[-2.1,8.0,0,.75,.75],[-2.05,8.4,0,.7,.7],[-2.1,8.8,0,1.05,.95]],10,16);
 return L}
function staMonta(){const G=STA.G,U=STA.U,y0=lvnSuelo(STA.x,STA.y)+.004,S=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8},o)),todo=[],
  // color de día, resplandor de noche y colores de los LED
  D={ORO:[0x9a7028,0xb06a0c,.3,['#ffd98a','#fff0c8','#ffc65a']],ROJ:[0xa3101c,0xb00410,.38,['#ff3a34','#ff7a68','#ff1c22']],BLA:[0xe6e9f2,0x8fa6ff,.55,['#f2f5ff','#9fbcff','#ffffff']],SAC:[0x14161c,0x10203c,.4,['#eaf4ff','#6fb2ff','#ffffff']],NEG:[0x15161a,0x15120c,.3,['#fff2d0','#ffffff','#ffd98a']],PIE:[0xe2a98c,0xd06a50,.4,null],ROS:[0xd86a9a,0xd03a80,.5,['#ff9acb','#ffd0e6','#ff6fb0']],REG:[0xd8cc3a,0xe6d420,.85,['#fff68a','#f4ff70']],VER:[0x2f9a4a,0x30c060,.8,null],MAD:[0x6d4a2c,0,0,null]};
 const M={},B={},E=new THREE.Matrix4().makeRotationY(-STA.a).multiply(new THREE.Matrix4().makeScale(U,U,U));E.setPosition(STA.x,y0,STA.y);
 for(const[k,g]of staPiezas()){const h=g.index?g.toNonIndexed():g;h.deleteAttribute('uv');h.applyMatrix4(E);(B[k]=B[k]||[]).push(h)}
 const malla=(g,m,n,ro=0)=>{const o=new THREE.Mesh(g,m);o.name='santa_'+n;o.renderOrder=ro;o.userData.noLote=true;G.add(o);todo.push(o);return o};
 let sd=77;const rn=()=>(sd=sd*16807%2147483647)/2147483647,P=[[],[],[]],C=[[],[],[]],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),co=new THREE.Color(),oc=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]],ca=[[0,1,2],[2,1,3],[3,1,5],[5,1,0],[2,4,0],[3,4,2],[5,4,3],[0,4,5]];let leds=0;
 for(const k in B){const g=mergeGeometries(B[k]),[col,em,,CL]=D[k];M[k]=S({color:col,emissive:em,emissiveIntensity:0});malla(g,M[k],k).castShadow=true;if(!CL)continue;
  // LED repartidos por área; cada uno, un octaedro diminuto pegado a la superficie
  const p=g.attributes.position,den=(window.LITE?.33:1)*(k==='NEG'?80000:k==='SAC'?75000:k==='ORO'?210000:145000);let ac=0;for(let t=0;t<p.count;t+=3){a.fromBufferAttribute(p,t);b.fromBufferAttribute(p,t+1);c.fromBufferAttribute(p,t+2);b.sub(a);c.sub(a);n.crossVectors(b,c);const A=n.length()/2;if(A<1e-12)continue;n.normalize();ac+=A*den;
   while(ac>rn()){ac-=1;let u=rn(),v=rn();if(u+v>1){u=1-u;v=1-v}const r=.00062+rn()*.00038,x=a.x+b.x*u+c.x*v+n.x*.0004,y=a.y+b.y*u+c.y*v+n.y*.0004,z=a.z+b.z*u+c.z*v+n.z*.0004,q=leds++%3;co.set(CL[rn()*CL.length|0]);for(const f of ca)for(const i of f){const o=oc[i];P[q].push(x+o[0]*r,y+o[1]*r,z+o[2]*r);C[q].push(co.r,co.g,co.b)}}}}
 const led=P.map((p,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C[i],3));return malla(g,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),'led'+i)});STA.leds=leds;
 // alfombra roja, vallas de cristal con marco dorado y resplandor en el suelo
 const W=(u,v)=>[STA.x+(u*Math.cos(STA.a)-v*Math.sin(STA.a))*U,STA.y+(u*Math.sin(STA.a)+v*Math.cos(STA.a))*U],lona=(hu,hv,nu,nv,al)=>{const P=[],T=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=W((i/nu*2-1)*hu,(j/nv*2-1)*hv);P.push(q[0],lvnSuelo(q[0],q[1])+al,q[1]);T.push(i/nu,j/nv);if(i<nu&&j<nv){const k=i*(nv+1)+j;I.push(k,k+1,k+nv+1,k+1,k+nv+2,k+nv+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();return g};
 malla(lona(6.3,2.35,14,6,.0035),S({color:0xa5121c,emissive:0x8a0610,emissiveIntensity:.35,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),'alfombra',1).receiveShadow=true;
 const mar=[],vid=[],H=.03,barra=(p,q,h0,h1,g)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;const o=new THREE.BoxGeometry(L,h1-h0,g);o.rotateY(-Math.atan2(q[1]-p[1],q[0]-p[0]));o.translate(x,lvnSuelo(x,z)+(h0+h1)/2,z);return o.toNonIndexed()};
 for(const[A,Q,k]of[[[-6,-2.1],[6,-2.1],5],[[-6,2.1],[6,2.1],5],[[-6,-2.1],[-6,2.1],2],[[6,-2.1],[6,2.1],2]])for(let i=0;i<k;i++){const f=t=>W(A[0]+(Q[0]-A[0])*t,A[1]+(Q[1]-A[1])*t),p=f(i/k),q=f((i+1)/k);vid.push(barra(p,q,.005,H,.0004));mar.push(barra(p,q,H,H+.0013,.0013),barra(p,q,.0035,.0048,.0013));for(const e of[p,q]){const o=new THREE.BoxGeometry(.0014,H+.001,.0014);o.translate(e[0],lvnSuelo(e[0],e[1])+H/2,e[1]);mar.push(o.toNonIndexed())}}
 malla(mergeGeometries(mar),S({color:0xb08a3a,emissive:0x6a4a14,emissiveIntensity:.5,roughness:.5,metalness:.2}),'marcos');malla(mergeGeometries(vid),S({color:0xb8c6cc,transparent:true,opacity:.16,roughness:.1,depthWrite:false,side:THREE.DoubleSide}),'cristal',3);
 const sue=malla(lona(9.5,4.2,14,8,.006),new THREE.MeshBasicMaterial({map:lsuTex('arco'),color:0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),'suelo',2);
 STA.m={M,D,led,sue,todo}}
function staCrea(objs){if(STA.m)for(const o of STA.m.todo)o.geometry.dispose();STA.m=null;STA.err=null;STA.enc=1;STA.te=9;STA.t=0;STA.tm=0;if(STA.off)return;const G=STA.G=new THREE.Group();G.name='santa_luces';G.userData.noLote=true;scene.add(G);objs.push(G)}
function staTick(dt){if(!STA.G||!STA.G.parent||STA.err)return;STA.t+=dt;const d=Math.hypot(P.x-STA.x,P.y-STA.y);
 // se monta al acercarse y con la plaza ya hecha, para apoyarlo en el suelo bueno
 if(!STA.m){if(d>9||!(PZS.G||PZS.err||window.__PZS_OFF||STA.t>45))return;try{staMonta()}catch(e){STA.err=String(e)+' '+String(e.stack).slice(0,300);console.error('santaluces',e);return}}
 STA.G.visible=d<13;
 // la valla no se atraviesa: aparta al jugador hacia el lado más cercano (el helicóptero y los barcos no cuentan)
 if(d<.2&&/^(coche|pie|moto|motoc|skate)$/.test(MODO)){const c=Math.cos(STA.a),s=Math.sin(STA.a),X=P.x-STA.x,Y=P.y-STA.y,u=X*c+Y*s,v=-X*s+Y*c,hu=6*STA.U+.016,hv=2.1*STA.U+.016;if(Math.abs(u)<hu&&Math.abs(v)<hv){const eu=hu-Math.abs(u),ev=hv-Math.abs(v),ku=eu<ev?Math.sign(u||1)*eu:0,kv=eu<ev?0:Math.sign(v||1)*ev;P.x+=ku*c-kv*s;P.y+=ku*s+kv*c;P.v*=Math.max(0,1-dt*(eu<ev?14:2.5))}}
 if(LUZ.on){if(STA.ruta!==LUZ.ruta){STA.ruta=LUZ.ruta;STA.enc=0;STA.te=0}if(!STA.enc&&d<.8){STA.enc=1;STA.te=0}}else if(!STA.enc){STA.enc=1;STA.te=0}
 if(STA.enc)STA.te+=dt;const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0,noc=Math.max(nf,LUZ.noche?1:0),on=!STA.enc?0:STA.te<.7?(Math.sin(STA.te*42)>0?.9:.15):1,m=STA.m,T=STA.t;
 for(const k in m.M)m.M[k].emissiveIntensity=m.D[k][2]*on*(.08+.92*noc);
 m.led.forEach((o,i)=>{const v=.3*(1-noc)+.1+on*(.25+.75*noc)*(1.05+.45*Math.sin(T*2.6+i*2.094));o.material.color.setRGB(v,v,v)});
 const g=on*noc*.55;m.sue.visible=g>.01;m.sue.material.color.setRGB(g,g*.62,g*.3)}
// ---------- fin de santaluces.js
