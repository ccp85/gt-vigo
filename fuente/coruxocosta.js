// ---------- Coruxo: la costa, de O Vao a O Fechiño (coruxocosta.js; la llama corxCrea de coruxo.js) ----------
// Datos en coruxo_detalle.json, clave «costa» (herramientas/coruxo_costa.py), de OpenStreetMap y la ortofoto PNOA:
//  · puntas de granito de O Vao–A Foz, A Foz–O Fechiño y la de Canido: lámina de roca a estratos que entra en el mar y
//    ~1.500 bolos, con algas y agua oscura al pie; se puede andar por encima;
//  · dunas de O Vao con matas de barrón (antes, setos redondos verdes) y pasarelas de madera con barandilla de cuerda;
//  · pinos en lugar de los de cubos de la maqueta; duchas, sillas de socorrista con bandera, caseta de Cruz Roja, aseos,
//    chiringuitos, parque infantil, escuela náutica con piraguas y tablas, gamelas fondeadas;
//  · capela da Nosa Señora do Carme do Vao, campo de fútbol do Vao (gradas, focos, banquillos), pista de futbito, campos de
//    arena y aparcamientos con coches.
function corxCosta(H,C,G,LT){const{tri,quad,arriba,caja,malla,inst,tex,M,PO,panel,rn,mSil,mBor,mCal,mTej,mTie,mAsf,mBla,mGal,mAci,mLuz,mAce,mVal,mLosa,mCas}=H;
 const C3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]},mota=(g,W,Q,n,a,s=1.5)=>{for(let i=0;i<n;i++){const v=rn()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rn()*a})`;g.fillRect(rn()*W,rn()*Q,s,s)}};
 const LOC=(x,z,ux,uz)=>(u,v)=>[x+ux*u-uz*v,z+uz*u+ux*v];
 // ---- roca ----
 const tRoc=tex(256,256,(g,W,Q)=>{g.fillStyle='#cfc6b6';g.fillRect(0,0,W,Q);mota(g,W,Q,9000,.22,2);for(let k=0;k<46;k++){g.strokeStyle=`rgba(${k%3?'60,52,44':'255,250,238'},${.08+rn()*.2})`;g.lineWidth=.6+rn()*2.2;g.beginPath();let x=rn()*W,y=0;g.moveTo(x,y);while(y<Q){y+=22;x+=(rn()-.45)*12;g.lineTo(x,y)}g.stroke()}
   for(let k=0;k<70;k++){g.fillStyle=k%4?'rgba(205,160,62,.20)':'rgba(238,238,230,.35)';g.beginPath();g.arc(rn()*W,rn()*Q,1+rn()*5,0,7);g.fill()}});
 const mRoc=M({map:tRoc,vertexColors:true,roughness:.93}),SECA=C3('#d6ccba'),MOJ=C3('#978b78'),ALG=C3('#4b4d33'),mz=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],cl=v=>Math.max(0,Math.min(1,v));
 const cRoc=y=>y>-.004?mz(MOJ,SECA,cl((y+.004)/.022)):mz(ALG,MOJ,cl((y+.034)/.03));
 {const V=C.roc.v,I=C.roc.i,q=H.cub(mRoc);for(let k=0;k<I.length;k+=3){const P_=[0,1,2].map(j=>{const i=I[k+j]*3;return[V[i],V[i+2],V[i+1]]});const s=(P_[1][2]-P_[0][2])*(P_[2][0]-P_[0][0])-(P_[1][0]-P_[0][0])*(P_[2][2]-P_[0][2]);if(s<0){const t=P_[1];P_[1]=P_[2];P_[2]=t}
   for(const p of P_){q.p.push(...p);q.u.push(p[0]*5,p[2]*3.2);q.c.push(...cRoc(p[1]))}}}
 {const gs=[0,1,2].map(t=>{const g=new THREE.IcosahedronGeometry(1,LT?0:1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.20*Math.sin(x*3.1+t*2+z*2.3)+.13*Math.sin(y*5.3+x*4.1+t);p.setXYZ(i,x*n*1.15,y*n,z*n)}g.computeVertexNormals();const c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const v=mz(MOJ,SECA,cl(p.getY(i)*.9+.55));c.set(v,i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g});
  gs.forEach((g,t)=>inst(g,mRoc,C.bol.filter((b,i)=>i%3===t&&(!LT||i%2===0)).map(b=>[b[0],b[2]+b[3]*b[4]*.25,b[1],b[5],b[3],b[3]*b[4]]),'rocas_coruxo'))}
 // ---- playas de A Foz y de Canido: la arena que el mapa daba por mar ----
 // (arenaReal es el sombreado de arena de orilla.js)
 {const mAre=M({color:0xe9dcbf,roughness:1});try{if(typeof arenaReal==='function')arenaReal(mAre)}catch(e){}COX.mAre=mAre;malla(mAre,C.pla,6)}
 // ---- barrón de las dunas ----
 {const L=[];for(let k=0;k<11;k++){const a=k*2.39,h=.017+.008*(k%3),w=.0007,o=.0016+.0007*(k%4),c=Math.cos(a),s=Math.sin(a),b=.006+.0025*(k%3),P0=[c*o,0,s*o],P1=[c*(o+b*.4),h*.7,s*(o+b*.4)],P2=[c*(o+b*1.25),h,s*(o+b*1.25)];const n=[-s*w,0,c*w];for(const[p,q,r]of[[[P0[0]-n[0],0,P0[2]-n[2]],[P0[0]+n[0],0,P0[2]+n[2]],[P1[0]+n[0]*.7,P1[1],P1[2]+n[2]*.7]],[[P0[0]-n[0],0,P0[2]-n[2]],[P1[0]+n[0]*.7,P1[1],P1[2]+n[2]*.7],[P1[0]-n[0]*.7,P1[1],P1[2]-n[2]*.7]],[[P1[0]-n[0]*.7,P1[1],P1[2]-n[2]*.7],[P1[0]+n[0]*.7,P1[1],P1[2]+n[2]*.7],P2]])L.push(...p,...q,...r)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));{const n=new Float32Array(L.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3))}
  ['#8f9a5c','#a3a468','#7c8a50'].forEach((c,t)=>inst(g,M({color:new THREE.Color(c),roughness:1,side:THREE.DoubleSide}),C.tuf.filter((q,i)=>i%3===t&&(!LT||i%4<2)).map(q=>[q[0],q[2]-.001,q[1],q[0]*41%6.28,q[3]]),'barron_coruxo',false))}
 // ---- pasarelas de madera ----
 const tMad=tex(64,128,(g,W,Q)=>{g.fillStyle='#a58a66';g.fillRect(0,0,W,Q);for(let y=0;y<Q;y+=8){g.fillStyle=`rgba(${rn()>.5?'255,240,210':'60,40,20'},${rn()*.22})`;g.fillRect(0,y,W,7);g.fillStyle='rgba(40,28,16,.55)';g.fillRect(0,y+7,W,1)}}),mMad=M({map:tMad}),mCue=M({color:0xc9b88e}),mTab=M({color:0x8a6f4c});
 for(const P_ of C.pas){const n=P_.length/3;let ac=0;for(let i=0;i+1<n;i++){const x=P_[3*i],z=P_[3*i+1],X=P_[3*i+3],Z=P_[3*i+4],s=(a,b)=>{const y=sueloRap(a,b);return(y==null?P_[3*i+2]:y)+.0045},l=Math.hypot(X-x,Z-z)||1,nx=-(Z-z)/l*.0135,nz=(X-x)/l*.0135,y=s(x,z),Y=s(X,Z);
   quad(mMad,[x+nx,y,z+nz],[x-nx,y,z-nz],[X-nx,Y,Z-nz],[X+nx,Y,Z+nz],1,l*18,undefined,0,ac);quad(mMad,[X+nx,Y,Z+nz],[X-nx,Y,Z-nz],[x-nx,y,z-nz],[x+nx,y,z+nz],1,l*18);ac+=l*18;
   for(const k of[1,-1]){caja(mTab,x+nx*k,y-.012,z+nz*k,.0016,.03,.0016);const h=.0155,a=[x+nx*k,y+h,z+nz*k],b=[X+nx*k,Y+h,Z+nz*k],c=[b[0],b[1]+.001,b[2]],d=[a[0],a[1]+.001,a[2]];quad(mCue,a,b,c,d,1,1);quad(mCue,b,a,d,c,1,1)}}}
 // ---- pinos ----
 for(const[x,z,y,h]of C.pin)if(!arbPon(x,y-.004,z,h*.27,h,'pi')){caja(mTab,x,y,z,.006,h*.6,.006)}
 // ---- servicios de playa ----
 const mRoj=M({color:0xc8282c,roughness:.6}),mAzu=M({color:0x1f5fa8,roughness:.6}),mAma=M({color:0xf2c230,roughness:.6}),mVid=M({color:0x22333d,roughness:.15,metalness:.35}),mBlan=M({color:0xf3f2ec,roughness:.75});
 for(const[x,z,y]of C.duc){caja(mLosa,x,y-.004,z,.026,.007,.026);caja(mAci,x,y,z,.0024,.032,.0024);caja(mAci,x+.004,y+.031,z,.010,.0012,.0024)}
 for(const[x,z,y]of C.soc){for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])caja(mBlan,x+a*.008,y-.004,z+b*.008,.0018,.036,.0018);caja(mBlan,x,y+.030,z,.02,.0018,.02);caja(mRoj,x,y+.032,z+.008,.018,.012,.0016);caja(mBlan,x+.02,y-.004,z,.0014,.075,.0014);for(const s of[1,-1]){const a=[x+.02,y+.058,z],b=[x+.043,y+.057,z+.004],c=[x+.043,y+.0705,z+.004],d=[x+.02,y+.0715,z];s>0?quad(M_ver,a,b,c,d,1,1):quad(M_ver,b,a,d,c,1,1)}}
 for(const[x,z,y]of C.wc){caja(mCal,x,y-.004,z,.06,.044,.034);caja(mBor,x,y+.04,z,.066,.003,.04);caja(mAzu,x-.014,y,z+.0175,.012,.03,.001);caja(mAzu,x+.014,y,z+.0175,.012,.03,.001)}
 const toldo=(x,z,y,c)=>{const n=8,r=.021;caja(mBlan,x,y,z,.0014,.034,.0014);for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283;const A=[x+Math.cos(a)*r,y+.03,z+Math.sin(a)*r],B=[x+Math.cos(b)*r,y+.03,z+Math.sin(b)*r];arriba(i%2?c:mBlan,A,B,[x,y+.038,z],null);tri(mBlan,A,B,[x,y+.0375,z],[0,0],[1,0],[0,1])}};
 for(const[x,z,y]of C.chi){caja(mTab,x,y-.006,z,.17,.01,.10);caja(mMad,x-.03,y+.004,z,.07,.036,.05,0,undefined,16,16);caja(mTab,x-.03,y+.04,z,.082,.003,.062);caja(mVid,x-.03,y+.016,z-.0258,.05,.014,.001);for(const[a,b]of[[.03,-.025],[.03,.025],[.065,0]]){toldo(x+a,z+b,y+.004,a>.05?mAzu:mAma);caja(mBlan,x+a,y+.004,z+b,.012,.012,.012)}}
 {const COL=[mAma,mRoj,mAzu,M({color:0x2f9e8f,roughness:.6}),mBlan];for(const[x,z,y]of C.kay)for(let f=0;f<3;f++)for(let k=0;k<4;k++){const g=new THREE.SphereGeometry(1,8,5);g.scale(.052,.0038,.0068);const px=x+(f-1)*.13,pz=z+(k-1.5)*.022,py=y+.007;const p=g.toNonIndexed().attributes.position;for(let i=0;i<p.count;i+=3){const v=j=>[p.getX(i+j)+px,p.getY(i+j)+py,p.getZ(i+j)+pz];tri(COL[(f*4+k)%5],v(0),v(1),v(2),[0,0],[1,0],[0,1])}}
  for(const[x,z,y]of C.kay)for(const f of[-.2,.2]){caja(mTab,x+f,y,z-.05,.002,.05,.002);caja(mTab,x+f,y,z+.05,.002,.05,.002)}}
 // gamelas fondeadas en O Fechiño
 {const CO=[mBlan,mAzu,M({color:0x2f7d4a}),mRoj];C.bar.forEach(([x,z,a],k)=>{const F=LOC(x,z,Math.cos(a),Math.sin(a)),y=-.034,L=.075,W=.013,p=(u,v,h)=>{const q=F(u,v);return[q[0],y+h,q[1]]},m=CO[k%4],S=[[-L*.5,W*.75],[L*.1,W],[L*.5,W*.55]];
  for(const s of[1,-1])for(let i=0;i<2;i++){const[a0,w0]=S[i],[a1,w1]=S[i+1],q=[p(a0,s*w0*.7,-.004),p(a1,s*w1*.7,-.004),p(a1,s*w1,.013),p(a0,s*w0,.013)];quad(m,...q,1,1);quad(mTab,q[1],q[0],q[3],q[2],1,1)}
  for(const[u,w]of[S[0],S[2]]){const q=[p(u,-w*.7,-.004),p(u,w*.7,-.004),p(u,w,.013),p(u,-w,.013)];quad(m,...q,1,1);quad(mTab,q[1],q[0],q[3],q[2],1,1)}
  for(let i=0;i<2;i++)arriba(mTab,p(S[i][0],-S[i][1]*.8,.001),p(S[i][0],S[i][1]*.8,.001),p(S[i+1][0],S[i+1][1]*.8,.001),p(S[i+1][0],-S[i+1][1]*.8,.001),8);const q=F(-.01,0);caja(mMad,q[0],y+.008,q[1],.006,.002,W*1.9,a);const b=F(.09,.01);caja(mAma,b[0],y+.001,b[1],.006,.007,.006)})}
 // ---- caseta de Cruz Roja y capela do Carme do Vao ----
 {const[x,z,ux,uz,L,W,y]=C.cruz,an=Math.atan2(uz,ux),l=Math.max(L,.1),w=Math.max(W,.055),F=LOC(x,z,ux,uz);caja(mBlan,x,y-.01,z,l,.058,w,an);caja(mRoj,x,y+.046,z,l+.008,.006,w+.008,an);for(const s of[1,-1]){const q=F(l*.28,s*(w/2+.0006));caja(mRoj,q[0],y+.026,q[1],.016,.005,.001,an);caja(mRoj,q[0],y+.0205,q[1],.005,.016,.001,an);const p=F(-l*.2,s*(w/2+.0006));caja(mVid,p[0],y+.018,p[1],.03,.017,.001,an)}}
 {const[x,z,ux,uz,L0,W0,y]=C.cap,L=Math.max(L0,W0),W=Math.min(L0,W0),e=L0>=W0?[ux,uz]:[-uz,ux],F=LOC(x,z,e[0],e[1]),an=Math.atan2(e[1],e[0]),h=.105,t=.05,p=(u,v,a)=>{const q=F(u,v);return[q[0],a,q[1]]};caja(mSil,x,y-.02,z,L+.014,.027,W+.014,an,undefined,12,12);caja(mCal,x,y+.006,z,L,h,W,an);const Y=y+.006+h;
  for(const s of[1,-1]){const A=p(-L/2-.008,s*(W/2+.009),Y-.004),B=p(L/2+.008,s*(W/2+.009),Y-.004),C_=p(L/2+.008,0,Y+t),D=p(-L/2-.008,0,Y+t);quad(mTej,A,B,C_,D,L*24,W*14);quad(mTej,B,A,D,C_,L*24,W*14);tri(mCal,p(s*L/2,-s*W/2,Y),p(s*L/2,s*W/2,Y),p(s*L/2,0,Y+t),[0,0],[1,0],[.5,1]);tri(mCal,p(s*L/2,s*W/2,Y),p(s*L/2,-s*W/2,Y),p(s*L/2,0,Y+t),[0,0],[1,0],[.5,1])}
  for(const u of[-L/2,L/2])for(const v of[-W/2,W/2]){const q=F(u,v);caja(mSil,q[0],y,q[1],.013,h+.006,.013,an,undefined,20,20)}
  const f=F(L/2-.004,0),g=(u,v,m,w,a,hh,d)=>{const q=F(u,v);caja(m,q[0],a,q[1],d,hh,w,an)};g(L/2+.0008,0,mSil,.044,y+.006,.066,.002);g(L/2+.0022,0,H.mMadP||mTab,.03,y+.006,.056,.002);g(L/2+.0012,0,mVid,.014,y+.084,.014,.002);for(const s of[-1,1])g(L/2-.004,s*.013,mSil,.007,Y+t-.012,.05,.012);g(L/2-.004,0,mSil,.036,Y+t+.038,.008,.013);g(L/2-.004,0,mSil,.003,Y+t+.046,.022,.003);g(L/2-.004,0,mSil,.012,Y+t+.058,.003,.003);g(L/2-.004,0,M({color:0x8a6a2e,metalness:.8,roughness:.35}),.011,Y+t+.016,.014,.009)}
 // ---- parque infantil ----
 {const[x,z,ux,uz,L,W,y]=C.par,F=LOC(x,z,ux,uz),an=Math.atan2(uz,ux),p=(u,v,a)=>{const q=F(u,v);return[q[0],a,q[1]]},mCau=M({color:0x3f8fa8}),mCa2=M({color:0xc9693f});caja(mCau,x,y-.03,z,L,.031,W,an);{const q=F(L*.2,0);caja(mCa2,q[0],y+.001,q[1],L*.35,.0008,W*.7,an)}
  const c=F(L*.2,0);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])caja(mRoj,c[0]+a*.016,y,c[1]+b*.016,.003,.05,.003);caja(mAma,c[0],y+.024,c[1],.034,.002,.034);for(let i=0;i<4;i++){const s=.021,A=[[-s,-s],[s,-s],[s,s],[-s,s]],a=A[i],b=A[(i+1)%4];arriba(mVal,[c[0]+a[0],y+.05,c[1]+a[1]],[c[0]+b[0],y+.05,c[1]+b[1]],[c[0],y+.068,c[1]],null)}
  {const A=[c[0]+.017,y+.025,c[1]-.007],B=[c[0]+.017,y+.025,c[1]+.007],D=[c[0]+.066,y+.003,c[1]+.007],E=[c[0]+.066,y+.003,c[1]-.007];quad(mAma,A,B,D,E,1,1);quad(mAma,B,A,E,D,1,1)}
  const w=F(-L*.25,0);for(const s of[-1,1])caja(mAzu,w[0]+s*.026,y,w[1],.003,.046,.003);caja(mAzu,w[0],y+.045,w[1],.055,.003,.003);for(const s of[-.012,.012]){for(const e of[-.004,.004])caja(mGal,w[0]+s+e,y+.013,w[1],.0006,.033,.0006);caja(mRoj,w[0]+s,y+.011,w[1],.011,.002,.006)}
  for(const s of[1,-1])for(let k=0;k<=10;k++){const q=F(-L/2+L*k/10,s*W/2);caja(k%2?mAma:mAzu,q[0],y,q[1],.003,.02,.003)}}
 // ---- campo de fútbol do Vao y pista de futbito ----
 const cancha=(q,mTx,esc)=>{const[x,z,ux,uz,L,W,y]=q,F=LOC(x,z,ux,uz),p=(u,v,a=y)=>{const r=F(u,v);return[r[0],a,r[1]]};arriba(mTx,p(-L/2,-W/2),p(L/2,-W/2),p(L/2,W/2),p(-L/2,W/2),1/L);for(const[a,b]of[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]){const A=p(a[0]*L/2,a[1]*W/2),B=p(b[0]*L/2,b[1]*W/2);quad(mBor,B,A,[A[0],y-.06,A[2]],[B[0],y-.06,B[2]],1,1);quad(mBor,A,B,[B[0],y-.06,B[2]],[A[0],y-.06,A[2]],1,1)}
  const l=L*.94,w=W*.92,g=.0009*esc,Y=y+.0016,raya=(u0,v0,u1,v1)=>{const d=Math.hypot(u1-u0,v1-v0)||1,a=-(v1-v0)/d*g,b=(u1-u0)/d*g;arriba(mBla,p(u0+a,v0+b,Y),p(u0-a,v0-b,Y),p(u1-a,v1-b,Y),p(u1+a,v1+b,Y))},caj=(u0,u1,v)=>{raya(u0,-v,u1,-v);raya(u0,v,u1,v);raya(u1,-v,u1,v)};
  raya(-l/2,-w/2,l/2,-w/2);raya(l/2,-w/2,l/2,w/2);raya(l/2,w/2,-l/2,w/2);raya(-l/2,w/2,-l/2,-w/2);raya(0,-w/2,0,w/2);for(let k=0;k<28;k++){const a=k/28*6.283,b=(k+1)/28*6.283,r=l*.087;raya(Math.cos(a)*r,Math.sin(a)*r,Math.cos(b)*r,Math.sin(b)*r)}
  for(const s of[1,-1]){caj(s*l/2,s*l*.342,w*.31);caj(s*l/2,s*l*.445,w*.14);const gw=.05*(esc>.8?1:.55),gh=.03,G_=(u,v,h0,h1)=>{const r=F(u,v);caja(mBlan,r[0],y+h0,r[1],.0016,h1-h0,.0016)};G_(s*l/2,-gw,0,gh*2);G_(s*l/2,gw,0,gh*2);const r=F(s*l/2,0);caja(mBlan,r[0],y+gh*2,r[1],.0018,.0018,gw*2,Math.atan2(uz,ux));
   for(let k=0;k<=8;k++){const v=-gw+gw*2*k/8,a=p(s*l/2,v,y+gh*2),b=p(s*(l/2+.028),v,y),c=[b[0],b[1],b[2]+.0005],d=[a[0],a[1],a[2]+.0005];quad(mBlan,a,b,c,d,1,1);quad(mBlan,b,a,d,c,1,1)}}return{F,p,L,W,y,an:Math.atan2(uz,ux)}};
 const tCes=tex(512,256,(g,W,Q)=>{for(let k=0;k<16;k++){g.fillStyle=k%2?'#4c7f3a':'#5a8f45';g.fillRect(k*32,0,32,Q)}mota(g,W,Q,14000,.10,1.5)}),tSin=tex(128,128,(g,W,Q)=>{g.fillStyle='#3f7a55';g.fillRect(0,0,W,Q);mota(g,W,Q,2400,.12)});
 malla(mTie,C.are,10,.0006);malla(mAsf,C.asf,9);
 {const K=cancha(C.cam,M({map:tCes,roughness:1}),1),{F,L,W,y,an}=K,Q=(u,v)=>F(u,v);
  // grada con visera en la banda sur, banquillos en la norte, focos en las esquinas y valla con publicidad lisa
  const s=1,gl=L*.62;for(let k=0;k<5;k++){const q=Q(0,s*(W/2+.012+k*.013));caja(k%2?mLosa:mBor,q[0],y-.03,q[1],gl,.03+.009*(k+1),.013,an)}{const a=s*(W/2+.004),b=s*(W/2+.085),p=K.p;const A=p(-gl/2,a,y+.108),B=p(gl/2,a,y+.108),D=p(gl/2,b,y+.094),E=p(-gl/2,b,y+.094);quad(mVal,A,B,D,E,14,3);quad(mVal,B,A,E,D,14,3);for(let k=0;k<=8;k++){const q=Q(-gl/2+gl*k/8,b);caja(mAci,q[0],y-.02,q[1],.003,.115,.003)}{const q=Q(0,b);caja(mCal,q[0],y-.03,q[1],gl,.09,.004,an)}}
  for(const u of[-.16,.16]){const q=Q(u,-(W/2+.02));caja(mVid,q[0],y,q[1],.10,.028,.018,an);caja(mBlan,q[0],y+.028,q[1],.104,.002,.024,an)}
  for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=Q(a*(L/2+.02),b*(W/2+.03));caja(mAci,q[0],y-.02,q[1],.005,.31,.005);caja(mGal,q[0],y+.285,q[1],.045,.022,.006,an);caja(mLuz,q[0],y+.288,q[1],.041,.016,.0066,an)}
  const n=26;for(const[a,b]of[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[-1,1],[-1,-1]]]){const A=Q(a[0]*(L/2+.012),a[1]*(W/2+.012)),B=Q(b[0]*(L/2+.012),b[1]*(W/2+.012)),l=Math.hypot(B[0]-A[0],B[1]-A[1]),m=Math.round(l/.06);for(let k=0;k<=m;k++){const x=A[0]+(B[0]-A[0])*k/m,z=A[1]+(B[1]-A[1])*k/m;caja(mAci,x,y-.02,z,.0014,.075,.0014)}for(const h of[.012,.033,.054]){const p0=[A[0],y+h,A[1]],p1=[B[0],y+h,B[1]],p2=[B[0],y+h+.0012,B[1]],p3=[A[0],y+h+.0012,A[1]];quad(mAci,p0,p1,p2,p3,1,1);quad(mAci,p1,p0,p3,p2,1,1)}}
  const c=Q(-L*.18,-(W/2+.075));caja(mCas,c[0],y-.01,c[1],.15,.075,.05,an,[.95,.94,.9],14,13.3);caja(mRoj,c[0],y+.065,c[1],.156,.004,.056,an)}
 cancha(C.fut,M({map:tSin}),.6);
 // ---- coches aparcados ----
 if(typeof apcPon==='function'){const CC=[0xf2f2f0,0x1c1d20,0x9da2a8,0x2c4f86,0xb02a2a,0x5a5f66,0xd8d3c4,0x3e5c4a];C.apk.forEach(([x,z,y,a],i)=>{const g=sueloRap(x,z);apcPon(x,(g==null?y:g)+.003,z,a,CC[(i*7+((x*31)|0))%8])})}
 panel(9.15,84.72,.35,'PRAIA DO VAO','Coruxo','#1f5f8a',.036,.03);
}
let M_ver=null;
// esconde los pinos de cubos de la maqueta y, dentro del campo, lo que asomaba
function corxCostaOculta(root,C){const R_=new Map(),k=(x,z)=>Math.floor(x/.2)+','+Math.floor(z/.2);for(const b of C.caj)for(let x=Math.floor(b[0]/.2);x<=Math.floor(b[2]/.2);x++)for(let z=Math.floor(b[1]/.2);z<=Math.floor(b[3]/.2);z++){const q=x+','+z;if(!R_.has(q))R_.set(q,[]);R_.get(q).push(b)}
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let n=0;root.updateMatrixWorld(true);
 // rebordes verdes y faldones que cruzaban la arena nueva, y la lámina lisa que tapaba la de Canido
 const PL=C.plp||[],enP=(x,z)=>PL.some(p=>corxDen(p,x,z));
 root.traverse(o=>{const v=/^(verde|labio|muro_costa|zocalo|agua)/.test(o.name||''),p=/^piezas/.test(o.name||'');if(!o.isMesh||o.isInstancedMesh||!(v||p))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<-.2||bb.min.x>14.8||bb.max.z<79.8||bb.min.z>89.9)return;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;let ch=0;
  for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(o.matrixWorld);const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3;if(v?!enP(x,z):!(x>.38&&x<2.76&&z>86.98&&z<89.68&&Math.max(a.y,b.y,c.y)<.105&&Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))>.012))continue;
   if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}
  if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;n+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^piezas/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<-3.1||bb.min.x>9.6||bb.max.z<81||bb.min.z>90)return;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;let ch=0;
  for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(o.matrixWorld);const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3,L=R_.get(k(x,z));if(!L)continue;const y=Math.min(a.y,b.y,c.y),x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z);
   if(L.some(q=>x0>=q[0]&&x1<=q[2]&&z0>=q[1]&&z1<=q[3]&&y>=q[4])){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
  if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;n+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});COX.quitadosC=(COX.quitadosC||0)+n}
