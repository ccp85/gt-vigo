// ---------- Vialia, la plaza y la estación (vialia.js)
// En el Catastro la cubierta de la estación de Vigo-Urzáiz es un montón de cuerpos sueltos que en el juego salían como bloques de pisos. Se
// quitan y va lo de verdad, con la ortofoto del IGN, OpenStreetMap y Street View (mayo a agosto de 2026): una plaza peatonal a ras de la
// Vía Norte, de granito claro con caminos grises; la nave de la estación, de lados curvos, con su lucernario de cristal; las dos placas
// blancas con los bajos acristalados; cuatro pabellones blancos redondeados; tiras de lucernarios; la pista de patinar, los juegos de
// colores, parterres con arbustos verdes y rojos, arbolillos y los mástiles inclinados. Por el lado de la AP-9, muro y pretil.
// vigo_vialia.json (herramientas/vialia_hornear.py): contorno P (N = da a la Vía Norte), triángulos T y cota Y a lo largo del eje L.
// ?vialia=0 o window.__VLA_OFF=true lo quitan; estado en window.__VLA.
const VLA={J:null,t:0,hecha:0,err:null,n:{},G:null,vez:0};window.__VLA=VLA;
try{if(new URLSearchParams(location.search).get('vialia')==='0')window.__VLA_OFF=true}catch(e){}
if(!window.__VLA_OFF)fetch('vigo_vialia.json').then(r=>r.ok?r.json():null).then(j=>{if(!j)return;const P=[];for(let i=0;i<j.P.length;i+=2)P.push([j.P[i]/1000,j.P[i+1]/1000]);VLA.P=P;VLA.J=j}).catch(e=>{VLA.err=String(e)});
// punto de la ortofoto (en píxeles, 230 por unidad) -> juego
const vlaO=(x,y)=>[99.6+x/230,17.7+y/230],vlaL=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push(vlaO(a[i],a[i+1]));return r};
const VLA_NO=vlaL([588,520,597,585,640,680,700,755]),VLA_NE=vlaL([668,458,735,540,780,620,806,695]),   // lados de la nave, de norte a sur
 VLA_PL=[vlaL([190,880,303,810,324,860,177,958]),vlaL([948,342,1096,250,1099,335,953,436])],   // placas blancas
 VLA_PB=[[441,661,515,621,19],[492,738,568,697,22],[761,447,831,412,19],[800,526,880,488,21]],   // pabellones: eje y medio ancho
 VLA_TI=[[337,783,366,767],[385,755,437,722],[447,714,492,686],[503,676,568,633],[770,490,812,464],[822,455,914,390]],   // lucernarios
 VLA_BQ=vlaL([936,578,1238,330,1242,352,1205,438,1010,588,952,606]),   // bloque del este
 VLA_JA=[[418,858,530,806,20],[428,912,526,872,17],[334,968,412,930,12],[884,650,948,622,15],[864,684,926,666,8],[330,1035,520,942,5]],   // parterres
 VLA_CE=vlaL([184,868,200,838,235,822,244,832,196,862]);   // césped junto a la placa oeste
function vlaAlt(x,z){const L=VLA.J.L,Y=VLA.J.Y;let m=1e9,S=0,ac=0;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l/l)),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<m){m=d;S=ac+t*l}ac+=l}
 const q=Math.min(Y.length-1.001,S*10),i=Math.floor(q);return(Y[i]+(Y[i+1]-Y[i])*(q-i))/1000+.004}
function vlaMats(){let sd=97;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,S=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{})),
 tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 // cristalera: montantes oscuros, techo iluminado y bultos dentro
 const vid=(e)=>tx(256,128,(x,w,h)=>{x.fillStyle=e?'#000':'#3c4a50';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);if(e){g.addColorStop(0,'#ffe2ac');g.addColorStop(.5,'#c99a5c');g.addColorStop(1,'#5a4026')}else{g.addColorStop(0,'#93a9b2');g.addColorStop(.45,'#5b6d75');g.addColorStop(1,'#39444a')}x.fillStyle=g;x.fillRect(0,0,w,h);
   for(let i=0;i<22;i++){x.fillStyle=e?`rgba(20,14,8,${.25+rn()*.4})`:`rgba(${30+rn()*150|0},${30+rn()*110|0},${40+rn()*90|0},.5)`;const a=8+rn()*26;x.fillRect(rn()*w,h-a-rn()*18,5+rn()*20,a+20)}if(!e){x.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<4;i++){x.beginPath();const a=rn()*w;x.moveTo(a,0);x.lineTo(a+26,0);x.lineTo(a-20,h);x.lineTo(a-46,h);x.fill()}}
   x.fillStyle=e?'#000':'#23272b';for(let i=0;i<8;i++)x.fillRect(i*32,0,3,h);x.fillRect(0,0,w,5);x.fillRect(0,h*.3,w,2.5);x.fillRect(0,h-5,w,5)});
 const V=vid(0),VE=vid(1),rot=(t,f,c)=>{const q=tx(512,64,(x,w,h)=>{x.fillStyle=f;x.fillRect(0,0,w,h);x.fillStyle=c;x.font='bold 46px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+2,w-24)});return S(0xffffff,{roughness:.5,emissive:0xffffff,emissiveIntensity:.05,map:q,emissiveMap:q})};
 return{SUE:null,HOR:S(0xc6c4bc,{side:THREE.DoubleSide}),BLA:S(0xf0efeb,{roughness:.55,side:THREE.DoubleSide}),BOR:S(0xb6b2a8),NEG:S(0x24272b,{roughness:.5,metalness:.35}),
  CUB:S(0xffffff,{roughness:.6,metalness:.15,side:THREE.DoubleSide,map:tx(128,128,(x,w,h)=>{x.fillStyle='#b9bdbe';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle='#a7abad';x.fillRect(i*16,0,2,h);x.fillStyle='#c6cacb';x.fillRect(i*16+2,0,2,h)}x.fillStyle='rgba(90,95,98,.35)';x.fillRect(0,0,w,1.5)})}),
  VID:S(0xffffff,{map:V,emissiveMap:VE,emissive:0xffffff,emissiveIntensity:0,roughness:.18,metalness:.25,side:THREE.DoubleSide}),
  AZU:S(0xffffff,{roughness:.15,metalness:.35,emissive:0xffdca0,emissiveIntensity:0,side:THREE.DoubleSide,map:tx(128,128,(x,w,h)=>{x.fillStyle='#6f9ea8';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=`rgb(${96+rn()*46|0},${140+rn()*40|0},${152+rn()*36|0})`;x.fillRect(i*32+2,j*32+2,28,28)}x.fillStyle='#e9ecec';for(let i=0;i<4;i++){x.fillRect(i*32,0,2.5,h);x.fillRect(0,i*32,w,2.5)}})}),
  VER:S(0x47682f),SET:S(0x5b7d3a),ROJ:S(0x9b4634),TIE:S(0x6b5744),COR:S(0xe0705c,{roughness:.6}),AZP:S(0x3f7fb8,{roughness:.6}),AMA:S(0xe6b93f,{roughness:.6}),MAD:S(0x8a6748),FOC:S(0xf3ecd9,{emissive:0xffe3b4,emissiveIntensity:.15,roughness:.4}),
  R1:rot('VIALIA  VIGO','#24272b','#f4f4f0'),R2:rot('ESTACIÓN  VIGO-URZÁIZ','#2b3036','#f4f4f0')}}
// el suelo, dibujado de una vez sobre un lienzo girado como la plaza
function vlaSuelo(){const P=VLA.P,LT=!!window.LITE,D=[.785,-.62],uv=(x,z)=>[(x-100)*D[0]+(z-22.6)*D[1],-(x-100)*D[1]+(z-22.6)*D[0]];let a=9,b=9,c=-9,d=-9;for(const p of P){const q=uv(p[0],p[1]);a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}
 const W=LT?2048:4096,H=LT?512:1024,kx=W/(c-a),kz=H/(d-b),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');let sd=41;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 x.fillStyle='#c3c1ba';x.fillRect(0,0,W,H);
 // losas de granito
 {const l=.0139*1.5,m=.0139*.75;for(let v=b,j=0;v<d;v+=m,j++)for(let u=a-(j%2)*l/2;u<c;u+=l){const g=176+rn()*26|0;x.fillStyle=`rgb(${g},${g-1},${g-7})`;x.fillRect((u-a)*kx+.5,(v-b)*kz+.5,l*kx-1,m*kz-1)}}
 for(let i=0;i<1400;i++){x.fillStyle=rn()<.6?'rgba(70,66,58,.07)':'rgba(255,255,255,.08)';x.beginPath();x.ellipse(rn()*W,rn()*H,4+rn()*46,2+rn()*12,rn()*3,0,7);x.fill()}
 // de aquí en adelante, en píxeles de la ortofoto
 {const o=uv(99.6,17.7),e=1/230;x.setTransform(D[0]*e*kx,-D[1]*e*kz,D[1]*e*kx,D[0]*e*kz,(o[0]-a)*kx,(o[1]-b)*kz)}
 const lin=(L,w,k)=>{x.strokeStyle=k;x.lineWidth=w;x.lineCap='butt';x.lineJoin='round';x.beginPath();for(let i=0;i<L.length;i+=2)x[i?'lineTo':'moveTo'](L[i],L[i+1]);x.stroke()},
  man=(X,Y,r,s,k,al=.9,g=-.5)=>{x.globalAlpha=al;x.fillStyle=k;x.beginPath();x.ellipse(X,Y,r,s,g,0,7);x.fill();x.globalAlpha=1},pol=(L,k)=>{x.fillStyle=k;x.beginPath();for(let i=0;i<L.length;i+=2)x[i?'lineTo':'moveTo'](L[i],L[i+1]);x.closePath();x.fill()};
 // caminos grises: el lazo de cada mitad y las diagonales que cruzan
 for(const[w,k]of[[15,'#a3a29d'],[11,'#8f8f8c']]){lin([560,775,450,800,408,822,360,800,316,772,312,744,340,722,420,668],w,k);lin([432,690,470,745],w,k);lin([372,738,392,792],w,k);lin([478,672,540,738],w,k);lin([560,560,650,760],w,k);lin([925,350,932,470,945,560],w,k);lin([838,380,915,470],w,k);lin([812,408,828,470,860,560,878,640],w,k)}
 // manchas de color de los juegos
 man(556,580,30,24,'#d98a7c');man(540,600,15,12,'#e8b6a8');man(575,560,11,9,'#b8574b');man(470,632,46,16,'#e7c5bc');man(396,742,30,13,'#e2bdb0');man(410,770,26,10,'#a9c3cf');man(500,768,24,9,'#d9b7ad');
 man(300,790,34,14,'#dca89a',.85);man(272,800,22,9,'#c98a7b',.85);
 man(824,580,30,17,'#e5cf9b');man(862,560,20,9,'#e0c27e');man(900,510,34,20,'#9db8c9',.8);man(788,548,24,13,'#ead9ae');man(1000,488,42,27,'#e2bd55',1,-.75);man(996,496,36,16,'#4d86b0',1,-.75);man(1002,486,12,8,'#dfe6ea',1);
 man(736,478,20,15,'#7fa07a');man(840,412,13,8,'#7fa07a');man(505,858,36,11,'#a4c9d2',.95,-.42);man(520,850,16,7,'#7fb5c6',.95,-.42);
 // pista de patinar: azul alrededor, anillo gris y centro verde
 x.save();x.translate(601,687);x.rotate(-.28);x.fillStyle='#7f9fc0';x.beginPath();x.roundRect(-38,-50,82,100,26);x.fill();x.fillStyle='#4f5a68';x.beginPath();x.roundRect(-31,-42,62,84,26);x.fill();x.fillStyle='#8f9aa6';x.beginPath();x.roundRect(-24,-35,48,70,22);x.fill();x.fillStyle='#4f8a55';x.beginPath();x.moveTo(-12,-26);x.lineTo(6,-24);x.lineTo(14,0);x.lineTo(5,26);x.lineTo(-13,22);x.closePath();x.fill();x.strokeStyle='#e8ecee';x.lineWidth=1.3;x.beginPath();x.roundRect(-31,-42,62,84,26);x.stroke();x.restore();
 // campo de rayas y escalones hacia la Vía Norte, y mesas del este
 for(let i=0;i<9;i++)lin([222+i*9,1002-i*4.4,236+i*9,1032-i*4.4],1,'#8b8a86');for(let i=0;i<7;i++)lin([92+i*7,1040-i*2,120+i*7,1078-i*3],1.4,'#94928c');
 pol([1100,300,1160,262,1206,330,1150,368],'#b9a893');for(let i=0;i<16;i++)man(1118+(i%4)*17+rn()*6,300+(i>>2)*13-(i%4)*6+rn()*5,3.4,3.4,rn()<.5?'#a8665c':'#e9e4da',1);
 x.setTransform(1,0,0,1,0,0);
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const p=[],n=[],w=[],T=VLA.J.T;for(let i=0;i<T.length;i+=6){let q=[0,2,4].map(k=>[T[i+k]/1000,T[i+k+1]/1000]);if((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0)q=[q[0],q[2],q[1]];for(const[X,Z]of q){p.push(X,vlaAlt(X,Z),Z);n.push(0,1,0);const s=uv(X,Z);w.push((s[0]-a)/(c-a),1-(s[1]-b)/(d-b))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(w,2));
 const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.9}));o.name='suelo_vialia';o.receiveShadow=true;return o}
// quita lo del Catastro (y las pistas que halo.js ponía en sus tejados), triángulo a triángulo
function vlaOculta(){const Q=VLA.P,V=new THREE.Vector3();let n=0;scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.gvf||!/^(edificios|piezas|faldon)/.test(o.name))return;const g=o.geometry,p=g.attributes.position,I=g.index;if(!p)return;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<100.2||b.min.x>105.9||b.max.z<17.9||b.min.z>22.6)return;
  const N=I?I.count:p.count;let ch=0;for(let t=0;t+2<N;t+=3){const a=I?I.getX(t):t;if(I){if(I.getX(t+1)===a&&I.getX(t+2)===a)continue}else if(p.getX(t)===p.getX(t+1)&&p.getX(t)===p.getX(t+2)&&p.getZ(t)===p.getZ(t+1))continue;let x=0,z=0;for(let k=0;k<3;k++){V.fromBufferAttribute(p,I?I.getX(t+k):t+k).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3}
   if(x<100.2||x>105.9||!pgbDentro(x,z,Q))continue;if(I){I.setX(t+1,a);I.setX(t+2,a)}else for(let k=1;k<3;k++)p.setXYZ(t+k,p.getX(t),p.getY(t),p.getZ(t));ch++}
  if(ch){n+=ch;if(I)I.needsUpdate=true;else p.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}
   if(window.LITE){const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);if(I)h.setIndex(I);h.boundingBox=g.boundingBox;h.boundingSphere=g.boundingSphere;if(g.boundsTree)h.boundsTree=g.boundsTree;o.geometry=h}}});   // geometría nueva: así el lote del móvil se rehace
 try{const H=HAL.G;if(H)for(const o of H.children)if(o!==HAL.torre&&o.visible&&HAL.PISTAS.some(q=>Math.hypot(o.position.x-q[0],o.position.z-q[1])<.22)){o.visible=false;n++}}catch(e){}VLA.n.oculta=(VLA.n.oculta||0)+n;return n}
// en el móvil, balcones, galerías y bajos de esos bloques van aparte (FACH) y llegan por tandas: cada malla se limpia una vez al aparecer
const VLA_FH=new WeakSet(),vlaCerca=(x,z)=>{if(pgbDentro(x,z,VLA.P))return true;for(let i=0;i<8;i++)if(pgbDentro(x+Math.cos(i*.785)*.06,z+Math.sin(i*.785)*.06,VLA.P))return true;return false};   // los balcones vuelan algo por fuera del borde
function vlaFach(){if(typeof FACH==='undefined'||!FACH.trozos)return;let n=0;for(const t of FACH.trozos)for(const o of t.g.children){if(VLA_FH.has(o))continue;VLA_FH.add(o);const L=o.userData.A;if(!o.isInstancedMesh||!L)continue;const M4=new THREE.Matrix4();let c=0;L.forEach((e,i)=>{if(!e)return;const[p,q,s]=e;if(p.x<100.1||p.x>106||p.z<17.8||p.z>22.7||s.x===0||!vlaCerca(p.x,p.z))return;s.set(0,0,0);M4.compose(p,q,s);o.setMatrixAt(i,M4);c++});if(c)o.instanceMatrix.needsUpdate=true;n+=c}
 if(n)VLA.n.fach=(VLA.n.fach||0)+n}
function vlaCrea(){const t0=performance.now(),LT=!!window.LITE,M=VLA.M=vlaMats(),G=new THREE.Group();G.name='vialia_plaza';const P=VLA.P,PARTS=new Map(),CH=[],BU=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)},H=.0139,E=.025,A=vlaAlt;let sd=1231;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 // caras sueltas: cuatro puntos [x,y,z] y su dibujo en metros
 const Q=(m,p,u)=>{let b=BU.get(m);if(!b)BU.set(m,b={p:[],u:[]});for(const k of[0,1,2,0,2,3]){b.p.push(...p[k]);b.u.push(...(u?u[k]:[0,0]))}},
  // muro vertical de a hacia b (hacia fuera queda a la derecha), con el dibujo repetido cada pu × todo el alto
  mur=(m,a,b,y0a,y0b,y1a,y1b,pu=1,s=0)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])/pu;Q(m,[[a[0],y0a,a[1]],[b[0],y0b,b[1]],[b[0],y1b,b[1]],[a[0],y1a,a[1]]],[[s,0],[s+l,0],[s+l,1],[s,1]])},
  cj=(m,w,h,d,x,y,z,r=0)=>add(m,pgbCaja(w,h,d,x,y,z,r)),
  // sentido que deja lo de fuera a la derecha
  gir=L=>{let s=0;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];s+=a[0]*b[1]-b[0]*a[1]}return s>0?L.slice().reverse():L},
  enc=(L,d)=>{const c=[0,1].map(k=>L.reduce((s,p)=>s+p[k],0)/L.length);return L.map(p=>{const l=Math.hypot(p[0]-c[0],p[1]-c[1]);return[p[0]+(c[0]-p[0])*d/l,p[1]+(c[1]-p[1])*d/l]})},
  alm=L=>Math.max(...L.map(p=>A(p[0],p[1]))),aln=L=>Math.min(...L.map(p=>A(p[0],p[1]))),
  tapa=(m,L,y,pu=.06)=>{const g=pgbTapa(L,y);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/pu,p.getZ(i)/pu);add(m,g)},
  cho=(L,y0,y1)=>CH.push(pgbPrisma(L,y0,y1));
 // ---- suelo, bordillo hacia la Vía Norte y, en los demás lados, muro y pretil
 const su=vlaSuelo();G.add(su);
 {const L=P,N=VLA.J.N;for(let i=0;i<L.length;i++){const a0=L[i],b0=L[(i+1)%L.length],l0=Math.hypot(b0[0]-a0[0],b0[1]-a0[1]),q=Math.max(1,Math.ceil(l0/.12)),nx=(b0[1]-a0[1])/l0,nz=-(b0[0]-a0[0])/l0,s=pgbDentro((a0[0]+b0[0])/2+nx*.01,(a0[1]+b0[1])/2+nz*.01,L)?-1:1;
   for(let k=0;k<q;k++){const f=t=>[a0[0]+(b0[0]-a0[0])*t,a0[1]+(b0[1]-a0[1])*t],a=f(k/q),b=f((k+1)/q),ya=A(a[0],a[1]),yb=A(b[0],b[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2],y=(ya+yb)/2;let g=sueloRap(c[0]+nx*s*.035,c[1]+nz*s*.035);if(g==null)g=y-.2;const des=y-g,W=l0/q,r=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    if(N[i]||Math.abs(des)<.022){mur(M.BOR,a,b,Math.min(ya,g)-.03,Math.min(yb,g)-.03,ya,yb);continue}
    mur(M.HOR,a,b,Math.min(ya,g)-.05,Math.min(yb,g)-.05,ya,yb);const h=des>0?.027:Math.min(.3,-des+.02);{const w=.0028,o=[-nx*s*w,-nz*s*w],a2=[a[0]+o[0],a[1]+o[1]],b2=[b[0]+o[0],b[1]+o[1]];mur(M.BLA,a,b,ya-.004,yb-.004,ya+h,yb+h);mur(M.BLA,b2,a2,yb-.004,ya-.004,yb+h,ya+h);Q(M.BLA,[[a[0],ya+h,a[1]],[b[0],yb+h,b[1]],[b2[0],yb+h,b2[1]],[a2[0],ya+h,a2[1]]])}
    CH.push(pgbCaja(W,h+.1,.008,c[0]-nx*s*.004,y+h/2,c[1]-nz*s*.004,r));VLA.n.pretil=(VLA.n.pretil||0)+1}}}
 // ---- la nave: lados curvos, cubierta abombada de chapa, frentes de cristal y lucernario
 {const n=LT?8:16,cur=(L,t)=>{const s=t*(L.length-1),i=Math.min(L.length-2,Math.floor(s)),f=s-i,p=k=>L[Math.max(0,Math.min(L.length-1,k))],h=k=>.5*(2*p(i)[k]+(p(i+1)[k]-p(i-1)[k])*f+(2*p(i-1)[k]-5*p(i)[k]+4*p(i+1)[k]-p(i+2)[k])*f*f+(3*p(i)[k]-p(i-1)[k]-3*p(i+1)[k]+p(i+2)[k])*f*f*f);return[h(0),h(1)]};
  const y0=aln([...VLA_NO,...VLA_NE]),hal=(HAL&&HAL.yR)?HAL.yR-.03-y0:.2,hb=t=>Math.min(.15+.045*t,t<.35?Math.max(.1,hal-.02):9),m=LT?4:8,AR=t=>Math.min(.045,t<.35?.018:.045),pt=(i,j)=>{const t=i/n,a=cur(VLA_NO,t),b=cur(VLA_NE,t),w=j/m;return[a[0]+(b[0]-a[0])*w,y0+hb(t)+AR(t)*Math.sin(Math.PI*w),a[1]+(b[1]-a[1])*w]};VLA.nave=y0;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)Q(M.CUB,[pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j)],[[i*.7,j*1.1],[i*.7,j*1.1+1.1],[i*.7+.7,j*1.1+1.1],[i*.7+.7,j*1.1]]);
  for(let i=0;i<n;i++){const a=pt(i,0),b=pt(i+1,0),c=pt(i,m),d=pt(i+1,m),z=y0-.01;Q(M.CUB,[[a[0],z,a[2]],[b[0],z,b[2]],b,a],[[i*.9,0],[i*.9+.9,0],[i*.9+.9,1],[i*.9,1]]);const g=y0+.05;Q(M.VID,[[c[0],z,c[2]],[d[0],z,d[2]],[d[0],g+.02,d[2]],[c[0],g+.02,c[2]]],[[i*.5,0],[i*.5+.5,0],[i*.5+.5,1],[i*.5,1]]);Q(M.CUB,[[c[0],g+.02,c[2]],[d[0],g+.02,d[2]],d,c],[[i*.9,0],[i*.9+.9,0],[i*.9+.9,1],[i*.9,1]]);
   {const r=-Math.atan2(d[2]-c[2],d[0]-c[0]),L_=Math.hypot(d[0]-c[0],d[2]-c[2]);cj(M.NEG,L_*1.02,.012,.012,(c[0]+d[0])/2,(c[1]+d[1])/2,(c[2]+d[2])/2,r)}}
  for(const i of[0,n])for(let j=0;j<m;j++){const a=pt(i,j),b=pt(i,j+1),f=i?.02:.012,o=i?-1:1,t=cur(VLA_NO,i?1:0),t2=cur(VLA_NO,i?.95:.05),dx=t2[0]-t[0],dz=t2[1]-t[1],l=Math.hypot(dx,dz),X=dx/l*f,Z=dz/l*f,V=.25*8/m;Q(M.VID,[[a[0]+X,y0-.01,a[2]+Z],[b[0]+X,y0-.01,b[2]+Z],[b[0]+X,b[1],b[2]+Z],[a[0]+X,a[1],a[2]+Z]],[[j*V,0],[j*V+V,0],[j*V+V,1],[j*V,1]]);
    // canto de la cubierta en el frente
    const r=-Math.atan2(b[2]-a[2],b[0]-a[0]),W=Math.hypot(b[0]-a[0],b[2]-a[2]);const g=new THREE.BoxGeometry(Math.hypot(W,b[1]-a[1])*1.03,.014,.026);g.rotateZ(Math.atan2(b[1]-a[1],W));g.rotateY(r);g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);add(M.BLA,g)}
  // rótulo sobre la entrada de la Vía Norte
  {const a=pt(n,2*m/8),b=pt(n,6*m/8),y=y0+.125,c=cur(VLA_NO,1),d=cur(VLA_NO,.95),l=Math.hypot(d[0]-c[0],d[1]-c[1]),X=-(d[0]-c[0])/l*.004,Z=-(d[1]-c[1])/l*.004,f=(p,h)=>[p[0]+X,h,p[2]+Z],R=[f(a,y),f(b,y),f(b,y+.036),f(a,y+.036)];Q(M.R2,R,[[0,0],[1,0],[1,1],[0,1]]);cj(M.NEG,Math.hypot(b[0]-a[0],b[2]-a[2])*1.05,.006,.05,(a[0]+b[0])/2+X*4,y0+.112,(a[2]+b[2])/2+Z*4,-Math.atan2(b[2]-a[2],b[0]-a[0]))}
  // altura de la cubierta en un punto (t a lo largo, w a lo ancho)
  const cu=(X,Y)=>{const p=vlaO(X,Y);let be=9,h=0;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const q=pt(i,j),d=Math.hypot(q[0]-p[0],q[2]-p[1]);if(d<be){be=d;h=q[1]}}return[p[0],h,p[1]]};
  {const a=[636,500],b=[735,680],k=LT?4:9,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*12,ny=dx/l*12,f=(t,s,h)=>{const p=cu(a[0]+dx*t,a[1]+dy*t),q=vlaO(a[0]+dx*t+nx*s,a[1]+dy*t+ny*s);return[q[0],p[1]+h,q[1]]};
   for(let i=0;i<k;i++){const t=i/k,u=(i+1)/k;Q(M.AZU,[f(t,-1,.02),f(u,-1,.02),f(u,0,.034),f(t,0,.034)],[[i,0],[i+1,0],[i+1,.75],[i,.75]]);Q(M.AZU,[f(t,0,.034),f(u,0,.034),f(u,1,.02),f(t,1,.02)],[[i,0],[i+1,0],[i+1,.75],[i,.75]]);for(const s of[-1,1])Q(M.BLA,[f(t,s,-.03),f(u,s,-.03),f(u,s,.02),f(t,s,.02)])}for(const t of[0,1])Q(M.BLA,[f(t,-1,-.03),f(t,1,-.03),f(t,1,.02),f(t,-1,.02)])}
  // máquinas a los dos lados
  for(const[a,b]of[[[612,556],[676,636]],[[676,512],[736,572]]])for(let i=0;i<(LT?5:10);i++)for(let j=0;j<3;j++){const t=i/((LT?5:10)-1),p=cu(a[0]+(b[0]-a[0])*t+(j-1)*11,a[1]+(b[1]-a[1])*t-(j-1)*6);cj(j===1?M.HOR:M.NEG,.03,.016,.022,p[0],p[1]+.007,p[2],-1.05)}
  const L=[...VLA_NO,...VLA_NE.slice().reverse()];cho(enc(L,.012),y0-.05,y0+.17);VLA.solidos=[enc(L,.012)]}
 // ---- placas blancas: cubierta delgada con vuelo sobre bajos de cristal
 VLA_PL.forEach((L0,k)=>{const L=gir(L0),yb=aln(L)-.01,y=alm(L),I=enc(L,.05),h=.115;tapa(M.BLA,L,y+h+.016);for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],c=I[i],d=I[(i+1)%L.length];mur(M.BLA,a,b,y+h,y+h,y+h+.016,y+h+.016);mur(M.VID,c,d,yb,yb,y+h,y+h,.16,i*.3);Q(M.BLA,[[a[0],y+h,a[1]],[b[0],y+h,b[1]],[d[0],y+h,d[1]],[c[0],y+h,c[1]]]);
   cj(M.HOR,.006,h,.006,(a[0]+c[0])/2,y+h/2,(a[1]+c[1])/2)}
  // rótulo en el lado que mira a la Vía Norte
  let be=-9,q=0;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],v=(a[1]+b[1])/2+(a[0]+b[0])*.5;if(v>be&&Math.hypot(a[0]-b[0],a[1]-b[1])>.3){be=v;q=i}}if(!k){const a=I[q],b=I[(q+1)%I.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=(t,o)=>[a[0]+(b[0]-a[0])*t,o,a[1]+(b[1]-a[1])*t],nx=-(b[1]-a[1])/l*.004,nz=(b[0]-a[0])/l*.004,s=pgbDentro(a[0]+(b[0]-a[0])*.5+nx*3,a[1]+(b[1]-a[1])*.5+nz*3,I)?-1:1,m=p=>[p[0]+nx*s,p[1],p[2]+nz*s];const R=[m(f(.32,y+.078)),m(f(.68,y+.078)),m(f(.68,y+.108)),m(f(.32,y+.108))];Q(M.R1,R,s<0?[[1,0],[0,0],[0,1],[1,1]]:[[0,0],[1,0],[1,1],[0,1]])}
  cho(I,yb,y+h);VLA.solidos.push(I)});
 // ---- pabellones: planta de estadio, cristal y cubierta blanca redondeada
 for(const[a0,a1,b0,b1,w]of VLA_PB){const p=vlaO(a0,a1),q=vlaO(b0,b1),r=w/230,an=Math.atan2(q[1]-p[1],q[0]-p[0]),N=LT?5:9,est=R=>{const L=[];for(let i=0;i<=N;i++){const t=an+Math.PI/2+Math.PI*i/N;L.push([p[0]+Math.cos(t)*R,p[1]+Math.sin(t)*R])}for(let i=0;i<=N;i++){const t=an-Math.PI/2+Math.PI*i/N;L.push([q[0]+Math.cos(t)*R,q[1]+Math.sin(t)*R])}return L};
  const I=est(r*.84),y=alm(I),yb=aln(I)-.01,h=.082,CA=[[r*.98,h],[r*1.03,h+.008],[r*.98,h+.019],[r*.8,h+.028],[r*.5,h+.033]];let s=0;for(let i=0;i<I.length;i++){const a=I[i],b=I[(i+1)%I.length];mur(M.VID,a,b,yb,yb,y+h,y+h,.16,s);s+=Math.hypot(a[0]-b[0],a[1]-b[1])/.16}
  {const a=est(CA[0][0]);for(let i=0;i<I.length;i++){const j=(i+1)%I.length;Q(M.BLA,[[a[i][0],y+h,a[i][1]],[a[j][0],y+h,a[j][1]],[I[j][0],y+h,I[j][1]],[I[i][0],y+h,I[i][1]]])}}
  for(let k=1;k<CA.length;k++)add(M.BLA,pgbTronco(est(CA[k-1][0]),est(CA[k][0]),y+CA[k-1][1],y+CA[k][1]));tapa(M.BLA,est(CA[4][0]),y+CA[4][1]);{const c=[(p[0]+q[0])/2,(p[1]+q[1])/2];cj(M.HOR,.12,.006,.05,c[0],y+h+.035,c[1],-an)}
  cho(I,yb,y+h);VLA.solidos.push(I)}
 // ---- tiras de lucernarios a ras de plaza, con su murete
 for(const[a0,a1,b0,b1]of VLA_TI){const p=vlaO(a0,a1),q=vlaO(b0,b1),l=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/l*.043,nz=(q[0]-p[0])/l*.043,L=[[p[0]-nx,p[1]-nz],[q[0]-nx,q[1]-nz],[q[0]+nx,q[1]+nz],[p[0]+nx,p[1]+nz]],y=alm(L)+.014,yb=aln(L)-.01,k=l/.09;for(let i=0;i<4;i++)mur(M.BLA,L[i],L[(i+1)%4],yb,yb,y,y);
  const e=(t,h)=>[t[0],y+h,t[1]];Q(M.AZU,[e(L[0],0),e(L[1],0),e(q,.012),e(p,.012)],[[0,0],[k,0],[k,.5],[0,.5]]);Q(M.AZU,[e(p,.012),e(q,.012),e(L[2],0),e(L[3],0)],[[0,0],[k,0],[k,.5],[0,.5]]);for(const[u,A_,B_]of[[p,L[0],L[3]],[q,L[1],L[2]]])Q(M.BLA,[e(A_,0),e(B_,0),e(u,.012),e(u,.012)]);cho(L,yb,y+.012);VLA.solidos.push(L)}
 // ---- bloque del este: pretil, cubierta de grava y máquinas
 {const L=gir(VLA_BQ),y=alm(L)+.075,yb=aln(L)-.01;tapa(M.HOR,L,y);for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];mur(M.BLA,a,b,yb,yb,y+.02,y+.02)}for(let i=0;i<(LT?6:16);i++){const p=vlaO(1022+(i%4)*24+rn()*10,520-(i%4)*17+(i>>2)*17+rn()*6),h=.018+rn()*.022;if(pgbDentro(p[0],p[1],L))cj(rn()<.3?M.CUB:M.BLA,.05+rn()*.03,h,.035+rn()*.02,p[0],y+h/2,p[1],.66)}cho(L,yb,y);VLA.solidos.push(L)}
 // cubos de ascensor y accesos
 for(const[X,Y,w,d]of[[588,826,.17,.11],[888,604,.12,.07]]){const p=vlaO(X,Y),y=A(p[0],p[1]);cj(M.VID,w*.9,.07,d*.9,p[0],y+.035,p[1],.5);cj(M.BLA,w,.012,d,p[0],y+.076,p[1],.5);CH.push(pgbCaja(w,.08,d,p[0],y+.04,p[1],.5));const c=Math.cos(.5),s=Math.sin(.5);VLA.solidos.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[p[0]+c*i*w*.45+s*j*d*.45,p[1]-s*i*w*.45+c*j*d*.45]))}
 // ---- parterres: bordillo, tierra, arbustos y arbolillos
 let nA=0;for(const[a0,a1,b0,b1,w]of VLA_JA){const p=vlaO(a0,a1),q=vlaO(b0,b1),r=w/230,l=Math.hypot(q[0]-p[0],q[1]-p[1]),tx=(q[0]-p[0])/l,tz=(q[1]-p[1])/l,k=Math.max(1,Math.round(l/.26)),an=-Math.atan2(tz,tx);
  for(let i=0;i<k;i++){const c=l*(i+.5)/k,W=l/k-.022,x=p[0]+tx*c,z=p[1]+tz*c;if(!pgbDentro(x,z,P))continue;const y=A(x,z);cj(M.BOR,W,.022,r*2,x,y+.003,z,an);cj(M.TIE,W-.008,.004,r*2-.008,x,y+.0145,z,an);CH.push(pgbCaja(W,.05,r*2,x,y+.02,z,an));
   const na=LT?Math.round(W*r*650):Math.round(W*r*2300);for(let j=0;j<na;j++){const u=(rn()-.5)*(W-.022),v=(rn()-.5)*(r*2-.02),g=new THREE.IcosahedronGeometry(.0085+rn()*.0085,0);g.scale(1.15,.95,1.15);g.rotateY(rn()*6);g.translate(x+tx*u-tz*v,y+.02,z+tz*u+tx*v);const s=rn();add(s<.36?M.ROJ:s<.72?M.SET:M.VER,g)}
   if(r>.03)for(const u of[-.3,.25]){const X=x+tx*W*u,Z=z+tz*W*u;try{if(arbPon(X,y+.012,Z,.034+rn()*.012,.12+rn()*.05,'fr'))nA++}catch(e){}}}}
 VLA.n.arboles=nA;
 {const g=pgbTapa(VLA_CE,A(VLA_CE[0][0],VLA_CE[0][1])+.004);add(M.SET,g)}
 // ---- mástiles altos inclinados, con focos arriba
 for(const[X,Y,g]of[[270,905,.6],[372,895,2.2],[452,832,.9],[560,790,2.6],[655,790,.4],[350,752,1.6],[440,700,3.4],[536,650,.2],[705,470,2],[760,560,.8],[850,470,2.9],[920,560,.5],[985,440,1.4],[905,655,2.4],[395,985,.7],[500,935,2.7]]){const p=vlaO(X,Y);if(!pgbDentro(p[0],p[1],P))continue;const y=A(p[0],p[1]),h=.36+rn()*.1,i=.1+rn()*.07,q=new THREE.CylinderGeometry(.0017,.0036,h,6);q.translate(0,h/2,0);q.rotateZ(i);q.rotateY(g);q.translate(p[0],y,p[1]);add(M.NEG,q);
   const c=Math.cos(g),s=Math.sin(g);for(const t of[.97,.85]){const d=-Math.sin(i)*h*t,f=pgbCaja(.012,.005,.007,p[0]+c*d,y+Math.cos(i)*h*t,p[1]-s*d,g+t*9);add(M.FOC,f)}CH.push(pgbCaja(.008,.2,.008,p[0],y+.1,p[1]))}
 // ---- juegos: cúpulas de color, red de trepar y bancos
 for(const[X,Y,r,m]of[[552,570,.026,'COR'],[568,590,.019,'COR'],[540,592,.015,'AMA'],[1000,486,.03,'AZP'],[824,576,.017,'AMA'],[296,786,.02,'COR'],[866,560,.014,'AZP']]){const p=vlaO(X,Y),g=new THREE.SphereGeometry(r,LT?8:12,6,0,6.2832,0,1.5708);g.scale(1,.9,1);g.translate(p[0],A(p[0],p[1]),p[1]);add(M[m],g);CH.push(pgbCaja(r*1.4,.04,r*1.4,p[0],A(p[0],p[1])+.02,p[1]))}
 {const p=vlaO(1010,478),y=A(p[0],p[1]);add(M.NEG,pgbCil(.0016,.0016,.12,p[0],y+.06,p[1],6));for(let i=0;i<8;i++){const t=i*.785,g=new THREE.CylinderGeometry(.0006,.0006,.13,4);g.rotateZ(.42);g.translate(-.027,.06,0);g.rotateY(t);g.translate(p[0],y,p[1]);add(M.COR,g)}}
 for(const[X,Y,r]of[[420,882,.42],[470,862,.42],[520,840,.42],[300,985,.46],[360,955,.46],[640,770,.4],[330,840,-.9],[480,790,.3],[720,770,.45],[845,610,1.3],[900,455,-.8],[780,590,1.2]]){const p=vlaO(X,Y),y=A(p[0],p[1]);cj(M.HOR,.05,.008,.012,p[0],y+.004,p[1],r);cj(M.MAD,.052,.003,.013,p[0],y+.0095,p[1],r)}
 // ---- a la escena
 for(const[m,b]of BU){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.computeVertexNormals();add(m,g)}
 delete M.SUE;gvfMonta(G,PARTS,CH);su.updateMatrixWorld(true);GROUND.push(su);try{colaBVH(su,true)}catch(e){}VLA.G=G;VLA.ms=Math.round(performance.now()-t0)}
// casillas del mapa: plaza peatonal; muro donde hay edificio, lucernario o pretil
function vlaCeldas(){if(typeof MI==='undefined'||!MI)return;const r=MAPA.res,P=VLA.P,N=VLA.J.N;let n=0;const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),z0=Math.min(...P.map(p=>p[1])),z1=Math.max(...P.map(p=>p[1]));
 for(let j=Math.floor((z0-MAPA.oy)*r);j<=Math.ceil((z1-MAPA.oy)*r);j++)for(let i=Math.floor((x0-MAPA.ox)*r);i<=Math.ceil((x1-MAPA.ox)*r);i++){const x=MAPA.ox+i/r,z=MAPA.oy+j/r;if(i<0||j<0||i>=MAPA.w||j>=MAPA.h||!pgbDentro(x,z,P))continue;let s=VLA.solidos.some(L=>pgbDentro(x,z,L));
  if(!s)for(let k=0;k<P.length;k++)if(!N[k]){const a=P[k],b=P[(k+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<.75/r){s=true;break}}
  const o=(j*MAPA.w+i)*4;MI[o]=s?120:200;MI[o+1]=Math.max(0,Math.min(255,Math.round(vlaAlt(x,z)/MAPA.zmax*255)));MI[o+2]=0;n++}VLA.n.celdas=n;try{EDR.clear()}catch(e){}}
function vlaChk(){if(window.__VLA_OFF||VLA.err||!VLA.J||typeof MAPA==='undefined'||!MAPA||!MI)return;
 if(VLA.hecha===1){vlaFach();// otras pasadas pueden devolver índices de antes: se repasa a los 2, 4, 8... segundos
  VLA.vez++;if(VLA.vez<200&&!(VLA.vez&(VLA.vez-1)))vlaOculta();return}
 if(VLA.hecha||[[101.2,22.1],[103,21.2],[104.8,20.1],[101.5,19.9]].some(p=>sueloRap(p[0],p[1])==null))return;let e=0;scene.traverse(o=>{if(o.isMesh&&/^edificios/.test(o.name))e++});if(e<40)return;if(typeof HAL!=='undefined'&&!HAL.listo&&VLA.t++<25)return;
 VLA.hecha=-1;try{vlaOculta();vlaCrea();vlaCeldas();VLA.hecha=1}catch(x){console.warn('vialia',x);VLA.err=String(x)+' '+String(x.stack).slice(0,500)}}
setInterval(()=>{try{vlaChk()}catch(e){VLA.err=String(e)}},1000);
// de noche se encienden cristaleras, lucernarios y focos
setInterval(()=>{if(!VLA.M)return;let n=0;try{n=CIELO.nf||0}catch(e){}const k=THREE.MathUtils.smoothstep(n,.15,.6),M=VLA.M;M.VID.emissiveIntensity=.95*k;M.AZU.emissiveIntensity=.32*k;M.FOC.emissiveIntensity=.15+3*k;M.R1.emissiveIntensity=M.R2.emissiveIntensity=.05+.4*k;try{const p=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z],c=driving?pcam.position:cam.position;VLA.G.visible=Math.min(Math.hypot(p[0]-102.9,p[1]-20.3),Math.hypot(c.x-102.9,c.z-20.3))<(window.LITE?14:22)}catch(e){}},600);
// ---------- fin de vialia.js
