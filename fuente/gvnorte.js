// ---------- Gran Vía al norte de Ecuador (gvnorte.js)
// De Ecuador hacia Urzáiz, las dos aceras, con Street View (mayo-agosto de 2026), la ortofoto del IGN y OpenStreetMap de referencia
// (geometría, texturas y rótulos propios). Usa las herramientas de gvenfrente.js (gvenTaller) y las plantas de pergolasgv.js:
// · Este, de sur a norte: nº 19-21, granito dorado con balaustradas, hornacina y frontón; nº 15-17, granito claro con dos torres con
//   templete y balcones corridos entre ellas; nº 13, bloque alto de terrazas con pérgola blanca arriba; nº 11, gris de ventanas corridas
//   y miradores; nº 9, la esquina de piedra con torreón.
// · Oeste: nº 20, casa de piedra oscura de cuatro plantas; nº 16-18, edificio de oficinas con los grandes paños de muro cortina y el
//   chaflán con medallón; la residencia blanca de ventanas cuadradas, con su jardín de senderos, la verja y la parada de bus.
// ?gvnorte=0 (o window.__GVNO_OFF=true) deja lo de antes; estado en window.__GVNO.
const GVNO={hecha:0,t:0,err:null,oc:0};window.__GVNO=GVNO;
try{if(new URLSearchParams(location.search).get('gvnorte')==='0')window.__GVNO_OFF=true}catch(e){}
// frentes del este (de norte a sur) y del oeste (de sur a norte), y el fondo de cada edificio hacia dentro de la manzana
const GVNO_E={G:[[96.697,24.203],[96.553,24.508]],H:[[96.790,23.982],[96.697,24.203]],I:[[96.975,23.565],[96.879,23.790]],J:[[97.068,23.350],[96.975,23.565]],L:[[97.165,23.125],[97.068,23.350]]},
 GVNO_O={M:[[95.862,24.309],[95.978,24.032]],N:[[95.978,24.032],[96.130,23.731]],O:[[96.085,23.425],[96.352,22.935]]};
const gvnoF=(p,d,s=1)=>[p[0]+.9603*d*s,p[1]+.2785*d*s];
const GVNO_Z=(()=>{const q=(a,b,d,s)=>[a,b,gvnoF(b,d,s),gvnoF(a,d,s)],E=GVNO_E,O=GVNO_O;return gvenZona([[[96.785,23.975],[96.548,24.512],gvnoF([96.548,24.512],.125),gvnoF([96.785,23.975],.135)],[[97.17,23.108],[96.874,23.795],gvnoF([96.874,23.795],.135),gvnoF([97.17,23.108],.13)],[[95.866,24.303],[96.134,23.722],gvnoF([96.134,23.722],.155,-1),gvnoF([95.866,24.303],.12,-1)],
  [[96.072,23.45],[96.36,22.92],[96.41,22.84],[96.42,22.95],[96.26,23.25],[96.16,23.47]]],[[0,1,2],[0,1,2],[0,1,2],[1]],GVNO)})();
function gvnoChk(){if(window.__GVNO_OFF||GVNO.hecha)return;const ahora=performance.now();if(ahora-GVNO.t<900)return;GVNO.t=ahora;if(!GVEN.hecha&&!window.__GVEN_OFF)return;const S=GVF_S[0];if(!window.__GVF_OFF&&!S.hecha&&(GVNO.esp=(GVNO.esp||0)+1)<30)return;
 for(const p of[[96.6,23.9],[97.0,23.2],[96.45,23.1]])if(sueloRap(p[0],p[1])==null)return;GVNO.hecha=1;setTimeout(()=>{try{gvnoCrea()}catch(e){console.warn('gvnorte',e);GVNO.err=String(e)+' '+String(e.stack).slice(0,600)}},1400)}
setInterval(()=>{try{gvnoChk()}catch(e){}},2000);
function gvnoCrea(){const t0=performance.now(),G=new THREE.Group();G.name='gv_enfrente_n';GVNO.G=G;const{K,hex,rn,alt,cara,plano,tapa,caja,azotea,borde,vol,monta,UP,DN,LT}=gvenTaller(47),HP=.075;
 // corta la esquina entre dos frentes: punto a r del vértice en cada lado
 const hacia=(p,q,r)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[p[0]+(q[0]-p[0])*r/l,p[1]+(q[1]-p[1])*r/l]};
 const bajos=(F,s0,s1,n,y,T,o)=>{for(let i=0;i<n;i++)F.bajo(s0+(s1-s0)*i/n+.0015,s0+(s1-s0)*(i+1)/n-.0015,0,y,T[i%T.length],o)};
 // balaustrada: pasamanos, zócalo y balaustres
 const balaus=(F,s0,s1,y,o0,o1,h,m,c)=>{F.banda(s0,s1,y,y+h*.18,o0,o1,m,c);F.banda(s0,s1,y+h*.82,y+h,o0-.0005,o1+.0008,m,c);for(let s=s0+.001;s<s1-.002;s+=.0056)F.banda(s,s+.0024,y+h*.18,y+h*.82,o0+.0004,o1-.0004,'L',c)};
 const cierra=(P,yb,yt,c='M',k=0xcfc9bf)=>{for(let i=0;i+1<P.length;i++)plano(P[i],P[i+1],yb,yt,c,k)};
 // ---------------------------------------------------------------- G: nº 19-21
 {const[a,b]=GVNO_E.G,b2=gvnoF(b,.124),a2=gvnoF(a,.124),F=cara([a,b,b2]),[yb,y0]=F.suelo(),L=F.T[0].l,c=0xe2d8c2,cl=0xebe2cf,yE=y0+.098,n=6,yT=yE+n*HP,mk=['G',cl,.0022,.0018];F.muro(0,F.L,yb,yT,'G',c);F.banda(0,F.L,yE-.007,yE-.001,0,.0055,'G',cl);
  for(let s=.012;s<L;s+=.0325)F.banda(s-.0022,s+.0022,yE-.018,yE-.007,0,.0062,'G',cl);
  const col=[[.045,.017],[.125,.024],[.205,.017],[.29,.017],[.375,.021],[.46,.014],[.54,.014],[.625,.021],[.71,.017],[.795,.017],[.875,.024],[.955,.017]];
  for(let i=0;i<n;i++){const y=yE+i*HP;for(const[f,w]of col){if(i===n-1&&f>.45&&f<.55)continue;F.hueco(L*f,w,y+.02,.04,1,mk)}for(const s of[L+.03,L+.075,L+.105])F.hueco(s,.017,y+.02,.04,1,mk);
   if(i<2)for(const f of[.205,.375,.625,.795])F.balcon(L*f-.0165,L*f+.0165,y+.002,.0095,0,0xc4ad84);
   if(i===3)for(const f of[.125,.875]){F.banda(L*f-.022,L*f+.022,y-.004,y+.002,0,.011,'G',cl);balaus(F,L*f-.022,L*f+.022,y+.002,.0085,.011,.021,'G',cl)}
   if(i===4){F.banda(0,F.L,y-.006,y,0,.0065,'G',cl);F.banda(L*.33,L*.67,y-.004,y+.002,0,.012,'G',cl);balaus(F,L*.33,L*.67,y+.002,.0095,.012,.021,'G',cl);for(const f of[.36,.45,.55,.64])F.banda(L*f-.003,L*f+.003,y-.016,y-.006,0,.008,'G',cl)}}
  // hornacina con la imagen, cornisa y frontón
  {const s=L*.5,y=yE+5*HP;F.banda(s-.011,s-.008,y+.008,y+.06,0,.005,'G',cl);F.banda(s+.008,s+.011,y+.008,y+.06,0,.005,'G',cl);F.banda(s-.013,s+.013,y+.004,y+.009,0,.007,'G',cl);F.banda(s-.013,s+.013,y+.06,y+.066,0,.006,'G',cl);F.banda(s-.008,s+.008,y+.009,y+.06,0,.0008,'L',0x8a7f6c);const p=F.X(s,.003,0);for(const[r,h,k]of[[.0036,.026,.024],[.0026,.012,.042],[.0017,.009,.052]]){const g=new THREE.CylinderGeometry(r*.7,r,h,7);g.translate(p[0],y+k,p[2]);vol.push(g)}
   F.banda(0,F.L,yT,yT+.006,-.01,.011,'G',cl);F.banda(0,F.L,yT+.006,yT+.0095,-.01,.0145,'G',cl);const k=hex(cl),N=LT?6:10,al=t=>yT+.0095+.024*Math.pow(Math.sin(t*Math.PI),1.4);for(let i=0;i<N;i++){const t=i/N,u=(i+1)/N,q=s-.035+.07*t,w=s-.035+.07*u;for(const o of[.006,-.004])K('G').q(F.X(q,o,yT+.009),F.X(w,o,yT+.009),F.X(w,o,al(u)),F.X(q,o,al(t)),o>0?[-.92,0,-.39]:[.92,0,.39],null,k);K('G').q(F.X(q,-.004,al(t)),F.X(w,-.004,al(u)),F.X(w,.0075,al(u)),F.X(q,.0075,al(t)),UP,null,k)}const e=F.X(s,.001,yT+.041),g=new THREE.SphereGeometry(.0042,8,6);g.translate(e[0],e[1],e[2]);vol.push(g)}
  // tejado de pizarra con faldón
  {const P=[a,b,b2,a2],h=yT+.034,I=[gvnoF(hacia(a,b,.02),.028),gvnoF(hacia(b,a,.028),.028),gvnoF(hacia(b,a,.028),.1),gvnoF(hacia(a,b,.02),.1)];for(let i=0;i<4;i++){const j=(i+1)%4;K('L').q([P[i][0],yT+.009,P[i][1]],[P[j][0],yT+.009,P[j][1]],[I[j][0],h,I[j][1]],[I[i][0],h,I[i][1]],UP,null,hex(i%2?0x555c66:0x606873))}tapa(I,h);for(let i=0;i<4;i++){const q=gvnoF(hacia(a,b,.05+i*.07),.05);caja('M',0xb9a892,q[0],q[1],.01,.01,yT+.02,yT+.06)}}
  cierra([b2,a2,a],yb,yT+.01,'M',0xc7b698);F.bajo(.004,L*.1,0,yE-.02,2);bajos(F,L*.12,L*.46,3,yE-.02,[5,3,4]);F.bajo(L*.47,L*.55,0,yE-.02,2);bajos(F,L*.57,L-.004,4,yE-.02,[1,4,3,5]);for(const f of[.11,.235,.345,.465,.56,.67,.78,.89])F.banda(L*f-.0035,L*f+.0035,yb,yE-.018,0,.003,'G',cl)}
 // ---------------------------------------------------------------- H: nº 15-17, dos torres con templete
 {const[a,b]=GVNO_E.H,e=gvnoF(a,.132),p1=hacia(a,e,.03),p2=hacia(a,b,.03),F=cara([e,p1,p2,b]),[yb,y0]=F.suelo(),c=0xdcd9d2,cl=0xe8e5de,L0=F.T[0].l,LC=F.T[1].l,s1=L0+LC,L=F.T[2].l,yE=y0+.1,yM=yE+.072,n=5,yT=yM+n*HP,mk=['G',cl,.0024,.002];F.muro(0,F.L,yb,yT,'G',c);
  // bajo y entreplanta almohadillados
  for(let y=yE-.09;y<yM-.004;y+=.0115)if(y>yb)F.banda(0,F.L,y,y+.0012,0,.0012,'L',0x9d9a92);F.banda(0,F.L,yM-.006,yM,0,.009,'G',cl);F.banda(0,F.L,yE-.004,yE,0,.004,'G',cl);
  const A=L*.36,B=L*.56,C=L*.78; // fin del cuerpo de balcones, segunda torre y resto
  for(let s=.02;s<F.L-.012;s+=.036)F.hueco(s,.022,yE+.012,.042,0,mk);F.balcon(L0-.004,s1+.004,yM+.002,.012,0,0xbfbcb3,0,.022);
  for(let i=0;i<n;i++){const y=yM+i*HP;F.hueco(L0+LC*.5,LC*.46,y+.006,.054,3,mk);F.banda(L0+LC*.12,L0+LC*.88,y-.003,y+.001,0,.004,'G',cl);if(i)F.balcon(L0+LC*.2,L0+LC*.8,y+.003,.0045,0,0xbfbcb3,0,.018);for(const f of[.2,.52,.84])F.hueco(L0*f,.018,y+.018,.041,0,mk);
   for(const f of[.16,.5,.84])F.hueco(s1+.006+(A-.006)*f,.0185,y+.004,.056,3,null);F.balcon(s1+.004,s1+A+.002,y+.002,.0135,0,0xbdbab1);
   F.hueco(s1+(A+B)/2+.003,.019,y+.018,.042,0,mk,.006);F.hueco(s1+(B+C)/2+.004,.018,y+.018,.041,0,mk);F.hueco(s1+(C+L)/2,.018,y+.018,.041,0,mk);F.banda(s1+B,F.L,y-.002,y+.001,0,.002,'G',cl)}
  F.banda(s1+A+.004,s1+B,yM,yT+.034,0,.006,'G',c);for(let s=0;s<LC;s+=LC-.003)F.banda(L0+s,L0+s+.003,yM,yT+.03,0,.004,'G',cl);
  F.banda(0,F.L,yT,yT+.006,-.004,.01,'G',cl);balaus(F,0,L0-.002,yT+.006,-.002,.0015,.024,'G',cl);balaus(F,s1+.004,s1+A,yT+.006,-.002,.0015,.024,'G',cl);balaus(F,s1+B+.004,F.L,yT+.006,-.002,.0015,.024,'G',cl);
  // templetes
  const mid=F.X(L0+LC/2,-.018,0),m2=F.X(s1+(A+B)/2+.002,-.012,0);for(const[m,w]of[[mid,.05],[m2,.036]]){caja('G',c,m[0],m[2],w,w*.9,yT,yT+.036);caja('G',cl,m[0],m[2],w*1.18,w*1.08,yT+.036,yT+.042);caja('G',c,m[0],m[2],w*.62,w*.58,yT+.042,yT+.056);caja('G',cl,m[0],m[2],w*.74,w*.7,yT+.056,yT+.06);for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=m[0]+(.9603*u-.2785*v)*w*.5,z=m[2]+(.2785*u+.9603*v)*w*.46,g=new THREE.ConeGeometry(.0026,.02,6);g.translate(x,yT+.052,z);vol.push(g)}}
  const P=[p1,p2,b,gvnoF(b,.13),e];tapa(P,yT+.003);cierra([b,gvnoF(b,.13),e],yb,yT+.004,'M',0xc9c5bb);azotea(P.map(p=>[p[0]*.5+.5*(96.80),p[1]*.5+.5*24.11]),yT+.003,3);
  F.bajo(L0+LC*.12,L0+LC*.88,0,yE-.006,4);bajos(F,.006,L0-.004,3,yE-.006,[4,1,5]);bajos(F,s1+.006,s1+A,2,yE-.006,[4,1]);F.bajo(s1+A+.012,s1+B-.008,0,yE-.006,2,.0072);bajos(F,s1+B+.004,F.L-.004,2,yE-.006,[3,5])}
 // ---------------------------------------------------------------- I: nº 13, terrazas y pérgola blanca
 {const[a,b]=GVNO_E.I,b2=gvnoF(b,.13),a2=gvnoF(a,.13),F=cara([a,b,b2]),[yb,y0]=F.suelo(),L=F.T[0].l,c=0xdcd5ca,g=0xc6beb2,yE=y0+.098,y1=yE+.05,n=8,h=.072,yT=y1+n*h;F.muro(0,F.L,yb,yT,'E',c);
  for(let s=.016;s<F.L-.012;s+=.031)F.hueco(s,.03,yE+.004,.04,2);F.banda(0,F.L,yE-.012,yE,0,.006,'L',0x5e5a54);
  for(let i=0;i<n;i++){const y=y1+i*h;F.banda(0,L*.86,y-.0035,y+.0035,0,.0022,'L',g);F.banda(L+.055,F.L,y-.0035,y+.0035,0,.0022,'L',g);F.hueco(L*.12,L*.17,y+.022,.036,5,['L',0xe6e2d9,.0014,.001]);F.hueco(L*.735,L*.17,y+.022,.036,5,['L',0xe6e2d9,.0014,.001]);
   // terraza hundida: fondo oscuro, cristaleras y barandilla blanca
   F.banda(L*.24,L*.62,y+.003,y+h-.004,0,.0008,'L',0x6f5a48);for(let k=0;k<3;k++)F.hueco(L*(.245+.123*(k+.5)),L*.118,y+.004,.055,7,null,.0009);F.banda(L*.235,L*.625,y-.003,y+.003,0,.013,'L',0xb9af9f);F.banda(L*.235,L*.625,y+.02,y+.0225,.0115,.013,'L',0xefede7);F.banda(L*.235,L*.625,y+.012,y+.0132,.0118,.0128,'L',0xefede7);for(let s=L*.235;s<=L*.624;s+=.0052)F.banda(s,s+.001,y+.003,y+.02,.0118,.0128,'L',0xefede7);
   // esquina sur: balcón corrido que dobla
   for(const s of[L*.93,L+.022])F.hueco(s,.026,y+.004,.055,7);for(const[q,w,o]of[[L*.865,L-.0001,.013],[L+.0001,L+.05,.013]]){F.banda(q,w,y-.003,y+.003,0,o,'L',0xb9af9f);F.banda(q,w,y+.02,y+.0225,o-.0015,o,'L',0xefede7);for(let s=q;s<w;s+=.0052)F.banda(s,s+.001,y+.003,y+.02,o-.0012,o-.0002,'L',0xefede7)}{const p=F.X(L-1e-5,.0,0),n1=[-.92,-.392],n2=[-.2785,.9603],A=[p[0]+n1[0]*.013,p[2]+n1[1]*.013],B=[p[0]+n1[0]*.013+n2[0]*.013,p[2]+n1[1]*.013+n2[1]*.013],D=[p[0]+n2[0]*.013,p[2]+n2[1]*.013],O=[p[0],p[2]],V=(q,w)=>[q[0],w,q[1]],k=hex(0xb9af9f),kb=hex(0xefede7);K('L').prisma([V(O,y-.003),V(A,y-.003),V(B,y-.003),V(D,y-.003)],[V(O,y+.003),V(A,y+.003),V(B,y+.003),V(D,y+.003)],k);for(const[q,w,nn]of[[A,B,n1],[B,D,n2]])for(const[u,v]of[[.02,.0225],[.012,.0132]])K('L').q(V(q,y+u),V(w,y+u),V(w,y+v),V(q,y+v),[nn[0],0,nn[1]],null,kb)}
   for(const s of[L+.075,L+.11])F.hueco(s,.022,y+.022,.036,5)}
  F.banda(0,F.L,yT,yT+.012,-.003,.006,'L',0xd8d2c6);const P=[a,b,b2,a2];tapa(P,yT+.004);cierra([b2,a2,a],yb,yT+.01,'E',0xd3cbbd);
  // ático y pérgola de vigas blancas en voladizo
  const ct=[(a[0]+b2[0])/2,(a[1]+b2[1])/2],En=P.map(p=>[ct[0]+(p[0]-ct[0])*.7,ct[1]+(p[1]-ct[1])*.7]);for(let i=0;i<4;i++)plano(En[i],En[(i+1)%4],yT,yT+.06,'E',0xe2ddd3);tapa(En,yT+.06);for(let s=.006;s<F.L-.004;s+=.0115){const q=F.X(s,.009,0),w=F.X(s,-.03,0);K('L').prisma([[q[0]-.0008,yT+.046,q[2]-.0008],[q[0]+.0008,yT+.046,q[2]+.0008],[w[0]+.0008,yT+.052,w[2]+.0008],[w[0]-.0008,yT+.052,w[2]-.0008]],[[q[0]-.0008,yT+.049,q[2]-.0008],[q[0]+.0008,yT+.049,q[2]+.0008],[w[0]+.0008,yT+.056,w[2]+.0008],[w[0]-.0008,yT+.056,w[2]-.0008]],hex(0xf0eee8))}F.banda(0,F.L,yT+.044,yT+.047,.001,.003,'L',0xf0eee8);
  bajos(F,.003,L*.8,4,yE-.012,[1,4,2,3]);bajos(F,L*.82,F.L-.004,4,yE-.012,[5,0,4,3])}
 // ---------------------------------------------------------------- J: nº 11, ventanas corridas y miradores
 {const[a,b]=GVNO_E.J,a2=gvnoF(a,.12),b2=gvnoF(b,.12),F=cara([a,b]),[yb,y0]=F.suelo(),L=F.L,c=0xc6c5c1,yE=y0+.098,y1=yE+.05,n=6,yT=y1+n*HP;F.muro(0,L,yb,yT+.02,'E',c);for(let s=.016;s<L-.01;s+=.0312)F.hueco(s,.03,yE+.004,.04,2);F.banda(0,L,yE-.012,yE,0,.006,'L',0x4f5154);
  for(let i=0;i<n;i++){const y=y1+i*HP;F.banda(0,L,y-.003,y+.002,0,.0025,'L',0xa3a29e);for(const[p,q]of[[.02,.3],[.52,.8]]){for(let k=0;k<2;k++)F.hueco(L*(p+(q-p)*(k+.5)/2),L*(q-p)/2*.96,y+.024,.036,5,['L',0xdad9d5,.0012,.001])}
   for(const[p,q]of[[.325,.49],[.825,.985]]){if((i+(p>.5?1:0))%2){F.banda(L*p,L*q,y,y+HP-.004,0,.0125,'E',0xc3c2be);F.hueco(L*(p+q)/2,L*(q-p)*.93,y+.024,.036,5,null,.0125);for(const s of[L*p-.0004,L*q+.0004]){const A=F.X(s,.0005,y+.024),B=F.X(s,.012,y+.024);K('V').q(A,B,[B[0],y+.06,B[2]],[A[0],y+.06,A[2]],null,[[.26,.3],[.36,.3],[.36,.49],[.26,.49]])}}
     else{F.hueco(L*(p+q)/2,L*(q-p)*.9,y+.004,.056,7);F.balcon(L*p,L*q,y+.002,.0125,1,0xa8a7a3)}}}
  F.banda(0,L,yT+.02,yT+.024,-.004,.006,'L',0x8f8e8a);F.balcon(.002,L-.002,yT+.024,.001,1,0x8f8e8a,0,.02);tapa([a,b,b2,a2],yT+.008);cierra([b,b2,a2,a],yb,yT+.02,'M',0xc6c2ba);azotea([a,b,b2,a2],yT+.008,4);bajos(F,.003,L-.003,6,yE-.012,[4,0,5,2,3,1])}
 // ---------------------------------------------------------------- L: nº 9, esquina de piedra con torreón
 {const[a,b]=GVNO_E.L,e=gvnoF(a,.125),p1=hacia(a,e,.034),p2=hacia(a,b,.034),F=cara([e,p1,p2,b]),[yb,y0]=F.suelo(),c=0xdbd6c9,cl=0xe6e1d5,L0=F.T[0].l,LC=F.T[1].l,s1=L0+LC,L=F.T[2].l,yE=y0+.1,n=6,yT=yE+n*HP,mk=['G',cl,.0024,.002],az=['L',0x5b6c86,.0016,.0014];F.muro(0,F.L,yb,yT,'G',c);F.banda(0,F.L,yE-.007,yE,0,.007,'G',cl);
  for(let i=0;i<n;i++){const y=yE+i*HP;if(i===5||i===1)F.banda(0,F.L,y-.004,y+.001,0,.005,'G',cl);F.hueco(L0+LC*.5,LC*.5,y+.02,.041,5,az);for(const f of[.16,.41,.66,.9])F.hueco(L0*(1-f),.018,y+.02,.041,0,az);for(const f of[.14,.36,.58,.8])F.hueco(s1+L*f,.0185,y+.02,.041,0,az);for(const f of[.14,.36,.58,.8])F.banda(s1+L*f-.012,s1+L*f+.012,y+.013,y+.017,0,.003,'G',cl)}
  for(const s of[L0-.006,L0+.002,s1-.005,s1+.003])F.banda(s,s+.0034,yE,yT,0,.0048,'G',cl);F.banda(0,F.L,yT,yT+.007,-.004,.011,'G',cl);F.banda(0,F.L,yT+.007,yT+.02,-.004,.002,'G',c);
  // torreón: una planta más, con su cornisa
  {const o=[p1,p2],m=[(p1[0]+p2[0])/2,(p1[1]+p2[1])/2],q1=hacia(p1,e,.022),q2=hacia(p2,b,.022),r2=gvnoF(q2,.05),r1=[q1[0]-.391*-.05*0+(b[0]-a[0])/Math.hypot(b[0]-a[0],b[1]-a[1])*.05,q1[1]+(b[1]-a[1])/Math.hypot(b[0]-a[0],b[1]-a[1])*.05],T=cara([q1,p1,p2,q2]);T.muro(0,T.L,yT+.007,yT+.075,'G',c);for(const t of T.T)T.hueco(t.s+t.l/2,Math.min(.02,t.l*.62),yT+.024,.036,5,az);T.banda(0,T.L,yT+.075,yT+.081,-.004,.01,'G',cl);T.banda(0,T.L,yT+.081,yT+.088,-.004,.004,'G',c);const P=[q1,p1,p2,q2,r2,r1];plano(q2,r2,yT,yT+.088,'G',c);plano(r2,r1,yT,yT+.088,'G',c);plano(r1,q1,yT,yT+.088,'G',c);tapa(P,yT+.082)}
  const P=[p1,p2,b,gvnoF(b,.123),e];tapa(P,yT+.01);cierra([b,gvnoF(b,.123),e],yb,yT+.02,'M',0xc4bcab);const q=gvnoF(hacia(b,a,.07),.07);caja('T',0xffffff,q[0],q[1],.07,.1,yT+.008,yT+.04);
  F.bajo(L0+LC*.1,L0+LC*.9,0,yE-.008,3);bajos(F,.004,L0-.008,3,yE-.008,[1,4,5]);bajos(F,s1+.008,F.L-.004,5,yE-.008,[4,1,2,5,3])}
 // ---------------------------------------------------------------- M: nº 20, piedra oscura
 {const[a,b]=GVNO_O.M,F=cara([a,b]),[yb,y0]=F.suelo(),L=F.L,c=0xaaa298,cl=0xbab2a7,yE=y0+.1,n=3,h=.08,yT=yE+n*h,mk=['G',cl,.0026,.0024];F.muro(0,L,yb,yT+.03,'G',c);F.banda(0,L,yE-.006,yE,0,.006,'G',cl);
  for(let i=0;i<n;i++){const y=yE+i*h;F.hueco(L*.085,.016,y+.008,.056,3,mk);F.balcon(L*.085-.0115,L*.085+.0115,y+.006,.006,0,cl,0,.022);for(const f of[.235,.385,.535,.685])F.hueco(L*f,.03,y+.02,.043,5,mk);F.hueco(L*.885,.017,y+.008,.056,3,mk);F.balcon(L*.885-.012,L*.885+.012,y+.006,.006,0,cl,0,.022);F.banda(0,L,y-.002,y+.001,0,.0028,'G',cl)}
  for(const f of[.155,.79])F.banda(L*f-.0025,L*f+.0025,yE,yT,0,.004,'G',cl);F.banda(0,L,yT,yT+.007,-.004,.0125,'G',cl);F.banda(0,L,yT+.024,yT+.03,-.004,.004,'G',cl);
  const P=[a,b,gvnoF(b,.115,-1),gvnoF(a,.115,-1)];tapa(P,yT+.012);cierra([b,P[2],P[3],a],yb,yT+.03,'M',0xb5a998);azotea(P,yT+.012,4,'M',0xb7a994);bajos(F,.004,L-.004,8,yE-.007,[4,2,1,3,5,4,2,1])}
 // ---------------------------------------------------------------- N: nº 16-18, muro cortina y chaflán con medallón
 {const[a,b]=GVNO_O.N,e=[95.985,23.678],p1=hacia(b,a,.038),p2=hacia(b,e,.038),F=cara([a,p1,p2,e]),[yb,y0]=F.suelo(),c=0xe0d9ca,cl=0xeae4d7,L=F.T[0].l,LC=F.T[1].l,s2=L+LC,L2=F.T[2].l,yE=y0+.105,yM=yE+.07,n=5,yU=yM+n*.072,yT=yU+.058,mk=['G',cl,.0022,.002];F.muro(0,F.L,yb,yT,'G',c);F.banda(0,F.L,yE-.005,yE,0,.0045,'G',cl);F.banda(0,F.L,yM-.005,yM,0,.0065,'G',cl);
  const paño=(q,w)=>{F.banda(q,w,yM+.004,yU-.004,0,.0048,'L',0x8b8c88);for(let i=0;i<n;i++){const y=yM+.006+i*.0704,m=Math.round((w-q)/.0225);F.banda(q+.002,w-.002,y,y+.027,.0048,.0056,'L',0x22314a);for(let k=0;k<m;k++)F.hueco(q+(w-q)*(k+.5)/m,(w-q)/m*.93,y+.029,.038,1,null,.005)}const m=Math.round((w-q)/.0225);for(let k=0;k<=m;k++)F.banda(q+(w-q-.0016)*k/m,q+(w-q-.0016)*k/m+.0016,yM+.004,yU-.004,.0048,.0078,'L',0xc7c4bb)};
  paño(L*.27,L*.86);paño(s2+L2*.2,s2+L2*.8);
  for(let i=0;i<n;i++){const y=yM+i*.072;for(const f of[.075,.185])F.hueco(L*f,.0165,y+.02,.034,0,mk);F.hueco(L*.93,.0165,y+.02,.034,0,mk);F.hueco(L+LC/2,.0195,y+.02,.034,0,mk);for(const f of[.1,.9])F.hueco(s2+L2*f,.0165,y+.02,.034,0,mk)}
  for(let k=0;k<9;k++)F.hueco(L*(k+.5)/9,.0155,yU+.014,.026,0,mk);F.hueco(L+LC/2,.0185,yU+.014,.026,0,mk);for(let k=0;k<4;k++)F.hueco(s2+L2*(k+.5)/4,.0155,yU+.014,.026,0,mk);F.banda(0,F.L,yU-.004,yU+.002,0,.005,'G',cl);
  F.banda(0,F.L,yT,yT+.007,-.004,.0095,'G',cl);F.banda(L-.012,s2+.012,yT+.007,yT+.04,-.006,.003,'G',c);F.banda(L-.014,s2+.014,yT+.04,yT+.046,-.007,.007,'G',cl);{const q=F.X(L+LC/2,.0035,yT+.023),nn=F.X(L+LC/2,1,0),z=F.X(L+LC/2,0,0),g=new THREE.TorusGeometry(.0105,.0018,6,18);g.rotateY(Math.atan2(nn[0]-z[0],nn[2]-z[2]));g.translate(q[0],q[1],q[2]);vol.push(g)}
  // entreplanta de ventanales y bajo de piedra con huecos altos
  for(const[q,w,m]of[[.012,L-.008,6],[s2+.008,F.L-.01,4]])for(let k=0;k<m;k++)F.hueco(q+(w-q)*(k+.5)/m,(w-q)/m*.72,yE+.01,.048,1,mk);F.hueco(L+LC/2,LC*.6,yE+.01,.048,1,mk);bajos(F,.006,L-.006,7,yE-.006,[0,5,2,4,1,5,3]);F.bajo(L+LC*.14,L+LC*.86,0,yE-.006,2);bajos(F,s2+.006,F.L-.006,4,yE-.006,[5,4,1,3]);for(let k=0;k<=7;k++){const s=.004+(L-.008)*k/7;F.banda(s-.0028,s+.0028,yb,yE-.005,0,.0035,'G',cl)}
  const P=[a,p1,p2,e,[95.863,23.985]];tapa(P,yT+.004);cierra([e,P[4],a],yb,yT+.004,'M',0xc0b49e);const q=[95.97,23.86];caja('T',0xffffff,q[0],q[1],.11,.16,yT+.002,yT+.028);caja('E',0xd9d3c6,q[0]+.01,q[1]-.02,.035,.035,yT+.02,yT+.06)}
 // ---------------------------------------------------------------- O: residencia blanca, jardín, verja y parada de bus
 {const[a,b]=GVNO_O.O,a2=gvnoF(a,.13,-1),b2=gvnoF(b,.1,-1),F=cara([a2,a,b,b2]),C=cara([a,b]),[yb,y0]=C.suelo(),c=0xf1f1ee,L0=F.T[0].l,L=F.T[1].l,yE=Math.min(y0,.93)+.08,n=5,h=.074,yT=yE+n*h,o=.016;
  F.muro(0,F.L,yb-.03,yT+.02,'E',c,o);for(let i=0;i<=n;i++)F.banda(0,F.L,yE+i*h-.0008,yE+i*h+.0004,o,o+.0005,'L',0xd3d4d1);
  for(let i=0;i<n;i++){const y=yE+i*h;for(let k=0;k<11;k++){const s=L0+L*(k+.5)/11;F.banda(s-.0165,s+.0165,y+.017,y+.057,o,o+.0008,'L',0x3a3e42);F.hueco(s+.0022,.0255,y+.019,.036,(i+k)%3?1:0,null,o+.0009);F.banda(s-.0165,s-.0145,y+.017,y+.057,o,o+.004,'L',0x2c3034)}for(const s of[L0*.3,L0*.7,L0+L+.03,L0+L+.07])F.hueco(s,.026,y+.019,.036,1,['L',0x3a3e42,.002,.002],o)}
  for(let k=0;k<9;k++)F.hueco(L0+L*(k+.5)/9,.04,yE-.066,.056,k===4?3:2,null,o+.0008);F.banda(0,F.L,yT+.02,yT+.024,o-.02,o+.002,'L',0xe4e4e0);tapa([a2,a,b,b2],yT+.012);
  // jardín: césped y senderos de arena, según la ortofoto; árboles, arbustos y la verja con su murete
  const cx=(b[0]-a[0])/C.L,cz=(b[1]-a[1])/C.L,B=[];for(let s=6.4;s<8.4;s+=.02){const p=gvdEje(s,gvdBorde(s,0));B.push([(p[0]-a[0])*cx+(p[1]-a[1])*cz,(p[0]-a[0])*-cz+(p[1]-a[1])*cx])}
  const lim=s=>{let d=9,v=.2;for(const q of B)if(Math.abs(q[0]-s)<d){d=Math.abs(q[0]-s);v=q[1]}return v-.062},gs=(s,q)=>{const p=C.X(s,q,0),g=alt([p[0],p[2]]);return g},S0=.03,S1=C.L-.03,nS=LT?26:48,nO=LT?8:14,V=[],col=(s,q,w)=>{const A=Math.abs(q-(w*.45+Math.sin(s*24)*w*.2)),D=Math.abs(q-(w*.72+Math.cos(s*19+1)*w*.17)),m=Math.min(A,D),k=Math.max(0,Math.min(1,(m-.0085)/.004)),v=.86+.28*Math.abs(Math.sin(s*211+q*517));return[(.80*(1-k)+.27*k)*v,(.70*(1-k)+.38*k)*v,(.50*(1-k)+.14*k)*v]};
  GVNO.jardin=[+lim(.1).toFixed(3),+lim(.3).toFixed(3),+lim(.5).toFixed(3)];
  for(let i=0;i<=nS;i++){const s=S0+(S1-S0)*i/nS,w=lim(s),R=[];for(let j=0;j<=nO;j++){const q=.022+(w-.022)*j/nO,p=C.X(s,q,0);R.push([[p[0],gs(s,q)+.0055,p[2]],col(s,q,w)])}V.push(R)}
  for(let i=0;i<nS;i++)for(let j=0;j<nO;j++)K('L').q(V[i][j][0],V[i+1][j][0],V[i+1][j+1][0],V[i][j+1][0],UP,null,[V[i][j][1],V[i+1][j][1],V[i+1][j+1][1],V[i][j+1][1]]);
  const PLA={arbol:[],mata:[],seto:[]},ver=[0xe2ded2,0xcfd0b0,0xb4bca8,0xd8d6b4];for(let k=0;k<(LT?12:20);k++){const s=S0+.02+(S1-S0-.04)*((k*.618)%1),w=lim(s),q=.05+(w-.075)*((k*.381+.2)%1),p=C.X(s,q,0);if(w<.08)continue;PLA.arbol.push([p[0],gs(s,q)+.003,p[2],1.15+rn()*(s<.16?1.1:.6),rn()*6,ver[k&3]])}
  for(let k=0;k<(LT?70:150);k++){const s=S0+(S1-S0)*rn(),w=lim(s),q=k%3?.03+(w-.045)*rn():w-.012-rn()*.012,p=C.X(s,q,0);if(w<.06)continue;if(k%3&&col(s,q,w)[0]>.45)continue;PLA.mata.push([p[0],gs(s,q)+.003,p[2],.6+rn()*.8,rn()*6,ver[k&3]])}
  for(const k in PLA)pgvPone(G,k,PLA[k]);
  const ve=(p,q,y1,y2)=>{const l=Math.hypot(q[0]-p[0],q[2]-p[2]),nn=[(q[2]-p[2])/l,0,-(q[0]-p[0])/l],w=.0022,A=[p[0]+nn[0]*w,p[2]+nn[2]*w],D=[q[0]+nn[0]*w,q[2]+nn[2]*w];K('G').prisma([[p[0],y1-.02,p[2]],[q[0],y2-.02,q[2]],[D[0],y2-.02,D[1]],[A[0],y1-.02,A[1]]],[[p[0],y1+.013,p[2]],[q[0],y2+.013,q[2]],[D[0],y2+.013,D[1]],[A[0],y1+.013,A[1]]],hex(0xb9b6ae));K('R').q([p[0],y1+.012,p[2]],[q[0],y2+.012,q[2]],[q[0],y2+.052,q[2]],[p[0],y1+.052,p[2]],null,[[.5,0],[.5+l/.05*.5,0],[.5+l/.05*.5,1],[.5,1]].map((u,i)=>[i%3?.999:.501,u[1]]))};
  const N=Math.round((S1-S0)/.024);for(let i=0;i<N;i++){const s=S0+(S1-S0)*i/N,t=S0+(S1-S0)*(i+1)/N;ve(C.X(s,lim(s),0),C.X(t,lim(t),0),gs(s,lim(s)),gs(t,lim(t)))}
  for(const s of[S0,S1]){const w=lim(s),m=Math.max(1,Math.round(w/.024));for(let i=0;i<m;i++)ve(C.X(s,.015+(w-.015)*i/m,0),C.X(s,.015+(w-.015)*(i+1)/m,0),gs(s,.02),gs(s,w))}
  // parada: cuatro postes, techo, panel con cartel, respaldo de cristal y banco
  {const s0=C.L*.42,s1=s0+.062,q0=lim(s0)+.018,q1=q0+.021,y=gs((s0+s1)/2,q0)+.002,X=(s,q,h)=>C.X(s,q,y+h),bx=(m,u,v,p,q,h0,h1,k)=>K(m).prisma([X(u,p,h0),X(v,p,h0),X(v,q,h0),X(u,q,h0)],[X(u,p,h1),X(v,p,h1),X(v,q,h1),X(u,q,h1)],hex(k));
   for(const s of[s0+.001,s1-.002])for(const q of[q0,q1-.004])bx('N',s,s+.0012,q,q+.0012,0,.062,0x33373b);bx('L',s0-.003,s1+.003,q0-.003,q1+.004,.062,.0665,0x4a4e52);bx('L',s0-.001,s0+.0025,q0,q1,.004,.058,0x3a3e42);K('L').q(X(s0+.0027,q0+.002,.01),X(s0+.0027,q1-.002,.01),X(s0+.0027,q1-.002,.054),X(s0+.0027,q0+.002,.054),null,null,hex(0xd9c79a));K('Z').q(X(s0+.004,q0+.0006,.008),X(s1-.002,q0+.0006,.008),X(s1-.002,q0+.0006,.056),X(s0+.004,q0+.0006,.056),null);bx('L',s0+.014,s1-.012,q0+.003,q0+.0085,.0115,.0135,0x8a6a4a);bx('L',s0+.012,s1-.01,q1+.002,q1+.0036,.0665,.0735,0x2563a8)}}
 monta(G,GVNO,GVNO_Z);GVNO.ms=Math.round(performance.now()-t0)}
// ---------- fin de gvnorte.js
