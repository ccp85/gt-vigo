// ---------- trasatlántico del muelle de cruceros (crucero.js)
// El crucero atracado en la Estación Marítima era un prisma negro con cinco cajas blancas apiladas, una chimenea azul y
// una piscina. Ahora es un trasatlántico inspirado en los que más paran en Vigo, como el Queen Mary 2 (sin nombres ni
// logos): casco negro largo y afilado con la proa lanzada y abocinada, obra viva roja, fila de portillos, franja blanca
// sobre el casco; superestructura blanca por cubiertas con las filas de balcones y ventanas, frente curvo escalonado y la
// popa en terrazas; puente con alerones a toda la manga; botes salvavidas naranjas colgados a los dos costados; chimenea
// roja de perfil aerodinámico con la corona negra y dos franjas; mástil con radares y cúpulas; piscinas, cubiertas de
// teca y un rompeolas blanco en el castillo de proa, anclas y molinetes. De noche se encienden las ventanas.
// Se queda en el mismo sitio y con la misma eslora que el de antes (vigo_extras.json): sus piezas se quitan al cargar.
// Con ?crucero=antes en la dirección sale el de antes.
const QM2={cx:85.12,cy:10.98,a:2.531,L:2.6,antes:/[?&]crucero=antes/.test(location.search)};window.__QM2=QM2;
// quita del extra las piezas del crucero de antes (el casco y sus cajas sobre el agua)
function qm2Filtra(arr){if(!arr||QM2.antes)return arr;const ca=Math.cos(QM2.a),sa=Math.sin(QM2.a);let n=0;
 const r=arr.filter(c=>{const dx=c[0]-QM2.cx,dy=c[1]-QM2.cy,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;if(Math.abs(u)<1.36&&Math.abs(v)<.22&&(c[3]>2||c[2]>.07)){n++;return false}return true});
 if(n){QM2.quitadas=(QM2.quitadas||0)+n;setTimeout(qm2Crea,0)}return r}
function qm2Crea(){if(QM2.G||QM2.antes)return;try{BARC2.kit}catch(e){setTimeout(qm2Crea,500);return}
 try{QM2.G=qm2Modelo();QM2.G.position.set(QM2.cx,-.03,QM2.cy);QM2.G.rotation.y=-QM2.a;scene.add(QM2.G);QM2.G.updateMatrixWorld(true);QM2.listo=1}catch(e){console.warn('crucero',e);QM2.err=String(e)}}
function qm2Modelo(){const g=new THREE.Group();g.name='crucero';const K=BARC2.kit(),LT=!!window.LITE;
 const L=QM2.L,B=.36,HT=.15,D=.07,NE=0x15161a,BL=0xf6f6f2,RO=0xa3262a,CU=0xc8201e,TE=0xb88a5e,GR=0x8f969c,PI=0x4fa9e0,VD=0x1c2735,NA=0xef7b22;
 // ---- casco: cuadernas con cuerpo paralelo largo, proa fina abocinada y lanzada, popa de espejo
 const NS=LT?34:56,NP=LT?9:14,x=t=>-L/2+t*L;
 const ancho=t=>t<.1?B/2*(.8+.2*Math.sin(t/.1*Math.PI/2)):t<.6?B/2:B/2*Math.pow(Math.max(0,1-Math.pow((t-.6)/.4,2)),.5);
 const alto=t=>HT+.018*Math.pow(Math.max(0,(t-.72)/.28),2)+.004*Math.pow(Math.max(0,(.08-t)/.08),2);
 const quilla=t=>-D*(t>.9?1-Math.pow((t-.9)/.1,1.6)*.75:1);
 // a proa la parte baja de la cuaderna se estrecha (abocinado y roda lanzada)
 const sec=(t,k)=>{const w=ancho(t),top=alto(t),kq=quilla(t),r=Math.max(1e-4,Math.min(w,.05)),s=Math.max(0,(t-.68)/.32),fl=y=>1-Math.pow(s,1.2)*Math.pow(Math.max(0,Math.min(1,1-(y-kq)/(top-kq))),1.4)*.97,P=[];
  P.push([0,kq]);P.push([(w-r)*fl(kq),kq]);for(let i=1;i<=4;i++){const f=i/4*Math.PI/2,y=kq+r*(1-Math.cos(f));P.push([(w-r+r*Math.sin(f))*fl(y),y])}
  for(let i=1;i<=k;i++){const y=kq+r+(top-kq-r)*i/k;P.push([w*fl(y),y])}return P};
 const colY=y=>y<0?RO:NE,C=new THREE.Color(),pos=[],col=[];
 const S=[];for(let i=0;i<=NS;i++)S.push(sec(i/NS,NP));
 const quad=(a,b,c,d)=>{for(const p of[a,b,c,a,c,d]){pos.push(...p);C.setHex(colY((a[1]+b[1]+c[1]+d[1])/4));col.push(C.r,C.g,C.b)}};
 for(let i=0;i<NS;i++){const A=S[i],Bq=S[i+1],xa=x(i/NS),xb=x((i+1)/NS);for(let j=0;j<A.length-1;j++)for(const l of[1,-1]){
   const p1=[xa,A[j][1],A[j][0]*l],p2=[xb,Bq[j][1],Bq[j][0]*l],p3=[xb,Bq[j+1][1],Bq[j+1][0]*l],p4=[xa,A[j+1][1],A[j+1][0]*l];if(l>0)quad(p1,p4,p3,p2);else quad(p1,p2,p3,p4)}}
 // espejo de popa
 {const A=S[0];for(let j=0;j<A.length-1;j++)for(const l of[1,-1]){const p=[[x(0),A[j][1],A[j][0]*l],[x(0),A[j+1][1],A[j+1][0]*l],[x(0),A[j+1][1],0],[x(0),A[j][1],0]];if(l>0)quad(p[0],p[3],p[2],p[1]);else quad(p[0],p[1],p[2],p[3])}}
 {const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));h.setAttribute('color',new THREE.Float32BufferAttribute(col,3));h.computeVertexNormals();K.add(h,null)}
 // flotación: línea blanca fina justo sobre la obra viva y franja blanca en lo alto del casco
 const lado=(t,y)=>{const P=sec(t,NP),top=alto(t);let w=P[P.length-1][0];for(let i=1;i<P.length;i++)if(P[i][1]>=y&&P[i][1]>P[i-1][1]){const f=(y-P[i-1][1])/(P[i][1]-P[i-1][1]);w=P[i-1][0]+(P[i][0]-P[i-1][0])*f;break}return y>top?P[P.length-1][0]:w};
 const linea=(y,r,c,t0=.004,t1=.985,n=40)=>{for(const l of[-1,1]){const Q=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,yy=Math.min(y,alto(t)-.001);Q.push([x(t),yy,(lado(t,yy)+r*.4)*l])}K.curva(Q,r,c,'fx',LT?30:60)}};
 linea(HT-.006,.0035,BL);
 // portillos: dos filas sobre el casco negro
 if(!LT)for(const y of[.085,.105])for(let i=0;i<46;i++){const t=.08+i*.0175;if(t>.9)break;const w=lado(t,y);for(const l of[-1,1])K.caja(.012,.0045,.002,x(t),y,(w+.0006)*l,0xd8dde2,0,0,0,'vi')}
 // ---- cubierta superior del casco y castillo de proa
 const deck=(t0,t1,y,c,dent=.985,n=20)=>{const P=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;P.push([x(t),y??alto(t),lado(t,(y??alto(t))-.0005)*dent])}const pp=[];
  for(let i=0;i<n;i++){const a=P[i],b=P[i+1];pp.push(a[0],a[1],a[2],b[0],b[1],b[2],a[0],a[1],-a[2],a[0],a[1],-a[2],b[0],b[1],b[2],b[0],b[1],-b[2])}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));q.computeVertexNormals();const nn=q.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));K.add(q,c)};
 deck(0,.995,null,0x9aa0a6);
 // borda del castillo: un poco de amurada blanca y el rompeolas en V
 for(const l of[-1,1]){const Q=[];for(let i=0;i<=12;i++){const t=.74+.25*i/12;Q.push([x(t),alto(t)+.004,lado(t,alto(t)-.001)*.99*l])}K.curva(Q,.0028,BL,'fx',20)}
 {const xb=x(.8),yb=alto(.8);for(const l of[-1,1])K.caja(.09,.012,.004,xb+.03,yb+.006,l*.05,BL,l*.75)}
 deck(.81,.97,null,TE,.9,10);
 // anclas, molinetes y bitas
 for(const l of[-1,1]){K.caja(.018,.012,.002,x(.93),alto(.93)-.025,(lado(.93,alto(.93)-.025)+.001)*l,0x2a2c30,0,.4);K.cil(.007,.007,.006,x(.88),alto(.88)+.004,l*.03,0x50565c,0,0,10);K.cil(.003,.003,.006,x(.85),alto(.85)+.003,l*.07,NE,0,0,8)}
 // ---- superestructura por cubiertas: [t popa, t proa, media manga, color]
 const DH=.0215,y0=HT;
 const tier=(i,ts,tf,hw,o={})=>{const yb=y0+i*DH,h=DH,xs=x(ts),xf=x(tf),len=xf-xs,rf=Math.min(hw*.9,len*.3),ra=Math.min(hw*.25,len*.2);
  const sh=new THREE.Shape();sh.moveTo(xs+ra,-hw);sh.lineTo(xf-rf,-hw);sh.quadraticCurveTo(xf,-hw,xf,-hw+rf*.8);sh.lineTo(xf,hw-rf*.8);sh.quadraticCurveTo(xf,hw,xf-rf,hw);sh.lineTo(xs+ra,hw);sh.quadraticCurveTo(xs,hw,xs,hw-ra);sh.lineTo(xs,-hw+ra);sh.quadraticCurveTo(xs,-hw,xs+ra,-hw);
  const mk=(dh,ex)=>{const e=new THREE.ExtrudeGeometry(sh,{depth:dh,bevelEnabled:false,curveSegments:LT?3:6});e.rotateX(-Math.PI/2);return e};
  const cuerpo=mk(h);cuerpo.translate(0,yb,0);K.add(cuerpo,o.col??BL);
  // banda de ventanas/balcones: un poco más ancha que la cubierta, con el canto blanco encima
  if(o.vent!==false){const sc=new THREE.Shape(sh.getPoints(LT?3:6).map(p=>new THREE.Vector2(p.x,p.y*(1+.0035/hw))));const v=new THREE.ExtrudeGeometry(sc,{depth:h*.5,bevelEnabled:false});v.rotateX(-Math.PI/2);v.translate(0,yb+h*.2,0);K.add(v,VD,'vi')}
  // canto (balcón) blanco que vuela
  if(o.canto!==false){const sc=new THREE.Shape(sh.getPoints(LT?3:6).map(p=>new THREE.Vector2(p.x,p.y*(1+.006/hw))));const v=new THREE.ExtrudeGeometry(sc,{depth:.0022,bevelEnabled:false});v.rotateX(-Math.PI/2);v.translate(0,yb+h-.0022,0);K.add(v,BL)}
  return yb+h};
 const T=[[.06,.74,.172],[.09,.73,.172],[.12,.725,.17],[.16,.72,.17],[.2,.715,.168],[.25,.71,.166],[.3,.70,.16],[.36,.69,.15],[.42,.67,.13]];
 let ytop=y0;T.forEach(([ts,tf,hw],i)=>{ytop=tier(i,ts,tf,hw)});
 // terrazas de popa con piscina y cubiertas de teca
 for(let i=0;i<T.length;i++){const ts=T[i][0],tn=T[i+1]?T[i+1][0]:.5,yb=y0+(i+1)*DH;const xa=x(ts)+.004,xb=x(tn),hw=T[i][2]*.9;if(xb-xa<.02)continue;K.caja(xb-xa,.0012,hw*2,(xa+xb)/2,yb+.0006,0,TE)}
 K.caja(.05,.003,.12,x(.07)+.04,y0+DH+.0015,0,PI);K.caja(.03,.003,.08,x(.165)+.01,y0+4*DH+.0015,0,PI);
 // barandillas de las terrazas
 for(let i=0;i<T.length;i++){const xs=x(T[i][0]),yb=y0+(i+1)*DH,hw=T[i][2];K.tubo([xs+.002,yb+.007,-hw],[xs+.002,yb+.007,hw],.0007,BL,4,'gl')}
 // ---- puente con alerones a toda la manga y frente curvo
 const tb=.665,yB=ytop;{const xb=x(tb);const yb=y0+6*DH;K.caja(.05,DH*.9,B*.98,xb-.02,yb+DH*.45,0,BL);K.caja(.051,DH*.45,B*.985,xb-.02,yb+DH*.5,0,VD,0,0,0,'vi');K.caja(.056,.003,B,xb-.018,yb+DH*.92,0,BL)}
 // cubiertas altas: deportes, piscina central, cristaleras y el solárium
 const yS=ytop;{const xa=x(.36),xb=x(.62);K.caja(xb-xa,.0012,.24,(xa+xb)/2,yS+.0006,0,0x2e6f8e);K.caja(.07,.003,.09,x(.5),yS+.0015,0,PI);
  K.caja(.12,.014,.16,x(.44),yS+.007,0,BL);K.caja(.122,.006,.162,x(.44),yS+.008,0,VD,0,0,0,'vi');K.caja(.08,.012,.14,x(.58),yS+.006,0,BL);K.caja(.082,.005,.142,x(.58),yS+.007,0,VD,0,0,0,'vi')}
 // ---- chimenea roja de perfil aerodinámico con corona negra y dos franjas
 {const xc=x(.39),yc=yS+.012,H=.105,N=LT?12:20;const ch=new THREE.CylinderGeometry(1,1,1,N,LT?12:28,false);const p=ch.attributes.position;
  for(let i=0;i<p.count;i++){let px=p.getX(i),py=p.getY(i)+.5,pz=p.getZ(i);const s=1-py*.18;px=px*.075*s+(px>0?px*.025:0);pz=pz*.032*s;px-=py*H*.3;p.setXYZ(i,px,py*H,pz)}
  ch.computeVertexNormals();const cc=new THREE.Color(),cols=[];for(let i=0;i<p.count;i++){const yy=p.getY(i)/H;cc.setHex(yy>.86?NE:(Math.abs(yy-.74)<.03||Math.abs(yy-.64)<.03)?NE:CU);cols.push(cc.r,cc.g,cc.b)}
  ch.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));ch.translate(xc,yc,0);K.add(ch,null);
  K.caja(.1,.014,.05,xc-.01,yS+.007,0,BL);K.cil(.005,.005,.012,xc-H*.3,yc+H+.004,.008,NE,0,0,8);K.cil(.005,.005,.012,xc-H*.3,yc+H+.004,-.008,NE,0,0,8)}
 // ---- mástil sobre el puente: radares, cúpulas y luces
 {const xm=x(.6),ym=yS;K.tubo([xm,ym,0],[xm-.012,ym+.13,0],.0035,BL,6);K.caja(.006,.004,.07,xm-.004,ym+.05,0,BL);K.caja(.006,.004,.05,xm-.008,ym+.085,0,BL);
  K.caja(.03,.002,.005,xm-.004,ym+.056,.02,NE);K.caja(.03,.002,.005,xm-.008,ym+.091,-.012,NE);K.esf(.009,xm+.006,ym+.012,.04,BL);K.esf(.009,xm+.006,ym+.012,-.04,BL);K.esf(.006,xm-.006,ym+.075,.024,BL);
  K.esf(.0025,xm-.012,ym+.132,0,0xfff6d8,1,1,1,6,4,'gl');BARC2.luces(K,x(tb)-.02,y0+6*DH+.015,B*.49,.003)}
 // ---- botes salvavidas naranjas colgados a los dos costados (cubierta de paseo)
 {const yl=y0+DH*1.55,n=LT?8:12;for(let i=0;i<n;i++){const t=.2+i*.037;for(const l of[-1,1]){const xb=x(t),z=(.172+.012)*l;K.esf(.012,xb,yl-.002,z,NA,1.7,.55,.7,LT?6:9,LT?4:6);K.esf(.0115,xb,yl+.003,z,BL,1.62,.42,.66,LT?6:9,LT?3:5);if(!LT)for(const d of[-.015,.015])K.tubo([xb+d,yl+.008,z],[xb+d,yl+.02,z*.96],.0008,BL,4,'gl')}}
  for(const l of[-1,1])K.caja((.037*n),.004,.004,x(.2+.037*(n-1)/2),yl+.02,.17*l,BL)}
 // ---- defensas del muelle y escala real (pasarela) por los dos lados
 for(const l of[-1,1])for(const t of[.25,.45,.65])K.cil(.007,.007,.03,x(t),.01,(lado(t,.01)+.007)*l,NE,Math.PI/2,0,8);
 // ---- juntar por material (casco, blancos, metal y las ventanas que se encienden de noche)
 const mC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.15}),mF=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.05}),
  mG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.5}),mV=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.35,emissive:0xffc77a,emissiveIntensity:0});
 const casco=BARC2.merge(K.L.fx.splice(0,1));
 for(const[geo,m]of[[casco,mC],[K.junta('fx'),mF],[K.junta('gl'),mG],[K.junta('vi'),mV]])if(geo){geo.computeBoundingSphere();const q=new THREE.Mesh(geo,m);q.castShadow=!LT;q.receiveShadow=true;g.add(q);
  if(m===mV)q.onBeforeRender=()=>{let nf=0;try{nf=CIELO.nf||0}catch(e){}mV.emissiveIntensity=nf*.55}}
 return g}
// ---------- fin de crucero.js
