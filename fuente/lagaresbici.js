// ---- la bici y el ciclista (lagaresbici.js, lo mete edit_lagares.py): doble suspensión de 29" que trabaja de verdad, transmisión con cadena,
// frenos de disco y cubiertas de tacos; el ciclista es una malla viva (columna, caderas, brazos y piernas doblan sin costuras, con arrugas en la ropa)
// que se sienta, se pone de pie, esprinta balanceando la bici, baja el pecho en las bajadas y se encoge en el aire.
// Todo en metros, mirando a +x, con la derecha (la transmisión) en +z. Una sola pintura por ciclista: un dibujo (color) y otro con la rugosidad y el metal.
const LB={RA:[-.47,.365],FA:[.745,.365],BB:[-.035,.34],HT:[.418,.962],HB:[.464,.863],PV:[-.01,.425],R:.372,MAN:.17,TAU:Math.atan2(.4226,.9063),geo:{},mat:{},
 // looks: fr cuadro · fl letras y detalles · ho horquilla · ca casco y su segundo color · mk maillot [base, hombros, franja] · pa pantalón · corta manga corta · rod rodilleras · tan flanco claro
 yo:{n:'7',fr:0x17703f,fl:'#f4efe2',ho:0x17191d,ba:0xd9a441,ca:[0xf1efe8,0x17703f],mk:['#1f7a48','#123f2a','#f4efe2'],pa:'#22262d',gaf:0xff8a2a,gu:0xd8392c,za:0x2b2f36,su:0xc99a62,pe:0x3d2a1c,piel:0xe0a77f,rod:1,tan:1,moc:0xd8392c,pu:0xd8392c},
 Brais:{n:'12',fr:0xe9ebee,fl:'#1f5fd0',ho:0x1f5fd0,ba:0x22252a,ca:[0x1f6fe0,0x10131a],mk:['#2f8cff','#123a8c','#ffffff'],pa:'#161a24',gaf:0x38b6ff,gu:0x22262e,za:0xe9ebee,su:0x1a1c20,pe:0x1c1512,piel:0xd89b72,rod:1,pu:0x2f8cff},
 'Uxía':{n:'24',fr:0x1b1d23,fl:'#ff4fa3',ho:0x1b1d23,ba:0x22252a,ca:[0xf7f4f6,0xff4fa3],mk:['#ff4fa3','#8c1f5c','#ffe3f0'],pa:'#23222b',gaf:0xff6ad0,gu:0xff4fa3,za:0x25272e,su:0xf0ede6,pe:0x7a3b1c,piel:0xf0c4a2,corta:1,tan:1,pu:0xff4fa3},
 'Xoán':{n:'31',fr:0xf0b21e,fl:'#17191d',ho:0x17191d,ba:0xd9a441,ca:[0x1b1e22,0x35c46a],mk:['#35c46a','#17191d','#f0f4ee'],pa:'#3b4236',gaf:0x66e08a,gu:0x1c1f24,za:0x3a3d36,su:0xc99a62,pe:0x17110e,piel:0xa8704a,corta:1,rod:1,pu:0x22252b},
 Iria:{n:'46',fr:0x1c5f70,fl:'#ffb020',ho:0x22252a,ba:0xd9a441,ca:[0xffb020,0x23262c],mk:['#ffb020','#d9541a','#23262c'],pa:'#1d2a33',gaf:0xffc23a,gu:0x23262c,za:0x1c5f70,su:0xf0ede6,pe:0xb98a4a,piel:0xeebd98,rod:1,pu:0xffb020},
 'Antía':{n:'58',fr:0xbfc4cb,fl:'#6a2fb0',ho:0x6a2fb0,ba:0x22252a,ca:[0x7c3fc0,0xf0edf6],mk:['#9b59d0','#3d1f6b','#f0e6ff'],pa:'#26222e',gaf:0xb07aff,gu:0x6a2fb0,za:0xf0edf6,su:0x23262c,pe:0x241a18,piel:0xc98d66,tan:1,pu:0x9b59d0}};
// pastillas lisas del dibujo: [rugosidad, metal]
const LB_S={pintura:[.2,.3],metal:[.3,.9],goma:[.9,0],tela:[.86,0],piel:[.58,0],plast:[.42,.05],cristal:[.07,.75],carbono:[.38,.25],anod:[.2,.85],pelo:[.7,0]},LB_K=Object.keys(LB_S);
const lbSw=k=>{const i=LB_K.indexOf(k);return[(i%8+.5)/8,1-(.875+(Math.floor(i/8)+.5)/16)]};
// ---- el dibujo de cada ciclista: maillot, mangas, pantalón, letras del cuadro, llantas, mochila y placa; y a su lado, lo que brilla cada cosa
function lbMat(key,L,nom){if(LB.mat[key])return LB.mat[key];const N=(window.LITE?512:1024)*(key==='yo'&&!window.LITE?2:1),[c0,c1,c2]=L.mk;let sd=key.length*977+13;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 const caja=(x,a,b,w,h,f)=>{x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.translate(a,b);f(w,h);x.restore()},F='"Barlow Condensed","Arial Narrow",Arial,sans-serif';
 const letra=(x,t,a,b,s,c,o={})=>{x.save();x.translate(a,b);if(o.g)x.rotate(o.g);if(o.e)x.scale(...o.e);x.font=`800 ${s}px ${F}`;if(o.i)x.transform(1,0,-.18,1,0,0);try{x.letterSpacing=(s*(o.ls??.07)).toFixed(1)+'px'}catch(e){}x.textAlign='center';x.textBaseline='middle';if(o.b){x.strokeStyle=o.b;x.lineWidth=s*.14;x.lineJoin='round';x.strokeText(t,0,0)}x.fillStyle=c;x.fillText(t,0,0);x.restore()};
 // arrugas pintadas muy suaves y trama del tejido
 const tela=(x,w,h,n,k=1)=>{for(let i=0;i<n;i++){const a=R()*w,b=R()*h,l=w*(.08+R()*.2),q=(R()-.5)*1.1,o=(.05+R()*.06)*k;for(const[d,c]of[[0,'0,0,0'],[h*.012,'255,255,255']]){x.strokeStyle=`rgba(${c},${d?o*.7:o})`;x.lineWidth=h*(.008+R()*.014);x.lineCap='round';x.beginPath();x.moveTo(a,b+d);x.quadraticCurveTo(a+l*.5*Math.cos(q),b+d+l*.5*Math.sin(q)+h*.02,a+l*Math.cos(q),b+d+l*Math.sin(q));x.stroke()}}
  x.fillStyle='rgba(0,0,0,.05)';const p=Math.max(2,N/512);for(let i=0;i<h;i+=p*2)x.fillRect(0,i,w,p)};
 const t=lgrTex(N,N,(x,W)=>{x.fillStyle='#fff';x.fillRect(0,0,W,W);const H=W/2;
  // maillot: de lado a lado, una vuelta al cuerpo (pecho en los bordes, espalda en el centro); arriba el cuello y abajo el bajo
  caja(x,0,0,H,H,(w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(.3,c1);g.addColorStop(.301,c0);g.addColorStop(1,c0);x.fillStyle=g;x.fillRect(0,0,w,h);
   const pico=(y,a,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,y);for(const[u,v]of[[.25,a],[.5,0],[.75,a],[1,0]])x.lineTo(w*u,y+v*h);for(const[u,v]of[[1,.045],[.75,a+.045],[.5,.045],[.25,a+.045],[0,.045]])x.lineTo(w*u,y+v*h);x.fill()};
   x.fillStyle=c1;x.beginPath();x.moveTo(0,h*.28);for(const[u,v]of[[.25,.38],[.5,.3],[.75,.38],[1,.28],[1,0],[0,0]])x.lineTo(w*u,h*v);x.fill();pico(h*.3,.08,c2);x.globalAlpha=.55;pico(h*.365,.08,c2);x.globalAlpha=1;
   {const q=x.createLinearGradient(0,h*.55,0,h);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=q;x.fillRect(0,h*.55,w,h*.45)}
   for(const u of[.25,.75]){x.fillStyle=c1;x.globalAlpha=.9;x.beginPath();x.moveTo(w*(u-.02),h*.4);x.lineTo(w*(u+.02),h*.4);x.lineTo(w*(u+.05),h);x.lineTo(w*(u-.05),h);x.fill();x.globalAlpha=1}
   letra(x,L.n,w*.5,h*.6,h*.25,c2,{b:c1,e:[.8,1]});letra(x,nom.toUpperCase(),w*.5,h*.22,h*.085,c2,{e:[.8,1]});letra(x,'SENDA DO LAGARES',w*.5,h*.8,h*.045,c2,{e:[.68,1]});for(const u of[0,1])letra(x,'GT VIGO',w*u,h*.52,h*.1,c2,{e:[.8,1],i:1});
   if(L.moc){x.fillStyle='#17191d';for(const u of[.11,.89]){x.beginPath();x.moveTo(w*(u-.022),0);x.lineTo(w*(u+.022),0);x.lineTo(w*(u+.022+(u<.5?.06:-.06)),h*.72);x.lineTo(w*(u-.022+(u<.5?.06:-.06)),h*.72);x.fill()}x.fillRect(0,h*.36,w*.13,h*.018);x.fillRect(w*.87,h*.36,w*.13,h*.018)}
   x.fillStyle='#17191d';x.fillRect(0,0,w,h*.018);tela(x,w,h,46)});
  // mangas
  caja(x,H,0,W/4,H,(w,h)=>{x.fillStyle=c0;x.fillRect(0,0,w,h);x.fillStyle=c1;x.fillRect(0,0,w,h*.22);x.fillStyle=c2;x.fillRect(0,h*.22,w,h*.03);x.globalAlpha=.55;x.fillRect(0,h*.27,w,h*.018);x.globalAlpha=1;letra(x,'VIGO',w*.25,h*.5,w*.2,c2,{g:Math.PI/2,i:1,e:[1,-1]});letra(x,'VIGO',w*.75,h*.5,w*.2,c2,{g:-Math.PI/2,i:1,e:[1,-1]});x.fillStyle=c1;x.fillRect(0,h*.95,w,h*.05);tela(x,w,h,30)});
  // pantalón corto: costuras, franja lateral y el bajo
  caja(x,H+W/4,0,W/4,H,(w,h)=>{x.fillStyle=L.pa;x.fillRect(0,0,w,h);for(const u of[.25,.75]){x.fillStyle=c0;x.fillRect(w*(u-.035),h*.3,w*.07,h*.7);x.fillStyle=c2;x.fillRect(w*(u+.045),h*.3,w*.012,h*.7)}x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=Math.max(1,N/512);x.setLineDash([N/170,N/250]);for(const v of[.93,.96]){x.beginPath();x.moveTo(0,h*v);x.lineTo(w,h*v);x.stroke()}x.setLineDash([]);tela(x,w,h,40,1.5)});
  // tubo diagonal con el nombre de la bici, por los dos lados
  caja(x,0,H,H,W/8,(w,h)=>{const c='#'+new THREE.Color(L.fr).getHexString();x.fillStyle=c;x.fillRect(0,0,w,h);for(const[v,s]of[[.25,1],[.75,-1]]){letra(x,'GT VIGO',w*.5,h*v,h*.36,L.fl,{e:[1.25*s,-s],i:1});x.fillStyle=L.fl;x.fillRect(w*.06,h*(v-.02),w*.1,h*.04);x.fillRect(w*.84,h*(v-.02),w*.1,h*.04)}});
  // letras de las llantas
  caja(x,0,H+W/8,H,W/16,(w,h)=>{x.fillStyle='#17181b';x.fillRect(0,0,w,h);for(let i=0;i<2;i++){letra(x,'LAGARES 29',w*(.25+i*.5),h*.5,h*.8,L.fl,{e:[.34,1],i:1});x.fillStyle=L.fl;x.fillRect(w*(.01+i*.5),h*.4,w*.09,h*.2)}});
  // mochila
  caja(x,H,H,W/4,W/4,(w,h)=>{x.fillStyle='#'+new THREE.Color(L.moc||0x333333).getHexString();x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.72)';x.fillRect(w*.2,0,w*.035,h);x.fillRect(w*.765,0,w*.035,h);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,h*.56,w,h*.025);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(w*.27,h*.6,w*.46,h*.32);letra(x,'GT VIGO',w*.5,h*.3,h*.13,'#fff',{i:1});x.fillStyle='#e8edf0';x.fillRect(w*.36,h*.47,w*.28,h*.03);tela(x,w,h,18)});
  // placa del manillar
  caja(x,H+W/4,H,W/4,W/4,(w,h)=>{x.fillStyle='#f6f4ee';x.fillRect(0,0,w,h);x.fillStyle=c0;x.fillRect(0,0,w,h*.24);x.fillRect(0,h*.86,w,h*.14);letra(x,'SENDA DO LAGARES',w*.5,h*.125,h*.12,'#fff',{e:[.68,1]});letra(x,L.n,w*.5,h*.56,h*.56,'#17191d')});
 }),q=lgrTex(128,128,(x,W)=>{const p=(a,b,w,h,[r,m])=>{x.fillStyle=`rgb(255,${Math.round(r*255)},${Math.round(m*255)})`;x.fillRect(a*W,b*W,w*W,h*W)};p(0,0,1,1,LB_S.tela);p(0,.5,.5,.125,LB_S.pintura);p(0,.625,.5,.0625,LB_S.carbono);p(.75,.5,.25,.25,LB_S.plast);LB_K.forEach((k,i)=>p(i%8/8,.875+Math.floor(i/8)/16,1/8,1/16,LB_S[k]))},null,false);
 t.anisotropy=8;const m=new THREE.MeshStandardMaterial({vertexColors:true,map:t,roughnessMap:q,metalnessMap:q,roughness:1,metalness:1,side:THREE.DoubleSide});m.userData.lb=1;m.userData.lrb=1;   // lrb: sin reflejos de pantalla (luzrebote.js), que los neumáticos y la ropa no son un espejo
 try{REFLEJAN.add(m);if(ENVC.tex)m.envMap=ENVC.tex}catch(e){}return LB.mat[key]=m}
// ---- piezas: cada una lleva su color y su pastilla; z(...) las gira y coloca
function lbP(g,c,sw){g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3),q=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=q.r;a[i*3+1]=q.g;a[i*3+2]=q.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));
 if(sw){const[u,v]=lbSw(sw),b=new Float32Array(n*2);for(let i=0;i<n;i++){b[i*2]=u;b[i*2+1]=v}g.setAttribute('uv',new THREE.BufferAttribute(b,2))}for(const k in g.attributes)if(!/^(position|normal|uv|color)$/.test(k))g.deleteAttribute(k);return g}
const lbZ=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{if(sx!==1||sy!==1||sz!==1)g.scale(sx,sy,sz);if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));g.translate(x,y,z);return g};
// malla de filas × columnas a partir de una función de punto; uv opcional
function lbMalla(nu,nv,f,uv){const P_=[],U=[],I=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){P_.push(...f(i/nu,j/nv));U.push(...(uv?uv(i/nu,j/nv):[0,0]))}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
// tubo de sección variable por unos puntos (curva suave): sec=[[t,a,b],…] con a el medio canto y b el medio ancho; e<1 lo hace más cuadrado; con tapas
function lbTubo(pts,sec,o={}){const V=pts.map(p=>new THREE.Vector3(...p)),C=V.length>2?new THREE.CatmullRomCurve3(V,false,'centripetal'):new THREE.LineCurve3(V[0],V[1]),n=o.n||(V.length>2?10:Math.max(1,sec.length-1)),m=o.m||10,ref=new THREE.Vector3(...(o.ref||[0,0,1])),e=o.e||1,B=new THREE.Vector3(),N=new THREE.Vector3(),c=new THREE.Vector3(),T=new THREE.Vector3();
 const S=t=>{let i=0;while(i<sec.length-2&&t>sec[i+1][0])i++;const a=sec[i],b=sec[i+1]||a,f=b===a?0:Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]||1)));return[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]},sg=(v)=>Math.sign(v)*Math.pow(Math.abs(v),e);
 const pt=(t,w)=>{const u=Math.max(0,Math.min(1,t));C.getPointAt(u,c);C.getTangentAt(u,T);B.copy(ref).addScaledVector(T,-ref.dot(T)).normalize();N.crossVectors(B,T);const[a,b]=S(u),q=w*Math.PI*2,y=sg(Math.cos(q))*a,z=sg(Math.sin(q))*b;return[c.x+N.x*y+B.x*z,c.y+N.y*y+B.y*z,c.z+N.z*y+B.z*z]};
 const G=[lbMalla(n,m,pt,o.uv)];if(!o.abierto)for(const t of[0,1]){C.getPointAt(t,c);const q=c.clone();G.push(lbMalla(1,m,(u,w)=>u?pt(t,w):[q.x,q.y,q.z],o.uv&&(()=>o.uv(t,0))))}const g=mergeGeometries(G.map(x=>x.toNonIndexed()));return g}
const lbCil=(a,b,r,l=10)=>{const g=lgrPalo(a,b,r,l);return g},lbTorno=(pf,n)=>{const g=new THREE.LatheGeometry(pf.map(([r,z])=>new THREE.Vector2(r,z)),n);g.rotateX(Math.PI/2);return g};   // perfil [radio, z]
const lbBox=(a,b,c,...z)=>lbZ(new THREE.BoxGeometry(a,b,c),...z);
// une y guarda: las geometrías se comparten entre partidas
const lbHaz=(k,f)=>LB.geo[k]||(LB.geo[k]=(()=>{const g=mergeGeometries(f().map(x=>x.index?x.toNonIndexed():x));g.computeBoundingSphere();g.userData.lb=1;return g})());
// ---- ruedas: cubierta de tacos, llanta con letras, 28 radios cruzados, buje y disco (la de atrás, con el casete)
function lbRueda(key,L,tras,q){return lbHaz(key+(tras?'-rt':'-rd'),()=>{const G=[],n=q?64:36,GO=0x17181a,FL=L.tan?0xb98a58:0x1d1f22,AC_=0xc2c7cd;
 G.push(lbP(lbTorno([[.316,-.0165],[.326,-.027],[.338,-.0305],[.346,-.0300]],n),FL,'goma'),lbP(lbTorno([[.346,.0300],[.338,.0305],[.326,.027],[.316,.0165]],n),FL,'goma'),lbP(lbTorno([[.346,-.0300],[.358,-.024],[.3645,-.012],[.366,0],[.3645,.012],[.358,.024],[.346,.0300]],n),GO,'goma'));
 const P=q?66:36,tac=(w,l,h,r,z,a,g,c=GO)=>{const b=new THREE.BoxGeometry(l,h,w);b.rotateX(g);b.translate(0,r,z);b.rotateZ(-a);G.push(lbP(b,c,'goma'))};
 for(let i=0;i<P;i++){const a=i/P*6.2832,l=2.3/P*.52;if(i%2){tac(.011,l,.009,.3675,.0075,a,-.12);tac(.011,l,.009,.3675,-.0075,a,.12)}else{tac(.017,l*.8,.009,.3685,0,a,0);if(q){tac(.008,l*.9,.008,.3625,.0185,a,-.55);tac(.008,l*.9,.008,.3625,-.0185,a,.55)}}for(const s of[-1,1])tac(.011,l*(i%2?1.15:.85),.010,.3555,s*.0275,a,-s*.85)}
 G.push(lbP(lbTorno([[.322,-.0165],[.318,-.0175],[.3,-.0165],[.288,-.009],[.284,0],[.288,.009],[.3,.0165],[.318,.0175],[.322,.0165]],n),0x1b1c20,'carbono'));
 for(const s of[-1,1])G.push(lbP(lbMalla(n,1,(u,v)=>{const a=-u*6.2832*s,r=.2965+v*.0205;return[Math.cos(a)*r,Math.sin(a)*r,s*(.0166+v*.0013)]},(u,v)=>[u*.5,1-(.625+.0625*(1-v))]),0xffffff));
 const NR=q?28:20;for(let i=0;i<NR;i++){const s=i%2?1:-1,a=i/NR*6.2832,b=a+((i>>1)%2?.62:-.62);G.push(lbP(lbCil([Math.cos(b)*.029,Math.sin(b)*.029,s*.031],[Math.cos(a)*.287,Math.sin(a)*.287,s*.004],.0021,3),0xaeb4bb,'metal'));if(q)G.push(lbP(lbCil([Math.cos(a)*.287,Math.sin(a)*.287,s*.004],[Math.cos(a)*.273,Math.sin(a)*.273,s*.0055],.0036,4),L.ba,'anod'))}
 G.push(lbP(lbTorno([[.0,-.05],[.018,-.05],[.02,-.036],[.033,-.034],[.033,-.029],[.019,-.024],[.016,0],[.019,.024],[.033,.029],[.033,.034],[.02,.036],[.018,.05],[0,.05]],18),0x202227,'anod'));
 // disco con sus brazos y agujeros (dientes de sierra)
 {const r=tras?.09:.1,z=-.044,m=q?48:24;for(const s of[-1,1])G.push(lbP(lbMalla(m,1,(u,v)=>{const a=-u*6.2832*s;return[Math.cos(a)*(r-.017+v*(.017+(Math.round(u*m)%2)*.0025)),Math.sin(a)*(r-.017+v*(.017+(Math.round(u*m)%2)*.0025)),z+s*.0011]}),0xb9bec5,'metal'));for(let i=0;i<6;i++){const a=i/6*6.2832;G.push(lbP(lbCil([Math.cos(a)*.02,Math.sin(a)*.02,z],[Math.cos(a+.45)*(r-.014),Math.sin(a+.45)*(r-.014),z],.0035,4),0x2a2c31,'metal'))}
  if(q)for(let i=0;i<18;i++){const a=i/18*6.2832;for(const s of[-1,1])G.push(lbP(lbZ(new THREE.CircleGeometry(.0032,6),Math.cos(a)*(r-.008),Math.sin(a)*(r-.008),z+s*.0014,0,s<0?Math.PI:0),0x1a1b1e,'goma'))}}
 if(tras){const K=q?12:7;for(let i=0;i<K;i++){const f=i/(K-1),r=.1*Math.pow(1-f,1.15)+.021,d=Math.round(r/.0021),z=.0375+f*.027;G.push(lbP(lbTorno([[.012,z-.0009],[r-.003,z-.0009],[r-.003,z+.0009],[.012,z+.0009]],q?30:16),i>K-3?0xa4a9b0:0x7f848b,'metal'));if(q)for(let j=0;j<d;j+=1){const a=j/d*6.2832;G.push(lbP(lbBox(.005,.0045,.0016,Math.cos(a)*(r-.002),Math.sin(a)*(r-.002),z,0,0,a+Math.PI/4),0x9da2a9,'metal'))}}}
 return G})}
// ---- cuadro: tubos de sección variable, amortiguador, tija y sillín
function lbCuadro(key,L,q){return lbHaz(key+'-cu',()=>{const G=[],{BB,HB,HT}=LB,m=q?18:10,C=L.fr,N=0x17191d,y0=.5;
 G.push(lbP(lbTubo([[HB[0]-.012,HB[1]+.022,0],[.33,.735,0],[.12,.49,0],[BB[0]+.005,BB[1]+.012,0]],[[0,.032,.026],[.2,.033,.03],[.75,.037,.036],[1,.04,.042]],{n:q?18:8,m,e:.72,uv:(u,v)=>[.5-u*.5,1-(.5+v*.125)]}),0xffffff));
 G.push(lbP(lbTubo([[HT[0]+.006,HT[1]-.022,0],[.22,.838,0],[.0,.757,0],[-.128,.735,0]],[[0,.028,.024],[.4,.02,.025],[1,.019,.02]],{n:q?14:7,m,e:.75}),C,'pintura'));
 G.push(lbP(lbTubo([[BB[0]-.002,BB[1]+.01,0],[-.07,.54,0],[-.138,.748,0]],[[0,.03,.036],[.4,.021,.024],[1,.02,.02]],{n:q?10:6,m,e:.85}),C,'pintura'));
 G.push(lbP(lbTubo([[-.095,.625,0],[-.05,.69,0],[-.01,.752,0]],[[0,.012,.012],[1,.011,.011]],{n:5,m:8}),C,'pintura'));   // refuerzo del tubo de sillín
 G.push(lbP(lbTubo([[HB[0],HB[1],0],[HT[0],HT[1],0]],[[0,.032,.032],[.3,.026,.026],[.75,.025,.025],[1,.028,.028]],{m}),C,'pintura'));for(const[p,r]of[[HB,.033],[HT,.029]])G.push(lbP(lbCil([p[0]+.0026,p[1]-.0056,0],[p[0]-.0026,p[1]+.0056,0],r,m),N,'plast'));
 G.push(lbP(lbCil([...BB,-.042],[...BB,.042],.027,m),C,'pintura'),lbP(lbCil([...BB,-.05],[...BB,.05],.02,m),N,'metal'),lbP(lbCil([...LB.PV,-.047],[...LB.PV,.047],.012,12),L.ba,'anod'));
 // protector del tubo diagonal, portabidón con bidón y abrazadera
 G.push(lbP(lbTubo([[.16,.497,0],[.06,.395,0],[BB[0]+.02,BB[1]-.024,0]],[[0,.006,.03],[1,.008,.034]],{n:5,m:8}),N,'goma'));
 {const a=[.10,.545],b=[.225,.68];G.push(lbP(lbTubo([[...a,0],[a[0]+.095,a[1]+.103,0],[...b,0]],[[0,.033,.033],[.62,.034,.034],[.66,.029,.029],[.72,.034,.034],[.94,.033,.033],[1,.022,.022]],{n:12,m:12}),0xe9edf0,'plast'),lbP(lbCil([...b,0],[b[0]+.017,b[1]+.018,0],.015,10),L.pu,'plast'));for(const f of[.18,.5])G.push(lbP(lbCil([a[0]+.125*f-.004,a[1]+.135*f-.004,0],[a[0]+.125*f+.004,a[1]+.135*f+.004,0],.0365,12),N,'carbono'))}
 // amortiguador: el cuerpo va con el cuadro y el vástago, con el basculante
 {const A=[.215,.772],B=[.1,.727];G.push(lbP(lbCil([...A,0],[...B,0],.0235,14),N,'anod'),lbP(lbCil([B[0]+.012,B[1]+.005,0],[...B,0],.026,14),L.ba,'anod'),lbP(lbCil([.2,.735,0],[.13,.708,0],.0135,10),0x24272c,'anod'),lbP(lbCil([...A,-.03],[...A,.03],.009,8),0x3a3d43,'metal'),lbP(lbBox(.03,.03,.05,A[0]+.005,A[1]+.018,0,0,0,.36),C,'pintura'))}
 // tija telescópica y sillín
 G.push(lbP(lbCil([-.133,.733,0],[-.1408,.757,0],.0235,14),N,'metal'),lbP(lbCil([-.138,.748,0],[-.155,.812,0],.0165,12),N,'anod'),lbP(lbCil([-.155,.812,0],[-.187,.925,0],.0135,12),0x24272c,'anod'),lbP(lbCil([-.154,.808,0],[-.157,.82,0],.019,12),N,'anod'),lbP(lbBox(.05,.022,.04,-.19,.928,0,0,0,.02),N,'metal'));
 for(const s of[-1,1])G.push(lbP(lbTubo([[-.285,.948,s*.022],[-.24,.934,s*.022],[-.15,.934,s*.021],[-.075,.95,s*.012]],[[0,.0035,.0035],[1,.0035,.0035]],{n:6,m:5,ref:[0,1,0]}),0xb5bac1,'metal'));
 G.push(lbP(lbMalla(q?22:10,q?16:8,(u,v)=>{const x=-.335+u*.275,w=.012+.061*Math.pow(Math.max(0,1-Math.max(0,(u-.08))/.62),1.5)*(u<.08?.82+u*2.2:1)+(u<1?.006:0),a=(v-.5)*Math.PI*1.12,top=.965+.012*Math.pow(1-u,3)-(u>.93?(u-.93)*.13:0);return[x,top-(1-Math.cos(a))*.024-Math.pow(Math.abs(Math.sin(a)),6)*.012-(Math.abs(v-.5)<.07&&u>.2&&u<.8?.004:0),Math.sin(a)*w]}),0x1b1d21,'plast'));
 if(!q)return G;
 // funda del cable y latiguillo por dentro del triángulo
 G.push(lbP(lbTubo([[.43,.90,-.03],[.3,.69,-.037],[.08,.45,-.045],[-.02,.37,-.046]],[[0,.0028,.0028],[1,.0028,.0028]],{n:10,m:5}),0x101113,'goma'));return G})}
// ---- basculante: vainas y tirantes, puente, vástago, cambio, cadena y pinza
function lbBascu(key,L,q){return lbHaz(key+'-ba',()=>{const G=[],{RA,PV,BB}=LB,C=L.fr,N=0x17191d,X=(x,y)=>[x-PV[0],y-PV[1]],T=(p,s,o)=>lbTubo(p.map(([x,y,z])=>[...X(x,y),z]),s,o),Q=(a,b,r,l=8)=>lbCil([...X(a[0],a[1]),a[2]],[...X(b[0],b[1]),b[2]],r,l);
 for(const s of[-1,1]){G.push(lbP(T([[PV[0]-.012,PV[1]-.004,s*.038],[-.1,.402,s*.052],[-.28,.378,s*.064],[RA[0]+.012,RA[1]+.004,s*.071]],[[0,.02,.011],[.35,.015,.009],[1,.012,.008]],{n:q?12:6,m:q?12:7,e:.8}),C,'pintura'));
  G.push(lbP(T([[RA[0]-.004,RA[1]+.006,s*.071],[-.36,.475,s*.062],[-.2,.612,s*.046],[-.118,.668,s*.036]],[[0,.012,.008],[.6,.0115,.009],[1,.014,.01]],{n:q?12:6,m:q?12:7,e:.8}),C,'pintura'));
  G.push(lbP(T([[-.118,.668,s*.036],[-.06,.676,s*.032],[.003,.69,s*.02]],[[0,.016,.005],[1,.011,.005]],{n:5,m:8}),L.ba,'anod'),lbP(Q([-.118,.668,s*.03],[-.118,.668,s*.044],.011,12),N,'metal'));
  G.push(lbP(T([[PV[0]-.004,PV[1]+.002,s*.037],[-.05,.56,s*.039],[-.118,.668,s*.037]],[[0,.014,.007],[1,.011,.007]],{n:5,m:8}),C,'pintura'),lbP(Q([RA[0],RA[1],s*.062],[RA[0],RA[1],s*.08],.014,12),N,'metal'))}
 G.push(lbP(lbBox(.014,.05,.074,...X(-.058,.428),0),C,'pintura'),lbP(Q([RA[0],RA[1],-.084],[RA[0],RA[1],.084],.008,8),0x8b9098,'metal'),lbP(Q([-.0,.689,0],[.125,.737,0],.0095,10),L.ba,'anod'),lbP(Q([.003,.69,-.022],[.003,.69,.022],.008,8),N,'metal'));
 // pinza de freno (izquierda)
 G.push(lbP(lbBox(.05,.024,.03,...X(-.405,.437),-.047,0,0,.6),N,'anod'),lbP(T([[-.385,.447,-.056],[-.25,.40,-.072],[-.06,.41,-.05]],[[0,.0026,.0026],[1,.0026,.0026]],{n:7,m:5}),0x101113,'goma'));
 // cambio: cuerpo, jaula y roldanas
 const J1=[-.452,.262],J2=[-.405,.19],zc=.052;G.push(lbP(T([[RA[0],RA[1]-.005,.078],[-.478,.315,.083],[J1[0],J1[1],.07]],[[0,.013,.008],[.5,.016,.011],[1,.014,.008]],{n:6,m:8}),N,'anod'));for(const z of[.046,.06])G.push(lbP(T([[J1[0],J1[1]+.008,z],[J2[0],J2[1]-.008,z]],[[0,.015,.0016],[1,.012,.0016]],{m:8}),0x2b2e34,'metal'));for(const j of[J1,J2])G.push(lbP(Q([...j,.0485],[...j,.0555],.0155,q?14:8),0x3b3e44,'plast'));
 // cadena: eslabones por el camino del plato al piñón y a las roldanas
 const rp=.066,rc=.05,pa=[],arc=(c,r,a,b)=>{const n=Math.max(3,Math.round(Math.abs(b-a)*r/.012));for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;pa.push([c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r])}};arc(BB,rp,1.6,-1.75);arc(J2,.016,-1.7,-2.9);arc(J1,.016,.0,1.9);arc(RA,rc,-1.2,-4.68);pa.push(pa[0].slice());
 {const S=[0];for(let i=1;i<pa.length;i++)S.push(S[i-1]+Math.hypot(pa[i][0]-pa[i-1][0],pa[i][1]-pa[i-1][1]));const Lg=S[S.length-1],n=Math.round(Lg/(q?.0127:.026));let k=0;for(let i=0;i<n;i++){const d=(i+.5)/n*Lg;while(k<S.length-2&&S[k+1]<d)k++;const f=(d-S[k])/(S[k+1]-S[k]||1),a=pa[k],b=pa[k+1];G.push(lbP(lbBox(Lg/n*.96,.0085,i%2?.0075:.0052,...X(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f),zc,0,0,Math.atan2(b[1]-a[1],b[0]-a[0])),i%2?0xa4a9b0:0x6d7178,'metal'))}}
 return G})}
// ---- dirección, en los ejes de la pipa (y hacia arriba): tijas de la horquilla, potencia, manillar, puños, mandos, placa y las manos con guantes
const lbDirQ=(()=>{let M=null;return()=>M||(M=new THREE.Matrix4().makeRotationZ(LB.TAU).setPosition(LB.HB[0],LB.HB[1],0).invert())})();
const LB_PU=[.398,1.052,.335];   // centro del puño derecho con la dirección recta
function lbDir(key,L,q,sola){return lbHaz(key+(sola==='m'?'-dm':sola?'-ds':'-di'),()=>{const G=[],N=0x17191d,V=new THREE.Vector3(),loc=p=>{V.set(...p).applyMatrix4(lbDirQ());return[V.x,V.y,V.z]},T=(p,s,o)=>lbTubo(p.map(loc),s,o),Q=(a,b,r,l=10)=>lbCil(loc(a),loc(b),r,l),m=q?14:8;
 // en los ejes de la pipa, la horquilla baja recta y va adelantada .044
 const of=.044;for(const s of[-1,1])G.push(lbP(lbCil([of,-.02,s*.067],[of,-.3,s*.067],.0175,m),L.ba,'anod'),lbP(lbCil([of,-.008,s*.067],[of,.012,s*.067],.0195,m),s>0?0x2f7fd6:N,'anod'));
 G.push(lbP(lbTubo([[of,-.014,-.08],[of*.55,-.006,-.04],[of*.2,-.002,0],[of*.55,-.006,.04],[of,-.014,.08]],[[0,.02,.018],[.5,.026,.018],[1,.02,.018]],{n:12,m:10,ref:[0,1,0]}),L.ho,'pintura'),lbP(lbCil([0,0,0],[0,.155,0],.0143,12),N,'anod'),lbP(lbCil([0,.11,0],[0,.122,0],.021,12),L.ba,'anod'));
 const b0=[.437,1.022];G.push(lbP(T([[.398,1.003,0],[b0[0]-.004,b0[1]-.002,0]],[[0,.02,.02],[1,.017,.024]],{m:12,e:.7}),N,'metal'),lbP(Q([b0[0],b0[1],-.026],[b0[0],b0[1],.026],.0215,12),N,'metal'));
 // manillar con alza y retroceso
 G.push(lbP(T([[.392,1.05,-.39],[.408,1.053,-.25],[.432,1.046,-.13],[b0[0],b0[1],-.045],[b0[0],b0[1],.045],[.432,1.046,.13],[.408,1.053,.25],[.392,1.05,.39]],[[0,.0111,.0111],[.38,.0115,.0115],[.46,.0155,.0155],[.54,.0155,.0155],[.62,.0115,.0115],[1,.0111,.0111]],{n:q?28:14,m:10,ref:[0,1,0]}),0x202329,'carbono'));
 for(const s of[-1,1]){const z=v=>s*v;G.push(lbP(Q([.4055,1.0525,z(.268)],[.3925,1.05,z(.392)],.0158,m),L.pu,'goma'));for(const v of[.27,.388])G.push(lbP(Q([.4053-(v-.268)*.105,1.0524-(v-.268)*.02,z(v-.005)],[.4053-(v-.268)*.105,1.0524-(v-.268)*.02,z(v+.005)],.0178,m),N,'anod'));
  // maneta: depósito y palanca
  G.push(lbP(T([[.432,1.05,z(.245)],[.436,1.044,z(.19)],[.44,1.04,z(.155)]],[[0,.011,.01],[1,.008,.008]],{n:4,m:8,ref:[0,1,0]}),N,'anod'),lbP(T([[.44,1.045,z(.235)],[.468,1.03,z(.265)],[.462,1.022,z(.31)],[.47,1.02,z(.335)]],[[0,.005,.006],[1,.0035,.006]],{n:7,m:6,ref:[0,1,0]}),0x9da3ab,'metal'),lbP(lbZ(new THREE.BoxGeometry(.03,.02,.03),...loc([.412,1.032,z(.235)])),N,'plast'));
  if(q)G.push(lbP(T([[.442,1.04,z(.155)],[.49,1.06,z(.09)],[.5,1.0,z(.02)],[.455,.92,s>0?.034:-.034]],[[0,.0027,.0027],[1,.0027,.0027]],{n:9,m:5,ref:[0,1,0]}),0x101113,'goma'))}
 // placa con el dorsal
 if(!sola){const g=lbMalla(4,4,(u,v)=>{const z=(u-.5)*.19,y=(v-.5)*.15;return[.497-z*z*1.4+y*-.42,1.028+y*.92,z*(1-.12*Math.max(0,-y)/.075)]},(u,v)=>[.75+.25*(1-u),1-(.5+.25*(1-v))]);g.applyMatrix4(lbDirQ());G.push(lbP(g,0xffffff))}
 // sola 'm': nada más que las manos, sin guantes (bicipov.js)
 const des=sola==='m',tm=des?'piel':'tela';if(des)G.length=0;
 // manos: palma, dedos cerrados sobre el puño, índice en la maneta y pulgar por debajo
 if(!sola||des)for(const s of[-1,1]){const g=des?L.piel:L.gu,B=LB_PU,bz=s*(B[2]-.002),c=[B[0],B[1]];const ded=(z,a0,a1,r,t,tip)=>{const p=[];for(let i=0;i<=5;i++){const a=a0+(a1-a0)*i/5;p.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,z])}return T(p,[[0,t*1.1,t*1.05],[.8,t,t],[1,t*.55,t*.6]],{n:q?9:5,m:q?8:5,ref:[0,0,1]})};
  G.push(lbP(T([[c[0]-.062,c[1]+.030,bz+s*.006],[c[0]-.034,c[1]+.030,bz+s*.003],[c[0]-.004,c[1]+.027,bz],[c[0]+.014,c[1]+.02,bz]],[[0,.02,.028],[.3,.019,.037],[.8,.0145,.041],[1,.009,.038]],{n:q?9:5,m:q?14:8,e:.85}),g,tm));
  G.push(lbP(lbZ(new THREE.SphereGeometry(.024,10,8),...loc([c[0]-.02,c[1]+.006,bz+s*.014]),0,0,0,1,.8,1.5),g,tm));   // base de la palma
  if(!des)G.push(lbP(T([[c[0]-.05,c[1]+.053,bz+s*.004],[c[0]-.01,c[1]+.045,bz]],[[0,.004,.02],[1,.003,.03]],{n:3,m:8}),N,'plast'));   // refuerzo del dorso
  for(const[z,k]of[[.012,1],[.032,1],[.05,.9]])G.push(lbP(ded(bz+s*(z-.014),1.25,-2.2,.0265,.0105*k),g,tm));
  G.push(lbP(T([[c[0]+.012,c[1]+.024,bz-s*.026],[c[0]+.042,c[1]+.016,bz-s*.03],[c[0]+.068,c[1]-.008,bz-s*.03],[c[0]+.064,c[1]-.028,bz-s*.029]],[[0,.0115,.011],[.7,.0095,.0095],[1,.006,.006]],{n:q?8:5,m:q?8:5}),g,tm));
  G.push(lbP(T([[c[0]-.03,c[1]+.012,bz-s*.034],[c[0]-.014,c[1]-.012,bz-s*.046],[c[0]+.012,c[1]-.02,bz-s*.046]],[[0,.013,.013],[.6,.011,.011],[1,.007,.007]],{n:q?7:4,m:q?8:5}),g,tm));
  if(des)G.push(lbP(T([[c[0]-.112,c[1]+.036,bz+s*.007],[c[0]-.08,c[1]+.033,bz+s*.006],[c[0]-.04,c[1]+.03,bz+s*.003]],[[0,.026,.029],[.5,.0235,.0295],[1,.0205,.036]],{n:6,m:q?14:8}),g,tm));   // muñeca
  else G.push(lbP(T([[c[0]-.088,c[1]+.033,bz+s*.006],[c[0]-.055,c[1]+.031,bz+s*.006]],[[0,.0255,.032],[1,.0235,.031]],{m:q?14:8}),N,'tela'))}   // puño del guante
 return G})}
// ---- botellas de la horquilla: suben y bajan con la rueda
function lbBote(key,L,q){return lbHaz(key+'-bo',()=>{const G=[],of=.044,y1=-.549,N=0x17191d,m=q?14:8;
 for(const s of[-1,1])G.push(lbP(lbTubo([[of,-.235,s*.067],[of,-.42,s*.067],[of+.004,-.515,s*.067],[of,y1,s*.066]],[[0,.0235,.0235],[.06,.0225,.0225],[.75,.02,.02],[1,.017,.012]],{n:q?10:6,m}),L.ho,'pintura'),lbP(lbCil([of,-.229,s*.067],[of,-.243,s*.067],.0248,m),N,'goma'));
 G.push(lbP(lbTubo([[of-.004,-.25,-.067],[of+.02,-.165,-.045],[of+.026,-.142,0],[of+.02,-.165,.045],[of-.004,-.25,.067]],[[0,.014,.012],[.5,.016,.011],[1,.014,.012]],{n:12,m:8,ref:[0,1,0]}),L.ho,'pintura'),lbP(lbCil([of,y1,-.078],[of,y1,.078],.0085,10),0x8b9098,'metal'));
 // guardabarros corto y pinza
 G.push(lbP(lbMalla(q?14:7,6,(u,v)=>{const a=1.2+u*1.15,r=.386,w=.05*(1-.45*Math.pow(Math.abs(u-.45)*1.8,2)),z=(v-.5)*2*w;return[of+Math.cos(a)*r,y1+Math.sin(a)*r-z*z*3.4,z]}),N,'plast'));
 G.push(lbP(lbBox(.028,.055,.03,of-.05,y1+.088,-.05,0,0,.35),N,'anod'),lbP(lbTubo([[of-.045,y1+.12,-.055],[of-.03,-.33,-.088],[of-.01,-.1,-.075],[of*.3,.03,-.03]],[[0,.0027,.0027],[1,.0027,.0027]],{n:8,m:5}),0x101113,'goma'));return G})}
// ---- bielas y plato
function lbBiela(key,L,q){return lbHaz(key+'-bi',()=>{const G=[],N=0x202329,r=.066,n=q?32:16;G.push(lbP(lbTorno([[r-.014,.0505],[r-.003,.0505],[r-.003,.0535],[r-.014,.0535]],n*2),0x3a3d43,'metal'));for(let i=0;i<n;i++){const a=i/n*6.2832;G.push(lbP(lbBox(.008,q?.0062:.011,.0024,Math.cos(a)*r,Math.sin(a)*r,.052,0,0,a),0x4a4d54,'metal'))}
 for(let i=0;i<4;i++){const a=i/4*6.2832+.785;G.push(lbP(lbTubo([[0,0,.052],[Math.cos(a)*(r-.012),Math.sin(a)*(r-.012),.052]],[[0,.012,.003],[1,.008,.003]],{m:6}),L.ba,'anod'))}
 for(const s of[-1,1])G.push(lbP(lbTubo([[0,0,s*.064],[s*.06,0,s*.071],[s*.13,0,s*.08],[s*LB.MAN,0,s*.084]],[[0,.021,.01],[.2,.016,.0085],[.85,.0125,.0075],[1,.0155,.0075]],{n:q?10:5,m:q?12:7,e:.8}),N,'carbono'),lbP(lbCil([0,0,s*.05],[0,0,s*.076],.0165,12),0x2c2f35,'metal'),lbP(lbCil([s*LB.MAN,0,s*.084],[s*LB.MAN,0,s*.108],.0075,8),0x9aa0a8,'metal'));
 return G})}
// ---- zapatilla de MTB y pedal plano, que van siempre juntos (el origen es el eje del pedal)
function lbPie(key,L,s,q){return lbHaz(key+'-p'+s,()=>{const G=[],z0=0,m=q?16:9,Z=L.za,y=.0115;
 G.push(lbP(lbBox(.1,.013,.098,0,0,0),L.ba===0xd9a441?0x24272c:L.ba,'anod'),lbP(lbCil([0,0,-s*.062],[0,0,s*.05],.0085,8),0x2c2f35,'metal'));if(q)for(const x of[-.042,.042])for(const z of[-.038,0,.038])G.push(lbP(lbCil([x,-.011,z],[x,.011,z],.0022,4),0xb7bcc3,'metal'));
 // suela: planta con puntera y talón, y el corte de la zapatilla por encima
 const an=u=>u<.12?.027+.011*Math.sqrt(u/.12):u<.45?.038-.004*Math.sin((u-.12)/.33*Math.PI):u<.8?.038+.012*Math.sin((u-.45)/.35*1.5708):.05*Math.sqrt(Math.max(0,1-Math.pow((u-.8)/.205,2))),X=u=>-.17+u*.285,cu=u=>s*(u>.5?-.006*(u-.5)*2:0)+z0;
 G.push(lbP(lbMalla(q?22:12,m,(u,v)=>{const a=v*6.2832,w=an(u)+.0025,c=Math.cos(a),n=Math.sin(a);return[X(u),y+.0095+(u>.85?(u-.85)*.06:0)+Math.sign(n)*Math.pow(Math.abs(n),.35)*.0105,cu(u)+Math.sign(c)*Math.pow(Math.abs(c),.5)*w]}),L.su,'goma'));
 const al=u=>u<.3?.082-.012*Math.pow((u-.06)/.24,2):u<.62?.07-.03*((u-.3)/.32):.04-.016*Math.pow((u-.62)/.38,1.6);G.push(lbP(lbMalla(q?24:13,m,(u,v)=>{const U=.004+u*.99,a=v*Math.PI*1.06-Math.PI*.03,w=an(U)*.985,h=al(U)*Math.min(1,Math.sqrt(U/.03)+.25)*Math.min(1,Math.sqrt((1-U)/.05)+.15),c=Math.cos(a),n=Math.max(0,Math.sin(a));return[X(U)+(U<.1?.004:0),y+.016+h*Math.pow(n,.72),cu(U)+Math.sign(c)*Math.pow(Math.abs(c),.75)*w*(1-.32*n*(U<.5?1:.6))]}),Z,'tela'));
 // puntera, talón, lengüeta, cordones y franja
 G.push(lbP(lbMalla(6,m,(u,v)=>{const U=.84+u*.155,a=v*Math.PI,w=an(U)*1.03,h=al(U)*.62*Math.min(1,Math.sqrt((1-U)/.05)+.25),c=Math.cos(a),n=Math.sin(a);return[X(U)+.002,y+.0165+h*Math.pow(n,.7),cu(U)+Math.sign(c)*Math.pow(Math.abs(c),.75)*w]}),0x1b1d21,'goma'),lbP(lbTubo([[-.142,.06,z0],[-.131,.105,z0]],[[0,.045,.036],[1,.041,.035]],{m,abierto:1}),Z,'tela'));
 if(q)for(let i=0;i<5;i++){const u=.4+i*.075,x=X(u),h=y+.018+al(u);G.push(lbP(lbTubo([[x-.006,h-.008,cu(u)-.019],[x,h+.001,cu(u)],[x+.006,h-.008,cu(u)+.019]],[[0,.003,.003],[1,.003,.003]],{n:5,m:5,ref:[1,0,0]}),L.fl,'tela'))}
 for(const k of[-1,1])G.push(lbP(lbTubo([[-.1,y+.032,z0+k*.0355],[-.045,y+.044,z0+k*.034],[.0,y+.026,z0+k*.0415]],[[0,.005,.002],[1,.003,.002]],{n:5,m:5}),L.fl,'plast'));
 return G})}
// ---- cabeza: la cara esculpida del juego, casco de trail con visera y ventilaciones, gafas envolventes y correas (origen en la barbilla)
const LB_CA={c:[-.01,.13,0],r:[.14,.132,.109]};
function lbCabeza(key,L,m,q){return lbHaz(key+'-ca',()=>{const G=[],N=0x17191d,{c,r}=LB_CA,a=q?0:22,b=q?0:16,met=(g,k=.86)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)-c[0],y=p.getY(i)-c[1],z=p.getZ(i);if(y<.045&&!(x<-.02&&y>-.03))continue;const d=Math.hypot(x/r[0],y/r[1],z/r[2]);if(d>k){p.setX(i,c[0]+x/d*k);p.setY(i,c[1]+y/d*k);p.setZ(i,z/d*k)}}g.computeVertexNormals();return g};
 const suave=g=>g;G.push(lbP(suave(geoCabeza(()=>1,true,a,b,!!m)),L.piel,'piel'),lbP(met(geoCabeza(m?relRecogido:relPelo,false,a,b)),L.pe,'pelo'));
 for(const k of[-1,1]){G.push(lbP(lbZ(new THREE.SphereGeometry(.03,10,8),-.01,.118,k*.079,0,0,0,.6,.95,.28),L.piel,'piel'));G.push(lbP(lbTubo([[.087,.0,0],[.087,.0,0]].map((p,i)=>[.0875,.147,k*(.02+i*.032)]),[[0,.004,.003],[1,.0025,.002]],{m:5,ref:[1,0,0]}),L.pe,'pelo'))}
 G.push(lbP(lbTubo([[.082,.0575,-.02],[.0865,.0565,0],[.082,.0575,.02]],[[0,.003,.002],[.5,.007,.005],[1,.003,.002]],{n:6,m:6,ref:[1,0,0]}),m?0xc25a62:0xb06a5a,'piel'));
 if(m)G.push(lbP(lbTubo([[-.1,.075,0],[-.15,.065,0],[-.178,.0,.004],[-.172,-.085,.01],[-.15,-.15,.012]],[[0,.018,.02],[.25,.026,.03],[.6,.024,.03],[1,.004,.006]],{n:q?14:8,m:q?10:7}),L.pe,'pelo'),lbP(lbZ(new THREE.TorusGeometry(.02,.006,6,12),-.118,.073,0,0,Math.PI/2,0),L.gu,'tela'));
 // casco: cáscara con el borde bajo por la nuca y canales de ventilación hundidos
 const bor=f=>{const d=Math.cos(f);return Math.acos(d>0?.06+.24*Math.pow(d,1.4):.06+.5*d)},su=(x,a,b,e)=>{const s=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};return s((x-a)/e+.5)*s((b-x)/e+.5)};
 const vent=(f,t)=>{const x=Math.sin(t)*Math.cos(f),z=Math.sin(t)*Math.sin(f),y=Math.cos(t),A=Math.abs(z);let v=0;if(y>-.1){v=Math.max(v,su(A,-.1,.085,.05)*Math.max(su(x,.1,.78,.1),su(x,-.72,-.06,.1)));v=Math.max(v,su(A,.24,.42,.06)*Math.max(su(x,.2,.8,.1),su(x,-.3,.08,.1),su(x,-.8,-.42,.1)));v=Math.max(v,su(A,.6,.78,.07)*Math.max(su(x,.16,.56,.1),su(x,-.5,.02,.12)))}return v};
 const nu=q?84:36,nv=q?40:18,pu=(u,v,k=1)=>{const f=u*6.2832,t=bor(f)*v,w=vent(f,t),e=k*(1-.1*w)*(1+.028*su(v,.8,1.3,.16)*(Math.cos(f)<.2?1:0));return[c[0]+r[0]*Math.sin(t)*Math.cos(f)*e*(Math.cos(f)<0?1.06:1),c[1]+r[1]*Math.cos(t)*e,r[2]*Math.sin(t)*Math.sin(f)*e]};
 {const g=lbMalla(nu,nv,(u,v)=>pu(u,v)),p=lbP(g,0xffffff,'pintura'),C1=new THREE.Color(L.ca[0]),C2=new THREE.Color(L.ca[1]),NE=new THREE.Color(0x0c0d0f),K=new THREE.Color(),co=p.attributes.color,po=p.attributes.position;
  for(let i=0;i<po.count;i++){const x=(po.getX(i)-c[0])/r[0],y=(po.getY(i)-c[1])/r[1],z=po.getZ(i)/r[2],f=Math.atan2(z,x),d=Math.hypot(x/(x<0?1.06:1),y,z),t=Math.acos(Math.max(-1,Math.min(1,y/d))),w=vent(f,t);K.copy(t/bor(f)>.845?C2:C1);K.lerp(NE,Math.min(1,Math.max(0,w-.25)*1.9));co.setXYZ(i,K.r,K.g,K.b)}G.push(p);
  G.push(lbP(lbMalla(nu>>1,nv>>1,(u,v)=>{const[x,y,z]=pu(1-u,v,1);return[c[0]+(x-c[0])*.9,c[1]+(y-c[1])*.88,z*.88]}),0x121316,'tela'));
  G.push(lbP(lbMalla(nu,1,(u,v)=>{const A=pu(u,1);return v?[c[0]+(A[0]-c[0])*.9,c[1]+(A[1]-c[1])*.88-.002,A[2]*.88]:A}),N,'plast'))}
 // visera con canto
 for(const d of[0,-.005])G.push(lbP(lbMalla(q?18:10,5,(u,v)=>{const f=(u-.5)*1.9,R_=.125+v*(.083-.03*Math.pow(Math.abs(u-.5)*2,2)),y=.188+v*.014-.055*(1-Math.cos(f))*1.2-.012*Math.pow(Math.abs(u-.5)*2,2);return[c[0]+Math.cos(f)*R_*1.06,y+d,Math.sin(f)*R_*.86]}),d?N:L.ca[1],'plast'));
 // gafas: lente envolvente de espejo, montura y patillas
 const ge=(f,y,k=0)=>[.004+(.103+k)*Math.cos(f)-(y-.122)*.12,y,(.089+k)*Math.sin(f)];G.push(lbP(lbMalla(q?22:12,6,(u,v)=>{const f=(u-.5)*2.15,e=Math.abs(f)/1.075,h0=.1-.006*Math.cos(f*6)*(1-e)+.014*e*e+.011*Math.exp(-f*f*60),h1=.146-.006*e*e;return ge(f,h0+(h1-h0)*v,.004*Math.sin(v*Math.PI))}),L.gaf,'cristal'));
 G.push(lbP(lbTubo(Array.from({length:9},(_,i)=>{const f=(i/8-.5)*2.2;return ge(f,.147-.006*Math.pow(Math.abs(f)/1.1,2),.002)}),[[0,.004,.003],[1,.004,.003]],{n:16,m:6,ref:[0,1,0]}),N,'plast'));for(const k of[-1,1])G.push(lbP(lbTubo([ge(k*1.07,.135,.001),[.0,.134,k*.089],[-.045,.128,k*.086]],[[0,.0055,.0022],[1,.003,.0022]],{n:5,m:6}),N,'plast'));
 // correas y hebilla
 for(const k of[-1,1])for(const x of[.045,-.055])G.push(lbP(lbTubo([[x,.135,k*.088],[x*.4,.075,k*.083],[.012,.035,k*.062],[.03,.002,k*.02]],[[0,.0012,.006],[1,.0012,.006]],{n:7,m:5,ref:[1,0,0]}),N,'tela'));G.push(lbP(lbBox(.014,.006,.03,.03,.001,0),0x2a2c31,'plast'));
 return G})}
// mochila de hidratación, pegada a la espalda (origen en la espalda, x hacia delante)
function lbMochila(key,L,q){return lbHaz(key+'-mo',()=>{const G=[],nu=q?20:12,nv=q?20:12;G.push(lbP(lbMalla(nu,nv,(u,v)=>{const a=(u-.5)*Math.PI,y=-.17+v*.35,f=Math.pow(Math.max(0,1-Math.pow(Math.abs(2*v-1),6)),.34),w=(.1+.02*Math.sin(v*2.6))*f,d=(.085+.03*Math.sin((1-v)*2.5))*f*(v<.43?1.12:v<.47?.96:1);return[-Math.cos(a)*d-.004,y,Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.75)*w]},(u,v)=>[.5+.25*u,1-(.5+.25*(1-v))]),0xffffff));
 G.push(lbP(lbTubo([[-.03,.165,-.022],[-.045,.2,0],[-.03,.165,.022]],[[0,.005,.005],[1,.005,.005]],{n:7,m:6,ref:[1,0,0]}),0x17191d,'tela'));for(const k of[-1,1])G.push(lbP(lbTubo([[-.045,-.12,k*.1],[-.075,-.02,k*.106],[-.04,.1,k*.1]],[[0,.006,.002],[1,.006,.002]],{n:5,m:5,ref:[1,0,0]}),0x17191d,'tela'));return G})}
// ---- el cuerpo vivo: tubos con anillos que se recolocan en cada fotograma sobre la columna, las piernas y los brazos
function lbCuerpo(L,q){const p=[],mas=(k,n,m,co,sw,uv)=>{if(L.liso&&!sw){co=L.liso;sw='tela'}const o={k,n,m,i0:p.length?p[p.length-1].i0+p[p.length-1].n*(p[p.length-1].m+1):0,co,sw,uv};p.push(o);return o},k=q?1:.6,R_=x=>Math.max(5,Math.round(x*k));
 mas('pelvis',R_(12),R_(26),0xffffff,null,(u,v)=>[.75+.25*(.1+.1*u),1-(.02+.2*v)]);mas('torso',R_(26),R_(34),0xffffff,null,(u,v)=>[.5*u,1-.5*(1-v)]);mas('cuello',5,R_(14),L.piel,'piel');
 for(const s of[0,1]){mas('pierna'+s,R_(20),R_(16),L.piel,'piel');mas('calcetin'+s,5,R_(14),L.fl,'tela');mas('pernera'+s,R_(18),R_(22),0xffffff,null,(u,v)=>[.75+.25*(s?u:1-u),1-.5*v]);if(L.rod)mas('rodillera'+s,R_(10),R_(18),0x1b1d21,'plast');
  mas('manga'+s,R_(L.corta?12:24),R_(18),0xffffff,null,(u,v)=>[.5+.25*(s?u:1-u),1-.5*(L.corta?v*.42:v)]);if(L.corta)mas('antebrazo'+s,R_(14),R_(14),L.piel,'piel')}
 const z=p[p.length-1],nV=z.i0+z.n*(z.m+1),g=new THREE.BufferGeometry(),P_=new Float32Array(nV*3),No=new Float32Array(nV*3),Co=new Float32Array(nV*3),U=new Float32Array(nV*2),I=[],c=new THREE.Color();
 for(const o of p){c.set(o.co);const S=o.sw&&lbSw(o.sw);for(let i=0;i<o.n;i++)for(let j=0;j<=o.m;j++){const a=o.i0+i*(o.m+1)+j;Co[a*3]=c.r;Co[a*3+1]=c.g;Co[a*3+2]=c.b;const u=S||o.uv(j/o.m,i/(o.n-1));U[a*2]=u[0];U[a*2+1]=u[1];if(i<o.n-1&&j<o.m){const b=a+o.m+1;I.push(a,a+1,b,b,a+1,b+1)}}}
 g.setAttribute('position',new THREE.BufferAttribute(P_,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(No,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(Co,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(.05,.95,0),1.1);
 return{g,P:P_,N:No,p:Object.fromEntries(p.map(o=>[o.k,o])),L}}
// perfiles [s, medio canto, medio ancho, adelanto]: s en metros desde la cadera (piernas), el hombro (brazos) o la entrepierna (tronco)
const LB_PF={pelvis:[[0,.015,.03,0],[.02,.07,.1,-.008],[.06,.108,.148,-.018],[.11,.12,.168,-.016],[.17,.108,.162,-.004],[.24,.098,.15,0],[.3,.096,.147,0]],
 torso:[[.165,.121,.172,-.006],[.17,.126,.177,-.006],[.22,.116,.168,0],[.3,.112,.162,.002],[.38,.119,.172,.006],[.46,.122,.186,.008],[.52,.108,.192,.004],[.56,.088,.172,0],[.59,.07,.108,0],[.61,.064,.071,.002],[.622,.062,.064,.003],[.626,.056,.058,.003]],
 pierna:[[.34,.07,.067,.002],[.4,.062,.06,.006],[.44,.059,.056,.01],[.48,.055,.052,.005],[.52,.053,.05,-.004],[.58,.058,.053,-.013],[.64,.054,.05,-.013],[.71,.043,.041,-.006],[.78,.036,.034,0],[.87,.036,.033,0]],
 calcetin:[[.69,.05,.047,-.008],[.7,.0505,.0475,-.007],[.76,.042,.04,-.002],[.82,.039,.036,0],[.875,.038,.035,0]],
 pernera:[[-.06,.05,.05,0],[-.03,.092,.085,0],[.03,.104,.097,0],[.12,.1,.094,.004],[.22,.094,.089,.004],[.32,.088,.085,.006],[.4,.085,.083,.008],[.425,.086,.084,.008],[.426,.066,.064,.008]],
 rodillera:[[.355,.05,.047,.008],[.36,.072,.068,.01],[.41,.07,.066,.014],[.44,.071,.065,.017],[.48,.067,.062,.013],[.54,.064,.06,-.003],[.57,.067,.062,-.011],[.571,.046,.042,-.011]],
 manga:[[-.07,.02,.02,0],[-.05,.05,.048,0],[-.01,.063,.06,0],[.05,.064,.061,0],[.12,.06,.058,0],[.2,.057,.055,0],[.28,.054,.052,-.002],[.34,.054,.051,0],[.42,.047,.045,0],[.5,.037,.036,0],[.545,.0335,.034,0],[.55,.029,.03,0]],
 mangaC:[[-.07,.02,.02,0],[-.05,.05,.048,0],[-.01,.063,.06,0],[.05,.066,.063,0],[.12,.066,.063,0],[.19,.065,.062,0],[.215,.066,.063,0],[.217,.058,.055,0]],
 antebrazo:[[.13,.053,.05,0],[.2,.05,.046,0],[.27,.045,.043,-.002],[.3,.043,.042,-.002],[.35,.046,.043,.002],[.42,.041,.038,.002],[.5,.031,.031,0],[.56,.029,.031,0]],
 cuello:[[0,.05,.05,-.004],[.03,.053,.054,0],[.06,.054,.056,.002],[.1,.054,.055,.004],[.14,.05,.052,.006]]};
const lbPend=(T,i,k)=>{const a=T[i-1],b=T[i],c=T[i+1];if(!a||!c||b[0]-a[0]<.013||c[0]-b[0]<.013)return 0;const p=(b[k]-a[k])/(b[0]-a[0]),q=(c[k]-b[k])/(c[0]-b[0]);return p*q<=0?0:2*p*q/(p+q)};
const lbPf=(T,s,o)=>{let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1],h=b[0]-a[0],f=Math.max(0,Math.min(1,(s-a[0])/h)),M=T.M||(T.M=T.map((_,q)=>[0,1,2,3].map(k=>k?lbPend(T,q,k):0))),f2=f*f,f3=f2*f;for(let k=1;k<4;k++)o[k-1]=(2*f3-3*f2+1)*a[k]+(f3-2*f2+f)*h*M[i][k]+(3*f2-2*f3)*b[k]+(f3-f2)*h*M[i+1][k];return o};
const LB_T=[0,0,0],LB_Q={c:[0,0,0],t:[0,0,0]};
// punto y tangente a s metros del principio de una cadena A-K-F, con la articulación redondeada en rr
function lbCad(c,s,rr,o){const{A,K,a,b,l1}=c,d=s-l1;if(d<=-rr){for(let i=0;i<3;i++){o.c[i]=A[i]+a[i]*s;o.t[i]=a[i]}}else if(d>=rr){for(let i=0;i<3;i++){o.c[i]=K[i]+b[i]*d;o.t[i]=b[i]}}
 else{const f=(d+rr)/(2*rr),g=1-f;let l=0;for(let i=0;i<3;i++){const p=K[i]-a[i]*rr,q=K[i]+b[i]*rr;o.c[i]=g*g*p+2*f*g*K[i]+f*f*q;o.t[i]=a[i]*g+b[i]*f;l+=o.t[i]*o.t[i]}l=Math.sqrt(l)||1;for(let i=0;i<3;i++)o.t[i]/=l}return o}
// articulación intermedia por cinemática inversa en 3D: de A a F con huesos l1 y l2, doblando hacia pole
function lbIK(A,F,l1,l2,pole){let x=F[0]-A[0],y=F[1]-A[1],z=F[2]-A[2],d=Math.hypot(x,y,z)||1e-6;x/=d;y/=d;z/=d;const D=Math.max(Math.abs(l1-l2)+.01,Math.min(l1+l2-.001,d)),q=(l1*l1+D*D-l2*l2)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-q*q)),e=pole[0]*x+pole[1]*y+pole[2]*z;let px=pole[0]-e*x,py=pole[1]-e*y,pz=pole[2]-e*z;const l=Math.hypot(px,py,pz)||1;px/=l;py/=l;pz/=l;
 const K=[A[0]+x*q+px*h,A[1]+y*q+py*h,A[2]+z*q+pz*h],G=[A[0]+x*D,A[1]+y*D,A[2]+z*D],a=[(K[0]-A[0])/l1,(K[1]-A[1])/l1,(K[2]-A[2])/l1],b=[(G[0]-K[0])/l2,(G[1]-K[1])/l2,(G[2]-K[2])/l2];
 return{A,K,F:G,a,b,l1,n:[y*pz-z*py,z*px-x*pz,x*py-y*px],fl:1-(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])}}   // n: lateral del miembro; fl: cuánto dobla
// escribe un tubo: cada anillo con su centro, su tangente y el lateral n; arr(s,w) son las arrugas
function lbAnillos(B,o,T,s0,s1,en,n,arr){const P_=B.P,m=o.m;for(let i=0;i<o.n;i++){const f=i/(o.n-1);let s=s0+(s1-s0)*f;if(o.T===T&&o.S)s=o.S[i];en(s,LB_Q);const t=LB_Q.t,c=LB_Q.c,e=n[0]*t[0]+n[1]*t[1]+n[2]*t[2];let bx=n[0]-e*t[0],by=n[1]-e*t[1],bz=n[2]-e*t[2];const l=Math.hypot(bx,by,bz)||1;bx/=l;by/=l;bz/=l;const nx=by*t[2]-bz*t[1],ny=bz*t[0]-bx*t[2],nz=bx*t[1]-by*t[0];   // n × t: hacia delante
  lbPf(T,s,LB_T);const a=LB_T[0],b=LB_T[1],d=LB_T[2];for(let j=0;j<=m;j++){const w=(j%m)/m*6.283185,k=arr?arr(s,w):0,u=Math.cos(w)*(a+k)+d,v=Math.sin(w)*(b+k),q=(o.i0+i*(m+1)+j)*3;P_[q]=c[0]+nx*u+bx*v;P_[q+1]=c[1]+ny*u+by*v;P_[q+2]=c[2]+nz*u+bz*v}}}
function lbNormales(B,o,sg){const P_=B.P,N=B.N,m=o.m,w=(m+1)*3;for(let i=0;i<o.n;i++)for(let j=0;j<=m;j++){const q=(o.i0+i*(m+1)+j)*3,r=(o.i0+i*(m+1)+(j+1>m?1:j+1))*3,l=(o.i0+i*(m+1)+(j?j-1:m-1))*3,u=i?q-w:q,d=i<o.n-1?q+w:q,ax=P_[r]-P_[l],ay=P_[r+1]-P_[l+1],az=P_[r+2]-P_[l+2],bx=P_[d]-P_[u],by=P_[d+1]-P_[u+1],bz=P_[d+2]-P_[u+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const k=sg/(Math.hypot(x,y,z)||1);N[q]=x*k;N[q+1]=y*k;N[q+2]=z*k}}
// los anillos se juntan donde cambia el perfil (bajos, puños) para que los cantos salgan limpios
function lbReparte(o,T,rod){const s0=T[0][0],s1=T[T.length-1][0],n=o.n,S=[];for(let i=0;i<n;i++)S.push(s0+(s1-s0)*i/(n-1));const C=T.map((t,i)=>[t[0],Math.min(i?t[0]-T[i-1][0]:9,i<T.length-1?T[i+1][0]-t[0]:9)]).slice(1,-1).sort((a,b)=>a[1]-b[1]);for(const[s]of C){let b=1,d=1e9;for(let i=1;i<n-1;i++){const e=Math.abs(S[i]-s);if(e<d&&!S.fija?.has(i)){d=e;b=i}}if(d<(s1-s0)/(n-1)){S[b]=s;(S.fija||(S.fija=new Set())).add(b)}}S.sort((a,b)=>a-b);o.S=S;o.T=T}
// ---- montaje de una bici con su ciclista
function lgrBici(col,o={}){const key=o.yo?'yo':LB[o.n]?o.n:'f',L=LB[key]||Object.assign({},LB.yo,{moc:0}),q=!!o.yo&&!window.LITE,M=lbMat(key,L,o.yo?'GT Vigo':o.n||''),W=new THREE.Group(),g=new THREE.Group();W.add(g);g.scale.setScalar(LGR_E);W.rotation.order='YZX';
 const ma=(geo,pa)=>{const m=new THREE.Mesh(geo,M);m.castShadow=m.receiveShadow=true;m.userData.noLote=true;pa.add(m);return m},gr=(pa,x=0,y=0,z=0)=>{const u=new THREE.Group();u.position.set(x,y,z);pa.add(u);return u};
 ma(lbCuadro(key,L,q),g);const ba=gr(g,...LB.PV);ma(lbBascu(key,L,q),ba);const rt=gr(ba,LB.RA[0]-LB.PV[0],LB.RA[1]-LB.PV[1]);ma(lbRueda(key,L,true,q),rt);
 const pipa=gr(g,...LB.HB);pipa.rotation.z=LB.TAU;const dir=gr(pipa);ma(lbDir(key,L,q,o.sola),dir);const bo=gr(dir);ma(lbBote(key,L,q),bo);const rd=gr(bo,.044,-.549);ma(lbRueda(key,L,false,q),rd);
 const bi=gr(g,...LB.BB);ma(lbBiela(key,L,q),bi);const pies=[-1,1].map(s=>{const p=gr(g);ma(lbPie(key,L,s,q),p);return p}),cab=gr(g);cab.rotation.order='YXZ';const cm=ma(lbCabeza(key,L,o.m,q),cab);if(o.m)cm.scale.setScalar(.965);let mo=null;if(L.moc){mo=gr(g);ma(lbMochila(key,L,q),mo)}
 const B=lbCuerpo(L,q);for(const k in B.p){const b=B.p[k],n=k.replace(/\d/,''),T=LB_PF[n==='manga'&&L.corta?'mangaC':n];lbReparte(b,T)}ma(B.g,g);
 Object.assign(W.userData,{g,ba,rt,dir,bo,rd,bi,pies,cab,mo,B,L,f:o.m?.965:1,an:o.m?.9:1,ped:Math.random()*6,len:1.5*LGR_E,esf:0,tv:Math.random()*9,S:{pie:0,spr:0,air:0,baj:0,lat:0,cf:.02,cr:.02,vf:0,vr:0,giro:0,pr:0}});lgrPosturaBici(W,{dt:1});return W}
// ---- postura en cada fotograma. pie 0..1 sentado → de pie · spr esprint · air en el aire · baj bajada · giro de la dirección · rx lo que se inclina la bici
// (el cuerpo se inclina menos) · v velocidad en m/s · df/dr lo que se hunden la horquilla y el amortiguador (en metros de rueda)
function lgrPosturaBici(W,{dt=.016,pie=0,spr=0,air=0,baj=0,giro=0,rx=0,pit=0,v=0,df=.03,dr=.03}={}){const U=W.userData,S=U.S,B=U.B,f=U.f,an=U.an,k=1-Math.exp(-dt*9),A=U.ped,mz=(a,b,t)=>a+(b-a)*t;U.tv+=dt;for(const[n,x]of[['pie',pie],['spr',spr],['air',air],['baj',baj],['lat',rx],['giro',giro],['pr',pit]])S[n]+=(x-S[n])*k;
 // suspensión: muelle y amortiguador hacia lo que pide el terreno; la bici se hunde y las ruedas siguen en el suelo
 {const n=3,h=Math.min(.05,dt)/n;for(let i=0;i<n;i++){S.vf+=((df-S.cf)*900-S.vf*34)*h;S.cf=Math.max(0,Math.min(.15,S.cf+S.vf*h));S.vr+=((dr-S.cr)*800-S.vr*32)*h;S.cr=Math.max(0,Math.min(.14,S.cr+S.vr*h))}if(dt>=1){S.cf=df;S.cr=dr;S.vf=S.vr=0}}
 const{RA,FA,BB,PV}=LB,bra=PV[0]-RA[0];U.ba.rotation.z=-Math.asin(S.cr/bra);U.bo.position.y=S.cf/Math.cos(LB.TAU);const wb=FA[0]-RA[0];U.g.rotation.z=(S.cr-S.cf)/wb;U.g.position.y=(-S.cr+(S.cr-S.cf)*(-RA[0]/wb))*LGR_E;
 U.bi.rotation.z=-A;U.dir.rotation.y=-S.giro;
 // pies: el pedal llano, con el tobillo que trabaja al pedalear y el talón bajo cuando va de pie
 const to=[],cs=Math.max(S.pie,S.air);for(let i=0;i<2;i++){const s=i?1:-1,a=-A+(s>0?0:Math.PI),x=BB[0]+Math.cos(a)*LB.MAN,y=BB[1]+Math.sin(a)*LB.MAN,ph=mz(-.16+.2*Math.sin(a-.5),.1,cs*(1-S.spr));U.pies[i].position.set(x,y,s*.15);U.pies[i].rotation.set(0,-s*.07,ph);const c=Math.cos(ph),n=Math.sin(ph);to.push([x-.136*c-.1*n,y-.136*n+.1*c,s*.148])}
 // cadera: sentado, ataque, esprint, bajada o encogido en el aire
 const de=S.pie*(1-S.spr)*(1-S.baj)*(1-S.air),sp=S.spr*S.pie*(1-S.air),bj=S.baj*(1-S.air)*S.pie*(1-S.spr),ai=S.air,se=Math.max(0,1-de-sp-bj-ai),mk=(a,b,c,d,e)=>se*a+de*b+sp*c+bj*d+ai*e,pedal=Math.sin(A),osc=Math.cos(2*A);
 const gol=(S.cf+S.cr-.05)*.45,lz=-S.lat*(.1*se+.26*(1-se)),H=[mk(-.245,-.2,-.06,-.33,-.25),mk(1.052,1.13,1.13,1.1,1.03)+osc*.006*(se+sp*2)-gol*(1-se),lz*.55+pedal*.012*(se+sp*1.6)];let g1=mk(.46,.7,.66,.88,.82),g2=mk(.88,1.0,.98,1.18,1.14),g3=mk(1.02,1.12,1.1,1.26,1.24);
 const l1=.44*f,l2=.43*f,cz=.092*an;for(let it=0;it<3;it++)for(let i=0;i<2;i++){const s=i?1:-1,d=Math.hypot(to[i][0]-H[0],to[i][1]-H[1],to[i][2]-H[2]-s*cz)-(l1+l2)*.985;if(d>0)H[1]-=d*1.05}
 // muñecas: salen de la dirección girada
 const mu=[],V=LGR_V1,MQ=lbDirQ();for(let i=0;i<2;i++){const s=i?1:-1;V.set(LB_PU[0]-.085,LB_PU[1]+.033,s*(LB_PU[2]+.003)).applyMatrix4(MQ);const c=Math.cos(-S.giro),n=Math.sin(-S.giro),x=V.x*c+V.z*n,z=-V.x*n+V.z*c,c2=Math.cos(LB.TAU),n2=Math.sin(LB.TAU);mu.push([x*c2-V.y*n2+LB.HB[0],x*n2+V.y*c2+LB.HB[1],z])}
 // columna: cuatro tramos que se van inclinando de la pelvis al cuello; se ajusta hasta que llegan las manos
 const u1=.3*f,u2=.265*f,hz=.172*an,Y=S.lat*.12;let P0,P1,P2,P3,P4,HO;for(let it=0;it<14;it++){const d=(p,a,l,z)=>[p[0]+Math.sin(a)*l*f,p[1]+Math.cos(a)*l*f,p[2]+z];P1=H;P0=d(H,g1,-.1,0);P2=d(H,g1,.14,lz*.1);P3=d(P2,g2,.17,lz*.2);P4=d(P3,g3,.2,lz*.15-pedal*.008*sp);HO=[-1,1].map(s=>[P4[0]-Math.sin(g3)*.035*f+Math.cos(g3)*.0-.0,P4[1]-Math.cos(g3)*.035*f-.012-s*Y*.5,P4[2]+s*hz]);
  let e=0;for(let i=0;i<2;i++)e=Math.max(e,Math.hypot(mu[i][0]-HO[i][0],mu[i][1]-HO[i][1],mu[i][2]-HO[i][2]));if(e>(u1+u2)*.965){g1+=.02;g2+=.035;g3+=.03}else if(e<(u1+u2)*.6){g1-=.02;g2-=.03;g3-=.03}else break}
 U.J={H,mu,P4};if(U.solo&&!U.pov)return;   // solo la bici: quien la lleva se coloca con estos puntos (bicimundo.js)
 const CO=[P0,P1,P2,P3,P4],LC=[.1,.14,.17,.2].map(x=>x*f),cz_=(s,o)=>{let i=0,q=s*f;while(i<3&&q>LC[i]){q-=LC[i];i++}const u=q/LC[i],a=CO[Math.max(0,i-1)],b=CO[i],c=CO[i+1],d=CO[Math.min(4,i+2)];let l=0;for(let j=0;j<3;j++){const m0=(c[j]-a[j])*(i?.5:1),m1=(d[j]-b[j])*(i<3?.5:1),u2_=u*u,u3=u2_*u;o.c[j]=(2*u3-3*u2_+1)*b[j]+(u3-2*u2_+u)*m0+(3*u2_-2*u3)*c[j]+(u3-u2_)*m1;o.t[j]=(6*u2_-6*u)*b[j]+(3*u2_-4*u+1)*m0+(6*u-6*u2_)*c[j]+(3*u2_-2*u)*m1;l+=o.t[j]*o.t[j]}l=Math.sqrt(l)||1;for(let j=0;j<3;j++)o.t[j]/=l;return o};
 const esc=T=>T,ai_=Math.min(1,v/14),tv=U.tv,nT=[0,0,-1],p=B.p;
 // ropa: arrugas donde dobla y la espalda del maillot, que flamea con el viento
 lbAnillos(B,p.pelvis,p.pelvis.T,0,.3,cz_,nT,(s,w)=>s<.14&&s>.01?-.02*Math.pow(Math.max(0,-Math.cos(w)),6)*Math.exp(-Math.pow(Math.sin(w)*3.2,2))*(s<.1?1:.5):0);
 const do_=g2-g1;lbAnillos(B,p.torso,p.torso.T,.165,.626,cz_,nT,(s,w)=>{const at=-Math.cos(w),q=Math.max(0,1-Math.abs(s-.24)/.13);let k=(at<0?.006:.0025)*q*Math.sin(s*150+Math.sin(w*3)*1.6)*(1+do_);if(at>-.2&&s<.5){const r=Math.sin(Math.min(1,(s-.165)/.33)*Math.PI);k+=ai_*r*(.006+.0045*Math.sin(s*46-tv*21+Math.sin(w*2+tv*9)*1.3))*(U.mo?.35:1)}return k+.0022*Math.sin(s*70+w*2)*Math.sin(w*3+s*20)});
 const nk=Math.max(.35,g3-.72),CU=[P4[0]-Math.sin(g3)*.03*f,P4[1]-Math.cos(g3)*.03*f,P4[2]],cu=(s,o)=>{const u=s/.14,a=g3*(1-u)+nk*u;o.c[0]=CU[0]+Math.sin((g3+a)/2)*s*f;o.c[1]=CU[1]+Math.cos((g3+a)/2)*s*f;o.c[2]=CU[2]+lz*.05*u;o.t[0]=Math.sin(a);o.t[1]=Math.cos(a);o.t[2]=0;return o};lbAnillos(B,p.cuello,p.cuello.T,0,.14,cu,nT);
 // cabeza: mira a la salida de la curva y se mantiene más derecha que la bici
 {const q=cu(.1,LB_Q),hr=-.04-S.pr*.55-U.g.rotation.z,yw=-S.giro*1.1,c=Math.cos(hr),n=Math.sin(hr),ox=-.012,oy=.052;U.cab.position.set(q.c[0]-(ox*c-oy*n),q.c[1]-(ox*n+oy*c),q.c[2]);U.cab.rotation.set(-S.lat*.5,yw,hr+ai_*.02*Math.sin(tv*13)*(1-se))}
 if(U.mo){const q=cz_(.385,LB_Q),a=Math.atan2(q.t[0],q.t[1]),d=.112;U.mo.position.set(q.c[0]-Math.cos(a)*d,q.c[1]+Math.sin(a)*d,q.c[2]);U.mo.rotation.set(0,0,-a+.03*Math.sin(tv*9)*(1-se))}
 // en primera persona (bicipov.js) los hombros van detrás y por fuera de los ojos, y los brazos dan lo que haga falta para llegar
 let bz=1;if(U.pov){const c=U.cab.position;HO=[-1,1].map(s=>[c.x-.2,c.y-.17,c.z+s*.235]);for(let i=0;i<2;i++)bz=Math.max(bz,Math.hypot(mu[i][0]-HO[i][0],mu[i][1]-HO[i][1],mu[i][2]-HO[i][2])*1.05/(u1+u2))}
 for(let i=0;i<2;i++){const s=i?1:-1,ab=(S.giro*s>0?S.giro*s*.9:0)+.1+.16*(de+bj+ai),C=lbIK([H[0],H[1],H[2]+s*cz],to[i],l1,l2,[1,.35,s*ab]),en=(q,o)=>lbCad(C,q*f,.07,o),F1=Math.min(1.6,C.fl);
  const n=C.n[2]<0?[-C.n[0],-C.n[1],-C.n[2]]:C.n;
  lbAnillos(B,p['pierna'+i],p['pierna'+i].T,.34,.87,en,n);lbAnillos(B,p['calcetin'+i],p['calcetin'+i].T,.69,.875,en,n,(q)=>.0012*Math.sin(q*330));if(p['rodillera'+i])lbAnillos(B,p['rodillera'+i],p['rodillera'+i].T,.355,.571,en,n,(q,w)=>Math.cos(w)>.2?.005*Math.exp(-Math.pow((q-.44)/.035,2))-.0025*(Math.abs(q-.405)<.008||Math.abs(q-.478)<.008?1:0):0);
  lbAnillos(B,p['pernera'+i],p['pernera'+i].T,-.06,.426,en,n,(q,w)=>{const c=Math.cos(w),in_=Math.exp(-Math.pow((q-.03)/.09,2)),ba=Math.exp(-Math.pow((q-.37)/.07,2));return in_*Math.max(0,c)*.006*Math.sin(q*120+w)*F1+ba*(c<0?.007*F1*Math.sin(q*135+Math.sin(w*2)):.002*Math.sin(q*80+w*3))+.0022*Math.sin(q*38+w*3+i)+(c<0&&q>.3?ai_*.004*Math.sin(tv*23+w*2+i*2):0)});
  // brazos: codos abiertos y hacia fuera cuando va de pie
  const E=lbIK(HO[i],mu[i],u1*bz,u2*bz,[-.45-.2*se,-.5+.35*(1-se),s*(.35+.75*(1-se)+(-S.lat*s>0?.3:0))]),eb=(q,o)=>lbCad(E,q*f*bz,.055,o),m=E.n,G1=Math.min(1.5,E.fl),T=p['manga'+i].T;
  lbAnillos(B,p['manga'+i],T,T[0][0],T[T.length-1][0],eb,m,(q,w)=>{const c=Math.cos(w);return Math.exp(-Math.pow((q-.3)/.07,2))*(c<0?.0065*G1*Math.sin(q*150+w):.0015*Math.sin(q*90))+.0018*Math.sin(q*48+w*3+i)+(q>.04?ai_*.0025*Math.sin(tv*25+q*40+w*2):0)});if(p['antebrazo'+i])lbAnillos(B,p['antebrazo'+i],p['antebrazo'+i].T,.13,.56,eb,m)}
 for(const q in p)lbNormales(B,p[q],1);B.g.attributes.position.needsUpdate=B.g.attributes.normal.needsUpdate=true}
// ---- fin de la bici y el ciclista
