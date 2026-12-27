// ---------- Gran Vía de Venezuela a España (gvsur.js)
// Las seis manzanas de la Gran Vía entre Venezuela y la Praza de España, casa a casa, con Street View (mayo-julio de 2026), la ortofoto
// del IGN y OpenStreetMap de referencia (geometría, texturas y rótulos propios). Usa gvenTaller (gvenfrente.js):
// · Oeste, de Venezuela a Bolivia: la esquina de torre redonda de sillería a rayas, la casa del mirador blanco con su remate, la de
//   pilastras y cuatro de piedra hasta la esquina de Bolivia (balaustrada y torrecilla). De Bolivia a Nicaragua: la larga de las dos
//   galerías blancas, la de terrazas con alero de teja y la rosada con el ático amarillo. De Nicaragua a la plaza: la de los balcones
//   y la nueva de las lamas grises a tresbolillo.
// · Este, de Venezuela a Bolivia: la gris de paños azulados y balcones redondos en la esquina, las dos gemelas de piedra con mirador, la
//   clara de los arcos, la de los balcones curvos blancos y la esquina de granito tostado. De Bolivia a Nicaragua: la casa oscura de la
//   balaustrada, la de hormigón en zigzag, la de cintas, la de terrazas hondas y la rosada del mirador en esquina. De Nicaragua a
//   Pizarro: las dos de alero de teja y la de los balcones con la esquina redonda.
// · Parterres con begonias junto a los bordillos.
// Las caras de Bolivia y de Nicaragua siguen siendo las de bolivia.js y nicaragua.js; de ellas solo se quitan los paños que daban aquí.
// ?gvsur=0 (o window.__GVS_OFF=true) deja lo de antes; estado en window.__GVS.
const GVS={hecha:0,t:0,err:null,oc:0};window.__GVS=GVS;
try{if(new URLSearchParams(location.search).get('gvsur')==='0')window.__GVS_OFF=true}catch(e){}
// frentes [principio, final]: al oeste de sur a norte y al este de norte a sur; punto a s del principio y d hacia dentro de la manzana
const GVS_L={O1:[[94.735,26.883],[95.118,26.01]],O2:[[94.33,27.832],[94.652,27.12]],O3:[[94,28.545],[94.228,28.04]],E1:[[95.847,26.219],[95.458,27.08]],E2:[[95.297,27.324],[94.977,28.098]],E3:[[94.879,28.283],[94.672,28.745]]};
function gvsP(k,s,d=0){const[p,q]=GVS_L[k],l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,z=(q[1]-p[1])/l;return[p[0]+x*s+z*d,p[1]+z*s-x*d]}
const gvsLon=k=>{const[p,q]=GVS_L[k];return Math.hypot(q[0]-p[0],q[1]-p[1])};
const GVS_V=[94.885,25.936],GVS_W=[96.02,26.272],GVS_S=[93.862,28.51],GVS_Z_=[94.86,28.925];   // finales de las caras de Venezuela (oeste y este), del callejón del suroeste y de Pizarro
const GVS_Z=gvenZona([...['O1','O2','O3','E1','E2'].map(k=>[gvsP(k,.002,-.045),gvsP(k,gvsLon(k)-.002,-.045),gvsP(k,gvsLon(k)-.001,.15),gvsP(k,.001,.15)]),
 [gvsP('O1',.78),[95.15,25.95],[95.092,25.937],[94.899,25.89],[94.85,26.07],gvsP('O1',.78,.15)],[gvsP('E1',.235,.15),[95.975,26.4],[96.03,26.229],[95.83,26.18],gvsP('E1',.235)],
 [GVS_S,[94,28.547],gvsP('O3',.194),gvsP('O3',.194,.15)],[gvsP('E3',.002,-.045),gvsP('E3',.505,-.045),[94.706,28.82],GVS_Z_,[94.93,28.8],gvsP('E3',.16,.15),gvsP('E3',.001,.15)]],
 [[1],[1],[1],[1],[1],[1,2,3],[3,4],[1,2],[1,2,3]],GVS);
function gvsChk(){if(window.__GVS_OFF||GVS.hecha)return;const ahora=performance.now();if(ahora-GVS.t<900)return;GVS.t=ahora;if(!GVU.hecha&&!window.__GVU_OFF)return;if(typeof MAPA==='undefined'||!MAPA)return;
 // después de las fachadas de Bolivia y Nicaragua, si van a salir
 if((GVS.esp=(GVS.esp||0)+1)<45&&!window.LITE&&((typeof NIC!=='undefined'&&!window.__NIC_OFF&&!NIC.err&&!NIC.F.GV)||(typeof BOV!=='undefined'&&!window.__BOV_OFF&&!BOV.err&&!BOV.F)))return;
 for(const k in GVS_L)for(const f of[.05,.95]){const p=gvsP(k,gvsLon(k)*f,-.05);if(sueloRap(p[0],p[1])==null)return}GVS.hecha=1;try{gvsCeldas()}catch(e){GVS.err='celdas '+e}setTimeout(()=>{try{gvsCrea()}catch(e){console.warn('gvsur',e);GVS.err=String(e)+' '+String(e.stack).slice(0,600)}},1700)}
setInterval(()=>{try{gvsChk()}catch(e){}},2000);
// los paños de Gran Vía de nicaragua.js (van en su propio grupo) y los dos de bolivia.js
// el choque sigue a las fachadas nuevas: acera por delante y macizo por detrás
function gvsCeldas(){if(!MI)return;const p0=.4/MAPA.res;let a=0,b=0;for(const k in GVS_L){const L=gvsLon(k);for(let s=.012;s<L-.012;s+=p0)for(let d=-.05;d<.06;d+=p0){if(d>-.012&&d<.004)continue;const p=gvsP(k,s,d),i=Math.round((p[0]-MAPA.ox)*MAPA.res),j=Math.round((p[1]-MAPA.oy)*MAPA.res);if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const q=(j*MAPA.w+i)*4,t=Math.round(MI[q]/40);if(d<0&&t===3){MI[q]=40;a++}else if(d>0&&t!==3&&t!==2){MI[q]=120;b++}}}GVS.celdas=[a,b]}
// los paños de vzfachadas.js que empiezan en esta esquina y siguen por Venezuela: se recortan donde acaba la casa
function gvsRecorta(){const g=scene.getObjectByName('vz_fachadas');if(!g||GVS.vz)return;GVS.vz=1;const C=[95.13,25.995],V=GVS_V,L=Math.hypot(V[0]-C[0],V[1]-C[1]),d=[(V[0]-C[0])/L,(V[1]-C[1])/L],p=new THREE.Vector3(),I=new THREE.Matrix4();let n=0;
 g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const P=o.geometry.attributes.position;if(!P)return;I.copy(o.matrixWorld).invert();let ch=false;for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const x=p.x-C[0],z=p.z-C[1],u=x*d[0]+z*d[1],w=-x*d[1]+z*d[0];if(u<-.12||u>L-.0005||w<-.06||w>.09)continue;p.x+=d[0]*(L-u);p.z+=d[1]*(L-u);p.applyMatrix4(I);P.setXYZ(i,p.x,p.y,p.z);ch=true;n++}if(ch){P.needsUpdate=true;o.geometry.computeBoundingSphere()}});GVS.nv=n}
function gvsAjenas(){gvsRecorta();const g=scene.getObjectByName('nicaragua_fachadas_GV');if(g&&g.parent){g.parent.remove(g);GVS.nic=1}
 if(typeof BOV==='undefined'||!BOV.F||GVS.bov)return;GVS.bov=1;const S=[[[95.296,27.323],[95.154,27.685]],[[95.507,26.918],[95.46,27.081]],[[95.342,27.299],[95.293,27.325]]];let n=0;
 for(const R of[BOV.F,BOV.G])R&&R.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const P=o.geometry.attributes.position,I=o.geometry.index,e=o.matrixWorld.elements,N=I?I.count:P.count;let ch=false;for(let t=0;t<N;t+=3){let x=0,z=0,y=-9;for(let j=0;j<3;j++){const v=I?I.getX(t+j):t+j,a=P.getX(v),b=P.getY(v),c=P.getZ(v);x+=(e[0]*a+e[4]*b+e[8]*c+e[12])/3;z+=(e[2]*a+e[6]*b+e[10]*c+e[14])/3;y=Math.max(y,e[1]*a+e[5]*b+e[9]*c+e[13])}
  if(!S.some(([p,q],i)=>{if(i===2&&R===BOV.F&&y>(sueloRap(x,z)??9)+.1)return false;const l=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,u=(x-p[0])*dx+(z-p[1])*dz,w=-(x-p[0])*dz+(z-p[1])*dx;return u>.003&&u<l-(i?.001:-.02)&&w>(R===BOV.F?-.075:-.03)&&w<.075&&(R===BOV.F||y>(sueloRap(x,z)??9)+.012)}))continue;
  if(I){const a=I.getX(t);I.setX(t+1,a);I.setX(t+2,a)}else for(let j=1;j<3;j++)P.setXYZ(t+j,P.getX(t),P.getY(t),P.getZ(t));ch=true;n++}if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true}});GVS.nb=n}
// tejados según la ortofoto: frente_principio de cada casa con teja y su tono
const GVS_T={O1_0:0xe0a070,'O1_0.271':0xe8a87a,'O1_0.395':0xc98474,'O1_0.528':0xd98a72,'O2_0.36':0xb98a74,'O3_0.194':0xc97a6c,'E1_0.235':0xc97468,'E1_0.36':0xd48a70,'E1_0.48':0xc9786a,'E1_0.715':0xe0a47c,E2_0:0xe2a078,'E2_0.57':0xd9a080,E3_0:0xd08a78,'E3_0.16':0xe0b8a8};
function gvsCrea(){const t0=performance.now(),G=new THREE.Group();G.name='gv_enfrente_s';GVS.G=G;const{K,hex,rn,alt,cara,plano,tapa,caja,azotea,borde,vol,monta,UP,DN,LT}=gvenTaller(47);
 const cajap=(...a)=>caja(...a,[.912,.41]),hacia=(p,q,r)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[p[0]+(q[0]-p[0])*r/l,p[1]+(q[1]-p[1])*r/l]};
 const bajos=(F,s0,s1,y,T,o)=>{const n=T.length;for(let i=0;i<n;i++)F.bajo(s0+(s1-s0)*i/n+.0018,s0+(s1-s0)*(i+1)/n-.0018,0,y,T[i],o)};
 const balaus=(F,s0,s1,y,o0,o1,h,m,c)=>{F.banda(s0,s1,y,y+h*.18,o0,o1,m,c);F.banda(s0,s1,y+h*.82,y+h,o0-.0005,o1+.0008,m,c);for(let s=s0+.001;s<s1-.002;s+=.0056)F.banda(s,s+.0024,y+h*.18,y+h*.82,o0+.0004,o1-.0004,'L',c)};
 const cierra=(P,yb,yt,c='M',k=0xcfc9bf)=>{for(let i=0;i+1<P.length;i++)plano(P[i],P[i+1],yb,yt,c,k)};
 const arco=(c,r,n0,n1)=>{const a0=Math.atan2(n0[1],n0[0]);let a1=Math.atan2(n1[1],n1[0]);while(a1-a0>Math.PI)a1-=2*Math.PI;while(a1-a0<-Math.PI)a1+=2*Math.PI;return[[c[0]+Math.cos(a0)*r,c[1]+Math.sin(a0)*r],{c,r,a0,a1},[c[0]+Math.cos(a1)*r,c[1]+Math.sin(a1)*r]]};
 const nor=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[-(q[1]-p[1])/l,(q[0]-p[0])/l]},NO=nor(...GVS_L.O1),NE=nor(...GVS_L.E1),NE3=nor(...GVS_L.E3);
 // cubierta y medianeras de una casa entre s0 y s1 del frente k (la fachada ya puesta)
 const caja4=(k,s0,s1,yb,yT,yr,c,m='M',n=4,d=.15)=>{const P=[gvsP(k,s0),gvsP(k,s1),gvsP(k,s1,d),gvsP(k,s0,d)],te=GVS_T[k+'_'+s0];tapa(P,yr);cierra([P[1],P[2],P[3],P[0]],yb,yT,m,c);if(te)teja(k,s0+.002,s1-.002,yr+.001,te);else azotea(P,yr,n);return P},
 // tejado a dos aguas de teja, detrás del pretil, con su chimenea
 teja=(k,s0,s1,y,c)=>{const q=(s,d,h)=>{const p=gvsP(k,s,d);return[p[0],y+h,p[1]]},K2=hex(c).map((v,i)=>v*[1.7,3.1,3.3][i]),l=(s1-s0)/.05;for(const[d0,d1]of[[.012,.08],[.15,.08]])K('T').q(q(s0,d0,0),q(s1,d0,0),q(s1,d1,.03),q(s0,d1,.03),UP,[[0,0],[l,0],[l,1.8],[0,1.8]],K2);for(const s of[s0,s1])K('M').q(q(s,.012,0),q(s,.08,.03),q(s,.15,0),q(s,.15,0),null,null,hex(0xcfc4b4));for(const f of[.25,.75]){const p=gvsP(k,s0+(s1-s0)*f,.1);cajap('M',0xb9a892,p[0],p[1],.01,.013,y+.01,y+.045)}};
 // llagas horizontales, pilastra y cornisa
 const rayas=(F,s0,s1,y0,y1,p,c)=>{for(let y=y0+p;y<y1-.001;y+=p)F.muro(s0,s1,y,y+.0009,'L',c,.0004)};
 const pil=(F,s,w,y0,y1,o,m,c)=>{const a=Math.max(.0002,s-w/2),b=Math.min(F.L-.0002,s+w/2);F.banda(a,b,y0,y1,0,o,m,c)};
 const corn=(F,s0,s1,y,o,m,c)=>{F.banda(s0,s1,y,y+.0045,0,o*.65,m,c);F.banda(s0,s1,y+.0045,y+.009,-.003,o,m,c)};
 // barandilla clara de barrotes finos, recta
 const barra=(F,s0,s1,y,v,c,h=.0245)=>{F.banda(s0,s1,y-.0045,y,0,v,'L',c);F.banda(s0,s1,y+h-.0018,y+h,v-.0016,v,'L',c);for(let s=s0;s<s1-.0008;s+=LT?.009:.0055)F.banda(s,s+.0009,y,y+h-.0018,v-.0012,v-.0003,'L',c);for(const s of[s0,s1-.0012])F.banda(s,s+.0012,y+h-.0018,y+h,0,v,'L',c)};
 // balcón en arco: centro en s, ancho w y vuelo f
 const curvo=(F,s,w,f,y,c,cl,h=.0245)=>{const r=(w*w/4+f*f)/(2*f),a=Math.asin(w/2/r),e0=F.X(s,0,0),e1=F.X(s,1,0),t=Math.atan2(e1[2]-e0[2],e1[0]-e0[0]),q=F.X(s,f-r,0),o=F.X(s,.0005,0),B=cara([[q[0]+Math.cos(t+a)*r,q[2]+Math.sin(t+a)*r],{c:[q[0],q[2]],r,a0:t+a,a1:t-a}]),R=borde(B);B.muro(0,B.L,y-.0055,y+.0005,'L',cl);
  for(let i=0;i+1<R.length;i++)for(const[k,u]of[[-.0055,DN],[.0005,UP]])K('L').q([R[i][0],y+k,R[i][1]],[R[i+1][0],y+k,R[i+1][1]],[o[0],y+k,o[2]],[o[0],y+k,o[2]],u,null,hex(k<0?c:cl));B.banda(0,B.L,y+h-.0018,y+h,-.0016,0,'L',cl);for(let u=0;u<B.L-.0008;u+=LT?.009:.0055)B.banda(u,u+.0009,y,y+h-.0018,-.0013,-.0004,'L',cl)};
 const bola=(p,y,r)=>{const g=new THREE.SphereGeometry(r,8,6);g.translate(p[0],y,p[2]);vol.push(g)};
 // alero de teja
 const alero=(F,s0,s1,y,o,c=0xffffff)=>{const R=[s0,s1],k=hex(c);K('T').q(F.X(R[0],o,y),F.X(R[1],o,y),F.X(R[1],-.02,y+.014),F.X(R[0],-.02,y+.014),UP,[[R[0]/.05,0],[R[1]/.05,0],[R[1]/.05,.8],[R[0]/.05,.8]],k);F.banda(s0,s1,y-.0035,y,0,o,'L',0x6e4a38)};

 // ================================================================ OESTE, de Venezuela a Bolivia
 const cor=[95.125,25.999],nV=nor([95.08,25.982],GVS_V);
 // ---- esquina de Venezuela: torre redonda a rayas, paño gris y entresuelo blanco del banco
 {const S=gvsP('O1',.78),r=.046,cc=[cor[0]-(NO[0]+nV[0])*r*.95,cor[1]-(NO[1]+nV[1])*r*.95],A=arco(cc,r,NO,nV),F=cara([S,A[0],A[1],A[2],GVS_V]),[yb,y0]=F.suelo(),c=0xc0b7a8,g=0xc3c5c4,L=F.T[0].l,s2=L+F.T[1].l,L2=F.L-s2,yE=y0+.1,y1=yE+.07,n=8,h=.077,yT=y1+n*h,mk=['L',0xe4e2dc,.0013,.0011];
  F.muro(0,F.L,yb,y1,'E',0xe8e5dc);F.muro(0,F.L,y1,yT+.018,'E',c);const pa=[[L*.56,L*.985],[s2+.002,s2+L2*.5]];for(const[a,b]of pa)F.banda(a,b,y1,yT,0,.0022,'E',g);
  for(const[a,b]of[[0,L*.555],[L*.99,s2+.0015],[s2+L2*.505,F.L]])rayas(F,a,b,y1,yT,LT?.0193:.0128,0x7f7565);
  for(let i=0;i<n;i++){const y=y1+i*h;for(const f of[.16,.40])F.hueco(L*f,.0165,y+.024,.03,0,mk);for(const f of[.67,.87])F.hueco(L*f,.027,y+.026,.027,i%3?0:6,mk,.0022);F.hueco((L+s2)/2,.021,y+.024,.03,0,mk);for(const f of[.12,.27,.41])F.hueco(s2+L2*f,.023,y+.026,.027,(i+1)%4?0:6,mk,.0022);for(const f of[.6,.75,.9])F.hueco(s2+L2*f,.0165,y+.024,.03,0,mk)}
  F.banda(0,F.L,y1-.004,y1+.001,0,.006,'L',0xd7d3c8);F.banda(0,F.L,yE-.004,yE+.001,0,.004,'L',0xcfcabd);F.banda(0,F.L,yT+.018,yT+.022,-.004,.006,'L',0x9a9080);
  for(let k=0;k<6;k++)F.hueco(L*(k+.5)/6,L/6*.78,yE+.012,.044,1,null);F.hueco((L+s2)/2,.026,yE+.012,.044,1,null);for(let k=0;k<7;k++)F.hueco(s2+L2*(k+.5)/7,L2/7*.78,yE+.012,.044,1,null);
  bajos(F,.003,L-.002,yE-.006,[2,0,0,5]);F.bajo(L+.004,s2-.004,0,yE-.006,0,.0026);bajos(F,s2+.003,F.L-.003,yE-.006,[0,0,2,4]);F.banda(0,F.L,yE-.02,yE-.006,0,.0045,'L',0x2f6fa8);
  const P=borde(F).concat([[94.85,26.07],gvsP('O1',.78,.15)]);tapa(P,yT+.008);cierra([GVS_V,[94.85,26.07],gvsP('O1',.78,.15),S],yb,yT+.018,'M',0xcac2b2);
  // cuerpo alto de la torre, y la pérgola blanca de la terraza
  {const r2=r*.93,B=arco(cc,r2,NO,nV),T=cara([[B[0][0]-NO[1]*.03,B[0][1]+NO[0]*.03],B[0],B[1],B[2],[B[2][0]+nV[1]*.03,B[2][1]-nV[0]*.03]]),y=yT+.008;T.muro(0,T.L,y,y+.055,'E',c);rayas(T,0,T.L,y,y+.055,.0128,0x7f7565);T.hueco(T.L/2,.024,y+.018,.028,0,mk);T.banda(0,T.L,y+.055,y+.059,-.003,.005,'L',0x9a9080);const R=borde(T);tapa(R.concat([cc]),y+.056);cierra([R[R.length-1],cc,R[0]],y,y+.055,'E',0xc9bfab)}
  for(let i=0;i<9;i++){const p=gvsP('O1',.80+i*.0125,.028);cajap('L',0xf2f1ec,p[0],p[1],.05,.0024,yT+.05,yT+.053)}for(const d of[.006,.05]){const a=gvsP('O1',.797,d),b=gvsP('O1',.905,d),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];cajap('L',0xf2f1ec,m[0],m[1],.0024,.108,yT+.047,yT+.05);for(const q of[a,m,b])cajap('L',0xf2f1ec,q[0],q[1],.0022,.0022,yT,yT+.048)}azotea([gvsP('O1',.8,.06),gvsP('O1',.9,.06),gvsP('O1',.9,.14),gvsP('O1',.8,.14)],yT+.008,4)}
 // ---- la del mirador blanco y las dos hileras de balcones, con remate
 {const a=.661,b=.78,F=cara([gvsP('O1',a),gvsP('O1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xc4b49e,cl=0xd7cab2,yE=y0+.105,y1=yE+.022,n=8,h=.0755,yT=y1+n*h,m0=L*.335,m1=L*.665;F.muro(0,L,yb,yT+.014,'G',c);F.banda(0,L,yE-.003,yE+.003,0,.007,'G',cl);
  F.banda(m0,m1,y1-.004,yT-.004,0,.0125,'G',cl);
  for(let i=0;i<n;i++){const y=y1+i*h;F.banda(m0-.001,m1+.001,y-.003,y+.002,0,.0155,'G',cl);F.muro(m0+.002,m1-.002,y+.004,y+h-.006,'L',0xeae8e1,.0128);for(let k=0;k<2;k++)F.hueco(m0+(m1-m0)*(k+.5)/2,(m1-m0)*.42,y+.026,.037,(i+k)%5===2?6:5,null,.0135);
   for(const f of[.165,.835]){F.hueco(L*f,.0175,y+.004,.049,3,['G',cl,.0022,.0018]);if(i)F.balcon(L*f-.0165,L*f+.0165,y+.002,.0125,0,0x8f8066);else balaus(F,L*f-.0165,L*f+.0165,y+.002,.006,.01,.02,'G',cl)}}
  corn(F,0,L,yT+.004,.012,'G',cl);balaus(F,.003,m0-.002,yT+.014,-.001,.003,.02,'G',cl);balaus(F,m1+.002,L-.003,yT+.014,-.001,.003,.02,'G',cl);
  F.banda(m0-.003,m1+.003,yT+.013,yT+.047,-.012,.0065,'G',c);F.hueco(L/2,.024,yT+.02,.022,4,null,.0066);F.banda(m0-.005,m1+.005,yT+.047,yT+.051,-.012,.01,'G',cl);for(const[f,H,r]of[[.36,.06,.003],[.5,.072,.0052],[.64,.06,.003]]){const p=F.X(L*f,-.002,0);bola(p,yT+H-.004,r);const g=new THREE.CylinderGeometry(r*.4,r*.8,H-.05,6);g.translate(p[0],yT+.051+(H-.055)/2,p[2]);vol.push(g)}
  bajos(F,.003,L-.003,yE-.006,[1,2,5]);for(const f of[.015,.34,.66,.985])pil(F,L*f,.006,yb,yE-.004,.005,'G',cl);caja4('O1',a,b,yb,yT+.014,yT+.006,0xc9c0ae)}
 // ---- la de las pilastras: tres huecos con persianas tostadas
 {const a=.528,b=.661,F=cara([gvsP('O1',a),gvsP('O1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xd0c0a8,cl=0xdfd1ba,yE=y0+.102,y1=yE+.012,n=7,h=.0745,yT=y1+n*h;F.muro(0,L,yb,yT+.012,'G',c);corn(F,0,L,yE-.002,.007,'G',cl);
  for(const f of[.02,.345,.655,.98])pil(F,L*f,.0085,y1,yT-.004,.005,'G',cl);
  for(let i=0;i<n;i++){const y=y1+i*h;for(const f of[.18,.5,.82]){F.hueco(L*f,f===.5?.024:.0195,y+.02,.038,(i*3+f*10|0)%4===1?6:0,['G',cl,.002,.0018]);if((i+(f*10|0))%4===1)F.banda(L*f-.0095,L*f+.0095,y+.034,y+.057,.0011,.0016,'L',0xa8713f);F.banda(L*f-.012,L*f+.012,y+.006,y+.014,0,.0022,'G',cl)}}
  corn(F,0,L,yT,.011,'G',cl);for(const f of[.1,.5,.9]){F.banda(L*f-.012,L*f+.012,yT+.009,yT+.03+(f===.5?.01:0),-.006,.004,'G',cl);bola(F.X(L*f,-.001,0),yT+.036+(f===.5?.01:0),.0034)}F.banda(0,L,yT+.009,yT+.02,-.005,.002,'G',c);
  bajos(F,.003,L-.003,yE-.006,[3,2,4]);caja4('O1',a,b,yb,yT+.012,yT+.005,0xc9c0ae)}
 // ---- la lisa de ventanas anchas, y la siguiente de tres huecos con balcones cortos
 {const a=.395,b=.528,F=cara([gvsP('O1',a),gvsP('O1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xd8c9b1,yE=y0+.1,y1=yE+.012,n=6,h=.0755,yT=y1+n*h;F.muro(0,L,yb,yT+.018,'G',c);F.banda(0,L,yE-.003,yE+.002,0,.005,'G',0xe8dbc3);for(let i=0;i<n;i++){const y=y1+i*h;for(const f of[.19,.5,.81])F.hueco(L*f,.0295,y+.022,.033,(i+(f*9|0))%3?5:6,['G',0xe8dbc3,.0016,.0016]);F.banda(0,L,y+.012,y+.0145,0,.0013,'G',0xc5b59d)}
  corn(F,0,L,yT+.014,.008,'G',0xe8dbc3);bajos(F,.003,L-.003,yE-.005,[5,2,1]);caja4('O1',a,b,yb,yT+.018,yT+.008,0xc9c0ae)}
 {const a=.271,b=.395,F=cara([gvsP('O1',a),gvsP('O1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xd2c2a9,cl=0xe3d5bd,yE=y0+.1,y1=yE+.01,n=7,h=.0735,yT=y1+n*h;F.muro(0,L,yb,yT+.014,'G',c);F.banda(0,L,yE-.003,yE+.002,0,.006,'G',cl);F.banda(L*.33,L*.67,y1+h-.004,yT-h*.3,0,.0075,'G',cl);
  for(let i=0;i<n;i++){const y=y1+i*h,v=i>0&&i<n-1?.0075:0;F.hueco(L*.5,.027,y+.02,.037,5,['G',cl,.0016,.0015],v);for(const f of[.165,.835]){F.hueco(L*f,.0185,y+.006,.049,3,['G',cl,.0018,.0016]);if(i)F.balcon(L*f-.015,L*f+.015,y+.004,.0095,0,0x9a8a6e)}}
  corn(F,0,L,yT+.006,.01,'G',cl);bajos(F,.003,L-.003,yE-.005,[4,2,3]);caja4('O1',a,b,yb,yT+.014,yT+.006,0xc9c0ae)}
 // ---- la del ático acristalado con el banco
 {const a=.152,b=.271,F=cara([gvsP('O1',a),gvsP('O1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xd6c6ac,cl=0xe5d8c0,yE=y0+.1,y1=yE+.01,n=6,h=.0735,yT=y1+n*h;F.muro(0,L,yb,yT+.008,'G',c);F.banda(0,L,yE-.003,yE+.002,0,.006,'G',cl);for(let i=0;i<n;i++){const y=y1+i*h;for(const f of[.18,.5,.82])F.hueco(L*f,.0215,y+.021,.034,i%4===2&&f===.5?6:0,['G',cl,.0018,.0017]);F.banda(0,L,y-.0015,y+.001,0,.0014,'G',cl)}
  corn(F,0,L,yT,.01,'G',cl);for(let k=0;k<5;k++)F.hueco(L*(k+.5)/5,L/5*.97,yT+.012,.036,1,null,-.006);F.banda(0,L,yT+.048,yT+.052,-.02,.003,'L',0x55524d);F.bajo(.004,L*.66,0,yE-.006,0);F.bajo(L*.68,L-.004,0,yE-.006,2);const P=[gvsP('O1',a),gvsP('O1',b),gvsP('O1',b,.15),gvsP('O1',a,.15)];tapa(P,yT+.05);cierra([P[1],P[2],P[3],P[0]],yb,yT+.05,'M',0xc9c0ae);azotea(P,yT+.05,3)}
 // ---- esquina de Bolivia: balaustrada en el tercero, cuerpo de esquina con torrecilla
 {const a=0,b=.152,F=cara([gvsP('O1',a),gvsP('O1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xdacab1,cl=0xe9dcc2,yE=y0+.098,n=6,h=.0735,yT=yE+n*h,e=L*.27;F.muro(0,L,yb,yT+.02,'G',c);F.banda(0,e,yb,yT+.03,0,.0065,'G',c);F.banda(0,L,yE-.004,yE+.002,.0,.0095,'G',cl);
  for(let i=0;i<n;i++){const y=yE+i*h;F.hueco(e*.5,.0205,y+.02,.036,0,['G',cl,.002,.0018],.0066);for(const f of[.4,.63,.86])F.hueco(L*f,.0205,y+.02,.036,(i*5+f*10|0)%6===1?6:0,['G',cl,.002,.0018])}
  for(const f of[.285,.515,.745,.975])pil(F,L*f,.0075,yE+.004,yE+(n-3)*h-.006,.0042,'G',cl);const yB=yE+(n-3)*h;F.banda(e,L,yB-.006,yB,0,.0135,'G',cl);balaus(F,e+.002,L-.003,yB,.008,.0125,.021,'G',cl);F.banda(0,e,yB-.005,yB,0,.011,'G',cl);
  F.banda(0,L,yT-h-.002,yT-h+.002,0,.0095,'G',cl);corn(F,0,L,yT+.012,.0125,'G',cl);for(const f of[.4,.63,.86])F.banda(L*f-.012,L*f+.012,yT+.021,yT+.034,-.004,.004,'G',cl);
  // torrecilla de la esquina
  {const y=yT+.02,T=cara([gvsP('O1',0,.045),gvsP('O1',0),gvsP('O1',e),gvsP('O1',e,.045),gvsP('O1',0,.045)]),R=[gvsP('O1',0,.045),gvsP('O1',0),gvsP('O1',e),gvsP('O1',e,.045)];T.muro(0,T.L,y,y+.056,'G',c);F.hueco(e/2,.021,y+.014,.03,0,['G',cl,.002,.0018],.0004);T.banda(0,T.L,y+.054,y+.06,-.003,.006,'G',cl);tapa(R,y+.058);for(const p of[R[1],R[2]])bola([p[0],0,p[1]],y+.066,.0045);const g=new THREE.TorusGeometry(.008,.0022,6,16,Math.PI);g.rotateY(Math.atan2(NO[0],NO[1]));const p=F.X(e/2,-.001,0);g.translate(p[0],y+.06,p[2]);vol.push(g)}
  bajos(F,.004,L-.003,yE-.008,[5,2,1,1]);caja4('O1',a,b,yb,yT+.02,yT+.012,0xccb591,'G')}

 // ================================================================ OESTE, de Bolivia a Nicaragua
 // ---- la larga de las dos galerías blancas
 {const a=.36,b=gvsLon('O2'),F=cara([gvsP('O2',a),gvsP('O2',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xd1bfa8,cl=0xe1d2bc,yE=y0+.098,n=6,h=.0735,yT=yE+n*h;F.muro(0,L,yb,yT+.012,'G',c);F.muro(0,L,yb,yE,'G',0xc4b6a1,.0005);F.banda(0,L,yE-.003,yE+.0015,0,.0045,'G',cl);const ga=[[.13,.325],[.565,.755]];
  for(let i=0;i<n;i++){const y=yE+i*h;for(const f of[.06,.395,.495,.83,.935])F.hueco(L*f,.0205,y+.024,.029,(i*7+f*20|0)%7===2?6:0,['G',cl,.0022,.0016]);for(const[p,q]of ga){const s0=L*p,s1=L*q,w=s1-s0;F.banda(s0,s1,y-.002,y+.026,0,.0135,'E',0xeeedea);F.banda(s0,s1,y+.026,y+h-.002,0,.0125,'L',0xe9e8e4);for(let k=0;k<3;k++)F.hueco(s0+w*(k+.5)/3,w/3*.95,y+.0265,.044,(i*2+k+(p>.4))%5===1?6:5,null,.0128)}}
  F.banda(0,L,yT+.012,yT+.016,-.004,.0075,'L',0x8c6a55);for(let k=0;k<8;k++){const p=gvsP('O2',a+L*(k+.5)/8,.012);cajap('E',0xb4a393,p[0],p[1],.008,.008,yT+.012,yT+.027)}
  for(const f of[.06,.2,.3,.6,.72,.83])F.hueco(L*f,.026,y0+.034,.036,1,['G',cl,.002,.002],.0006);F.bajo(L*.41,L*.49,0,yE-.008,2,.0014);F.bajo(L*.88,L*.99,0,yE-.008,4,.0014);
  const P=caja4('O2',a,b,yb,yT+.012,yT+.004,0xc3aa8a,'G',6);{const R=cara([P[1],P[2]]),y=yT-h;for(const f of[.2,.5,.8])R.hueco(R.L*f,.0205,y+.026,.028,0,['G',cl,.0022,.0016],.0008);R.banda(0,R.L*.98,yT+.012,yT+.016,-.004,.0075,'L',0x8c6a55)}}
 // ---- la de las terrazas con el alero de teja
 {const a=.195,b=.36,F=cara([gvsP('O2',a),gvsP('O2',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xe4e0d8,yE=y0+.1,n=6,h=.0755,yT=yE+n*h,m=L*.5;F.muro(0,L,yb,yT,'E',c);F.banda(0,L,yE-.004,yE,0,.016,'L',0xcfcbc2);
  for(let i=0;i<n;i++){const y=yE+i*h,ab=i===n-1||i===n-3;F.banda(.002,m-.002,y,y+.026,0,.0165,'E',0xf0eeea);F.muro(.004,m-.004,y+.026,y+h-.006,'L',0xf1f0ec,.0128);for(let k=0;k<3;k++)F.hueco(m*(k+.5)/3,m/3*.95,y+.0265,.04,5,null,.0132);F.banda(.002,m-.002,y+h-.007,y+h-.0005,0,.0165,'E',0xe6e3dc);
   if(ab){F.muro(m+.002,L-.003,y,y+h-.006,'L',0x9c8f80,.0004);for(let k=0;k<2;k++)F.hueco(m+(L-m)*(k+.5)/2,.028,y+.004,.052,7,null,.0008);F.balcon(m+.002,L-.003,y+.001,.0165,1,0xd9d5cc)}else{F.banda(m+.002,L-.003,y,y+.026,0,.0165,'E',0xf0eeea);F.muro(m+.004,L-.005,y+.026,y+h-.006,'L',0xf1f0ec,.0128);for(let k=0;k<3;k++)F.hueco(m+(L-m)*(k+.5)/3,(L-m)/3*.93,y+.0265,.04,(i+k)%3?5:6,null,.0132)}F.banda(m+.002,L-.003,y+h-.007,y+h-.0005,0,.0165,'E',0xe6e3dc)}
  alero(F,0,L,yT+.004,.026);bajos(F,.003,L-.003,yE-.006,[3,2,4]);caja4('O2',a,b,yb,yT,yT,0xd5d0c6)}
 // ---- la rosada de la esquina de Nicaragua, con el ático amarillo
 {const b=.195,p1=[94.3165,27.839],p2=gvsP('O2',.036),F=cara([p1,p2,gvsP('O2',b)]),[yb,y0]=F.suelo(),s1=F.T[0].l,L=F.L-s1,c=0xddc6b8,cl=0xe3d8c6,yE=y0+.1,n=5,h=.0735,yT=yE+n*h;F.muro(0,F.L,yb,yE,'G',0xd8cdb9);F.muro(0,F.L,yE,yT+.01,'E',c);corn(F,0,F.L,yE-.005,.0095,'G',cl);
  for(const f of[.02,.27,.51,.75,.985])pil(F,s1+L*f,.0085,yE+.004,yT,.0052,'E',cl);for(let i=0;i<n;i++){const y=yE+.004+i*h;for(const f of[.395,.63,.87])F.hueco(s1+L*f,.0255,y+.018,.037,(i+(f*10|0))%4===1?6:5,['E',cl,.0016,.0014]);F.hueco(s1+L*.145,.0165,y+.006,.048,3,null);F.balcon(s1+L*.045,s1+L*.245,y+.003,.0115,1,0xcfc3b0);F.hueco(s1*.5,.022,y+.018,.037,0,['E',cl,.0016,.0014]);F.balcon(.002,s1-.003,y+.003,.009,1,0xcfc3b0);F.banda(s1+L*.27,F.L,y+.004,y+.012,0,.0026,'E',0xc09c88)}
  corn(F,0,F.L,yT+.006,.012,'E',cl);{const x=s1+L*.63;F.banda(x-.026,x+.026,yT+.014,yT+.036,-.005,.004,'E',c);F.banda(x-.017,x+.017,yT+.036,yT+.047,-.005,.004,'E',c);F.banda(x-.028,x+.028,yT+.034,yT+.037,-.005,.006,'E',cl);F.banda(x-.019,x+.019,yT+.047,yT+.05,-.005,.006,'E',cl);F.hueco(x,.02,yT+.018,.018,0,null,.0041)}
  const P=[...borde(F),gvsP('O2',b,.15),gvsP('O2',.0,.15)];tapa(P,yT+.01);cierra([gvsP('O2',b),gvsP('O2',b,.15),gvsP('O2',0,.15),p1],yb,yT+.01,'E',0xe1cec0);
  for(const[s0,s1_,d0,d1,H,k]of[[.03,.13,.024,.12,.05,0xe2bd72],[.045,.095,.03,.1,.092,0xe7c67f],[.13,.19,.03,.12,.05,0xdcd8ce]]){const T=cara([gvsP('O2',s0,d1),gvsP('O2',s0,d0),gvsP('O2',s1_,d0),gvsP('O2',s1_,d1),gvsP('O2',s0,d1)]),y=yT+.01,y2=Math.max(y,y+H-.045);T.muro(0,T.L,y,y+H,'E',k);T.banda(0,T.L,y+H-.003,y+H+.001,-.003,.004,'L',0xf3ecdc);for(let k2=0;k2<8;k2++)T.hueco(T.L*(k2+.5)/8,T.L/8*.62,y2+.012,.026,5,null);tapa([gvsP('O2',s0,d1),gvsP('O2',s0,d0),gvsP('O2',s1_,d0),gvsP('O2',s1_,d1)],y+H)}
  F.bajo(.004,s1-.002,0,yE-.008,2);bajos(F,s1+.004,F.L-.003,yE-.008,[4,1,3])}

 // ================================================================ OESTE, de Nicaragua a la plaza
 // ---- la de los balcones y los cuerpos de ventanas pareadas
 {const a=.194,b=gvsLon('O3'),F=cara([gvsP('O3',a),gvsP('O3',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xcdc6b5,cl=0xdcd6c6,yE=y0+.1,n=7,h=.0735,yT=yE+n*h,mk=['E',cl,.0015,.0013];F.muro(0,L,yb,yE,'G',0xc6beaf);F.muro(0,L,yE,yT+.008,'E',c);F.banda(0,L,yE-.004,yE+.001,0,.006,'L',cl);const q0=L*.475,q1=L*.745;F.banda(q0,q1,yE,yT+.012,0,.0095,'E',c);for(const s of[q0+.002,(q0+q1)/2,q1-.002])F.banda(s-.0022,s+.0022,yE,yT+.012,.0095,.012,'E',cl);
  for(let i=0;i<n;i++){const y=yE+i*h;for(const[f,w]of[[.065,.034],[.4,.034],[.825,.034]]){F.muro(L*f-w/2-.002,L*f+w/2+.002,y+.001,y+h-.006,'L',0xa79d8a,.0004);F.hueco(L*f,w*.86,y+.004,.05,3,null,.0008);F.banda(L*f-w/2-.004,L*f+w/2+.004,y+h-.006,y+h-.001,0,.004,'E',cl);barra(F,L*f-w/2-.004,L*f+w/2+.004,y+.002,.013,i%3===1?0xb98d72:0xe4e0d6)}
   for(const f of[.18,.3])F.hueco(L*f,.0235,y+.022,.031,(i+(f*10|0))%5===2?6:0,mk);for(let k=0;k<2;k++){const s=q0+(q1-q0)*(k+.5)/2;F.hueco(s,(q1-q0)*.42,y+.018,.036,(i+k)%4===3?6:5,null,.0098);F.banda(s-(q1-q0)*.21,s+(q1-q0)*.21,y+.002,y+.0165,.0095,.0108,'E',0xbfb8a7)}F.hueco(L*.945,.0205,y+.022,.031,i%4===1?6:0,mk)}
  F.banda(0,L,yT+.008,yT+.0125,-.004,.008,'L',0xb1a995);bajos(F,.004,L-.004,yE-.006,[1,1,2,4,5,5]);const P=caja4('O3',a,b,yb,yT+.008,yT+.004,0xccc5b6,'E',5);
  // pérgolas de los extremos
  for(const s of[.225,.525]){for(let i=0;i<6;i++){const p=gvsP('O3',s-.022+i*.009,.03);cajap('N',0,p[0],p[1],.05,.0016,yT+.046,yT+.0475)}for(const[x,d]of[[-.022,.006],[.023,.006],[-.022,.054],[.023,.054]]){const p=gvsP('O3',s+x,d);cajap('N',0,p[0],p[1],.0016,.0016,yT+.004,yT+.046)}}}
 // ---- la nueva de las lamas grises a tresbolillo, con la esquina en chaflán y la cara del callejón
 {const S=gvsP('O3',0),N=gvsP('O3',.194),p1=hacia(S,GVS_S,.024),p2=hacia(S,N,.024),F=cara([GVS_S,p1,p2,N]),[yb,y0]=F.suelo(),c=0xdedcd7,yE=y0+.112,n=6,h=.0745,yT=yE+n*h,L=F.L,a=F.T[0].l,b=a+F.T[1].l;F.muro(0,L,yb,yE,'L',0x2c2c2e,-.004);F.muro(0,L,yE,yT+.006,'E',c);F.banda(0,L,yE-.006,yE,-.004,.004,'L',0xcfcdc7);
  const cu=[[a,Math.round(a/.031),0],[L-b,Math.round((L-b)/.031),b]];
  for(let i=0;i<n;i++){const y=yE+i*h;F.banda(0,L,y,y+.0175,0,.0032,'E',0xe6e4df);for(const[l,m,s]of cu)for(let k=0;k<m;k++){const w=l/m,x=s+w*k;F.hueco(x+w*.5,w*.96,y+.0175,.054,(i+k)%4===1?6:5,null,.0004);const d=(i+k)%2?.06:.52;F.banda(x+w*d,x+w*(d+.4),y+.006,y+h+.004,.0032,.0092,'L',0x8f8680)}F.hueco((a+b)/2,(b-a)*.96,y+.0175,.054,1,null,.0004)}
  F.banda(0,L,yT+.004,yT+.01,-.004,.006,'E',0xe6e4df);{const R=borde(F,-.004);for(let i=0;i+1<R.length;i++)K('Z').q([R[i][0],yT+.01,R[i][1]],[R[i+1][0],yT+.01,R[i+1][1]],[R[i+1][0],yT+.034,R[i+1][1]],[R[i][0],yT+.034,R[i][1]],null)}
  for(let k=0;k<9;k++){const s=.012+(L-.024)*k/8;F.banda(s-.0045,s+.0045,yb,yE-.006,-.004,.0032,'L',k%2?0xb4aea8:0x1f1f21)}for(let k=0;k<8;k++)F.hueco(.012+(L-.024)*(k+.5)/8,(L-.024)/8*.72,y0+.012,.086,k===5?2:1,null,-.0036);
  const P=[...borde(F),gvsP('O3',.194,.15)];tapa(P,yT+.008);cierra([N,gvsP('O3',.194,.15),GVS_S],yb,yT+.006,'E',0xd6d3cc);{const T=[[.05,.03],[.05,.1],[.16,.1],[.16,.03]].map(q=>gvsP('O3',...q));for(let i=0;i<4;i++){plano(T[i],T[(i+1)%4],yT+.008,yT+.05,'E',0xcfcdc8);plano(T[(i+1)%4],T[i],yT+.008,yT+.05,'E',0xcfcdc8)}tapa(T,yT+.05)}}

 // ================================================================ ESTE, de Venezuela a Bolivia
 // ---- la gris de los paños azulados, con balcones redondos en la esquina
 {const C=[95.847,26.217],nW=nor(GVS_W,C),r=.034,cc=[C[0]-(nW[0]+NE[0])*r*.95,C[1]-(nW[1]+NE[1])*r*.95],A=arco(cc,r,nW,NE),F=cara([GVS_W,A[0],A[1],A[2],gvsP('E1',.235)]),[yb,y0]=F.suelo(),c=0xc6c2b9,cl=0xd6d3ca,az=0x98a0ab,L0=F.T[0].l,s1=L0+F.T[1].l,L=F.L-s1,yE=y0+.1,y1=yE+.066,n=6,h=.0755,yT=y1+n*h,mk=['L',0xe9e7e1,.0013,.0011];F.muro(0,F.L,yb,yE,'G',0xb8b1a4);F.muro(0,F.L,yE,yT+.022,'E',c);F.banda(0,F.L,y1-.005,y1+.001,0,.0115,'L',0xb5b1a8);
  const pa=[[L0*.36,L0*.9],[s1+L*.045,s1+L*.2],[s1+L*.26,s1+L*.44],[s1+L*.48,s1+L*.655]];for(const[a,b]of pa)F.muro(a,b,y1+.003,yT+.004,'E',az,.0007);for(const s of[L0*.34,s1+L*.02,s1+L*.23,s1+L*.46,s1+L*.68,s1+L*.98])pil(F,s,.008,y1,yT+.02,.0045,'E',cl);
  for(let i=0;i<n;i++){const y=y1+i*h;for(const f of[.47,.63,.79])F.hueco(L0*f,.0215,y+.021,.034,(i+(f*10|0))%4===2?6:0,mk,.0008);F.hueco(L0*.15,.021,y+.021,.034,0,mk);for(const[a,b]of pa.slice(1))F.hueco((a+b)/2,(b-a)*.93,y+.021,.034,(i+(a*30|0))%4===1?6:5,mk,.0008);F.hueco(s1+L*.83,.0215,y+.021,.034,0,mk);
   // balcón corrido que dobla la esquina
   const p=L0-.026,q=s1+.012;F.hueco((L0+s1)/2,(s1-L0)*.72,y+.003,.05,3,null);F.banda(p,q,y-.0055,y+.0005,0,.0175,'L',0xaeaaa1);F.banda(p,q,y+.0225,y+.0245,.0158,.0175,'L',0xe6e4de);for(let s=p;s<q;s+=LT?.009:.0055)F.banda(s,s+.0009,y,y+.0225,.0163,.0172,'L',0xe6e4de)}
  corn(F,0,F.L,yT+.018,.008,'E',cl);for(let k=0;k<4;k++)F.hueco(L0*(k+.5)/4,L0/4*.72,yE+.01,.04,1,null);for(let k=0;k<6;k++)F.hueco(s1+L*(k+.5)/6,L/6*.76,yE+.01,.04,1,null);
  bajos(F,.004,L0-.002,yE-.006,[4,5,5]);F.bajo(L0+.002,s1-.002,0,yE-.006,5,.0022);bajos(F,s1+.004,F.L-.003,yE-.006,[5,2,1,1,2]);F.banda(L0*.3,s1+L*.22,yE-.021,yE-.005,0,.005,'L',0x2d62b8);
  const bk=[gvsP('E1',.235,.15),[95.975,26.4]],P=[...borde(F),...bk];tapa(P,yT+.01);cierra([gvsP('E1',.235),...bk,GVS_W],yb,yT+.022,'E',0xc9c5bc);azotea([gvsP('E1',.04,.04),gvsP('E1',.22,.04),gvsP('E1',.22,.14),gvsP('E1',.05,.14)],yT+.01,5)}
 // ---- las dos gemelas de piedra tostada: mirador entre balcones
 for(const[a,b,T,fc]of[[.235,.36,[5,1],0x26389c],[.36,.48,[2,0],0xcf3a2c]]){const F=cara([gvsP('E1',a),gvsP('E1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xc0ae96,cl=0xd4c3aa,yE=y0+.112,y1=yE+.008,n=8,h=.0755,yT=y1+n*h,m0=L*.36,m1=L*.64;F.muro(0,L,yb,yT+.03,'G',c);F.banda(m0,m1,y1,yT+.034,0,.0125,'G',c);F.banda(0,L,yE-.005,yE+.001,0,.0165,'G',cl);
  for(let i=0;i<n;i++){const y=y1+i*h;F.hueco(L*.5,.0245,y+.02,.037,0,['G',cl,.0022,.0018],.0126);F.banda(m0-.001,m1+.001,y+.066,y+.0715,0,.0155,'G',cl);for(const f of[.18,.82]){F.hueco(L*f,.0185,y+.005,.05,3,['G',cl,.0018,.0016]);if(!i)balaus(F,L*f-.0215,L*f+.0195,y,.0105,.0155,.021,'G',cl);else F.balcon(L*f-.0215,L*f+.0195,y+.002,.0145,1,0x8d7a5e)}}
  corn(F,0,L,yT+.028,.0135,'G',cl);for(const f of[.12,.88])F.hueco(L*f,.021,yT+.006,.018,0,null);F.banda(m0-.004,m1+.004,yT+.034,yT+.058,-.008,.013,'G',c);F.banda(m0-.006,m1+.006,yT+.058,yT+.062,-.008,.0165,'G',cl);for(const f of[.03,.36,.64,.97]){const p=F.X(L*f,.003,0);bola(p,yT+(f>.3&&f<.7?.068:.044),.0038)}
  const m=L*.5;F.bajo(.005,m-.003,0,yE-.007,T[0]);F.bajo(m+.003,L-.005,0,yE-.007,T[1]);for(const s of[.003,m,L-.003])pil(F,s,.0062,yb,yE-.004,.0055,'G',cl);const sg=T[0]===2?[m+.003,L-.005]:[.005,L-.005];F.banda(sg[0],sg[1],yE-.032,yE-.007,.0055,.0085,'L',fc);F.banda(sg[0]+(sg[1]-sg[0])*.3,sg[0]+(sg[1]-sg[0])*.7,yE-.0225,yE-.0165,.0085,.009,'L',0xf6f5f1);caja4('E1',a,b,yb,yT+.03,yT+.02,0xc6bca8)}
 // ---- la clara de los arcos
 {const a=.48,b=.6,F=cara([gvsP('E1',a),gvsP('E1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xd9d4c7,cl=0xe6e2d7,yE=y0+.1,y1=yE+.006,n=8,h=.0745,yT=y1+n*h;F.muro(0,L,yb,yT+.012,'G',c);F.banda(0,L,yE-.004,yE+.001,0,.0075,'G',cl);for(const f of[.02,.345,.655,.98])pil(F,L*f,.007,y1+2*h,yT,.0045,'G',cl);
  for(let i=0;i<n;i++){const y=y1+i*h;for(const f of[.18,.5,.82]){if(!i){F.hueco(L*f,.0255,y+.008,.05,4,['G',cl,.0016,.0016]);F.balcon(L*f-.013,L*f+.013,y+.007,.004,1,0xcfcabc,0,.017)}else{F.hueco(L*f,.0185,y+.021,.035,(i*3+f*10|0)%7===3?6:0,['G',cl,.002,.0018]);F.banda(L*f-.011,L*f+.011,y+.007,y+.0165,0,.0022,'G',cl)}}}
  {const y=y1+h;F.banda(L*.22,L*.78,y-.003,y+.003,0,.0125,'G',cl);balaus(F,L*.225,L*.775,y+.003,.0075,.0115,.0165,'G',cl)}corn(F,0,L,yT+.004,.0115,'G',cl);F.banda(0,L,yT+.013,yT+.024,-.005,.002,'G',c);for(const f of[.18,.5,.82])F.banda(L*f-.012,L*f+.012,yT+.024,yT+.036,-.005,.004,'G',cl);
  F.bajo(.004,L*.64,0,yE-.006,1);F.bajo(L*.67,L-.004,0,yE-.006,2);F.banda(.004,L*.64,yE-.022,yE-.006,0,.005,'L',0xf1efea);F.banda(L*.3,L*.62,yE-.019,yE-.009,.005,.0055,'L',0xd2342c);caja4('E1',a,b,yb,yT+.012,yT+.006,0xd3cdbf)}
 // ---- la de los balcones curvos blancos
 {const a=.6,b=.715,F=cara([gvsP('E1',a),gvsP('E1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xcbc6ba,yE=y0+.1,y1=yE+.07,n=8,h=.076,yT=y1+n*h,m0=L*.34,m1=L*.66;F.muro(0,L,yb,yT,'E',c);for(const s of[m0,m1])F.banda(s-.0022,s+.0022,y1,yT+.006,0,.011,'E',0xdad6cb);F.banda(0,L,y1-.005,y1,0,.012,'E',0xd5d0c4);
  for(let i=0;i<n;i++){const y=y1+i*h;F.banda(m0+.0022,m1-.0022,y,y+.02,0,.006,'E',i%2?0x8f9aa8:0xd2cec4);F.hueco((m0+m1)/2,(m1-m0)*.86,y+.0205,.05,i%4===1?6:5,null,.0045);for(const f of[.165,.835]){F.muro(f<.5?.003:m1+.003,f<.5?m0-.003:L-.003,y,y+h-.006,'L',0xaaa294,.0004);F.hueco(L*f,.027,y+.003,.052,3,null,.0009);curvo(F,L*f,L*.325,.0175,y+.001,0x59636f,0xf0efeb)}}
  F.banda(0,L,yT,yT+.006,-.004,.014,'E',0xdad6cb);for(const f of[.27,.73])F.hueco(L*f,.04,yE+.012,.034,1,['L',0xb5b0a4,.0015,.0015]);F.banda(L*.24,L*.76,yE-.001,yE+.004,0,.002,'L',0xb79a5e);bajos(F,.003,L-.003,yE-.006,[5,2]);caja4('E1',a,b,yb,yT,yT+.002,0xcfcabd,'E')}
 // ---- esquina de Bolivia: granito tostado con balcones corridos en los dos extremos
 {const a=.715,b=gvsLon('E1'),F=cara([gvsP('E1',a),gvsP('E1',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xbcae99,cl=0xd1c3ad,yE=y0+.1,y1=yE+.066,n=7,h=.0745,yT=y1+n*h;F.muro(0,L,yb,y1,'G',0xc8bba6);F.muro(0,L,y1,yT+.016,'G',c);corn(F,0,L,y1-.007,.0105,'G',cl);const q0=L*.36,q1=L*.7;F.banda(q0,q1,y1,yT+.012,0,.0055,'G',c);
  for(let i=0;i<n;i++){const y=y1+i*h;for(const f of[.09,.25])F.hueco(L*f,.0205,y+.005,.049,(i+(f*20|0))%3?3:6,['G',cl,.0018,.0016]);for(const f of[.445,.615])F.hueco(L*f,.0245,y+.022,.033,(i+(f*10|0))%3===1?6:0,['G',cl,.0022,.0018],.0056);for(const f of[.785,.93])F.hueco(L*f,.0185,y+.005,.049,3,['G',cl,.0018,.0016]);F.balcon(.003,q0-.004,y+.002,.0135,1,0x8f7e62);F.balcon(q1+.004,L-.001,y+.002,.0135,1,0x8f7e62)}
  corn(F,0,L,yT+.008,.013,'G',cl);{const T=cara([gvsP('E1',a+q0,.02),gvsP('E1',a+q1,.02)]);T.muro(0,T.L,yT+.012,yT+.05,'G',c);for(const f of[.25,.5,.75])T.hueco(T.L*f,.018,yT+.02,.022,0,null);T.banda(0,T.L,yT+.05,yT+.054,-.05,.006,'G',cl);const P=[gvsP('E1',a+q0,.02),gvsP('E1',a+q1,.02),gvsP('E1',a+q1,.08),gvsP('E1',a+q0,.08)];cierra([P[1],P[2],P[3],P[0]],yT+.01,yT+.05,'G',c)}
  for(const f of[.09,.27,.45,.62,.8,.94])F.hueco(L*f,.028,yE+.014,.034,f<.3?0:1,['G',cl,.0018,.0018]);for(let k=0;k<6;k++){const s=.006+(L-.012)*k/6,w=(L-.012)/6;if(k<3){F.banda(s+.003,s+w-.003,yb,yE-.012,0,.002,'L',0x2f57a6);F.hueco(s+w/2,w*.74,y0+.006,.078,1,null,.0021)}else F.bajo(s+.003,s+w-.003,0,yE-.01,[2,5,1][k-3])}
  caja4('E1',a,b,yb,yT+.016,yT+.008,0xb09c7e,'G',5)}

 // ================================================================ ESTE, de Bolivia a Nicaragua
 // ---- la casa oscura de la balaustrada, con la cafetería
 {const a=0,b=.335,F=cara([gvsP('E2',a),gvsP('E2',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xa59c8d,cl=0xbab2a2,yE=y0+.1,n=6,h=.0735,yT=yE+n*h,m=L*.8;F.muro(0,L,yb,yT+.014,'G',c);F.banda(0,L,yE-.004,yE+.001,0,.006,'G',cl);const yB=yE+h;F.banda(0,L,yB-.005,yB,0,.01,'G',cl);balaus(F,.002,L*.38,yB,.0065,.011,.021,'G',cl);
  for(const f of[.03,.115,.2,.285,.37])pil(F,L*f,.0055,yB,yT,.0042,'G',cl);for(const f of[.42,.6,.78])pil(F,L*f,.007,yB,yT,.0045,'G',cl);
  for(let i=0;i<n;i++){const y=yE+i*h;for(const f of[.0725,.1575,.2425,.3275])if(i||(f*40|0)%2)F.hueco(L*f,.0195,y+.021,.034,(i+(f*20|0))%4===2?6:0,['G',cl,.0018,.0016]);for(const f of[.51,.69])F.hueco(L*f,.0245,y+.019,.037,(i+(f*10|0))%5===2?6:0,['G',cl,.002,.0018])}
  for(const f of[.51,.69])for(let i=1;i<n;i++)F.banda(L*f-.013,L*f+.013,yE+i*h+.005,yE+i*h+.0145,0,.002,'G',cl);
  F.banda(m,L,yB,yT+.09,0,.0065,'G',c);for(let i=0;i<n+1;i++){const y=yE+i*h;F.hueco((m+L)/2,.0245,y+.021,.034,i%3===1?6:0,['G',cl,.002,.0018],i?.0066:0);if(i)F.banda((m+L)/2-.016,(m+L)/2+.016,y+.0155,y+.0185,.0065,.0105,'G',cl)}corn(F,0,m,yT+.004,.0115,'G',cl);balaus(F,.004,m-.006,yT+.013,-.001,.0035,.021,'G',cl);F.banda(m-.002,L,yT+.088,yT+.094,-.03,.0105,'G',cl);
  for(const f of[.03,.2])F.banda(L*f-.008,L*f+.008,yT+.034,yT+.043,-.003,.004,'G',cl);{const p=[gvsP('E2',m),gvsP('E2',L),gvsP('E2',L,.06),gvsP('E2',m,.06)];cierra([p[1],p[2],p[3],p[0]],yT,yT+.09,'G',c);tapa(p,yT+.09)}
  bajos(F,.004,L*.38,yE-.007,[1,1,1]);bajos(F,L*.4,L-.004,yE-.007,[2,3,3,3]);F.banda(L*.55,L-.003,yE-.026,yE-.006,0,.009,'L',0x17171a);F.banda(L*.7,L*.84,yE-.02,yE-.012,.009,.0095,'L',0xf2efe6);F.banda(L*.41,L*.5,yE-.026,yE-.006,0,.006,'L',0x1c1a16);F.banda(L*.43,L*.48,yE-.019,yE-.013,.006,.0065,'L',0xd9b45a);
  {const H=cara([[95.342,27.2985],gvsP('E2',0)]);H.muro(0,H.L,yb,yE-.001,'G',c,.0008);H.bajo(.004,H.L-.004,0,yE-.007,1,.0026);H.banda(0,H.L,yE-.004,yE+.001,0,.006,'G',cl)}
  caja4('E2',a,b,yb,yT+.014,yT+.006,0x9a8d78,'G',5)}
 // ---- la de hormigón en zigzag
 {const a=.335,b=.46,l=b-a,F=cara([gvsP('E2',a),gvsP('E2',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xb9bdbe,yE=y0+.11,n=7,h=.079,yT=yE+n*h;F.muro(0,L,yb,yT,'L',0x5b5850,-.003);
  const Q=[[0,.004],[.22,.021],[.5,.007],[.78,.021],[1,.005]],R=[[0,.008],[.3,.018],[.55,.019],[.8,.006],[1,.016]],cam=q=>q.map(([f,o])=>gvsP('E2',a+l*f,-o));
  for(let i=0;i<n;i++){const pt=cam(i%2?R:Q),B=cara(pt),y=yE+i*h;B.muro(0,B.L,y,y+.037,'H',c);B.banda(0,B.L,y+.035,y+.038,-.003,.0012,'L',0xd2d5d5);for(let t=0;t<B.T.length;t++){const T=B.T[t],k=Math.max(1,Math.round(T.l/.02));for(let j=0;j<k;j++)B.hueco(T.s+T.l*(j+.5)/k,T.l/k*.96,y+.038,h-.041,(i+t)%5===2?6:5,null,-.0028)}
   for(const[yy,u]of[[y,DN],[y+.038,UP],[y+h-.003,DN]])for(let t=0;t+1<pt.length;t++){const p=gvsP('E2',a+l*(i%2?R:Q)[t][0],.003),q=gvsP('E2',a+l*(i%2?R:Q)[t+1][0],.003);K('L').q([pt[t][0],yy,pt[t][1]],[pt[t+1][0],yy,pt[t+1][1]],[q[0],yy,q[1]],[p[0],yy,p[1]],u,null,hex(0xa7abab))}
   for(const e of[0,pt.length-1]){const p=pt[e],q=gvsP('E2',a+l*(e?1:0),.003);plano(e?p:q,e?q:p,y,y+h-.003,'H',c)}}
  F.banda(0,L,yT-.002,yT+.004,-.004,.012,'L',0xc9cccb);for(let i=0;i<8;i++){const p=gvsP('E2',a+.008+i*(l-.016)/7,.03);cajap('L',0xd9dbda,p[0],p[1],.066,.0022,yT+.04,yT+.044)}for(const f of[.03,.97]){const p=gvsP('E2',a+l*f,0);cajap('L',0xd9dbda,p[0],p[1],.003,.003,yT,yT+.042)}{const p=gvsP('E2',a+l/2,0);cajap('L',0xd9dbda,p[0],p[1],.003,l*.97,yT+.038,yT+.041)}
  F.bajo(.004,L*.46,0,yE-.012,1);F.bajo(L*.52,L*.76,0,yE-.012,2,-.002);F.muro(L*.77,L-.002,yb,yE-.004,'L',0x4b2c22,.0005);F.banda(.004,L*.46,yE-.012,yE-.002,0,.006,'L',0x27449a);caja4('E2',a,b,yb,yT,yT,0xb4b3ae,'E')}
 // ---- la de cintas de ventanas con costados azul oscuro
 {const a=.46,b=.57,F=cara([gvsP('E2',a),gvsP('E2',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xbdb7ab,yE=y0+.11,n=7,h=.077,yT=yE+n*h;F.muro(0,L,yb,yT+.01,'E',c);for(const f of[.5,.012,.988])pil(F,L*f,.0055,yE,yT+.01,.0075,'E',0xcbc6bb);
  for(let i=0;i<n;i++){const y=yE+i*h;for(const[p,q]of[[.035,.475],[.525,.965]]){F.banda(L*p,L*q,y-.002,y+.024,0,.0085,'H',0xc6c1b6);F.muro(L*p,L*q,y+.026,y+h-.008,'L',0x39465a,.0006);F.hueco(L*(p+q)/2,L*(q-p)*.8,y+.027,.041,(i+(p>.4))%3===1?6:5,null,.001)}}
  F.banda(0,L,yT+.01,yT+.014,-.004,.0095,'E',0xcbc6bb);F.banda(0,L,yE-.007,yE-.002,0,.014,'L',0x837d72);bajos(F,.004,L-.004,yE-.01,[3,2]);caja4('E2',a,b,yb,yT+.01,yT+.004,0xc0b9ac)}
 // ---- la de las terrazas hondas
 {const a=.57,b=.68,F=cara([gvsP('E2',a),gvsP('E2',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xa89b8b,yE=y0+.105,n=7,h=.0765,yT=yE+n*h,m=L*.4;F.muro(0,L,yb,yT+.012,'G',c);F.banda(L-.006,L,yE,yT+.012,0,.013,'E',0xbcb0a0);F.banda(m-.003,m+.003,yE,yT+.012,0,.013,'E',0xbcb0a0);
  for(let i=0;i<n;i++){const y=yE+i*h;F.banda(.006,m-.004,y+.006,y+.02,0,.0025,'L',0x565b62);F.hueco((m+.002)/2,m*.78,y+.022,.036,i%3===1?6:5,['E',0xc4b8a8,.0014,.0014]);F.banda(m+.003,L-.006,y-.005,y,0,.0125,'E',0xc6b9aa);
   if(i<2){F.banda(m+.003,L-.006,y,y+.022,0,.0115,'L',0xeceae4);F.muro(m+.003,L-.006,y+.022,y+h-.005,'L',0xf0eee9,.0095);for(let k=0;k<3;k++)F.hueco(m+.003+(L-m-.009)*(k+.5)/3,(L-m-.009)/3*.95,y+.0225,.046,5,null,.0098)}else{F.muro(m+.003,L-.006,y,y+h-.005,'L',0x463e35,.0005);F.hueco(m+(L-m)*.32,.022,y+.004,.05,3,null,.001);F.hueco(m+(L-m)*.72,.022,y+.004,.05,3,null,.001);barra(F,m+.003,L-.006,y,.0125,0xd9d2c4)}}
  F.banda(0,L,yT+.01,yT+.015,-.004,.0165,'E',0xc6b9aa);bajos(F,.004,L-.004,yE-.008,[1,2]);caja4('E2',a,b,yb,yT+.012,yT+.004,0xb3a794)}
 // ---- esquina de Nicaragua: pilastras rosadas, petos de mármol gris y mirador en la esquina
 {const a=.68,b=gvsLon('E2'),nN=[.9405,.3398],Cq=gvsP('E2',b),F=cara([gvsP('E2',a),Cq]),[yb,y0]=F.suelo(),L=F.L,c=0xcbb3a8,cl=0xd9c5ba,mar=0x8b9097,yE=y0+.1,y1=yE+.062,n=6,h=.0705,yT=y1+n*h,s1=L-.046;F.muro(0,L,yb,y1,'G',0xc6b0a5);F.banda(0,L,y1,yT+.004,0,.0105,'E',c);F.banda(0,L,y1-.005,y1,0,.013,'L',0xa58f85);
  for(let i=0;i<n;i++){const y=y1+i*h;for(let k=0;k<3;k++){const s=s1*(k+.5)/3,w=s1/3*.74;F.banda(s-w/2,s+w/2,y,y+.0205,.0105,.0118,'L',mar);F.hueco(s,w,y+.0205,h-.0225,(i*2+k)%4===1?6:5,null,.0105)}}for(let k=0;k<4;k++)pil(F,Math.max(.004,s1*k/3),.0085,y1,yT+.008,.0145,'E',cl);
  // mirador: a, b fuera, c fuera por Nicaragua, d
  const e=[NE[0],NE[1]],nS=[-nN[1],nN[0]],A1=[Cq[0]-(gvsP('E2',1)[0]-gvsP('E2',0)[0])*.05,Cq[1]-(gvsP('E2',1)[1]-gvsP('E2',0)[1])*.05],D1=[Cq[0]+nN[0]*.05,Cq[1]+nN[1]*.05],B1=[A1[0]+e[0]*.024+(Cq[0]-A1[0])*.35,A1[1]+e[1]*.024+(Cq[1]-A1[1])*.35],C1=[D1[0]+nS[0]*.024+(Cq[0]-D1[0])*.35,D1[1]+nS[1]*.024+(Cq[1]-D1[1])*.35],pu=[(B1[0]+C1[0])/2+(e[0]+nS[0])*.0095,(B1[1]+C1[1])/2+(e[1]+nS[1])*.0095],M=cara([A1,B1,pu,C1,D1]);
  for(let i=0;i<n+1;i++){const y=y1+i*h;if(i<n){M.muro(0,M.L,y,y+.0225,'L',mar);M.banda(0,M.L,y+.0215,y+.024,-.002,.001,'L',0xb3b7bb);for(const T of M.T){const k=Math.max(1,Math.round(T.l/.019));for(let j=0;j<k;j++)M.hueco(T.s+T.l*(j+.5)/k,T.l/k*.96,y+.024,h-.026,(i+j)%5===2?6:0,null,-.0012)}}}
  {const R=borde(M);for(const[yy,u]of[[y1,DN],[yT+.004,UP]])for(let i=0;i+1<R.length;i++)K('L').q([R[i][0],yy,R[i][1]],[R[i+1][0],yy,R[i+1][1]],[Cq[0],yy,Cq[1]],[Cq[0],yy,Cq[1]],u,null,hex(0x8d8178));M.muro(0,M.L,yT-.001,yT+.012,'L',0x55585c);F.banda(0,L,yT+.004,yT+.012,-.004,.016,'L',0x55585c);tapa([...R,Cq],yT+.011)}
  // ático de cristal con marco oscuro
  {const T=cara([gvsP('E2',a+.004,.012),gvsP('E2',b-.012,.012)]);T.muro(0,T.L,yT+.008,yT+.046,'L',0x4c5055);for(let k=0;k<6;k++)T.hueco(T.L*(k+.5)/6,T.L/6*.93,yT+.01,.034,1,null);T.banda(0,T.L,yT+.046,yT+.05,-.09,.007,'L',0x5b5f64);const p=[gvsP('E2',a+.004,.012),gvsP('E2',b-.012,.012),gvsP('E2',b-.012,.1),gvsP('E2',a+.004,.1)];cierra([p[1],p[2],p[3],p[0]],yT+.006,yT+.046,'L',0x6b6f74);tapa(p,yT+.048)}
  for(let k=0;k<4;k++)F.hueco(L*(k+.5)/4,L/4*.62,yE+.01,.038,k?0:7,['L',0x8f7a70,.0016,.0016]);F.banda(L*.5,L*.98,yE-.006,yE+.004,0,.004,'L',0x23408f);bajos(F,.004,L-.004,yE-.008,[5,2,4]);caja4('E2',a,b,yb,yT+.004,yT+.004,0xcbb3a8,'E')}

 // ================================================================ ESTE, de Nicaragua a Pizarro
 // ---- las dos del alero de teja: la oscura de la esquina y la clara
 {const a=0,b=.16,F=cara([gvsP('E3',a),gvsP('E3',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xa59781,cl=0xbaad95,yE=y0+.098,n=6,h=.067,yT=yE+n*h,m0=L*.61,m1=L*.95;F.muro(0,L,yb,yT+.004,'G',c);F.banda(0,L,yE-.004,yE+.001,0,.006,'G',cl);F.banda(m0,m1,yE,yT+.016,0,.0125,'G',c);for(const f of[.025,.58])pil(F,L*f,.0065,yE,yT,.0045,'G',cl);
  for(let i=0;i<n;i++){const y=yE+i*h;for(const f of[.18,.42])F.hueco(L*f,.0205,y+.019,.032,(i+(f*10|0))%6===2?6:0,['G',cl,.0018,.0016]);F.hueco((m0+m1)/2,(m1-m0)*.68,y+.016,.037,5,['G',cl,.0018,.0016],.0126);F.banda(m0,m1,y-.0015,y+.002,.0125,.0145,'G',cl);F.banda(0,m0,y+h*.985-.002,y+h*.985,0,.003,'G',cl)}
  alero(F,0,m0,yT+.006,.011,0xb9a08c);alero(F,m0-.003,m1+.003,yT+.018,.0225);bajos(F,.004,L-.004,yE-.007,[4,2,5]);caja4('E3',a,b,yb,yT+.004,yT+.004,0x9a8767,'G')}
 {const a=.16,b=.305,F=cara([gvsP('E3',a),gvsP('E3',b)]),[yb,y0]=F.suelo(),L=F.L,c=0xd9d1bf,cl=0xdcd2bc,yE=y0+.098,n=6,h=.0715,yT=yE+n*h,m0=L*.05,m1=L*.43;F.muro(0,L,yb,yT+.004,'G',c);F.banda(0,L,yE-.004,yE+.001,0,.006,'G',cl);F.banda(m0,m1,yE,yT+.016,0,.0125,'G',c);
  for(let i=0;i<n;i++){const y=yE+i*h;F.hueco((m0+m1)/2,(m1-m0)*.68,y+.018,.039,5,['G',cl,.0018,.0016],.0126);F.banda(m0,m1,y-.0015,y+.002,.0125,.0145,'G',cl);F.banda(L*.5,L*.95,y+.02,y+.052,0,.001,'L',0xf0ede4);for(const f of[.595,.855])F.hueco(L*f,.0205,y+.02,.032,i%5===3?6:0,null,.0012);F.banda(L*.49,L*.96,y+.0165,y+.0195,0,.0035,'G',cl)}
  alero(F,m0-.003,m1+.003,yT+.018,.0225);alero(F,m1+.003,L,yT+.006,.011,0xd6c4b4);bajos(F,.004,L-.004,yE-.007,[2,1,3]);caja4('E3',a,b,yb,yT+.004,yT+.004,0xcabfa9)}
 // ---- la de los balcones con la esquina redonda a Pizarro
 {const n2=nor([94.715,28.83],GVS_Z_),r=.05,A0=gvsP('E3',.505),cc=[A0[0]-NE3[0]*r,A0[1]-NE3[1]*r],A=arco(cc,r,NE3,n2),F=cara([gvsP('E3',.305),A[0],A[1],A[2],[A[2][0]+n2[1]*.17,A[2][1]-n2[0]*.17]]),[yb,y0]=F.suelo(),L=F.T[0].l,s2=L+F.T[1].l,L2=F.L-s2,c=0xd3cfc4,cl=0xe2dfd6,yE=y0+.098,y1=yE+.066,n=6,h=.0765,yT=y1+n*h,mk=['E',cl,.0013,.0012];F.muro(0,F.L,yb,y1,'E',0xe0dbcd);F.muro(0,F.L,y1,yT+.02,'E',c);F.banda(0,F.L,y1-.006,y1,0,.009,'E',cl);F.banda(0,F.L,yE-.012,yE+.001,0,.007,'L',0x8b7b55);
  for(let i=0;i<n;i++){const y=y1+i*h;for(let k=0;k<3;k++)F.hueco(L+(s2-L)*(k+.5)/3,(s2-L)/3*.93,y+.021,.035,(i+k)%6===1?6:0,null,.0004);F.banda(L,s2,y+.0565,y+.0605,0,.0022,'E',cl);F.banda(L,s2,y+.0165,y+.0205,0,.0022,'E',cl);
   if(i<n-1){for(const[p,q]of[[.05,.49],[.51,.96]]){F.muro(L*p,L*q,y,y+h-.005,'L',0xb9b2a4,.0004);for(const f of[.27,.73])F.hueco(L*(p+(q-p)*f),.028,y+.004,.052,f<.5?3:5,null,.0008);barra(F,L*p,L*q,y+.001,.0195,0xeae8e0)}}else for(const f of[.14,.38,.62,.86])F.hueco(L*f,.03,y+.021,.035,5,mk);
   for(const f of[.12,.36,.6,.84])F.hueco(s2+L2*f,.0265,y+.021,.035,(i+(f*9|0))%4===1?6:0,mk)}
  for(const f of[.01,.245,.48,.72,.965])pil(F,s2+L2*f,.006,y1,yT+.01,.0045,'E',cl);corn(F,0,F.L,yT+.014,.0085,'E',cl);
  for(let k=0;k<4;k++)F.hueco(L*(k+.5)/4,L/4*.84,yE+.006,.046,1,null);F.hueco((L+s2)/2,(s2-L)*.8,yE+.004,.05,4,null,.0006);for(let k=0;k<4;k++)F.hueco(s2+L2*(k+.5)/4,L2/4*.8,yE+.006,.046,1,null);bajos(F,.004,L-.003,yE-.012,[2,1,4,1]);F.bajo(L+.006,s2-.006,0,yE-.012,1,.0032);bajos(F,s2+.004,F.L-.004,yE-.012,[4,1,5]);
  const fi=F.X(F.L-1e-6,0,0),bk=[[94.95,28.80],gvsP('E3',.305,.15)],P=[...borde(F),...bk];tapa(P,yT+.01);cierra([[fi[0],fi[2]],...bk,gvsP('E3',.305)],yb,yT+.02,'E',0xd3cec2);azotea([gvsP('E3',.33,.04),gvsP('E3',.5,.04),gvsP('E3',.5,.13),gvsP('E3',.33,.13)],yT+.01,5)}

 // ================================================================ parterres junto a los bordillos
 {const PL={mata:[],seto:[]},EL=.0082,ver=[0x8fa86a,0x7d9a5c,0xa3b57a,0x6f8c56],pt=(s,o,y)=>{const p=gvdEje(s,o);return[p[0],alt(p)+y,p[1]]};
  for(const[k,d,s0,s1]of[[0,-1,3.33,3.62],[0,-1,3.68,3.99],[0,-1,2.24,2.5],[0,-1,2.56,2.86],[3,1,3.36,3.66],[3,1,3.72,4.08],[3,1,2.24,2.5],[3,1,2.56,2.85]]){const n=Math.ceil((s1-s0)/.06),W=.023,b0=.009;
   for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,oa=gvdBorde(a,k)+d*b0,ob=gvdBorde(b,k)+d*b0;K('L').prisma([pt(a,oa,-.006),pt(b,ob,-.006),pt(b,ob+d*W,-.006),pt(a,oa+d*W,-.006)],[pt(a,oa,EL-.003),pt(b,ob,EL-.003),pt(b,ob+d*W,EL-.003),pt(a,oa+d*W,EL-.003)],hex(0x4a4430));for(const q of[0,W-.0022])K('G').prisma([pt(a,oa+d*q,-.006),pt(b,ob+d*q,-.006),pt(b,ob+d*(q+.0022),-.006),pt(a,oa+d*(q+.0022),-.006)],[pt(a,oa+d*q,EL),pt(b,ob+d*q,EL),pt(b,ob+d*(q+.0022),EL),pt(a,oa+d*(q+.0022),EL)],hex(0xaca79b))}
   for(const s of[s0,s1-.0022]){const o=gvdBorde(s,k)+d*b0,q=s+.0022;K('G').prisma([pt(s,o,-.006),pt(q,o,-.006),pt(q,o+d*W,-.006),pt(s,o+d*W,-.006)],[pt(s,o,EL),pt(q,o,EL),pt(q,o+d*W,EL),pt(s,o+d*W,EL)],hex(0xaca79b))}
   for(let i=0,n=Math.round((s1-s0)*(LT?70:260));i<n;i++){const s=s0+.01+(s1-s0-.02)*rn();if(Math.sin(s*31)<-.2)continue;const o=gvdBorde(s,k)+d*(b0+.004+(W-.008)*rn()),h=EL+.008+rn()*.007,e=.0016+rn()*.0012,A=pt(s,o,h);K('L').prisma([[A[0]-e,A[1],A[2]-e],[A[0]+e,A[1],A[2]-e],[A[0]+e,A[1],A[2]+e],[A[0]-e,A[1],A[2]+e]],[[A[0]-e*.5,A[1]+e*1.5,A[2]-e*.5],[A[0]+e*.5,A[1]+e*1.5,A[2]-e*.5],[A[0]+e*.5,A[1]+e*1.5,A[2]+e*.5],[A[0]-e*.5,A[1]+e*1.5,A[2]+e*.5]],hex(rn()<.7?0xd8243a:0xef6d84))}
   const m=Math.round((s1-s0)*(LT?80:185));for(let i=0;i<m;i++){const s=s0+.008+(s1-s0-.016)*rn(),p=pt(s,gvdBorde(s,k)+d*(b0+.005+(W-.01)*rn()),EL-.003);PL.mata.push([p[0],p[1],p[2],.6+rn()*.4,rn()*6,ver[i&3]])}}
  for(const k in PL)if(PL[k].length)pgvPone(G,k,PL[k])}
 gvsAjenas();monta(G,GVS,GVS_Z);{let v=0;const iv=setInterval(()=>{try{gvsAjenas()}catch(e){}if(++v>40)clearInterval(iv)},2000)}GVS.ms=Math.round(performance.now()-t0)}
// ---------- fin de gvsur.js
