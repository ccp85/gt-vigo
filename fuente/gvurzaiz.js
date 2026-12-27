// ---------- Gran Vía con Urzáiz (gvurzaiz.js)
// El arranque de la Gran Vía, con Street View (mayo-agosto de 2026), la ortofoto del IGN y OpenStreetMap de referencia (geometría,
// texturas y rótulos propios). Usa gvenTaller (gvenfrente.js) y las plantas de pergolasgv.js:
// · Praza dos Redeiros: en la mediana había unos bloques verdes escalonados del modelo que hasta tapaban el cruce. Ahora hay una plaza
//   enlosada entre las dos calzadas, con la fuente de granito y el Monumento ao Traballo encima (las figuras de espana.js, movidas a
//   su sitio y a su tamaño), bolas de granito, bancos, parterres y la marquesina de cristal del aparcamiento de Urzáiz.
// · Oeste: nº 8-10, bloque blanco de mármol con el chaflán; nº 6, la casa de galerías y frontón curvo; nº 2-4, el edificio blanco de
//   ventanas corridas que acaba en una torre escalonada en la esquina de Urzáiz.
// · Este: nº 7, el de los petos corridos de granito claro y techos de madera; nº 5, el mirador semicircular sobre columnas; nº 1-3, el
//   de granito con la esquina redonda y su torre con linterna.
// ?gvurzaiz=0 (o window.__GVU_OFF=true) deja lo de antes; estado en window.__GVU.
const GVU={hecha:0,t:0,err:null,oc:0};window.__GVU=GVU;
try{if(new URLSearchParams(location.search).get('gvurzaiz')==='0')window.__GVU_OFF=true}catch(e){}
// frentes: oeste de sur a norte (s de 0 a .902) y este de norte a sur (s de 0 a .818); d hacia dentro de la manzana
const GVU_O=(s,d=0)=>[96.60+.4159*s-.9603*d,22.67-.9094*s-.2785*d],GVU_E=(s,d=0)=>[97.635-.4216*s+.9603*d,22.148+.9068*s+.2785*d];
const GVU_Z=gvenZona([[GVU_O(-.012),GVU_O(.914),GVU_O(.914,.125),GVU_O(-.012,.125)],[GVU_E(-.012),GVU_E(.55),GVU_E(.55,.21),GVU_E(.2,.21),GVU_E(.2,.125),GVU_E(-.012,.125)],[[97.415,22.625],[97.28,22.895],[97.69,23.03],[97.845,22.76]],
 [[96.665,23.28],[97.19,22.06],[97.335,22.11],[96.815,23.33]]],[[0,1,2],[0,1,2],[1,2,3],[]],GVU);
function gvuChk(){if(window.__GVU_OFF||GVU.hecha)return;const ahora=performance.now();if(ahora-GVU.t<900)return;GVU.t=ahora;if(!GVNO.hecha&&!window.__GVNO_OFF)return;if(typeof MAPA==='undefined'||!MAPA)return;
 for(const p of[[96.8,22.5],[97.3,22.7],[97.05,22.6]])if(sueloRap(p[0],p[1])==null)return;GVU.hecha=1;gvuCeldas();setTimeout(()=>{try{gvuCrea()}catch(e){console.warn('gvurzaiz',e);GVU.err=String(e)+' '+String(e.stack).slice(0,600)}},1900)}
setInterval(()=>{try{gvuChk()}catch(e){}},2000);
// la plaza se pisa y el cruce se cruza: fuera las celdas macizas de los bloques verdes
function gvuCeldas(){let n=0;if(!MI)return;for(let s=7.28;s<8.62;s+=.4/MAPA.res)for(let o=gvdBorde(s,1)-.01;o<gvdBorde(s,2)+.01;o+=.4/MAPA.res){const p=gvdEje(s,o),i=Math.round((p[0]-MAPA.ox)*MAPA.res),j=Math.round((p[1]-MAPA.oy)*MAPA.res);if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const k=(j*MAPA.w+i)*4,t=Math.round(MI[k]/40);if(t===3||t===6){MI[k]=s>7.58&&s<7.83?80:200;n++}}GVU.celdas=n}
function gvuCrea(){const t0=performance.now(),G=new THREE.Group();G.name='gv_enfrente_u';GVU.G=G;const{K,hex,rn,alt,cara,plano,tapa,caja,azotea,borde,vol,monta,UP,DN,LT}=gvenTaller(83);
 const hacia=(p,q,r)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[p[0]+(q[0]-p[0])*r/l,p[1]+(q[1]-p[1])*r/l]},O=GVU_O,E=GVU_E;
 const bajos=(F,s0,s1,n,y,T,o)=>{for(let i=0;i<n;i++)F.bajo(s0+(s1-s0)*i/n+.0015,s0+(s1-s0)*(i+1)/n-.0015,0,y,T[i%T.length],o)};
 const balaus=(F,s0,s1,y,o0,o1,h,m,c)=>{F.banda(s0,s1,y,y+h*.18,o0,o1,m,c);F.banda(s0,s1,y+h*.82,y+h,o0-.0005,o1+.0008,m,c);for(let s=s0+.001;s<s1-.002;s+=.0056)F.banda(s,s+.0024,y+h*.18,y+h*.82,o0+.0004,o1-.0004,'L',c)};
 const cierra=(P,yb,yt,c='M',k=0xcfc9bf)=>{for(let i=0;i+1<P.length;i++)plano(P[i],P[i+1],yb,yt,c,k)};
 // arco de fachada entre dos frentes: centro a r de cada uno; devuelve los puntos de tangencia y el tramo de arco
 const arco=(c,r,n0,n1)=>{const a0=Math.atan2(n0[1],n0[0]);let a1=Math.atan2(n1[1],n1[0]);while(a1-a0>Math.PI)a1-=2*Math.PI;while(a1-a0<-Math.PI)a1+=2*Math.PI;return[[c[0]+Math.cos(a0)*r,c[1]+Math.sin(a0)*r],{c,r,a0,a1},[c[0]+Math.cos(a1)*r,c[1]+Math.sin(a1)*r]]};
 const nO=[.9094,.4159],nE=[-.9068,-.4216],nN=[.2785,-.9603];
 // ---------------------------------------------------------------- P1: nº 8-10, mármol blanco
 {const S=O(0),N=O(.297),w=O(0,.12),p1=hacia(S,w,.026),p2=hacia(S,N,.026),F=cara([w,p1,p2,N]),[yb,y0]=F.suelo(),c=0xf0efea,L0=F.T[0].l,LC=F.T[1].l,s1=L0+LC,L=F.T[2].l,yE=y0+.098,y1=yE+.066,n=9,h=.0735,yT=y1+n*h,mk=['L',0xd9d8d2,.0014,.0012];F.muro(0,F.L,yb,y1,'E',0xcfc6b5);F.muro(0,F.L,y1,yT+.02,'E',c);F.banda(0,F.L,y1-.004,y1+.002,0,.0075,'L',0xc9c5bb);
  for(let i=0;i<n;i++){const y=y1+i*h;F.banda(0,F.L,y+h-.0007,y+h+.0003,0,.0004,'L',0xcfcfca);for(const[f,wd]of[[.16,.024],[.37,.0115],[.56,.026],[.84,.023]])F.hueco(s1+L*f,wd,y+.022,.032,0,mk);F.hueco(L0+LC/2,LC*.62,y+.022,.032,0,mk);for(const[f,wd]of[[.2,.022],[.46,.012],[.72,.024]])F.hueco(L0*f,wd,y+.022,.032,0,mk)}
  for(let s=.02;s<F.L;s+=.0445)F.banda(s,s+.0006,y1,yT+.02,0,.0003,'L',0xd9d8d3);F.banda(0,F.L,yT+.02,yT+.023,-.004,.004,'L',0xc9c8c2);for(let k=0;k<4;k++)F.hueco(s1+L*(k+.5)/4,.046,yE+.012,.038,1,null);for(let k=0;k<2;k++)F.hueco(L0*(k+.5)/2,.042,yE+.012,.038,1,null);
  bajos(F,.004,L0-.004,2,yE-.004,[5,3]);F.bajo(L0+.003,s1-.003,0,yE-.004,1);bajos(F,s1+.004,F.L-.004,4,yE-.004,[4,2,0,5]);const P=[w,p1,p2,N,O(.297,.12)];tapa(P,yT+.006);cierra([N,P[4],w],yb,yT+.02,'E',0xdedcd5);azotea(P,yT+.006,4)}
 // ---------------------------------------------------------------- P2: nº 6, galerías, pilastras y frontón curvo
 {const S=O(.297),N=O(.577),F=cara([S,N]),[yb,y0]=F.suelo(),L=F.L,c=0xe9e2d2,cl=0xf2ecde,yE=y0+.1,yM=yE+.062,n=6,h=.078,yT=yM+n*h,mk=['G',cl,.0022,.002];F.muro(0,L,yb,yT+.05,'G',c);F.banda(0,L,yM-.007,yM,0,.012,'G',cl);F.banda(0,L,yE-.004,yE+.001,0,.005,'G',cl);
  const cu=[[.045,.32],[.68,.955]];
  for(let i=0;i<n;i++){const y=yM+i*h;for(const[a,b]of cu){const q=L*a,w=L*b,m=(q+w)/2,o=.009;F.banda(q,w,y-.002,y+.004,0,o+.0045,'G',cl);F.banda(q,q+.0045,y+.004,y+h-.002,0,o,'G',c);F.banda(w-.0045,w,y+.004,y+h-.002,0,o,'G',c);F.banda(q,w,y+h-.012,y+h-.002,0,o,'G',c);
     if((i+(a>.5?1:0))%3!==1){balaus(F,q+.004,w-.004,y+.004,o-.004,o,.019,'G',cl);F.banda(q+.004,w-.004,y+.023,y+h-.012,0,o-.0015,'L',0xdedbd2);for(let k=0;k<3;k++)F.hueco(q+.0045+(w-q-.009)*(k+.5)/3,(w-q-.009)/3*.97,y+.0245,h-.038,5,null,o-.0012)}
     else{F.banda(q+.004,w-.004,y+.004,y+h-.012,0,.0009,'L',0x7a6d5c);for(let k=0;k<3;k++)F.hueco(q+.0045+(w-q-.009)*(k+.5)/3,(w-q)/3*.7,y+.006,h-.024,3,null,.0012);balaus(F,q+.004,w-.004,y+.004,o-.004,o,.02,'G',cl)}}
    for(const f of[.41,.59]){F.hueco(L*f,.0205,y+.016,.047,0,mk);if(i%2===0)F.balcon(L*f-.014,L*f+.014,y+.004,.0065,0,0xd2cab8,0,.018)}}
  // pilastras de orden gigante con capitel
  for(const f of[.02,.345,.5,.655,.98]){const s=Math.max(.0045,Math.min(L-.0045,L*f));F.banda(s-.004,s+.004,yM,yT-.02,0,.0085,'G',cl);F.banda(s-.0056,s+.0056,yT-.02,yT-.006,0,.0105,'G',cl);F.banda(s-.0052,s+.0052,yM,yM+.008,0,.0105,'G',cl);F.banda(s-.0046,s+.0046,yb,yE-.004,0,.006,'G',cl)}
  F.banda(0,L,yT-.006,yT,0,.013,'G',cl);F.banda(0,L,yT,yT+.004,0,.0175,'G',cl);balaus(F,.004,L*.3,yT+.004,.002,.006,.022,'G',cl);balaus(F,L*.7,L-.004,yT+.004,.002,.006,.022,'G',cl);
  // ático: huecos y frontón mixtilíneo con remates
  for(const f of[.12,.24,.42,.58,.76,.88])F.hueco(L*f,.019,yT+.012,.034,0,null);F.banda(0,L,yT+.05,yT+.055,-.006,.008,'G',cl);{const N_=LT?10:18,k=hex(cl),al=t=>yT+.055+.034*Math.pow(Math.sin(t*Math.PI),.55)*(t>.28&&t<.72?1:.52),q0=L*.27,q1=L*.73;for(let i=0;i<N_;i++){const t=i/N_,u=(i+1)/N_,a=q0+(q1-q0)*t,b=q0+(q1-q0)*u;for(const o of[.004,-.006])K('G').q(F.X(a,o,yT+.054),F.X(b,o,yT+.054),F.X(b,o,al(u)),F.X(a,o,al(t)),o>0?[nO[0],0,nO[1]]:[-nO[0],0,-nO[1]],null,k);K('G').q(F.X(a,-.006,al(t)),F.X(b,-.006,al(u)),F.X(b,.0065,al(u)),F.X(a,.0065,al(t)),UP,null,k)}
   for(const[f,z]of[[.27,.062],[.38,.082],[.5,.1],[.62,.082],[.73,.062]]){const p=F.X(L*f,-.001,yT+z),g=new THREE.SphereGeometry(f===.5?.0055:.0038,8,6);g.translate(p[0],p[1],p[2]);vol.push(g);const e=new THREE.CylinderGeometry(.0014,.0024,.012,6);e.translate(p[0],p[1]-.008,p[2]);vol.push(e)}const m=F.X(L*.5,.0045,yT+.071),g=new THREE.TorusGeometry(.0085,.0018,6,16);g.rotateY(Math.atan2(nO[0],nO[1]));g.translate(m[0],m[1],m[2]);vol.push(g)}
  // entreplanta: arco grande a la derecha y ventanas
  F.hueco(L*.815,.056,yE+.006,.046,4,null);for(const f of[.11,.25,.42,.58])F.hueco(L*f,.021,yE+.01,.038,0,mk);bajos(F,.01,L*.33,2,yE-.006,[4,1]);F.bajo(L*.365,L*.485,0,yE-.006,2);F.bajo(L*.515,L*.64,0,yE-.006,5);bajos(F,L*.67,L-.01,2,yE-.006,[1,1]);
  const P=[S,N,O(.577,.12),O(.297,.12)];tapa(P,yT+.03);cierra([N,P[2],P[3],S],yb,yT+.05,'M',0xd3ccbf);azotea(P,yT+.03,3)}
 // ---------------------------------------------------------------- P3: nº 2-4, ventanas corridas y torre escalonada
 {const S=O(.577),NN=O(.902),w=O(.902,.12),r=.045,cc=[NN[0]-(nO[0]+nN[0])*r*.93,NN[1]-(nO[1]+nN[1])*r*.93],A=arco(cc,r,nO,nN),F=cara([S,A[0],A[1],A[2],[A[2][0]-.9603*.075,A[2][1]-.2785*.075]]),e=F.X(F.L-1e-6,0,0),fin=[e[0],e[2]],[yb,y0]=F.suelo(),c=0xf1f0ec,g=0xdcdbd6,L=F.T[0].l,LA=F.T[1].l,s2=L+LA,yE=y0+.1,yM=yE+.066,n=8,h=.074,yT=yM+n*h,mk=['L',0xe3e2dd,.0014,.0012];F.muro(0,F.L,yb,yT+.012,'E',c);F.banda(0,F.L,yM-.005,yM+.001,0,.0125,'L',g);balaus(F,L*.34,F.L-.002,yM+.001,.008,.012,.019,'L',c);
  for(let i=0;i<n;i++){const y=yM+i*h;for(const f of[.085,.225])F.hueco(L*f,.0275,y+.022,.033,5,mk);
   // cuerpo de la derecha: vuela un poco y marca cada planta con una cornisa fina que dobla la esquina
   F.banda(L*.315,F.L,y+.056,y+h+.0205,0,.0095,'E',c);F.banda(L*.315,F.L,y+.0185,y+.0215,.0085,.0125,'L',g);F.banda(L*.315,F.L,y+.0545,y+.0575,.0085,.0125,'L',g);
   for(const[a,b,k]of[[L*.32,L*.655,2],[L*.675,L*.995,2],[L+.002,s2-.002,3],[s2+.004,F.L-.004,2]])for(let j=0;j<k;j++)F.hueco(a+(b-a)*(j+.5)/k,(b-a)/k*.93,y+.0215,.0335,5,null,.0035)}
  F.banda(0,F.L,yT+.012,yT+.017,-.004,.0135,'L',g);for(let k=0;k<6;k++)F.hueco(L*(k+.5)/6,.036,yE+.012,.036,1,mk);for(let k=0;k<3;k++)F.hueco(L+LA*(k+.5)/3,LA/3*.86,yE+.012,.036,1,null);
  bajos(F,.004,L-.002,6,yE-.004,[3,1,2,4,1,5]);bajos(F,L+.002,s2-.002,3,yE-.004,[1,1,1],.0022);bajos(F,s2+.003,F.L-.003,2,yE-.004,[4,2]);
  const P=borde(F).concat([w,O(.577,.12)]);tapa(P,yT+.01);cierra([fin,w,O(.577,.12),S],yb,yT+.012,'E',0xdddbd4);
  // torre: cuatro cuerpos cada vez más pequeños sobre la esquina
  let y=yT+.014;for(const[R,a,H]of[[1,.105,.062],[.82,.07,.058],[.62,.04,.05],[.42,.022,.042]]){const r2=r*R,B=arco(cc,r2,nO,nN),b=.9*a,T=cara([[B[0][0]-.4159*a,B[0][1]+.9094*a],B[0],B[1],B[2],[B[2][0]-.9603*b,B[2][1]-.2785*b]]),Q=borde(T),z=[Q[0][0]-.9603*(b+r2*.9),Q[0][1]-.2785*(b+r2*.9)];T.muro(0,T.L,y,y+H,'E',c);const nv=Math.max(3,Math.round(T.L/.034));for(let k=0;k<nv;k++)T.hueco(T.L*(k+.5)/nv,T.L/nv*.8,y+H*.3,H*.5,5,null);T.banda(0,T.L,y+H-.003,y+H+.002,-.003,.006,'L',g);cierra([Q[Q.length-1],z,Q[0]],y,y+H,'E',0xe2e0da);tapa(Q.concat([z]),y+H);y+=H}
  for(const[rr,H]of[[.012,.022],[.007,.02],[.0025,.03]]){const g_=new THREE.CylinderGeometry(rr*.8,rr,H,10);g_.translate(cc[0],y+H/2,cc[1]);vol.push(g_);y+=H}
  // terraza con barandilla y pérgola detrás de la torre
  for(let i=0;i<4;i++){const p=O(.60+i*.05,.06);caja('E',0xdedcd6,p[0],p[1],.03,.028,yT+.01,yT+.035+.006*i)}}
 // ---------------------------------------------------------------- Q3: nº 1-3, granito, esquina redonda y torre con linterna
 {const NN=E(0),r=.046,cc=[NN[0]-(nE[0]+nN[0])*r*.95,NN[1]-(nE[1]+nN[1])*r*.95],A=arco(cc,r,nN,nE),e=E(0,.125),S=E(.40),F=cara([e,A[0],A[1],A[2],S]),[yb,y0]=F.suelo(),c=0xe2dccd,cl=0xece7da,L0=F.T[0].l,LA=F.T[1].l,s1=L0+LA,L=F.T[2].l,yE=y0+.102,yM=yE+.068,n=9,h=.0735,yT=yM+n*h,mk=['G',cl,.002,.0018];F.muro(0,F.L,yb,yE,'G',0xc3b69d);F.muro(0,F.L,yE,yT,'G',c);F.banda(0,F.L,yE-.005,yE,0,.006,'G',cl);F.banda(0,F.L,yM-.006,yM,0,.0125,'G',cl);
  balaus(F,L0*.1,s1+L*.12,yM,.0075,.0115,.021,'G',cl);balaus(F,s1+L*.3,s1+L*.52,yM,.0075,.0115,.021,'G',cl);balaus(F,s1+L*.72,s1+L*.98,yM,.0075,.0115,.021,'G',cl);
  const col=[[.07,.0125],[.17,.0235],[.31,.0235],[.42,.0125],[.52,.0235],[.65,.0235],[.76,.0125],[.86,.0235],[.96,.013]];
  for(let i=0;i<n;i++){const y=yM+i*h;for(const[f,w]of col)F.hueco(s1+L*f,w,y+.021,.036,0,mk);for(const f of[.2,.62])F.hueco(L0*f,.0215,y+.021,.036,0,mk);for(let k=0;k<3;k++)F.hueco(L0+LA*(k+.5)/3,LA/3*.8,y+.021,.036,5,null);F.banda(L0-.001,s1+.001,y+.0165,y+.0195,0,.0032,'G',cl);F.banda(L0-.001,s1+.001,y+.0585,y+.0615,0,.0032,'G',cl);
   if(i===n-2)for(const f of[.24,.7])for(const q of[-1])F.banda(s1+L*(f-.115),s1+L*(f+.115),y-.004,y+.003,0,.0105,'G',cl),balaus(F,s1+L*(f-.115),s1+L*(f+.115),y+.003,.006,.01,.018,'G',cl)}
  for(const f of[.125,.355,.585,.815])F.banda(s1+L*f-.0035,s1+L*f+.0035,yT-2*h,yT,0,.006,'G',cl);
  F.banda(0,F.L,yT,yT+.007,-.004,.0115,'G',cl);F.banda(0,F.L,yT+.007,yT+.02,-.004,.003,'G',c);for(const f of[.24,.7]){balaus(F,s1+L*(f-.115),s1+L*(f+.115),yT+.02,-.003,.002,.018,'G',cl)}
  for(let k=0;k<8;k++)F.hueco(s1+L*(k+.5)/8,.03,yE+.012,.038,1,mk);for(let k=0;k<3;k++)F.hueco(L0+LA*(k+.5)/3,LA/3*.88,yE+.012,.038,1,null);for(let k=0;k<2;k++)F.hueco(L0*(k+.5)/2,.028,yE+.012,.038,1,mk);
  bajos(F,.004,L0-.003,2,yE-.006,[2,4]);bajos(F,L0+.002,s1-.002,3,yE-.006,[1,1,1],.0024);bajos(F,s1+.004,F.L-.004,8,yE-.006,[1,3,2,4,5,2,1,4]);
  const P=borde(F).concat([E(.40,.125)]);tapa(P,yT+.008);cierra([S,E(.40,.125),e],yb,yT+.02,'M',0xd2cbbd);azotea([E(.12,.03),E(.38,.03),E(.38,.11),E(.12,.11)],yT+.008,5);
  // torre redonda: dos cuerpos, linterna de columnas y cupulín
  let y=yT+.008;for(const[R,H]of[[.98,.075],[.86,.066]]){const T=cara([[cc[0]+r*R,cc[1]],{c:cc,r:r*R,a0:0,a1:2*Math.PI}]);T.muro(0,T.L-1e-4,y,y+H,'G',c);for(let k=0;k<10;k++)T.hueco(T.L*(k+.5)/10,T.L/10*.66,y+H*.28,H*.5,0,null);T.banda(0,T.L-1e-4,y+H-.004,y+H+.002,-.004,.0065,'G',cl);const g=new THREE.CylinderGeometry(r*R,r*R,.002,20);g.translate(cc[0],y+H,cc[1]);vol.push(g);y+=H}
  for(let k=0;k<8;k++){const a=k*Math.PI/4,g=new THREE.CylinderGeometry(.0028,.0032,.044,6);g.translate(cc[0]+Math.cos(a)*r*.58,y+.022,cc[1]+Math.sin(a)*r*.58);vol.push(g)}{const g=new THREE.CylinderGeometry(r*.34,r*.36,.044,10);g.translate(cc[0],y+.022,cc[1]);vol.push(g)}y+=.044;for(const[a,b,H]of[[.74,.74,.006],[.62,.68,.01],[.36,.6,.008]]){const g=new THREE.CylinderGeometry(r*a,r*b,H,16);g.translate(cc[0],y+H/2,cc[1]);vol.push(g);y+=H}}
 // ---------------------------------------------------------------- Q2: nº 5, mirador semicircular sobre columnas
 {const N=E(.40),S=E(.545),F=cara([N,S]),[yb,y0]=F.suelo(),L=F.L,c=0xdcc9b6,cl=0xe6d8c8,yB=y0+.175,n=8,h=.0735,yT=yB+n*h,mk=['L',0xefece4,.0014,.0012];F.muro(0,L,yb,yT+.03,'E',c,-.012);
  const m=E(.4725,.008),R=.052,q=Math.PI*.44,t0=Math.atan2(nE[1],nE[0]),dN=[.4216,-.9068],sg=(Math.cos(t0+.5)*dN[0]+Math.sin(t0+.5)*dN[1])>0?1:-1,B=cara([[m[0]+Math.cos(t0+sg*q)*R,m[1]+Math.sin(t0+sg*q)*R],{c:m,r:R,a0:t0+sg*q,a1:t0-sg*q}]);
  for(let i=0;i<n;i++){const y=yB+i*h;B.muro(0,B.L,y,y+.02,'E',cl);B.muro(0,B.L,y+.058,y+h,'E',cl);for(let k=0;k<7;k++)B.hueco(B.L*(k+.5)/7,B.L/7*.97,y+.02,.038,k%3===1?0:5,null,-.0006);B.banda(0,B.L,y-.002,y+.002,-.002,.003,'L',0xcbb6a2);for(const f of[.055,.945])F.hueco(L*f,.0135,y+.02,.036,0,mk,-.012)}
  // vientre del mirador, columnas y porche con doble altura
  {const Q=borde(B);for(let i=0;i+1<Q.length;i++)K('L').q([Q[i][0],yB-.002,Q[i][1]],[Q[i+1][0],yB-.002,Q[i+1][1]],[m[0],yB-.002,m[1]],[m[0],yB-.002,m[1]],DN,null,hex(0xb79f8a));tapa(Q,yT+.002);B.banda(0,B.L,yT-.002,yT+.012,-.003,.003,'E',cl);for(const f of[.2,.5,.8]){const p=B.X(B.L*f,-.009,0),yg=alt([p[0],p[2]]),g=new THREE.CylinderGeometry(.0058,.0058,yB-yg,12);g.translate(p[0],(yB+yg)/2,p[2]);vol.push(g)}}
  F.banda(0,L,yT+.03,yT+.034,-.02,-.006,'L',0xcbb6a2);for(let k=0;k<4;k++)F.hueco(L*(k+.5)/4,L/4*.9,y0+.108,.05,2,null,-.012);F.banda(0,L,y0+.094,y0+.106,-.012,-.004,'L',0xc7b5a4);bajos(F,.004,L-.004,4,y0+.094,[0,4,2,3],-.0108);const P=[N,S,E(.545,.125),E(.40,.125)].map((p,i)=>i<2?[p[0]+.9603*.012,p[1]+.2785*.012]:p);tapa(P,yT+.02);cierra([S,P[2],P[3],N],yb,yT+.03,'E',0xcdbba9);azotea(P,yT+.02,2)}
 // ---------------------------------------------------------------- Q1: nº 7, petos corridos y techos de madera
 {const N=E(.545),S=[97.29,22.89],X=[97.686,23.02],p1=hacia(S,N,.034),p2=hacia(S,X,.034),F=cara([N,p1,p2,X]),[yb,y0]=F.suelo(),c=0xe3dfd8,L0=F.T[0].l,LC=F.T[1].l,s1=L0+LC,L=F.T[2].l,yE=y0+.1,y1=yE+.112,n=8,h=.0725,yT=y1+n*h,ter=s1+L*.62;F.muro(0,F.L,yb,y1,'E',c);F.muro(0,ter,y1,yT,'L',0x6a4f3e);F.muro(ter,F.L,y1,yT+.02,'E',c);
  // zócalo alto de placas claras con dos cintas de ventanas
  for(let s=.02;s<F.L;s+=.036)F.banda(s,s+.0006,yE,y1,0,.0004,'L',0xc6c2ba);for(const[y,a,b]of[[yE+.012,.05,.92],[yE+.062,.03,.97]])for(let s=F.L*a;s<F.L*b-.03;s+=.0325)if(!(s>s1-.03&&s<s1+.01))F.hueco(s+.016,.0315,y,.026,1,null);
  for(let i=0;i<n;i++){const y=y1+i*h,az=i===0||i>=6;
   // peto inclinado: bordes en voladizo, techo de madera debajo y cristales al fondo
   F.banda(0,ter,y,y+.03,0,.021,'E',0xe9e5de);F.banda(0,ter,y-.0022,y,0,.0205,'L',0x7d5138);F.banda(0,ter,y+.03,y+.0318,.017,.0215,'L',0xb9b4ab);for(let s=.003,k=0;s<ter-.03;s+=.0305,k++)F.hueco(s+.0152,.0296,y+.0305,h-.034,az&&(k%7<5)?1:7,null,az&&(k%7<5)?.012:.0009);
   if(i<n)for(let k=0;k<4;k++)F.hueco(ter+(F.L-ter)*(k+.5)/4,.031,y+.024,.03,1,['L',0xcfcbc3,.0012,.001])}
  F.banda(0,F.L,yT,yT+.024,-.004,.014,'E',0xe9e5de);const back=[[97.845,22.758],[97.425,22.63]],P=[N,p1,p2,X,...back];tapa(P,yT+.012);cierra([X,...back,N],yb,yT+.02,'E',0xd5d0c7);
  {const En=[[97.44,22.72],[97.40,22.84],[97.66,22.92],[97.72,22.80]];for(let i=0;i<4;i++)plano(En[(i+1)%4],En[i],yT+.012,yT+.07,'E',0xd9d5cc),plano(En[i],En[(i+1)%4],yT+.012,yT+.07,'E',0xd9d5cc);tapa(En,yT+.07)}azotea(P,yT+.012,6);
  bajos(F,.004,L0-.002,4,yE-.004,[4,1,2,5]);F.bajo(L0+.003,s1-.003,0,yE-.004,1);bajos(F,s1+.004,F.L-.004,6,yE-.004,[0,3,2,4,5,1]);F.banda(0,F.L,yE-.004,yE,0,.005,'L',0xbdb8af)}
 // ---------------------------------------------------------------- plaza de la mediana
 {const W=s=>gvdBorde(s,1)+.006,R=s=>gvdBorde(s,2)-.006,pt=(s,o,y)=>{const p=gvdEje(s,o);return[p[0],alt(p)+y,p[1]]},EL=.0105,PLA={mata:[],arbol:[],seto:[]},ver=[0xe2ded2,0xcfd0b0,0xb4bca8,0xd8d6b4];
  const isla=(s0,s1,suelo)=>{const n=Math.ceil((s1-s0)/.05);for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,m=4;for(let j=0;j<m;j++){const o=(s,k)=>W(s)+(R(s)-W(s))*k/m;const q=(s,k)=>pt(s,o(s,k),EL),A=q(a,j),B=q(b,j),C=q(b,j+1),D=q(a,j+1),uv=p=>[p[0]/.075,p[2]/.07];K('G').q(A,B,C,D,UP,[uv(A),uv(B),uv(C),uv(D)],hex(suelo((a+b)/2,(j+.5)/m)))}
    for(const[f,d]of[[W,-1],[R,1]]){const A=f(a),B=f(b);K('G').prisma([pt(a,A,-.006),pt(b,B,-.006),pt(b,B+d*.0035,-.006),pt(a,A+d*.0035,-.006)],[pt(a,A,EL+.0004),pt(b,B,EL+.0004),pt(b,B+d*.0035,EL+.0004),pt(a,A+d*.0035,EL+.0004)],hex(0xb9b5ac))}}
   for(const s of[s0,s1])K('G').prisma([pt(s-.0018,W(s),-.006),pt(s+.0018,W(s),-.006),pt(s+.0018,R(s),-.006),pt(s-.0018,R(s),-.006)],[pt(s-.0018,W(s),EL+.0004),pt(s+.0018,W(s),EL+.0004),pt(s+.0018,R(s),EL+.0004),pt(s-.0018,R(s),EL+.0004)],hex(0xb9b5ac))};
  // caja en el marco de la mediana: de s0 a s1 y de o0 a o1, alturas desde el suelo de la plaza en el centro
  const cj=(m,s0,s1,o0,o1,h0,h1,c,yr)=>{const y=yr==null?null:yr,P=(s,o,h)=>{const p=gvdEje(s,o);return[p[0],(y==null?alt(p)+EL:y)+h,p[1]]};K(m).prisma([P(s0,o0,h0),P(s1,o0,h0),P(s1,o1,h0),P(s0,o1,h0)],[P(s0,o0,h1),P(s1,o0,h1),P(s1,o1,h1),P(s0,o1,h1)],hex(c))};
  const parterre=(s0,s1,k0,k1,ar)=>{const o=(s,k)=>W(s)+(R(s)-W(s))*k;cj('G',s0,s1,o((s0+s1)/2,k0),o((s0+s1)/2,k1),-.004,.009,0xa8a49b);cj('L',s0+.003,s1-.003,o((s0+s1)/2,k0)+.003,o((s0+s1)/2,k1)-.003,.004,.0094,0x4a4a2c);const n=Math.round((s1-s0)*(k1-k0)*900*(LT?.5:1));for(let i=0;i<n;i++){const s=s0+.008+(s1-s0-.016)*rn(),p=pt(s,o(s,k0+.06+(k1-k0-.12)*rn()),EL+.008);PLA.mata.push([p[0],p[1],p[2],.55+rn()*.45,rn()*6,rn()<.24?0xd9655c:ver[i&3]])}for(const[s,k,e]of ar||[]){const p=pt(s,o(s,k),EL+.008);PLA.arbol.push([p[0],p[1],p[2],e,rn()*6,ver[1]])}};
  // antes del cruce: punta de la isleta de las rampas
  isla(7.30,7.565,()=>0xd2cec6);parterre(7.335,7.50,.12,.88,[[7.39,.5,.95],[7.46,.5,.85]]);
  isla(7.845,8.60,(s,k)=>(Math.floor(s*30)+Math.floor(k*4))%5===0?0xc9a79c:0xd6d2ca);parterre(7.875,7.955,.14,.86,[[7.90,.5,.9]]);
  // fuente: pilón de granito, agua, la viga inclinada y el monumento
  {const s0=8.0,s1=8.215,oc=(W(8.1)+R(8.1))/2,a=.052,c=gvdEje(8.1,oc);let y=-9;for(const s of[s0,s1])for(const o of[-a,a])y=Math.max(y,alt(gvdEje(s,oc+o))+EL);cj('G',s0,s1,oc-a,oc-a+.005,-.03,.019,0xa39f95,y);cj('G',s0,s1,oc+a-.005,oc+a,-.03,.019,0xa39f95,y);cj('G',s0,s0+.005,oc-a,oc+a,-.03,.019,0xa39f95,y);cj('G',s1-.005,s1,oc-a,oc+a,-.03,.019,0xa39f95,y);cj('L',s0+.004,s1-.004,oc-a+.004,oc+a-.004,-.02,.0115,0x4f7276,y);{const P=[[s0+.005,oc-a+.005],[s1-.005,oc-a+.005],[s1-.005,oc+a-.005],[s0+.005,oc+a-.005]].map(q=>{const p=gvdEje(q[0],q[1]);return[p[0],y+.0135,p[1]]});K('Z').q(P[0],P[1],P[2],P[3],UP)}
   // viga: sube hacia la Gran Vía (sur) y baja hacia Urzáiz
   const v=(s,o,h)=>{const p=gvdEje(s,o);return[p[0],y+h,p[1]]},w=.0135,H0=.062,H1=.03;K('G').prisma([v(s0-.012,oc-w,H0-.017),v(s1-.045,oc-w,H1-.017),v(s1-.045,oc+w,H1-.017),v(s0-.012,oc+w,H0-.017)],[v(s0-.012,oc-w,H0),v(s1-.045,oc-w,H1),v(s1-.045,oc+w,H1),v(s0-.012,oc+w,H0)],hex(0x9d988e));cj('G',s0+.05,s0+.095,oc-.011,oc+.011,-.01,.04,0x8f8b82,y);
   for(const o of[-.03,.03])for(let j=0;j<5;j++){const t=j/5,u=(j+1)/5,f=k=>v(s1-.012-k*.05,oc+o,.015+.075*k*(1-k)*1.6);const A=f(t),B=f(u);K('Z').q(A,B,[B[0]+.0012,B[1],B[2]+.0012],[A[0]+.0012,A[1],A[2]+.0012],null)}
   // las figuras: el grupo que ya existía, traído a la viga, 1,7 veces más grande e inclinado con ella
   const mueve=()=>{const g=PZE.GR;if(!g||!PZE.listoR)return false;const[cx,cz]=PZE.RD,yo=(g.children[2]||g.children[0]).position.y,k=1.7,p=gvdEje((s0+s1-.057)/2,oc);g.children[0].visible=g.children[1].visible=false;g.traverse(o=>{o.matrixAutoUpdate=true;o.userData.noLote=true;if(o.isMesh)o.layers.set(0)});g.position.set(0,0,0);const I=new THREE.Group();I.name='osRedeiros';I.position.set(p[0],y+(H0+H1)/2,p[1]);
     const ej=gvdEje(1,0),e0=gvdEje(0,0),dir=new THREE.Vector3(ej[0]-e0[0],-(H0-H1)/(s1-s0-.033),ej[1]-e0[1]).normalize(),hor=new THREE.Vector3(.348,0,-.938).normalize();I.quaternion.setFromUnitVectors(hor,dir);I.scale.setScalar(k);g.position.set(-cx,-yo,-cz);scene.add(I);I.add(g);I.updateMatrixWorld(true);GVU.red=1;return true};if(!mueve()){let v_=0;const iv=setInterval(()=>{if(mueve()||++v_>60)clearInterval(iv)},1500)}}
  // bolas de granito sobre dado, bancos y farola baja
  for(const[s,k]of[[7.975,.12],[7.975,.88],[8.245,.12],[8.245,.88],[8.57,.2],[8.57,.8]]){const o=W(s)+(R(s)-W(s))*k,p=pt(s,o,EL);cj('G',s-.0075,s+.0075,o-.0075,o+.0075,0,.017,0xaaa69c);const g=new THREE.SphereGeometry(.0085,LT?8:14,LT?6:10);g.scale(1,1.5,1);g.translate(p[0],p[1]+.028,p[2]);vol.push(g)}
  for(const[s,k]of[[8.27,.5],[8.31,.5]]){const o=W(s)+(R(s)-W(s))*k;cj('L',s-.0035,s+.0035,o-.018,o+.018,.0095,.0115,0x8a6242);for(const q of[-.014,.014])cj('N',s-.003,s+.003,o+q-.001,o+q+.001,0,.0095,0x33373b)}
  // marquesina del aparcamiento: zócalo oscuro, cristal, cubierta plana, escalera hacia abajo y panel
  {const s0=8.365,s1=8.525,oc=(W(8.44)+R(8.44))/2+.006,a=.036;let y=-9;for(const s of[s0,s1])for(const o of[-a,a])y=Math.max(y,alt(gvdEje(s,oc+o))+EL);cj('N',s0,s1,oc-a,oc-a+.003,-.03,.02,0,y);cj('N',s0,s1,oc+a-.003,oc+a,-.03,.02,0,y);cj('N',s1-.003,s1,oc-a,oc+a,-.03,.02,0,y);cj('N',s0-.006,s1+.008,oc-a-.007,oc+a+.007,.07,.0775,0,y);cj('L',s0+.01,s1-.004,oc-a+.004,oc+a-.004,-.002,.0012,0x2a2d30,y);for(let k=0;k<8;k++)cj('L',s0+.03+k*.014,s0+.043+k*.014,oc-.012,oc+a-.005,-.002,.0125-k*.0013,0x8f8c85,y);
   for(let k=0;k<=5;k++){const s=s0+(s1-s0-.002)*k/5;for(const o of[oc-a,oc+a-.0018])cj('N',s,s+.0018,o,o+.0018,.02,.07,0,y)}const v=(s,o,h)=>{const p=gvdEje(s,o);return[p[0],y+h,p[1]]};for(const o of[oc-a+.001,oc+a-.001])K('Z').q(v(s0,o,.02),v(s1,o,.02),v(s1,o,.07),v(s0,o,.07),null);K('Z').q(v(s1-.001,oc-a,.02),v(s1-.001,oc+a,.02),v(s1-.001,oc+a,.07),v(s1-.001,oc-a,.07),null);K('Z').q(v(s0+.001,oc+.006,.004),v(s0+.001,oc+a,.004),v(s0+.001,oc+a,.07),v(s0+.001,oc+.006,.07),null);
   cj('L',s0+.004,s0+.03,oc-a-.0022,oc-a-.0004,.018,.062,0x1d4f9c,y);cj('L',s0+.0185,s0+.022,oc-a-.0028,oc-a-.0022,.03,.054,0xf4f4f0,y);for(const[h0,h1]of[[.0505,.054],[.0405,.044]])cj('L',s0+.0115,s0+.0185,oc-a-.0028,oc-a-.0022,h0,h1,0xf4f4f0,y);cj('L',s0+.0115,s0+.0145,oc-a-.0028,oc-a-.0022,.044,.0505,0xf4f4f0,y)}
  for(const k in PLA)pgvPone(G,k,PLA[k])}
 monta(G,GVU,GVU_Z);GVU.ms=Math.round(performance.now()-t0)}
// ---------- fin de gvurzaiz.js
