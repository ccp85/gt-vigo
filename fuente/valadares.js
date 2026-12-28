// ---------- Valadares: suelo, casas, igrexa, colexio, Pedregal e Centro Veciñal (valadares.js)
// Con Street View (mayo de 2026), la ortofoto PNOA del IGN y OpenStreetMap (© colaboradores, ODbL) de referencia; toda la geometría y las
// texturas son propias. La parroquia de Santo André era una explanada beige con las casas sueltas encima.
//  1) SUELO por parcelas con la máscara de bouzas.js (vldSuelo, copia de bzSuelo que hace edit_valadares.py) sacada del color de la ortofoto
//     (valadares_suelo.png): jardines, huertas con surcos, prado y patios de cemento; muros de granito y bloque, sebes, parras y postes de la
//     luz (valadares_jardin.json) y unos 2.400 árboles donde hay copas.
//  2) COLOR de cada casa (vldColor): chapado de granito, cemento visto, blanco, crema, ocre y teja, como en la Estrada de Valadares.
//  3) IGREXA DE SANTO ANDRÉ: nave de granito y teja, capilla mayor más alta con pináculos, torre con balaustrada y remate en pirámide;
//     cementerio alrededor, muro de contención con barandilla verde, explanada con plátanos, palco da música y el Calvario de tres cruces.
//  4) CEP A IGREXA-VALADARES: ladrillo con cubierta verde agua, pavillón blanco, pista y plátanos podados.
//  5) O PEDREGAL: pavillón de chapa con el mural del pez y los pétalos, Centro Veciñal con terraza acristalada, piscina y pérgola.
//  6) CENTRO VECIÑAL E CULTURAL de la Estrada: granito, ventanales y vidrieras de colores.
//  7) CALLE: farolas, marquesinas de Vitrasa, contenedores, lavadoiro da Valada y hórreos.
// Datos: herramientas/valadares_hornear.py. ?valadares=0 o window.__VLD_OFF=true lo quitan; estado en window.__VLD.
const VLD={err:null,D:null,J:null,G:null,carga:null,mm:new WeakSet(),ocu:new WeakSet(),col:0,quitados:0};window.__VLD=VLD;
try{if(new URLSearchParams(location.search).get('valadares')==='0')window.__VLD_OFF=true}catch(e){}
const VLD_CAJA=[78,70,94.5,87.5];
// solares de los edificios singulares: lo del catastro que cae dentro se quita
const VLD_SOL=[[83.43,81.33,83.42,81.15,83.60,80.99,84.05,80.74,84.75,80.62,84.36,80.90,83.85,81.20],[86.74,81.17,86.90,80.86,87.0,80.76,87.62,80.42,87.64,80.50,87.50,80.79,87.22,81.0,86.92,81.20],[87.50,80.80,87.66,80.53,87.82,80.46,88.12,80.36,88.04,80.58,87.64,80.80],
 [83.12,83.38,83.50,82.97,83.92,82.92,83.60,83.24,83.38,83.41]];
const VLD_PAL=[[.27,.70,.65,.57,3],[.40,.80,.76,.68,3],[.54,.93,.92,.88,2],[.66,.72,.71,.68,2],[.77,.93,.86,.72,2],[.85,.86,.72,.50,2],[.92,.80,.56,.42,2],[1.01,.60,.57,.52,3]];
function vldColor(gx,gz){if(window.__VLD_OFF||gx<79||gx>94||gz<71||gz>87||(gx<83.5&&gz<80.2))return null;
 const h=Math.abs(Math.sin(gx*131.7+gz*253.1)*43758.5453)%1,v=.95+.08*(Math.abs(Math.sin(gx*83.1+gz*41.7)*1e4)%1),r=VLD_PAL.find(p=>h<p[0]);VLD.col++;
 return[0,Math.min(1,r[1]*v),Math.min(1,r[2]*v),Math.min(1,r[3]*v),r[4]]}
/*__VLDSUELO__*/
// las aceras y los rellanos de las casas, de cemento gastado con algo de verdín, en vez de blancos
function vldAcera(m){if(!m||m.userData.vla)return;m.userData.vla=1;const prev=m.onBeforeCompile,pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;if(prev&&/pud|wW|lights_physical|clearcoat/.test(prev.toString()))m.userData.noMate=true;
 m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.vertexShader='varying vec3 vWva;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWva=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='varying vec3 vWva;\nfloat hVa(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat nVa(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hVa(i),hVa(i+vec2(1,0)),f.x),mix(hVa(i+vec2(0,1)),hVa(i+vec2(1,1)),f.x),f.y);}\n'+sh.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    {vec2 q=vWva.xz;vec2 e=min(q-vec2(78.,70.),vec2(94.5,87.5)-q);float k=smoothstep(.0,.9,min(e.x,e.y));if(k>0.){float n=nVa(q*9.)*.5+nVa(q*34.)*.3+nVa(q*120.)*.2;
     vec3 c=diffuseColor.rgb*vec3(.50,.485,.45)*(.74+.52*n);c=mix(c,c*vec3(.72,.86,.55),smoothstep(.56,.8,nVa(q*16.+5.))*.55);diffuseColor.rgb=mix(diffuseColor.rgb,c,k);}}`)};
 m.customProgramCacheKey=()=>(pk?pk():'')+'|vla';m.needsUpdate=true;
 if(typeof gpuFx==='function'&&typeof GT!=='undefined'&&typeof TSL!=='undefined'&&!m.userData.g_vla){m.userData.g_vla=1;try{GT.ini();const{vec2,vec3,mix,smoothstep,min,positionWorld}=TSL,q=positionWorld.xz,vn=GT.vn,e=min(q.sub(vec2(78,70)),vec2(94.5,87.5).sub(q)),k=smoothstep(0,.9,min(e.x,e.y)),n=vn(q.mul(9)).mul(.5).add(vn(q.mul(34)).mul(.3)).add(vn(q.mul(120)).mul(.2)),mu=smoothstep(.56,.8,vn(q.mul(16).add(5))).mul(.55);
  GT.cadena(m,b=>{const c=b.mul(vec3(.50,.485,.45)).mul(n.mul(.52).add(.74));return mix(b,mix(c,c.mul(vec3(.72,.86,.55)),mu),k)});m.needsUpdate=true}catch(e){console.warn('valadares gpu',e)}}}
function vldDen(P,x,z){let c=false;for(let i=0,n=P.length/2,j=n-1;i<n;j=i++){const xi=P[2*i],zi=P[2*i+1],xj=P[2*j],zj=P[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
function vldChk(){if(window.__VLD_OFF||!MAPA||!MI)return;const px=driving?P.x:ctl.target.x,pz=driving?P.y:ctl.target.z,d=Math.hypot(Math.max(VLD_CAJA[0]-px,0,px-VLD_CAJA[2]),Math.max(VLD_CAJA[1]-pz,0,pz-VLD_CAJA[3]));
 if(VLD.G)VLD.G.visible=d<18;if(d>9)return;
 if(!VLD.carga)VLD.carga=Promise.all(['valadares_detalle.json','valadares_jardin.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}))).then(([a,b])=>{VLD.D=a;VLD.J=b}).catch(e=>{VLD.carga=null;console.warn('valadares json',e)});
 if(!VLD.D)return;VLD.t=(VLD.t||0)+1;
 if(!VLD.G||VLD.t%4===0)for(const q of ZROOTS){const r=q.root;if(!r||!r.parent||!/^(sur|vincios)$/.test(r.name))continue;
  r.traverse(o=>{if(!o.isMesh||o.userData.trozo||VLD.mm.has(o)||!/^(tierra|aceras)/.test(o.name))return;VLD.mm.add(o);
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<VLD_CAJA[0]||b.min.x>VLD_CAJA[2]||b.max.z<VLD_CAJA[1]||b.min.z>VLD_CAJA[3])return;
   const real=o.userData.__trozosListos&&o.userData.materialReal?o.userData.materialReal:o.material;for(const m of[].concat(real))try{/^aceras/.test(o.name)?vldAcera(m):vldSuelo(m,VLD.J,'valadares')}catch(e){VLD.err='suelo '+e}});
  if(!VLD.ocu.has(r)){let hay=false;r.traverse(o=>{if(/^edificios/.test(o.name))hay=true});if(hay){VLD.ocu.add(r);vldOculta(r)}}}
 if(!VLD.G&&!VLD.haz){VLD.esp=VLD.esp||performance.now();if(performance.now()-VLD.esp<60000&&[[83.85,81.0],[83.5,83.15],[87.2,80.8],[87.5,79.25],[90.2,78]].some(p=>sueloRap(p[0],p[1])==null))return;
  VLD.haz=1;setTimeout(async ()=>{try{await tzMonta(()=>vldCrea(VLD.D,VLD.J))}catch(e){VLD.err=String(e)+' '+String(e.stack).slice(0,600);console.warn('valadares',e)}},400)}}
setInterval(()=>{try{vldChk()}catch(e){VLD.err=String(e)}},1300);
// las casas del catastro que ocupan los solares, triángulo a triángulo (paredes, tejados y piezas sueltas)
function vldOculta(root){const a=new THREE.Vector3();root.updateMatrixWorld(true);const CJ=VLD_SOL.map(Q=>{const X=Q.filter((_,i)=>i%2===0),Z=Q.filter((_,i)=>i%2);return[Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z)]});
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|piezas|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  const L=VLD_SOL.filter((Q,k)=>!(bb.max.x<CJ[k][0]||bb.min.x>CJ[k][2]||bb.max.z<CJ[k][1]||bb.min.z>CJ[k][3]));if(!L.length)return;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;let ch=0;
  for(let i=0;i+2<cnt;i+=3){let x=0,z=0;for(let k=0;k<3;k++){a.fromBufferAttribute(pos,I(i+k)).applyMatrix4(o.matrixWorld);x+=a.x/3;z+=a.z/3}if(!L.some(Q=>vldDen(Q,x,z)))continue;
   if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}
  if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;VLD.quitados+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});
 const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
 root.traverse(o=>{if(!o.isInstancedMesh||/farola/.test(o.name)||o.userData.arrB)return;let c=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);if(VLD_SOL.some(Q=>vldDen(Q,W4.elements[12],W4.elements[14]))){o.setMatrixAt(i,Z4);c++}}if(c)o.instanceMatrix.needsUpdate=true})}
async function vldCrea(D,JD){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='valadares_detalle';let sd=83;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.88},o));
 const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const mota=(x,w,h,k,a)=>{for(let i=0;i<k;i++){const v=rn()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${rn()*a})`;x.fillRect(rn()*w,rn()*h,2,2)}};
 // ---- muros, sebes, parras y postes: las piezas de bouzas.js
 await tzCede();try{const r=new THREE.Group(),pz={id:'valadares'};bzCrea(r,JD,pz);if(pz.G){r.remove(pz.G);G.add(pz.G)}}catch(e){VLD.err='jardín '+e}
 await tzCede();{const ES=['eu','pi','fr','ma','ab'];let n=0;D.arb.forEach(([x,z,y,e,r,h],i)=>{if(LT&&i%3)return;if(arbPon(x,y-.004,z,r,h,ES[e]))n++});VLD.arb=n}
 // ---- materiales
 await tzCede();const GRA=M({map:tex(128,128,(x,n)=>{x.fillStyle='#776f62';x.fillRect(0,0,n,n);for(let r=0;r<8;r++)for(let k=-1;k<4;k++){const v=(rn()-.5)*32;x.fillStyle=`rgb(${158+v},${149+v},${131+v})`;x.fillRect(k*36+(r%2)*18+1,r*16+1,34,14)}mota(x,n,n,1600,.14);for(let i=0;i<26;i++){x.fillStyle=`rgba(${70+rn()*30},${78+rn()*24},48,${rn()*.22})`;x.beginPath();x.arc(rn()*n,rn()*n,3+rn()*9,0,7);x.fill()}})}),
  TEJ=M({map:tex(128,128,(x,n)=>{x.fillStyle='#8d4630';x.fillRect(0,0,n,n);for(let r=0;r<8;r++)for(let k=0;k<8;k++){const v=(rn()-.5)*34;x.fillStyle=`rgb(${172+v},${86+v*.6},${58+v*.4})`;x.fillRect(k*16+1,r*16,12,14)}}),side:THREE.DoubleSide}),
  JAB=M({roughness:1,map:tex(128,128,(x,n)=>{x.fillStyle='#b9a98c';x.fillRect(0,0,n,n);mota(x,n,n,2600,.13)}),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  HOR=M({map:tex(128,128,(x,n)=>{x.fillStyle='#a5a29a';x.fillRect(0,0,n,n);mota(x,n,n,1800,.11);x.fillStyle='rgba(40,40,38,.25)';x.fillRect(0,0,n,1.5);x.fillRect(0,0,1.5,n)}),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  LAD=M({map:tex(128,128,(x,n)=>{x.fillStyle='#a58f7c';x.fillRect(0,0,n,n);for(let r=0;r<16;r++)for(let k=-1;k<8;k++){const v=(rn()-.5)*30;x.fillStyle=`rgb(${166+v},${92+v*.6},${66+v*.5})`;x.fillRect(k*16+(r%2)*8+.7,r*8+.7,14.6,6.6)}})}),
  CHA=M({roughness:.55,metalness:.15,map:tex(128,128,(x,n)=>{x.fillStyle='#e7eae9';x.fillRect(0,0,n,n);for(let i=0;i<16;i++){x.fillStyle='rgba(70,80,84,.28)';x.fillRect(i*8,0,1.6,n);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(i*8+2,0,1.6,n)}})}),
  VCO=M({vertexColors:true}),CRI=M({color:0x3d5563,roughness:.12,metalness:.35}),VID=M({color:0xa9c8cf,roughness:.1,metalness:.1,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide});
 const cara=(w,h,f)=>M({map:tex(w,h,f),side:THREE.DoubleSide,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 await tzCede();const PZ=new Map(),C3=new THREE.Color(),add=(m,g,col)=>{g=g.index?g.toNonIndexed():g;if(m===VCO){C3.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i]=C3.r;a[3*i+1]=C3.g;a[3*i+2]=C3.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));if(g.attributes.uv)g.deleteAttribute('uv')}if(!PZ.has(m))PZ.set(m,[]);PZ.get(m).push(g)};
 const uvk=(g,k)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,u=[];for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));ay>ax&&ay>az?u.push(p.getX(i)*k*1.8,p.getZ(i)*k*1.8):ax>az?u.push(p.getZ(i)*k*1.8,p.getY(i)*k):u.push(p.getX(i)*k*1.8,p.getY(i)*k)}g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g};
 // marco local: u, v en planta (v = u girado 90º), h hacia arriba. Vista desde +v, la izquierda es u0
 const marco=(x0,z0,an,y0)=>{const c=Math.cos(an),s=Math.sin(an),pon=g=>{g.rotateY(-an);g.translate(x0,y0,z0);return g};
  return{W:(u,v)=>[x0+u*c-v*s,z0+u*s+v*c],y0,geo:(m,g,col)=>add(m,m===VCO?pon(g):(g=>pon(uvk(g,16)))(g),col),liso:(m,g)=>add(m,pon(g.index?g.toNonIndexed():g)),
   caja(m,u0,u1,v0,v1,h0,h1,col){const g=new THREE.BoxGeometry(u1-u0,h1-h0,v1-v0);g.translate((u0+u1)/2,(h0+h1)/2,(v0+v1)/2);this.geo(m,g,col)},
   cil(m,u,v,r0,r1,h0,h1,n,col,gi=0){const g=new THREE.CylinderGeometry(r1,r0,h1-h0,n);g.rotateY(gi);g.translate(u,(h0+h1)/2,v);this.geo(m,g,col)},
   // paño dibujado de (ua,va) a (ub,vb), de izquierda a derecha según se mira
   pano(m,ua,va,ub,vb,h0,h1){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([ua,h0,va,ub,h0,vb,ub,h1,vb,ua,h0,va,ub,h1,vb,ua,h1,va],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();this.liso(m,g)},
   agua(mt,mm,u0,u1,v0,v1,h0,h1,al=.006,col){const vm=(v0+v1)/2,k=(h1-h0)/((v1-v0)/2),g=new THREE.BufferGeometry(),p=[],q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),e=.004;
    q([u0-al,h0-al*k+e,v1+al],[u1+al,h0-al*k+e,v1+al],[u1+al,h1+e,vm],[u0-al,h1+e,vm]);q([u1+al,h0-al*k+e,v0-al],[u0-al,h0-al*k+e,v0-al],[u0-al,h1+e,vm],[u1+al,h1+e,vm]);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geo(mt,g);
    const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([u1,h0,v1,u1,h0,v0,u1,h1,vm,u0,h0,v0,u0,h0,v1,u0,h1,vm],3));t.computeVertexNormals();this.geo(mm,t,col)},
   // cubierta a dos aguas con la cumbrera a lo largo de v
   aguaV(mt,mm,u0,u1,v0,v1,h0,h1,al=.006,col){const um=(u0+u1)/2,k=(h1-h0)/((u1-u0)/2),g=new THREE.BufferGeometry(),p=[],q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),e=.004;
    q([u1+al,h0-al*k+e,v1+al],[u1+al,h0-al*k+e,v0-al],[um,h1+e,v0-al],[um,h1+e,v1+al]);q([u0-al,h0-al*k+e,v0-al],[u0-al,h0-al*k+e,v1+al],[um,h1+e,v1+al],[um,h1+e,v0-al]);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geo(mt,g);
    const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([u0,h0,v1,u1,h0,v1,um,h1,v1,u1,h0,v0,u0,h0,v0,um,h1,v0],3));t.computeVertexNormals();this.geo(mm,t,col)},
   // cubierta a cuatro aguas
   cuatro(mt,u0,u1,v0,v1,h0,h1,al=.006){const L=u1-u0+2*al,A=v1-v0+2*al,r=Math.max(0,(L-A)/2),um=(u0+u1)/2,vm=(v0+v1)/2,a=[u0-al,h0,v0-al],b=[u1+al,h0,v0-al],c_=[u1+al,h0,v1+al],d=[u0-al,h0,v1+al],e=[um-r,h1,vm],f=[um+r,h1,vm],g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([...d,...c_,...f,...d,...f,...e,...b,...a,...e,...b,...e,...f,...c_,...b,...f,...a,...d,...e],3));g.computeVertexNormals();this.geo(mt,g)}}};
 const suelo=(x,z,d=2.8)=>sueloRap(x,z)??d,rango=(F,L)=>{let a=9,b=-9;for(const[u,v]of L){const h=sueloRap(...F.W(u,v));if(h!=null){a=Math.min(a,h);b=Math.max(b,h)}}return a>8?[2.8,2.8]:[a,b]};
 const OSC='#2b2a28',BRO='#8d6b30',VDE='#2f5148',PIO='#8b8271';
 // solado pegado al terreno dentro de un polígono, sin pisar calzada
 const losa=async(m,Q,h=.004,p=.014,ks=14)=>{const X=Q.filter((_,i)=>i%2===0),Z=Q.filter((_,i)=>i%2),x0=Math.min(...X),z0=Math.min(...Z),nx=Math.ceil((Math.max(...X)-x0)/p),nz=Math.ceil((Math.max(...Z)-z0)/p),H=new Map(),al=(i,j)=>{const k=i*4096+j;if(!H.has(k))H.set(k,sueloRap(x0+i*p,z0+j*p));return H.get(k)},P=[],U=[];
  for(let j=0;j<nz;j++){await tzCede();for(let i=0;i<nx;i++){const x=x0+(i+.5)*p,z=z0+(j+.5)*p;if(!vldDen(Q,x,z)||cell(x,z).t===2)continue;const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>{const y=al(a,b);return y==null?null:[x0+a*p,y+h,z0+b*p]});if(c.some(q=>!q))continue;for(const k of[0,1,2,0,2,3]){P.push(...c[k]);U.push(c[k][0]*ks,c[k][2]*ks)}}}
  if(!P.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();add(m,g)};
 // muro de granito que sigue el terreno, con barandilla verde encima
 const muro=async(Q,alto,rej,mat=GRA)=>{for(let i=0;i+3<Q.length;i+=2){await tzCede();const ax=Q[i],az=Q[i+1],L=Math.hypot(Q[i+2]-ax,Q[i+3]-az),an=Math.atan2(Q[i+3]-az,Q[i+2]-ax),n=Math.max(1,Math.round(L/.06)),d=L/n;for(let k=0;k<n;k++){const x=ax+Math.cos(an)*d*(k+.5),z=az+Math.sin(an)*d*(k+.5);if(cell(x,z).t===2)continue;const e=d/2,F=marco(x,z,an,Math.max(suelo(x,z),suelo(x-Math.cos(an)*e,z-Math.sin(an)*e),suelo(x+Math.cos(an)*e,z+Math.sin(an)*e)));F.caja(mat,-d/2-.001,d/2+.001,-.004,.004,-.05,alto);
   if(rej){F.caja(VCO,-d/2,d/2,-.0009,.0009,alto+.022,alto+.0245,VDE);F.caja(VCO,-d/2,d/2,-.0009,.0009,alto+.003,alto+.005,VDE);for(let q=0;q<(LT?3:9);q++){const u=-d/2+d*(q+.5)/(LT?3:9);F.caja(VCO,u-.0005,u+.0005,-.0005,.0005,alto,alto+.024,VDE)}}}}};
 const cruz=(F,u,v,h,H,m=GRA)=>{F.caja(m,u-.0022,u+.0022,v-.0022,v+.0022,h,h+H);F.caja(m,u-.0022,u+.0022,v-H*.3,v+H*.3,h+H*.62,h+H*.62+.0045)};
 const plat=(x,z,s=1)=>arbPon(x,suelo(x,z)-.002,z,.043*s,.135*s,'fr',0x6f9a45);
 // ================= Igrexa de Santo André =================
 await tzCede();{const an=-.48,F0=marco(83.83,81.03,an,0),[ya,yb]=rango(F0,[[-.27,0],[-.2,.06],[0,-.06],[0,.06],[.14,-.06],[.14,.06],[.16,-.09]]),F=marco(83.83,81.03,an,yb-.004),b=ya-yb-.02;VLD.ig=[83.83,yb,81.03];
  // nave, capilla mayor y sacristía
  F.caja(GRA,-.172,.142,-.063,.063,b,.012);F.caja(GRA,-.17,.14,-.06,.06,.0,.146);F.caja(GRA,-.172,.143,-.063,.063,.142,.150);F.agua(TEJ,GRA,-.17,.14,-.06,.06,.150,.204,.006);
  await tzCede();F.caja(GRA,-.272,-.166,-.070,.070,b,.012);F.caja(GRA,-.27,-.168,-.068,.068,0,.172);F.caja(GRA,-.274,-.164,-.072,.072,.170,.179);F.cuatro(TEJ,-.27,-.168,-.068,.068,.179,.232,.006);cruz(F,-.219,0,.230,.024);
  for(const u of[-.267,-.171])for(const v of[-.065,.065]){F.caja(GRA,u-.005,u+.005,v-.005,v+.005,.179,.194);F.cil(GRA,u,v,.0062,.0062,.194,.197,8);F.cil(GRA,u,v,.0048,.0012,.197,.215,8);const g=new THREE.SphereGeometry(.0032,8,6);g.translate(u,.217,v);F.geo(GRA,g)}
  F.caja(GRA,-.155,-.085,.058,.092,b,.095);F.agua(TEJ,GRA,-.155,-.085,.024,.092,.095,.128,.004);
  // contrafuertes, ventanas y puerta lateral
  await tzCede();for(const v of[-1,1]){for(const u of[-.06,.03,.115])F.caja(GRA,u-.006,u+.006,v>0?.060:-.070,v>0?.070:-.060,b,.118);for(const u of[-.015,.072]){F.caja(GRA,u-.011,u+.011,v*.0615-.0015,v*.0615+.0015,.066,.122);F.caja(VCO,u-.007,u+.007,v*.0625-.0014,v*.0625+.0014,.071,.117,OSC)}}
  F.caja(VCO,-.225,-.213,.0672,.0692,.075,.125,OSC);F.caja(VCO,-.225,-.213,-.0692,-.0672,.075,.125,OSC);
  // fachada al este: pilastras, puerta en arco, óculo, piñón con cruz
  await tzCede();for(const v of[-.056,.056])F.caja(GRA,.138,.147,v-.006,v+.006,b,.152);F.caja(GRA,.138,.146,-.024,.024,b,.082);F.caja(VCO,.1452,.1474,-.0145,.0145,0,.056,'#5a3a26');
  {const g=new THREE.CylinderGeometry(.0145,.0145,.0022,18,1,false,0,Math.PI);g.rotateZ(Math.PI/2);g.rotateX(0);g.translate(.1463,.056,0);F.geo(VCO,g,'#5a3a26')}F.caja(GRA,.140,.149,-.028,.028,.080,.086);
  {const g=new THREE.CylinderGeometry(.0125,.0125,.003,18);g.rotateZ(Math.PI/2);g.translate(.1405,.120,0);F.geo(GRA,g);const q=new THREE.CylinderGeometry(.009,.009,.004,18);q.rotateZ(Math.PI/2);q.translate(.141,.120,0);F.geo(VCO,q,OSC)}cruz(F,.140,0,.206,.026);
  // torre: fuste, cuerpo de campanas, balaustrada, segundo cuerpo y pirámide
  await tzCede();const cu=.112,cv=-.093,sq=(m,r,h0,h1,c)=>F.caja(m,cu-r,cu+r,cv-r,cv+r,h0,h1,c);sq(GRA,.033,b,.02);sq(GRA,.030,.02,.232);sq(GRA,.034,.150,.157);sq(GRA,.035,.232,.241);
  for(const h of[.06,.115,.185])for(const s of[-1,1]){F.caja(VCO,cu-.004,cu+.004,cv+s*.0305-.001,cv+s*.0305+.001,h,h+.022,OSC);F.caja(VCO,cu+s*.0305-.001,cu+s*.0305+.001,cv-.004,cv+.004,h,h+.022,OSC)}
  for(const u of[-1,1])for(const v of[-1,1])F.caja(GRA,cu+u*.0215-.0075,cu+u*.0215+.0075,cv+v*.0215-.0075,cv+v*.0215+.0075,.241,.300);sq(VCO,.012,.241,.300,'#3a3732');for(const s of[-1,1]){F.caja(GRA,cu-.016,cu+.016,cv+s*.0245-.004,cv+s*.0245+.004,.284,.300);F.caja(GRA,cu+s*.0245-.004,cu+s*.0245+.004,cv-.016,cv+.016,.284,.300)}
  await tzCede();for(let k=0;k<4;k++){const a=k*Math.PI/2,g=new THREE.SphereGeometry(.0085,9,6,0,6.2832,0,1.6);g.scale(1,1.25,1);g.translate(cu+Math.cos(a)*.0225,.262,cv+Math.sin(a)*.0225);F.geo(VCO,g,BRO)}
  sq(GRA,.038,.300,.309);for(const s of[-1,1]){F.caja(GRA,cu-.036,cu+.036,cv+s*.0345-.002,cv+s*.0345+.002,.324,.329);F.caja(GRA,cu+s*.0345-.002,cu+s*.0345+.002,cv-.036,cv+.036,.324,.329);for(let k=-3;k<=3;k++){F.cil(GRA,cu+k*.0098,cv+s*.0345,.0017,.0017,.309,.325,5);F.cil(GRA,cu+s*.0345,cv+k*.0098,.0017,.0017,.309,.325,5)}}
  await tzCede();F.cil(GRA,cu,cv,.0245,.0235,.309,.365,8,null,Math.PI/8);for(let k=0;k<8;k+=2){const a=k*Math.PI/4;const g=new THREE.BoxGeometry(.002,.026,.008);g.rotateY(-a);g.translate(cu+Math.cos(a)*.0226,.342,cv+Math.sin(a)*.0226);F.geo(VCO,g,OSC)}F.cil(GRA,cu,cv,.028,.028,.365,.372,8,null,Math.PI/8);F.cil(GRA,cu,cv,.0255,.0022,.372,.428,8,null,Math.PI/8);cruz(F,cu,cv,.427,.026);
  // cementerio en terraza alrededor de la iglesia: muro de contención, nichos al sur, panteones y cruces
  await tzCede();const TE=[83.480,81.262,83.480,81.182,83.622,81.030,83.90,80.880,84.02,80.822,84.122,81.004,83.84,81.158,83.60,81.232],Y=F.y0;
  {const sh=new THREE.Shape();for(let i=0;i<TE.length;i+=2)i?sh.lineTo(TE[i],-TE[i+1]):sh.moveTo(TE[i],-TE[i+1]);const g=new THREE.ExtrudeGeometry(sh,{depth:.003-b+.03,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,Y+b-.03,0);add(GRA,uvk(g,16));const t=new THREE.ShapeGeometry(sh);t.rotateX(-Math.PI/2);t.translate(0,Y+.0045,0);add(HOR,uvk(t,16))}
  for(const[i0,i1]of[[0,8],[10,16]])for(let i=i0;i+3<=i1+1;i+=2){const j=(i+2)%TE.length,ax=TE[i],az=TE[i+1],L=Math.hypot(TE[j]-ax,TE[j+1]-az),N=marco(ax,az,Math.atan2(TE[j+1]-az,TE[j]-ax),Y);N.caja(GRA,0,L,-.0035,.0035,0,.014);N.caja(VCO,0,L,-.0008,.0008,.036,.038,VDE);for(let u=.004;u<L;u+=LT?.02:.0075)N.caja(VCO,u-.0005,u+.0005,-.0005,.0005,.013,.037,VDE)}
  for(let k=0;k<5;k++)F.caja(GRA,.19,.203+.010*k,-.030,.030,b-.02,.000-.0075*k);
  const NIC=cara(256,128,(x,W,H)=>{x.fillStyle='#d9d5ca';x.fillRect(0,0,W,H);for(let j=0;j<3;j++)for(let i=0;i<8;i++){const t=rn(),X=i*32,Y=j*42;x.fillStyle=t<.55?'#ece9e2':t<.8?'#55524d':'#a9a294';x.fillRect(X+3,Y+4,26,35);x.fillStyle=t<.55?'rgba(60,60,60,.55)':'rgba(230,220,190,.7)';for(let l=0;l<3;l++)x.fillRect(X+8,Y+11+l*5,16-rn()*6,1.8);if(rn()<.7){x.fillStyle=['#d6324a','#f0c419','#fff','#e86aa6','#7a3fb0'][rn()*5|0];for(let f=0;f<5;f++){x.beginPath();x.arc(X+16+(rn()-.5)*13,Y+33+(rn()-.5)*4,2.3,0,7);x.fill()}}}});
  for(const[u,v,g]of[[-.128,-.0865,0],[-.056,-.0868,0],[.016,-.0872,0],[-.318,.022,1]]){await tzCede();const[x,z]=F.W(u,v),N=marco(x,z,g?an-Math.PI/2:an+Math.PI*0,Y);N.caja(VCO,-.034,.034,-.009,.009,0,.060,'#d9d5ca');N.caja(GRA,-.036,.036,-.010,.011,.060,.065);N.pano(NIC,-.034,.0094,.034,.0094,.006,.058);cruz(N,0,0,.065,.016)}
  await tzCede();for(let u=-.05;u<.13;u+=.036){const[x,z]=F.W(u,.080);const N=marco(x,z,an,Y+.004),t=rn();N.caja(t<.5?GRA:VCO,-.013,.013,-.007,.007,-.01,.010,'#4c4a47');N.caja(VCO,-.0115,.0115,-.0058,.0058,.010,.0125,t<.5?'#c9c4b8':'#6a6864');cruz(N,-.010,0,.012,.026+rn()*.010)}
  // explanada de jabre con plátanos, palco da música y Calvario
  await losa(JAB,[84.0,80.80,84.05,80.785,84.43,80.70,84.70,80.65,84.34,80.875,84.13,81.02]);
  await muro([84.15,80.776,84.43,80.688,84.70,80.645,84.45,80.785],.020,true);await muro([84.335,80.885,84.13,81.022],.022,false);
  await tzCede();for(const[u,v]of[[.21,-.13],[.27,-.15],[.33,-.16],[.21,-.055],[.285,-.085],[.36,-.10],[.43,-.115]]){const[x,z]=F.W(u,v);if(cell(x,z).t!==2)plat(x,z,.8+rn()*.35)}
  await tzCede();{const[x,z]=F.W(.315,.045),y=suelo(x,z),K=marco(x,z,an,y);K.caja(GRA,-.055,.055,-.032,.032,-.03,.016);K.caja(VCO,-.055,.055,.027,.032,.016,.085,'#e9e6dc');for(const s of[-.05,.05])K.caja(VCO,s-.003,s+.003,-.030,-.024,.016,.092,'#e9e6dc');
   const g=new THREE.BoxGeometry(.13,.005,.078);g.rotateX(.13);g.translate(0,.092,-.003);K.geo(VCO,g,'#f2f0e9');for(let k=0;k<3;k++)K.caja(GRA,.057+.006*k,.063+.006*k,-.014,.014,-.03,.012-.005*k);VLD.palco=[x,y,z]}
  await tzCede();{const L=[[84.26,80.775,.060],[84.285,80.762,.078],[84.31,80.749,.060]];for(const[x,z,H]of L){const y=suelo(x,z),C=marco(x,z,an+Math.PI/2,y);C.caja(GRA,-.010,.010,-.010,.010,-.02,.006);C.caja(GRA,-.007,.007,-.007,.007,.006,.012);C.cil(GRA,0,0,.0030,.0024,.012,H,8);cruz(C,0,0,H,.030)}}
  for(const[u,v]of[[.185,.03],[.185,-.03],[.40,-.02]]){const[x,z]=F.W(u,v);const L=marco(x,z,0,suelo(x,z));L.cil(VCO,0,0,.0045,.0018,0,.012,8,VDE);L.cil(VCO,0,0,.0014,.0012,.012,.088,6,VDE);L.cil(VCO,0,0,.0030,.0048,.088,.099,6,'#efe6c8');L.cil(VCO,0,0,.0056,.001,.099,.106,6,VDE)}
  for(const[u,v]of[[-.185,-.082],[-.335,-.02]])arbPon(...((q)=>[q[0],Y,q[1]])(F.W(u,v)),.011,.085,'ab')}
 // ================= CEP A Igrexa-Valadares =================
 await tzCede();{const an=-.68,F0=marco(83.52,83.135,an,0),[ya,yb]=rango(F0,[[-.27,.085],[-.22,-.085],[.22,.085],[.24,-.085],[0,0]]),F=marco(83.52,83.135,an,yb-.002),b=ya-yb-.03;VLD.cep=[83.52,yb,83.135];
  const VEN=cara(1024,256,(x,W,H)=>{for(let r=0;r<32;r++)for(let k=-1;k<64;k++){const v=(rn()-.5)*26;x.fillStyle=`rgb(${165+v},${92+v*.6},${66+v*.5})`;x.fillRect(k*16+(r%2)*8,r*8,15.2,7.2)}x.globalCompositeOperation='destination-over';x.fillStyle='#a58f7c';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
   x.fillStyle='#d9d4c8';x.fillRect(0,122,W,12);x.fillStyle='#b9b4a8';x.fillRect(0,236,W,20);for(const y of[34,154])for(let i=0;i<8;i++){x.fillStyle='#e8e6df';x.fillRect(i*128+14,y-4,100,66);x.fillStyle='#31424d';x.fillRect(i*128+18,y,92,58);x.fillStyle='rgba(190,215,230,.35)';x.fillRect(i*128+20,y+2,42,54);x.fillStyle='#e8e6df';for(const d of[30,61])x.fillRect(i*128+18+d,y,3,58);if(rn()<.5){x.fillStyle='rgba(235,232,220,.85)';x.fillRect(i*128+18,y,30,16+rn()*24)}}});
  F.caja(LAD,-.27,.22,.0,.085,b,.170);F.pano(VEN,-.27,.0856,.22,.0856,.0,.170);F.pano(VEN,.2206,.085,.2206,0,.0,.170);F.caja(VCO,-.278,.228,-.008,.093,.168,.174,'#e2e0d8');
  F.agua(M({color:0xa9cfc2,roughness:.5,metalness:.2,side:THREE.DoubleSide}),VCO,-.27,.22,.0,.085,.174,.196,.008,'#a9cfc2');F.caja(CRI,-.09,.05,.030,.055,.186,.199);
  // pavillón cubierto: paneles blancos, zócalo y cubierta de chapa
  await tzCede();F.caja(CHA,-.22,.24,-.085,-.004,b,.186);F.caja(VCO,-.221,.241,-.0862,-.003,b,.034,'#b7b3a8');F.agua(CHA,CHA,-.22,.24,-.085,-.004,.186,.214,.006);for(let u=-.19;u<.22;u+=.082)F.caja(CRI,u,u+.055,-.0858,-.084,.122,.150);
  F.caja(VCO,.2395,.2412,-.055,-.030,0,.052,'#3d5a72');
  // rótulo y entrada
  const ROT=cara(1024,96,(x,W,H)=>{x.fillStyle='#f3f1ea';x.fillRect(0,0,W,H);x.fillStyle='#1f5c8c';x.font='bold 60px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CEP IGREXA - VALADARES',W/2,H/2+3,980)});F.pano(ROT,-.10,.0866,.08,.0866,.084,.101);
  F.caja(VCO,-.03,.012,.085,.112,.062,.067,'#a9cfc2');for(const u of[-.027,.009])F.caja(VCO,u-.0015,u+.0015,.108,.111,b,.063,'#d8d5cc');F.caja(CRI,-.022,.004,.0858,.0872,0,.056);
  // pista con sus líneas, valla y plátanos podados
  await losa(M({color:0x5d8f78,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),[[.255,-.035],[.255,.075],[.43,.045],[.43,-.03]].flatMap(q=>F.W(...q)),.005,.012);
  await losa(HOR,[[-.31,.09],[-.31,.13],[.22,.125],[.25,.09]].flatMap(q=>F.W(...q)),.004,.012);
  for(const u of[.27,.41]){const[x,z]=F.W(u,.012),C=marco(x,z,an,suelo(x,z)),s=u<.3?1:-1;C.cil(VCO,0,0,.0018,.0018,0,.072,6,'#7f8b92');C.caja(VCO,s*.010-.0008,s*.010+.0008,-.012,.012,.066,.088,'#f3f3f0');C.caja(VCO,0,s>0?.010:.0001,-.001,.001,.070,.073,'#7f8b92')}
  await tzCede();await muro([[-.300,.03],[-.292,.128],[-.02,.128]].flatMap(q=>F.W(...q)),.026,false,HOR);await muro([[.03,.128],[.24,.122],[.42,.060],[.455,-.01]].flatMap(q=>F.W(...q)),.026,false,HOR);
  for(let u=-.12;u<.44;u+=.062){const[x,z]=F.W(u,u<.25?-.103:-.048);if(cell(x,z).t===2)continue;arbPon(x,suelo(x,z)-.002,z,.020,.072,'fr',0x86a84e)}}
 // ================= O Pedregal: pavillón, Centro Veciñal e piscina =================
 await tzCede();{const an=-.52,F0=marco(86.95,80.83,an,0),[ya,yb]=rango(F0,[[.15,.0],[.56,.0],[.56,.18],[.15,.18],[-.14,.09],[.14,.09],[-.14,.29],[.14,.29]]),F=marco(86.95,80.83,an,yb-.002),b=ya-yb-.03;VLD.ped=[86.95,yb,80.83];
  // mural propio: un pez azul y rojo que se deshace en pétalos, sobre la chapa clara
  const MUR=cara(1024,512,(x,W,H)=>{x.fillStyle='#dfe3e2';x.fillRect(0,0,W,H);for(let i=0;i<W;i+=12){x.fillStyle='rgba(70,80,84,.16)';x.fillRect(i,0,2,H);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(i+3,0,2,H)}
   const T=(c,p)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()};T('#4fa7a5',[[190,360],[330,360],[260,210]]);T('#e0c13c',[[790,130],[850,120],[870,230]]);T('#4fa7a5',[[850,130],[930,130],[930,230],[880,220]]);T('#7cc0d8',[[520,400],[700,380],[640,440]]);
   x.fillStyle='#2f6fb0';x.beginPath();x.moveTo(250,250);x.lineTo(120,140);x.quadraticCurveTo(190,240,140,370);x.closePath();x.fill();
   x.fillStyle='#b8485a';x.beginPath();x.moveTo(240,255);x.bezierCurveTo(400,110,640,110,860,300);x.bezierCurveTo(700,380,420,400,240,255);x.fill();x.fillStyle='#2f6fb0';x.beginPath();x.moveTo(600,150);x.bezierCurveTo(720,170,820,230,880,305);x.bezierCurveTo(800,350,720,350,640,335);x.bezierCurveTo(690,270,670,200,600,150);x.fill();x.fillStyle='#8fc3e6';x.beginPath();x.moveTo(660,300);x.quadraticCurveTo(780,350,872,308);x.quadraticCurveTo(770,372,650,336);x.fill();
   x.fillStyle='#2f6fb0';x.beginPath();x.moveTo(430,150);x.quadraticCurveTo(520,70,600,130);x.lineTo(560,160);x.closePath();x.fill();
   for(let i=0;i<170;i++){const t=rn(),X=270+t*400,Y=250+(rn()-.5)*170*Math.sin(.4+t*2.4);x.save();x.translate(X,Y);x.rotate(rn()*6.28);x.fillStyle=['#e8707c','#d9485a','#f2a3a6','#c43a4c'][rn()*4|0];x.beginPath();x.ellipse(0,0,15,9,0,0,7);x.fill();x.restore()}
   for(let i=0;i<34;i++){x.save();x.translate(60+rn()*230,120+rn()*230);x.rotate(rn()*6.28);x.fillStyle=rn()<.5?'#d9485a':'#e8707c';x.beginPath();x.ellipse(0,0,9,5,0,0,7);x.fill();x.restore()}
   x.fillStyle='#10202c';x.beginPath();x.arc(812,268,11,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(815,264,4,0,7);x.fill();x.fillStyle='#8d8f8b';x.fillRect(0,H-70,W,70);x.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<W;i+=64)x.fillRect(i,H-70,2,70)});
  F.caja(CHA,.15,.56,.004,.185,b,.225);F.aguaV(M({color:0xb9c6c2,roughness:.5,metalness:.25,side:THREE.DoubleSide}),CHA,.15,.56,.004,.185,.225,.262,.006);F.pano(MUR,.56,.0034,.15,.0034,0,.225);F.caja(VCO,.347,.363,.0,.188,.256,.272,'#c9b04a');
  F.caja(HOR,.13,.165,-.006,.05,b,.20);F.caja(VCO,.1495,.1505,.06,.18,.16,.20,'#3a4a54');for(let v=.03;v<.17;v+=.032)F.caja(CRI,.5602,.5612,v,v+.022,.165,.20);
  // Centro Veciñal: dos plantas blancas, porche de pilares y terraza con baranda de cristal
  await tzCede();F.caja(VCO,-.145,.15,.115,.295,b,.082,'#dcdad2');F.caja(VCO,-.145,.15,.150,.295,.082,.166,'#eceae3');F.caja(VCO,-.150,.152,.072,.300,.078,.086,'#f1efe8');F.caja(VCO,-.150,.152,.146,.300,.164,.171,'#f1efe8');for(let u=-.135;u<.15;u+=.054)F.caja(VCO,u-.0025,u+.0025,.078,.083,b,.080,'#d2cfc6');
  for(let u=-.135;u<.125;u+=.054){F.caja(CRI,u+.004,u+.050,.1135,.1155,.004,.070);F.caja(CRI,u+.004,u+.050,.1485,.1505,.094,.150)}F.caja(VID,-.148,.150,.0735,.0745,.086,.108);F.caja(VCO,-.05,.03,.20,.26,.170,.196,'#c9c7bf');
  for(const v of[.13,.18,.23])F.caja(CRI,-.1460,-.1448,v+.03,v+.062,.10,.145);
  const RPV=cara(1024,96,(x,W,H)=>{x.fillStyle='#f1efe8';x.fillRect(0,0,W,H);x.fillStyle='#26536b';x.font='bold 52px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CENTRO VECIÑAL · O PEDREGAL',W/2,H/2+3,980)});F.pano(RPV,.10,.1482,-.12,.1482,.151,.165);
  // plaza de losas con la pérgola de hormigón y la tuya
  await losa(HOR,[[-.03,.012],[.13,.012],[.13,.112],[-.14,.112],[-.15,.082]].flatMap(q=>F.W(...q)),.004,.012,40);
  {const[x,z]=F.W(.055,.03),y=suelo(x,z),K=marco(x,z,an,y);for(const u of[-.06,.05])K.caja(HOR,u-.004,u+.004,-.004,.004,-.02,.070);K.caja(HOR,-.068,.06,-.0045,.0045,.070,.080)}{const[x,z]=F.W(-.06,.055);arbPon(x,suelo(x,z)-.002,z,.036,.135,'ab')}
  for(const[u,v]of[[.02,.06],[.085,.075]]){const[x,z]=F.W(u,v),B=marco(x,z,an,suelo(x,z));B.caja(HOR,-.014,-.010,-.004,.004,0,.011);B.caja(HOR,.010,.014,-.004,.004,0,.011);B.caja(VCO,-.016,.016,-.0045,.0045,.011,.0135,'#7a5a3c')}
  // piscina municipal
  await tzCede();{const Q=marco(87.80,80.585,-.42,0),[pa,pb]=rango(Q,[[-.2,-.06],[.2,-.06],[.2,.06],[-.2,.06]]),S=marco(87.80,80.585,-.42,pb-.002),c=pa-pb-.03;S.caja(VCO,-.20,.20,-.062,.062,c,.102,'#dfe0da');S.caja(VCO,-.201,.201,-.063,.063,c,.022,'#8f9290');S.agua(M({color:0x9b6f5c,roughness:.6,metalness:.15,side:THREE.DoubleSide}),VCO,-.20,.20,-.062,.062,.102,.140,.006,'#dfe0da');
   for(let u=-.18;u<.16;u+=.058)for(const v of[-.0626,.0626])S.caja(CRI,u,u+.044,v-.001,v+.001,.045,.088);const RPI=cara(512,96,(x,W,H)=>{x.fillStyle='#1f79a8';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 54px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('PISCINA MUNICIPAL',W/2,H/2+3,490)});S.pano(RPI,.05,-.0642,-.09,-.0642,.026,.043)}}
 // ================= Centro Veciñal e Cultural, na Estrada de Valadares =================
 await tzCede();{const an=1.087,F0=marco(87.50,79.215,an,0),[ya,yb]=rango(F0,[[-.085,.055],[.085,.055],[.085,-.055],[-.085,-.055],[0,.07]]),yf=Math.max(...[[0,.062],[0,.08],[-.05,.085],[.05,.08],[0,.10]].map(q=>suelo(...F0.W(...q)))),F=marco(87.50,79.215,an,Math.max(yf-.003,yb-.02)),b=Math.min(ya,yf)-F.y0-.03;VLD.cc=[87.5,F.y0,79.215];
  const FAC=cara(1024,1024,(x,W,H)=>{x.fillStyle='#a59c8a';x.fillRect(0,0,W,H);for(let r=0;r<18;r++)for(let k=-1;k<10;k++){const v=(rn()-.5)*22;x.fillStyle=`rgb(${168+v},${158+v},${139+v})`;x.fillRect(k*114+(r%2)*57+1.5,r*57+1.5,111,54)}mota(x,W,H,5000,.09);
   const ven=(X,Y,w,h,n)=>{x.fillStyle='#e9e7e0';x.fillRect(X-5,Y-5,w+10,h+10);x.fillStyle='#33444f';x.fillRect(X,Y,w,h);x.fillStyle='rgba(195,215,226,.4)';x.fillRect(X,Y,w,h*.55);x.fillStyle='#4a4f52';for(let i=1;i<n;i++)x.fillRect(X+w*i/n-3,Y,6,h)};
   const vit=(X,Y,w,h)=>{x.fillStyle='#8f8878';x.fillRect(X-4,Y-4,w+8,h+8);const n=6,m=Math.round(h/46);for(let j=0;j<m;j++)for(let i=0;i<n;i++){x.fillStyle=['#2f63a8','#d99a2f','#8c8f90','#5b86b5','#b7b3a6','#234a7e','#c9b48a'][rn()*7|0];x.fillRect(X+i*w/n+2,Y+j*h/m+2,w/n-4,h/m-4)}};
   // planta alta: ventanales corridos y vidriera; planta media: ventanas pequeñas; bajo: puerta con reja y rótulo de la escuela de música
   x.fillStyle='#8c8472';x.fillRect(0,0,W,30);ven(30,110,230,150,3);ven(300,110,130,150,1);ven(470,110,240,150,3);vit(760,100,220,170);x.fillStyle='#8c8472';x.fillRect(0,300,W,36);for(const X of[50,230,400,570])ven(X,440,82,110,1);x.fillStyle='#23272a';for(let i=0;i<=22;i++)x.fillRect(370+i*15,520,3,60);x.fillRect(370,518,334,5);vit(760,400,220,240);
   x.fillStyle='#5f594d';x.fillRect(300,600,440,44);x.fillStyle='#f3efe2';x.font='bold 25px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Escola de Música · Unión Musical',520,622,420);x.fillStyle='#5a2520';x.fillRect(470,690,220,334);x.fillStyle='#3a1613';for(let i=0;i<5;i++)for(let j=0;j<6;j++)x.fillRect(480+i*42,706+j*52,30,38);
   x.fillStyle='#7d7565';x.fillRect(0,930,470,94);x.fillRect(690,930,334,94);for(const X of[60,250])ven(X,730,140,130,2);vit(760,720,220,150)});
  F.caja(GRA,-.085,.085,-.055,.055,b,.232);F.pano(FAC,-.085,.0556,.085,.0556,0,.216);for(const s of[-1,1]){for(const h of[.095,.165])for(let v=-.035;v<.04;v+=.036)F.caja(CRI,s*.0853-.0007,s*.0853+.0007,v-.010,v+.010,h,h+.034)}
  for(const h of[.095,.165])for(let u=-.06;u<.07;u+=.04)F.caja(CRI,u-.010,u+.010,-.0558,-.0546,h,h+.032);
  const LET=cara(1024,110,(x,W,H)=>{x.fillStyle='#77796f';x.fillRect(0,0,W,H);mota(x,W,H,900,.12);x.fillStyle='#fbfaf4';x.font='bold 50px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Centro Veciñal e Cultural de Valladares',W/2+34,H/2+3,900);x.fillStyle='#b8352c';x.beginPath();x.moveTo(26,34);x.lineTo(70,34);x.lineTo(48,80);x.closePath();x.fill()});
  F.caja(HOR,-.089,.089,-.058,.062,.216,.236);F.pano(LET,-.089,.0626,.089,.0626,.216,.236);F.caja(HOR,-.088,.088,-.057,.061,.236,.240);F.caja(VCO,-.0895,-.0885,.02,.06,.12,.123,'#2c2f31');
  // escalera de emergencia y verja baja
  await tzCede();for(let k=0;k<12;k++)F.caja(VCO,-.104,-.087,.052-.0065*k,.057-.0065*k,.010+.0125*k,.012+.0125*k,'#2c2f31');for(const v of[.055,-.022])F.caja(VCO,-.1045,-.1035,v-.0005,v+.0005,b,.17,'#2c2f31')}
 // ================= lavadoiro e fonte da Valada =================
 await tzCede();{const[x,z]=D.lav,y=suelo(x,z,D.lav[2]),F=marco(x,z,-.45,y);F.caja(HOR,-.062,.062,-.042,.042,-.03,.004);for(const u of[-.056,.056])for(const v of[-.036,.036])F.caja(GRA,u-.004,u+.004,v-.004,v+.004,0,.066);F.agua(TEJ,GRA,-.062,.062,-.042,.042,.066,.094,.006);
  for(const s of[-1,1]){F.caja(GRA,-.040,.040,s*.022-.004,s*.022+.004,0,.020);F.caja(GRA,s*.040-.004,s*.040+.004,-.026,.026,0,.020)}F.caja(M({color:0x3f6a70,roughness:.08,metalness:.3}),-.038,.038,-.020,.020,.002,.015);F.caja(GRA,.070,.082,-.012,.012,-.02,.046);F.cil(VCO,.066,0,.0012,.0012,.028,.030,6,'#6d7276');F.caja(GRA,.056,.070,-.010,.010,-.02,.010)}
 // ================= hórreos de granito y madera =================
 await tzCede();for(const[x,z,y0,a,t]of D.hor){await tzCede();const F=marco(x,z,a,suelo(x,z,y0)),L=t===2?.034:.028;for(const u of[-L+.006,L-.006])for(const v of[-.007,.007]){F.cil(GRA,u,v,.0024,.0018,-.01,.020,5);F.cil(GRA,u,v,.0044,.0044,.020,.0218,7)}F.caja(GRA,-L,L,-.0095,.0095,.0218,.0258);
  if(t===1){F.caja(GRA,-L,L,-.0085,.0085,.0258,.052)}else{F.caja(VCO,-L+.002,L-.002,-.008,.008,.0258,.052,'#77593c');for(let u=-L+.004;u<L;u+=.0052)F.caja(VCO,u-.0006,u+.0006,-.0086,.0086,.027,.051,'#4f3a27')}F.agua(TEJ,t===1?GRA:VCO,-L,L,-.0095,.0095,.052,.063,.0025,'#77593c');cruz(F,L-.002,0,.062,.010);cruz(F,-L+.002,0,.062,.010)}VLD.hor=D.hor.length;
 // ================= marquesinas de Vitrasa y contenedores =================
 await tzCede();const TVI=cara(256,256,(x,W,H)=>{x.fillStyle='#f4f4f1';x.fillRect(0,0,W,H);x.fillStyle='#1c7a4a';x.fillRect(0,0,W,70);x.fillStyle='#fff';x.font='bold 46px Arial,sans-serif';x.textAlign='center';x.fillText('vitrasa',W/2,51);x.fillStyle='#24383f';x.font='bold 30px Arial,sans-serif';x.fillText('PARADA',W/2,122);x.fillStyle='#8a9397';for(let i=0;i<6;i++)x.fillRect(34,146+i*16,W-68-rn()*60,6)});
 for(const[x,z,y0,a]of D.bus){await tzCede();const F=marco(x,z,a-Math.PI/2,suelo(x,z,y0));/* +v mira al otro lado de la calle */for(const u of[-.034,.034])F.caja(VCO,u-.0012,u+.0012,.009,.0114,0,.062,'#5d666a');F.caja(VID,-.034,.034,.0098,.0106,.008,.058);F.caja(VID,-.0346,-.0338,-.008,.010,.008,.058);F.caja(VCO,-.038,.038,-.014,.013,.062,.0655,'#4b5458');F.caja(VCO,-.022,.022,.001,.007,.0105,.0125,'#8b6a48');for(const u of[-.018,.018])F.caja(VCO,u-.001,u+.001,.003,.005,0,.0105,'#5d666a');F.caja(VCO,.0335,.0365,-.009,.009,0,.056,'#dfe2e0');F.pano(TVI,.0372,.0085,.0372,-.0085,.006,.054);F.pano(TVI,.0328,-.0085,.0328,.0085,.006,.054)}
 for(const[x,z,y,a]of D.co){for(const o of[-.022,.022]){const F=marco(x,z,-a+Math.PI/2,suelo(x,z,y));F.caja(VCO,o-.017,o+.017,-.009,.009,.003,.026,o<0?'#2f6a45':'#c9a52c');F.caja(VCO,o-.018,o+.018,-.010,.010,.026,.031,o<0?'#38784f':'#d8b53c')}}
 // ---- a mallas: cada pieza por material y por celda de 3 u
 await tzCede();for(const[m,gs]of PZ){await tzCede();const T=new Map();for(const g of gs){g.computeBoundingBox();const c=g.boundingBox,k=Math.floor(c.min.x/3)+','+Math.floor(c.min.z/3);if(!T.has(k))T.set(k,[]);T.get(k).push(g)}
  for(const L of T.values()){const g=mergeGeometries(L);if(!g){VLD.err='no se juntan piezas';continue}const o=new THREE.Mesh(g,m);o.name='valadares_piezas';o.castShadow=!LT&&!m.transparent&&m!==JAB&&m!==HOR;o.receiveShadow=true;o.userData.noLote=true;o.userData.choca=m!==JAB&&m!==VID;G.add(o)}}
 // ================= farolas de la Estrada: báculo gris con brazo corto =================
 await tzCede();{const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),VV=new THREE.Vector3(),S1=new THREE.Vector3(1,1,1),EJ=new THREE.Vector3(0,1,0),tin=(g,col)=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');C3.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i]=C3.r;a[3*i+1]=C3.g;a[3*i+2]=C3.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
  const pie=new THREE.CylinderGeometry(.0013,.0026,.205,7);pie.translate(0,.1025,0);const br=new THREE.BoxGeometry(.036,.0015,.0015);br.translate(.017,.205,0);const ca=new THREE.BoxGeometry(.017,.0018,.0065);ca.translate(.038,.2045,0);const g=mergeGeometries([tin(pie,'#a4a9ab'),tin(br,'#a4a9ab'),tin(ca,'#5c6266')]),l=new THREE.BoxGeometry(.013,.0007,.005);l.translate(.038,.2032,0);
  const ml=M({color:0xfff3d8,emissive:0xffe0a0,emissiveIntensity:.3}),L=D.fa.map(q=>[q[0],q[2]-.002,q[1],-q[3]]);for(const[geo,mat,som]of[[g,M({vertexColors:true,roughness:.5,metalness:.3}),true],[l,ml,false]]){const c=new Map();for(const q of L){const k=Math.floor(q[0]/4)+','+Math.floor(q[2]/4);if(!c.has(k))c.set(k,[]);c.get(k).push(q)}
   for(const q of c.values()){const im=new THREE.InstancedMesh(geo,mat,q.length);q.forEach(([x,y,z,a],i)=>{QQ.setFromAxisAngle(EJ,a);M4.compose(VV.set(x,y,z),QQ,S1);im.setMatrixAt(i,M4)});im.name='farolas_valadares';im.castShadow=som&&!LT;im.receiveShadow=true;im.computeBoundingSphere();G.add(im)}}
  VLD.luz=setInterval(()=>{let n=0;try{n=CIELO.nf||0}catch(e){}ml.emissiveIntensity=.2+3*THREE.MathUtils.smoothstep(n,.15,.6)},2000);VLD.farolas=L.length}
 await tzCede();await tzPara(G,o=>{o.userData.noLote=true});scene.add(G);VLD.G=G;VLD.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»: puntos de calle junto a cada sitio
setTimeout(()=>{try{if(!window.__VLD_OFF&&typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Santo André de Valadares/.test(d[0])))DESTINOS.push(['⛪ Igrexa de Santo André de Valadares',84.2,80.70],['🏟️ O Pedregal (Valadares)',87.1,80.62],['🎼 Centro Veciñal e Cultural de Valadares',87.3,79.35])}catch(e){}},0);
// ---------- fin de valadares.js
