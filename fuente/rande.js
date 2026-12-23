// ---------- Ponte de Rande con detalle (rande.js) ----------
// El puente de Rande y sus dos orillas como son desde la ampliación de 2015-2018, con fotos (2021), la ortofoto del IGN y la
// documentación de la obra como referencia (toda la geometría es propia). Segunda versión (dic 2026):
// · Torres nuevas en lugar de las cajas finas de las zonas: fustes anchos de hormigón encofrado, la viga alta bajo la coronación,
//   la viga bajo el tablero y el pórtico blanco de acero en U invertida, con el dintel en arco, donde se anclan los tirantes nuevos.
// · Tirantes contados como en la realidad: 10 por lado y plano (antes 24 por plano, gruesos como vigas), redondos y finos; los
//   originales grises por dentro y los de la ampliación blancos al borde del tablero.
// · Tablero: canto de acero claro, barandilla azul de punta a punta, celosía por debajo (vigas transversales, largueros y
//   diagonales), farolas altas en los dos bordes y asfalto gris (era morado).
// · En el agua: encepados con sus bloques, marea y defensas, y los duques de alba con baliza roja y verde.
// · Orillas (rande_monte.json): las explanadas de asfalto con rayas sueltas de los dos enlaces y la tierra pelada pasan a monte;
//   quedan los ramales de verdad, con línea de borde y discontinua. Bolos de granito en la orilla. El eucaliptal y el pinar van en
//   rande_inst.json y teis_inst.json.
// Va encima de las zonas "rande" (torre de Domaio) y "teis" (torre de Rande). Datos: herramientas/rande_hornear.py (torres y pila)
// y herramientas/rande_monte_hornear.py (orillas, secciones del tablero y árboles). En la consola, __RND.
const RND_D={"A":[145.579,-40.2],"d":[0.09734,0.99525],"torres":[{"zona":"rande","s":-1.368,"pil":[[145.5935,-41.5759],[145.2946,-41.5465]]},{"zona":"teis","s":3.432,"pil":[[146.0666,-36.7996],[145.7685,-36.7702]]}],"pilas":[[-3.0,0.814,0.887]]};
const RND={roots:{},G:{},tBal:0,M:null,carga:null,on:!window.__RND_OFF};window.__RND=RND;
function rndDatos(){return RND.carga||(RND.carga=fetch('rande_monte.json?v=1').then(r=>r.ok?r.json():null).then(j=>{if(!j)return RND.M=false;const de=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
 j.m=de(j.m);j.f=de(j.f);j.l=de(j.l);return RND.M=j}).catch(e=>{console.warn('rande datos',e);RND.M=false}))}
function rndChk(){if(!RND.on||!MAPA||!MI)return;
 for(const id of['rande','teis']){const z=ZROOTS.find(q=>q.root&&q.root.name===id&&q.root.parent);if(!z||RND.roots[id]===z.root)continue;const r=z.root;RND.roots[id]=r;
  const si=()=>r.parent&&RND.roots[id]===r,mal=e=>{console.warn('rande',e);RND.err=String(e)+' '+String(e.stack).slice(0,600)};
  rndDatos().then(()=>setTimeout(()=>{if(!si()||!RND.M)return;try{rndCrea(r,id)}catch(e){mal(e)}setTimeout(()=>{if(si())try{rndMonte(r,id)}catch(e){mal(e)}},300)},1400))}
 const t=performance.now();if(t-RND.tBal>2000){RND.tBal=t;rndBalizas()}}
// las bolas rojas de balizamiento de edit_ap9norte salían en las esquinas de la caja de cada malla de la torre: se apagan
function rndBalizas(){if(typeof AP9N==='undefined'||!AP9N.G||!AP9N.torres)return;if(!Object.values(RND.G).some(g=>g&&g.parent))return;
 for(const m of AP9N.G.children)if(m.visible&&m.isMesh&&m.material===AP9N.mat.rojo&&m.position.y>3&&m.position.x>142&&m.position.x<149&&m.position.z>-46&&m.position.z<-28)m.visible=false}
// quita de una malla los triángulos cuyo centro (en el mundo) cumple f; el resto de la malla queda igual
function rndQuita(o,f){const g=o.geometry,p=g.attributes.position,ix=g.index,n=(ix?ix.count:p.count),V=new THREE.Vector3(),out=[];o.updateMatrixWorld(true);let q=0;
 for(let t=0;t<n;t+=3){let x=0,y=0,z=0;const a=[0,1,2].map(k=>ix?ix.getX(t+k):t+k);for(const i of a){V.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);x+=V.x;y+=V.y;z+=V.z}
  if(f(x/3,y/3,z/3))q++;else out.push(a[0],a[1],a[2])}
 if(!q)return 0;if(!out.length)out.push(0,0,0);const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(out);h.boundingBox=g.boundingBox;h.computeBoundingSphere();
 if(g.boundsTree)try{h.computeBoundsTree&&h.computeBoundsTree()}catch(e){}o.geometry=h;return q}
const rndDen=(id,x,z)=>id==='rande'?z<-37.97||x>147:z>=-37.97&&x<=147;      // cada pieza va con la zona donde cae
function rndCrea(root,id){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='rande_detalle';const D=RND_D,E=RND.M.est;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
 const PARTS=new Map(),SOLID=new Map();
 const prep=(g,uv)=>{g=g.index?g.toNonIndexed():g;if(!uv&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const pon=(g,mat,x,y,z,ang=0,solido=false)=>{g=prep(g,!!mat.map);if(ang)g.rotateY(-ang);g.translate(x,y,z);const P_=solido?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 // caja: w a lo largo del puente, l a lo ancho (con ang=angD); el uv va en unidades del mundo para que el encofrado no se estire
 const cajaG=(w,h,l)=>{const g=new THREE.BoxGeometry(w,h,l),u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<u.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));u.setXY(i,(ax>.5?p.getZ(i):p.getX(i))/.11+.5,(ay>.5?p.getZ(i):p.getY(i)+h/2)/.52)}return g};
 const caja=(w,h,l,mat,x,y,z,ang=0,solido=false)=>pon(cajaG(w,h,l),mat,x,y+h/2,z,ang,solido);
 const UP=new THREE.Vector3(0,1,0),V=new THREE.Vector3(),Q=new THREE.Quaternion();
 const barra=(a,b,w,mat,lados=0)=>{const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],L=Math.hypot(ex,ey,ez);if(L<1e-5)return;const g=lados?new THREE.CylinderGeometry(w,w,L,lados,1,true):new THREE.BoxGeometry(w,L,w);g.translate(0,L/2,0);Q.setFromUnitVectors(UP,V.set(ex/L,ey/L,ez/L));g.applyQuaternion(Q);pon(g,mat,a[0],a[1],a[2])};
 // hormigón encofrado: tongadas, tablas verticales y churretes de lluvia
 let s_=1978;const rn=()=>(s_=(s_*16807)%2147483647)/2147483647;
 const tH=(()=>{const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');x.fillStyle='#a8a195';x.fillRect(0,0,128,512);
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){const v=(rn()-.5)*16;x.fillStyle=`rgb(${166+v},${159+v},${147+v})`;x.fillRect(i*16,j*128,15.4,127)}
  for(let k=0;k<70;k++){const px=rn()*128,py=rn()*512,h=40+rn()*200,g=x.createLinearGradient(0,py,0,py+h),a=.05+rn()*.13;g.addColorStop(0,`rgba(52,46,38,${a})`);g.addColorStop(1,'rgba(52,46,38,0)');x.fillStyle=g;x.fillRect(px,py,1.5+rn()*6,h)}
  for(let k=0;k<2600;k++){const v=rn()<.5?255:20;x.fillStyle=`rgba(${v},${v},${v},${rn()*.1})`;x.fillRect(rn()*128,rn()*512,1.4,1.4)}
  x.fillStyle='rgba(50,46,40,.42)';for(let j=0;j<4;j++)x.fillRect(0,j*128,128,2);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
 const HOR=M(0xffffff,{map:tH,roughness:.94}),HOR2=M(0x9c958a,{roughness:.95}),HUM=M(0x3d3a32,{roughness:.7}),BLA=M(0xe9edef,{roughness:.42,metalness:.12}),ACE=M(0xc3ccd1,{roughness:.45,metalness:.2}),
  CEL=M(0x7f8c8d,{roughness:.6,metalness:.25}),AZU=M(0x1c4fa8,{roughness:.45,metalness:.15}),TIB=M(0xf1f2f1,{roughness:.4}),TIG=M(0xa3a9ae,{roughness:.5}),GRI=M(0x8b949b,{roughness:.5,metalness:.4}),
  RO2=M(0xc4271c,{roughness:.5}),VE2=M(0x1f8a48,{roughness:.5}),ROJ=new THREE.MeshStandardMaterial({color:0x3a0000,emissive:0xff1a0a,emissiveIntensity:1.5,roughness:.4}),LUZ=new THREE.MeshStandardMaterial({color:0xf4efe0,emissive:0xffc578,emissiveIntensity:.02,roughness:.4});
 const[Ax,Az]=D.A,[dx,dz]=D.d,nx=-dz,nz=dx,angD=Math.atan2(dz,dx);
 // ---------- 0) fuera las torres, los tirantes y el morado de antes ----------
 const TW=D.torres.filter(t=>t.zona===id).map(t=>[(t.pil[0][0]+t.pil[1][0])/2,(t.pil[0][1]+t.pil[1][1])/2]);
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;if(/^cables/.test(o.name)){o.visible=false;o.userData.noLote=true;rndQuita(o,()=>true)}
  else if(/^piezas(_\d+)?$/.test(o.name))rndQuita(o,(x,y,z)=>TW.some(t=>Math.hypot(x-t[0],z-t[1])<.34));
  else if(/^puente_tablero/.test(o.name)&&o.material.name==='#56566a')o.material.color.setHex(0x4b4d50)});
 // ---------- 1) torres ----------
 for(const t of D.torres){if(t.zona!==id)continue;const[cx,cz]=TW[0];
  // punto a u del eje (hacia +n) y a k a lo largo del puente
  const W=(u,k=0)=>[cx+nx*u+dx*k,cz+nz*u+dz*k],P=(w,h,l,mat,u,y,k=0,sol=false)=>{const q=W(u,k);caja(w,h,l,mat,q[0],y,q[1],angD,sol)};
  const HU=.152,TR=.036;                                                     // separación de los fustes y su medio ancho
  for(const sg of[-1,1]){P(.125,1.03,TR*2+.008,HOR,sg*HU,.05,0,true);P(.112,2.29,TR*2,HOR,sg*HU,1.08,0,true)}
  P(.09,.17,HU*2,HOR,0,.915,0,true);P(.075,.19,HU*2,HOR,0,2.86);               // viga bajo el tablero y viga alta
  // pórtico blanco de la ampliación: dos chapas por fuera de los fustes que bajan y el dintel con el intradós en arco
  const ch=(prof,mat,y0,y1,w0,w1,yT)=>{const s=new THREE.Shape(),e=.03;s.moveTo(-w1,y0);s.lineTo(-w1,y1);s.lineTo(0,yT);s.lineTo(w1,y1);s.lineTo(w1,y0);s.lineTo(w1-e*.75,y0);s.lineTo(w0,y0+.16);s.lineTo(w0,3.26);
    s.quadraticCurveTo(w0*.62,3.375,0,3.385);s.quadraticCurveTo(-w0*.62,3.375,-w0,3.26);s.lineTo(-w0,y0+.16);s.lineTo(-w1+e*.75,y0);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:prof,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:LT?5:12});g.translate(0,0,-prof/2);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(nx,0,nz),UP,new THREE.Vector3(-dx,0,-dz)));pon(g,mat,cx,0,cz)};
  ch(.136,BLA,2.34,3.435,HU+TR+.001,HU+TR+.024,3.475);
  for(const sg of[-1,1]){for(let y=2.62;y<3.3;y+=.075)P(.142,.006,.004,ACE,sg*(HU+TR+.029),y);                        // rigidizadores de la chapa
   const q=W(sg*(HU+TR));pon(new THREE.SphereGeometry(.0095,10,8),ROJ,q[0],3.458,q[1]);caja(.003,.045,.003,GRI,q[0]+dx*.03,3.44,q[1]+dz*.03);
   P(.17,.006,.03,GRI,sg*(HU+TR+.012),1.09)}                                                                            // pasarela de inspección
  // encepado: losa, un bloque alto por fuste con aletas, la franja de la marea y las defensas de goma
  P(.24,.15,.44,HOR,0,-.12,0,true);for(const sg of[-1,1])P(.34,.2,.13,HOR,sg*.185,-.12,0,true);
  P(.246,.05,.45,HUM,0,-.085);for(const sg of[-1,1])P(.346,.05,.136,HUM,sg*.185,-.085);
  if(!LT){for(const k of[-1,1])for(let u=-.1;u<=.101;u+=.04)P(.012,.075,.014,HUM,u,-.06,k*.126);
   for(const sg of[-1,1])for(const k of[-1,1])for(const u of[-.045,0,.045])P(.008,.17,.01,HOR2,sg*.185+u,-.1,k*.172)}
  // duques de alba a los dos lados de la torre, con la baliza del canal
  for(const sg of[-1,1]){const u=sg*.52,q=W(u);if(cell(q[0],q[1]).t>0)continue;P(.15,.19,.075,HOR,u-.04,-.12,0,true);P(.11,.19,.075,HOR,u+.04,-.12,0,true);P(.156,.045,.165,HUM,u,-.085);
   const L=(id==='rande')===(sg>0)?VE2:RO2;pon(new THREE.CylinderGeometry(.009,.011,.035,10),L,q[0],.088,q[1]);pon(new THREE.CylinderGeometry(.003,.003,.02,6),GRI,q[0],.115,q[1])}
  // ---------- 2) tirantes: 10 por lado y plano; el vano lateral acaba en su pila y el central casi en el medio ----------
  let i0=0,bd=9;E.forEach((e,i)=>{const q=Math.hypot(e[0]-cx,e[1]-cz);if(q<bd){bd=q;i0=i}});
  for(const dir of[-1,1]){const central=(id==='rande')===(dir>0),L=central?2.27:id==='rande'?1.6:1.93;
   for(let k=1;k<=10;k++){const s=L*(k-.25)/9.75,e=E[Math.max(0,Math.min(E.length-1,i0+dir*Math.round(s/.06)))],yt=2.66+.066*k;if(LT&&k%2)continue;
    for(const sg of[-1,1]){const a=W(sg*HU,dir*.052),b=W(sg*(HU+TR+.026),dir*.066);
     barra([e[0]+e[2]*sg*.143,e[5]+.012,e[1]+e[3]*sg*.143],[a[0],yt-.02,a[1]],.0021,TIG,5);
     const o=e[4]-.004,p=[e[0]+e[2]*sg*o,e[5]-.012,e[1]+e[3]*sg*o];barra(p,[b[0],yt+.03,b[1]],.0023,TIB,5);
     if(!LT){caja(.016,.03,.01,BLA,p[0],p[1]-.012,p[2],Math.atan2(-e[2],e[3])+Math.PI/2);P(.02,.016,.012,ACE,sg*(HU+TR+.026),yt+.022,dir*.066)}}}}}
 // ---------- 3) tablero, sección a sección ----------
 const pt=(e,o,y)=>[e[0]+e[2]*o,e[5]+y,e[1]+e[3]*o];
 const cinta=(perf,mat)=>{const P_=[];for(let i=0;i+1<E.length;i++){const a=E[i],b=E[i+1];if(!rndDen(id,a[0],a[1]))continue;for(const sg of[-1,1])for(let j=0;j+1<perf.length;j++){const[o1,y1]=perf[j],[o2,y2]=perf[j+1];
   const A=pt(a,sg*(a[4]+o1),y1),B=pt(b,sg*(b[4]+o1),y1),C=pt(b,sg*(b[4]+o2),y2),F=pt(a,sg*(a[4]+o2),y2);sg>0?P_.push(...A,...F,...B,...B,...F,...C):P_.push(...A,...B,...F,...B,...C,...F)}}
  if(!P_.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.computeVertexNormals();pon(g,mat,0,0,0)};
 ACE.side=AZU.side=THREE.DoubleSide;
 cinta([[-.012,.006],[.009,.006],[.013,-.008],[.013,-.045],[-.03,-.078],[-.07,-.08]],ACE);                               // canto y fondo del cajón lateral
 for(const y of LT?[.036]:[.016,.026,.036])cinta([[.0095,y],[.0095,y+(y>.03?.0042:.0026)]],AZU);                             // barandilla azul
 const ini=E.findIndex(e=>Math.hypot(e[0]-(Ax+dx*-3),e[1]-(Az+dz*-3))<.05),fin=E.findIndex(e=>e[1]>-34.75);
 E.forEach((e,i)=>{if(!rndDen(id,e[0],e[1]))return;const an=Math.atan2(-e[2],e[3])+Math.PI/2;
  if(!LT)for(const sg of[-1,1]){const p=pt(e,sg*(e[4]+.0095),0);caja(.0028,.04,.0028,AZU,p[0],p[1],p[2],an)}
  // por debajo, en los tres vanos atirantados: vigas transversales, largueros y diagonales
  if(!LT&&i>=ini&&i+2<fin&&(i-ini)%2===0){const f=E[i+2],y=-.098;barra(pt(e,-.17,y),pt(e,.17,y),.009,CEL);barra(pt(e,-.17,y+.034),pt(e,.17,y+.034),.006,CEL);
   for(const o of[-.14,-.05,.05,.14])barra(pt(e,o,y+.004),pt(f,o,y+.004),.009,CEL);
   for(const[a,b]of[[-.14,-.05],[.05,-.05],[.05,.14]])barra(pt(e,a,y),pt(f,b,y),.005,CEL);for(const o of[-.095,0,.095]){barra(pt(e,o-.045,y),pt(e,o,y+.034),.004,CEL);barra(pt(e,o+.045,y),pt(e,o,y+.034),.004,CEL)}}
  // farolas altas en los dos bordes, alternadas
  if(i%7===3){const sg=(i%14===3)?1:-1,a=pt(e,sg*(e[4]+.002),0),h=.27,b=pt(e,sg*(e[4]-.05),h+.016);barra(a,[a[0],a[1]+h,a[2]],.0024,GRI,6);barra([a[0],a[1]+h,a[2]],b,.0018,GRI,5);
   caja(.008,.004,.024,GRI,b[0],b[1],b[2],an);caja(.006,.0015,.019,LUZ,b[0],b[1]-.0015,b[2],an)}});
 // ---------- 4) la pila del final del vano lateral, lado de Domaio: pórtico de hormigón ----------
 if(id==='rande')for(const[s,y1,y2]of D.pilas){const x0=Ax+dx*s,z0=Az+dz*s,e=E[ini<0?0:ini],yd=e[5]-.105;
  for(const[o,yg]of[[-.115,y1],[.115,y2]]){const h=yd-.02-(yg-.05);if(h>.02)caja(.085,h,.085,HOR,x0+nx*o,yg-.05,z0+nz*o,angD,true)}caja(.09,.075,.36,HOR,x0,yd-.07,z0,angD,true)}
 // ---------- juntar por material ----------
 const junta=(P_,nombre,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=nombre;mm.castShadow=!LT&&mat!==ROJ&&mat!==LUZ;mm.receiveShadow=mat!==ROJ;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
  if(mat===ROJ||mat===LUZ){mm.userData.noLote=true;mm.onBeforeRender=()=>{const t=performance.now()/1000,nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;if(mat===LUZ)LUZ.emissiveIntensity=.02+2.4*nf;else ROJ.emissiveIntensity=(t%1.6)<.75?1.4+2.2*nf:.08}}}};
 junta(PARTS,'rande_puente',false);root.add(G);junta(SOLID,'rande_puente_solido',true);
 RND.G[id]=G;RND.ms=(RND.ms||0)+Math.round(performance.now()-t0);RND.tBal=0}
// ---------- las orillas: monte en lugar de las explanadas de asfalto, marcas viales de los ramales y bolos en la orilla ----------
function rndMonte(root,id){const LT=!!window.LITE,t0=performance.now(),J=RND.M,{w,h,p:PA}=J,G=new THREE.Group();G.name='rande_monte';
 const X=i=>J.x0+i*PA,Z=j=>J.z0+j*PA,V=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();
 const en=(a,x,z)=>{const i=Math.round((x-J.x0)/PA),j=Math.round((z-J.z0)/PA);return i<0||j<0||i>=w||j>=h?0:a[j*w+i]};
 // suelo de la zona tal y como quedó (la AP-9 nueva ya lo movió): triángulos por casillas y la altura más alta en cada punto
 const K=.12,CAS=new Map(),nc=Math.ceil(w*PA/K)+2;let mv=null,ml=null;const lin=[];
 root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;if(o.name==='verde')mv=o.material;if(/^lineas/.test(o.name)){ml=o.material;if(!/_ap9/.test(o.name))lin.push(o)}
  if(!/^(tierra|verde|calzada|aceras|playa)/.test(o.name))return;const g=o.geometry,q=g.attributes.position,ix=g.index,n=ix?ix.count:q.count,T=[A,B,C];
  for(let t=0;t<n;t+=3){for(let k=0;k<3;k++)T[k].fromBufferAttribute(q,ix?ix.getX(t+k):t+k).applyMatrix4(o.matrixWorld);
   const x0=Math.min(A.x,B.x,C.x),x1=Math.max(A.x,B.x,C.x),z0=Math.min(A.z,B.z,C.z),z1=Math.max(A.z,B.z,C.z);if(x1<J.x0||z1<J.z0||x0>X(w)||z0>Z(h))continue;
   const tr=[A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z];
   for(let i=Math.max(0,Math.floor((x0-J.x0)/K));i<=Math.min(nc,Math.floor((x1-J.x0)/K));i++)for(let j=Math.max(0,Math.floor((z0-J.z0)/K));j<=Math.floor((z1-J.z0)/K);j++){const c=j*nc+i;let L=CAS.get(c);if(!L)CAS.set(c,L=[]);L.push(tr)}}});
 const alt=(x,z)=>{const L=CAS.get(Math.floor((z-J.z0)/K)*nc+Math.floor((x-J.x0)/K));let m=-9;if(L)for(const t of L){const de=(t[5]-t[8])*(t[0]-t[6])+(t[6]-t[3])*(t[2]-t[8]);if(Math.abs(de)<1e-10)continue;
   const a=((t[5]-t[8])*(x-t[6])+(t[6]-t[3])*(z-t[8]))/de,b=((t[8]-t[2])*(x-t[6])+(t[0]-t[6])*(z-t[8]))/de,c=1-a-b;if(a<-.02||b<-.02||c<-.02)continue;const y=a*t[1]+b*t[4]+c*t[7];if(y>m)m=y}return m};
 // casillas del mapa: donde ahora hay monte deja de ser calzada (minimapa, tráfico y agarre)
 if(!RND.mapa){RND.mapa=1;let n=0;for(let z=J.z0;z<Z(h);z+=1/MAPA.res)for(let x=J.x0;x<X(w);x+=1/MAPA.res){if(en(J.m,x,z)<140)continue;const o=(Math.round((z-MAPA.oy)*MAPA.res)*MAPA.w+Math.round((x-MAPA.ox)*MAPA.res))*4;if(Math.round(MI[o]/40)===2){MI[o]=40;n++}}RND.celdas=n}
 // 1) la capa de monte: contorno suave del campo "m" (cuadrados en marcha), posada sobre el suelo
 const pos=[],idx=[],YA=new Map(),vert=(x,z)=>{const k=Math.round(x*2000)+','+Math.round(z*2000);let i=YA.get(k);if(i===undefined){let y=alt(x,z);if(y<-8)y=Math.max(alt(x+.02,z),alt(x-.02,z),alt(x,z+.02),alt(x,z-.02));i=pos.length/3;YA.set(k,i);pos.push(x,y<-8?-.05:y+.013,z)}return i};
 const marcha=(a,lv,cara,seg)=>{for(let j=0;j+1<h;j++)for(let i=0;i+1<w;i++){if(!rndDen(id,X(i),Z(j)))continue;const q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],v=q.map(([a_,b_])=>a[b_*w+a_]-lv);if(v.every(k=>k<=0)||(!cara&&v.every(k=>k>0)))continue;
   const po=[],co=[];for(let k=0;k<4;k++){const n=(k+1)%4,[ax,az]=q[k],[bx,bz]=q[n];if(v[k]>0)po.push([X(ax),Z(az)]);if(v[k]>0!==v[n]>0){const t=v[k]/(v[k]-v[n]),c=[X(ax+(bx-ax)*t),Z(az+(bz-az)*t)];po.push(c);co.push(c)}}
   if(cara)cara(po);if(seg)for(let k=0;k+1<co.length;k+=2)seg(co[k],co[k+1])}};
 marcha(J.m,127,po=>{const I=po.map(c=>vert(c[0],c[1]));for(let k=1;k+1<I.length;k++)idx.push(I[0],I[k],I[k+1])});
 if(idx.length&&mv){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mv);m.name='verde_rande';m.receiveShadow=true;G.add(m);
  try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}RND.verde=(RND.verde||0)+idx.length/3;setTimeout(()=>{m.updateMatrixWorld(true);if(m.parent)GROUND.push(m);root.userData.rndSuelo=m},0)}
 // aceras y pretiles que bordeaban las explanadas, y las astillas de acera que asomaban en los taludes de la AP-9
 {const ap=(x,z)=>{try{return z<-43.4&&typeof AP9V!=='undefined'&&AP9V.ok&&!!ap9vD(x,z)&&AP9V_O[1]<.6}catch(e){return false}};
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;if(/^aceras/.test(o.name))rndQuita(o,(x,y,z)=>en(J.m,x,z)>150||x>143.5&&x<147&&z>-47.5&&ap(x,z));
   else if(/^baranda_puente/.test(o.name))rndQuita(o,(x,y,z)=>(en(J.m,x,z)>120||en(J.f,x,z)>165&&!ap(x,z))&&y<alt(x,z)+.12)})}
 // 2) marcas viales: fuera las sueltas de las explanadas; línea de borde a lo largo de la calzada de verdad y discontinua en el eje
 for(const o of lin)RND.marcas=(RND.marcas||0)+rndQuita(o,(x,y,z)=>en(J.l,x,z)>120&&y<alt(x,z)+.05||en(J.m,x,z)>120&&y<alt(x,z)+.05);
 if(ml){const L=[],raya=(a,b,an)=>{const ex=b[0]-a[0],ez=b[1]-a[1],l=Math.hypot(ex,ez);if(l<1e-4)return;const ux=-ez/l*an/2,uz=ex/l*an/2,ya=alt(a[0],a[1])+.006,yb=alt(b[0],b[1])+.006;if(ya<-1||yb<-1)return;
    const p=[[a[0]+ux,ya,a[1]+uz],[a[0]-ux,ya,a[1]-uz],[b[0]-ux,yb,b[1]-uz],[b[0]+ux,yb,b[1]+uz]];
    let or=[0,1,2,0,2,3];const c=(p[1][2]-p[0][2])*(p[2][0]-p[0][0])-(p[1][0]-p[0][0])*(p[2][2]-p[0][2]);if(c<0)or=[0,2,1,0,3,2];for(const k of or)L.push(...p[k])};
  marcha(J.f,102,null,(a,b)=>{const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;if(en(J.l,x,z)>120)raya(a,b,.0062)});
  for(const e of J.eje)for(let k=0;k+1<e.length;k+=2)if(rndDen(id,e[k][0],e[k][1]))raya(e[k],e[k+1],.0056);
  if(L.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));g.computeVertexNormals();const m=new THREE.Mesh(g,ml);m.name='lineas_rande';m.receiveShadow=true;G.add(m)}}
 // 3) bolos de granito en la orilla: dorados arriba, oscuros de algas abajo
 {const R=J.rocas.filter((r,i)=>rndDen(id,r[0],r[1])&&(!LT||i%3===0));if(R.length){const g=new THREE.IcosahedronGeometry(1,1),q=g.attributes.position,c=new Float32Array(q.count*3);
   for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=1+.17*Math.sin(x*4.1+y*2.3)+.13*Math.sin(z*5.3-x*1.7);q.setXYZ(i,x*k,y*k*.72,z*k);const a=Math.max(0,Math.min(1,(y+.25)*1.7));c[i*3]=.24+.76*a;c[i*3+1]=.22+.78*a;c[i*3+2]=.15+.85*a}
   g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,flatShading:true}),R.length),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),co=new THREE.Color(),PAL=[0xa08a68,0x8f8676,0xb09a78,0x7d776b,0x94795a];
   R.forEach((r,i)=>{const y=alt(r[0],r[1]),b=y<-1?-.055:Math.min(y,.12);M4.compose(V.set(r[0],b+r[2]*.25,r[1]),Q.setFromAxisAngle(A.set(0,1,0),r[3]),S.set(r[2],r[2],r[2]*(.75+.3*Math.sin(r[3]*7))));m.setMatrixAt(i,M4);m.setColorAt(i,co.setHex(PAL[i%5]))});
   m.name='rande_rocas';m.castShadow=!LT;m.receiveShadow=true;m.computeBoundingSphere();G.add(m)}}
 root.add(G);RND.msM=(RND.msM||0)+Math.round(performance.now()-t0)}
// ---------- fin de rande.js
