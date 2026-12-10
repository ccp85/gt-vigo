// ---------- barcos mejorados: pesqueros del puerto, planeadoras, remolcadores, lanchas y ferris (barcos2.js)
// Los pesqueros, planeadoras y remolcadores del puerto eran un prisma con la proa en punta y cajas encima; la lancha del
// jugador (y las motoras y las aparcadas) tenía el casco de pocas caras con sombreado plano; las lanchas de las bateas
// eran una consola con un palo; y los ferris de Cíes, Cangas y Moaña, una caja con otra caja encima.
// Ahora todos los cascos salen de BARC.casco (barcas.js): por cuadernas, con arrufo, proa lanzada, popa de espejo y la
// pintura por zonas (obra viva roja u oscura bajo la flotación, color del casco y franja de la borda), con la amurada por
// dentro, cubierta y castillo. Encima, lo que lleva cada barco de verdad:
// · pesquero de arrastre: puente con ventanas corridas y techo volado, habilitación con portillos, mástil con radar y
//   antenas, palo de proa con luces, pórtico de popa con pastecas, tambor de red, puertas de arrastre, maquinilla,
//   cajas de pescado, boyas, defensas de neumático y aro salvavidas;
// · planeadora (artes menores): caseta a popa con ventanas y techo, halador amarillo, red con corchos, nasas y boyas;
// · remolcador: defensa de goma corrida y defensa de proa, superestructura con puente acristalado y alerones, dos
//   chimeneas con franja, gancho y chigre de remolque, bitas y defensas;
// · lancha (la del jugador, motoras, aparcadas y las del Náutico): casco en V liso con franja azul, cubierta y solárium
//   de proa, púlpito de acero, consola con parabrisas curvo y aro, asiento con respaldo, banco de popa, plataforma de
//   baño, fueraborda con capota, luces de navegación y patrón sentado con las manos al volante;
// · lancha de batea (bateeiro): caseta a popa, grúa con pluma, cable y gancho, sacos y cajas de mejillón y defensas;
// · ferri de pasaje: casco con franja del color de la naviera, salón con ventanas corridas, cubierta superior abierta
//   con barandillas, bancos y balsas salvavidas, puente con mástil, radar y luces, chimenea y bandera.
// Las piezas de cada barco se juntan por material (casi siempre 2-4 dibujos por barco); los del puerto siguen
// instanciados como antes, con el color del casco por barco. Con ?barcas=antes en la dirección (o window.__BARC2_OFF=true
// antes de cargar) salen los modelos de antes para comparar.
const BARC2={antes:/[?&]barcas=antes/.test(location.search)||!!window.__BARC2_OFF};window.__BARC2=BARC2;
// kit de piezas: geometrías sin índice con posición, normal y color por vértice, en listas por material
BARC2.kit=()=>{const L={fx:[],gl:[],hu:[],vi:[]},C=new THREE.Color(),LT=!!window.LITE;
 const prep=(g,col)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='color')g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();if(col!=null||!g.attributes.color){C.setHex(col??0xffffff);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3))}return g};
 const K={L,lt:LT,
  add:(g,col,lista='fx')=>{L[lista].push(prep(g,col));return g},
  caja:(w,h,d,x,y,z,col,ry=0,rz=0,rx=0,lista)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);return K.add(g,col,lista)},
  cil:(r1,r2,h,x,y,z,col,rx=0,rz=0,n=8,lista)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);g.translate(x,y,z);return K.add(g,col,lista)},
  tubo:(a,b,r,col,n=4,lista)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length();if(l<1e-6)return;const g=new THREE.CylinderGeometry(r,r,l,n,1,true);
   g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return K.add(g,col,lista)},
  esf:(r,x,y,z,col,sx=1,sy=1,sz=1,ws=7,hs=5,lista)=>{const g=new THREE.SphereGeometry(r,ws,hs);g.scale(sx,sy,sz);g.translate(x,y,z);return K.add(g,col,lista)},
  toro:(R,r,x,y,z,col,rx=0,ry=0,lista,n=12)=>{const g=new THREE.TorusGeometry(R,r,4,LT?Math.min(n,8):n);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);g.translate(x,y,z);return K.add(g,col,lista)},
  curva:(P,r,col,lista,seg=16)=>{const cu=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)));return K.add(new THREE.TubeGeometry(cu,LT?Math.ceil(seg*.6):seg,r,4,false),col,lista)},
  // las piezas de una lista juntas en una sola geometría
  junta:k=>L[k].length?BARC2.merge(L[k]):null};
 return K};
BARC2.merge=gs=>{if(typeof mergeGeometries==='function')return mergeGeometries(gs);
 let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),Co=new Float32Array(n*3);let o=0;
 for(const g of gs){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);Co.set(g.attributes.color.array,o);o+=g.attributes.position.count*3}
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(Co,3));return r};
// casco por cuadernas (BARC.casco) metido en el kit. Con o.variable la parte del color del casco va a la lista 'hu' en blanco
// (el color lo pone cada instancia) y el resto (obra viva, borda, franja) a 'fx' con su color.
BARC2.casco=(K,o)=>{const MK=0xff00ff,lt=K.lt?{NS:Math.max(12,Math.round((o.NS??18)*.6)),NU:Math.max(4,(o.NU??7)-2)}:{},cg=BARC.casco(Object.assign({},o,lt,o.variable?{col:MK}:{}));const sec=cg.userData.sec,L=o.L;
 const g=cg.toNonIndexed();const P=g.attributes.position.array,N=g.attributes.normal.array,Co=g.attributes.color.array;
 // las caras de BARC.casco miran hacia dentro (en barcas.js se dibujan por las dos caras): se les da la vuelta para que el
 // casco se vea bien con materiales de una cara, como los barcos instanciados del puerto
 let sd=0;for(let i=0;i<P.length;i+=3)sd+=N[i+2]*P[i+2];
 if(sd<0){for(let t=0;t<P.length;t+=9)for(const ar of[P,N,Co])for(let k=0;k<3;k++){const u=ar[t+3+k];ar[t+3+k]=ar[t+6+k];ar[t+6+k]=u}for(let i=0;i<N.length;i++)N[i]=-N[i]}
 const A={fx:[[],[],[]],hu:[[],[],[]]};
 for(let t=0;t<P.length;t+=9){let m=0;for(let k=0;k<3;k++){const i=t+k*3;if(Co[i]>.98&&Co[i+1]<.02&&Co[i+2]>.98)m++}const v=o.variable&&m>=1,d=v?A.hu:A.fx;
  for(let k=0;k<9;k++){d[0].push(P[t+k]);d[1].push(N[t+k]);d[2].push(v?1:Co[t+k])}}
 for(const k of['fx','hu']){const[p,n,c]=A[k];if(!p.length)continue;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));K.add(q,null,o.lista&&k==='fx'?o.lista:k)}
 const H={sec,L,x:t=>-L/2+t*L,top:t=>sec(t).top,w:t=>sec(t).w,cg};
 // media manga del casco a la altura y (fondo redondo o en V aproximado por el redondo)
 H.anchoA=(t,y)=>{const S=sec(t);const c=1-(y-S.kq)/(S.top-S.kq);return S.w*Math.sin(Math.acos(Math.max(-1,Math.min(1,c))))};
 return H};
// cubierta entre las dos bordas, de t0 a t1, 'baja' por debajo de la borda (o a la altura fija y)
BARC2.cubierta=(K,H,t0,t1,baja,col,o={})=>{const n=o.n??14,pos=[];
 const pt=(t,l)=>{const S=H.sec(t),y=o.y??S.top-baja,w=(o.y!=null?H.anchoA(t,y):S.w)*(o.dent??.975);return[H.x(t),y,w*l]};
 for(let i=0;i<n;i++){const ta=t0+(t1-t0)*i/n,tb=t0+(t1-t0)*(i+1)/n,a1=pt(ta,1),a2=pt(ta,-1),b1=pt(tb,1),b2=pt(tb,-1);pos.push(...a1,...b1,...a2,...a2,...b1,...b2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
 const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));
 return K.add(g,col,o.lista)};
// cara interior de la amurada (de la borda a la cubierta), para verla desde arriba aunque el material sea de una cara
BARC2.amurada=(K,H,t0,t1,baja,col,n=16)=>{const pos=[];
 for(const l of[-1,1])for(let i=0;i<n;i++){const ta=t0+(t1-t0)*i/n,tb=t0+(t1-t0)*(i+1)/n,Sa=H.sec(ta),Sb=H.sec(tb),wa=Sa.w*.985*l,wb=Sb.w*.985*l;
  const a=[H.x(ta),Sa.top,wa],b=[H.x(tb),Sb.top,wb],c=[H.x(ta),Sa.top-baja,wa*.99],d=[H.x(tb),Sb.top-baja,wb*.99];
  if(l>0)pos.push(...a,...b,...c,...c,...b,...d);else pos.push(...a,...c,...b,...c,...d,...b)}
 // espejo de popa por dentro
 {const S=H.sec(t0+.002),x=H.x(t0)+.0006,w=S.w*.97;pos.push(x,S.top,-w,x,S.top,w,x,S.top-baja,-w,x,S.top-baja,-w,x,S.top,w,x,S.top-baja,w)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return K.add(g,col)};
// regala (tapa de la borda) como tubo
BARC2.regala=(K,H,r,col,t0=0,t1=.995,sube=0,lista)=>{for(const l of[-1,1]){const P=[];for(let i=0;i<=20;i++){const t=t0+(t1-t0)*i/20,S=H.sec(t);P.push([H.x(t),S.top+sube,S.w*l*(sube?.94:1)])}K.curva(P,r,col,lista)}};
// barandilla de tubo con candeleros sobre la borda (o a una altura fija con o.y)
BARC2.baranda=(K,H,t0,t1,alto,r,col,nc=5,lista='gl')=>{for(const l of[-1,1]){const P=[];for(let i=0;i<=16;i++){const t=t0+(t1-t0)*i/16,S=H.sec(t);P.push([H.x(t),S.top+alto,S.w*l*.93])}
  K.curva(P,r,col,lista,20);for(let i=0;i<=nc;i++){const t=t0+(t1-t0)*i/nc,S=H.sec(t);K.tubo([H.x(t),S.top,S.w*l*.95],[H.x(t),S.top+alto,S.w*l*.93],r*.8,col,4,lista)}}};
// caseta con ventanas corridas: bloque, banda de cristal un poco más ancha y techo volado
BARC2.caseta=(K,x,y,w,h,d,col,o={})=>{const vc=o.vidrio??0x1d2c3a;K.caja(w,h,d,x,y+h/2,0,col);
 const vh=o.vh??h*.42,vy=y+h-(o.vtop??h*.12)-vh/2;K.caja(w+.0012,vh,d+.0012,x,vy,0,vc,0,0,0,'gl');
 // montantes de las ventanas
 const nm=K.lt?1:o.nm??Math.max(2,Math.round(w/(o.paso??.012)));for(let i=1;i<nm;i++){const xx=x-w/2+w*i/nm;for(const l of[-1,1])K.caja(.0012,vh,.0008,xx,vy,l*(d/2+.0009),col)}
 const nf=K.lt?1:Math.max(1,Math.round(d/(o.paso??.012)));for(let i=1;i<nf;i++){const zz=-d/2+d*i/nf;K.caja(.0008,vh,.0012,x+w/2+.0009,vy,zz,col);if(o.atras)K.caja(.0008,vh,.0012,x-w/2-.0009,vy,zz,col)}
 if(o.techo!==false)K.caja(w+(o.vuelo??.006),o.te??.0025,d+(o.vueloL??.005),x+(o.vuelo??.006)*.3,y+h+(o.te??.0025)/2,0,o.colT??col);
 return y+h+(o.te??.0025)};
BARC2.luces=(K,x,y,z,r=.0016)=>{K.esf(r,x,y,z,0xff3b2e,1,1,1,6,4,'gl');K.esf(r,x,y,-z,0x2ee06a,1,1,1,6,4,'gl')};
// defensas de neumático colgando de la borda
BARC2.defensas=(K,H,ts,r,col=0x16181b)=>{if(K.lt)return;for(const t of ts)for(const l of[-1,1]){const S=H.sec(t);K.toro(r,r*.45,H.x(t),S.top-r*1.6,(S.w+r*.45)*l,col,0,0,undefined,10)}};

// ======================= puerto: pesquero de arrastre, planeadora y remolcador =======================
// Devuelve {L,B,fx,hu} como el tipo() de ptoCrea: fx con color por vértice y hu (el casco) en blanco para el color de cada barco.
BARC2.arrastrero=()=>{const K=BARC2.kit(),L=.42,B=.1,BL=0xf2f1ec,VD=0x1d2c3a,NA=0xe0782f,AM=0xe8c02a,NE=0x26292c,GR=0x7c8288,RO=0x9a2b23,AZ=0x2b5fa8,VE=0x2f6a44;
 const H=BARC2.casco(K,{L,B,H:.031,D:.022,NS:18,NU:6,fondo:'redondo',popa:.78,arrufo:.02,arrufoPopa:.004,flot:0,anchoBanda:.0055,col:0,banda:BL,obra:RO,variable:true});
 const BJ=.011,DY=t=>H.top(t)-BJ;   // cubierta principal a 1 m por debajo de la borda
 BARC2.cubierta(K,H,.006,.74,BJ,0x5b636a);BARC2.amurada(K,H,.004,.74,BJ,0xd9d6cc);
 // castillo de proa
 const tC=.74,yC=H.top(tC)-.0025;BARC2.cubierta(K,H,tC,.992,.0025,0x5b636a);BARC2.amurada(K,H,tC,.99,.0025,0xd9d6cc,8);
 K.caja(.003,yC-DY(tC),H.w(tC)*1.9,H.x(tC),(yC+DY(tC))/2,0,BL);
 BARC2.regala(K,H,.0016,BL,0,.995);
 BARC2.baranda(K,H,.78,.99,.008,.0006,0xd9dde2,4,'fx');
 // habilitación con portillos y puente encima, adelantado al centro
 const xh=.05,yd=DY(.6);K.caja(.15,.027,.074,xh,yd+.0135,0,BL);
 for(const l of[-1,1])for(let i=0;i<4;i++)K.cil(.0028,.0028,.001,xh-.05+i*.03,yd+.016,l*.0375,VD,Math.PI/2,0,8,'gl');
 const ytp=BARC2.caseta(K,xh+.025,yd+.027,.085,.024,.066,BL,{vh:.011,vtop:.004,paso:.011,vuelo:.009,vueloL:.012,atras:true});
 K.caja(.01,.002,.08,xh+.072,yd+.027+.024*.62,0,BL);   // visera sobre las ventanas de proa
 // alerones del puente
 for(const l of[-1,1])K.caja(.022,.0025,.014,xh+.055,yd+.027,l*.043,BL);
 // mástil del puente: radar, antenas y luces
 const xm=xh+.01;K.cil(.0018,.0022,.05,xm,ytp+.025,0,BL);K.caja(.004,.003,.03,xm,ytp+.035,0,BL);K.caja(.028,.002,.004,xm+.002,ytp+.052,0,NE);K.cil(.0035,.0035,.004,xm,ytp+.048,0,NE);
 K.tubo([xm,ytp+.05,0],[xm,ytp+.07,0],.0008,BL);K.esf(.0018,xm,ytp+.071,0,0xfff6d8,1,1,1,6,4,'gl');
 for(const z of[-.012,.012])K.tubo([xm-.008,ytp,z],[xm-.01,ytp+.05,z],.0005,0xdedede);
 BARC2.luces(K,xm,ytp+.036,.015);
 K.caja(.012,.006,.01,xh-.025,ytp+.003,.02,BL);K.cil(.004,.004,.012,xh-.025,ytp+.002,-.02,BL,0,Math.PI/2,8);   // balsa salvavidas y caja
 K.toro(.006,.0016,xh+.074,yd+.014,0,NA,0,Math.PI/2);   // aro salvavidas en el frente
 // chimenea detrás del puente
 K.cil(.0055,.0065,.032,xh-.058,yd+.043,0,BL,0,0,10);K.cil(.0058,.0058,.006,xh-.058,yd+.056,0,NE,0,0,10);K.cil(.0058,.0058,.004,xh-.058,yd+.048,0,AZ,0,0,10);
 // palo de proa con pluma y luces
 const xp=H.x(.83),yp=H.top(.83)-.0025;K.cil(.0018,.0024,.085,xp,yp+.0425,0,BL);K.caja(.003,.002,.03,xp,yp+.06,0,BL);K.esf(.0017,xp,yp+.086,0,0xfff6d8,1,1,1,6,4,'gl');
 K.tubo([xp,yp+.01,0],[xp-.07,yp+.045,0],.0012,BL);
 if(!K.lt){K.tubo([xp,yp+.085,0],[xh+.08,ytp+.01,0],.00045,0x3a3f45);K.tubo([xp,yp+.085,0],[H.x(.99),H.top(.99),0],.00045,0x3a3f45)}
 // pórtico de popa con pastecas
 const xg=H.x(.03),yg=DY(.03),zg=H.w(.03)*.82;for(const l of[-1,1]){K.caja(.006,.072,.006,xg,yg+.036,l*zg,NA);K.tubo([xg,yg,l*zg],[xg+.03,yg+.002,l*zg*.92],.002,NA,6)}
 K.caja(.008,.007,zg*2+.006,xg,yg+.072,0,NA);for(const l of[-1,1]){K.cil(.004,.004,.002,xg-.004,yg+.064,l*zg*.55,GR,Math.PI/2);K.tubo([xg-.004,yg+.064,l*zg*.55],[xg+.01,yg+.012,l*zg*.5],.0004,0x30343a)}
 // puertas de arrastre colgadas a los lados del pórtico
 for(const l of[-1,1])K.caja(.026,.017,.0025,xg+.012,yg+.004,l*(H.w(.06)+.002),0x3c3f44);
 // tambor de red y red verde con corchos
 const xt=H.x(.17),yt=DY(.17)+.019;for(const l of[-1,1])K.caja(.012,.022,.003,xt,yt-.009,l*.031,GR);
 K.cil(.0165,.0165,.056,xt,yt,0,VE,Math.PI/2,0,14);K.cil(.019,.019,.002,xt,yt,.029,GR,Math.PI/2,0,14);K.cil(.019,.019,.002,xt,yt,-.029,GR,Math.PI/2,0,14);
 if(!K.lt)for(let i=0;i<10;i++){const a=i*.62+.3;K.esf(.0022,xt+Math.cos(a)*.0167,yt+Math.sin(a)*.0167,-.024+i*.0053,AM,1,1,1,4,3)}
 // maquinilla (chigre) con sus dos carreteles
 const xw=H.x(.31),yw=DY(.31);K.caja(.018,.012,.03,xw,yw+.006,0,GR);for(const l of[-1,1])K.cil(.007,.007,.014,xw,yw+.012,l*.024,AZ,Math.PI/2,0,10);
 if(!K.lt){K.tubo([xw,yw+.012,.024],[xg,yg+.06,zg*.55],.0004,0x30343a);K.tubo([xw,yw+.012,-.024],[xg,yg+.06,-zg*.55],.0004,0x30343a)}
 // cajas de pescado, boyas, escotilla y defensas
 const xc=H.x(.24);for(const[dx,dz,h]of[[0,.024,0],[0,.024,1],[.012,.024,0],[.012,-.026,0],[0,-.026,0]])K.caja(.0105,.006,.015,xc+dx,DY(.24)+.003+h*.006,dz,h?0x2f6fb0:0x3b82c4);
 K.esf(.0055,H.x(.4),DY(.4)+.005,.03,0xe85d1a,1,1,1,8,6);K.esf(.0055,H.x(.43),DY(.43)+.005,.022,0xe8c02a,1,1,1,8,6);
 K.caja(.024,.004,.026,H.x(.38),DY(.38)+.002,-.012,0x3b434b);
 BARC2.defensas(K,H,[.22,.4,.58],.0045);
 return{L,B,fx:BARC2.merge([...K.L.fx,...K.L.gl]),hu:K.junta('hu')}};
BARC2.planeadora=()=>{const K=BARC2.kit(),L=.22,B=.065,BL=0xf2f1ec,VD=0x1d2c3a,AM=0xe8c02a,NE=0x26292c,MA=0x9b7653;
 const H=BARC2.casco(K,{L,B,H:.019,D:.016,NS:16,NU:5,fondo:'redondo',popa:.72,arrufo:.013,arrufoPopa:.002,flot:0,anchoBanda:.0035,franja:0xf2f1ec,col:0,banda:0x2a2d31,obra:0x9a2b23,variable:true});
 const BJ=.006,DY=t=>H.top(t)-BJ;BARC2.cubierta(K,H,.006,.97,BJ,0x8f8a7e);BARC2.amurada(K,H,.004,.97,BJ,0xe9e6de);
 BARC2.regala(K,H,.0011,MA,0,.99);
 // caseta a popa con ventanas y techo
 const xk=H.x(.33),yd=DY(.33);const yt=BARC2.caseta(K,xk,yd,.05,.027,.044,BL,{vh:.01,vtop:.004,paso:.0105,vuelo:.008,vueloL:.008,atras:true});
 K.caja(.008,.0012,.05,xk+.027,yd+.027*.6,0,BL);
 K.cil(.0012,.0014,.04,xk-.008,yt+.02,0,BL);K.caja(.002,.002,.016,xk-.008,yt+.03,0,BL);K.esf(.0014,xk-.008,yt+.041,0,0xfff6d8,1,1,1,6,4,'gl');
 K.tubo([xk+.01,yt,.012],[xk+.008,yt+.03,.012],.0004,0xdedede);BARC2.luces(K,xk+.022,yd+.02,.0228,.0012);
 K.toro(.0042,.0011,xk-.026,yd+.015,0,0xe0782f,0,Math.PI/2);
 // halador amarillo a estribor, a proa de la caseta
 const xh=H.x(.55),yh=DY(.55);K.cil(.0022,.0022,.016,xh,yh+.008,-.022,AM,0,0,8);K.cil(.0055,.0055,.005,xh,yh+.017,-.022,AM,0,0,12);K.caja(.008,.004,.006,xh,yh+.012,-.017,NE);
 // red con corchos, nasas y boyas
 K.esf(.011,H.x(.7),DY(.7)+.002,.006,0x2f6a44,1.2,.28,1,8,5);if(!K.lt)for(let i=0;i<6;i++)K.esf(.0016,H.x(.66)+i*.006,DY(.7)+.004,.0,0xe0782f,1,1,1,4,3);
 for(const[t,z]of[[.12,.014],[.12,-.012],[.18,.014]]){const x=H.x(t),y=DY(t);K.cil(.0055,.0055,.01,x,y+.005,z,0x3a3d42,0,0,7);K.cil(.0056,.0056,.0012,x,y+.01,z,0x16181b,0,0,7)}
 K.esf(.004,H.x(.86),DY(.86)+.004,-.008,0xe85d1a,1,1,1,8,6);K.cil(.0005,.0005,.02,H.x(.86),DY(.86)+.012,-.008,NE);K.caja(.0001+.006,.004,.0004,H.x(.86)+.003,DY(.86)+.02,-.008,0xe85d1a);
 K.cil(.0011,.0014,.014,H.x(.985),H.top(.985)+.004,0,MA);   // roda
 BARC2.defensas(K,H,[.3,.55],.003);
 return{L,B,fx:BARC2.merge([...K.L.fx,...K.L.gl]),hu:K.junta('hu')}};
BARC2.remolcador=()=>{const K=BARC2.kit(),L=.36,B=.12,BL=0xf2f1ec,VD=0x1d2c3a,NE=0x1e2023,AM=0xe8c02a,GR=0x6f767d;
 const H=BARC2.casco(K,{L,B,H:.028,D:.026,NS:18,NU:6,fondo:'redondo',popa:.86,arrufo:.016,arrufoPopa:.002,flot:0,anchoBanda:.005,col:0,banda:0xf2f1ec,obra:0x7a2620,variable:true});
 const BJ=.008,DY=t=>H.top(t)-BJ;BARC2.cubierta(K,H,.006,.98,BJ,0x5b636a);BARC2.amurada(K,H,.004,.98,BJ,0xd9d6cc);
 // defensa de goma corrida por la borda y defensa grande en la proa
 {for(const l of[-1,1]){const P=[];for(let i=0;i<=22;i++){const t=.01+.975*i/22,S=H.sec(t);P.push([H.x(t),S.top-.007,S.w*l+.003*l])}K.curva(P,.0042,NE,'fx',30)}
  K.toro(.012,.006,H.x(.995),H.top(.995)-.01,0,NE,0,Math.PI/2,undefined,14);K.cil(.008,.008,H.w(.03)*1.8,H.x(.0)-.003,H.top(0)-.008,0,NE,Math.PI/2,0,10)}
 // superestructura y puente acristalado con alerones
 const xs=H.x(.58),yd=DY(.58);K.caja(.13,.03,.09,xs-.01,yd+.015,0,BL);
 for(const l of[-1,1])for(let i=0;i<4;i++)K.caja(.008,.006,.001,xs-.06+i*.03,yd+.02,l*.0455,VD,0,0,0,'gl');
 const yp=BARC2.caseta(K,xs+.02,yd+.03,.07,.026,.074,BL,{vh:.014,vtop:.003,paso:.0105,vuelo:.008,vueloL:.008,atras:true});
 for(const l of[-1,1])K.caja(.03,.0025,.018,xs+.03,yd+.03,l*.05,BL);
 K.cil(.002,.0024,.045,xs+.02,yp+.022,0,BL);K.caja(.004,.003,.034,xs+.02,yp+.032,0,BL);K.caja(.03,.002,.004,xs+.022,yp+.046,0,NE);K.esf(.0018,xs+.02,yp+.047,0,0xfff6d8,1,1,1,6,4,'gl');
 BARC2.luces(K,xs+.02,yp+.03,.017);K.cil(.004,.004,.003,xs,yp+.002,.022,0xf6f6f2,0,0,10);K.cil(.004,.004,.003,xs,yp+.002,-.022,0xf6f6f2,0,0,10);
 // dos chimeneas con franja
 for(const l of[-1,1]){const x=xs-.07,y=yd+.03;K.caja(.016,.036,.012,x,y+.018-.006,l*.026,BL);K.caja(.0165,.008,.0125,x,y+.022,l*.026,0xc8302a);K.caja(.0165,.004,.0125,x,y+.0285,l*.026,NE)}
 // gancho y chigre de remolque, bitas
 const xg=H.x(.22),yg=DY(.22);K.caja(.022,.016,.05,xg,yg+.008,0,GR);K.cil(.009,.009,.034,xg,yg+.016,0,0x2b5fa8,Math.PI/2,0,12);K.cil(.011,.011,.002,xg,yg+.016,.018,GR,Math.PI/2,0,12);K.cil(.011,.011,.002,xg,yg+.016,-.018,GR,Math.PI/2,0,12);
 K.caja(.006,.028,.006,H.x(.1),DY(.1)+.014,0,AM);K.caja(.006,.004,.05,H.x(.1),DY(.1)+.028,0,AM);
 for(const t of[.05,.9])for(const l of[-1,1]){const S=H.sec(t);K.cil(.0026,.0026,.008,H.x(t),DY(t)+.004,l*S.w*.6,NE,0,0,8)}
 K.toro(.012,.0012,xg,yg+.002,0,0xc9c4b5,Math.PI/2,0);   // estacha adujada
 BARC2.baranda(K,H,.02,.4,.008,.0006,0xd9dde2,6,'fx');
 BARC2.defensas(K,H,[.25,.45],.0055);
 return{L,B,fx:BARC2.merge([...K.L.fx,...K.L.gl]),hu:K.junta('hu')}};
// cambia los tipos del puerto (T.arr, T.pla, T.rem) por los nuevos; si algo falla se quedan los de antes
BARC2.puerto=T=>{if(BARC2.antes||typeof BARC==='undefined')return;
 for(const[k,f]of[['arr',BARC2.arrastrero],['pla',BARC2.planeadora],['rem',BARC2.remolcador]]){try{const r=f();if(r.fx&&r.hu&&r.L===T[k].L&&r.B===T[k].B)T[k]=r}catch(e){console.warn('barcos2 '+k,e)}}
 BARC2.puertoOk=1};

// ======================= lancha deportiva (jugador, motoras, aparcadas y Náutico) =======================
// Misma medida y orientación que la de antes (eslora .2 en x, proa hacia +x, flotación en y≈0). Todo en malla única por material.
BARC2.lancha=(piloto,estela)=>{const g=new THREE.Group(),K=BARC2.kit(),L=.196,B=.074,BL=0xf3f3f0,NV=0x172b4d,NV2=0x263e63,GS=0x858d94,GC=0xaab0b4,IN=0xd4d8db,AC=0xc9ced4,NE=0x15191f;
 const H=BARC2.casco(K,{L,B,H:.0165,D:.016,NS:22,NU:7,fondo:'v',popa:.86,arrufo:.0095,arrufoPopa:.0008,flot:-.0035,anchoBanda:.0042,franja:NV,col:BL,banda:BL,obra:NV});
 const BJ=.0065,DY=t=>H.top(t)-BJ;
 BARC2.cubierta(K,H,.03,.7,BJ,0xbfc4c8);BARC2.amurada(K,H,.025,.7,BJ,IN);
 // cubierta de proa (cuddy) y solárium
 const tP=.68;BARC2.cubierta(K,H,tP,.99,.0012,BL);K.caja(.0025,BJ-.0012,H.w(tP)*1.86,H.x(tP),DY(tP)+(BJ-.0012)/2,0,BL);
 K.caja(.03,.003,.036,H.x(.78),H.top(.78)+.0005,0,GC);K.caja(.03,.0008,.037,H.x(.78),H.top(.78)+.0021,0,NV2);
 // regala y púlpito de acero
 BARC2.regala(K,H,.0012,0xe6e8ea,.02,.99);
 BARC2.baranda(K,H,.74,.985,.0065,.0005,AC,4,'gl');
 // cornamusas y luces de navegación
 for(const t of[.07,.93])for(const l of[-1,1]){const S=H.sec(t);K.caja(.004,.0012,.0012,H.x(t),S.top+.0007,l*S.w*.86,AC,0,0,0,'gl')}
 {const t=.86,S=H.sec(t);K.caja(.004,.0022,.0012,H.x(t),S.top-.0025,S.w+.0004,0x2ee06a,0,0,0,'gl');K.caja(.004,.0022,.0012,H.x(t),S.top-.0025,-S.w-.0004,0xff3b2e,0,0,0,'gl')}
 // consola central con parabrisas curvo y aro
 const xc=.016,yc=DY(.6);K.caja(.024,.016,.03,xc,yc+.008,0,NV2);K.caja(.006,.014,.03,xc+.014,yc+.007,0,NV2,0,-.35);
 K.caja(.012,.0012,.022,xc+.008,yc+.0175,0,NE,0,-.5,0,'gl');   // pantalla
 K.toro(.0042,.0008,xc+.002,yc+.019,0,NE,0,Math.PI/2,'gl');K.cil(.0006,.0006,.004,xc+.002,yc+.017,0,AC,0,-.6,5,'gl');
 {const cv=new THREE.CylinderGeometry(.026,.03,.013,14,1,true,-Math.PI*.27,Math.PI*.54);cv.rotateY(Math.PI/2);cv.rotateZ(.32);cv.translate(xc-.006,yc+.022,0);K.add(cv,0x9fb6c8,'vi')}
 {const P=[];for(let i=0;i<=10;i++){const a=-Math.PI*.27+Math.PI*.54*i/10;P.push([xc-.006+Math.cos(a)*.028+.002,yc+.029,Math.sin(a)*.028])}K.curva(P,.0007,AC,'gl',16)}
 // asiento con respaldo (puesto de mando) y banco de popa con cojines
 const xa=-.012;K.caja(.016,.006,.028,xa,yc+.009,0,GS);K.caja(.004,.014,.028,xa-.008,yc+.018,0,GC,0,.12);K.caja(.012,.007,.02,xa,yc+.003,0,BL);
 const xb=H.x(.1);K.caja(.018,.007,H.w(.1)*1.7,xb,DY(.1)+.0035,0,BL);K.caja(.016,.003,H.w(.1)*1.62,xb+.001,DY(.1)+.0085,0,GS);K.caja(.004,.01,H.w(.1)*1.62,xb-.008,DY(.1)+.012,0,GC);
 // plataforma de baño y escalerilla
 K.caja(.014,.0016,H.w(0)*1.7,H.x(0)-.007,-.0005,0,0xd8cbb0);for(let i=0;i<3;i++)K.caja(.0012,.0007,.007,H.x(0)-.012,-.002-i*.003,.012,AC,0,0,0,'gl');
 // fueraborda con capota, pie y hélice
 const xo=H.x(0)-.006;K.caja(.006,.004,.014,xo+.004,H.top(0)-.003,0,NE);K.esf(.0072,xo-.002,.017,0,NV,1.05,1.25,.85,10,8);K.caja(.012,.003,.012,xo-.002,.009,0,NE);
 K.caja(.005,.022,.0035,xo-.003,-.003,0,0x55595f,0,0,0,'gl');K.cil(.0018,.0018,.006,xo-.002,-.013,0,0x55595f,0,Math.PI/2,6,'gl');
 for(let i=0;i<3;i++){const a=i*2.094;K.caja(.0006,.006,.0022,xo-.0055,-.013+Math.cos(a)*.0025,Math.sin(a)*.0025,0x55595f,a,0,0,'gl')}
 // antena y luz de fondeo a popa
 K.cil(.0011,.0011,.004,H.x(.07),H.top(.07)+.002,.026,BL);K.tubo([H.x(.07),H.top(.07)+.004,.026],[H.x(.07)-.002,H.top(.07)+.048,.024],.0006,0xe6e8ea,4,'gl');
 K.tubo([H.x(.05),H.top(.05),-.024],[H.x(.05),H.top(.05)+.026,-.024],.0006,AC,4,'gl');K.esf(.0014,H.x(.05),H.top(.05)+.027,-.024,0xfff6d8,1,1,1,6,4,'gl');
 // patrón sentado al volante
 if(piloto&&BARC.figura){const fig=BARC.figura(BARC.mat,0xd8402e);fig.scale.setScalar(1.9);fig.position.set(xa-.002,yc+.012,0);fig.userData.tor.rotation.z=-.08;g.add(fig);
  fig.updateMatrixWorld(true);BARC.brazos(fig,[.0095,.0035,.0022],[.0095,.0035,-.0022])}
 const mC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.04,side:THREE.DoubleSide}),mF=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.04}),
  mG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.55}),mV=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.45,roughness:.1,side:THREE.DoubleSide,depthWrite:false});
 const casco=BARC2.merge(K.L.fx.splice(0,1));
 for(const[geo,m]of[[casco,mC],[K.junta('fx'),mF],[K.junta('gl'),mG],[K.junta('vi'),mV]])if(geo){geo.computeBoundingSphere();const q=new THREE.Mesh(geo,m);q.castShadow=m!==mV;g.add(q)}
 if(estela){const est=new THREE.Mesh(new THREE.PlaneGeometry(.3,.12),new THREE.MeshBasicMaterial({map:ESTELA_TEX,transparent:true,depthWrite:false,opacity:.7}));est.rotation.x=-Math.PI/2;est.position.set(-.25,-.016,0);g.add(est);g.userData.est=est}
 g.traverse(o=>{if(o.isMesh&&o!==g.userData.est)o.castShadow=true});
 g.userData.lancha=1;g.updateMatrixWorld(true);return g};

// ======================= lancha de batea (bateeiro) =======================
BARC2.batea=col=>{const g=new THREE.Group(),K=BARC2.kit(),L=.2,B=.074,BL=0xf2f1ec,AM=0xe8c02a,NE=0x1e2023,GR=0x7c8288;
 const H=BARC2.casco(K,{L,B,H:.017,D:.016,NS:20,NU:7,fondo:'v',popa:.84,arrufo:.011,arrufoPopa:.001,flot:-.004,anchoBanda:.0045,col,banda:BL,obra:0x3a2b2b});
 const BJ=.0075,DY=t=>H.top(t)-BJ;BARC2.cubierta(K,H,.02,.95,BJ,0x8d939a);BARC2.amurada(K,H,.015,.95,BJ,0xe6e3da);BARC2.regala(K,H,.0016,0xe6e8ea,0,.99);
 // caseta a popa
 const xk=H.x(.17),yd=DY(.17);const yt=BARC2.caseta(K,xk,yd,.034,.022,.044,BL,{vh:.0085,vtop:.0035,paso:.011,vuelo:.006,vueloL:.006,atras:true});
 K.cil(.001,.0012,.03,xk-.006,yt+.015,0,BL);K.esf(.0013,xk-.006,yt+.031,0,0xfff6d8,1,1,1,6,4,'gl');BARC2.luces(K,xk+.016,yd+.016,.023,.0012);
 // grúa: columna, pluma, cable y gancho
 const xg=H.x(.47),yg=DY(.47);K.cil(.0045,.0055,.026,xg,yg+.013,0,AM,0,0,10);K.caja(.012,.006,.012,xg,yg+.028,0,AM);
 const pA=[xg,yg+.029,0],pB=[xg+.07,yg+.06,.006];K.tubo(pA,pB,.0022,AM,6);K.tubo([xg,yg+.022,0],[xg+.025,yg+.04,.002],.0016,0x55595f,6);
 K.tubo(pB,[pB[0],yg+.022,pB[2]],.00045,NE);K.caja(.004,.005,.003,pB[0],yg+.02,pB[2],NE);
 // sacos (cuerdas) de mejillón y cajas
 for(let i=0;i<7;i++){const t=.62+i*.04,z=((i*37)%5-2)*.009;K.esf(.0055,H.x(t),DY(t)+.004,z,0x1d1f26,1.4,.75,1,7,5)}
 for(const[t,z,c]of[[.32,.018,0x3a5fa8],[.32,-.018,0x3a5fa8],[.36,.018,0xe8572e],[.36,-.018,0x3a5fa8]])K.caja(.014,.008,.02,H.x(t),DY(t)+.004,z,c);
 K.caja(.03,.012,.026,H.x(.82),DY(.82)+.006,0,0x2a6f7a);   // tolva de la clasificadora
 BARC2.defensas(K,H,[.3,.55,.78],.004);
 // fueraborda de trabajo
 const xo=H.x(0)-.004;K.caja(.011,.016,.012,xo,.022,0,NE);K.caja(.004,.026,.004,xo-.002,.002,0,0x55595f,0,0,0,'gl');
 const mC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide}),mF=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65}),mG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.5});
 const casco=BARC2.merge(K.L.fx.splice(0,1));
 for(const[geo,m]of[[casco,mC],[K.junta('fx'),mF],[K.junta('gl'),mG]])if(geo){const q=new THREE.Mesh(geo,m);q.castShadow=true;g.add(q)}
 const est=new THREE.Mesh(new THREE.PlaneGeometry(.3,.12),new THREE.MeshBasicMaterial({map:ESTELA_TEX,transparent:true,depthWrite:false,opacity:.7}));est.rotation.x=-Math.PI/2;est.position.set(-.24,-.016,0);g.add(est);g.userData.est=est;
 return g};

// ======================= ferri de pasaje (Cíes, Cangas y Moaña) =======================
// La cubierta de proa queda a .036 (donde se pone el protagonista al subir) y libre de x=L*.17 hacia proa.
BARC2.ferry=(L,col)=>{const g=new THREE.Group(),K=BARC2.kit(),B=L*.29,BL=0xf6f6f2,VD=0x1c2a3c,AC=0xd9dde2,NE=0x1e2023;
 const H=BARC2.casco(K,{L,B,H:.034,D:.02,NS:24,NU:7,fondo:'redondo',popa:.86,arrufo:.009,arrufoPopa:.001,flot:-.004,anchoBanda:.006,franja:col,col:BL,banda:BL,obra:0x1c2433});
 const BJ=.002,DY=t=>H.top(t)-BJ;BARC2.cubierta(K,H,.01,.97,BJ,0x9aa1a8);
 BARC2.baranda(K,H,.6,.975,.011,.0007,AC,7,'gl');BARC2.baranda(K,H,.01,.12,.011,.0007,AC,3,'gl');
 // salón principal con ventanas corridas
 const x0=-L*.36,x1=L*.16,yd=DY(.5),w=x1-x0,dS=B*.84;
 const ys=BARC2.caseta(K,(x0+x1)/2,yd,w,.03,dS,BL,{vh:.013,vtop:.007,paso:.014,vuelo:.008,vueloL:.004,atras:true,colT:0xe9eaea});
 K.caja(.004,.017,dS*.98,x1+.004,yd+.012,0,BL,0,.35);   // frente inclinado
 K.caja(w*.99,.004,dS+.0014,(x0+x1)/2,yd+.0035,0,col);  // franja de color bajo las ventanas
 // cubierta superior abierta: barandilla, bancos y balsas
 const xu0=x0+.01,xu1=x1-.01,zu=dS/2-.002;
 for(const l of[-1,1]){K.tubo([xu0,ys+.009,l*zu],[xu1,ys+.009,l*zu],.0006,AC,4,'gl');for(let x=xu0;x<=xu1+1e-4;x+=(xu1-xu0)/8)K.tubo([x,ys,l*zu],[x,ys+.009,l*zu],.0005,AC,4,'gl')}
 K.tubo([xu0,ys+.009,-zu],[xu0,ys+.009,zu],.0006,AC,4,'gl');
 for(let k=0;k<4;k++){const x=x0+.03+k*(w*.13);for(const l of[-1,1])K.caja(.016,.004,.006,x,ys+.003,l*dS*.3,0x2b5fa8)}
 for(const l of[-1,1])for(const x of[x0+.02,x0+.045]){K.cil(.0045,.0045,.013,x,ys+.0045,l*dS*.44,BL,0,Math.PI/2,8)}
 for(const l of[-1,1])K.toro(.0055,.0014,x0+.075,yd+.022,l*(dS/2+.001),0xe0782f);
 // puente a proa de la cubierta superior, mástil, radar y luces
 const xp=x1-L*.07,yp=BARC2.caseta(K,xp,ys,L*.1,.02,B*.6,BL,{vh:.009,vtop:.003,paso:.011,vuelo:.005,vueloL:.004,atras:true});
 for(const l of[-1,1])K.caja(.012,.002,B*.14,xp+.004,ys+.019,l*B*.36,BL);
 K.cil(.0018,.0022,.04,xp-.01,yp+.02,0,BL);K.caja(.004,.003,.026,xp-.01,yp+.028,0,BL);K.caja(.026,.002,.004,xp-.008,yp+.041,0,NE);K.esf(.0017,xp-.01,yp+.042,0,0xfff6d8,1,1,1,6,4,'gl');
 BARC2.luces(K,xp-.01,yp+.026,.013,.0015);
 // chimenea con el color de la naviera y bandera a popa
 K.caja(.024,.03,.016,x0+w*.3,ys+.013,0,col);K.caja(.0245,.006,.0165,x0+w*.3,ys+.026,0,NE);
 K.tubo([H.x(.015),H.top(.015),0],[H.x(.015),H.top(.015)+.034,0],.0006,AC,4,'gl');
 K.caja(.0006,.008,.014,H.x(.015),H.top(.015)+.03,-.007,0xc8102e);K.caja(.0007,.004,.014,H.x(.015),H.top(.015)+.03,-.007,0xffc400);
 // amarras y bitas a proa
 for(const l of[-1,1]){const t=.9,S=H.sec(t);K.cil(.0022,.0022,.006,H.x(t),DY(t)+.003,l*S.w*.5,NE,0,0,8)}
 K.caja(.01,.003,.012,H.x(.95),DY(.95)+.0015,0,0x55595f);
 const mC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,side:THREE.DoubleSide}),mF=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),mG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.45});
 const casco=BARC2.merge(K.L.fx.splice(0,1));
 for(const[geo,m]of[[casco,mC],[K.junta('fx'),mF],[K.junta('gl'),mG]])if(geo){const q=new THREE.Mesh(geo,m);q.castShadow=true;g.add(q)}
 const est=new THREE.Mesh(new THREE.PlaneGeometry(L*1.8,L*.7),new THREE.MeshBasicMaterial({map:ESTELA_TEX,transparent:true,depthWrite:false,opacity:.85}));est.rotation.x=-Math.PI/2;est.position.set(-L*1.2,-.012,0);g.add(est);g.userData.est=est;
 return g};
// los nombres de siempre: con ?barcas=antes, los modelos de antes
function mkLanchaM(piloto,estela){if(BARC2.antes)return mkLanchaM_v1(piloto,estela);try{return BARC2.lancha(piloto,estela)}catch(e){console.warn('barcos2 lancha',e);return mkLanchaM_v1(piloto,estela)}}
function mkLancha(col){if(BARC2.antes)return mkLancha_v1(col);try{return BARC2.batea(col)}catch(e){console.warn('barcos2 batea',e);return mkLancha_v1(col)}}
function barcoLinea(L,col){if(BARC2.antes)return barcoLinea_v1(L,col);try{return BARC2.ferry(L,col)}catch(e){console.warn('barcos2 ferry',e);return barcoLinea_v1(L,col)}}
// ---------- fin de barcos2.js
