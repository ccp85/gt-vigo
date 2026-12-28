// ---------- Casco Vello de Vigo, segunda pasada (casco.js) ----------
// Con Google Earth, Street View y fotos como referencia (toda la geometría es propia):
// · Enlosado de granito en las rúas del casco: losas a hiladas con sus juntas, de pared a pared.
// · Fachadas vestidas a pie de calle (buscando las paredes con rayos desde el eje de cada rúa): portales de madera con
//   marco de granito, tiendas con toldo y letrero colgado, balcones de forja con macetas de geranios, galerías blancas
//   acristaladas, farolas de pared, macetas en las puertas, murales pintados y ropa tendida entre las casas en las rúas estrechas.
// · Casa de Ceta (torre gótica del s. XV, el edificio civil más antiguo de Vigo) y Casa de Pazos Figueroa (plateresca,
//   ventanas de arco conopial y escudos) en la Praza de Almeida, al final de la Rúa Real.
// · Escaleira de granito con pasamáns en la Baixada á Fonte.
// · Suelo pisable del casco: el enlosado de la primera pasada (piezas) queda en muchas rúas por encima del terreno y
//   contaba como obstáculo, no como suelo: la gente y el jugador se hundían por debajo y las celdas de edificio mal
//   rasterizadas en las rúas estrechas se volvían barreras invisibles (edifReal veía el enlosado como «algo encima»).
//   Se calcula una malla invisible a la altura del enlosado (sin los muebles: puestos, mesas, bancos) y entra en GROUND.
// Datos: fuente/herramientas/casco_hornear.py (ejes de las rúas, de vigo_calles.json).
const CVD={"ruas":[["Rúa Real",[[83.107,17.922],[83.133,17.729],[83.242,17.498],[83.29,17.447],[83.852,16.993],[84.031,16.885],[84.298,16.597],[84.611,16.384],[84.781,16.23],[84.985,16.152],[85.316,16.125],[85.639,16.037],[86.008,15.991]]],["Rúa da Palma",[[87.348,15.785],[86.916,15.869],[86.411,15.989],[86.293,15.983]]],["Rúa Méndez Núñez",[[85.805,16.023],[85.798,16.195],[85.695,16.406],[85.634,16.458],[85.618,16.569],[85.67,16.736],[85.769,16.931],[85.798,17.116],[85.832,17.16]]],["Rúa Joaquín Yáñez",[[86.698,16.709],[87.066,16.707]]],["Rúa Joaquín Yáñez",[[87.02,16.945],[87.066,16.707],[87.348,15.785],[87.442,15.592]]],["Rúa Triunfo",[[86.411,15.989],[86.432,16.313],[86.489,16.619]]],["Rúa Cesteiros",[[86.25,16.702],[86.131,16.712],[86.091,16.544],[86.091,16.248],[85.975,16.196],[85.904,16.202],[85.799,16.18]]],["Rua da Pescadería",[[86.447,14.781],[86.844,14.735],[87.171,14.662]]],["Rúa San Bernardo",[[86.903,15.191],[87.137,15.049]]],["Rúa San Bernardo",[[86.722,15.468],[86.75,15.373],[86.789,15.308],[86.876,15.239],[86.903,15.191],[86.844,14.735]]],["Rúa do Cárcere Vello",[[86.224,14.953],[86.32,15.161],[86.417,15.138],[86.441,15.615]]],["Rúa dos Sombrereiros",[[85.798,17.116],[85.688,17.236],[85.492,17.52]]],["Rúa dos Sombrereiros",[[86.081,17.107],[85.832,17.16]]],["Rúa Alta",[[85.009,17.626],[84.926,17.68],[84.595,17.835],[84.382,17.98],[83.66,17.15]]],["Rúa Chao",[[84.164,17.744],[84.954,17.063],[85.184,16.84],[85.28,16.8],[85.469,16.785],[85.67,16.736]]],["Travesía da Esperanza",[[85.119,16.36],[85.03,16.523],[84.956,16.623],[84.849,16.648],[84.728,16.783]]],["Travesía da Esperanza",[[84.954,17.063],[84.728,16.783],[84.54,16.767],[84.291,16.833],[84.128,16.783]]],["Rúa Oliva",[[86.249,15.646],[87.127,15.465],[87.548,15.614]]],["Rúa San Vicente",[[85.444,17.54],[85.354,17.422],[85.078,17.651],[85.009,17.626],[85.369,17.311],[85.549,17.185],[85.769,16.931]]],["Rúa de Xuanelo",[[87.137,15.049],[87.281,15.037],[87.695,15.125]]],["Baixada á Fonte",[[87.255,14.044],[87.137,15.049]]],["Baixada á Fonte",[[87.128,15.219],[87.127,15.465]]],["Rúa do Funil",[[85.634,16.458],[85.374,16.48],[85.124,16.547],[85.03,16.523]]],["Rúa do Caracol",[[85.469,16.785],[85.398,17.135],[85.465,17.255]]],["Rúa da Misericordia",[[85.832,17.16],[85.865,17.565]]]]};
const CV={hecha:0};window.__CV=CV;
function cvChk(){if(CV.hecha||!MAPA||!MI)return;if(sueloRap(85.3,16.12)==null||sueloRap(86.6,14.75)==null||sueloRap(87.14,15.3)==null)return;
 let n=0,nb=0,np=0;scene.traverse(o=>{if(!o.isMesh)return;const pz=/^piezas/.test(o.name);if(!pz&&!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=o.userData.bbcv||(o.userData.bbcv=g.boundingBox.clone().applyMatrix4(o.matrixWorld));if(bb.max.x>84&&bb.min.x<87.6&&bb.max.z>14.4&&bb.min.z<17.6){if(pz){np++;return}n++;if(g.boundsTree)nb++}});
 if(n<30||!np)return;if(nb<n*.8&&(CV.esp=(CV.esp||0)+1)<40)return;
 // espera a que las piezas de la zona (el enlosado de la primera pasada) dejen de llegar
 const ahora=performance.now(),firma=n*1000+np;if(CV.firma!==firma){CV.firma=firma;CV.tf=ahora;return}if(ahora-CV.tf<4000)return;
 CV.hecha=1;setTimeout(async ()=>{try{await tzMonta(()=>cvCrea())}catch(e){console.warn('casco',e);CV.err=String(e)+' '+String(e.stack).slice(0,600)}},1200)}
async function cvCrea(){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='casco_vello_2';
 const K=.0139,m=v=>v*K;
 const gy0=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 // el suelo que se ve en el casco es el enlosado de la primera pasada (piezas), por encima del terreno: se busca
 // con un rayo hacia abajo la cara horizontal más baja de las piezas por encima del terreno (lo de encima son muebles)
 const PZ=[];await tzCede();await tzPara(scene,o=>{if(!o.isMesh||o.isInstancedMesh||!/^piezas/.test(o.name)||!o.visible)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(bb.max.x>83&&bb.min.x<88.2&&bb.max.z>13.9&&bb.min.z<18.4){if(!g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}PZ.push(o)}});
 const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),rcS=new THREE.Raycaster(),GYC=new Map(),dn=new THREE.Vector3(0,-1,0),nmS=new THREE.Matrix3();
 const gy=(x,z)=>{const k=Math.round(x*250)+','+Math.round(z*250);let v=GYC.get(k);if(v!==undefined)return v;const t=gy0(x,z);v=t;
  rcS.set(new THREE.Vector3(x,t+.12,z),dn);rcS.far=.13;const H=rcS.intersectObjects(PZ,false);let best=null;
  // la cara horizontal más alta del enlosado (piezas_1 y la canaleta, piezas_4) hasta ~3 m sobre el terreno
  for(const q of H){if(!q.face||q.point.y<t+.001||q.point.y>t+.045||!/^piezas_[14]$/.test(q.object.name))continue;nmS.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nmS).normalize();if(n.y<.8)continue;if(best==null||q.point.y>best)best=q.point.y}
  if(best!=null)v=best;GYC.set(k,v);return v};await tzCede();CV.gy=gy;await tzCede();CV.gy0=gy0;
 const hs=(x,z,k)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const lienzo=(w,h,f,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=91;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 // losas de granito a hiladas: cada losa con su tono, juntas oscuras y grano
 const tLOS=lienzo(256,256,(x,w,h)=>{x.fillStyle='#5f5a52';x.fillRect(0,0,w,h);const fil=[0,40,86,128,170,214,256];for(let i=0;i<fil.length-1;i++){const y0=fil[i],y1=fil[i+1];let xx=-r2()*60;
   while(xx<w){const l=50+r2()*70,g=150+r2()*45|0,b=g-6-r2()*10|0;x.fillStyle=`rgb(${g},${g-4|0},${b})`;x.fillRect(xx+2,y0+2,l-3,y1-y0-3);
    if(xx+l>w){x.fillRect(xx+2-w,y0+2,l-3,y1-y0-3)}xx+=l}}
  for(let i=0;i<9000;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${.05+r2()*.12})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}});
 // sillería de granito para las casas torre
 await tzCede();const tSIL=lienzo(256,256,(x,w,h)=>{x.fillStyle='#6d675d';x.fillRect(0,0,w,h);for(let r=0;r<8;r++){const y0=r*32;let xx=(r%2)*-30;while(xx<w){const l=48+r2()*40,g=150+r2()*40|0;x.fillStyle=`rgb(${g},${g-5|0},${g-14|0})`;x.fillRect(xx+2,y0+2,l-3,29);xx+=l}}
  for(let i=0;i<7000;i++){const g=r2()<.5?40:230;x.fillStyle=`rgba(${g},${g},${g-20},${.05+r2()*.12})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}
  for(let i=0;i<40;i++){x.fillStyle=`rgba(70,90,50,${.08+r2()*.12})`;x.beginPath();x.arc(r2()*w,r2()*h,4+r2()*14,0,7);x.fill()}});
 // murales pintados (diseños propios: mar, peces, barcas y sol)
 const mural=k=>lienzo(256,192,(x,w,h)=>{const P=[['#1d5c8c','#f2b84b','#e8573c','#f4efe3','#2f9c95'],['#7b3f8c','#ffcf5a','#3cb4c7','#f6efe0','#e2507a'],['#2e7d4f','#f2e1a8','#d94f2b','#2a4a7f','#f7f2e9']][k%3];
   x.fillStyle=P[3];x.fillRect(0,0,w,h);x.fillStyle=P[0];x.fillRect(0,h*.55,w,h*.45);for(let i=0;i<5;i++){x.strokeStyle=P[4];x.lineWidth=6;x.beginPath();for(let xx=0;xx<=w;xx+=8)x.lineTo(xx,h*.6+i*16+Math.sin(xx/18+i)*6);x.stroke()}
   x.fillStyle=P[1];x.beginPath();x.arc(w*.78,h*.25,26,0,7);x.fill();for(let i=0;i<12;i++){const a=i/12*6.283;x.strokeStyle=P[1];x.lineWidth=4;x.beginPath();x.moveTo(w*.78+Math.cos(a)*32,h*.25+Math.sin(a)*32);x.lineTo(w*.78+Math.cos(a)*44,h*.25+Math.sin(a)*44);x.stroke()}
   for(let i=0;i<5;i++){const fx=30+i*45+(k*13%20),fy=h*.7+((i*37+k*11)%40),c=P[(i+k)%2?2:1];x.fillStyle=c;x.beginPath();x.ellipse(fx,fy,18,9,0,0,7);x.fill();x.beginPath();x.moveTo(fx-16,fy);x.lineTo(fx-30,fy-10);x.lineTo(fx-30,fy+10);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(fx+10,fy-2,3,0,7);x.fill()}
   x.fillStyle=P[2];x.beginPath();x.moveTo(40,h*.52);x.lineTo(130,h*.52);x.lineTo(115,h*.6);x.lineTo(55,h*.6);x.fill();x.fillStyle=P[4];x.fillRect(84,h*.2,4,h*.32);x.fillStyle=P[3];x.beginPath();x.moveTo(90,h*.22);x.lineTo(125,h*.48);x.lineTo(90,h*.48);x.fill();
   x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=3;x.strokeRect(1,1,w-2,h-2)},false);
 await tzCede();const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const LOS=M(0xffffff,PO({map:tLOS,roughness:.9},-4)),SIL=M(0xffffff,{map:tSIL,roughness:.92}),GRA=M(0xa39c8e,{roughness:.9}),GRAC=M(0xbdb6a8,{roughness:.88}),GRAO=M(0x7d776c,{roughness:.95}),
  MAD=M(0x5a3a24,{roughness:.8}),MADC=M(0x8a5a34,{roughness:.8}),FOR=M(0x1d1f22,{metalness:.6,roughness:.5}),BLA=M(0xf3f1ea,{roughness:.6}),
  VID=M(0x4a5d68,{metalness:.6,roughness:.15,emissive:0x302010,emissiveIntensity:.0}),TERR=M(0xb5552e,{roughness:.9}),HOJA=M(0x2f6b2c,{roughness:1}),
  LUZ=M(0xfff1cc,{emissive:0xffcf80,emissiveIntensity:.05}),CUER=M(0xd9d3c3,{roughness:1}),NEG=M(0x111111,{roughness:.9});
 // barandilla de forja: barrotes pintados en una textura con transparencia (un solo panel por balcón)
 await tzCede();const barras=n=>lienzo(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#1d1f22';x.fillRect(0,0,w,10);x.fillRect(0,h-12,w,12);for(let i=0;i<=n;i++){const xx=i*(w-6)/n;x.fillRect(xx,0,6,h)}
   for(let i=0;i<n;i++){const cx=(i+.5)*(w-6)/n+3;x.strokeStyle='#1d1f22';x.lineWidth=4;x.beginPath();x.arc(cx,h-34,9,0,7);x.stroke()}},false);
 const BAR=new THREE.MeshStandardMaterial({map:barras(8),transparent:false,alphaTest:.5,side:THREE.DoubleSide,metalness:.5,roughness:.5}),BAR2=new THREE.MeshStandardMaterial({map:barras(16),alphaTest:.5,side:THREE.DoubleSide,metalness:.5,roughness:.5});
 const FLOR=[M(0xd8243a),M(0xe85a9a),M(0xf4f0f0),M(0xff7a2b)],TOLD=[M(0x2f6b3c),M(0x7d1f2a),M(0x23365e),M(0xb3872c),M(0x8c2f1c)],
  LETR=[M(0x1f3d5a),M(0x6b1d1d),M(0x24553a),M(0xd9c79a),M(0x3a2a20)],ROPA=[M(0xf2f2f2),M(0x2c5aa0),M(0xd8433a),M(0xf0c419),M(0x5aa06b),M(0xe9a3b9),M(0x333a45)],
  MUR=[0,1,2].map(k=>new THREE.MeshStandardMaterial(PO({map:mural(k),roughness:.85},-2)));
 await tzCede();const PARTS=new Map(),SOLID=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g.clone();if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);R.p.push(...arr);R.u.push(...uv)};
 // cinta sobre el suelo (losas): pts en el plano, ancho w, uv en metros/3
 const cinta=(pts,w,mat,h=.0016,uvk=1/m(3))=>{let acc=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const n=Math.max(1,Math.ceil(L/.008)),nx=-(b[1]-a[1])/L*w/2,ny=(b[0]-a[0])/L*w/2;
   for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];const A=[p[0]+nx,p[1]+ny],B=[p[0]-nx,p[1]-ny],C=[q[0]-nx,q[1]-ny],Dd=[q[0]+nx,q[1]+ny];const u0=acc*uvk,u1=(acc+L/n)*uvk;acc+=L/n;
    // altura del eje en cada sección (el enlosado no siempre llega de pared a pared; la rúa casi no tiene pendiente transversal)
    const yp=gy(p[0],p[1])+h,yq=gy(q[0],q[1])+h,Y=r=>(r===A||r===B)?yp:yq;raw(mat,[A[0],Y(A),A[1],C[0],Y(C),C[1],B[0],Y(B),B[1],A[0],Y(A),A[1],Dd[0],Y(Dd),Dd[1],C[0],Y(C),C[1]],[0,u0,w*uvk,u1,w*uvk,u0,0,u0,0,u1,w*uvk,u1])}}};
 // ===== paredes del casco: rayos horizontales desde el eje de cada rúa =====
 await tzCede();const ED=[];await tzCede();await tzPara(scene,o=>{if(!o.isMesh||!/^edificios/.test(o.name)||!o.visible)return;const bb=o.userData.bbcv;if(bb&&bb.max.x>83&&bb.min.x<88.2&&bb.max.z>13.9&&bb.min.z<18.4)ED.push(o)});
 const rc=new THREE.Raycaster();await tzCede();rc.firstHitOnly=true;const V3=THREE.Vector3,nm=new THREE.Matrix3();
 const pared=(x,y,z,dx,dz,far)=>{rc.set(new V3(x,y,z),new V3(dx,0,dz));rc.far=far;const h=rc.intersectObjects(ED,false);if(!h.length||!h[0].face)return null;const q=h[0];nm.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nm);n.y=0;if(n.lengthSq()<1e-6)return null;n.normalize();
  if(n.x*dx+n.z*dz>-.3)return null;return{x:q.point.x,z:q.point.z,d:q.distance,nx:n.x,nz:n.z}};
 // la casa torre de Ceta y la de Pazos Figueroa, en la Praza de Almeida (lado norte del final de la Rúa Real)
 const ALM=[85.7,16.05];await tzCede();CV.libres=[[ALM[0],ALM[1],m(17)]];
 const libre=(x,z)=>{for(const[a,b,r]of CV.libres)if(Math.hypot(a-x,b-z)<r)return false;return true};
 let nB=0,nG=0,nP=0,nT=0,nL=0,nM=0;
 const slots=[];
 await tzCede();for(const[nombre,P]of CVD.ruas){await tzCede();const esc=nombre==='Baixada á Fonte';const anchos=[];
  let acc=m(2);await tzCede();for(let i=0;i<P.length-1;i++){await tzCede();const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;
   await tzCede();for(;acc<L;acc+=m(4.6)){const x=a[0]+tx*acc,z=a[1]+tz*acc,y=gy(x,z);const lados=[];
    for(const sd of[-1,1]){const w=pared(x,y+m(1.6),z,-tz*sd,tx*sd,m(16));if(w&&w.d>m(.6))lados.push(w)}
    if(lados.length===2){const mx=(lados[0].x+lados[1].x)/2,mz=(lados[0].z+lados[1].z)/2;anchos.push([i,lados[0].d+lados[1].d,mx,mz])}else anchos.push([i,null,x,z]);
    const L2=lados.length===2&&lados[0].d+lados[1].d<m(7.5)?lados:null;
    for(const w of lados){w.y=gy(w.x+w.nx*m(.5),w.z+w.nz*m(.5));w.calle=nombre;w.esc=esc;w.ancho=L2?lados[0].d+lados[1].d:m(10);if(libre(w.x,w.z))slots.push(w)}
    // ropa tendida entre las dos casas
    if(L2&&!esc&&hs(x,z,9)<(LT?.12:.3)&&libre(x,z)){const[p,q]=L2,yy=Math.max(p.y,q.y)+m(6.6+hs(x,z,3)*3);const dx=q.x-p.x,dz=q.z-p.z,LL=Math.hypot(dx,dz),an=Math.atan2(-dz,dx);
     add(cub(LL,m(.025),m(.025)),FOR,(p.x+q.x)/2,yy,(p.z+q.z)/2,an);const nr=3+(hs(x,z,4)*5|0);
     for(let k=0;k<nr;k++){const u=(k+.7)/(nr+.4),cx=p.x+dx*u,cz=p.z+dz*u,ww=m(.45+hs(cx,cz,1)*.5),hh=m(.5+hs(cx,cz,2)*.6);add(cub(ww,hh,m(.02)),ROPA[(hs(cx,cz,5)*ROPA.length)|0],cx,yy-hh/2-m(.02),cz,an)}nT++}
   }await tzCede();acc-=L}
  // enlosado de granito, de pared a pared: por el punto medio entre las dos fachadas y con el ancho que dejan
  await tzCede();if(!esc&&!/Pescader/.test(nombre)){const Q=[[P[0][0],P[0][1],null]].concat(anchos.map(a=>[a[2],a[3],a[1]])).concat([[P[P.length-1][0],P[P.length-1][1],null]]);
   await tzCede();for(let i=0;i<Q.length-1;i++){await tzCede();const a=Q[i],b=Q[i+1];const ws=[a[2],b[2]].filter(v=>v!=null);let w=ws.length?Math.min(...ws):m(4.5);w=Math.max(m(2.5),Math.min(m(9),w-m(.3)));if(Math.hypot(b[0]-a[0],b[1]-a[1])>m(12))continue;cinta([[a[0],a[1]],[b[0],b[1]]],w,LOS)}}
 }
 await tzCede();CV.slots=slots.length;
 // ===== vestir cada tramo de fachada =====
 const pos=(w,u,v,h)=>[w.x+w.nz*u+w.nx*v,w.y+h,w.z-w.nx*u+w.nz*v];// u a lo largo de la pared, v hacia la calle
 const caja=(w,a,b,c,mat,u,v,h,solid=false)=>{const[X,Y,Z]=pos(w,u,v,h);add(cub(a,b,c),mat,X,Y,Z,Math.atan2(w.nx,w.nz),solid)};
 // altura de la casa en este tramo: rayos a 4, 7, 10, 13 y 16 m
 const plantas=w=>{let n=0;for(let k=1;k<=5;k++){const h=m(1.4+k*3),o=[w.x+w.nx*m(3),w.y+h,w.z+w.nz*m(3)];rc.set(new V3(...o),new V3(-w.nx,0,-w.nz));rc.far=m(5);const q=rc.intersectObjects(ED,false);if(q.length&&Math.abs(q[0].distance-m(3))<m(1.4))n=k;else break}return n};
 const maceta=(w,u,v,h,s=1)=>{caja(w,m(.32)*s,m(.28)*s,m(.32)*s,TERR,u,v,h+m(.14)*s);const[X,Y,Z]=pos(w,u,v,h+m(.36)*s);add(new THREE.OctahedronGeometry(m(.22)*s,0),HOJA,X,Y,Z);
  const f=FLOR[(hs(X,Z,6)*FLOR.length)|0];for(let k=0;k<(LT?1:3);k++){const[A,B,C]=pos(w,u+m((k-1)*.12)*s,v+m(.05),h+m(.48)*s);add(new THREE.OctahedronGeometry(m(.09)*s,0),f,A,B,C)}};
 await tzCede();for(const w of slots){await tzCede();const r=k=>hs(w.x,w.z,k),np=w.esc?0:plantas(w),estr=w.ancho<m(6.5);
  // planta baja
  const rb=r(1);
  if(rb<.3){// portal de madera con marco de granito
   caja(w,m(1.25),m(2.4),m(.1),r(2)<.5?MAD:MADC,0,m(.03),m(1.2));caja(w,m(.24),m(2.6),m(.2),GRAC,-m(.74),m(.06),m(1.3));caja(w,m(.24),m(2.6),m(.2),GRAC,m(.74),m(.06),m(1.3));caja(w,m(1.75),m(.3),m(.22),GRAC,0,m(.07),m(2.72));
   caja(w,m(.06),m(.06),m(.08),FOR,m(.4),m(.1),m(1.15));nP++;if(r(3)<.5){maceta(w,m(1.15),m(.25),0,1.2);nP++}}
  else if(rb<.58){// tienda o bar: escaparate, toldo y letrero colgado
   caja(w,m(2.6),m(2.3),m(.08),VID,0,m(.04),m(1.25));caja(w,m(2.9),m(.18),m(.14),MAD,0,m(.07),m(2.45));caja(w,m(.12),m(2.4),m(.14),MAD,-m(1.4),m(.07),m(1.2));caja(w,m(.12),m(2.4),m(.14),MAD,m(1.4),m(.07),m(1.2));
   if(!LT||r(4)<.5){const tg=cub(m(2.9),m(.05),m(estr?.8:1.2));tg.rotateX(.38);const[X,Y,Z]=pos(w,0,m(estr?.45:.62),m(2.85));add(tg,TOLD[(r(5)*TOLD.length)|0],X,Y,Z,Math.atan2(w.nx,w.nz))}
   const su=r(6)<.5?-m(1.9):m(1.9);caja(w,m(.04),m(.04),m(.85),FOR,su,m(.42),m(3.45));caja(w,m(.06),m(.5),m(.62),LETR[(r(7)*LETR.length)|0],su,m(.55),m(3.15));nL++}
  else if(rb<.64&&!w.esc){caja(w,m(3.4),m(2.5),m(.02),MUR[(r(8)*3)|0],0,m(.02),m(1.55));nM++}
  else if(rb<.8){maceta(w,-m(.4),m(.25),0,1.1);if(r(9)<.6)maceta(w,m(.45),m(.25),0,.9);nP++}
  // farola de pared (fernandina) en uno de cada tres tramos
  await tzCede();if(r(10)<.34){caja(w,m(.06),m(.06),m(.6),FOR,m(1.7),m(.3),m(4.1));caja(w,m(.3),m(.1),m(.3),FOR,m(1.7),m(.62),m(4.05));caja(w,m(.24),m(.36),m(.24),LUZ,m(1.7),m(.62),m(3.82));caja(w,m(.34),m(.06),m(.34),FOR,m(1.7),m(.62),m(4.04));caja(w,m(.12),m(.06),m(.12),FOR,m(1.7),m(.62),m(3.62));nL++}
  // plantas altas: balcones de forja con geranios y alguna galería
  const gal=!estr&&!LT&&r(11)<.16&&np>=3;
  await tzCede();for(let k=1;k<np;k++){await tzCede();const h=m(k*3.05+.95),rr=r(20+k);
   if(gal&&(k===1||k===2)){if(k===2)continue;const H=m(5.8);caja(w,m(3),H,m(.75),BLA,0,m(.38),h+H/2-m(.2));
    await tzCede();for(const s of[-1,1])caja(w,m(.02),H-m(.3),m(.02),BLA,s*m(1.2),m(.77),h+H/2-m(.2));await tzCede();caja(w,m(2.7),H-m(.4),m(.03),VID,0,m(.77),h+H/2-m(.2));
    await tzCede();for(let j=-2;j<=2;j++)caja(w,m(.06),H-m(.3),m(.05),BLA,j*m(.6),m(.79),h+H/2-m(.2));await tzCede();for(const hh of[.9,2.9,4.6])caja(w,m(2.9),m(.07),m(.05),BLA,0,m(.79),h+m(hh));await tzCede();nG++;continue}
   if(rr<(estr?.3:.45)*(LT?.6:1)){const bw=m(rr<.15?2.6:1.4),bd=m(estr?.4:.6);caja(w,bw,m(.12),bd,GRAC,0,bd/2,h);caja(w,bw,m(.05),m(.05),FOR,0,bd-m(.03),h+m(.95));
    caja(w,bw,m(.85),m(.02),bw>m(2)?BAR2:BAR,0,bd-m(.03),h+m(.5));
    await tzCede();for(const s of[-1,1])caja(w,m(.05),m(.95),bd,FOR,s*bw/2,bd/2,h+m(.5));
    await tzCede();const nm_=LT?(r(31+k)<.5?1:0):1+(r(30+k)*2|0);await tzCede();for(let j=0;j<nm_;j++)maceta(w,-bw/2+(j+.5)*bw/nm_,bd-m(.2),h+m(.06),.8);await tzCede();nB++}
   else if(rr<.6&&!LT){maceta(w,0,m(.18),h-m(.05),.7)}}
 }
 // ===== Praza de Almeida: casas torre de Ceta y de Pazos Figueroa =====
 await tzCede();{const a=[85.64,16.04],b=[86.01,15.99];const L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;
  const casa=(u0,ancho,torre)=>{const x=a[0]+tx*u0,z=a[1]+tz*u0;// la casa está al norte de la rúa
   let w=null;for(const sd of[-1,1]){const q=pared(x,gy(x,z)+m(1.6),z,-tz*sd,tx*sd,m(12));if(q&&q.nz>.3){w=q;break}}if(!w)return null;w.y=gy(w.x+w.nx*m(.6),w.z+w.nz*m(.6));
   let H=m(4);for(let k=1;k<=7;k++){const h=m(k*3),o=[w.x+w.nx*m(3),w.y+h,w.z+w.nz*m(3)];rc.set(new V3(...o),new V3(-w.nx,0,-w.nz));rc.far=m(5);const q=rc.intersectObjects(ED,false);if(q.length)H=h+m(1.5);else break}
   if(torre)H+=m(3.2);const D=m(.9);
   // cuerpo de sillería, un poco delante de la fachada del catastro
   caja(w,ancho,H,D,SIL,0,D/2-m(.15),H/2-m(.4),true);caja(w,ancho+m(.4),m(.5),D+m(.3),GRAO,0,D/2-m(.1),m(.25));
   return{w,H,D}};
  // Pazos Figueroa (plateresca, más ancha, tres plantas)
  await tzCede();const pf=casa(m(4),m(12),false);
  if(pf){const{w,H,D}=pf;await tzCede();caja(w,m(12.4),m(.35),D+m(.35),GRAC,0,D/2,H-m(.2));
   const arco=(u,h,ww,hh)=>{// ventana de arco conopial: hueco oscuro, marco de granito y la punta del arco
    caja(w,ww,hh,m(.08),VID,u,D-m(.1),h);for(const s of[-1,1])caja(w,m(.18),hh+m(.2),m(.16),GRAC,u+s*(ww/2+m(.09)),D,h);caja(w,ww+m(.36),m(.16),m(.16),GRAC,u,D,h-hh/2-m(.08));
    const sh=new THREE.Shape();sh.moveTo(-ww/2-m(.18),0);sh.quadraticCurveTo(-ww/2,m(.55),0,m(.45));sh.lineTo(0,m(.85));sh.lineTo(m(.06),m(.85));sh.lineTo(m(.06),m(.45));sh.quadraticCurveTo(ww/2,m(.55),ww/2+m(.18),0);sh.lineTo(-ww/2-m(.18),0);
    const g=new THREE.ExtrudeGeometry(sh,{depth:m(.16),bevelEnabled:false});g.translate(0,0,-m(.08));const[X,Y,Z]=pos(w,u,D,h+hh/2);add(g,GRAC,X,Y,Z,Math.atan2(w.nx,w.nz))};
   await tzCede();for(const u of[-4,-1.3,1.3,4]){await tzCede();arco(m(u),m(4.6),m(1.1),m(1.9));if(H>m(9))arco(m(u),m(7.7),m(1.1),m(1.9))}
   await tzCede();caja(w,m(1.8),m(2.8),m(.1),MAD,m(0),D-m(.05),m(1.4));const sh=new THREE.Shape();await tzCede();sh.absarc(0,0,m(1.15),0,Math.PI,false);await tzCede();sh.lineTo(m(-.85),0);await tzCede();sh.absarc(0,0,m(.85),Math.PI,0,true);
   const ar=new THREE.ExtrudeGeometry(sh,{depth:m(.2),bevelEnabled:false});await tzCede();{const[X,Y,Z]=pos(w,0,D-m(.1),m(2.8));await tzCede();add(ar,GRAC,X,Y,Z,Math.atan2(w.nx,w.nz))}
   // escudos
   await tzCede();const escudo=(u,h,s=1)=>{const e=new THREE.Shape();e.moveTo(-m(.45)*s,m(.5)*s);e.lineTo(m(.45)*s,m(.5)*s);e.lineTo(m(.45)*s,-m(.1)*s);e.quadraticCurveTo(m(.4)*s,-m(.5)*s,0,-m(.65)*s);e.quadraticCurveTo(-m(.4)*s,-m(.5)*s,-m(.45)*s,-m(.1)*s);
    const g=new THREE.ExtrudeGeometry(e,{depth:m(.18),bevelEnabled:true,bevelSize:m(.04),bevelThickness:m(.04),bevelSegments:1});const[X,Y,Z]=pos(w,u,D,h);add(g,GRAC,X,Y,Z,Math.atan2(w.nx,w.nz));
    const c1=cub(m(.12)*s,m(.7)*s,m(.06)),c2=cub(m(.55)*s,m(.12)*s,m(.06));const[A,B,C]=pos(w,u,D+m(.24),h);add(c1,GRAO,A,B,C,Math.atan2(w.nx,w.nz));add(c2,GRAO,A,B+m(.1)*s,C,Math.atan2(w.nx,w.nz))};
   await tzCede();escudo(-m(2.6),m(6.3));await tzCede();escudo(m(2.6),m(6.3));await tzCede();CV.pf=[w.x,w.z]}
  // Casa de Ceta: torre gótica, estrecha y alta, con almenas, pocos huecos y dos escudos (Ceta y los leones)
  await tzCede();const ct=casa(m(14),m(7.5),true);
  if(ct){const{w,H,D}=ct;await tzCede();caja(w,m(8.1),m(.45),D+m(.5),GRAC,0,D/2+m(.1),H-m(.2));
   await tzCede();for(let j=0;j<6;j++){await tzCede();caja(w,m(.8),m(.9),m(.6),SIL,-m(3.4)+j*m(1.36),D-m(.15),H+m(.45));}await tzCede();for(const s of[-1,1]){await tzCede();caja(w,m(.6),m(.9),D,SIL,s*m(3.45),D/2,H+m(.45));}
   // puerta de arco apuntado y ventanas pequeñas
   await tzCede();caja(w,m(1.5),m(2.6),m(.1),MAD,0,D-m(.05),m(1.3));const ap=new THREE.Shape();await tzCede();ap.moveTo(-m(1.05),0);await tzCede();ap.quadraticCurveTo(-m(1),m(.9),0,m(1.3));await tzCede();ap.quadraticCurveTo(m(1),m(.9),m(1.05),0);await tzCede();ap.lineTo(m(.75),0);await tzCede();ap.quadraticCurveTo(m(.7),m(.65),0,m(.95));await tzCede();ap.quadraticCurveTo(-m(.7),m(.65),-m(.75),0);
   await tzCede();{const g=new THREE.ExtrudeGeometry(ap,{depth:m(.2),bevelEnabled:false});const[X,Y,Z]=pos(w,0,D-m(.1),m(2.6));await tzCede();add(g,GRAC,X,Y,Z,Math.atan2(w.nx,w.nz))}
   await tzCede();for(const[u,h]of[[-1.8,5.2],[1.8,5.2],[0,8.6],[-1.8,11.6],[1.8,11.6]]){await tzCede();if(m(h+1)<H-m(1)){caja(w,m(.75),m(1.3),m(.08),VID,m(u),D-m(.08),m(h));caja(w,m(1.05),m(.15),m(.2),GRAC,m(u),D,m(h-.72));caja(w,m(1.05),m(.18),m(.2),GRAC,m(u),D,m(h+.72))}}
   await tzCede();for(const[u,k]of[[-1.9,1],[1.9,2]]){await tzCede();const e=new THREE.Shape();e.moveTo(-m(.5),m(.55));e.lineTo(m(.5),m(.55));e.lineTo(m(.5),-m(.1));e.quadraticCurveTo(m(.45),-m(.55),0,-m(.7));e.quadraticCurveTo(-m(.45),-m(.55),-m(.5),-m(.1));
    const g=new THREE.ExtrudeGeometry(e,{depth:m(.18),bevelEnabled:true,bevelSize:m(.04),bevelThickness:m(.04),bevelSegments:1});const[X,Y,Z]=pos(w,m(u),D,m(3.4));add(g,GRAC,X,Y,Z,Math.atan2(w.nx,w.nz));
    if(k===1){const[A,B,C]=pos(w,m(u),D+m(.24),m(3.4));add(cub(m(.14),m(.8),m(.06)),GRAO,A,B,C,Math.atan2(w.nx,w.nz));add(cub(m(.7),m(.14),m(.06)),GRAO,A,B+m(.12),C,Math.atan2(w.nx,w.nz))}
    else for(const s of[-1,1]){await tzCede();const[A,B,C]=pos(w,m(u)+s*m(.2),D+m(.24),m(3.4));add(cub(m(.2),m(.45),m(.06)),GRAO,A,B,C,Math.atan2(w.nx,w.nz))}}
   await tzCede();CV.ceta=[w.x+w.nx*m(4),w.z+w.nz*m(4)]}}
 // ===== Baixada á Fonte: escalera de granito con pasamanos en medio =====
 await tzCede();for(const[nombre,P]of CVD.ruas){await tzCede();if(nombre!=='Baixada á Fonte')continue;
  await tzCede();for(let i=0;i<P.length-1;i++){await tzCede();const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L,ry=Math.atan2(tz,-tx)+Math.PI/2;
   // ancho de la escalera entre las casas
   let W=m(4.5);await tzCede();{const xm=(a[0]+b[0])/2,zm=(a[1]+b[1])/2,ym=gy(xm,zm);let d=0;await tzCede();for(const sd of[-1,1]){const q=pared(xm,ym+m(1.6),zm,-tz*sd,tx*sd,m(10));d+=q?q.d:m(3)}await tzCede();W=Math.max(m(2.5),Math.min(m(6),d-m(.4)))}
   await tzCede();const st=m(.42);let prev=null;
   await tzCede();for(let s=0;s<L;s+=st){const x0=a[0]+tx*s,z0=a[1]+tz*s,x1=a[0]+tx*Math.min(L,s+st),z1=a[1]+tz*Math.min(L,s+st),y0=gy(x0,z0),y1=gy(x1,z1);if(!isFinite(y0)||!isFinite(y1))continue;
    const top=Math.max(y0,y1)+m(.04),bot=Math.min(y0,y1)-m(.25),cx=(x0+x1)/2,cz=(z0+z1)/2;add(cub(W,top-bot,st+m(.02)),GRAC,cx,(top+bot)/2,cz,Math.atan2(tx,tz)+Math.PI/2*0);
    add(cub(W+m(.02),m(.04),m(.05)),GRA,cx-tx*st/2,top-m(.02),cz-tz*st/2,Math.atan2(tx,tz));
    // pasamanos de hierro por el medio
    if(Math.round(s/st)%3===0)add(cil(m(.03),m(.03),m(.95),5),FOR,cx,top+m(.47),cz);
    if(prev){const dx=cx-prev[0],dz=cz-prev[2],dy=top+m(.95)-prev[1],LL=Math.hypot(dx,dy,dz);const g=cil(m(.03),m(.03),LL,5);g.rotateX(Math.PI/2);const o=new THREE.Object3D();o.position.set((cx+prev[0])/2,(top+m(.95)+prev[1])/2,(cz+prev[2])/2);o.lookAt(cx,top+m(.95),cz);o.updateMatrix();g.applyMatrix4(o.matrix);add(g,FOR,0,0,0)}
    prev=[cx,top+m(.95),cz]}
   await tzCede();CV.fonte=[(a[0]+b[0])/2,(a[1]+b[1])/2]}}
 // ===== juntar =====
 await tzCede();for(const[mat,R]of RAW){await tzCede();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='casco2_losas';mm.receiveShadow=true;G.add(mm)}
 await tzCede();for(const[P_,sol]of[[PARTS,false],[SOLID,true]]){await tzCede();for(const[mat,gs]of P_){await tzCede();if(!gs.length)continue;
  // geometrías con y sin uv no se pueden juntar: se separan
  const con=gs.filter(g=>g.attributes.uv),sin=gs.filter(g=>!g.attributes.uv);await tzCede();for(const L_ of[con,sin]){if(!L_.length)continue;const mm=new THREE.Mesh(mergeGeometries(L_),mat);mm.name='casco2';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(sol)try{colaBVH(mm)}catch(e){}
  if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.4}}}}
 await tzCede();try{cvSuelo(G,PZ,gy0)}catch(e){console.warn('casco suelo',e);CV.errS=String(e)}
 await tzCede();scene.add(G);await tzCede();CV.G=G;await tzCede();CV.n={balcones:nB,galerias:nG,macetas:nP,ropa:nT,luces_letreros:nL,murales:nM};await tzCede();CV.ms=Math.round(performance.now()-t0)}
// malla de suelo del casco a la altura del enlosado de la primera pasada (se hace en trozos para no parar el juego)
function cvSuelo(G,PZ,gy0){const X0=83.0,X1=88.0,Z0=13.95,Z1=18.4,D=.012,NX=Math.round((X1-X0)/D)+1,NZ=Math.round((Z1-Z0)/D)+1,K=.0139;
 const H=new Float32Array(NX*NZ),T=new Float32Array(NX*NZ),PV=new Uint8Array(NX*NZ);const rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),o=new THREE.Vector3(),nm=new THREE.Matrix3();
 let j=0;const t0=performance.now();CV.suelo='calculando';
 const fila=()=>{const tf=performance.now()+(window.__CVSLICE||6);for(;j<NZ&&performance.now()<tf;j++){const z=Z0+j*D;for(let i=0;i<NX;i++){const x=X0+i*D,k=j*NX+i,t=gy0(x,z);T[k]=t;H[k]=t;
   o.set(x,t+.12,z);rc.set(o,dn);rc.far=.13;const h=rc.intersectObjects(PZ,false);let best=null;
   for(const q of h){if(!q.face||q.point.y<t+.001||q.point.y>t+.045||!/^piezas_[14]$/.test(q.object.name))continue;nm.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nm).normalize();if(n.y<.8)continue;if(best==null||q.point.y>best)best=q.point.y}
   if(best!=null){H[k]=best;PV[k]=1}}}
  CV.sj=j+'/'+NZ;if(j<NZ){setTimeout(fila,0);return}fin()};
 const fin=()=>{// fuera muebles y puestos: lo que sobresale más de ~0,5 m del percentil 25 de su entorno (7×7 celdas, ~5 m)
  const F=H.slice(),R=3,buf=[];for(let jj=0;jj<NZ;jj++)for(let ii=0;ii<NX;ii++){const k=jj*NX+ii;if(!PV[k])continue;buf.length=0;
   for(let b=-R;b<=R;b++){const y=jj+b;if(y<0||y>=NZ)continue;for(let a=-R;a<=R;a++){const x=ii+a;if(x<0||x>=NX)continue;const q=y*NX+x;if(PV[q])buf.push(H[q])}}
   if(buf.length<6)continue;buf.sort((a,b)=>a-b);const p=buf[(buf.length*.25)|0];if(H[k]-p>K*.5)F[k]=p}
  const pos=[];const V=(i,jj)=>{const k=jj*NX+i;return[X0+i*D,(PV[k]?F[k]:T[k])+.0015,Z0+jj*D]};let nq=0;
  for(let jj=0;jj<NZ-1;jj++)for(let ii=0;ii<NX-1;ii++){const k=jj*NX+ii;if(!(PV[k]||PV[k+1]||PV[k+NX]||PV[k+NX+1]))continue;const a=V(ii,jj),b=V(ii+1,jj),c=V(ii+1,jj+1),d=V(ii,jj+1);pos.push(...a,...d,...c,...a,...c,...b);nq++}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xff00ff}));m.name='suelo_casco';m.visible=false;G.add(m);m.updateMatrixWorld(true);
  const espera=()=>{if(m.parent&&!G.parent){setTimeout(espera,200);return}try{colaBVH(m,true)}catch(e){}
   // en cuanto entra en GROUND se olvidan las barreras calculadas con el suelo de antes
   const vigila=()=>{if(GROUND.includes(m)){try{EDR.clear()}catch(e){}CV.suelo={celdas:nq,ms:Math.round(performance.now()-t0)};return}setTimeout(vigila,250)};vigila()};espera()};
 fila()}
// barreras del casco: en las rúas estrechas el mapa marca como edificio celdas que son calle (las celdas son más anchas
// que media rúa) y edifReal las daba por macizas porque mira también a ~1,3 m a cada lado, donde ya está la casa.
// Dentro del casco se mira solo justo debajo del punto: si allí hay casa, pilar o puesto a la altura del cuerpo, bloquea;
// si no, se pasa.
{const orig=edifReal,CB=new Map(),rcB=new THREE.Raycaster(),oB=new THREE.Vector3(),dB=new THREE.Vector3(0,-1,0);let nOB=-1;
 edifReal=function(x,y){if(!(x>83&&x<88&&y>13.95&&y<18.4)||!CV.suelo||!CV.suelo.celdas)return orig(x,y);const OB=window.OBST;if(!OB||!OB.length)return orig(x,y);
  if(OB.length!==nOB){CB.clear();nOB=OB.length}const k=Math.round(x*400)*100000+Math.round(y*400);let v=CB.get(k);if(v!==undefined)return v;
  const g=groundY(x,y);oB.set(x,9,y);rcB.set(oB,dB);rcB.far=12;v=false;for(const h of rcB.intersectObjects(OB,false)){const d=h.point.y-g,nm=h.object.name;
   // casas: bloquean siempre; el enlosado de la primera pasada: solo un escalón de más de ~2 m; lo demás (pilares, puestos,
   // terrazas): solo si está a la altura del cuerpo, no lo que pasa por encima de la rúa (arcos, letreros, cables)
   if(/^edificios/.test(nm)){if(d>.008){v=true;break}}else if(/^piezas_[14]$/.test(nm)){if(d>.03&&d<.06){v=true;break}}else if(d>.008&&d<.06){v=true;break}}if(CB.size>200000)CB.clear();CB.set(k,v);return v};
 window.edifReal=edifReal}
// en el GPS, en «📍 Direcciones frecuentes»: la Casa de Ceta, la Baixada á Fonte y la rúa das ostras
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Casa de Ceta/.test(d[0])))DESTINOS.push(...[["🏰 Casa de Ceta e Pazos Figueroa (Praza de Almeida)",85.82,16.06],["🪜 Baixada á Fonte (Casco Vello)",87.14,15.3],["🦪 Rúa da Pescadería (ostras)",86.8,14.75]])}catch(e){}},0);
// ---------- fin de casco.js
