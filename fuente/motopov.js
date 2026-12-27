// ---------- Moto en primera persona (motopov.js)
// 🎥 Cámara (tecla C) también llega a la vista en primera persona cuando conduces la moto: la cámara va en los ojos del motorista, dentro
// de la propia moto. Mientras dura, la moto se dibuja con las piezas finas de motosreal.js (partes(...,'pov')) y el puesto de conducción
// es propio de esta vista (mpvPuesto): puños de goma con dibujo, manetas con articulación, bombas de freno con depósito, piñas con botones
// rotulados, abrazaderas con tornillos, llave de contacto, cuadro con marco y cristal, y guantes de cuero con dedos, nudillos de carbono y
// puño ajustable. Se mueve todo: la derecha abre gas y aprieta el freno, la izquierda el embrague en cada cambio, y los brazos (con arrugas,
// codera y tela) van del hombro a la muñeca. Cada moto lleva su cuadro: barras (Castro), cuentavueltas de carreras con luces de cambio e
// inclinación (Toralla), esfera clásica (Arenal), reloj negro (Castrelos), pantalla con mapa (Galiñeiro) y dos relojes con mapa (Atlántica).
// La cabeza se inclina en las curvas menos que la moto, mira hacia donde giras, se adelanta al frenar, sigue las cuestas y vibra un poco.
// window.__MOTOPOV_OFF=true la quita. Va después de cabina.js, cabestilo.js y motosreal_juego.js. Estado en window.__MPV.
const MPV={on:false,i:-1,ck:null,A:null,D:null,ch:null,di:null,near0:.01,st:0,pit:0,ro:0,bob:0,t:0,y:null,sw:[],oc:[],mt:[],tx:[],gas:0,fre:0,emb:0,mar:'N',lean:0,
 // por moto: ojo respecto al casco (adelante, arriba, en metros) e inclinación de la mirada
 OJO:[[-.27,-.04,-.33],[-.33,.05,-.34],[-.06,-.05,-.33],[.03,-.05,-.29],[-.16,-.04,-.32],[-.19,-.05,-.29]],
 // cuadro: escala · llave de contacto: sitio [x,y] e inclinación
 CU:[1.22,1.15,1,1,1.05,1],CX:[-.045,0,0,0,0,0],CY:[.004,0,0,0,0,0],LL:[[.352,.975,.25],[.487,.905,.4],[.395,.985,1.0],[.497,1.012,.3],[.43,1.105,.3],[.335,1.05,.3]],
 nada:new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),eye:new THREE.Vector3(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),m:new THREE.Matrix4(),v:new THREE.Vector3(),T:new THREE.Vector3()};window.__MPV=MPV;
const mpvMoto=()=>!!(MODO==='coche'&&car.userData.tipo==='moto'&&!window.__MOTOPOV_OFF&&motoHay());
{const k0=cabOK;cabOK=function(){return mpvMoto()?!(REP&&REP.on)&&!(RACE&&RACE.on&&RACE.nav):k0()}}
// qué moto es: las mallas llevan la geometría de partes(); se reconoce por el eje de la dirección y las ruedas
function mpvCual(){const X=window.GTV_MOTOS,f=motosM()/.6;let rd=null,rt=null;for(const m of car.children){const d=m.userData&&m.userData.mp;if(d&&d.k==='rd')rd=d.b;if(d&&d.k==='rt')rt=d.b}
 if(!rd||!rt)return 0;let b=0,bd=1e9;for(let i=0;i<X.n;i++){const c=X.partes(THREE,i,window.LITE?.45:.8,'pov'),d=Math.hypot(c.rd[0]*f-rd[0],c.rd[1]*f-rd[1],c.rt[0]*f-rt[0],c.rt[1]*f-rt[1]);if(d<bd){bd=d;b=i}}return b}
function mpvTira(){for(const g of[MPV.A,MPV.D])if(g){scene.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}for(const m of MPV.mt){REFLEJAN.delete(m);m.dispose()}if(MPV.cu)MPV.cu.t.dispose();MPV.mt=[];MPV.A=MPV.D=MPV.cu=null}
// texturas de detalle (una vez): relieve de goma, cuero, tela y dibujo del puño, trama de carbono, cristales y rótulos de las piñas
function mpvTex(){if(MPV.te)return MPV.te;const N=256,rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},mod=(a,n)=>((a%n)+n)%n;
 const relieve=(f,k)=>{const h=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)h[y*N+x]=f(x,y);const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),I=g.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(h[y*N+mod(x+1,N)]-h[y*N+mod(x-1,N)])*k,dy=(h[mod(y+1,N)*N+x]-h[mod(y-1,N)*N+x])*k,l=Math.hypot(dx,dy,1),o=(y*N+x)*4;I.data[o]=(-dx/l*.5+.5)*255;I.data[o+1]=(dy/l*.5+.5)*255;I.data[o+2]=(1/l*.5+.5)*255;I.data[o+3]=255}g.putImageData(I,0,0);return rep(new THREE.CanvasTexture(c))};
 // celdas irregulares que casan en los bordes (grano de cuero o de plástico)
 const celdas=n=>{const P=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)P.push([(i+.5+(Math.random()-.5)*.8)/n*N,(j+.5+(Math.random()-.5)*.8)/n*N]);return(x,y)=>{const ci=Math.floor(x/N*n),cj=Math.floor(y/N*n);let a=1e9,b=1e9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=P[mod(cj+j,n)*n+mod(ci+i,n)];let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);dx=Math.min(dx,N-dx);dy=Math.min(dy,N-dy);const d=dx*dx+dy*dy;if(d<a){b=a;a=d}else if(d<b)b=d}return Math.min(1,(Math.sqrt(b)-Math.sqrt(a))/(N/n)*2.6)}};
 const cu=celdas(15),pl=celdas(30),lienzo=(w,h,f,r)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return r?rep(t):t};
 return MPV.te={cuero:relieve((x,y)=>cu(x,y),1.5),goma:relieve((x,y)=>pl(x,y),.8),
  tela:relieve((x,y)=>{const a=x/N*32,b=y/N*32,v=(Math.floor(a)+Math.floor(b))%2;return v?Math.sin(mod(a,1)*Math.PI):Math.sin(mod(b,1)*Math.PI)},1.1),
  puno:relieve((x,y)=>{const a=x/N*8,b=y/N*8,u=mod(a+b,1),v=mod(a-b,1);return Math.min(1,Math.min(u,1-u)*5)*Math.min(1,Math.min(v,1-v)*5)},2.4),
  carbono:lienzo(64,64,(g)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=(x+y)%4<2,G=v?g.createLinearGradient(x*8,0,x*8+8,0):g.createLinearGradient(0,y*8,0,y*8+8);G.addColorStop(0,v?'#26282c':'#0d0e10');G.addColorStop(.5,v?'#4a4d53':'#1d1f23');G.addColorStop(1,v?'#26282c':'#0d0e10');g.fillStyle=G;g.fillRect(x*8,y*8,8,8)}},1),
  // cúpula: canto claro, humo abajo y dos brillos en diagonal. u a lo ancho, v de abajo arriba
  cupula:lienzo(512,512,(g,w,h)=>{const I=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/(w-1),v=1-y/(h-1),e=Math.min(u,1-u,1-v),ca=Math.exp(-Math.pow(e/.009,2)),d=u*.9+v*.45,br=Math.exp(-Math.pow((d-.42)/.045,2))*.10+Math.exp(-Math.pow((d-.55)/.014,2))*.08,hu=.05+.34*Math.pow(1-v,3),a=Math.min(1,hu+br*v+ca*.36),k=(br*v*245+ca*.36*235+hu*26)/(hu+br*v+ca*.36),o=(y*w+x)*4;I.data[o]=k*.95;I.data[o+1]=k*.98;I.data[o+2]=k;I.data[o+3]=a*255}g.putImageData(I,0,0)}),
  vidrio:lienzo(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);const G=g.createLinearGradient(0,0,w,h);G.addColorStop(0,'rgba(225,238,255,.17)');G.addColorStop(.30,'rgba(225,238,255,.06)');G.addColorStop(.31,'rgba(225,238,255,.02)');G.addColorStop(.62,'rgba(225,238,255,0)');G.addColorStop(.63,'rgba(225,238,255,.07)');G.addColorStop(.72,'rgba(225,238,255,.03)');G.addColorStop(.73,'rgba(225,238,255,0)');g.fillStyle=G;g.fillRect(0,0,w,h)}),
  // rótulos: arriba la piña izquierda (luces, intermitentes, claxon) y abajo la derecha (paro, emergencia, arranque)
  piña:lienzo(256,256,g=>{g.clearRect(0,0,256,256);g.textAlign='center';g.textBaseline='middle';const b=(x,y,w,h,c,t,tc='#fff',f=26)=>{g.fillStyle='#050506';g.beginPath();g.roundRect(x-3,y-3,w+6,h+6,9);g.fill();const G=g.createLinearGradient(0,y,0,y+h);G.addColorStop(0,c[0]);G.addColorStop(1,c[1]);g.fillStyle=G;g.beginPath();g.roundRect(x,y,w,h,7);g.fill();g.fillStyle=tc;g.font=`800 ${f}px system-ui,sans-serif`;g.fillText(t,x+w/2,y+h/2+1)};
   const gr=['#55585f','#2a2c31'],ro=['#f0503c','#a81c12'],am=['#ffc83a','#d08a0c'];b(12,12,104,40,gr,'≡D  D','#9fd0ff',22);b(12,70,104,44,gr,'◀ ▶','#5fe08a',28);b(140,12,100,46,gr,'MODE','#e8edf4',22);b(140,72,100,40,am,'BIP','#2a1c02',20);
   b(12,140,104,46,ro,'⊗ RUN',undefined,22);b(12,204,104,40,gr,'▲','#ff5a48',26);b(140,140,100,104,gr,'START','#e8edf4',24)})}}
// materiales de la vista. Pintura, faros y calcas son los de la propia moto; el resto lleva relieve fino
function mpvMats(){const T=mpvTex(),L=!!window.LITE,g=(m,t,k)=>{if(!L){m.normalMap=t;m.normalScale=new THREE.Vector2(k,k)}MPV.mt.push(m);return m},v=(r,me,o={})=>motoT('moto',0xffffff,{vertexColors:true,roughness:r,metalness:me,...o}),C={};
 for(const m of car.children)if(m.isMesh&&m.userData.mp&&!m.userData.mp.n){const x=(MPV.sw.find(q=>q[0]===m)||[0,m.material])[1];if(m.name==='carroceria')C.P=x;else if(m.name.startsWith('moto_'))C[m.name[5]]=x}
 const s=m=>{MPV.mt.push(m);return m},car_=s(new THREE.MeshPhysicalMaterial({color:0xffffff,map:T.carbono,roughness:.35,metalness:.25,clearcoat:1,clearcoatRoughness:.06}));REFLEJAN.add(car_);if(ENVC.tex)car_.envMap=ENVC.tex;
 return{P:C.P||s(pintura(0x0f8fb8)),F:C.F,R:C.R,B:C.B,A:C.A,L:s(v(.2,.12)),M:s(v(.24,.88)),N:g(v(.66,.02),T.goma,.5),G:g(v(.58,.02),T.cuero,.75),J:g(v(.86,.0),T.tela,.55),K:g(v(.8,0),T.puno,.9),X:car_,
  V:s(new THREE.MeshBasicMaterial({map:T.cupula,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true})),I:s(new THREE.MeshStandardMaterial({map:T.piña,transparent:true,roughness:.5,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))}}
// malla de un grupo de piezas; la textura se proyecta por la cara que manda en cada triángulo (6 cm por repetición)
function mpvMalla(r,M,g,uv){const n=r.n,b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(r.P,3));b.setAttribute('normal',new THREE.BufferAttribute(r.N,3));if('LMNGJK'.includes(r.mat))b.setAttribute('color',new THREE.BufferAttribute(r.C,3));
 let U=r.U;if('NGJX'.includes(r.mat)&&!uv){U=new Float32Array(n*2);const P=r.P,N=r.N,e=r.mat==='X'?1/.024:1/.06;for(let t=0;t<n;t+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=N[(t+k)*3];y+=N[(t+k)*3+1];z+=N[(t+k)*3+2]}x=Math.abs(x);y=Math.abs(y);z=Math.abs(z);const a=x>y&&x>z?1:0,c=a?2:y>z?2:1;for(let k=0;k<3;k++){U[(t+k)*2]=P[(t+k)*3+a]*e;U[(t+k)*2+1]=P[(t+k)*3+c]*e}}}
 if(U)b.setAttribute('uv',new THREE.BufferAttribute(U,2));const m=new THREE.Mesh(b,M[r.mat]||M.N);m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.renderOrder=r.mat==='V'?4:r.mat==='I'?3:2;m.layers.set(5);m.name='pov_'+r.mat;g.add(m);return m}
// mano y mando del lado derecho, en metros, con el centro del puño en el origen: x adelante, y arriba, z hacia la punta del manillar.
// Grupos: 'm' fijo (piña, bomba) · 'g' puño y mano (gira con el gas) · 'd' índice y corazón · 'l' maneta. La izquierda es la misma en espejo
function mpvMano(X,K,der,h,o){const{pos,pon,cil,caja,barrido,tubo,cuerpo,torno,plancha}=K,m={p:'m'},g={p:'g'},d={p:'d'},l={p:'l'},NE=0x17181b,GR=0x2b2d32,GU=0x1b1b1e,GU2=0x2e2f34,vi=o.vivo;
 // puño: goma con dibujo, brida interior y anillos
 {const t=new THREE.CylinderGeometry(.0168,.0168,h*2-.006,K.seg(26,12),1,true),U=t.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*4,U.getY(i)*h*2/.026);t.rotateX(Math.PI/2);pon(t,'K',0x222225,g)}
 for(const z of[-h+.004,h-.004])pon(torno([[.0125,-.005],[.0195,-.004],[.0205,0],[.0195,.004],[.0125,.005]],26,pos(0,0,z)),'N',0x1a1a1d,g);
 // piña: dos mitades con junta, tornillos y botones
 const zp=-h-.030;pon(cuerpo([[-.022,0,.017,.017,.017,3],[-.018,.002,.0235,.023,.021,3.4],[.012,.002,.0235,.023,.021,3.4],[.021,0,.017,.016,.016,3]],{n:5,m:26}),'N',NE,{...m,m:pos(0,0,zp)});
 pon(torno([[.0225,-.0009],[.0238,-.0009],[.0238,.0009],[.0225,.0009]],26,pos(0,.001,zp,0,Math.PI/2)),'N',0x08080a,m);
 {const w=.041,a=new THREE.PlaneGeometry(w,.031),u=a.attributes.uv;for(let i=0;i<4;i++){const x=u.getX(i),y=u.getY(i);u.setXY(i,der?x:1-x,(der?0:.5)+y*.5)}
  // la placa mira al motorista: arriba y atrás; su derecha es +z
  a.rotateY(-Math.PI/2);a.rotateZ(-.62);pon(caja(.004,.034,.044,.0018,pos(-.0222,.0170,zp,0,0,-.62)),'N',0x0e0f11,m);const q=a;q.translate(-.0245,.0186,zp);pon(q,'I',0xffffff,m)}
 for(const z of[-.013,.013])pon(cil([.006,-.0215,zp+z],[.006,-.0245,zp+z],.0032,.0032,8),'M',0x8a8d93,m);
 // bomba (freno a la derecha, embrague a la izquierda): abrazadera, cuerpo, depósito con tapa y mirilla, latiguillo
 const zb=-h-.064;pon(torno([[.013,-.009],[.0205,-.008],[.0205,.008],[.013,.009]],22,pos(0,0,zb)),'M',GR,m);for(const y of[-.0165,.0165])pon(cil([.014,y,zb],[.022,y,zb],.0042,.0042,6),'M',0xb4b9c0,m);
 pon(barrido([[.020,.002,zb-.022],[.030,.003,zb-.012],[.037,.003,zb+.018],[.037,.002,-h-.010]],[[.012,.011],[.0125,.012],[.0115,.0105],[.009,.008]],{e:3,m:16,n:12}),'M',o.bomba||GR,m);
 if(der||o.hidra){const x=.036,y=.034,z=zb-.002;pon(cil([x-.002,.008,z],[x,y-.010,z],.0095,.012,16),'M',GR,m);
  if(o.redonda){pon(torno([[.001,-.016],[.0185,-.015],[.0205,-.012],[.0205,.012],[.0195,.013]],30,pos(x,y,z,-Math.PI/2)),'M',0x3a3d43,m);pon(torno([[.001,.0195],[.017,.019],[.0212,.017],[.0212,.012],[.001,.012]],30,pos(x,y,z,-Math.PI/2)),'M',o.tapa||0x24262a,m)}
  else{pon(caja(.034,.024,.046,.006,pos(x,y-.002,z)),'N',0x26282c,m);pon(caja(.037,.006,.049,.0028,pos(x,y+.013,z)),'M',o.tapa||0x24262a,m);pon(cil([x-.0168,y-.004,z],[x-.0177,y-.004,z],.0050,.0050,18),'L',0x9a8440,m)}
  for(const s of[-1,1])pon(cil([x+s*.007*(o.redonda?1.3:1),y+.014,z+s*.015*(o.redonda?.6:1)],[x+s*.007*(o.redonda?1.3:1),y+(o.redonda?.0208:.0175),z+s*.015*(o.redonda?.6:1)],.0028,.0028,8),'M',0xd9dde2,m);
  pon(tubo([[x-.012,.004,zb-.024],[x+.004,.0,zb-.050],[x+.030,-.03,zb-.085],[x+.040,-.09,zb-.105]],.0042,{m:8,n:16}),'N',0x1c1c1f,m)}
 else{pon(cil([.034,.003,zb-.018],[.034,.003,zb-.036],.0072,.0058,12),'M',0xb4b9c0,m);pon(tubo([[.034,.003,zb-.036],[.040,.002,zb-.065],[.048,-.03,zb-.095],[.046,-.09,zb-.110]],.0040,{m:8,n:16}),'N',0x1c1c1f,m)}
 // maneta: articulación, regulador y pala hueca con punta redonda
 const ma=o.maneta??0x33363c;pon(cil([.040,-.008,-h-.012],[.040,.011,-h-.012],.0085,.0085,16),'M',ma,l);pon(cil([.040,.011,-h-.012],[.040,.0135,-h-.012],.0045,.0045,6),'M',0xd9dde2,l);
 pon(cil([.050,.002,-h+.001],[.0425,.002,-h+.003],.0055,.0055,12),'M',vi,l);
 pon(barrido([[.040,.0015,-h-.012],[.055,.001,-h+.010],[.0625,-.001,-h+.034],[.0625,-.004,.004],[.060,-.007,h-.022],[.060,-.0085,h-.008]],[[.006,.0062],[.0052,.0072],[.0042,.0078],[.0040,.0078],[.0042,.0072],[.0046,.0062]],{e:3,m:14,n:26}),'M',ma,l);
 {const s=new THREE.SphereGeometry(.0074,14,10);pon(s,'M',ma,{...l,m:pos(.060,-.009,h-.003)})}
 if(!o.guantes)return;
 // ---- guante de cuero
 pon(barrido([[-.088,.015,0],[-.066,.022,-.001],[-.044,.031,-.002],[-.016,.0385,-.001],[.008,.0365,0],[.021,.028,.001]],[[.030,.027],[.034,.0255],[.0405,.0225],[.0445,.018],[.0455,.0145],[.043,.009]],{m:26,n:24,e:2.5}),'G',GU,g);
 // talón de la palma apoyado en el puño y base del pulgar
 pon(barrido([[-.052,.012,-.018],[-.030,.008,-.030],[-.012,-.004,-.040]],[[.024,.018],[.019,.017],[.012,.013]],{m:16,n:10,e:2.3}),'G',GU,g);
 pon(barrido([[-.046,.008,.012],[-.028,.004,.018],[-.018,-.006,.020]],[[.026,.017],[.024,.013],[.020,.008]],{m:16,n:8,e:2.4}),'G',0x151517,g);
 // dedos: falanges con articulación, refuerzo encima y costura de color en el canto
 const dedo=(C,z,r,p,ab)=>{const Q=C.map((c,k)=>[c[0],c[1],z+ab*k]);pon(barrido(Q,Q.map((_,k)=>[r*(k%2?.96:1.06)*(k>3?.92:1),r*(k%2?.93:1.05)*(k>4?.8:1)]),{m:14,n:(Q.length-1)*5}),'G',GU,p);
  {const e=Q[Q.length-1],s=new THREE.SphereGeometry(r*.9,12,8);pon(s,'G',GU,{...p,m:pos(...e)})}
  for(const k of[0,2]){const a=Q[k],b=Q[k+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);pon(caja(L*.74,.0042,r*1.35,.0018,pos((a[0]+b[0])/2-Math.sin(an)*r*.98,(a[1]+b[1])/2+Math.cos(an)*r*.98,(a[2]+b[2])/2,0,0,an)),'G',GU2,p)}
  if(K.fino)for(const s of[1,-1])pon(tubo(Q.slice(0,4).map((c,k)=>{const a=Q[Math.max(0,k-1)],b=Q[Math.min(Q.length-1,k+1)],an=Math.atan2(b[1]-a[1],b[0]-a[0]);return[c[0]-Math.sin(an)*r*.62,c[1]+Math.cos(an)*r*.62,c[2]+s*r*.86]}),.0007,{m:5,n:12}),'N',vi,p)};
 const F=[[.010,.0335],[.031,.0345],[.0520,.026],[.0690,.0110],[.0745,-.006],[.0670,-.0215],[.0555,-.0245]],E=[[.010,.0335],[.0285,.0250],[.0318,.0050],[.0245,-.0150],[.0075,-.0268],[-.0100,-.0255]];
 dedo(F,-.0325,.0098,d,-.0002);dedo(F,-.0110,.0101,d,.0001);dedo(E,.0110,.0099,g,.0002);dedo(E.map(p=>[p[0]*.94,p[1]*.96]),.0315,.0088,g,.0004);
 dedo([[-.034,.014,0],[-.019,-.006,0],[-.003,-.0235,0],[.014,-.0285,0],[.027,-.024,0]],-.046,.0112,g,.0012);
 // nudillos: carcasa de carbono con cuatro resaltes, y placa del dorso con aireación
 {const n=9,A=[],B=[];for(let k=0;k<=n;k++){const z=-.0425+.085*k/n,q=.0042*Math.pow(Math.abs(Math.cos((z+.0325)/.0215*Math.PI)),.8);A.push([-.020,.0575+q*.5-Math.abs(z)*.10,z]);B.push([.017,.0445+q-Math.abs(z)*.10,z])}pon(plancha(A,B,{hacia:[.35,1,0],b:.0065,g:.003,nu:36,nv:8,plano:1}),'X',0xffffff,g);
  pon(tubo(A.map(p=>[p[0]-.001,p[1]-.001,p[2]]),.0016,{m:6,n:30}),'N',vi,g)}
 pon(plancha([[-.060,.0465,-.020],[-.061,.049,0],[-.060,.0465,.020]],[[-.027,.0565,-.030],[-.026,.0590,0],[-.027,.0565,.030]],{hacia:[-.2,1,0],b:.002,g:.003,nu:12,nv:5}),'G',GU2,g);
 if(K.fino)for(let k=-2;k<3;k++)pon(caja(.020,.0022,.0026,.001,pos(-.043,.0545-Math.abs(k)*.0006,k*.0082,0,0,.29)),'N',0x0a0a0b,g);
 // muñeca: elástico, correa de velcro con lengüeta y etiqueta
 pon(barrido([[-.0815,.017,0],[-.063,.0232,-.001]],[[.0338,.0300],[.0362,.0282]],{m:26,n:3,e:2.5}),'G',GU2,g);pon(caja(.0165,.0035,.030,.0015,pos(-.071,.0505,.007,0,0,.30)),'L',vi,g)}
// manga con arrugas: se dibuja de a a b (y de 0 a 1) y se estira en cada imagen
function mpvManga(R0,L,F,col,ban=[],ar=1){const nu=window.LITE?20:60,nv=window.LITE?12:36,P=[],U=[],I=[],co=[],c0=new THREE.Color();for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const t=i/nu,a=j/nv*2*Math.PI,x=t*(R0.length-1),q=Math.min(R0.length-2,Math.floor(x)),u=x-q,s=u*u*(3-2*u);let r=R0[q]+(R0[q+1]-R0[q])*s;
  for(const[c,w,k,f,ph]of F){const e=Math.exp(-Math.pow((t-c)/w,2));r+=ar*k*e*(Math.sin((t*L*f)+Math.sin(a+ph)*1.7+Math.sin(a*2-ph)*.6)*.75+Math.sin(t*L*f*.53+a*3+ph)*.35)}
  // el color va en la propia tela: bandas y costuras siguen las arrugas
  c0.set(col);for(const[t0,t1,h]of ban)if(t>=t0&&t<=t1)c0.set(h);co.push(c0.r,c0.g,c0.b);P.push(Math.cos(a)*r,t,Math.sin(a)*r);U.push(j/nv*2*Math.PI*R0[0]/.06,t*L/.06)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.map((v,k)=>k%3===1?v*L:v),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(co,3));g.setIndex(I);g.computeVertexNormals();
 {const N=g.attributes.normal,W=nv+1;for(let i=0;i<=nu;i++){const a=i*W,b=a+nv,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}g.scale(1,1/L,1);return g}
// piezas propias de la vista, en metros: A va con el chasis y D con el manillar
function mpvCrea(){mpvTira();const X=window.GTV_MOTOS,i=MPV.i=mpvCual(),q=window.LITE?.5:1.35,c=X.partes(THREE,i,q,'pov'),S=c.pose,A=MPV.A=new THREE.Group(),D=MPV.D=new THREE.Group(),M=mpvMats();MPV.c=c;
 for(const g of[A,D]){g.matrixAutoUpdate=false;g.name='motopov';scene.add(g)}
 // la moto entera menos las ruedas, con las piernas; el casco, el tronco y los brazos de fuera no
 for(const r of c.R)if(r.part===''||r.part==='pb'||r.part==='di')mpvMalla(r,M,r.part==='di'?D:A,r.mat==='A'||r.mat==='V');
 mpvPuesto(X,c,M,i,q,A,D);mpvBrazos(c,M,i,A);mpvReloj(X,c,M,i,q,A,D);
 // retrovisores
 const E=c.esp;MPV.me=[];if(E)for(const z of[1,-1]){const g=new THREE.CircleGeometry(1,40),U=g.attributes.uv,ru=.86*E.w/E.h/(320/96),vy=!!R.isWebGPURenderer;
  for(let k=0;k<U.count;k++){const v=.01+.82*U.getY(k);U.setXY(k,.5-z*.15-(U.getX(k)-.5)*ru,vy?1-v:v)}
  const mE=new THREE.Matrix4().compose(new THREE.Vector3(E.x,E.y,z*E.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,z*E.ry,E.rz)),new THREE.Vector3(1,1,1)),G=E.p==='di'?D:A,
   pon=(geo,mat,o)=>{geo.rotateY(-Math.PI/2);geo.translate(E.dx-o,0,0);geo.applyMatrix4(mE);const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.renderOrder=2;m.layers.set(5);G.add(m);return m};
  g.scale(E.w*.955,E.h*.94,1);const mt=new THREE.MeshBasicMaterial({color:0xdde3ea});MPV.mt.push(mt);MPV.me.push(pon(g,mt,.0012));
  // bisel del cristal
  const b=new THREE.RingGeometry(.93,1.0,44,1);b.scale(E.w,E.h,1);const n=b.attributes.position.count,C=new Float32Array(n*3).fill(.02);b.setAttribute('color',new THREE.BufferAttribute(C,3));pon(b,M.L,.0008)}}
// puesto de conducción: las dos manos con sus mandos, abrazaderas y llave
function mpvPuesto(X,c,M,i,q,A,D){const Q=c.man,V3=(...a)=>new THREE.Vector3(...a);if(!Q)return;const a=V3(...Q.a),b=V3(...Q.b),g=b.clone().sub(a),L=g.length();g.normalize();
 const o=a.clone().addScaledVector(b.clone().sub(a),.545),h=Math.max(.052,L*.425),S=c.pose,vivo=[0x18b7df,0xe0b050,0xc9a27a,0xb8bcc2,0x2f6fd8,0xd8b46a][i],cr=i===2||i===3||i===5;
 // eje de la mano: perpendicular al puño y apuntando desde el codo
 const f0=V3(1,0,0).addScaledVector(g,-g.x).normalize(),u0=g.clone().cross(f0),e=V3(...S.co).sub(o);e.addScaledVector(g,-e.dot(g)).negate();const fi=Math.max(-.12,Math.min(.34,Math.atan2(e.dot(u0),e.dot(f0))*.7)),f=f0.clone().multiplyScalar(Math.cos(fi)).addScaledVector(u0,Math.sin(fi)),u=g.clone().cross(f),
  mR=new THREE.Matrix4().makeBasis(f,u,g).setPosition(o),esp=new THREE.Matrix4().makeScale(1,1,-1),mL=esp.clone().multiply(mR).multiply(esp);
 MPV.ma=[1,-1].map(z=>{const K=X.taller(THREE,q);mpvMano(X,K,z>0,h,{vivo,guantes:1,maneta:cr?0xe3e6ea:i===1?0x23252a:0x3a3d43,bomba:cr?0xd9dce1:0x2b2d32,tapa:cr?0xe3e6ea:i===1?0xc79a3a:0x24262a,redonda:i===1||i===3||i===5,hidra:i>2});
  const G=new THREE.Group();G.matrixAutoUpdate=false;G.matrix.copy(z>0?mR:mL);D.add(G);const P={m:G};for(const k of['g','d','l']){P[k]=new THREE.Group();G.add(P[k])}
  for(const r of X.junta(K)){if(z<0)for(const[W,s,no]of[[r.P,3,1],[r.N,3,1],[r.C,3],[r.U,2]]){if(no)for(let k=2;k<W.length;k+=3)W[k]=-W[k];for(let t=0;t<r.n;t+=3)for(let k=0;k<s;k++){const x=W[(t+1)*s+k];W[(t+1)*s+k]=W[(t+2)*s+k];W[(t+2)*s+k]=x}}mpvMalla(r,M,P[r.part],r.mat==='K'||r.mat==='I')}
  return{z,G,P,h}});
 // abrazadera central con cuatro tornillos, y llave con su llavero
 const K=X.taller(THREE,q),H=c.man,di={p:'di'};
 if(i===0||i===4||i===3){const x=[.402,0,0,.46,.383][i],y=[1.0,0,0,1.075,1.163][i];for(const s of[1,-1]){const z=s*(i===0?.034:.05);K.pon(K.cuerpo([[-.026,0,.013,.014,.012,3.4],[-.022,0,.0165,.0205,.017,3.4],[.022,0,.0165,.0205,.017,3.4],[.026,0,.013,.014,.012,3.4]],{n:4,m:22}),'M',i===3?0xe3e6ea:0x3a3d43,{...di,m:K.pos(x,y,z)});
   for(const k of[-.0165,.0165]){K.pon(K.cil([x+k,y+.019,z],[x+k,y+.0245,z],.0056,.0056,14),'M',i===0?vivo:0xc9ccd2,di);K.pon(K.cil([x+k,y+.0238,z],[x+k,y+.0249,z],.0029,.0029,6),'N',0x050506,di)}}}
 {const[x,y,t]=MPV.LL[i],m=K.pos(x,y,0,0,0,t),k=i===5||i===4?{}:di,p=(g,mt,cc)=>K.pon(g.applyMatrix4(m),mt,cc,k);p(K.cil([0,-.012,0],[0,.004,0],.019,.0175,26),'N',0x17181b);p(K.torno([[.012,.004],[.0165,.0045],[.0165,.003]],26,K.pos(0,0,0,-Math.PI/2)),'M',0xd9dde2);p(K.caja(.003,.016,.0085,.001,K.pos(0,.011,0)),'M',0xd0d3d8);p(K.caja(.008,.022,.026,.0036,K.pos(0,.029,0)),'N',0x0f1012);p(K.cil([-.0045,.030,0],[.0045,.030,0],.0052,.0052,14),'L',vivo);
  p(new THREE.TorusGeometry(.0085,.0011,6,22).applyMatrix4(K.pos(-.004,.034,.012,.3,.4,0)),'M',0xd9dde2);p(K.caja(.004,.030,.017,.0018,K.pos(-.008,.013,.020,.35,0,.1)),'L',c.pose.ch)}
 for(const r of X.junta(K))mpvMalla(r,M,r.part==='di'?D:A)}
// codera: casquete con nervios, mirando hacia +y, con la textura a escala
function mpvCodera(){const g=new THREE.SphereGeometry(.0600,28,14,0,Math.PI*2,0,.95),p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++){const x=p.getX(k),z=p.getZ(k),q=Math.hypot(x,z)/.0600,n=1+.03*Math.max(0,Math.sin(q*16))-.10*Math.pow(q/.81,6);p.setXYZ(k,x*n*.88,p.getY(k)*n,z*n*1.12);u.setXY(k,x/.06,z/.06)}g.computeVertexNormals();return g}
// brazos: manga de tela con arrugas en el codo y la muñeca, banda de color y costuras, codera y puño; se colocan en cada imagen
function mpvBrazos(c,M,i,A){const S=c.pose,T=mpvTex(),mt=(r,t,k)=>{const m=motoT('moto',0xffffff,{roughness:r,metalness:0,vertexColors:true});if(!window.LITE){m.normalMap=t;m.normalScale=new THREE.Vector2(k,k)}MPV.mt.push(m);return m},
 pon=(g,m,col)=>{if(col!=null){const n=g.attributes.position.count,C=new Float32Array(n*3),q=new THREE.Color(col);for(let k=0;k<n;k++)q.toArray(C,k*3);g.setAttribute('color',new THREE.BufferAttribute(C,3))}const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=false;o.frustumCulled=false;o.renderOrder=2;o.layers.set(5);A.add(o);return o};
 const mc=mt(.84,T.tela,.6),mo=mt(.6,T.cuero,.6),os=new THREE.Color(S.ch).multiplyScalar(.45).getHex(),ba=[0x18b7df,0xf0ece2,0xd8c7a0,0x8a8d93,0x1c4a9c,0xc9a86a][i],L1=Math.hypot(S.co[0]-S.H[0],S.co[1]-S.H[1],S.co[2]-S.H[2]),L2=.24;
 MPV.br=[1,-1].map(z=>({z,H:new THREE.Vector3(S.H[0]+Math.min(0,MPV.OJO[i][0])-.05,S.H[1]-.10,z*(S.H[2]+.02)),C:new THREE.Vector3(S.co[0],S.co[1],z*S.co[2]),M:new THREE.Vector3(),L1,L2,
  a:pon(mpvManga([.066,.070,.062,.054],.28,[[1,.26,.0042,150,z],[.3,.3,.0018,70,2]],S.ch),mc),
  b:pon(mpvManga([.053,.058,.054,.047,.0415,.0425],.25,[[0,.24,.0046,150,z+1],[.96,.2,.0030,190,2-z],[.5,.4,.0012,80,1]],S.ch,[[.425,.435,os],[.435,.50,ba],[.50,.512,os],[.955,1,S.ch2]]),mc),
  k:pon(new THREE.SphereGeometry(.054,24,18),mc,S.ch),p:pon(mpvCodera(),mo,S.ch2),
  w:pon(mpvManga([.0385,.0375,.0360],.04,[[.5,.6,.0009,300,1]],0x141416),mo),j:pon(new THREE.SphereGeometry(.0335,20,14),mo,0x141416),
  s:pon(new THREE.CylinderGeometry(.0013,.0013,1,6).translate(0,.5,0),mo,os)}))}
// cuadro: caja con marco y visera, pantalla viva y cristal con brillo; el scooter y la custom llevan reloj redondo
function mpvReloj(X,c,M,i,q_,A,D){let q=c.cua;const red=i===2||i===3,K=X.taller(THREE,q_),k=MPV.CU[i];if(q&&MPV.CX[i])q={...q,m:new THREE.Matrix4().makeTranslation(MPV.CX[i],MPV.CY[i],0).multiply(q.m)};if(!q)q={m:new THREE.Matrix4().makeTranslation(.40,1.135,0).multiply(new THREE.Matrix4().makeRotationZ(.75)),w:.112,h:.112,p:'di'};
 const w=red?(i===2?.098:.112):q.w*k,h=red?w:q.h*k,W=red?512:1024;MPV.red=red;MPV.cu=cabCanvas(W,red?W:Math.round(W*h/w));MPV.cu.t.anisotropy=8;const G=q.p==='di'?D:A,llano=g=>g.rotateX(-Math.PI/2).rotateY(-Math.PI/2),
  pon=(g,m,y,ro=2)=>{llano(g).translate(0,y,0).applyMatrix4(q.m);const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=false;o.frustumCulled=false;o.renderOrder=ro;o.layers.set(5);G.add(o);return o},
  ms=new THREE.MeshBasicMaterial({map:MPV.cu.t}),mv=new THREE.MeshBasicMaterial({map:mpvTex().vidrio,transparent:true,depthWrite:false});MPV.mt.push(ms,mv);const p=(g,m,cc)=>K.pon(g.applyMatrix4(q.m),m,cc,{p:'x'});
 if(red){const r=w/2,cr=0xeef1f5;p(K.torno([[.001,-.045],[r*.55,-.043],[r*.92,-.022],[r*1.04,0],[r*1.09,.014],[r*1.07,.021],[r*1.0,.0215],[r*.985,.016]],56,K.pos(0,0,0,-Math.PI/2)),'M',cr);p(K.torno([[r*.985,.0165],[r*.985,.010],[r*.9,.0095]],48,K.pos(0,0,0,-Math.PI/2)),'N',0x0b0b0c);
  pon(new THREE.CircleGeometry(r*.985,56),ms,.0135);pon(new THREE.CircleGeometry(r*.985,48),mv,.0185,3)}
 else{const vi=.004;p(K.cuerpo([[-h/2-.022,-.006,w/2,.008,.012,4],[-h/2-.016,-.004,w/2+.014,.014,.022,5],[h/2+.012,-.004,w/2+.014,.014,.026,5],[h/2+.018,-.006,w/2,.008,.014,4]],{n:6,m:40}),'N',0x17181b);
  p(K.caja(h+.010,.004,w+.012,.0018,K.pos(0,.0098,0)),'L',0x050608);
  // visera y botones del marco
  p(K.plancha([[h/2+.004,.010,-w/2-.012],[h/2+.006,.012,0],[h/2+.004,.010,w/2+.012]],[[h/2-.004,.030,-w/2-.004],[h/2-.002,.036,0],[h/2-.004,.030,w/2+.004]],{hacia:[1,0,0],b:.004,g:.0025,nu:20,nv:6}),'N',0x121316);
  for(const z of[-.028,0,.028])p(K.caja(.007,.003,.016,.0013,K.pos(-h/2-.011,.0105,z)),'N',0x34363c);
  pon(new THREE.PlaneGeometry(w,h),ms,.0125);pon(new THREE.PlaneGeometry(w,h),mv,.0140,3)}
 for(const r of X.junta(K))mpvMalla(r,M,G)}
function mpvEntra(){mpvSuelta();if(MPV.ck!==car.children[0]||!MPV.A){MPV.ck=car.children[0];mpvCrea()}
 if(!CAB.g)cabCrear();CAB.g.visible=false;MPV.ch=MPV.di=null;
 for(const m of car.children){if(!m.isMesh){if(m.visible){m.visible=false;MPV.oc.push(m)}continue}
  const d=m.userData&&m.userData.mp;if(!d)continue;m.userData.noLote=1;if(d.k==='di')MPV.di=m;if(d.k===''&&!d.n)MPV.ch=m;
  if(d.k===''||d.k==='di'){MPV.sw.push([m,m.material]);m.material=MPV.nada}}   // la moto de fuera y el motorista solo dan sombra: se ven las piezas finas
 if(!MPV.on){MPV.near0=pcam.near||.01;MPV.y=null;MPV.pit=MPV.ro=0}MPV.on=true;CAB.on=true;MPV.A.visible=MPV.D.visible=true}
function mpvSuelta(){for(const[m,x]of MPV.sw)m.material=x;MPV.sw.length=0;for(const m of MPV.oc)m.visible=true;MPV.oc.length=0}
function mpvSale(){mpvSuelta();MPV.on=false;if(MPV.A)MPV.A.visible=MPV.D.visible=false;pcam.near=MPV.near0;pcam.updateProjectionMatrix()}
{const o0=cabOff;cabOff=function(){if(MPV.on)mpvSale();return o0()};window.cabOff=cabOff}
function mpvCuadro(kmh){const{c,g,t}=MPV.cu,W=c.width,H=c.height,i=MPV.i,TAU=Math.PI*2,F='system-ui,sans-serif',atras=P.v<-.01,m=kmh<1?0:Math.min(6,1+Math.floor(kmh/26)),
  rpm=kmh<1?1.2+Math.random()*.06+MPV.gas*4:Math.min(11.5,2.6+(m<6?(kmh%26)/26:Math.min(1,(kmh-130)/60))*6.2+m*.25+(keys.up?.6:0)),mar=atras?'R':m||'N';
 if(mar!==MPV.mar){if(MPV.mar!=='N'||m)MPV.emb=1;MPV.mar=mar}MPV.rs=(MPV.rs??rpm)+(rpm-(MPV.rs??rpm))*.55;const rs=MPV.rs;
 let h=12;try{h=((CIELO.h%24)+24)%24}catch(e){}const hora=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0'),lim=typeof LIM!=='undefined'&&LIM?LIM:0;g.textAlign='center';g.textBaseline='middle';g.lineCap='butt';
 const tx=(s,x,y,f,co,al='center')=>{g.font=f;g.fillStyle=co;g.textAlign=al;g.fillText(s,x,y)},cm=mar==='N'?'#4be07a':mar==='R'?'#ffb52a':'#ffffff',arc=(x,y,r,a,b,w,co)=>{g.strokeStyle=co;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()},
  senal=(x,y,r)=>{if(!lim)return;g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();arc(x,y,r*.84,0,TAU,r*.26,kmh>lim+3?'#ff2a1c':'#d3281c');tx(lim,x,y+r*.05,`800 ${r*.92|0}px ${F}`,'#111')},
  mapa=(x,y,w,h)=>{g.save();g.beginPath();g.roundRect(x,y,w,h,14);g.clip();g.fillStyle='#24402f';g.fillRect(x,y,w,h);try{const mi=document.getElementById('mini');if(mi&&mi.width&&!mi.hidden){const k=.72,e=Math.max(w/(mi.width*k),h/(mi.height*k)),a=w/e,b=h/e;g.drawImage(mi,(mi.width-a)/2,(mi.height-b)/2,a,b,x,y,w,h)}}catch(e){}g.restore();g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=3;g.beginPath();g.roundRect(x,y,w,h,14);g.stroke();const q=x+w/2,r=y+h/2;g.fillStyle='#fff';g.strokeStyle='#1267d8';g.lineWidth=5;g.beginPath();g.moveTo(q,r-22);g.lineTo(q-16,r+16);g.lineTo(q,r+7);g.lineTo(q+16,r+16);g.closePath();g.fill();g.stroke()},
  calle=()=>{let s='';try{s=calleAct||''}catch(e){}return s||'Vigo'},
  // esfera con números y aguja
  esfera=(x,y,r,mx,paso,num,v,o)=>{const a0=Math.PI*.75,a1=Math.PI*2.25,A=k=>a0+(a1-a0)*Math.min(1,k/mx);if(o.fondo){const G=g.createRadialGradient(x,y,r*.1,x,y,r);G.addColorStop(0,o.fondo[0]);G.addColorStop(1,o.fondo[1]);g.fillStyle=G;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}if(o.rojo)arc(x,y,r*.90,A(o.rojo),a1,r*.06,'#d8281c');
   for(let k=0;k<=mx+.001;k+=paso){const a=A(k),gr=Math.abs(k/num-Math.round(k/num))<.01,L=gr?r*.15:r*.075,ca=Math.cos(a),sa=Math.sin(a);g.strokeStyle=o.tinta;g.lineWidth=r*(gr?.026:.012);g.beginPath();g.moveTo(x+ca*r*.94,y+sa*r*.94);g.lineTo(x+ca*(r*.94-L),y+sa*(r*.94-L));g.stroke();if(gr)tx(Math.round(k),x+ca*r*.66,y+sa*r*.66,`${o.peso||700} ${r*(o.t||.155)|0}px ${o.letra||F}`,o.tinta)}
   if(o.antes)o.antes();const a=A(v);g.save();g.translate(x,y);g.rotate(a);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=r*.05;g.shadowOffsetY=r*.03;g.fillStyle=o.aguja;g.beginPath();g.moveTo(-r*.17,-r*.028);g.lineTo(r*.84,-r*.009);g.lineTo(r*.84,r*.009);g.lineTo(-r*.17,r*.028);g.closePath();g.fill();g.restore();
   const G=g.createRadialGradient(x-r*.03,y-r*.04,1,x,y,r*.1);G.addColorStop(0,o.cubo?o.cubo[0]:'#6a6d74');G.addColorStop(1,o.cubo?o.cubo[1]:'#17181b');g.fillStyle=G;g.beginPath();g.arc(x,y,r*.085,0,TAU);g.fill()};
 if(MPV.red){const r=W/2,cr=i===2;esfera(r,r,r,cr?140:220,cr?5:10,cr?20:40,kmh,{fondo:cr?['#f7f0dc','#e4d8b8']:['#1d1f24','#08090b'],tinta:cr?'#2a2620':'#f3efe4',aguja:cr?'#c8261a':'#ff5a2a',letra:cr?'Georgia,serif':F,peso:700,cubo:cr?['#fff','#a8a59c']:null,antes(){
   tx(cr?'ARENAL':'CASTRELOS',r,r*.66,`italic 700 ${W*.047|0}px Georgia,serif`,cr?'#8a2018':'#d9b25a');tx('km/h',r,r*.79,`600 ${W*.040|0}px ${F}`,cr?'#5a5346':'#a9a698');
   g.fillStyle=cr?'#26332a':'#0c1a14';g.beginPath();g.roundRect(r-W*.135,r*1.30,W*.27,W*.085,8);g.fill();tx(hora,r,r*1.30+W*.045,`700 ${W*.062|0}px ui-monospace,monospace`,'#bfeec0');tx(mar,r,r*1.62,`800 ${W*.085|0}px ${F}`,cr?(mar==='N'?'#1d8a45':'#2a2620'):cm);
   // testigos: luces, punto muerto y reserva
   const L=[['#4aa8ff',kmh>=0],['#3fe07a',mar==='N'],['#ffb52a',false]];L.forEach(([co,on],k)=>{g.fillStyle=on?co:cr?'#cfc3a2':'#1c1e22';g.beginPath();g.arc(r+(k-1)*W*.07,r*1.80,W*.015,0,TAU);g.fill()})}})}
 else{const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#04060a');b.addColorStop(1,'#0c121b');g.fillStyle=b;g.fillRect(0,0,W,H);
  if(i===0){// Castro 600: barras que crecen y número grande
   const n=44,x0=44,bw=(W-88)/n;for(let k=0;k<n;k++){const u=k/n,on=u*12<rs,al=H*(.12+.20*u*u);g.fillStyle=on?(u>.84?'#ff3b2a':u>.70?'#ffb52a':'#2fd0ff'):'#152230';g.fillRect(x0+k*bw,H*.36-al,bw-5,al)}
   for(let k=0;k<=12;k+=2)tx(k,x0+k/12*(W-88),H*.425,`600 ${H*.058|0}px ${F}`,'#8fa6bd');tx('×1000 r/min',x0,H*.075,`600 ${H*.046|0}px ${F}`,'#5d7389','left');
   tx(Math.round(kmh),W*.60,H*.665,`800 ${H*.40|0}px ${F}`,'#fff','right');tx('km/h',W*.62,H*.79,`600 ${H*.075|0}px ${F}`,'#8fa6bd','left');
   g.strokeStyle='#2c3f52';g.lineWidth=4;g.beginPath();g.roundRect(W*.80,H*.49,W*.145,H*.34,16);g.stroke();tx(mar,W*.8725,H*.67,`800 ${H*.27|0}px ${F}`,cm);
   tx(hora,x0,H*.93,`600 ${H*.075|0}px ${F}`,'#cfe0f0','left');tx('SPORT',W*.5,H*.93,`800 ${H*.065|0}px ${F}`,'#2fd0ff');tx('18°C',W-x0,H*.93,`600 ${H*.075|0}px ${F}`,'#cfe0f0','right');senal(W*.115,H*.62,H*.10)}
  else if(i===1){// Toralla RR: arco de vueltas, luces de cambio e inclinación
   const x=W*.36,y=H*.60,r=H*.46,a0=Math.PI*.80,a1=Math.PI*1.98,A=k=>a0+(a1-a0)*k/14;arc(x,y,r,a0,a1,H*.085,'#18202a');arc(x,y,r,A(12),a1,H*.085,'#4a1210');const G=g.createLinearGradient(x-r,0,x+r,0);G.addColorStop(0,'#f4f6fa');G.addColorStop(.7,'#ffd23a');G.addColorStop(1,'#ff2a1c');arc(x,y,r,a0,A(Math.min(14,rs*1.18)),H*.085,G);
   for(let k=0;k<=14;k+=2){const a=A(k);tx(k,x+Math.cos(a)*r*.80,y+Math.sin(a)*r*.80,`700 ${H*.066|0}px ${F}`,k>11?'#ff6a5a':'#c9d3de')}
   tx(mar,x,y-H*.03,`italic 900 ${H*.40|0}px ${F}`,cm);tx(Math.round(kmh),W*.955,H*.40,`italic 800 ${H*.30|0}px ${F}`,'#fff','right');tx('km/h',W*.955,H*.57,`600 ${H*.066|0}px ${F}`,'#8fa6bd','right');
   {const n=10,on=Math.round(Math.max(0,(rs-5.5)/4.6)*n);for(let k=0;k<n;k++){g.fillStyle=k<on?(k>7?'#3a7bff':k>4?'#ff3b2a':'#4be07a'):'#141b24';g.beginPath();g.roundRect(W*.60+k*W*.037,H*.07,W*.030,H*.055,6);g.fill()}}
   // inclinación en grados
   const gr=Math.round(MPV.lean*57.3),cx=W*.80,cy=H*.86,q=H*.17;arc(cx,cy,q,Math.PI*1.12,Math.PI*1.88,6,'#2c3f52');const a=-Math.PI/2-MPV.lean*1.1;g.strokeStyle='#ffd23a';g.lineWidth=9;g.beginPath();g.moveTo(cx+Math.cos(a)*q*.55,cy+Math.sin(a)*q*.55);g.lineTo(cx+Math.cos(a)*q*1.08,cy+Math.sin(a)*q*1.08);g.stroke();tx(Math.abs(gr)+'°',cx,cy,`800 ${H*.10|0}px ${F}`,'#fff');
   tx(hora,W*.045,H*.93,`600 ${H*.072|0}px ${F}`,'#cfe0f0','left');tx('TRACK',x,H*.93,`800 ${H*.060|0}px ${F}`,'#ff5a48');senal(W*.075,H*.14,H*.085)}
  else if(i===4){// Galiñeiro 1250: mapa grande con la calle y banda de datos
   mapa(W*.36,H*.05,W*.61,H*.90);g.fillStyle='rgba(6,10,16,.80)';g.beginPath();g.roundRect(W*.375,H*.80,W*.58,H*.125,12);g.fill();g.save();g.beginPath();g.rect(W*.38,H*.80,W*.57,H*.125);g.clip();tx(calle(),W*.665,H*.865,`700 ${H*.070|0}px ${F}`,'#fff');g.restore();
   tx(Math.round(kmh),W*.18,H*.27,`800 ${H*.32|0}px ${F}`,'#fff');tx('km/h',W*.18,H*.46,`600 ${H*.066|0}px ${F}`,'#8fa6bd');const x=W*.04,w=W*.28;g.fillStyle='#152230';g.fillRect(x,H*.54,w,H*.05);g.fillStyle=rs>9.6?'#ff3b2a':'#2f8bff';g.fillRect(x,H*.54,w*Math.min(1,rs/11.5),H*.05);
   tx(mar,W*.09,H*.745,`800 ${H*.22|0}px ${F}`,cm);if(lim)senal(W*.25,H*.745,H*.10);else tx('ENDURO',W*.245,H*.745,`800 ${H*.055|0}px ${F}`,'#2f8bff');tx(hora,W*.18,H*.92,`600 ${H*.072|0}px ${F}`,'#cfe0f0')}
  else{// Atlántica 1800: dos relojes y el mapa en medio
   const o={fondo:['#20222a','#0a0b0f'],tinta:'#efe6d2',aguja:'#ff6a2a',t:.17},r=H*.445,x=H*.50;esfera(x,H*.5,r,220,10,40,kmh,{...o,antes(){tx('km/h',x,H*.5+r*.42,`600 ${r*.12|0}px ${F}`,'#a99f8a')}});esfera(W-x,H*.5,r,8,.5,1,rs*.62,{...o,rojo:6.5,antes(){tx('×1000',W-x,H*.5+r*.42,`600 ${r*.12|0}px ${F}`,'#a99f8a')}});
   const a=x+r+W*.02,w=W-2*a;mapa(a,H*.05,w,H*.50);tx(mar,W*.5-w*.30,H*.72,`800 ${H*.22|0}px ${F}`,cm);tx(Math.round(kmh),W*.5+w*.17,H*.72,`800 ${H*.22|0}px ${F}`,'#fff');tx(hora,W*.5-w*.30,H*.91,`600 ${H*.08|0}px ${F}`,'#d9cfb8');if(lim)senal(W*.5+w*.22,H*.905,H*.075);else tx('km/h',W*.5+w*.17,H*.91,`600 ${H*.07|0}px ${F}`,'#a99f8a')}}
 t.needsUpdate=true}
{const Y=new THREE.Vector3(0,1,0),S=new THREE.Vector3(),W=new THREE.Vector3(),d=new THREE.Vector3(),n=new THREE.Vector3(),C=new THREE.Vector3(),iv=new THREE.Matrix4(),es=new THREE.Matrix4(),qy=new THREE.Quaternion(),c1=new THREE.Vector3(),cs=new THREE.Vector3(),cs2=new THREE.Vector3();
 const entre=(m,a,b,k0,k1,r=1)=>{d.copy(b).sub(a);m.position.copy(a).addScaledVector(d,k0);m.scale.set(r,d.length()*(k1-k0),r);m.quaternion.setFromUnitVectors(Y,d.normalize())};
 const c0=cabCam;cabCam=function(dt,gy){if(!mpvMoto()){if(MPV.on)mpvSale();return c0(dt,gy)}
  if(!MPV.on||MPV.ck!==car.children[0])mpvEntra();if(!MPV.ch||!MPV.di){return c0(dt,gy)}
  let st=0;try{st=((keys.left?1:0)-(keys.right?1:0))*(typeof JOY!=='undefined'&&JOY.act?JOY.k:1)}catch(e){}
  const v=Math.min(1,Math.abs(P.v)),f=motosM()/.6;MPV.st+=(st*Math.min(1,v*3)-MPV.st)*Math.min(1,dt*5);
  // manos: gas, freno y embrague (un toque en cada cambio de marcha)
  const fr=keys.down&&P.v>.01?1:0;MPV.gas+=((fr?0:keys.up?1:Math.min(.3,v*.5))-MPV.gas)*Math.min(1,dt*7);MPV.fre+=(fr-MPV.fre)*Math.min(1,dt*(fr?14:8));MPV.emb=Math.max(0,MPV.emb-dt*3.4);MPV.lean=car.rotation.x;
  for(const h of MPV.ma||[]){const a=h.z>0?MPV.fre:Math.sin(Math.min(1,MPV.emb)*Math.PI),t=h.z>0?MPV.gas*.20-.05-MPV.fre*.05:0,s=h.z,p=h.P;p.g.rotation.z=t;p.d.rotation.z=t*.4+a*.05;p.d.position.set(-.0185*a,.0,0);
   // la maneta gira en su eje, junto a la piña
   const zp=-s*(h.h+.012),w=s*a*.30;p.l.rotation.y=-w;p.l.position.set(.040-Math.cos(w)*.040+Math.sin(w)*zp,0,zp-Math.cos(w)*zp-Math.sin(w)*.040)}
  car.updateMatrixWorld(true);es.makeScale(f,f,f);MPV.A.matrix.multiplyMatrices(MPV.ch.matrixWorld,es);MPV.D.matrix.multiplyMatrices(MPV.di.matrixWorld,es);
  const esc=S.setFromMatrixColumn(MPV.A.matrix,0).length();   // unidades del juego por metro
  // brazos: del hombro a la muñeca, que va con el manillar; el codo cae hacia fuera
  iv.copy(MPV.A.matrix).invert().multiply(MPV.D.matrix);
  MPV.br.forEach((b,k)=>{const h=MPV.ma&&MPV.ma[k];if(!h)return;h.P.g.updateMatrix();W.set(-.084,.016,0).applyMatrix4(h.P.g.matrix).applyMatrix4(h.G.matrix).applyMatrix4(iv);b.M.copy(W);
   d.copy(W).sub(b.H);const re=Math.max(1,d.length()*1.05/(b.L1+b.L2)),a=b.L1*re,e=b.L2*re,L=Math.min(d.length(),(a+e)*.998);d.normalize();const x=(a*a-e*e+L*L)/(2*L),al=Math.sqrt(Math.max(0,a*a-x*x));
   n.copy(b.C).sub(b.H);n.addScaledVector(d,-n.dot(d)).normalize();C.copy(b.H).addScaledVector(d,x).addScaledVector(n,al);
   b.k.position.copy(C);b.p.position.copy(C).addScaledVector(n,.002);b.p.quaternion.setFromUnitVectors(Y,n);b.j.position.copy(W);c1.copy(C);
   entre(b.a,b.H,c1,0,1);entre(b.b,c1,W,-.03,.94);entre(b.w,c1,W,.86,1.02);
   // costura en la cara de fuera del antebrazo
   d.copy(W).sub(c1).normalize();cs.copy(n).addScaledVector(Y,.6);cs.addScaledVector(d,-cs.dot(d)).normalize();cs2.copy(W).addScaledVector(cs,.036).addScaledVector(d,-.03);cs.multiplyScalar(.0545).add(c1);entre(b.s,cs,cs2,.12,.86)});
  for(const g of[MPV.A,MPV.D]){g.matrixWorldNeedsUpdate=true;g.updateMatrixWorld(true)}
  // cabeza: se adelanta al frenar, se echa atrás al acelerar y se mete en la curva
  const cb=MPV.c.pose.cab,o=MPV.OJO[MPV.i];MPV.bob+=dt*(9+v*34);const vi=Math.sin(MPV.bob)*.0022*Math.min(1,v*2)+Math.sin(MPV.bob*.37)*.004*Math.min(1,v*2);
  MPV.eye.set(cb[0]+o[0]-car.rotation.z*.6+MPV.fre*.03*Math.min(1,v*3)-MPV.gas*.012,cb[1]+o[1]+vi-MPV.fre*.012*Math.min(1,v*3),-MPV.st*.045).applyMatrix4(MPV.A.matrix);
  let pe=0;try{const D=.05,s=P.v<-.01?-1:1;pe=Math.atan((sueloVeh(P.x+Math.cos(P.a)*D*s,P.y-Math.sin(P.a)*D*s,gy)-gy)/D*s)}catch(e){}if(!isFinite(pe)||Math.abs(pe)>.5)pe=0;
  MPV.pit+=(Math.max(-.22,Math.min(.22,pe))*.7-MPV.pit)*Math.min(1,dt*3);MPV.ro+=(-car.rotation.x*.55-MPV.ro)*Math.min(1,dt*9);
  MPV.e.set(o[2]+.07*v+MPV.pit+car.rotation.z*.5,P.a-Math.PI/2+MPV.st*.13,MPV.ro);
  pcam.up.set(0,1,0);pcam.position.copy(MPV.eye);pcam.quaternion.setFromEuler(MPV.e);
  if(typeof CRL!=='undefined'&&CRL.shk>.01){const k=CRL.shk*esc*.12;pcam.position.x+=(Math.random()-.5)*k;pcam.position.y+=(Math.random()-.5)*k}
  const asp=cv.clientWidth/Math.max(1,cv.clientHeight);pcam.near=esc*.12;pcam.fov=Math.min(100,(asp<1?2*Math.atan(Math.tan(.6)/asp)*180/Math.PI:66)+10*v);pcam.updateProjectionMatrix();camInit=false;window.CD=undefined;
  if((MPV.t-=dt)<=0){MPV.t=.06;mpvCuadro(Math.abs(P.v)*125)}
  // retrovisores: la imagen de cabina.js, al doble de resolución que en el coche
  if(MPV.me.length){qy.setFromAxisAngle(Y,P.a);if(CAB.rt&&CAB.rt.width<640&&!window.LITE)CAB.rt.setSize(640,192);cabEspejo(MPV.eye,qy);const E=CAB.espMat;for(const m of MPV.me){if(m.material.map!==E.map){m.material.map=E.map;m.material.needsUpdate=true}m.material.color.copy(E.color)}}}}
// ---------- fin de motopov.js
