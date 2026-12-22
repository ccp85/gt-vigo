// ---------- Arredores do Monte do Castro (arredor.js)
// El barrio que rodea el monte: Romil, Paseo do Cronista, Atalaia, Feliciano Rolán, Amor Ruibal, San Amaro y Manuel Olivié, y la Avenida das
// Camelias, con Street View (mayo de 2026), la ortofoto del IGN y OpenStreetMap de referencia (geometría y dibujos propios). Era una explanada
// blanca con bloques grises sueltos; ahora:
//  1) SUELO por parcelas (acSuelo, copia de bzSuelo; arredor_suelo.png): césped, matorral y solado, con muros de granito, sebes, portales,
//     parras, arbustos y postes de la luz (arredor_jardin.json, con las piezas de bouzas.js) y árboles donde hay copas.
//  2) CASAS (~460 volúmenes) sobre la planta del catastro y mirando a su calle: el tejado (teja, pizarra o cubierta plana) es el de la
//     ortofoto; paredes blancas, crema, de granito, salmón o grises, con zócalo, porche, balcón, chimenea y buhardilla. Piscinas y pistas.
//  3) SINGULARES: Igrexa da Soidade (sillería, pilastras y frontón) e IES do Castro (alas blancas de cubierta clara y pabellón rojo).
//  4) CAMELIAS: fachadas con el motor de granviafach.js (ADC_S), carril bici verde junto a la acera oeste, parterres con seto, farolas
//     fernandinas de cuatro faroles y bancos.
// Datos: herramientas/arredor_hornear.py. No toca el monte (castro1-4.js) ni la parcela del chalet. ?arredor=0 lo quita; estado en window.__ADC.
const ADC={err:null,D:null,J:null,G:null,GS:[],mm:new WeakSet(),oc:new WeakSet(),casas:0,quit:0};window.__ADC=ADC;
try{if(new URLSearchParams(location.search).get('arredor')==='0')window.__ADC_OFF=true}catch(e){}
const ADC_CAJA=[80,21,91.6,36];
const ADC_S=[{id:'CAM',b:[80.0,22.6,85.6,34.6],arb:-1,L:[[85.2,22.901],[84.938,23.077],[84.619,23.323],[84.345,23.563],[84.095,23.817],[83.459,24.645],[83.173,25.142],[82.989,25.514],[82.848,25.895],[82.111,28.452],[81.958,29.035],[81.796,29.475],[80.869,32.601],[80.806,33.126],[80.828,33.55],[80.942,34.027],[81.04,34.252]],
  E:[[8.15,8.37,'blancobal'],[8.85,9.43,'terrgris2'],[10.65,10.91,'grisazul'],[11.01,11.13,'granbal'],[11.15,11.71,'ladocre'],[11.87,12.15,'blancopil']],
  O:[[2.61,3.15,'blancoliso'],[3.17,3.41,'grisesq'],[3.47,4.03,'terrgris2'],[4.05,4.37,'naranja'],[4.53,4.79,'terrtost'],[5.11,5.39,'granart'],[5.47,5.65,'blancop'],[5.93,6.29,'granbal'],[6.37,6.53,'granviejo'],[6.71,7.27,'blancoliso'],[7.29,7.59,'ladbandas'],[7.97,8.23,'beigeesq'],[8.51,8.69,'bandas135'],[8.97,9.49,'blancoterr'],[9.61,9.89,'blancogal'],[10.01,10.43,'ladbandas'],[10.89,11.07,'grisven'],[11.17,11.63,'beige'],[11.65,11.81,'mirbeige'],[12.03,12.23,'grisesq']]}];
if(!window.__ADC_OFF){try{GVF_S.push(...ADC_S)}catch(e){ADC.err='fachadas '+e}}
/*__ACSUELO__*/
const adcDen=(P,x,z)=>{let c=false;for(let i=0,n=P.length/2,j=n-1;i<n;j=i++){const a=P[2*i],b=P[2*i+1],d=P[2*j],e=P[2*j+1];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
function adcChk(){if(window.__ADC_OFF||!MAPA||!MI)return;const C=ADC_CAJA,px=driving?P.x:ctl.target.x,pz=driving?P.y:ctl.target.z,d=Math.hypot(Math.max(C[0]-px,0,px-C[2]),Math.max(C[1]-pz,0,pz-C[3]));
 for(const g of ADC.GS)g.visible=d<16;ADC.cerca=d<=7;if(d>7)return;
 if(!ADC.carga)ADC.carga=Promise.all(['arredor_datos.json','arredor_jardin.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}))).then(([a,b])=>{ADC.D=a;ADC.J=b;adcIndice()}).catch(e=>{ADC.carga=null;console.warn('arredor json',e)});
 if(!ADC.D)return;ADC.t=(ADC.t||0)+1;
 if(!ADC.G||ADC.t%4===0)for(const q of ZROOTS){const r=q.root;if(!r||!r.parent||!/^(puerto|centro|oeste|sur)$/.test(r.name))continue;
  r.traverse(o=>{if(!o.isMesh||o.userData.trozo||ADC.mm.has(o)||!/^(tierra|aceras)/.test(o.name))return;ADC.mm.add(o);
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<C[0]||b.min.x>C[2]||b.max.z<C[1]||b.min.z>C[3])return;
   const real=o.userData.__trozosListos&&o.userData.materialReal?o.userData.materialReal:o.material;for(const m of[].concat(real))try{acSuelo(m,ADC.J,'arredor')}catch(e){ADC.err='suelo '+e}});
  if(!ADC.oc.has(r)){let hay=false;r.traverse(o=>{if(/^edificios/.test(o.name))hay=true});if(hay){ADC.oc.add(r);try{adcOculta(r)}catch(e){ADC.err='oculta '+e}}}}
 if(!ADC.G&&!ADC.haz){if(!['puerto','centro'].every(n=>ZROOTS.some(q=>q.root&&q.root.parent&&q.root.name===n))){ADC.esp=(ADC.esp||0)+1;if(ADC.esp<40)return}
  if([[82.21,31.4],[84.92,32.89],[87.34,33.0],[89.49,28.26]].some(p=>sueloRap(p[0],p[1])==null)&&(ADC.es2=(ADC.es2||0)+1)<30)return;
  ADC.haz=1;setTimeout(()=>adcCrea(ADC.D,ADC.J).catch(e=>{ADC.err=String(e)+' '+String(e.stack).slice(0,600);console.warn('arredor',e)}),300)}}
setInterval(()=>{try{adcChk()}catch(e){ADC.err=String(e)}},1200);
// los contornos que se quitan, por celdas de medio punto
function adcIndice(){const I=ADC.I=new Map();ADC.Q=ADC.D.quita.map(q=>{let cx=0,cz=0,x0=9e9,z0=9e9,x1=-9e9,z1=-9e9;const n=q.length/2;for(let i=0;i<n;i++){cx+=q[2*i]/n;cz+=q[2*i+1]/n}
  const e=q.map((v,i)=>{const c=i%2?cz:cx,l=Math.hypot(q[i-(i%2)]-cx,q[i-(i%2)+1]-cz)||1;return v+(v-c)/l*.012});for(let i=0;i<n;i++){x0=Math.min(x0,e[2*i]);x1=Math.max(x1,e[2*i]);z0=Math.min(z0,e[2*i+1]);z1=Math.max(z1,e[2*i+1])}return{e,b:[x0,z0,x1,z1]}});
 ADC.Q.forEach((q,k)=>{for(let i=Math.floor(q.b[0]*2);i<=Math.floor(q.b[2]*2);i++)for(let j=Math.floor(q.b[1]*2);j<=Math.floor(q.b[3]*2);j++){const c=i+','+j;if(!I.has(c))I.set(c,[]);I.get(c).push(k)}})}
const adcEn=(x,z)=>{const L=ADC.I.get(Math.floor(x*2)+','+Math.floor(z*2));if(!L)return null;for(const k of L){const q=ADC.Q[k];if(x>q.b[0]&&x<q.b[2]&&z>q.b[1]&&z<q.b[3]&&adcDen(q.e,x,z))return q}return null};
function adcOculta(root){ADC.quit+=savQuita(root,/^(edificios|tejado|zocalo|faldon|piezas)/,ADC_CAJA,v=>{const q=adcEn((v[0].x+v[1].x+v[2].x)/3,(v[0].z+v[1].z+v[2].z)/3);if(!q)return false;const b=q.b;return v.every(p=>p.x>b[0]-.03&&p.x<b[2]+.03&&p.z>b[1]-.03&&p.z<b[3]+.03)});
 const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
 root.traverse(o=>{if(!o.isInstancedMesh||/arbol|copa|tronco|farola|semaf|coche/.test(o.name)||o.userData.arrB)return;let c=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);if(adcEn(W4.elements[12],W4.elements[14])){o.setMatrixAt(i,Z4);c++}}if(c)o.instanceMatrix.needsUpdate=true})}
async function adcCrea(D,JD){const LT=!!window.LITE,t0=performance.now(),PL=.075,BAY=.0417,resp=()=>new Promise(r=>setTimeout(r,0));let tk=performance.now();const cede=async()=>{if(performance.now()-tk>(window.__PCA&&__PCA.on?110:10)){await resp();tk=performance.now()}};
 const H=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)};let sd=53;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const G=ADC.G=new THREE.Group();G.name='arredor';scene.add(G);ADC.GS.push(G);
 // ---- muros, sebes, portales, parras, arbustos y postes: las piezas de bouzas.js
 try{const r=new THREE.Group(),pz={id:'arredor'};bzCrea(r,JD,pz);if(pz.G){r.remove(pz.G);pz.G.traverse(o=>{o.userData.noLote=true});G.add(pz.G)}}catch(e){ADC.err='jardín '+e}
 await resp();{const ES=['eu','pi','fr','ma','ab'];let n=0;D.arb.forEach(([x,z,y,e,r,h],i)=>{if(LT&&i%3)return;if(arbPon(x,y-.004,z,r,h,ES[e]))n++});ADC.arb=n}
 // ================= texturas y materiales =================
 const tx=(f,w=128,h=128)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},
  MT=(o,r=.88)=>new THREE.MeshStandardMaterial(Object.assign({roughness:r},typeof o==='number'?{color:o}:o)),MM=(f,w,h,r)=>MT({map:tx(f,w,h)},r),R=(x,c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},
  gra=(x,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=rn()<.5?`rgba(0,0,0,${a*rn()})`:`rgba(255,255,255,${a*rn()})`;x.fillRect(rn()*128,rn()*128,1.6,1.6)}},
  sill=(x,cs,fh,ju)=>{for(let y=0,k=0;y<128;y+=fh,k++)for(let u=-(k%2)*fh;u<128;){const l=fh*(1.4+rn()*1.2);R(x,cs[(rn()*cs.length)|0],u,y,l,fh);R(x,ju,u,y,1.2,fh);R(x,ju,u,y,l,1.2);u+=l}gra(x,2200,.12)},
  ven=(x,a,b,w,h,ma,pe=0,n=2)=>{R(x,ma,a-3,b-3,w+6,h+6);const g=x.createLinearGradient(0,b,0,b+h);g.addColorStop(0,'#6d8593');g.addColorStop(.45,'#33434d');g.addColorStop(1,'#27323a');x.fillStyle=g;x.fillRect(a,b,w,h);x.fillStyle=ma;for(let i=1;i<n;i++)x.fillRect(a+w*i/n-1.5,b,3,h);
   if(pe){R(x,'#e4e0d5',a,b,w,h*pe);for(let y=b;y<b+h*pe;y+=5)R(x,'rgba(0,0,0,.14)',a,y,w,1.2)}},
  GRC=['#a9a08f','#9d9484','#b4ab99','#958c7c'],JU='rgba(55,48,38,.38)';
 // una crujía de 3 m por una planta; el segundo material es la pared lisa del mismo tono
 const liso=c=>MM(x=>{R(x,c,0,0,128,128);gra(x,900,.05);for(let i=0;i<5;i++)R(x,'rgba(70,64,50,.05)',rn()*128,0,2+rn()*7,128)}),
  par=(c,rec,ma,pe,W=48)=>[MM(x=>{R(x,c,0,0,128,128);gra(x,900,.05);if(rec)R(x,rec,58-W/2,28,W+12,72);ven(x,64-W/2,34,W,58,ma,pe);R(x,'rgba(0,0,0,.16)',56-W/2,100,W+16,3)}),liso(c)],
  GRL=MM(x=>sill(x,GRC,21,JU));
 const EST=[par('#efede6','#b0a898','#f7f6f1',.3),par('#f0eee8',null,'#5a4334',.35),par('#e9dcbf','#c3ae88','#f4f0e4',.4),par('#cc9878','#eadfcd','#f6f2e8',.3),
  [MM(x=>{sill(x,GRC,21,JU);R(x,'#c3bbaa',34,28,60,74);ven(x,40,34,48,60,'#efeade',.3)}),GRL],par('#c9c6be',null,'#3d4145',.15,64),par('#ddc9b0','#a99c86','#f3efe6',.35),
  [MM(x=>{R(x,'#f1f1ee',0,0,128,128);ven(x,10,26,108,80,'#3b3f43',.12,3);R(x,'rgba(0,0,0,.10)',0,120,128,8)},128,128,.7),liso('#f1f1ee')],
  [MM(x=>{R(x,'#a9aaa8',0,0,128,128);for(let i=0;i<128;i+=32)R(x,'rgba(40,40,40,.18)',i,0,1.5,128);ven(x,10,30,108,68,'#2f3336',.1,3)},128,128,.7),liso('#a9aaa8')]],
  tejas=(a,b,c)=>MM(x=>{R(x,a,0,0,128,128);for(let i=0;i<128;i+=16){const g=x.createLinearGradient(i,0,i+16,0);g.addColorStop(0,b);g.addColorStop(.5,c);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(i,0,16,128)}for(let y=0;y<128;y+=16)R(x,'rgba(45,18,8,.38)',0,y,128,2);for(let i=0;i<60;i++)R(x,rn()<.5?'rgba(255,210,170,.13)':'rgba(40,30,20,.18)',(rn()*8|0)*16,(rn()*8|0)*16,16,16);gra(x,1400,.12)}),
  TEJ=[tejas('#a84f32','#7a3a25','#bd6b4a'),tejas('#9a5a42','#6d3d2c','#ad7257'),tejas('#8d4937','#5f2f23','#a15f4a')],
  PIZ=MM(x=>{for(let y=0;y<128;y+=8)for(let u=-(y/8%2)*5;u<128;u+=10){const v=66+rn()*26|0;R(x,`rgb(${v},${v+5},${v+11})`,u,y,10,8);R(x,'rgba(0,0,0,.35)',u,y+7,10,1);R(x,'rgba(0,0,0,.22)',u,y,1,8)}}),
  BLA=MT(0xefede6,.75),GRI=MM(x=>{R(x,'#9b9992',0,0,128,128);gra(x,5000,.2)}),PIE=MT(0xb5ab99),OSC=MT(0x2b2f33,.6),MAD=MT(0x5e3f2a,.8),HIE=MT({color:0x24292c,roughness:.5,metalness:.45}),GRA=MM(x=>sill(x,GRC,32,JU)),
  VID=MM(x=>{ven(x,0,0,128,128,'#d5d8d8',0,3)},128,128,.25),BAR=MT({color:0xbfd4d6,transparent:true,opacity:.4,roughness:.1,depthWrite:false,side:THREE.DoubleSide}),SET=arbSeto(MT(0x3f6a2e,1)),SE2=arbSeto(MT(0x7a4a55,1)),SE3=arbSeto(MT(0x62803a,1));
 // ================= piezas =================
 let PARTS=new Map(),CH=[];const add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)},caja=(m,w,h,d,x,y,z,r=0)=>add(m,pgbCaja(w,h,d,x,y,z,r)),cil=(m,a,b,h,x,y,z,n=8)=>add(m,pgbCil(a,b,h,x,y,z,n));
 const ed=(q,i)=>{const a=q[i],b=q[(i+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1e-6;return{a,b,L,ux:dx/L,uz:dz/L,nx:dz/L,nz:-dx/L}},
  off=(q,d)=>q.map((p,i)=>{const e=ed(q,(i+q.length-1)%q.length),f=ed(q,i),k=d/Math.max(.35,1+e.nx*f.nx+e.nz*f.nz);return[p[0]+(e.nx+f.nx)*k,p[1]+(e.nz+f.nz)*k]}),
  en=(e,f,d=0)=>[e.a[0]+e.ux*e.L*f+e.nx*d,e.a[1]+e.uz*e.L*f+e.nz*d],gi=e=>Math.atan2(-e.uz,e.ux);
 // triángulos sueltos con su uv; n: hacia dónde miran
 const tri=(m,L,n)=>{const p=[],u=[];for(const t of L){const[a,b,c]=t,U=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],V=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];for(const q of N[0]*n[0]+N[1]*n[1]+N[2]*n[2]<0?[a,c,b]:[a,b,c]){p.push(q[0],q[1],q[2]);u.push(q[3],q[4])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();add(m,g)};
 const lien=(a,b,y0,y1,U,V,m,nx,nz)=>tri(m,[[[a[0],y0,a[1],0,0],[b[0],y0,b[1],U,0],[b[0],y1,b[1],U,V]],[[a[0],y0,a[1],0,0],[b[0],y1,b[1],U,V],[a[0],y1,a[1],0,V]]],[nx,0,nz]),
  muros=(q,y0,y1,m,pl=1,ml=null)=>{for(let i=0;i<q.length;i++){const e=ed(q,i);if(e.L<.003)continue;const c=e.L<BAY*.62;lien(e.a,e.b,y0,y1,c?e.L/BAY:Math.max(1,Math.round(e.L/BAY)),pl,c&&ml?ml:m,e.nx,e.nz)}},
  tapa=(q,y,m)=>{const g=pgbTapa(q,y);{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[2*i]=p.getX(i)/.06;u[2*i+1]=p.getZ(i)/.06}g.setAttribute('uv',new THREE.BufferAttribute(u,2))}add(m,g)},
  losa=(q,y0,y1,m)=>{muros(q,y0,y1,m);tapa(q,y1,m);const o=pgbTapa(q,y0),p=o.index?o.toNonIndexed():o,a=p.attributes.position.array;for(let i=0;i<a.length;i+=9)for(let k=0;k<3;k++){const t=a[i+3+k];a[i+3+k]=a[i+6+k];a[i+6+k]=t}p.computeVertexNormals();add(m,p)},
  // tejado sobre un rectángulo: a cuatro aguas o a dos con hastial (d2 = material del hastial)
  aguas=(q,y,h,al,m,d2=null)=>{const o=off(q,al),l0=ed(o,0).L,l1=ed(o,1).L,w=l0>=l1?o:[o[1],o[2],o[3],o[0]],S=Math.min(l0,l1),La=Math.max(l0,l1),mi=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],i0=mi(w[0],w[3],.5),i1=mi(w[1],w[2],.5),k=d2?0:Math.min(.5,S*.5/La),r0=mi(i0,i1,k),r1=mi(i0,i1,1-k),
    ux=(w[1][0]-w[0][0])/La,uz=(w[1][1]-w[0][1])/La,u=(p,b)=>((b?(p[0]-w[0][0])*-uz+(p[1]-w[0][1])*ux:(p[0]-w[0][0])*ux+(p[1]-w[0][1])*uz))/.05,A=(p,b=0)=>[p[0],y,p[1],u(p,b),0],B=(p,b=0)=>[p[0],y+h,p[1],u(p,b),S/.1],up=[0,1,0];
    tri(m,[[A(w[0]),B(r0),B(r1)],[A(w[0]),B(r1),A(w[1])],[A(w[2]),B(r1),B(r0)],[A(w[2]),B(r0),A(w[3])]],up);
    if(d2){for(const[a,b,r,s]of[[w[1],w[2],r1,1],[w[3],w[0],r0,-1]])tri(d2,[[[a[0]-ux*s*al,y,a[1]-uz*s*al,0,0],[b[0]-ux*s*al,y,b[1]-uz*s*al,S/BAY,0],[r[0]-ux*s*al,y+h*.96,r[1]-uz*s*al,S/BAY/2,h/PL]]],[ux*s,0,uz*s])}
    else tri(m,[[A(w[1],1),B(r1,1),A(w[2],1)],[A(w[3],1),B(r0,1),A(w[0],1)]],up)};
 const cierra=nom=>{const g=new THREE.Group();g.name=nom;for(const[m,gs]of PARTS)for(const q of gs)if(m.map&&!q.attributes.uv){const p=q.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[2*i]=(p.getX(i)+p.getZ(i))/.06;u[2*i+1]=p.getY(i)/.06}q.setAttribute('uv',new THREE.BufferAttribute(u,2))}
  pgbJunta(g,PARTS);PARTS=new Map();if(CH.length){const q=mergeGeometries(CH.map(q=>{q=q.index?q.toNonIndexed():q;for(const k of['uv','uv1'])if(q.attributes[k])q.deleteAttribute(k);return q})),o=new THREE.Mesh(q,new THREE.MeshBasicMaterial());CH=[];o.visible=false;o.name='arredor_choque';g.add(o);o.updateMatrixWorld(true);try{colaBVH(o,false)}catch(e){}}
  g.traverse(o=>{o.userData.noLote=true});scene.add(g);g.updateMatrixWorld(true);ADC.GS.push(g);return g};
 // ================= casas =================
 const casa=([cx,cz,a,w,l,yb,yt,nf,fr,an,te])=>{const c=Math.cos(a),s=Math.sin(a),q0=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[cx+u*w/2*c-v*l/2*s,cz+u*w/2*s+v*l/2*c]),q=[0,1,2,3].map(k=>q0[(fr+k)%4]),h=k=>H(cx,cz,k),f=ed(q,0),L=f.L,Dd=ed(q,1).L,r=gi(f),S=Math.min(L,Dd),b=yb-.02,y=yt+.003;
  // la pared se elige por manzana y casa: las piezas de una misma casa salen parecidas
  const hz=H(Math.floor(cx*5.3),Math.floor(cz*5.3),2);let st=te===2&&(nf===1||h(9)<.55)?(hz<.6?7:hz<.8?5:8):hz<.27?0:hz<.45?1:hz<.6?2:hz<.67?3:hz<.86?4:6;const[mv,ml]=EST[st],TE=te===1||te===2?PIZ:TEJ[(h(1)*3)|0];
  let n=nf;const ye=y+PL*n*(an?.82:1);muros(off(q,.0014),b,y+.007,GRA);muros(q,y+.007,ye,an?ml:mv,n,ml);CH.push(pgbPrisma(q,b,ye));
  if(an){const pd=en(f,.5,.001);caja(OSC,Math.min(.03,L*.6),.045,.002,pd[0],y+.026,pd[1],r);if(te===2||h(3)<.4){losa(off(q,.004),ye-.002,ye+.004,BLA)}else aguas(q,ye,S*.22,.008,TE,ml);return}
  // puerta
  const fp=.5+(h(3)-.5)*.36,pd=en(f,fp,.0012);caja(PIE,.021,.059,.0016,pd[0],y+.0295,pd[1],r);caja(h(4)<.5?MAD:HIE,.0155,.053,.003,pd[0],y+.0265,pd[1],r);
  const plano=te===2&&(st===5||st===7||st===8);
  if(plano){muros(off(q,.003),ye-.004,ye+.014,ml);muros(off(q,-.002).slice().reverse(),ye+.002,ye+.014,ml);tapa(off(q,.003),ye+.002,GRI);if(!LT){const p=en(f,.3+.4*h(5),-Dd*.45);caja(BLA,.022,.02,.018,p[0],ye+.012,p[1],r)}
   const m=en(f,.5,.016);caja(ml,L*.7,.005,.032,m[0],y+PL*.9,m[1],r);if(n>1){const t=en(f,.5,.031);caja(BAR,L*.7,.024,.0012,t[0],y+PL*.9+.015,t[1],r)}}
  else{const al=S>.07?.015:.009,hh=S*(.24+.08*h(6)),dos=h(7)<.3;losa(off(q,al-.001),ye-.003,ye+.0015,BLA);aguas(q,ye+.002,hh,al,TE,dos?ml:null);
   {const p=en(f,.22+.5*h(8),-Dd*.4);caja(st===4?GRA:ml,.011,hh+.022,.011,p[0],ye+hh*.5+.011,p[1],r);caja(TE,.015,.003,.015,p[0],ye+hh+.0225,p[1],r)}
   if(n>1&&S>.1&&h(9)<.3&&!dos){for(const u of L>.15?[.32,.68]:[.5]){const p=en(f,u,-S*.15);caja(ml,.03,.028,.03,p[0],ye+.016,p[1],r);const v=en(f,u,-S*.15+.0155);caja(VID,.022,.018,.0015,v[0],ye+.018,v[1],r);caja(TE,.037,.0035,.038,p[0],ye+.031,p[1],r)}}
   if(L>.07&&h(5)<.6){const wp=L*(.45+.4*h(6)),d=.034,s0=Math.max(.02,Math.min(1-wp/L-.02,fp-wp/L/2)),yp=y+PL*.84,m=(d2)=>en(f,s0+wp/L/2,d2),A=en(f,s0,0),B=en(f,s0+wp/L,0),C=en(f,s0+wp/L,d+.008),E=en(f,s0,d+.008),U=wp/.05;
    tri(TE,[[[A[0],yp+.014,A[1],0,.7],[E[0],yp,E[1],0,0],[C[0],yp,C[1],U,0]],[[A[0],yp+.014,A[1],0,.7],[C[0],yp,C[1],U,0],[B[0],yp+.014,B[1],U,.7]]],[0,1,0]);const z=m(d);caja(st===4?GRA:PIE,wp,.006,.005,z[0],yp-.004,z[1],r);
    const nc=Math.max(2,Math.round(wp/.045)+1);for(let k=0;k<nc;k++){const p=en(f,s0+wp/L*(.03+.94*k/(nc-1)),d);cil(PIE,.0021,.0026,yp-y+.028,p[0],(yp+y-.03)/2,p[1],LT?5:7)}const o=m(d/2);caja(GRA,wp,.03,d+.006,o[0],y-.0115,o[1],r)}
   else if(n>1){const wb=Math.min(L*.62,.1),p=en(f,.5,.012),z=en(f,.5,.0235);caja(PIE,wb,.004,.024,p[0],y+PL+.001,p[1],r);if(h(6)<.6){const nb=LT?6:Math.round(wb/.0055);for(let k=0;k<=nb;k++){const v=en(f,.5+(k/nb-.5)*wb/L,.0235);caja(HIE,.0008,.021,.0008,v[0],y+PL+.013,v[1],r)}}else caja(ml,wb,.018,.002,z[0],y+PL+.011,z[1],r);caja(HIE,wb,.0016,.0022,z[0],y+PL+.0245,z[1],r)}}
  // paños de esquina: impostas entre plantas
  if(n>1&&!plano&&(st===0||st===2||st===3||st===6))for(let k=1;k<n;k++)muros(off(q,.0018),y+PL*k-.003,y+PL*k+.002,PIE)};
 const TR=new Map();for(const c of D.casas){const k=Math.floor(c[0]/3)+','+Math.floor(c[1]/3);if(!TR.has(k))TR.set(k,[]);TR.get(k).push(c)}
 for(const[k,L]of TR){for(const c of L){try{casa(c);ADC.casas++}catch(e){ADC.err='casa '+c+' '+e}await cede()}cierra('arredor_casas_'+k);await resp();tk=performance.now()}
 // ================= Igrexa da Soidade: caja de sillería con pilastras, ventanas altas, cornisa y frontón =================
 if(D.soidade){let q=D.soidade.map(p=>p.slice());{let A=0;for(let i=0;i<4;i++){const[a,b]=q[i],[c,d]=q[(i+1)%4];A+=a*d-c*b}if(A<0)q.reverse()}if(ed(q,0).L<ed(q,1).L)q=[q[1],q[2],q[3],q[0]];
  let y=-9,b=9;for(const p of q){const v=pgbAlto(p[0],p[1]);y=Math.max(y,v);b=Math.min(b,v)}y=Math.min(y,b+.05)+.004;const y1=y+.2;b-=.02;muros(off(q,.004),b,y+.018,GRA);muros(q,y+.018,y1,GRL,2.4);
  for(const i of[0,2]){const e=ed(q,i),r=gi(e),n=6;for(let k=0;k<=n;k++){const p=en(e,.015+.97*k/n,.003);caja(GRL,.013,y1-y,.006,p[0],(y+y1)/2,p[1],r);caja(PIE,.017,.008,.009,p[0],y1-.004,p[1],r);if(k<n){const v=en(e,.015+.97*(k+.5)/n,.0008);caja(PIE,.024,.108,.002,v[0],y+.112,v[1],r);caja(VID,.017,.098,.003,v[0],y+.112,v[1],r)}}}
  for(const i of[1,3]){const e=ed(q,i),r=gi(e);for(const f of[.03,.27,.73,.97]){const p=en(e,f,.003);caja(GRL,.014,y1-y,.006,p[0],(y+y1)/2,p[1],r)}
   if(i===1){const p=en(e,.5,.0015),v=en(e,.5,.004);caja(PIE,.052,.1,.004,p[0],y+.05,p[1],r);caja(MAD,.04,.086,.004,v[0],y+.043,v[1],r);const o=en(e,.5,.002);caja(PIE,.012,.04,.003,o[0],y+.15,o[1],r);caja(PIE,.032,.01,.0032,o[0],y+.157,o[1],r);for(let k=0;k<4;k++){const g=en(e,.5,.012+.009*k);caja(GRA,.11,.03,.02,g[0],y-.012-.006*k,g[1],r)}}
   else{const v=en(e,.5,.001);caja(PIE,.05,.09,.002,v[0],y+.12,v[1],r);caja(VID,.04,.08,.003,v[0],y+.12,v[1],r)}}
  losa(off(q,.009),y1,y1+.012,PIE);aguas(q,y1+.012,.055,.012,TEJ[1],GRL);const e=ed(q,1),c=en(e,.5,-.006);caja(PIE,.004,.034,.004,c[0],y1+.08,c[1]);caja(PIE,.018,.004,.004,c[0],y1+.085,c[1],gi(e));CH.push(pgbPrisma(q,b,y1));ADC.igrexa=[q[0][0],y,q[0][1]]}
 // ================= IES do Castro =================
 {const BLC=MM(x=>{R(x,'#eceae4',0,0,128,128);ven(x,4,34,120,56,'#c9ccd0',.2,4);R(x,'#c8c2b4',0,104,128,6);gra(x,700,.05)}),CUB=MM(x=>{R(x,'#d3d6d8',0,0,128,128);for(let i=0;i<128;i+=16)R(x,'rgba(60,70,80,.22)',i,0,2,128)},128,128,.55),ROJ=MM(x=>{R(x,'#a5584d',0,0,128,128);for(let i=0;i<128;i+=16)R(x,'rgba(50,20,15,.3)',i,0,2,128)});
  D.ies.forEach((P,k)=>{let q=P.slice();if(q.length>3&&Math.hypot(q[0][0]-q[q.length-1][0],q[0][1]-q[q.length-1][1])<.002)q.pop();let A=0;for(let i=0;i<q.length;i++){const[a,b]=q[i],[c,d]=q[(i+1)%q.length];A+=a*d-c*b}if(A<0)q.reverse();
   let y=-9,b=9;for(const p of q){const v=pgbAlto(p[0],p[1]);y=Math.max(y,v);b=Math.min(b,v)}y=Math.min(y,b+.06)+.004;const n=k===0?3:k===1?2:1,y1=y+PL*n;muros(off(q,.0014),b-.02,y+.007,GRA);muros(q,y+.007,y1,k===1?EST[2][1]:BLC,n);if(k===1)for(let i=0;i<q.length;i++){const e=ed(q,i),v=en(e,.5,.001);caja(VID,e.L*.86,.035,.002,v[0],y1-.03,v[1],gi(e))}
   losa(off(q,.01),y1,y1+.009,k===1?PIE:BLA);tapa(off(q,.008),y1+.0095,k===1?ROJ:CUB);CH.push(pgbPrisma(q,b-.02,y1))});ADC.ies=D.ies.length}
 // ================= piscinas y pistas =================
 const manta=(q,dy,mat,nom)=>{// cuadrilátero que sigue el terreno
  const n=10,p=[],u=[],V=(i,j)=>{const s=i/n,t=j/n,x=(q[0][0]*(1-s)+q[1][0]*s)*(1-t)+(q[3][0]*(1-s)+q[2][0]*s)*t,z=(q[0][1]*(1-s)+q[1][1]*s)*(1-t)+(q[3][1]*(1-s)+q[2][1]*s)*t;return[x,pgbAlto(x,z)+dy,z,s,t]};const K=[];for(let i=0;i<=n;i++){K.push([]);for(let j=0;j<=n;j++)K[i].push(V(i,j))}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(const t of[[K[i][j],K[i+1][j],K[i+1][j+1]],[K[i][j],K[i+1][j+1],K[i][j+1]]]){const[a,b,c]=t,N=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);for(const v of N>0?[a,b,c]:[a,c,b]){p.push(v[0],v[1],v[2]);u.push(v[3],v[4])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();const o=new THREE.Mesh(g,mat);o.name=nom;o.receiveShadow=true;o.userData.noLote=true;G.add(o);return o};
 for(const P of D.pistas){const q=[0,1,2,3].map(i=>[P[1+2*i],P[2+2*i]]),dep=P[0],col=/basket/.test(dep)?'#7f9fb0':/boules/.test(dep)?'#c9b896':/tennis/.test(dep)?'#b56a4c':/soccer/.test(dep)?'#a1615a':'#8a8580',la=ed(q,0).L,lb=ed(q,1).L,W=256,Hh=Math.round(256*lb/la);
  const t=tx((x,w,h)=>{R(x,col,0,0,w,h);if(/basket/.test(dep))for(let i=0;i<9;i++)R(x,['#c9805e','#5f8fae','#d8cfc0','#6fa08f'][i%4],rn()*w*.8,rn()*h*.8,w*.16,h*.18);x.strokeStyle='rgba(245,243,235,.9)';x.lineWidth=2.5;if(!/boules/.test(dep)){const m=9;x.strokeRect(m,m,w-2*m,h-2*m);x.beginPath();if(la>lb){x.moveTo(w/2,m);x.lineTo(w/2,h-m)}else{x.moveTo(m,h/2);x.lineTo(w-m,h/2)}x.stroke();if(!/tennis/.test(dep)){x.beginPath();x.arc(w/2,h/2,Math.min(w,h)*.14,0,7);x.stroke();for(const s of[0,1]){x.beginPath();la>lb?x.arc(s?w-m:m,h/2,h*.26,0,7):x.arc(w/2,s?h-m:m,w*.26,0,7);x.save();x.beginPath();x.rect(m,m,w-2*m,h-2*m);x.clip();x.beginPath();la>lb?x.arc(s?w-m:m,h/2,h*.26,0,7):x.arc(w/2,s?h-m:m,w*.26,0,7);x.stroke();x.restore()}}else{const lg=la>lb;for(const f of[.27,.73])lg?R(x,'rgba(245,243,235,.9)',w*f,m,2.5,h-2*m):R(x,'rgba(245,243,235,.9)',m,h*f,w-2*m,2.5)}}gra(x,900,.08)},W,Hh);
  manta(q,.0042,MT({map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),'pista_arredor');
  // malla de cierre y porterías, canastas o red
  if(!/boules/.test(dep)){for(let i=0;i<4;i++){const e=ed(q,i),n=Math.max(2,Math.round(e.L/.05));for(let k=0;k<n;k++){const p=en(e,k/n,.006);cil(HIE,.0009,.0009,.075,p[0],pgbAlto(p[0],p[1])+.036,p[1],5)}for(let k=0;k<n;k++){const m=en(e,(k+.5)/n,.006),yy=pgbAlto(m[0],m[1]);for(const h of[.024,.048,.072])caja(HIE,e.L/n,.0007,.0007,m[0],yy+h,m[1],gi(e))}}
   const lg=la>lb,e0=ed(q,lg?1:0),e2=ed(q,lg?3:2);if(/tennis/.test(dep)){const a=en(ed(q,lg?0:1),.5),b=en(ed(q,lg?2:3),.5),r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;caja(BLA,Math.hypot(b[0]-a[0],b[1]-a[1])*.86,.018,.001,x,pgbAlto(x,z)+.014,z,r)}
   else for(const e of[e0,e2]){const r=gi(e),c=en(e,.5,-.02),yy=pgbAlto(c[0],c[1]);for(const s of[-1,1])caja(BLA,.0018,.032,.0018,c[0]+Math.cos(r)*s*.021,yy+.018,c[1]-Math.sin(r)*s*.021,r);caja(BLA,.0438,.0018,.0018,c[0],yy+.034,c[1],r)}}}
 {const A=MT({color:0x3fb4c9,roughness:.12,metalness:.05,emissive:0x0c5a68,emissiveIntensity:.25});for(const P of D.pis){const q=[];for(let i=0;i<P.length;i+=2)q.push([P[i],P[i+1]]);let s=0;for(let i=0;i<q.length;i++){const[a,b]=q[i],[c,d]=q[(i+1)%q.length];s+=a*d-c*b}if(s<0)q.reverse();let y=-9,b=9;for(const p of q){const v=pgbAlto(p[0],p[1]);y=Math.max(y,v);b=Math.min(b,v)}y=Math.min(y,b+.022);losa(off(q,.014),b-.01,y+.004,PIE);tapa(off(q,.001),y+.0048,A)}}
 cierra('arredor_singulares');await resp();
 // ================= Avenida das Camelias: carril bici, parterres, farolas y bancos =================
 {const p=[],l=[],yc=(x,z)=>{const v=gvfCal(x,z);return v==null?pgbAlto(x,z):v};for(const B of D.bici){const V=B.map(q=>{const a=[q[0],yc(q[0],q[1])+.0022,q[1]],b=[q[2],yc(q[2],q[3])+.0022,q[3]];return[a,b]});
   for(let i=0;i+1<V.length;i++){const[a,b]=V[i],[c,d]=V[i+1];if(Math.abs(a[1]-c[1])>.012||Math.abs(a[1]-b[1])>.02)continue;const Q=(D_,a,b,c,d)=>{for(const t of[[a,b,d],[a,d,c]]){const N=(t[1][2]-t[0][2])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][2]-t[0][2]);D_.push(...(N>0?t:[t[0],t[2],t[1]]).flat())}},m=(u,v,f)=>[u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f+.0004,u[2]+(v[2]-u[2])*f];Q(p,a,b,c,d);
    if(i%4<2)Q(l,m(a,b,.48),m(a,b,.52),m(c,d,.48),m(c,d,.52));Q(l,m(a,b,0),m(a,b,.035),m(c,d,0),m(c,d,.035))}
   if(!LT)for(let i=3;i<V.length-3;i+=6){const[a]=V[i],[c]=V[i+1];caja(OSC,.02,.0035,.0045,a[0],a[1]+.0012,a[2],Math.atan2(-(c[2]-a[2]),c[0]-a[0]))}}
  for(const[D_,c,f]of[[p,0x4f7358,3],[l,0xe9e7df,5]]){if(!D_.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(D_,3));g.computeVertexNormals();const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.92,polygonOffset:true,polygonOffsetFactor:-f,polygonOffsetUnits:-f}));o.name='carril_camelias';o.receiveShadow=true;o.userData.noLote=true;G.add(o)}
  D.par.forEach(([x0,z0,x1,z1,y0,y1],i)=>{const L=Math.hypot(x1-x0,z1-z0),r=Math.atan2(-(z1-z0),x1-x0),x=(x0+x1)/2,z=(z0+z1)/2,y=Math.min(y0,y1),dy=Math.abs(y1-y0);caja(PIE,L,.012+dy,.023,x,y+(.012+dy)/2-.003,z,r);
   const n=3;for(let k=0;k<n;k++){const f=(k+.5)/n,h=.013+.008*H(x,z,k),m=[SET,SE3,SET,SE2][(H(x,z,k+5)*4)|0];caja(m,L/n*.96,h,.019,x0+(x1-x0)*f,y0+(y1-y0)*f+.008+h/2,z0+(z1-z0)*f,r)}});
  for(const[x,z,y,a]of D.ban){for(const o of[-.0045,0,.0045])caja(MAD,.044,.0014,.0036,x+Math.sin(a)*o,y+.0118,z+Math.cos(a)*o,a);for(const v of[.017,.0215])caja(MAD,.044,.0034,.0013,x-Math.sin(a)*.0075,y+v,z-Math.cos(a)*.0075,a);for(const u of[-.017,.017])caja(HIE,.0018,.0115,.013,x+Math.cos(a)*u,y+.0057,z-Math.sin(a)*u,a)}
  cierra('arredor_camelias');
  // farola fernandina: fuste de fundición con cuatro faroles en brazos y uno arriba
  const tin=(g,c)=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');const C=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i]=C.r;a[3*i+1]=C.g;a[3*i+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g},V='#1f3a33',F=[],K=[];
  F.push(tin(pgbCil(.0052,.0066,.012,0,.006,0,8),V),tin(pgbCil(.003,.0044,.018,0,.021,0,8),V),tin(pgbCil(.0014,.0024,.085,0,.0705,0,7),V),tin(pgbCil(.003,.002,.005,0,.113,0,7),V));
  const farol=(x,y,z)=>{F.push(tin(pgbCil(.0022,.0012,.003,x,y-.0065,z,4),V),tin(pgbCil(.0004,.0046,.0045,x,y+.0075,z,4),V));K.push(pgbCil(.004,.0024,.0105,x,y,z,4))};farol(0,.139,0);F.push(tin(pgbCil(.001,.0014,.018,0,.123,0,6),V));
  for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,x=Math.cos(a)*.0165,z=Math.sin(a)*.0165;farol(x,.128,z);const t=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,.107,0),new THREE.Vector3(x*.9,.104,z*.9),new THREE.Vector3(x,.1215,z)),5,.0009,5);F.push(tin(t,V))}
  const gf=mergeGeometries(F),gk=mergeGeometries(K.map(g=>{g=g.toNonIndexed();g.deleteAttribute('uv');return g})),mf=MT({vertexColors:true,roughness:.5,metalness:.35}),mk=MT({color:0xf6efdc,emissive:0xffd79a,emissiveIntensity:.2,roughness:.4}),M4=new THREE.Matrix4();
  if(D.fer.length)for(const[g,m]of[[gf,mf],[gk,mk]]){const im=new THREE.InstancedMesh(g,m,D.fer.length);D.fer.forEach(([x,z,y,a],i)=>im.setMatrixAt(i,M4.makeRotationY(a).setPosition(x,y-.001,z)));im.name='farolas_camelias';im.castShadow=!LT&&g===gf;im.userData.noLote=true;im.computeBoundingSphere();G.add(im)}
  setInterval(()=>{let n=0;try{n=CIELO.nf||0}catch(e){}mk.emissiveIntensity=.15+3*THREE.MathUtils.smoothstep(n,.15,.6)},2000)}
 try{EDR.clear()}catch(e){}ADC.ms=Math.round(performance.now()-t0);ADC.ok=1}
// ---------- fin de arredor.js
