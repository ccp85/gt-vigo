// ---------- cortinas de luz de El Corte Inglés (corteluces.js)
// La fachada de la Gran Vía en Navidad, según la foto del autor: seis cortinas doradas de miles de LED, de la marquesina al
// remate, separadas por las ranuras oscuras, que centellean; y unos setos altos cuajados de luces cálidas.
// Sin rótulos ni logotipos, como el edificio (corteingles.js). De día se ven apagadas, en dorado mate.
// En la misión «Encendido de luces» empiezan apagadas y se encienden una tras otra al llegar.
// Se montan cuando el edificio ya está hecho, dentro de un grupo que se quita con los demás adornos. ?corteluces=0 las quita.
const CLI={G:null,m:null,t:0,ruta:null,enc:1,te:9,off:/[?&]corteluces=0/.test(location.search)};window.__CLI=CLI;
function cliCrea(objs){if(CLI.m)for(const o of CLI.m.todo)o.geometry.dispose();CLI.m=null;CLI.enc=1;CLI.te=9;if(CLI.off)return;
 const G=CLI.G=new THREE.Group();G.name='corte_luces';G.userData.noLote=true;scene.add(G);objs.push(G)}
function cliTex(){if(CLI.tex)return CLI.tex;let sd=91;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const hoja=(S,f,rep)=>{const c=document.createElement('canvas');c.width=c.height=S;f(c.getContext('2d'),S);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const led=(x,S,n,r,C)=>{for(let i=0;i<n;i++){const a=rn()*S,b=rn()*S,q=r*(.6+rn()*.8);x.fillStyle=C[rn()*C.length|0];for(const dx of[-S,0,S])for(const dy of[-S,0,S])if(Math.abs(a+dx-S/2)<S/2+4&&Math.abs(b+dy-S/2)<S/2+4){x.beginPath();x.arc(a+dx,b+dy,q,0,6.2832);x.fill()}}};
 return CLI.tex={
  // cortina: hilos verticales muy juntos, con puntos dorados de varios tonos
  cor:hoja(512,(x,S)=>{x.fillStyle='#8a5c04';x.fillRect(0,0,S,S);for(let i=0;i<64;i++){x.fillStyle=`rgba(${rn()<.5?'40,24,0':'255,190,40'},${.08+rn()*.16})`;x.fillRect(i*8,0,3+rn()*3,S)}
   led(x,S,3800,2.1,['#c98a08','#e0a010','#b87a04']);led(x,S,2600,1.7,['#ffc526','#ffd24a','#f7b51a']);led(x,S,500,1.5,['#fff0b0','#ffe68a'])}),
  // destellos sueltos sobre negro, para el centelleo
  des:hoja(256,(x,S)=>{x.fillStyle='#000';x.fillRect(0,0,S,S);led(x,S,230,1.5,['#ffd65a','#fff2c0','#ffc020'])}),
  set:hoja(256,(x,S)=>{x.fillStyle='#16280f';x.fillRect(0,0,S,S);led(x,S,2600,3,['#1d3614','#28481b','#122209','#335722'])}),
  lus:hoja(256,(x,S)=>{x.fillStyle='#000';x.fillRect(0,0,S,S);led(x,S,150,3.4,['#5a3a08']);led(x,S,190,1.9,['#ffd070','#ffe6a8','#ffbe48'])})}}
function cliMonta(){const G=CLI.G,T=cliTex(),yV=CIN.suelo,y0=yV+.121,y1=yV+CIN_H-.012,U=CIN_U[0],N=6,LV=CIN_V[1]-CIN_V[0],p=LV/N,an=p*.86,todo=[];
 const yk=k=>CIN.bY&&CIN.bY[k]!=null?CIN.bY[k]+.002:y0; // cada cortina arranca en su escalón de la visera
 const malla=(g,m,n,ro=0)=>{const o=new THREE.Mesh(g,m);o.name='corte_luces_'+n;o.renderOrder=ro;o.userData.noLote=true;o.castShadow=false;G.add(o);todo.push(o);return o};
 const geo=(P,V,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(P.length),3));g.setIndex(I);return g};
 // seis paños; k = 0 en la esquina de Venezuela
 const pano=(sal,mx,my,uv)=>{const P=[],V=[],I=[];for(let k=0;k<N;k++){const c=CIN_V[0]+p*(k+.5),b=P.length/3;for(const[s,h]of[[-1,0],[1,0],[1,1],[-1,1]]){const cv=c+s*(an/2+mx),q=cinP(cinUG(cv)-sal,cv);P.push(q[0],h?y1+my:yk(k),q[1]);V.push(...uv(k,(s+1)/2,h))}I.push(b,b+1,b+2,b,b+2,b+3)}return geo(P,V,I)};
 const H=y1-y0,uv=(k,s,h)=>[k*.37+s,k*.53+h*H/an],bas=o=>new THREE.MeshBasicMaterial(Object.assign({vertexColors:true,side:THREE.DoubleSide,toneMapped:false},o)),sum={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false};
 const cor=malla(pano(.007,0,0,uv),bas({map:T.cor}),'cortina');
 const des=[0,1].map(i=>{const t=T.des.clone();t.needsUpdate=true;return malla(pano(.0085+i*.0008,0,0,uv),bas(Object.assign({map:t},sum)),'destello'+i,3)});
 const hal=malla(pano(.02,p*.35,.05,(k,s,h)=>[s,h]),bas(Object.assign({map:lsuTex('arco')},sum)),'halo',4);
 // ranuras oscuras entre paños y bastidor
 {const L=[];const ANG=CIN_GIRO;const c=(w,h,d,u,v,y)=>{const q=cinP(u-U+cinUG(v),v);const g=pgbCaja(w,h,d,q[0],y,q[1],ANG);L.push(g.index?g.toNonIndexed():g)};
  for(let k=0;k<=N;k++)c(.01,H+.01,k%N?p-an:(p-an)/2,U-.005,CIN_V[0]+p*k+(k?k===N?-(p-an)/4:0:(p-an)/4),(y0+y1)/2);
  c(.011,.005,LV,U-.0055,(CIN_V[0]+CIN_V[1])/2,y1+.002);malla(mergeGeometries(L),new THREE.MeshStandardMaterial({color:0x1c1d20,roughness:.6,metalness:.3}),'marcos')}
 // resplandor dorado en la acera y la calzada
 const sue=(()=>{const P=[],V=[],I=[],nu=6,nv=12;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=cinP(cinUG(CIN_V[0]-.15+j/nv*(LV+.3))+.06-i/nu*.62,CIN_V[0]-.15+j/nv*(LV+.3));let h=lvnSuelo(q[0],q[1]);if(h>yV+.09||h<yV-.25)h=groundMap(q[0],q[1]);P.push(q[0],h+.004,q[1]);V.push(i/nu,j/nv);if(i<nu&&j<nv){const a=i*(nv+1)+j;I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}}
  return malla(geo(P,V,I),bas(Object.assign({map:lsuTex('arco'),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4},sum)),'suelo',2)})();
 // setos altos con luces en la mediana, delante de la fachada (la acera es muy estrecha): el más grande en la punta del cruce
 let lus=null;{const L=[],puestos=[];for(let i=0;i<8;i++){const h=(i?i%2?.1:.115:.13)*(PGV.on?.86:1),r=h*.155,R=r+.004;let q=null;
   // con las pérgolas nuevas, en el parterre del bulevar (el más alto, en la punta de Ecuador); sin ellas, donde quepan
   if(PGV.on){const t=PGV_LUZ[i],e=RAMPA_S.en(t);q=[e[0]-e[3]*.0555,e[1]+e[2]*.0555]}
   for(let e=0;e<.12&&!q;e+=.02)for(let u=-.68;u>-1&&!q;u-=.01){const c=cinP(u,1.22-i*.19-e);if([[0,0],[R,0],[-R,0],[0,R],[0,-R],[R*.7,R*.7],[-R*.7,-R*.7],[R*.7,-R*.7],[-R*.7,R*.7]].every(e=>cell(c[0]+e[0],c[1]+e[1]).t===1)&&!puestos.some(z=>Math.hypot(z[0]-c[0],z[1]-c[1])<.1))q=c}
   if(!q)continue;{
    const g=new THREE.LatheGeometry([[0,.004],[r*.8,.004],[r,.2*h],[r*.98,.6*h],[r*.8,.84*h],[r*.45,.96*h],[0,h]].map(a=>new THREE.Vector2(a[0],a[1])),14);const w=g.attributes.uv;for(let i=0;i<w.count;i++)w.setXY(i,w.getX(i)*2,g.attributes.position.getY(i)/(r*3.14));g.translate(q[0],lvnSuelo(q[0],q[1]),q[1]);L.push(g);puestos.push(q)}}
  CLI.setos=puestos;if(L.length){lus=malla(mergeGeometries(L),new THREE.MeshStandardMaterial({map:T.set,roughness:.95,emissive:0xffffff,emissiveMap:T.lus,emissiveIntensity:0}),'setos');lus.castShadow=true}}
 CLI.m={cor,des,hal,sue,lus,todo,N};CLI.c=cinP(U,(CIN_V[0]+CIN_V[1])/2);CLI.tp=0;CLI.fase=[0,.5]}
function cliTick(dt){if(!CLI.G||!CLI.G.parent)return;if(!CLI.m){if(!CIN.G||CIN.suelo==null||CLI.err)return;try{cliMonta()}catch(e){CLI.err=String(e);console.error('corteluces',e);return}}
 const M=CLI.m;CLI.t+=dt;const d=Math.hypot(P.x-CLI.c[0],P.y-CLI.c[1]);
 if(LUZ.on){if(CLI.ruta!==LUZ.ruta){CLI.ruta=LUZ.ruta;CLI.enc=0;CLI.te=0}
  if(!CLI.enc&&(d<.75||LUZ.arcos.some(b=>b.lit&&Math.hypot(CLI.c[0]-b.x,CLI.c[1]-b.y)<.6))){CLI.enc=1;CLI.te=0}}
 else if(!CLI.enc){CLI.enc=1;CLI.te=0}
 if(CLI.enc)CLI.te+=dt;if((CLI.tp-=dt)>0)return;const dd=.06-CLI.tp;CLI.tp=.06;if(d>16){CLI.tp=.4}
 const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0,noc=Math.max(nf,LUZ.noche?1:0),lej=1-THREE.MathUtils.smoothstep(d,8,16),pon=(o,k,v)=>{const c=o.geometry.attributes.color;for(let q=k*4;q<k*4+4;q++)c.setXYZ(q,v[0],v[1],v[2])};
 // destellos: dos capas que se cruzan y, al apagarse, saltan a otro sitio
 const f=CLI.fase.map((a,i)=>{let b=a+dd*1.5;if(b>=1){b-=1;M.des[i].material.map.offset.set(Math.random(),Math.random())}CLI.fase[i]=b;return Math.sin(b*Math.PI)});let tot=0;
 for(let k=0;k<M.N;k++){const te=CLI.te-k*.22,on=!CLI.enc||te<0?0:te<.4?(Math.sin(te*50)>0?.9:.2):1,b=on*(1+.05*Math.sin(CLI.t*1.7+k*1.3)),v=(.1+.32*(1-noc))+b*(1.0*noc+.3*(1-noc));tot+=b;
  pon(M.cor,k,[v,v,v]);for(let i=0;i<2;i++){const e=f[i]*b*(.25+.95*noc);pon(M.des[i],k,[e,e,e])}const h=b*noc*lej*.2;pon(M.hal,k,[h,h*.68,h*.16])}
 for(const o of[M.cor,...M.des,M.hal])o.geometry.attributes.color.needsUpdate=true;
 {const c=M.sue.geometry.attributes.color,h=tot/M.N*noc*lej*.5;for(let i=0;i<c.count;i++)c.setXYZ(i,h,h*.66,h*.2);c.needsUpdate=true}M.hal.visible=M.sue.visible=noc>.02;
 if(M.lus)M.lus.material.emissiveIntensity=tot/M.N*(.25+1.5*noc)}
// ---------- fin de corteluces.js
