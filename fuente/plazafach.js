// ---------- Praza Elíptica, las casas de alrededor (plazafach.js)
// Las casas que dan a la plaza, una a una, con Street View (agosto de 2025) de referencia (geometría y dibujos propios). Eran bloques genéricos.
//  · Fuera las tres torres inventadas del lado sur (PZF_X): estaban plantadas en la calle, por delante de las de verdad, que quedan unos 35 m
//    más atrás. Se vacían en las mallas de edificios y sus celdas vuelven a ser calzada o acera según el suelo que hay debajo.
//  · Suelo del lado sur (pzfSuelo): donde estaban las torres quedaba tierra 1,5 m por debajo de las aceras. Va una explanada enlosada entre la
//    plaza, las calles de los lados y las torres de verdad, con la banda de calzada gris de la reforma, aparcabicis, farolas, la rampa del
//    garaje y la marquesina de cristal del aparcamiento.
//  · Fichas [estilo, cota de arriba, x0, z0, x1, z1, fondo] en PZF_F, en coordenadas del juego, con el edificio a mano izquierda yendo del primer
//    punto al segundo. Las levantan psfCrea (policarpofach.js) y lpfCuerpos (lepantofach.js); el alto sale de la cota menos el suelo.
// En el móvil (LITE), solo las torres y el suelo. ?plazafach=0 o window.__PZF_OFF=true lo dejan como antes; estado en window.__PZF.
const PZF={err:null,F:null,n:{},ms:{}};window.__PZF=PZF;
try{if(new URLSearchParams(location.search).get('plazafach')==='0')window.__PZF_OFF=true}catch(e){}
const PZF_X=[[91.45,27.57,91.72,27.8],[91.86,27.57,92.12,27.76],[92.25,27.57,92.55,27.82]];
const PZF_E={
 // ---- norte, de Nicaragua a Simón Bolívar (nacen sobre el soportal de eliptica.js)
 n1:{c:[.82,.76,.66],sil:1,w:1.7,h:1.35,rec:[.90,.86,.78],pl:['wi','iw'],pe:[1,1.2],imp:1,cor:0,tie:1,bajoC:[.70,.63,.53]},
 n1b:{c:[.82,.76,.66],sil:1,w:1.7,h:1.35,rec:[.90,.86,.78],pl:['w'],imp:1,cor:0,tie:1,bajoC:[.70,.63,.53]},
 n2:{c:[.76,.73,.68],w:1.8,h:1.4,rec:[.88,.86,.82],pl:['www'],tie:1,bajoC:[.58,.55,.50]},
 n3a:{c:[.85,.78,.65],sil:1,w:2,h:1.5,rec:[.92,.87,.76],pl:['tt'],ter:[.88,.82,.70],vuT:.8,muroP:[.62,.54,.42],imp:1,cor:1,tie:1,bajoC:[.74,.66,.53]},
 n3b:{c:[.85,.78,.65],sil:1,w:1.5,h:1.45,rec:[.92,.87,.76],pl:['iwi','iww'],pe:[1.1,1,1.1],imp:1,cor:1,tie:1,bajoC:[.74,.66,.53]},
 n3c:{c:[.85,.78,.65],sil:1,w:1.5,h:1.45,rec:[.92,.87,.76],pl:['wi'],imp:1,cor:1,tie:1,bajoC:[.74,.66,.53]},
 // ---- entre Simón Bolívar y Padre Don Rúa: hormigón gris, ventana corrida y terrazas hondas en la esquina
 ne:{c:[.72,.71,.67],w:2.4,h:1.45,rec:[.80,.79,.75],pl:['R','R','t'],ant:[.75,.74,.70],vu:.5,ter:[.75,.74,.70],terB:1,vuT:1,muroP:[.40,.35,.30],tie:1,banda:[.16,.25,.55],bajoC:[.62,.57,.50]},
 neg:{c:[.72,.71,.67],w:2.4,h:1.45,rec:[.80,.79,.75],pl:['RR','tR','tR'],pe:[1,1.1],ant:[.75,.74,.70],vu:.5,ter:[.75,.74,.70],terB:1,vuT:1,muroP:[.40,.35,.30],tie:1,banda:[.16,.25,.55],bajoC:[.62,.57,.50]},
 nes:{c:[.72,.71,.67],w:2.4,h:1.45,rec:[.80,.79,.75],pl:['RRR','tRR','tRR'],pe:[1.1,1,1],ant:[.75,.74,.70],vu:.5,ter:[.75,.74,.70],terB:1,vuT:1,muroP:[.40,.35,.30],tie:1,banda:[.80,.82,.85],bajoC:[.62,.57,.50]},
 // ---- este: hormigón claro con las terrazas pintadas de rojo teja por dentro
 er:{c:[.79,.78,.74],w:2.2,h:1.45,rec:[.30,.27,.24],pl:['RqR'],pe:[1.2,.5,1.2],ant:[.80,.79,.75],vu:.12,tie:1,bajoC:[.52,.50,.47]},
 ew:{c:[.79,.78,.74],w:2.2,h:1.45,rec:[.30,.27,.24],pl:['R'],ant:[.80,.79,.75],vu:.12,tie:1,bajoC:[.30,.52,.42]},
 et:{c:[.79,.78,.74],w:2.2,h:1.45,rec:[.62,.61,.57],pl:['qt'],pe:[.45,1.6],ter:[.79,.78,.74],terB:1,vuT:.7,muroP:[.52,.17,.11],tie:1,bajoC:[.16,.16,.18]},
 ec:{c:[.79,.78,.74],w:2.2,h:1.45,rec:[.30,.27,.24],pl:['t'],ter:[.79,.78,.74],terB:1,vuT:.7,muroP:[.52,.17,.11],tie:1,bajoC:[.30,.52,.42]},
 // ---- sureste: placa de granito rosa, terrazas con barandilla blanca y café con terraza en el bajo
 se:{c:[.68,.57,.51],sil:1,w:2.1,h:1.4,rec:[.95,.95,.94],pl:['tw.Rt'],pe:[1.2,.8,.25,1.3,1.5],ant:[.68,.57,.51],vu:.05,ter:[.94,.94,.93],vuT:.8,muroP:[.46,.24,.17],bl:1,tie:1,banda:[.36,.28,.23],bajoC:[.58,.48,.42]},
 sw:{c:[.68,.57,.51],sil:1,w:2.1,h:1.4,rec:[.95,.95,.94],pl:['tRwRt'],pe:[1.4,1.2,.9,1.2,1.3],ant:[.68,.57,.51],vu:.05,ter:[.94,.94,.93],vuT:.8,muroP:[.46,.24,.17],bl:1,tie:1,bajoC:[.58,.48,.42]},
 // ---- sur: las tres torres de piedra clara
 s1:{c:[.82,.77,.67],sil:1,w:1.45,h:1.4,rec:[.90,.86,.78],pl:['NwiiwN'],pe:[.85,1,1,1,1,.85],bl:1,imp:1,cor:2,tie:1,bajoC:[.55,.54,.53]},
 s1l:{c:[.82,.77,.67],sil:1,w:1.45,h:1.4,rec:[.90,.86,.78],pl:['NwwwwN'],pe:[.9,1,1,1,1,.9],bl:1,imp:1,cor:2,tie:1,bajoC:[.55,.54,.53]},
 s2:{c:[.83,.78,.69],sil:1,w:1.9,h:1.45,rec:[.90,.86,.79],pl:['w.R.R.R.R.R.w'],pe:[.9,.4,1,.5,1,.5,1,.5,1,.5,1,.4,.9],ant:[.15,.16,.19],vu:0,cor:2,tie:1,bajoC:[.62,.59,.54]},
 s2l:{c:[.83,.78,.69],sil:1,w:1.9,h:1.45,rec:[.90,.86,.79],pl:['.R.R.'],pe:[.4,1,.5,1,.4],ant:[.15,.16,.19],vu:0,cor:2,tie:1,bajoC:[.62,.59,.54]},
 s3:{c:[.80,.74,.64],sil:1,w:1.5,h:1.4,rec:[.89,.84,.75],pl:['iwwiwi','iwiwwi'],pe:[1.2,1,1,1.2,1,1.2],imp:1,cor:2,tie:1,banda:[.24,.24,.26],bajoC:[.34,.34,.35]},
 s3l:{c:[.80,.74,.64],sil:1,w:1.5,h:1.4,rec:[.89,.84,.75],pl:['iwwi','wiiw'],imp:1,cor:2,tie:1,banda:[.24,.24,.26],bajoC:[.34,.34,.35]}};
Object.assign(PSF_E,Object.fromEntries(Object.entries(PZF_E).map(([k,e])=>['pzf_'+k,e])));
const PZF_F=[
 ['n1',2.039,91.665,26.7875,91.749,26.749],['n1b',2.039,91.749,26.749,91.811,26.732],['n1',2.039,91.811,26.732,91.897,26.7105],['n2',1.642,91.901,26.7125,92.058,26.7],
 ['n3a',2.016,92.063,26.701,92.172,26.704],['n3b',2.016,92.172,26.704,92.283,26.719],['n3c',2.016,92.283,26.719,92.36,26.735],
 ['ne',2.189,92.557,26.814,92.592,26.843],['ne',2.189,92.592,26.843,92.658,26.901],['neg',2.189,92.658,26.901,92.717,26.982],['nes',2.189,92.717,26.982,92.867,26.861],
 ['er',1.826,93.158,26.901,93.029,27.021],['ew',2.22,93.029,27.021,92.943,27.068],['et',2.22,92.943,27.068,92.874,27.128],['ec',2.22,92.874,27.128,92.831,27.179],['ec',2.22,92.831,27.179,92.849,27.201],['ew',2.22,92.849,27.201,92.881,27.279],['et',2.08,92.881,27.279,92.881,27.381],
 ['se',2.104,92.781,27.578,92.631,27.71],['sw',2.104,92.631,27.71,92.731,27.919],
 ['s1',2.353,92.48,28.169,92.151,28.069],['s1l',2.353,92.151,28.069,92.002,28.4],['s1l',2.353,92.365,28.41,92.48,28.169],
 ['s2',2.576,91.964,28.15,91.662,28.04,.05],['s2l',2.576,91.662,28.055,91.602,28.2],['s2l',2.576,91.88,28.298,91.945,28.172],
 ['s3',2.371,91.579,27.89,91.311,27.789],['s3l',2.371,91.311,27.789,91.201,27.99],['s3',2.371,91.428,28.19,91.579,27.89]];
const pzfOn=()=>!window.__PZF_OFF&&!window.__UCF_OFF&&!window.__PSF_OFF&&!window.LITE&&typeof EDF!=='undefined'&&EDF.on;
// las torres inventadas: se vacían los triángulos que caben enteros en su caja (paredes, tejado y remates) y se rehacen las celdas
function pzfTorres(){for(const z of ZROOTS){const rt=z.root;if(!rt||rt.userData.pzfX)continue;rt.userData.pzfX=1;
  const f=v=>PZF_X.some(b=>v.every(p=>p.x>b[0]-.02&&p.x<b[2]+.02&&p.z>b[1]-.02&&p.z<b[3]+.02)&&v.some(p=>p.y>1.38)),k=savQuita(rt,/^(edificios|piezas)/,[91.43,27.55,92.57,27.84],f);if(k){PZF.torres=(PZF.torres||0)+k;try{EDR.clear()}catch(e){}}}
 if(PZF.torres&&!PZF.celdas&&typeof MAPA!=='undefined'&&MAPA&&MI){let n=0;for(const b of PZF_X)for(let x=b[0]-.03;x<=b[2]+.03;x+=.4/MAPA.res)for(let y=b[1]-.03;y<=b[3]+.03;y+=.4/MAPA.res){const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((y-MAPA.oy)*MAPA.res);if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const o=(j*MAPA.w+i)*4;
   if(Math.round(MI[o]/40)!==3)continue;const s=vblSuelo(x,y)||'';MI[o]=/^calzada/.test(s)?40:80;n++}PZF.celdas=n;try{EDR.clear()}catch(e){}}}
// explanada del sur: rejilla de 2 cm de mapa; los nudos de fuera de PZF_Z mandan (aceras, calzada y borde de la losa) y los de dentro se
// suavizan entre ellos sin bajar nunca del suelo que ya había
const PZF_Z=[[91.3,27.7],[91.4,27.655],[91.5,27.625],[91.6,27.555],[91.66,27.45],[92.46,27.42],[92.54,27.41],[92.555,27.335],[92.67,27.335],[92.665,27.465],[92.55,27.56],[92.51,27.62],[92.49,27.72],[92.5,27.8],[92.54,27.95],[92.57,28.07],[92.6,28.17],[92.5,28.2],[92.15,28.1],[92.03,28.24],[91.92,28.2],[91.98,28.17],[91.66,28.07],[91.6,28.14],[91.47,28.07],[91.56,27.91],[91.32,27.82]];
const pzfEn=(x,z)=>{let d=false;for(let i=0,j=PZF_Z.length-1;i<PZF_Z.length;j=i++){const[a,b]=PZF_Z[i],[c,e]=PZF_Z[j];if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)d=!d}return d};
const pzfDis=(x,z)=>{let m=9;for(let i=0,j=PZF_Z.length-1;i<PZF_Z.length;j=i++){const[a,b]=PZF_Z[j],[c,e]=PZF_Z[i],u=c-a,v=e-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t))}return m};
function pzfSuelo(){const X0=91.26,Z0=27.3,X1=92.7,Z1=28.26,E=.02,W=Math.round((X1-X0)/E)+1,H=Math.round((Z1-Z0)/E)+1,Y=new Float64Array(W*H),T=new Uint8Array(W*H),mn=new Float64Array(W*H).fill(-9);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=X0+i*E,z=Z0+j*E,s=Math.sqrt(eliDentro(x,z));if(s<.98)continue;if(s<1.05){T[k]=1;Y[k]=ELI.YE(x,z)-.0012;continue}
  const n=vblSuelo(x,z)||'',h=sueloRap(x,z);if(h==null)continue;const firme=/^(aceras|calzada|pdr|eliptica|nicaragua)/.test(n);if(pzfEn(x,z)){T[k]=2;Y[k]=h+.03;if(firme){let m=h;for(const[a,b]of[[.008,0],[-.008,0],[0,.008],[0,-.008]]){const q=sueloRap(x+a,z+b);if(q!=null&&q<h+.02&&q>m)m=q}mn[k]=m+Math.min(.006,pzfDis(x,z)*.45)}}
  else if(firme){T[k]=1;Y[k]=h-Math.min(.012,pzfDis(x,z)*.45)}}   // el borde entra bajo la calle: el corte sale limpio por la línea de PZF_Z
 for(let q=0;q<500;q++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(T[k]!==2)continue;let a=0,n=0;if(i&&T[k-1]){a+=Y[k-1];n++}if(i<W-1&&T[k+1]){a+=Y[k+1];n++}if(j&&T[k-W]){a+=Y[k-W];n++}if(j<H-1&&T[k+W]){a+=Y[k+W];n++}if(n)Y[k]=Math.max(mn[k],Y[k]+(a/n-Y[k])*1.6)}
 const P_=[],U=[],I=[],id=new Int32Array(W*H).fill(-1),v=k=>{if(id[k]<0){id[k]=P_.length/3;const i=k%W,j=k/W|0;P_.push(X0+i*E,Y[k],Z0+j*E);U.push(i/(W-1),1-j/(H-1))}return id[k]};
 for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const k=[j*W+i,j*W+i+1,(j+1)*W+i,(j+1)*W+i+1];if(k.some(q=>!T[q])||!k.some(q=>T[q]===2))continue;const[a,b,c,d]=k.map(v);I.push(a,c,b,b,c,d)}
 // dibujo: losas claras, filetes blancos y bandas grises que siguen las de la plaza; la calzada, una banda gris entre las dos calles
 const c=document.createElement('canvas'),cw=window.LITE?1024:2048,ch=Math.round(cw*(Z1-Z0)/(X1-X0));c.width=cw;c.height=ch;const x=c.getContext('2d'),k=cw/(X1-X0),rn=eliRnd(61);x.fillStyle='#bdbcb7';x.fillRect(0,0,cw,ch);
 const L=.0234*k;for(let j=0;j*L*1.5<ch;j++)for(let i=0;i*L<cw;i++){const q=182+rn()*14|0;x.fillStyle=`rgb(${q},${q},${q-4})`;x.fillRect(i*L+.7,j*L*1.5+.7,L-1.4,L*1.5-1.4)}
 const px=(X,Z)=>[(X-X0)*k,(Z-Z0)*k],[cx,cz]=ELI.C,arco=(s,w,f)=>{x.strokeStyle=f;x.lineWidth=w*k;x.beginPath();for(let i=0;i<=90;i++){const t=i/90*Math.PI,q=px(cx+ELI.A*s*Math.cos(t),cz+ELI.B*s*1.06*Math.sin(t));i?x.lineTo(...q):x.moveTo(...q)}x.stroke()};
 for(const a of[.62,1.18,1.95,2.45]){const d=[Math.cos(a),Math.sin(a)],A=px(cx+d[0]*.4,cz+d[1]*.35),B=px(cx+d[0]*1.3,cz+d[1]*1.3);for(const[w,f]of[[.05,'#e6e6e2'],[.043,'#8b8e92']]){x.strokeStyle=f;x.lineWidth=w*k;x.beginPath();x.moveTo(...A);x.lineTo(...B);x.stroke()}}
 arco(1.265,.094,'#e8e8e4');arco(1.265,.084,'#74777c');x.setLineDash([.02*k,.02*k]);x.setLineDash([]);arco(1.12,.004,'#6a6d70');for(let i=0;i<cw*ch/90;i++){x.fillStyle=rn()<.5?'rgba(0,0,0,.06)':'rgba(255,255,255,.07)';x.fillRect(rn()*cw,rn()*ch,2,2)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.85,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));o.name='eliptica_sur';o.receiveShadow=true;o.userData.eli=1;o.userData.noLote=1;const G=new THREE.Group();G.name='plaza_sur';G.add(o);
 // ---- mobiliario
 const M=ELI.MT,PARTS=new Map(),CH=[],add=(m,q)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(q)},su=(X,Z)=>{const i=Math.max(0,Math.min(W-1,Math.round((X-X0)/E))),j=Math.max(0,Math.min(H-1,Math.round((Z-Z0)/E))),y=Y[j*W+i];return y||sueloRap(X,Z)||1.4};
 for(const a of[1.05,1.5,2.0]){const X=cx+ELI.A*1.1*Math.cos(a),Z=cz+ELI.B*1.12*Math.sin(a),tx=-ELI.A*Math.sin(a),tz=ELI.B*Math.cos(a),l=Math.hypot(tx,tz),ry=-Math.atan2(tz,tx);for(let i=0;i<8;i++){const u=(i-3.5)*.0075,X1_=X+tx/l*u,Z1_=Z+tz/l*u,q=new THREE.TorusGeometry(.0055,.0005,4,10,Math.PI);q.rotateY(ry+Math.PI/2);q.translate(X1_,su(X1_,Z1_)+.003,Z1_);add(M.acero,q)}add(M.acero,pgbCaja(.062,.001,.001,X,su(X,Z)+.0025,Z,ry))}
 for(const[X,Z]of[[91.56,27.7],[91.88,27.78],[92.2,27.8],[92.45,27.74]]){const y=su(X,Z);add(M.gris,pgbCil(.0012,.0019,.11,X,y+.055,Z,8));for(const s of[-1,1]){add(M.gris,pgbCaja(.016,.0012,.002,X+s*.008,y+.111,Z,0));add(M.luz,pgbCaja(.009,.0008,.0028,X+s*.0125,y+.1096,Z,0))}}
 // rampa del garaje delante de la torre del centro: muretes, puerta blanca y jardinera encima; y la marquesina de cristal del aparcamiento
 {const ry=-.349,d=[Math.cos(-ry),Math.sin(-ry)],n=[d[1],-d[0]],en=(u,w)=>[91.83+d[0]*u+n[0]*w,28.0+d[1]*u+n[1]*w],y=su(91.83,27.97)-.004,q=(m,u,w,lu,h,lw,yy)=>{const p=en(u,w);add(m,pgbCaja(lu,h,lw,p[0],y+yy+h/2,p[1],ry));if(h>.02)CH.push(pgbCaja(lu,.16,lw,p[0],y+.06,p[1],ry))};
  q(M.muro,0,0,.13,.052,.05,0);q(M.hormigon,0,.0262,.062,.036,.002,.002);for(const s of[-1,1])q(M.muro,s*.036,.055,.005,.026,.062,0);for(let i=0;i<4;i++)q(M.muro,0,.0272,.06,.0007,.0012,.009+i*.009);q(M.tierra,0,0,.12,.003,.04,.052);
  const rn=eliRnd(88);for(let i=0;i<9;i++){const p=en((i-4)*.013,(rn()-.5)*.02),g=new THREE.IcosahedronGeometry(.0065+rn()*.004,1);g.translate(p[0],y+.059,p[1]);add(i%3?M.verde2:M.gram,g)}}
 {const ry=.18,c0=[91.62,27.86],d=[Math.cos(-ry),Math.sin(-ry)],y=su(...c0)-.003,p=u=>[c0[0]+d[0]*u,c0[1]+d[1]*u],a=.42,g=new THREE.BoxGeometry(.15,.0035,.046);g.rotateZ(a*.62);g.rotateY(ry);g.translate(c0[0],y+.043,c0[1]);add(M.blanco,g);
  for(const[u,h]of[[.066,.056],[.03,.044],[-.01,.032],[-.045,.02]]){const q=p(u);add(M.acero,pgbCaja(.0014,h,.0014,q[0],y+h/2,q[1],ry));add(M.vidrio,pgbCaja(.034,h*.8,.001,q[0]-d[0]*.017-d[1]*.02,y+h*.4,q[1]-d[1]*.017+d[0]*.02,ry))}add(M.muro,pgbCaja(.15,.012,.004,c0[0]-d[1]*.022,y+.006,c0[1]+d[0]*.022,ry));CH.push(pgbCaja(.14,.16,.04,c0[0],y+.06,c0[1],ry))}
 // entrada de Simón Bolívar: entre el rellano y la casa del este quedaba una rendija por la que se caía
 {const e=ELI.ESC;if(e){const u=.106,k=.047;CH.push(pgbCaja(.02,.4,.156,e.F[0]+e.n[0]*u+e.d[0]*k,1.44,e.F[1]+e.n[1]*u+e.d[1]*k,-Math.atan2(e.n[1],e.n[0])))}}
 gvfMonta(G,PARTS,CH);G.traverse(q=>{if(q.name==='granvia_choque'){q.visible=true;q.material.visible=false;q.userData.choca=true}});if(!G.parent)scene.add(G);G.updateMatrixWorld(true);try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}GROUND.push(o);PZF.S=G;PZF.n.suelo=I.length/3;
 // celdas: la banda gris, calzada; lo demás, acera
 let n=0;for(let X=X0;X<=X1;X+=.4/MAPA.res)for(let Z=Z0;Z<=Z1;Z+=.4/MAPA.res){if(!pzfEn(X,Z)||eliDentro(X,Z)<1.05)continue;const i=Math.round((X-MAPA.ox)*MAPA.res),j=Math.round((Z-MAPA.oy)*MAPA.res);if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const q=(j*MAPA.w+i)*4,t=Math.round(MI[q]/40),casa=pgbEdif(X,Z)>su(X,Z)+.05;if(casa)continue;const s=Math.hypot((X-cx)/ELI.A,(Z-cz)/ELI.B/1.06);MI[q]=Math.abs(s-1.265)<.09?40:80;n++}PZF.celdas=(PZF.celdas||0)+n;try{EDR.clear()}catch(e){}}
// balcones y cierres del Catastro por delante de las fichas
function pzfPiezas(){const F=PZF_F.map(([,,x0,z0,x1,z1])=>{const L=Math.hypot(x1-x0,z1-z0),t=[(x1-x0)/L,(z1-z0)/L],n=[-t[1],t[0]];return[x0,z0,t,n,L,(sueloRap(x0+n[0]*.02+t[0]*L/2,z0+n[1]*.02+t[1]*L/2)??1.3)+.03]}),
  f=v=>{const x=(v[0].x+v[1].x+v[2].x)/3,z=(v[0].z+v[1].z+v[2].z)/3,y=(v[0].y+v[1].y+v[2].y)/3;return F.some(([a,b,t,n,L,g])=>{const u=(x-a)*t[0]+(z-b)*t[1],w=(x-a)*n[0]+(z-b)*n[1];return u>-.012&&u<L+.012&&w>-.03&&w<.055&&y>g})};
 let n=0;for(const z of ZROOTS)if(z.root&&z.root.name==='centro')n+=savQuita(z.root,/^piezas/,[91.1,26.6,93.2,28.45],f);return n}
function pzfChk(){if(window.__PZF_OFF||typeof MAPA==='undefined'||!MAPA||typeof savQuita!=='function')return;pzfTorres();if(!PZF.S&&PZF.torres&&ELI.listo&&ELI.YE&&!PZF.errS&&!BVHQ.some(o=>o.userData.suelo))try{pzfSuelo()}catch(e){console.warn('plazafach suelo',e);PZF.errS=String(e)+' '+String(e.stack).slice(0,400)}
 if(!pzfOn()||!(PZF.S||PZF.errS)||PZF.F||PZF.err||SUBE.cola.length||!ELI.listo||BVHQ.some(o=>o.userData.suelo)||!PZF_F.every(f=>sueloRap(f[2],f[3])!=null||groundY(f[2],f[3])!=null))return;
 try{const t=performance.now(),L=[],FI=[];let a=0;const su=(x,z)=>sueloRap(x,z)??groundY(x,z);for(const[e,h,x0,z0,x1,z1,f]of PZF_F){if(L.length)a+=Math.hypot(x0-L[L.length-1][0],z0-L[L.length-1][1]);L.push([x0,z0],[x1,z1]);const l=Math.hypot(x1-x0,z1-z0),q=[(x1-x0)/l,(z1-z0)/l],n=[-q[1],q[0]],g=[.004,l-.004].map(u=>su(x0+q[0]*u+n[0]*.02,z0+q[1]*u+n[1]*.02));
   FI.push([1,a+1e-6,a+l-1e-6,'pzf_'+e,[0,0,(h+.004-Math.max(...g))*1000,f||0]]);a+=l}
  const S={id:'PZ',L};PZF.F=psfCrea(S,FI.map(([l,a,b,e,m])=>[l,a,b,[0,0],m[2]/1000,e]),'plaza_fachadas');const o=lpfCuerpos(S,FI,PSF_E);if(o)PZF.F.add(o);PZF.piezas=pzfPiezas();PZF.n.fichas=FI.length;PZF.ms.fach=Math.round(performance.now()-t);try{EDR.clear()}catch(e){}}catch(e){console.warn('plazafach',e);PZF.err=String(e)+' '+String(e.stack).slice(0,500)}}
setInterval(()=>{try{pzfChk()}catch(e){console.warn('plazafach',e)}},1030);
setInterval(()=>{try{if(!PZF.F)return;const c=(driving?pcam:cam).position,q=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z],d=p=>Math.hypot(Math.max(91.2-p[0],0,p[0]-93.1),Math.max(26.7-p[1],0,p[1]-28.4));PZF.F.visible=Math.min(d(q),d([c.x,c.z]))<7}catch(e){}},790);
// ---------- fin de plazafach.js
