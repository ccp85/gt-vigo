// ================= Golf: el campo de cerca (golfcampo.js, lo mete edit_golfjuego.py detrás de golfjuego.js) =================
// Mientras juegas, cada hoyo se viste con su propia alfombra sobre el terreno (gcHoyo): relieve de golf de verdad (greens en alto con
// caídas, búnkeres hundidos con labio, salidas en meseta, lomas en la calle), pintura nítida con franjas de corte y un parche de mucho
// detalle que sigue a la bola (gcParche), hierba en 3D alrededor (gcHierba), bandera que ondea, hoyo con su cazoleta, árboles contra los
// que choca la bola (gcArbol) y la rejilla de caídas del green (gcCaidas). Al salir, todo vuelve a como estaba.
// Marco del hoyo: u a lo largo (de la salida al green), v de través, en unidades del juego (1 m = GJK).
// el motor nuevo (WebGPU) aclara más los verdes: se oscurecen un poco para que el césped tenga cuerpo
const gcTono=()=>R.isWebGPURenderer?new THREE.Color().setRGB(.64,.7,.5):new THREE.Color(1,1,1);
const GC={h:null,g:null,H:null,arb:null,arbR:0,pat:null,hz:null};
const gcS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const gcN1=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
const gcN=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return(gcN1(i,j)*(1-a)+gcN1(i+1,j)*a)*(1-b)+(gcN1(i,j+1)*(1-a)+gcN1(i+1,j+1)*a)*b};
// altura del terreno en (t, s): rejilla del césped de peinador.js (ya calculada) y, donde no hay, se pide al juego; suavizada
function gcBase(t,s){const G=GOLF.caja,st=window.LITE?.1:.06,ns=Math.ceil((G[3]-G[2])/st),nt=Math.ceil((G[1]-G[0])/st);
 if(!GC.hz||GC.hz.ces!==PEI.golf.cesped)GC.hz={ces:PEI.golf.cesped,A:new Map()};const A=GC.hz.A,pos=GC.hz.ces&&GC.hz.ces.geometry.attributes.position.array;
 const h=(i,j)=>{const k=i*4096+j;let v=A.get(k);if(v!==undefined)return v;const[x,z]=gjW(G[0]+i*st,G[2]+j*st);v=null;if(pos&&i>=0&&j>=0&&i<=nt&&j<=ns){const q=(i*(ns+1)+j)*3;if(Math.abs(pos[q]-x)<.002&&Math.abs(pos[q+2]-z)<.002)v=pos[q+1]-.0018}
  if(v==null){const r=sueloRap(x,z);v=r==null?groundY(x,z):r}A.set(k,v);return v};
 const a=(t-G[0])/st,b=(s-G[2])/st,i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,cr=(p0,p1,p2,p3,x)=>p1+.5*x*(p2-p0+x*(2*p0-5*p1+4*p2-p3+x*(3*(p1-p2)+p3-p0)));
 const r=[];for(let q=-1;q<3;q++)r.push(cr(h(i+q,j-1),h(i+q,j),h(i+q,j+1),h(i+q,j+2),g));return cr(r[0],r[1],r[2],r[3],f)}
// ---- formas del hoyo, orgánicas
const gcRG=(h,a)=>h.g*(1+.13*Math.sin(2*a+h.n*1.9)+.07*Math.sin(3*a+h.n*2.7));                 // borde del green
const gcRB=(b,a)=>b[2]*(1+.2*Math.sin(2*a+b[0]*7)+.12*Math.sin(3*a+b[1]*11)+.06*Math.sin(5*a+b[0]*3));   // borde del búnker
const gcAC=(h,u)=>.2*(1+.2*Math.sin(u*1.9+h.n)+.12*Math.sin(u*4.3+h.n*2.2))*(h.par===3?.72:1);       // media calle
function gcMarco(h){const a=h.pts[0],b=h.gT,L=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/L,(b[1]-a[1])/L];
 const F={L,e,o:a,u0:h.prac?-.012:-.42,u1:L+(h.prac?.12:.72),V:.72,uv:(t,s)=>{const x=t-a[0],y=s-a[1];return[x*e[0]+y*e[1],-x*e[1]+y*e[0]]},ts:(u,v)=>[a[0]+u*e[0]-v*e[1],a[1]+u*e[1]+v*e[0]]};
 F.xz=(u,v)=>{const q=F.ts(u,v);return gjW(q[0],q[1])};F.de=(x,z)=>{const q=gjTS(x,z);return F.uv(q[0],q[1])};
 F.cup=F.uv(...gjTS(...h.cup));F.eje=h.pts.map(p=>F.uv(p[0],p[1]));
 F.bk=[...h.b,...(GOLF.bunker_calle||[])].map(b=>{const q=F.uv(b[0],b[1]);return[q[0],q[1],b[2]]}).filter(b=>b[0]>F.u0+.3&&b[0]<F.u1-.2&&Math.abs(b[1])<F.V-.25&&b[0]>.35);
 F.dia=(h.mas||[]).map(d=>[...F.uv(d[0],d[1]),d[2],d[3]]);
 F.vc=u=>{const E=F.eje;for(let i=1;i<E.length;i++)if(u<=E[i][0]||i===E.length-1){const f=Math.max(0,Math.min(1,(u-E[i-1][0])/(E[i][0]-E[i-1][0]||1)));return E[i-1][1]+(E[i][1]-E[i-1][1])*f}return 0};return F}
// qué hay en (u, v) del hoyo que se juega
function gcLie(u,v){const h=GC.h,F=GC.F,du=u-F.L,d=Math.hypot(du,v);for(const b of F.bk){const x=u-b[0],y=v-b[1],q=Math.hypot(x,y);if(q<b[2]*1.4&&q<gcRB(b,Math.atan2(y,x)))return'bunker'}
 if(h.prac){for(const q of F.dia)if(Math.hypot(u-q[0],v-q[1])<q[2])return'green';return u<.1&&Math.abs(v)<.25?'salida':'calle'}
 if(d<h.g*1.6){const r=gcRG(h,Math.atan2(v,du));if(d<r)return'green';if(d<r+.05)return'antegreen'}
 if(Math.abs(u)<.1&&Math.abs(v)<.07)return'salida';if(u>h.ini-.06&&u<F.L+.1){const w=gcAC(h,u)*gcS(h.ini-.06,h.ini+.18,u)**.5,c=Math.abs(v-F.vc(u));if(c<w)return'calle';if(c<w+.055)return'semi'}return null}
// ---- alturas: rejilla fina del hoyo con el relieve de golf encima del terreno
const gcOnda=(h,F,u,v)=>{const x=u-F.L,a=h.n*1.7,c=Math.cos(a),s=Math.sin(a),p=x*c+v*s,q=-x*s+v*c,g=h.g;return .4+.25*Math.sin(p/g*1.5+h.n)+.12*Math.sin(q/g*2.1+h.n*2.3)+x/g*.24};   // m
// alrededor del hoyo, más llano: si no, la bola no se pararía cerca
const gcOndas=(h,F,u,v)=>{const o=gcOnda(h,F,u,v),c=gcOnda(h,F,F.cup[0],F.cup[1]),k=gcS(GJK*1.5,GJK*7,Math.hypot(u-F.cup[0],v-F.cup[1]));return c+(o-c)*(.45+.55*k)};
function gcAlturas(h,F){const st=window.LITE?.026:.0145,nu=Math.ceil((F.u1-F.u0)/st),nv=Math.ceil(2*F.V/st),H=new Float32Array((nu+1)*(nv+1)),m=GJK,B=(u,v)=>{const q=F.ts(u,v);return gcBase(q[0],q[1])};
 const bG=B(F.L,0);let cG=0;for(let i=0;i<200;i++){const r=(h.g+.07)*Math.sqrt(i/200),a=i*2.4,b=B(F.L+Math.cos(a)*r,Math.sin(a)*r);cG=Math.max(cG,(b-bG)*.88)}
 let bT=-1e9;for(const[u,v]of[[-.13,-.1],[.13,-.1],[-.13,.1],[.13,.1],[0,0]])bT=Math.max(bT,B(u,v));
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=F.u0+i*st,v=-F.V+j*st,b=B(u,v),bo=Math.min(h.prac?9:u-F.u0,F.u1-u,v+F.V,F.V-v),ed=gcS(0,.26,bo);
  const lo=gcN(u*2.1+h.n*13,v*2.1+7),l2=gcN(u*5.3+h.n*5,v*5.3);let y=b+m*(h.prac?.3+.1*l2:(.32+1.25*lo*lo+.4*l2)*(.35+.65*ed));if(h.prac){H[i*(nv+1)+j]=ed<1?b-.0016+(y-b+.0016)*Math.min(1,ed*1.6):y;continue}
  {const d=Math.hypot(u-F.L,v);if(d<h.g+.4){const k=1-gcS(h.g*1.02+.05,h.g*1.02+.34,d);if(k>0){const pl=bG+(b-bG)*.12+cG+m*(.45+gcOndas(h,F,u,v));y+=(pl-y)*k}}}
  {const k=(1-gcS(.12,.24,Math.abs(u)))*(1-gcS(.09,.2,Math.abs(v)));if(k>0)y+=(bT+m*.55-y)*k}
  for(const q of F.bk){const x=u-q[0],w=v-q[1],d=Math.hypot(x,w);if(d>q[2]*3)continue;const r=d/gcRB(q,Math.atan2(w,x));y+=m*.75*(1-gcS(1.05,2.5,r))*gcS(-.005,.05,Math.hypot(u-F.L,v)-gcRG(h,Math.atan2(v,u-F.L)));if(r<1.06)y-=m*1.35*Math.pow(Math.max(0,1-r*r/1.12),.55)}
  y=Math.max(y,b+.0035);H[i*(nv+1)+j]=ed<1?b-.0016+(y-b+.0016)*Math.min(1,ed*1.6):y}
 return{H,nu,nv,st}}
function gcY(x,z){const g=GC.g;if(!g)return null;const F=GC.F,q=F.de(x,z),a=(q[0]-F.u0)/g.st,b=(q[1]+F.V)/g.st;if(a<0||b<0||a>=g.nu||b>=g.nv)return null;
 const i=a|0,j=b|0,f=a-i,k=b-j,n=g.nv+1,o=i*n+j,H=g.H;return(H[o]*(1-k)+H[o+1]*k)*(1-f)+(H[o+n]*(1-k)+H[o+n+1]*k)*f}
// ---- pintura: la misma función para la alfombra entera y para el parche de cerca. X, Y: de (u, v) a píxeles; e: píxeles por unidad
function gcPatrones(){if(GC.pat)return GC.pat;const mk=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c};
 const briz=(g,n,N,l0,l1,w,al)=>{for(let k=0;k<N;k++){const x=Math.random()*n,y=Math.random()*n,a=-Math.PI/2+(Math.random()-.5)*1.5,l=l0+Math.random()*(l1-l0),v=Math.random();g.strokeStyle=v<.52?`rgba(12,28,6,${al*(.5+v)})`:`rgba(${v>.9?'226,222,150':'186,214,112'},${al*.75*v})`;g.lineWidth=w*(.6+Math.random()*.8);
   for(const ox of[0,-n,n])for(const oy of[0,-n,n]){if(x+ox<-l1||x+ox>n+l1||y+oy<-l1||y+oy>n+l1)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}};
 const N=window.LITE?256:512,Q=N*N/262144;
 return GC.pat={alta:mk(N,(g,n)=>briz(g,n,9000*Q,7,22,1.5,.5)),corta:mk(N,(g,n)=>briz(g,n,15000*Q,3,8,1.1,.32)),green:mk(N,(g,n)=>briz(g,n,17000*Q,2,4,1,.17)),
  arena:mk(N,(g,n)=>{for(let k=0;k<26000*Q;k++){const v=Math.random();g.fillStyle=v<.5?`rgba(120,92,52,${.08+.2*v})`:`rgba(255,250,232,${.2*v})`;g.fillRect(Math.random()*n,Math.random()*n,1+Math.random()*1.4,1+Math.random()*1.2)}
   for(let k=0;k<26;k++){const y=(k+.5)*n/26;g.strokeStyle='rgba(120,92,52,.17)';g.lineWidth=2.2;g.beginPath();for(let x=0;x<=n;x+=8)g.lineTo(x,y+Math.sin(x/n*Math.PI*4)*4);g.stroke();g.strokeStyle='rgba(255,250,235,.2)';g.beginPath();for(let x=0;x<=n;x+=8)g.lineTo(x,y+3+Math.sin(x/n*Math.PI*4)*4);g.stroke()}}),
  nube:mk(256,(g,n)=>{const d=g.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let v=0,a=.5,f=4;for(let o=0;o<4;o++){const p=(x,y)=>gcN1(((x%f)+f)%f+o*77,((y%f)+f)%f),x=i/n*f,y=j/n*f,X=Math.floor(x),Y=Math.floor(y),fx=gcS(0,1,x-X),fy=gcS(0,1,y-Y);v+=a*((p(X,Y)*(1-fx)+p(X+1,Y)*fx)*(1-fy)+(p(X,Y+1)*(1-fx)+p(X+1,Y+1)*fx)*fy);a*=.5;f*=2}
    const k=(j*n+i)*4,q=(v-.47)*3.2;d.data[k]=q>0?178:16;d.data[k+1]=q>0?178:36;d.data[k+2]=q>0?84:8;d.data[k+3]=Math.min(1,Math.abs(q))*62}g.putImageData(d,0,0)})}}
function gcPinta(g,X,Y,e,W,Hh){const h=GC.h,F=GC.F,P=gcPatrones(),m=GJK;
 const rell=(pt,al=1,tam=1)=>{const p=g.createPattern(pt,'repeat'),k=e*m*tam/pt.width;p.setTransform(new DOMMatrix([k,0,0,k,X(0),Y(0)]));g.globalAlpha=al;g.fillStyle=p;g.fillRect(0,0,W,Hh);g.globalAlpha=1};
 const forma=(c,r,ex=0)=>{g.beginPath();for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,q=r(a)+ex;g[i?'lineTo':'moveTo'](X(c[0]+Math.cos(a)*q),Y(c[1]+Math.sin(a)*q))}g.closePath()};
 const calle=ex=>{g.beginPath();const a=h.ini-.06-ex*.6,b=F.L+.02,n=90,p=[];for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,w=(gcAC(h,Math.max(u,h.ini))*gcS(a,a+.24+ex,u)**.5+ex*gcS(a,a+.1,u)),c=F.vc(u);p.push([u,c-w,c+w])}
   p.forEach((q,i)=>g[i?'lineTo':'moveTo'](X(q[0]),Y(q[1])));for(let i=n;i>=0;i--)g.lineTo(X(p[i][0]),Y(p[i][2]));g.closePath()};
 // franjas de corte: tiras paralelas giradas un ángulo; las dos pasadas cruzadas hacen el damero
 const franjas=(ang,paso,c1,c2)=>{g.save();g.translate(X(0),Y(0));g.rotate(-ang);const R=Math.hypot(F.u1-F.u0,2*F.V)*1.1;const cx=0;for(let k=-Math.ceil(R/paso);k<R/paso;k++){g.fillStyle=(k&1)?c1:c2;if(!g.fillStyle)continue;g.fillRect(cx+k*paso*e,-R*e,paso*e+.5,2*R*e)}g.restore()};
 // cancha de prácticas: calle entera a franjas, con sus dianas en anillos
 if(h.prac){g.fillStyle='#64893d';g.fillRect(0,0,W,Hh);franjas(0,.14,'rgba(170,205,96,.18)','rgba(24,52,10,.15)');rell(P.nube,.6,46);rell(P.corta,.8,2);for(const q of F.dia){const c=[q[0],q[1]];forma(c,()=>q[2]+.035);g.fillStyle='#5a8036';g.fill();forma(c,()=>q[2]);g.save();g.clip();g.fillStyle='#7ba24a';g.fillRect(0,0,W,Hh);rell(P.green,.9,1.1);g.restore();
   for(const[k,cl]of[[10,'rgba(255,255,255,.75)'],[5,'rgba(243,200,26,.95)']]){forma(c,()=>k*m);g.strokeStyle=cl;g.lineWidth=Math.max(1.5,m*.28*e);g.stroke()}}return}
 g.fillStyle='#4d6b2e';g.fillRect(0,0,W,Hh);rell(P.nube,1,62);rell(P.nube,.8,17);rell(P.alta,.95,3.2);
 calle(.055);g.save();g.clip();g.fillStyle='#577a34';g.fillRect(0,0,W,Hh);rell(P.nube,.7,40);rell(P.corta,.9,2.6);g.restore();
 calle(0);g.save();g.clip();g.fillStyle='#64893d';g.fillRect(0,0,W,Hh);franjas(.62,.075,'rgba(170,205,96,.20)','rgba(24,52,10,.16)');franjas(-.62,.075,'rgba(170,205,96,.13)','rgba(24,52,10,.11)');rell(P.nube,.55,46);rell(P.corta,.75,1.8);g.restore();
 // salida: meseta segada, con chuletas
 g.save();const T=(a,b)=>{g.beginPath();g.roundRect(X(-a),Y(b),2*a*e,2*b*e,.02*e)};T(.125,.088);g.save();g.clip();g.fillStyle='#577a34';g.fillRect(0,0,W,Hh);rell(P.corta,.9,2.4);g.restore();T(.1,.07);g.clip();g.fillStyle='#6b9242';g.fillRect(0,0,W,Hh);franjas(Math.PI/2,.0232,'rgba(180,214,104,.2)','rgba(24,52,10,.14)');rell(P.corta,.75,1.6);
 for(let k=0;k<22;k++){const u=-.05+gcN1(k,h.n)*.13,v=(gcN1(k+50,h.n)-.5)*.12,r=m*(.05+.07*gcN1(k,9));g.fillStyle=k%3?'rgba(92,70,40,.6)':'rgba(196,178,120,.5)';g.beginPath();g.ellipse(X(u),Y(v),r*2.2*e,r*e,0,0,7);g.fill()}g.restore();
 // green y antegreen
 const c=[F.L,0],rg=a=>gcRG(h,a);forma(c,rg,.05);g.save();g.clip();g.fillStyle='#5f8839';g.fillRect(0,0,W,Hh);rell(P.nube,.4,30);rell(P.corta,.85,1.7);g.restore();
 forma(c,rg);g.save();g.clip();g.fillStyle='#7ba24a';g.fillRect(0,0,W,Hh);franjas(h.n*.9,.0145*1.6,'rgba(196,226,120,.17)','rgba(30,62,14,.13)');rell(P.nube,.32,24);rell(P.green,.9,1.1);g.restore();
 forma(c,rg);g.strokeStyle='rgba(28,54,14,.35)';g.lineWidth=Math.max(1,m*.07*e);g.stroke();
 // búnkeres: borde de hierba, sombra del labio y arena rastrillada
 for(const b of F.bk){const r=a=>gcRB(b,a);forma(b,r,m*.35);g.fillStyle='#47662a';g.fill();forma(b,r);g.save();g.clip();g.fillStyle='#dcc99c';g.fillRect(0,0,W,Hh);rell(P.nube,.25,14);rell(P.arena,1,3);
  forma(b,r);g.strokeStyle='rgba(70,50,24,.5)';g.lineWidth=m*.9*e;g.stroke();g.strokeStyle='rgba(60,42,20,.4)';g.lineWidth=m*.35*e;g.stroke();g.restore()}
 // hoyo: aro blanco de la cazoleta y el fondo oscuro
 {const x=X(F.cup[0]),y=Y(F.cup[1]),r=m*.115*e;if(r>.8){g.fillStyle='#f2f2ea';g.beginPath();g.arc(x,y,r*1.09,0,7);g.fill();const q=g.createRadialGradient(x+r*.25,y+r*.25,0,x,y,r);q.addColorStop(0,'#10130d');q.addColorStop(.75,'#070906');q.addColorStop(1,'#3b3f36');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}}}
// ---- montar un hoyo
function gcHoyo(h){gcFuera();const LT=!!window.LITE,F=gcMarco(h);GC.h=h;GC.F=F;const g=GC.g=gcAlturas(h,F),G=GC.G=new THREE.Group();G.name='golf_hoyo';scene.add(G);if(PEI.golf.banderas)PEI.golf.banderas.visible=false;
 const U=F.u1-F.u0,V=2*F.V,e=Math.min((LT?2048:4096)/U,(LT?512:1500)/V),W=Math.round(U*e),Hh=Math.round(V*e),c=document.createElement('canvas');c.width=W;c.height=Hh;gcPinta(c.getContext('2d'),u=>(u-F.u0)*e,v=>(F.V-v)*e,e,W,Hh);GC.cv=c;GC.ppu=e;
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=LT?4:16;
 const mat=new THREE.MeshStandardMaterial({color:gcTono(),map:tx,roughness:.96,metalness:0}),{nu,nv,st,H}=g,n=nv+1,pos=new Float32Array((nu+1)*n*3),uv=new Float32Array((nu+1)*n*2),idx=new Uint32Array(nu*nv*6);
 for(let i=0,k=0;i<=nu;i++)for(let j=0;j<n;j++,k++){const u=F.u0+i*st,v=-F.V+j*st,q=F.xz(u,v);pos[k*3]=q[0];pos[k*3+1]=H[k];pos[k*3+2]=q[1];uv[k*2]=(u-F.u0)/U;uv[k*2+1]=(v+F.V)/V}
 const a0=pos[0],b0=pos[2],nx=(pos[n*3]-a0)*(pos[5]-b0)-(pos[n*3+2]-b0)*(pos[3]-a0);GC.inv=nx>0;for(let i=0,o=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*n+j,b=a+1,d=a+n,f=d+1;if(GC.inv){idx.set([a,b,d,b,f,d],o)}else idx.set([a,d,b,b,d,f],o);o+=6}
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(pos,3));ge.setAttribute('uv',new THREE.BufferAttribute(uv,2));ge.setIndex(new THREE.BufferAttribute(idx,1));ge.computeVertexNormals();ge.computeBoundingSphere();
 const me=new THREE.Mesh(ge,mat);me.name='golf_alfombra';me.receiveShadow=true;G.add(me);GC.me=me;
 // bandera: palo y paño que ondea con el viento, con el número del hoyo
 if(!h.prac){const m=v=>v*GJK,p=h.cup,y=gjY(p[0],p[1]),B=new THREE.Group();B.position.set(p[0],y,p[1]);const po=new THREE.Mesh(new THREE.CylinderGeometry(m(.022),m(.028),m(2.35),8),new THREE.MeshStandardMaterial({color:0xf4f4f0,roughness:.35}));po.position.y=m(1.175);po.castShadow=true;B.add(po);
  const k=document.createElement('canvas');k.width=192;k.height=128;const x=k.getContext('2d');x.fillStyle='#f3c81a';x.fillRect(0,0,192,128);x.fillStyle='#14324f';x.font='900 92px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(h.n,96,70);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;
  const pg=new THREE.PlaneGeometry(m(.78),m(.52),12,5);pg.translate(m(.39),0,0);const pa=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({map:t,roughness:.7}));pa.position.y=m(2.07);pa.castShadow=true;B.add(pa);
  {const t2=t.clone();t2.wrapS=THREE.RepeatWrapping;t2.repeat.x=-1;t2.needsUpdate=true;pa.add(new THREE.Mesh(pg,new THREE.MeshStandardMaterial({map:t2,side:THREE.BackSide,roughness:.7})))}   // por detrás, el número también del derecho
  G.add(B);GC.ban={B,pa,po,p0:pg.attributes.position.array.slice()}}
 // salida: marcas amarillas de verdad y tee de madera (lo mueve el minijuego)
 if(!h.prac){const m=v=>v*GJK,mt=new THREE.MeshStandardMaterial({color:0xf0c419,roughness:.4});for(const s of[-1,1]){const q=F.xz(m(.35),s*m(3.4)),o=new THREE.Mesh(new THREE.SphereGeometry(m(.11),14,10),mt);o.position.set(q[0],gjY(q[0],q[1])+m(.07),q[1]);o.castShadow=true;G.add(o)}}
 gcHierbaIni();gcCaidasIni();gcArboles();return F}
function gcFuera(){if(GC.G){scene.remove(GC.G);GC.G.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const mt of[].concat(o.material||[])){if(mt.map)mt.map.dispose();mt.dispose()}if(o.isInstancedMesh&&o.dispose)o.dispose()})}Object.assign(GC,{G:null,g:null,h:null,F:null,me:null,par:null,hi:null,cai:null,ban:null,cv:null});if(typeof PEI!=='undefined'&&PEI.golf&&PEI.golf.banderas)PEI.golf.banderas.visible=true}
// ---- parche de detalle: un cuadrado de tam u alrededor de (x, z), pintado a unos 2-3 cm por píxel y fundido por los bordes
function gcParche(x,z,tam){if(!GC.G)return;const F=GC.F,g=GC.g,LT=!!window.LITE,N=LT?768:1536;let[cu,cv]=F.de(x,z);const s=tam/2;cu=Math.max(F.u0+s+.05,Math.min(F.u1-s-.05,cu));cv=Math.max(-F.V+s+.05,Math.min(F.V-s-.05,cv));
 let P=GC.par;if(!P){const c=document.createElement('canvas');c.width=c.height=N;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=LT?4:16;const n=LT?36:72;
  const ge=new THREE.BufferGeometry(),uv=new Float32Array((n+1)*(n+1)*2),idx=[];for(let i=0,k=0;i<=n;i++)for(let j=0;j<=n;j++,k++){uv[k*2]=i/n;uv[k*2+1]=j/n;if(i<n&&j<n){const a=k,b=k+1,d=k+n+1,f=d+1;if(GC.inv)idx.push(a,b,d,b,f,d);else idx.push(a,d,b,b,d,f)}}
  ge.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*(n+1)*3),3));ge.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((n+1)*(n+1)*3),3));ge.setAttribute('uv',new THREE.BufferAttribute(uv,2));ge.setIndex(idx);
  const me=new THREE.Mesh(ge,new THREE.MeshStandardMaterial({color:gcTono(),map:t,roughness:.96,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));me.name='golf_parche';me.receiveShadow=true;me.frustumCulled=false;me.renderOrder=1;GC.G.add(me);P=GC.par={me,c,t,n}}
 if(P.cu===cu&&P.cv===cv&&P.tam===tam)return;Object.assign(P,{cu,cv,tam});const e=N/tam,x0=P.c.getContext('2d');x0.globalCompositeOperation='source-over';gcPinta(x0,u=>(u-cu+s)*e,v=>(cv+s-v)*e,e,N,N);
 x0.globalCompositeOperation='destination-in';const q=x0.createRadialGradient(N/2,N/2,N*.36,N/2,N/2,N*.5);q.addColorStop(0,'#000');q.addColorStop(1,'rgba(0,0,0,0)');x0.fillStyle=q;x0.fillRect(0,0,N,N);x0.globalCompositeOperation='source-over';P.t.needsUpdate=true;
 const pa=P.me.geometry.attributes.position,na=P.me.geometry.attributes.normal,d=.006;for(let i=0,k=0;i<=P.n;i++)for(let j=0;j<=P.n;j++,k++){const w=F.xz(cu-s+tam*i/P.n,cv-s+tam*j/P.n),y=gcY(w[0],w[1]);pa.setXYZ(k,w[0],y+.00012,w[1]);
  const gx=(gjY(w[0]+d,w[1])-gjY(w[0]-d,w[1]))/(2*d),gz=(gjY(w[0],w[1]+d)-gjY(w[0],w[1]-d))/(2*d),l=1/Math.hypot(gx,1,gz);na.setXYZ(k,-gx*l,l,-gz*l)}pa.needsUpdate=na.needsUpdate=true}
// ---- hierba en 3D: matas alrededor de la bola y de la cámara, más altas en el rough, a ras en la calle; ninguna en green ni arena
function gcHierbaIni(){const LT=!!window.LITE,P=[],N=[],C=[],U=[],B=LT?4:6,m=GJK;for(let b=0;b<B;b++){const a=b*2.4+.3,r=.07*Math.sqrt(b/B),ox=Math.cos(a*1.7)*r,oz=Math.sin(a*1.7)*r,w=.0085,le=.05+.05*((b*37%10)/10),hh=.75+.25*((b*53%10)/10),ca=Math.cos(a),sa=Math.sin(a);
   const p=(sx,k)=>[(ox+ca*sx*w*(1-k*.35)-sa*le*k*k),hh*k,(oz+sa*sx*w*(1-k*.35)+ca*le*k*k)],v=[p(-1,0),p(1,0),p(1,.55),p(-1,0),p(1,.55),p(-1,.55),p(-1,.55),p(1,.55),p(0,1)];
   for(const q of v){P.push(q[0]*m,q[1],q[2]*m);N.push(0,1,0);const s=.5+.62*q[1];C.push(s,s,s*.92);U.push(0,q[1])}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
 const mt=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9}),amp=.022*m;GC.uT={value:0};
 // se mece con el viento: en WebGPU con nudos TSL, en WebGL parcheando el sombreador
 try{if(R.isWebGPURenderer&&THREE.TSL){const T=THREE.TSL,uT=GC.uTn=T.uniform(0),nm=new THREE.MeshStandardNodeMaterial({color:gcTono(),vertexColors:true,side:THREE.DoubleSide,roughness:.9}),pl=T.positionLocal,k=T.uv().y;nm.positionNode=pl.add(T.vec3(T.sin(uT.mul(2.1).add(pl.x.mul(150)).add(pl.z.mul(90))).mul(k).mul(amp),0,T.sin(uT.mul(1.6).add(pl.z.mul(170))).mul(k).mul(amp*.6)));nm.normalNode=T.normalize(T.cameraViewMatrix.mul(T.vec4(0,1,0,0)).xyz);GC.mh=nm}
  else{mt.onBeforeCompile=s=>{s.uniforms.uGc=GC.uT;s.vertexShader='uniform float uGc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 gp=instanceMatrix[3].xyz;transformed.x+=sin(uGc*2.1+gp.x*150.+gp.z*90.)*position.y*'+(amp*1.2).toFixed(6)+';');s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')};GC.mh=mt}}catch(e){console.warn('hierba golf',e);GC.mh=mt}
 const n=LT?5000:26000,im=new THREE.InstancedMesh(g,GC.mh,n);im.name='golf_hierba';im.frustumCulled=false;im.receiveShadow=true;im.setColorAt(0,new THREE.Color(1,1,1));im.count=0;GC.G.add(im);GC.hi={im,n,x:1e9,z:1e9}}
function gcHierba(x,z,fx,fz){const I=GC.hi;if(!I||Math.hypot(x-I.x,z-I.z)<.004&&Math.hypot(fx-I.fx,fz-I.fz)<.004)return;Object.assign(I,{x,z,fx,fz});const F=GC.F,m=GJK,A=I.im.instanceMatrix.array,C=I.im.instanceColor.array,LT=!!window.LITE,b=GJ.b;let k=0;
 const cq=new THREE.Color(),col=h=>{cq.set(h);return[cq.r,cq.g,cq.b]},RO=[col('#5d7f36'),col('#6f9040'),col('#527231'),col('#8a9a4c')],CA=[col('#7a9f48'),col('#6f9541')];
 const anillo=(paso,r0,r1,esc)=>{const p=paso*m,R=r1*m,i0=Math.floor((x-R)/p),i1=Math.ceil((x+R)/p),j0=Math.floor((z-R)/p),j1=Math.ceil((z+R)/p);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){if(k>=I.n)return;const a=gcN1(i,j),c=gcN1(i+999,j-333),X=(i+a)*p,Z=(j+c)*p,d=Math.hypot(X-x,Z-z)/m;if(d>=r1*(.8+.2*a)||d<r0*(.8+.2*a))continue;
   const q=F.de(X,Z);if(Math.abs(q[1])>F.V-.03||q[0]<F.u0+.03||q[0]>F.u1-.03)continue;const l=gcLie(q[0],q[1]);if(l==='green'||l==='bunker')continue;const co=l==='calle'||l==='salida'||l==='antegreen';if(co&&d>9)continue;
   const db=b?Math.hypot(X-b.x,Z-b.z)/m:9;if(db<.13)continue;const hh=(co?.018+.012*c:l==='semi'?.035+.03*c:(.07+.09*c)*(.75+.6*gcN(X*9,Z*9)))*esc*(db<.35?.55:1),w=(co?.6:1)*(.8+.5*a)*esc,an=a*6.28,ca=Math.cos(an)*w,sa=Math.sin(an)*w,o=k*16,y=gcY(X,Z);if(y==null)continue;
   A[o]=ca;A[o+1]=0;A[o+2]=-sa;A[o+3]=0;A[o+4]=(a-.5)*.03*m;A[o+5]=hh*m;A[o+6]=(c-.5)*.03*m;A[o+7]=0;A[o+8]=sa;A[o+9]=0;A[o+10]=ca;A[o+11]=0;A[o+12]=X;A[o+13]=y;A[o+14]=Z;A[o+15]=1;
   const T=co?CA[(a*1.99)|0]:RO[(c*c*3.99)|0],v=.82+.36*a;C[k*3]=T[0]*v;C[k*3+1]=T[1]*v;C[k*3+2]=T[2]*v;k++}};
 if(LT){anillo(.2,0,6,1);anillo(.5,6,16,1.7)}else{anillo(.13,0,6.5,1);anillo(.24,6.5,15,1.45);anillo(.5,15,34,2.3)}
 I.im.count=k;I.im.instanceMatrix.needsUpdate=true;I.im.instanceColor.needsUpdate=true}
// ---- caídas del green: puntos que corren cuesta abajo, de verde (llano) a rojo (mucha cuesta)
function gcCaidasIni(){const n=window.LITE?220:520,g=new THREE.CircleGeometry(GJK*.032,10);g.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({transparent:true,opacity:.95,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8}),n);im.setColorAt(0,new THREE.Color(1,1,1));im.name='golf_caidas';im.frustumCulled=false;im.renderOrder=3;im.visible=false;GC.G.add(im);GC.cai={im,n,p:[],t:0}}
function gcCaidas(on,x,z,dt){const I=GC.cai;if(!I)return;I.im.visible=on;if(!on){I.p.length=0;return}const h=GC.h,F=GC.F,m=GJK,cu=h.cup,R=Math.min(h.g*1.1,Math.max(m*4,Math.hypot(cu[0]-x,cu[1]-z)*.75+m*2.5)),cx=(cu[0]+x)/2,cz=(cu[1]+z)/2,A=I.im.instanceMatrix.array,C=I.im.instanceColor.array;I.t+=dt;let k=0;
 const e=m*.4,c=new THREE.Color();if(!I.p.length)for(let i=0;i<I.n;i++){const r=R*Math.sqrt((i+.5)/I.n),a=i*2.39996,X=cx+Math.cos(a)*r,Z=cz+Math.sin(a)*r,q=F.de(X,Z);if(gcLie(q[0],q[1])!=='green')continue;const gx=(gcY(X+e,Z)-gcY(X-e,Z))/(2*e),gz=(gcY(X,Z+e)-gcY(X,Z-e))/(2*e);I.p.push([X,Z,gx,gz,Math.hypot(gx,gz),(i*.618)%1])}
 for(const p of I.p){const f=(I.t*.45+p[5])%1,s=Math.min(1,p[4]/.055),l=m*(.15+s*1.5),X=p[0]-p[2]/(p[4]||1)*l*f,Z=p[1]-p[3]/(p[4]||1)*l*f,y=gcY(X,Z);if(y==null)continue;const o=k*16,w=Math.sin(f*Math.PI)*(.75+.5*s);A.fill(0,o,o+16);A[o]=A[o+5]=A[o+10]=w;A[o+12]=X;A[o+13]=y+m*.025;A[o+14]=Z;A[o+15]=1;c.setHSL(.36*(1-s),.95,.55);C[k*3]=c.r;C[k*3+1]=c.g;C[k*3+2]=c.b;k++}
 I.im.count=k;I.im.instanceMatrix.needsUpdate=true;I.im.instanceColor.needsUpdate=true}
// ---- árboles: los de peinador_inst.json, en una rejilla, para que la bola choque con troncos y copas
function gcArboles(){if(GC.arb||GC.arbP)return;GC.arbP=true;fetch('peinador_inst.json').then(r=>r.json()).then(J=>{const M=new Map(),G=GOLF.caja;let n=0;for(const a of J.arboles){const[t,s]=gjTS(a[0],a[1]);if(t<G[0]-.3||t>G[1]+.3||s<G[2]-.3||s>G[3]+.3)continue;const k=Math.floor(a[0]/.2)+','+Math.floor(a[1]/.2);let L=M.get(k);if(!L)M.set(k,L=[]);L.push(a);n++}GC.arb=M;GC.nArb=n}).catch(e=>{GC.arbP=false;console.warn('árboles golf',e)})}
function gcCercanos(x,z,f){if(!GC.arb)return null;const i=Math.floor(x/.2),j=Math.floor(z/.2);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const L=GC.arb.get((i+a)+','+(j+b));if(L)for(const t of L){const r=f(t,Math.hypot(t[0]-x,t[1]-z));if(r)return r}}return null}
// 'tronco' u 'hoja' si (x, y, z) está dentro de un árbol
const gcArbol=(x,y,z)=>gcCercanos(x,z,(t,d)=>{const h=(y-t[2])/t[4];if(h<0||h>1)return;if(d<GJK*.32&&h<.8)return{q:'tronco',t};const c=t[6]===2?.45:t[6]===1?.42:.28;if(h>c){const k=(h-c)/(1-c)*2-1;if(d<t[3]*.9*Math.sqrt(Math.max(0,1-k*k)))return{q:'hoja',t}}});
// ¿se ve b desde a? (para colocar cámaras sin un árbol delante)
function gcVe(a,b){if(!GC.arb)return true;for(let i=1;i<14;i++){const f=i/14;if(gcArbol(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f))return false}return true}
function gcTick(dt,W){if(!GC.G)return;if(GC.uT)GC.uT.value+=dt*(.6+W.v*.16);if(GC.uTn)GC.uTn.value=GC.uT.value;const B=GC.ban;if(B){B.t=(B.t||0)+dt;const v=W.v,p=B.pa.geometry.attributes.position,a=p.array,q=B.p0,m=GJK,ca=Math.max(0,1-v/3.5);B.pa.rotation.y=W.a;for(let i=0;i<a.length;i+=3){const f=Math.max(0,q[i]/(m*.78)),s=Math.sin(f*6-B.t*(3+v*1.6));a[i]=q[i]*(1-.72*ca*Math.sqrt(f));a[i+1]=q[i+1]-m*.62*ca*f*f+m*.02*s*f;a[i+2]=m*(.05+.014*v)*s*f}p.needsUpdate=true;B.pa.geometry.computeVertexNormals()}}
// ---------- fin de golfcampo
