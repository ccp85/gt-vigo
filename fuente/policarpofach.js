// ---------- Policarpo Sanz, fachadas una a una (policarpofach.js)
// Con Street View (2022-2026) de referencia. Cada edificio de la calle lleva su ficha en PSF_F: acera, tramo a lo largo del eje de
// UZC_S 'PS', distancia de la pared, alto y estilo. Delante del catastro se levanta su fachada de verdad: muro de sillería o
// enlucido, huecos con interior que se enciende de noche (EDF.mHueco), recercados, balcones de forja corridos o sueltos, galerías,
// arcos en los bajos, tiendas con rótulo, cornisas y remates. Las plantas salen del alto que tiene el edificio en el juego.
// El teatro García Barbón, la Casa das Artes y la cúpula de El Moderno siguen en policarpo.js. En el móvil (LITE) no se monta.
// Casa das Artes y teatro: luz de noche en sus ventanas (psfLuzTex).
// ?policarpofach=0 o window.__PSF_OFF=true lo quitan; estado en window.__PSF.
const PSF={t:0,n:{},err:null};window.__PSF=PSF;
try{if(new URLSearchParams(location.search).get('policarpofach')==='0')window.__PSF_OFF=true}catch(e){}
// estilos. c color, sil sillería, v ancho de vano (m), w y h hueco (m), rec recercado, bal balcones por planta (c corrido, i suelto,
// a antepecho), arco en bajos, tie rótulos, gal vanos con galería (3, todos; galK, desde qué planta), imp impostas, cor remate, cin ventanas en cinta, cri muro cortina
const PSF_E={
 bandas:{c:[.86,.85,.82],cin:1,ch:1.45,ant:[.93,.92,.89],tie:1,vuelo:.5},
 cremagal:{c:[.93,.90,.82],v:2.5,w:1.15,h:2.1,rec:[.97,.96,.92],gal:2,bal:k=>k===1?'c':0,tie:1,imp:1},
 hormigon:{c:[.62,.60,.56],brut:1},
 noble:{c:[.86,.80,.68],sil:1,v:2.7,w:1.2,h:2.2,rec:[.93,.88,.77],bal:(k,n)=>k===1?'c':'i',arco:1,imp:1,cor:2,clave:1},
 arcos:{c:[.80,.74,.62],sil:1,v:2.8,w:1.15,h:2.15,rec:[.88,.83,.72],bal:k=>k<3?'c':'i',arco:1,imp:1,cor:0},
 balcones:{c:[.72,.67,.57],sil:1,v:2.7,w:1.15,h:2.15,rec:[.84,.79,.69],bal:(k,n)=>k===n-1?'c':'i',tie:1,osc:1,imp:1,cor:0},
 grisofi:{c:[.40,.41,.44],v:2.6,w:1.7,h:1.35,rec:[.90,.90,.89],tie:1},
 banco:{c:[.78,.76,.71],sil:1,v:2.9,w:1.25,h:2.05,rec:[.86,.84,.79],bal:k=>k===1?'a':0,arco:1,pil:1,imp:1,cor:1},
 pilastras:{c:[.80,.75,.66],sil:1,v:2.8,w:1.25,h:2.1,rec:[.89,.85,.76],bal:k=>k===1?'c':'a',pil:1,tie:1,imp:1,cor:1},
 granofi:{c:[.75,.73,.69],sil:1,v:2.4,w:1.5,h:1.5,rec:[.60,.58,.55],tie:1},
 cristal:{c:[.70,.71,.72],cri:1,tie:1},
 beigegal:{c:[.82,.74,.60],v:2.6,w:1.2,h:2,rec:[.92,.87,.76],gal:1,galT:1,bal:0,tie:1,imp:1,cor:0},
 modernista:{c:[.93,.92,.88],v:3.6,w:1.9,h:2.5,rec:[.98,.97,.94],arcoP:1,bal:k=>k===1?'b':0,arco:1,cor:3,pil:1},
 granitop:{c:[.70,.66,.58],sil:1,v:2.5,w:1.15,h:2.1,rec:[.82,.78,.70],bal:k=>k===2?'c':'a',tie:1,imp:1,cor:1},
 beigecurvo:{c:[.80,.76,.68],v:3.0,w:1.8,h:1.4,rec:[.86,.83,.76],bal:k=>k%2?'i':0,tie:1,obra:1,imp:1},
 afundacion:{c:[.83,.77,.66],sil:1,v:2.75,w:1.2,h:2.2,rec:[.92,.87,.77],bal:(k,n)=>k===1?'a':'i',arco:1,arc1:1,imp:1,cor:2,clave:1},
 ornado:{c:[.74,.69,.59],sil:1,v:2.7,w:1.2,h:2.2,rec:[.86,.81,.71],bal:k=>k===2?'i':'c',arco:1,imp:1,cor:1,clave:1},
 oscuro:{c:[.27,.26,.28],v:3.2,w:2.3,h:2,rec:[.82,.82,.82],bal:()=>'v',tie:1},
 torrerosa:{c:[.70,.62,.58],cin:1,ch:1.55,ant:[.74,.67,.62],tie:1,vuelo:1.1,cuerpos:1},
 crema:{c:[.90,.84,.71],v:2.5,w:1.15,h:2.1,rec:[.96,.93,.85],bal:k=>k===2?'c':'i',tie:1,imp:1,cor:1},
 torre70:{c:[.82,.80,.75],v:3.1,w:2.1,h:1.9,rec:[.93,.92,.89],bal:()=>'o',tie:1}};
// [acera (1 norte, -1 sur), s inicial, s final, distancia de la pared al eje, alto, estilo]
const PSF_F=[[1,0.39,0.76,0.22,0.62,'bandas'],
 [1,0.765,0.912,0.218,0.17,'granitop'],
 [1,0.915,1.06,0.22,0.28,'cremagal'],
 [1,2.635,2.805,0.215,0.62,'hormigon'],
 [1,2.83,3.03,0.228,0.42,'noble'],
 [1,3.035,3.25,0.219,0.26,'afundacion'],
 [1,3.48,3.68,0.219,0.34,'arcos'],
 [1,3.685,3.88,0.219,0.26,'balcones'],
 [1,4.015,4.175,0.22,0.6,'grisofi'],
 [1,4.18,4.7,0.214,0.42,'banco'],
 [-1,0.09,0.41,0.208,0.43,'pilastras'],
 [-1,0.6,0.98,0.216,0.51,'granofi'],
 [-1,1.11,1.43,0.219,0.65,'cristal'],
 [-1,1.435,1.585,0.224,0.36,'beigegal'],
 [-1,1.59,1.755,0.224,0.47,'granitop'],
 [-1,1.76,1.905,0.214,0.28,'modernista'],
 [-1,1.91,2.28,0.208,0.43,'beigecurvo'],
 [-1,2.285,3.15,0.219,0.43,'afundacion'],
 [-1,3.36,3.535,0.213,0.36,'ornado'],
 [-1,3.54,3.68,0.213,0.3,'crema'],
 [-1,3.685,3.805,0.219,0.51,'oscuro'],
 [-1,3.812,3.952,0.262,0.55,'balcones'],
 [-1,3.96,4.255,0.218,0.65,'torrerosa'],
 [-1,4.26,4.535,0.213,0.43,'granitop'],
 [-1,4.56,4.905,0.218,0.65,'torre70']];
let PSF_M=null;
function psfMats(){if(PSF_M)return PSF_M;let s=17;const rn=()=>(s=(s*16807)%2147483647)/2147483647,tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},S=o=>{const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.86},o));m.userData.noMate=1;return m},
  gr=(x,n,k)=>{for(let i=0;i<k;i++){const q=rn();x.fillStyle=q<.4?'rgba(70,64,56,.07)':'rgba(255,255,255,.13)';x.fillRect(rn()*n,rn()*n,1+rn()*2,1+rn()*2)}};
 // sillería: 8 hiladas de 40 cm en 3,2 m, piezas de 80 cm
 const sil=tx(512,512,(x,n)=>{x.fillStyle='#b7b4ac';x.fillRect(0,0,n,n);for(let j=0;j<8;j++){const o=j%2*64;for(let i=-1;i<4;i++){const v=222+rn()*26|0;x.fillStyle=`rgb(${v},${v-2},${v-6})`;x.fillRect(i*128+o+1.5,j*64+1.5,125,61);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(i*128+o+1.5,j*64+1.5,125,2);x.fillStyle='rgba(0,0,0,.08)';x.fillRect(i*128+o+1.5,j*64+60,125,2.5)}}gr(x,n,22000);for(let i=0;i<16;i++){const X=rn()*n,w=5+rn()*24,g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(60,54,46,.10)');g.addColorStop(1,'rgba(60,54,46,0)');x.fillStyle=g;x.fillRect(X,0,w,n)}}),
  lis=tx(256,256,(x,n)=>{x.fillStyle='#ecebe8';x.fillRect(0,0,n,n);gr(x,n,9000);for(let i=0;i<9;i++){const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(70,64,56,.07)');g.addColorStop(1,'rgba(70,64,56,0)');x.fillStyle=g;x.fillRect(rn()*n,0,6+rn()*20,n)}}),
  bar=tx(256,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle=x.fillStyle='#17181a';x.fillRect(0,0,W,13);x.fillRect(0,H-9,W,9);for(let i=0;i<15;i++)x.fillRect(i*256/15+6,0,5,H);x.lineWidth=4;for(let i=0;i<8;i++){x.beginPath();x.arc(i*32+16,84,9,0,7);x.stroke()}}),
  cel=luz=>tx(512,256,(x,W,H)=>{x.fillStyle=luz?'#000':'#33393f';x.fillRect(0,0,W,H);for(let i=0;i<8;i++){const X=i*64,on=rn()<.42;if(luz){if(on){const g=x.createLinearGradient(0,20,0,H);g.addColorStop(0,'#ffe2b0');g.addColorStop(1,'#a5713a');x.fillStyle=g;x.fillRect(X+4,8,56,H-16)}}else{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#9fbccf');g.addColorStop(.55,'#6d8798');g.addColorStop(1,'#4b5e6b');x.fillStyle=g;x.fillRect(X+4,8,56,H-16);x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(X+8,8);x.lineTo(X+30,8);x.lineTo(X+8,120);x.fill()}x.fillStyle=luz?'#000':'#c9cdd0';x.fillRect(X,0,4,H);x.fillRect(X+4,H*.3,56,4)}});
 // rótulos de oficio, sin marcas
 const RO=[['ÓPTICA','#1f2e3f','#ffffff'],['MODAS','#1c1c1f','#f2efe8'],['Café Bar','#2b211b','#e8c88a'],['LIBRARÍA','#33473b','#eadfc2'],['XOIERÍA','#16181c','#d3b36a'],['FARMACIA','#f3f5f2','#1b8a48'],['PERRUQUERÍA','#ebe8e2','#1f1f22'],['Pastelería','#efe3da','#7d3b45']];
 const rot=tx(512,512,(x)=>RO.forEach(([t,f,k],i)=>{x.fillStyle=f;x.fillRect(0,i*64,512,64);x.fillStyle=k;x.textAlign='center';x.textBaseline='middle';x.font='600 38px Georgia,serif';x.fillText(t,256,i*64+34)}));
 s=17;const c1=cel(false);s=17;const c2=cel(true);
 return PSF_M={SIL:S({map:sil,vertexColors:true}),LIS:S({map:lis,vertexColors:true}),BAR:S({map:bar,transparent:true,alphaTest:.02,depthWrite:false,side:THREE.DoubleSide,metalness:.4,roughness:.5}),CRI:S({map:c1,emissive:0xffffff,emissiveMap:c2,emissiveIntensity:0,roughness:.18,metalness:.25}),
  AZU:S({map:c1,color:0x7fa6d8,emissive:0xffffff,emissiveMap:c2,emissiveIntensity:0,roughness:.14,metalness:.35}),ROT:S({map:rot,emissive:0xffffff,emissiveMap:rot,emissiveIntensity:0,roughness:.5}),VID:S({color:0x9db4c2,transparent:true,opacity:.45,roughness:.12,metalness:.4,depthWrite:false})}}
// Casa das Artes y teatro: sus ventanas van dibujadas en la textura; se saca de ella un mapa de luz (lo muy oscuro es cristal)
function psfLuzTex(m){if(!m||!m.map||m.emissiveMap||!m.map.image||!m.map.image.getContext&&!(m.map.image.width>0))return;const I=m.map.image,c=document.createElement('canvas');c.width=I.width;c.height=I.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(I,0,0);const D=x.getImageData(0,0,c.width,c.height),q=D.data;for(let i=0;i<q.length;i+=4){const l=q[i]*.3+q[i+1]*.6+q[i+2]*.1,on=q[i+3]>40&&l<78?1:0,y=((i>>2)/c.width|0)/c.height;q[i]=on*255;q[i+1]=on*(188+24*Math.sin(y*40));q[i+2]=on*112;q[i+3]=255}x.putImageData(D,0,0);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;for(const k of['wrapS','wrapT','flipY','anisotropy'])t[k]=m.map[k];t.repeat.copy(m.map.repeat);t.offset.copy(m.map.offset);m.emissiveMap=t;m.emissive.setHex(0xffffff);m.emissiveIntensity=0;m.needsUpdate=true;PSF.lm.push(m)}
function psfLuces(){PSF.lm=PSF.lm||[];const o=scene.getObjectByName('casa_das_artes');if(o)o.traverse(q=>{if(q.isMesh)for(const m of[].concat(q.material))if(m.isMeshStandardMaterial)psfLuzTex(m)});if(PGB_M)for(const k of['TEA','TEC'])psfLuzTex(PGB_M[k])}
function psfNoche(){if(!PSF_M)return;let n=0,ap=1;try{n=CIELO.nf||0;if(LUZ.noche)ap=.15+.85*Math.min(1,LUZ.ilum||0)}catch(e){}const k=THREE.MathUtils.smoothstep(n,.15,.65)*ap;PSF_M.CRI.emissiveIntensity=PSF_M.AZU.emissiveIntensity=.75*k;PSF_M.ROT.emissiveIntensity=.6*k;for(const m of PSF.lm||[])m.emissiveIntensity=.55*k;
 if(PSF.G){const p=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z];PSF.G.visible=Math.hypot(Math.max(88-p[0],0,p[0]-93),Math.max(17.6-p[1],0,p[1]-18.4))<7}}
setInterval(()=>{try{psfNoche()}catch(e){}},700);
function psfChk(){if(window.__PSF_OFF||window.LITE||!EDF.on||PSF.G||PSF.err)return;const S=UZC_S.find(q=>q.id==='PS');if(!S||!S.hecha||SUBE.cola.length)return;try{psfCrea(S)}catch(e){console.warn('policarpofach',e);PSF.err=String(e)+' '+String(e.stack).slice(0,500)}}
setInterval(()=>{try{psfChk()}catch(e){}},1000);
// (la usa también alameda.js con sus fichas FI: la distancia de la pared puede ser [principio, final])
function psfCrea(S,FI=PSF_F,nom='policarpo_fachadas'){const t0=performance.now(),M=psfMats(),HX=.0139,HY=.025,B=new Map(),bol=m=>{let b=B.get(m);if(!b)B.set(m,b={p:[],n:[],u:[],c:[],d:[],m:[],i:[]});return b},HU=EDF.mHueco(),mas=(k,v=1)=>{PSF.n[k]=(PSF.n[k]||0)+v};
 for(const[lado,s0,s1,dist,alto,est]of FI){const E=PSF_E[est],di0=dist[0]??dist,di1=dist[1]??dist,A=vblEn(S.L,s0),Z=vblEn(S.L,s1),ex=A[3]*lado,ez=-A[2]*lado,fx=Z[3]*lado,fz=-Z[2]*lado;let a=[A[0]+ex*di0,A[1]+ez*di0],b=[Z[0]+fx*di1,Z[1]+fz*di1];
  // normal hacia la calle y sentido u = (nz,-nx)
  let nx=-(ex+fx)/2,nz=-(ez+fz)/2;{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let px=-dz/l,pz=dx/l;if(px*nx+pz*nz<0){px=-px;pz=-pz}nx=px;nz=pz;if(dx*nz-dz*nx<0)[a,b]=[b,a]}
  const rx=nz,rz=-nx,L=Math.hypot(b[0]-a[0],b[1]-a[1]),su=u=>{const g=(S.su||sueloRap)(a[0]+rx*u+nx*.02,a[1]+rz*u+nz*.02);return g==null?groundY(a[0]+rx*u,a[1]+rz*u):g},g0=su(.004),g1=su(L-.004),yb=Math.max(g0,g1),ym=Math.min(g0,g1)-.01,HB=.102,n=Math.max(1,Math.round((alto-HB)/.075)),fh=(alto-HB)/n,top=yb+alto;
  let sd=Math.round(s0*997)+lado*31+77;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;rn();
  // ---- piezas: u a lo largo (desde a), y altura, v hacia la calle
  const Q=(m,P,N,U,ex)=>{const q=bol(m),k=q.p.length/3;for(let i=0;i<4;i++){const[u,y,v]=P[i];q.p.push(a[0]+rx*u+nx*v,y,a[1]+rz*u+nz*v);q.n.push(...N);q.u.push(...U[i]);if(ex){if(ex.c)q.c.push(...ex.c);if(ex.d){q.d.push(...ex.d);q.m.push(...ex.m)}}}q.i.push(k,k+1,k+2,k,k+2,k+3)},N0=[nx,0,nz],
   lm=c=>{const k=lm.t||(lm.t=new THREE.Color());const g=(c[0]+c[1]+c[2])/3,z=.3;k.setRGB(c[0]+(g-c[0])*z,c[1]+(g-c[1])*z,c[2]+(g-c[2])*z,THREE.SRGBColorSpace);const q=1.3;return[Math.min(1.12,k.r*q),Math.min(1.12,k.g*q),Math.min(1.1,k.b*q)]},EU=3.2*HX,EV=3.2*HY;
  const cj=(m,u0,u1,y0,y1,v0,v1,c)=>{const C={c:lm(c)},f=(u,y)=>[u/EU,y/EV];Q(m,[[u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1]],N0,[f(u0,y0),f(u1,y0),f(u1,y1),f(u0,y1)],C);
   Q(m,[[u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1]],[rx,0,rz],[f(v1,y0),f(v0,y0),f(v0,y1),f(v1,y1)],C);Q(m,[[u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0]],[-rx,0,-rz],[f(v0,y0),f(v1,y0),f(v1,y1),f(v0,y1)],C);
   Q(m,[[u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0]],[0,1,0],[f(u0,v1),f(u1,v1),f(u1,v0),f(u0,v0)],C);Q(m,[[u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1]],[0,-1,0],[f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)],C)};
  const V=.010,mu=E.sil?M.SIL:M.LIS,cl=(c,k)=>c.map(v=>Math.min(1,v*k)),R0=E.rec||cl(E.c,1.08),
   // hueco con interior: fr frente, it interior; pa parte del dibujo que se usa
   hu=(u,w,y,h,fr,it,ho,v,pa=[0,0,1,1])=>Q(HU,[[u-w/2,y,v],[u+w/2,y,v],[u+w/2,y+h,v],[u-w/2,y+h,v]],N0,[[pa[0],pa[1]],[pa[2],pa[1]],[pa[2],pa[3]],[pa[0],pa[3]]],{d:[fr,it,rn(),ho],m:[w/(pa[2]-pa[0]),h/(pa[3]-pa[1])]}),
   rej=(u0,u1,y,al,v)=>{const r=(u1-u0)/(1.9*HX);Q(M.BAR,[[u0,y,v],[u1,y,v],[u1,y+al,v],[u0,y+al,v]],N0,[[0,0],[r,0],[r,1],[0,1]])},
   reL=(u,y,al,v0,v1)=>{const r=(v1-v0)/(1.9*HX);for(const s of[1])Q(M.BAR,[[u,y,v0],[u,y,v1],[u,y+al,v1],[u,y+al,v0]],[rx,0,rz],[[0,0],[r,0],[r,1],[0,1]])},
   balcon=(u,w,y,tipo)=>{const f=tipo==='c'?.95*HX:.8*HX,al=1*HY,u0=u-w/2,u1=u+w/2;if(tipo==='v'||tipo==='o'){const F=1.3*HX;cj(M.LIS,u0,u1,y-.006,y,V,V+F,tipo==='o'?cl(E.c,1.08):[.80,.80,.80]);if(tipo==='o')cj(M.LIS,u0,u1,y,y+.95*HY,V+F-.0015,V+F,cl(E.c,1.12));else{Q(M.VID,[[u0,y,V+F],[u1,y,V+F],[u1,y+al,V+F],[u0,y+al,V+F]],N0,[[0,0],[1,0],[1,1],[0,1]]);cj(M.LIS,u0,u1,y+al,y+al+.0012,V+F-.0008,V+F+.0004,[.5,.5,.52])}return}
    if(tipo==='b'){cj(M.LIS,u0,u1,y-.006,y,V,V+f,R0);cj(M.LIS,u0,u1,y+al*.86,y+al,V+f-.0025,V+f,R0);const k=Math.round(w/.0042);for(let i=0;i<k;i++)cj(M.LIS,u0+(i+.3)*w/k,u0+(i+.7)*w/k,y,y+al*.86,V+f-.002,V+f-.0005,R0);return}
    cj(M.LIS,u0,u1,y-.0045,y,V,V+f,cl(R0,.97));cj(M.LIS,u0+.001,u1-.001,y-.0075,y-.0045,V,V+f*.8,cl(R0,.88));rej(u0+.0005,u1-.0005,y,al,V+f-.0006);reL(u0+.0006,y,al,V,V+f);reL(u1-.0006,y,al,V,V+f);const k=Math.max(2,Math.round(w/(2.6*HX)));for(let i=0;i<k;i++){const q=u0+w*(i+.5)/k;cj(M.LIS,q-.0014,q+.0014,y-.018,y-.0075,V,V+f*.6,cl(R0,.9))}mas('balcones')},
   arco=(u,r,y,v,c,vid)=>{const N=10,ry=r*HY/HX,re=1.24;const q=bol(M.LIS),C=lm(c);for(let i=0;i<N;i++){const t0=Math.PI*i/N,t1=Math.PI*(i+1)/N,P=(t,k)=>[u-Math.cos(t)*r*k,y+Math.sin(t)*ry*k,v+.0022];Q(M.LIS,[P(t1,1),P(t0,1),P(t0,re),P(t1,re)].reverse(),N0,[[0,0],[.3,0],[.3,.2],[0,.2]],{c:C})}
    if(vid){const b=bol(M.CRI),k=b.p.length/3;for(let i=0;i<=N;i++){const t=Math.PI*i/N,U=u-Math.cos(t)*r,Y=y+Math.sin(t)*ry;b.p.push(a[0]+rx*U+nx*(v+.0008),Y,a[1]+rz*U+nz*(v+.0008));b.n.push(...N0);b.u.push(.07+(1-Math.cos(t))*.05+Math.floor(rn()*1)*.125,.1+.7*Math.sin(t))}for(let i=1;i<N;i++)b.i.push(k,k+i+1,k+i)}};
  // ---- muro
  cj(mu,0,L,ym,top,-.014,V,E.c);
  if(E.cor!=null||E.imp){cj(M.LIS,-.001,L+.001,top-.006,top+.005,V,V+.0085,cl(R0,.97));cj(M.LIS,0,L,top-.013,top-.006,V,V+.0045,cl(R0,.9))}else cj(M.LIS,0,L,top-.001,top+.004,-.014,V+.003,cl(E.c,.9));
  const y1=yb+HB,py=k=>y1+(k-1)*fh;   // suelo de la planta k (1 = primera)
  // ---- bajos
  {const vb=E.arco?(E.v||2.8)*HX:3.2*HX,m=Math.max(1,Math.round((L-.008)/vb)),w=(L-.008)/m,po=m>1?Math.floor(m/2):-1,cb=E.osc?[.16,.16,.17]:est==='cristal'?[.24,.25,.27]:E.sil?cl(E.c,.96):cl(E.c,.86);if(!E.arco&&!E.sil||E.osc)cj(M.LIS,0,L,ym,y1-.004,V,V+.0018,cb);const vv=V+.0024;
   cj(M.LIS,0,L,y1-.006,y1,V,V+.006,cl(R0,.95));if(E.sil)cj(M.LIS,0,L,ym,yb+.018,V,V+.0028,cl(E.c,.8));
   const FR=[2,0,5,3,1,2,0],IT=[8,9,10,11,12,13,14];
   for(let i=0;i<m;i++){const u=.004+(i+.5)*w;if(E.arco){const r=Math.min(.95*HX,w*.33),ya=yb+2.55*HY;if(E.ruina)hu(u,r*2,yb+.001,ya-yb,7,8+i%6,.004,vv);else if(i===po){hu(u,r*2,yb+.001,ya-yb,8,15,.009,vv)}else hu(u,r*2,yb+.012,ya-yb-.012,[13,2,0][Math.floor(rn()*2.99)],IT[Math.floor(rn()*6.99)],.004,vv);arco(u,r,ya,V+.0006,R0,1);for(const s of[-1,1])cj(M.LIS,u+s*r*1.12-r*.12,u+s*r*1.12+r*.12,yb,ya,V,V+.003,R0);if(E.clave)cj(M.LIS,u-.0022,u+.0022,ya+r*HY/HX*.96,ya+r*HY/HX*1.34,V,V+.005,cl(R0,1.03));mas('arcos')}
    else{const al=3.0*HY,por=i===po;if(por){const q=Math.min(w*.62,2*HX);hu(u,q,yb+.001,al,[9,10,8][Math.floor(rn()*2.99)],15,.010,vv);for(const s of[-1,1])cj(M.LIS,u+s*(q/2+.0012)-.0012,u+s*(q/2+.0012)+.0012,yb,yb+al+.002,V,V+.0045,cl(R0,.95))}
     else{const j=Math.floor(rn()*6.99),ce=rn()<.08;hu(u,w-.006,yb+.001,al,ce?7:FR[j],IT[j],.003,vv);if(!ce){const t=Math.floor(rn()*7.99);Q(M.ROT,[[u-w/2+.003,yb+al+.001,vv+.0025],[u+w/2-.003,yb+al+.001,vv+.0025],[u+w/2-.003,yb+al+.0145,vv+.0025],[u-w/2+.003,yb+al+.0145,vv+.0025]],N0,[[0,1-(t+1)/8+.004],[1,1-(t+1)/8+.004],[1,1-t/8-.004],[0,1-t/8-.004]]);cj(M.LIS,u-w/2+.0025,u+w/2-.0025,yb+al,yb+al+.0155,V,vv+.0021,[.13,.13,.14])}cj(M.LIS,u-w/2-.0018,u-w/2+.0018,yb,yb+al+.002,V,V+.0048,cb)}}mas('locales')}}
  // ---- plantas
  if(E.pl)ucfPlantas({E,L,yb,ym,top,fh,n,V,HX,HY,M,HU,mu,cl,R0,rn,cj,Q,N0,hu,arco,py,mas,rx,rz,nx,nz,lm});   // dibujo planta a planta: urzcolonfach.js
  else if(E.cin||E.cri){const nb=E.cuerpos?3:1;for(let k=1;k<=n;k++){const y=py(k);for(let j=0;j<nb;j++){const u0=L*j/nb+(nb>1?.0015:.002),u1=L*(j+1)/nb-(nb>1?.0015:.002),vu=E.cuerpos?(j===1?0:E.vuelo*HX):(E.vuelo||0)*HX,m=E.cri?M.AZU:M.CRI,r=(u1-u0)/(1.45*HX)/8,o=Math.floor(rn()*8)/8;if(k===1&&E.cuerpos&&j!==1&&false)continue;
     if(E.cri){Q(m,[[u0,y+.004,V+.0025],[u1,y+.004,V+.0025],[u1,y+fh*.985,V+.0025],[u0,y+fh*.985,V+.0025]],N0,[[o,0],[o+r,0],[o+r,1],[o,1]]);cj(M.LIS,0,L,y-.002,y+.004,V,V+.005,[.80,.81,.82])}
     else{cj(M.LIS,u0-.0008,u1+.0008,y,y+(fh-E.ch*HY)*.62,V-.004,V+vu+.002,E.ant);const ya=y+(fh-E.ch*HY)*.62,yc=ya+E.ch*HY;Q(m,[[u0,ya,V+vu+.0004],[u1,ya,V+vu+.0004],[u1,yc,V+vu+.0004],[u0,yc,V+vu+.0004]],N0,[[o,0],[o+r,0],[o+r,1],[o,1]]);cj(M.LIS,u0-.0008,u1+.0008,yc,y+fh+.0004,V-.004,V+vu+.002,cl(E.ant,.97));if(vu>.003)for(const u of[u0,u1])cj(M.LIS,u-.0009,u+.0009,ya,yc,V,V+vu,cl(E.c,.8))}}}if(E.cri){const q=Math.max(2,Math.round(L/(5.8*HX)));for(let i=0;i<=q;i++)cj(M.LIS,Math.max(0,L*i/q-.0014),Math.min(L,L*i/q+.0014),y1,top,V,V+.0065,[.78,.79,.80])}}
  else if(E.brut){// hormigón de los 70: terrazas en voladizo con jardineras, al tresbolillo, y vigas en V sobre los bajos
   const m=Math.max(2,Math.round(L/(3.6*HX))),w=L/m;for(let k=1;k<=n;k++){const y=py(k);Q(M.CRI,[[.003,y+.012,V+.001],[L-.003,y+.012,V+.001],[L-.003,y+fh*.92,V+.001],[.003,y+fh*.92,V+.001]],N0,[[0,0],[L/(1.5*HX)/8,0],[L/(1.5*HX)/8,1],[0,1]]);cj(M.LIS,0,L,y-.003,y+.006,V,V+.012,cl(E.c,.95));
     for(let i=0;i<m;i++){const u=(i+.5)*w,f=((i+k)%2?1.7:1.05)*HX,q=w*.42;cj(M.LIS,u-q,u+q,y+.002,y+.024,V+f*.45,V+f,cl(E.c,1.08));cj(M.LIS,u-q*.82,u+q*.82,y-.004,y+.002,V,V+f*.9,cl(E.c,.86));if((i*7+k*3)%3!==0)for(let t=0;t<3;t++)cj(M.LIS,u-q*.7+t*q*.5,u-q*.7+t*q*.5+q*.42,y+.024,y+.029+.004*rn(),V+f*.55,V+f*.92,rn()<.25?[.72,.45,.30]:[.36,.47,.24])}}
   for(let i=0;i<=m;i++)cj(M.LIS,Math.max(0,i*w-.0024),Math.min(L,i*w+.0024),ym,top,V,V+.009,cl(E.c,1.02))}
  else{const mg=.004,m=Math.max(1,Math.round((L-2*mg)/(E.v*HX))),w=(L-2*mg)/m,cW=Math.min(E.w*HX,w*.72),mid=Math.floor((m-1)/2);
   for(let k=1;k<=n;k++){const y=py(k);if(E.imp)cj(M.LIS,0,L,y-.0022,y+.0008,V,V+.003,cl(R0,.93));let tip=E.bal?E.bal(k,n):0;if(n===1&&tip==='c')tip='i';
    if(tip==='c')balcon(L/2,L-2*mg-.002,y,'c');
    for(let i=0;i<m;i++){const u=mg+(i+.5)*w,esG=E.gal===2?(i===0||i===m-1)&&m>2:E.gal===1?i%2===(m>2?0:1):E.gal===3;
     if(esG&&k>=(E.galK||0)){const f=.75*HX,W=w*.9;for(const[p0,p1,N]of[[[u-W/2,V+f],[u+W/2,V+f],N0]])hu(u,W,y+.002,fh*.97,13,Math.floor(rn()*7.99),0,V+f);hue2(u+W/2,y,f,1);hue2(u-W/2,y,f,-1);cj(M.LIS,u-W/2-.001,u+W/2+.001,y-.002,y+.002,V,V+f+.001,[.95,.94,.91]);if(k===n)cj(M.LIS,u-W/2-.0015,u+W/2+.0015,y+fh*.97,y+fh*.97+.004,V,V+f+.002,[.95,.94,.91]);mas('galerias');continue}
     const pta=tip==='c'||tip==='i'||tip==='b'||tip==='o'||tip==='v',cH=Math.min(E.h*HY,fh*.80),yv=pta?y+.0015:y+Math.max(.018,(fh-cH)*.55),h=pta?cH:Math.min(cH,y+fh*.94-yv),apa=E.rec&&E.w>1.45;
     // dos hojas (dos tercios del dibujo de tres), con o sin zócalo
     hu(u,cW,yv,h,14,Math.floor(rn()*7.99),.0035,V+.0012,apa?[0,pta?0:.27,1,1]:[0,pta?0:.27,2/3,1]);
     const j=E.sil?.0019:.0013,vr=V+.0032;for(const s of[-1,1])cj(M.LIS,u+s*(cW/2+j/2)-j/2,u+s*(cW/2+j/2)+j/2,yv,yv+h,V,vr,R0);
     if(E.arcoP||(E.arc1&&k===1))arco(u,cW/2,yv+h,V+.0004,R0,1);else{cj(M.LIS,u-cW/2-j*1.4,u+cW/2+j*1.4,yv+h,yv+h+.0045,V,vr+.0006,R0);if(E.clave){cj(M.LIS,u-cW/2-j*2,u+cW/2+j*2,yv+h+.0045,yv+h+.0062,V,vr+.0028,cl(R0,1.02));cj(M.LIS,u-.0014,u+.0014,yv+h,yv+h+.0066,V,vr+.0018,cl(R0,1.04))}}
     if(!pta)cj(M.LIS,u-cW/2-j*1.5,u+cW/2+j*1.5,yv-.0022,yv,V,vr+.0014,R0);
     if(tip==='i')balcon(u,Math.min(w*.86,E.obra?w*.86:1.95*HX),y,'i');else if(tip==='v'||tip==='o'||tip==='b')balcon(u,w*(tip==='b'?.7:.93),y,tip);else if(tip==='a')rej(u-cW/2,u+cW/2,yv,.55*HY,V+.0036);
     if(tip==='c'||tip==='i')if(rn()<.13)cj(M.LIS,u-.005,u+.005,y,y+.007,V+.004,V+.008,rn()<.5?[.55,.30,.22]:[.33,.45,.24]);mas('huecos')}}
   if(E.pil)for(let i=0;i<=m;i++){const u=Math.max(.0026,Math.min(L-.0026,mg+i*w));cj(mu,u-.0026,u+.0026,y1,top-.013,V,V+.0026,cl(R0,.98));cj(M.LIS,u-.0034,u+.0034,top-.02,top-.013,V,V+.0042,R0)}
   // remates: 1 balaustrada, 2 coronas de piedra, 3 frontón curvo
   const vC=-.008;if(E.cor===1||E.cor===2){cj(M.LIS,0,L,top+.005,top+.009,vC,V,R0);cj(M.LIS,0,L,top+.022,top+.026,vC,V+.001,R0);const q=Math.round(L/.0052);for(let i=0;i<q;i++)cj(M.LIS,(i+.3)*L/q,(i+.7)*L/q,top+.009,top+.022,vC+.004,V-.003,cl(R0,.95));const c=E.cor===2?m:2;for(let i=0;i<=c;i++){const u=Math.max(.004,Math.min(L-.004,L*i/c));cj(M.LIS,u-.004,u+.004,top+.005,top+.032,vC-.001,V+.0015,R0);cj(M.LIS,u-.0022,u+.0022,top+.032,top+.043,vC+.004,V-.002,cl(R0,.97))}
    if(E.cor===2)for(let i=0;i<Math.max(1,Math.round(L/.24));i++){const u=L*(i+.5)/Math.max(1,Math.round(L/.24));cj(M.LIS,u-.019,u+.019,top+.005,top+.036,vC-.001,V+.002,R0);arco(u,.0135,top+.036,V-.0016,cl(R0,1.02),0);cj(M.LIS,u-.0125,u+.0125,top+.036,top+.052,vC+.002,V-.001,R0);cj(M.LIS,u-.0035,u+.0035,top+.052,top+.066,vC+.004,V-.002,R0)}}
   if(E.cor===3){for(const[p,r]of[[.5,.03],[.14,.016],[.86,.016]]){const u=L*p,q=r*HY/HX;for(let i=0;i<9;i++){const t=(i+.5)/9*Math.PI/2,ha=Math.cos(t)*r;cj(M.LIS,u-ha,u+ha,top+.004+q*i/9*1.0,top+.004+q*(i+1)/9,vC+.002,V+.001,R0)}arco(u,r*.72,top+.006,V+.0002,cl(R0,.9),p===.5)}}}
  // lados de la galería
  function hue2(u,y,f,s){const w=f;Q(HU,s>0?[[u,y+.002,V+f],[u,y+.002,V],[u,y+fh*.99,V],[u,y+fh*.99,V+f]]:[[u,y+.002,V],[u,y+.002,V+f],[u,y+fh*.99,V+f],[u,y+fh*.99,V]],[rx*s,0,rz*s],[[0,0],[.25,0],[.25,1],[0,1]],{d:[13,2,rn(),0],m:[w*4,fh*.97]})}
  mas('fachadas')}
 const G=new THREE.Group();G.name=nom;for(const[m,q]of B){const g=new THREE.BufferGeometry(),F=(k,A,z)=>g.setAttribute(k,new THREE.Float32BufferAttribute(A,z));F('position',q.p,3);F('normal',q.n,3);F('uv',q.u,2);if(q.c.length)F('color',q.c,3);if(q.d.length){F('dat',q.d,4);F('tam',q.m,2)}g.setIndex(q.i);const o=new THREE.Mesh(g,m);o.name='psf';o.userData.noLote=true;o.castShadow=m===M.SIL||m===M.LIS;o.receiveShadow=true;G.add(o)}
 scene.add(G);G.updateMatrixWorld(true);if(FI!==PSF_F)return G;PSF.G=G;for(const t of[1,8,25])setTimeout(()=>{try{psfLuces()}catch(e){PSF.errL=String(e)}},t*1000);psfNoche();PSF.tri=[...B.values()].reduce((s,q)=>s+q.i.length/3,0);PSF.ms=Math.round(performance.now()-t0)}
// ---------- fin de policarpofach.js
