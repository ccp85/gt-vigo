// ---------- Cangas y Moaña: O Morrazo con detalle (morrazo.js) ----------
// Con Google Earth, Street View y fotos como referencia (toda la geometría es propia). Datos en cangas_detalle.json y
// moana_detalle.json (fuente/herramientas/morrazo_hornear.py); el suelo de las parcelas, muros, árboles, huertas, parras y
// postes de la luz van con el sistema de parcelas de bouzas.js (cangas_jardin.json, moana_jardin.json).
// · Cangas: la Colexiata de Santiago (s. XVI) en lo alto del casco, en lugar del bloque del catastro: tres naves de
//   granito con tejado de teja, cabecera más baja, fachada con portada de columnas, hornacina y frontón, y a la izquierda
//   la torre del s. XVIII con sus dos balaustradas, campanas y remate. Delante, en la praza, la Fonte do Cabalo.
//   El paseo de Rodeira: muro de granito sobre la arena, farolas, bancos y palmeras.
// · Moaña: la igrexa románica de San Martiño (s. XII): nave y ábside rectangular de granito, portada de arquivoltas con
//   la puerta verde, la torre cuadrada a la izquierda, atrio con cruceiro. Los paseos de O Con y de A Xunqueira.
// · En los dos portos, norays en los muelles y gamelas fondeadas que se mecen; en el rural, hórreos junto a las casas
//   y cruceiros en los cruces de camino.
const MRZ={};for(const id of['cangas','moana'])MRZ[id]={id,root:null,datos:null,carga:null};window.__MRZ=MRZ;
function morChk(){if(!MAPA||!MI)return;for(const id in MRZ){const P=MRZ[id];const z=ZROOTS.find(q=>q.root&&q.root.name===id&&q.root.parent);if(!z||P.root===z.root)continue;
 const r=z.root;P.root=r;
 (P.carga||(P.carga=fetch(id+'_detalle.json').then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{P.datos=d;if(P.root!==r||!r.parent)return;
  setTimeout(()=>{if(!r.parent)return;try{morCrea(r,d,P)}catch(e){console.warn('morrazo '+id,e);P.err=String(e)+' '+String(e.stack).slice(0,600)}},1800)}).catch(e=>{P.carga=null;P.root=null;console.warn('morrazo json '+id,e)})}}
function morCrea(root,D,PZ){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name=PZ.id+'_morrazo';
 let rs=PZ.id==='cangas'?37:59;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
 const m=1/78;                                      // 1 unidad del mapa ≈ 78 m
 const PARTS=new Map(),SOLID=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 let EY=null;const pon=(g,mat,x,y,z,ang=0,solido=false)=>{g=prep(g);if(ang)g.rotateY(-ang);g.translate(x,y,z);if(EY)g.applyMatrix4(EY);const P_=solido?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const caja=(w,h,l,mat,x,y,z,ang=0,solido=false)=>pon(new THREE.BoxGeometry(w,h,l),mat,x,y+h/2,z,ang,solido);
 const LOC=(x0,z0,a)=>{const ca=Math.cos(a),sa=Math.sin(a);return(u,v)=>[x0+u*ca-v*sa,z0+u*sa+v*ca]};
 const tejado=(w,l,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);g.rotateY(Math.PI/2);return g};
 const GRA=M(0xa39d90,{roughness:.95}),GRA2=M(0x8b8579,{roughness:.95}),GRAO=M(0x2c2a27,{roughness:1}),TEJ=M(0xa9512f,{roughness:.85}),TEJ2=M(0x934528,{roughness:.85}),
  NEG=M(0x22252a,{roughness:.5,metalness:.5}),LUZF=M(0xfff1d0,{emissive:0xffd98a,emissiveIntensity:.5,roughness:.3}),MAD=M(0x8a6a48,{roughness:.9}),MAD2=M(0x5e4430,{roughness:.9}),
  BRON=M(0x7a5a2a,{roughness:.45,metalness:.7}),ROJ=M(0xb8282a,{roughness:.7}),TRO=M(0x7d6a52,{roughness:1}),PALH=M(0x4f7d3a,{roughness:.85,side:THREE.DoubleSide}),
  AGU=M(0x3d6f86,{roughness:.15,metalness:.2}),VERP=M(0x1f5a3a,{roughness:.6});
 // granito un poco más dorado en la Colexiata (sillería de Cangas) y más gris y con musgo en San Martiño
 const CG=M(0xaca392,{roughness:.95}),CG2=M(0x958d7e,{roughness:.95}),RG=M(0x9a958a,{roughness:1}),RG2=M(0x7f7b70,{roughness:1});
 // quita del bloque del catastro lo que cae dentro del polígono (por encima del suelo)
 const quitaBloque=(QQ,cx,cz,y0)=>{const Q=[];for(let i=0;i<QQ.length;i+=2)Q.push([QQ[i],QQ[i+1]]);
  const dentro=(x,z)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const[xi,zi]=Q[i],[xj,zj]=Q[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(edificios|piezas|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<cx-.8||bb.min.x>cx+.8||bb.max.z<cz-.8||bb.min.z>cz+.8)return;const mw=o.matrixWorld;let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;
   for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
    const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(dentro(mx,mz)&&Math.max(a.y,b.y,c.y)>y0+.01){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});return k};
 // balaustrada: barandal arriba y abajo con balaustres
 const balaus=(L,y0,u0,u1,v0,v1,y,mat,ang)=>{const lado=(pa,pb)=>{const l=Math.hypot(pb[0]-pa[0],pb[1]-pa[1]),n=Math.max(2,Math.round(l/(.55*m)));
   const an=Math.atan2(pb[1]-pa[1],pb[0]-pa[0]),[xa,za]=L(pa[0],pa[1]),[xb,zb]=L(pb[0],pb[1]);
   caja(Math.hypot(xb-xa,zb-za)+.3*m,.22*m,.42*m,mat,(xa+xb)/2,y0+y+.95*m,(za+zb)/2,ang+an);caja(Math.hypot(xb-xa,zb-za)+.3*m,.18*m,.5*m,mat,(xa+xb)/2,y0+y,(za+zb)/2,ang+an);
   for(let k=0;k<=n;k++){const f=k/n,[x,z]=L(pa[0]+(pb[0]-pa[0])*f,pa[1]+(pb[1]-pa[1])*f);pon(new THREE.CylinderGeometry(.09*m,.13*m,.78*m,6),mat,x,y0+y+.57*m,z)}};
  lado([u0,v0],[u1,v0]);lado([u1,v0],[u1,v1]);lado([u1,v1],[u0,v1]);lado([u0,v1],[u0,v0])};
 const cruceiro=(x,z,y,a,s=1)=>{caja(.02*s,.004*s,.02*s,GRA2,x,y,z,a,true);caja(.014*s,.004*s,.014*s,GRA,x,y+.004*s,z,a,true);caja(.009*s,.005*s,.009*s,GRA2,x,y+.008*s,z,a,true);
  pon(new THREE.CylinderGeometry(.0018*s,.0022*s,.034*s,8),GRA,x,y+.03*s,z);caja(.0026*s,.012*s,.0026*s,GRA,x,y+.051*s,z,a);caja(.0026*s,.0026*s,.009*s,GRA,x,y+.0525*s,z,a)};
 // ================= 1) Cangas: Colexiata de Santiago =================
 const IG=D.iglesia;
 if(IG&&IG.tipo==='colexiata'){if(IG.alto)EY=new THREE.Matrix4().makeTranslation(0,IG.y,0).multiply(new THREE.Matrix4().makeScale(1,IG.alto,1)).multiply(new THREE.Matrix4().makeTranslation(0,-IG.y,0));   // las plantas del juego van estiradas en vertical: la torre tiene que asomar
  const y0=IG.y-.002,ang=IG.a,L=LOC(IG.x,IG.z,ang);
  PZ.quitados=quitaBloque(IG.quita,IG.x,IG.z,IG.y);
  // L(u,v): u hacia la fachada (la praza), v a la izquierda de quien la mira; medidas en metros
  const LL=Math.min(44,IG.l*78-6),WW=Math.min(19,IG.w*78-12),B=(w,h,l,mat,u,v,y,sol=true)=>{const[x,z]=L(u*m,v*m);caja(w*m,h*m,l*m,mat,x,y0+y*m,z,ang,sol)};
  const uF=LL/2-2,uA=-LL/2+6,nave=uF-uA;
  B(LL+2,2.5,WW+4,CG2,0,0,-2.3);                                                                   // zócalo
  // tres naves: la central más alta, con tejado de teja; las laterales con su faldón
  B(nave,13,WW*.44,CG,(uF+uA)/2,0,0);{const[x,z]=L((uF+uA)/2*m,0);pon(tejado(WW*.5*m,nave*m+.003,3.6*m),TEJ,x,y0+13*m,z,ang,true)}
  for(const s of[-1,1]){B(nave,9.5,WW*.28,CG2,(uF+uA)/2,s*WW*.36,0);
   {const g=tejado(WW*.6*m,nave*m,2.4*m);const[x,z]=L((uF+uA)/2*m,s*WW*.36*m);pon(g,TEJ2,x,y0+9.5*m-1.2*m,z,ang,true)}
   for(let u=uA+3;u<uF-2;u+=5.5){B(.3,3.4,1.4,GRAO,u,s*(WW/2+.02),3.5,false);B(.3,2.2,1.1,GRAO,u,s*(WW*.22+.02),10,false)}       // ventanales
   for(let u=uA+.5;u<uF;u+=5.5){B(1.4,8.5,1.1,CG2,u,s*(WW/2+.45),0);B(1.6,.6,1.3,CG,u,s*(WW/2+.45),8.5,false)}}                    // contrafuertes
  // cornisas
  for(const s of[-1,1]){B(nave,.5,.6,CG,(uF+uA)/2,s*(WW/2+.1),9.3,false);B(nave,.5,.5,CG,(uF+uA)/2,s*(WW*.22+.1),12.8,false)}
  // cabecera más baja (capilla mayor) con su tejado
  B(8,10,WW*.5,CG,uA-4,0,0);{const[x,z]=L((uA-4)*m,0);pon(tejado(WW*.56*m,8*m,3*m),TEJ,x,y0+10*m,z,ang,true)}
  // fachada: hastial con frontón, portada de columnas con arco, hornacina con Santiago y óculo
  {const s=new THREE.Shape(),w=WW*.96;s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,13.5);s.lineTo(0,17.4);s.lineTo(-w/2,13.5);s.lineTo(-w/2,0);
   const g=new THREE.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false});g.scale(m,m,m);g.translate(0,0,-.6*m);g.rotateY(Math.PI/2);const[x,z]=L(uF*m,0);pon(g,CG,x,y0,z,ang,true)}
  B(.5,.5,WW*.98,CG2,uF+.7,0,13.4,false);                                                          // cornisa del frontón
  {const s=new THREE.Shape(),w=WW*.98;s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,4.1);s.lineTo(-w/2,0);s.holes.push((()=>{const h=new THREE.Path(),k=w/2-1.1;h.moveTo(-k,.45);h.lineTo(k,.45);h.lineTo(0,3.35);h.lineTo(-k,.45);return h})());
   const g=new THREE.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false});g.scale(m,m,m);g.rotateY(Math.PI/2);const[x,z]=L((uF+.6)*m,0);pon(g,CG2,x,y0+13.9*m,z,ang)}
  // pilastras de la fachada
  for(const v of[-WW*.47,-WW*.2,WW*.2,WW*.47])B(.8,13.4,1,CG2,uF+.75,v,0,false);
  // portada: dos pares de columnas, entablamento, arco y puerta de madera oscura
  for(const v of[-2.9,-2.2,2.2,2.9]){const[x,z]=L((uF+1.1)*m,v*m);pon(new THREE.CylinderGeometry(.28*m,.32*m,5.4*m,10),CG,x,y0+3.1*m,z);B(.8,.4,.8,CG2,uF+1.1,v,0,false);B(.8,.4,.8,CG2,uF+1.1,v,5.8,false)}
  B(1.1,.7,7.2,CG2,uF+1.1,0,6.2,false);B(.3,4.2,3,M(0x3b2a1e,{roughness:.8}),uF+.66,0,0,false);
  {const[x,z]=L((uF+.68)*m,0);const ar=new THREE.TorusGeometry(1.75*m,.32*m,6,16,Math.PI);ar.rotateY(Math.PI/2);pon(ar,CG2,x,y0+4.2*m,z,ang);
   const ti=new THREE.CylinderGeometry(1.5*m,1.5*m,.3*m,14,1,false,0,Math.PI);ti.rotateZ(Math.PI/2);ti.rotateX(Math.PI/2);pon(ti,M(0x3b2a1e,{roughness:.8}),x,y0+4.2*m,z,ang)}
  // hornacina con la figura de Santiago, óculo y escudo
  B(.6,2.6,1.6,GRAO,uF+.66,0,7.4,false);B(.7,1.9,.6,CG2,uF+.9,0,7.6,false);{const[x,z]=L((uF+.95)*m,0);pon(new THREE.SphereGeometry(.32*m,8,6),CG2,x,y0+9.8*m,z)}
  {const[x,z]=L((uF+.66)*m,0);const g=new THREE.CylinderGeometry(1.1*m,1.1*m,.3*m,16);g.rotateZ(Math.PI/2);pon(g,GRAO,x,y0+11.8*m,z,ang);const r=new THREE.TorusGeometry(1.2*m,.22*m,6,20);r.rotateY(Math.PI/2);pon(r,CG2,x,y0+11.8*m,z,ang)}
  {const[x,z]=L((uF+.5)*m,0);caja(.3*m,1.8*m,.3*m,CG2,x,y0+17.2*m,z,ang);caja(.3*m,.3*m,1.1*m,CG2,x,y0+18.3*m,z,ang)}   // cruz del frontón
  for(const v of[-WW*.47,WW*.47]){const[x,z]=L((uF+.75)*m,v*m);pon(new THREE.SphereGeometry(.45*m,8,6),CG2,x,y0+14.3*m,z);pon(new THREE.ConeGeometry(.3*m,1.4*m,6),CG2,x,y0+15.2*m,z)}
  // torre a la izquierda de la fachada (s. XVIII): cuerpo liso, cornisa, primera balaustrada, cuerpo de campanas con
  // arcos, segunda balaustrada y remate con cupulín, pináculos y cruz
  {const tu=uF-3.6,tv=WW/2+3.4,tw=7.2;B(tw,17,tw,CG,tu,tv,-1);B(tw+.8,.6,tw+.8,CG2,tu,tv,16);
   B(.3,2,1,GRAO,tu+tw/2+.02,tv,5,false);B(.3,2,1,GRAO,tu+tw/2+.02,tv,10,false);
   {const[x,z]=L(tu*m,tv*m);balaus(LOC(x,z,ang),y0,-(tw+.6)/2*m,(tw+.6)/2*m,-(tw+.6)/2*m,(tw+.6)/2*m,16.6*m,CG2,ang)}
   const tb=5.8;B(tb,6.2,tb,CG,tu,tv,16.6);
   for(const[du,dv,w,l]of[[tb/2+.02,0,.3,1.9],[-tb/2-.02,0,.3,1.9],[0,tb/2+.02,1.9,.3],[0,-tb/2-.02,1.9,.3]]){B(w,3.4,l,GRAO,tu+du,tv+dv,18,false);
    const[x,z]=L((tu+du*1.01)*m,(tv+dv*1.01)*m);const ar=new THREE.TorusGeometry(.95*m,.2*m,5,10,Math.PI);if(Math.abs(dv)>.1)ar.rotateY(0);else ar.rotateY(Math.PI/2);pon(ar,CG2,x,y0+21.4*m,z,ang)}
   for(const[du,dv]of[[1,0],[-1,0],[0,1],[0,-1]]){const[x,z]=L((tu+du*.9)*m,(tv+dv*.9)*m);pon(new THREE.ConeGeometry(.55*m,1*m,10),BRON,x,y0+19.4*m,z)}   // campanas
   B(tb+.7,.5,tb+.7,CG2,tu,tv,22.8);{const[x,z]=L(tu*m,tv*m);balaus(LOC(x,z,ang),y0,-(tb+.4)/2*m,(tb+.4)/2*m,-(tb+.4)/2*m,(tb+.4)/2*m,23.3*m,CG2,ang)}
   B(3.6,2.2,3.6,CG,tu,tv,23.3);{const[x,z]=L(tu*m,tv*m);const cu=new THREE.SphereGeometry(2*m,12,6,0,Math.PI*2,0,Math.PI/2);pon(cu,CG2,x,y0+25.5*m,z);
    pon(new THREE.CylinderGeometry(.25*m,.35*m,1.2*m,6),CG2,x,y0+27.8*m,z);caja(.25*m,1.8*m,.25*m,CG2,x,y0+28.3*m,z,ang);caja(.25*m,.25*m,1*m,CG2,x,y0+29.3*m,z,ang)}
   for(const du of[-1,1])for(const dv of[-1,1]){const[x,z]=L((tu+du*(tb/2+.1))*m,(tv+dv*(tb/2+.1))*m);pon(new THREE.SphereGeometry(.4*m,8,6),CG2,x,y0+24.8*m,z);pon(new THREE.ConeGeometry(.25*m,1.2*m,6),CG2,x,y0+25.6*m,z)}}
  // la praza delante: enlosado de granito
  {const[x,z]=L((uF+3.5)*m,0);caja(7*m,.12*m,(WW+10)*m,GRA,x,y0,z,ang)}
  // la Fonte do Cabalo va en la praza, delante de la fachada y un poco a la derecha
  {const[x,z]=L((uF+4.5)*m,-4.5*m);D.fonte=[x,z,y0+.0015,ang]}
  EY=null;PZ.colexiata=1}
 // ---------- la Fonte do Cabalo (1890): pilón ochavado de granito, fuste con caños y el caballo encima ----------
 if(D.fonte){const[x,y_,z,a]=[D.fonte[0],D.fonte[2],D.fonte[1],D.fonte[3]],y=y_-.001;
  pon(new THREE.CylinderGeometry(3.4*m,3.6*m,.9*m,8),CG,x,y+.45*m,z,0,true);pon(new THREE.CylinderGeometry(3*m,3*m,.1*m,8),AGU,x,y+.8*m,z);
  pon(new THREE.CylinderGeometry(.9*m,1.1*m,1.4*m,8),CG2,x,y+1.5*m,z,0,true);pon(new THREE.CylinderGeometry(.55*m,.7*m,1.6*m,8),CG,x,y+3*m,z);
  for(let k=0;k<4;k++){const t=k*Math.PI/2+a;const g=new THREE.CylinderGeometry(.08*m,.08*m,.8*m,5);g.rotateZ(Math.PI/2);pon(g,BRON,x+Math.cos(t)*.75*m,y+2.4*m,z+Math.sin(t)*.75*m,-t)}
  pon(new THREE.BoxGeometry(2.1*m,.35*m,1.2*m),CG2,x,y+3.95*m,z,a);
  // el caballo, de granito: cuerpo, cuello, cabeza, crin y patas
  const C_=CG,L=LOC(x,z,a),P=(u,v,yy,g)=>{const[xx,zz]=L(u*m,v*m);pon(g,C_,xx,y+yy*m,zz,a)};
  P(0,0,5.2,new THREE.BoxGeometry(1.7*m,.75*m,.62*m));
  {const g=new THREE.BoxGeometry(.42*m,1*m,.42*m);g.rotateZ(-.5);P(.95,0,5.9,g)}
  {const g=new THREE.BoxGeometry(.72*m,.32*m,.34*m);g.rotateZ(-.25);P(1.33,0,6.35,g)}
  for(const[du,dv]of[[.62,.2],[.62,-.2],[-.62,.2],[-.62,-.2]])P(du,dv,4.45,new THREE.BoxGeometry(.18*m,.95*m,.18*m));
  {const g=new THREE.BoxGeometry(.12*m,.7*m,.14*m);g.rotateZ(.6);P(-.95,0,5,g)}
  PZ.fonte=1}
 // ================= 2) Moaña: igrexa románica de San Martiño (s. XII) =================
 if(IG&&IG.tipo==='romanica'){const y0=IG.y-.002,ang=IG.a,L=LOC(IG.x,IG.z,ang),B=(w,h,l,mat,u,v,y,sol=true)=>{const[x,z]=L(u*m,v*m);caja(w*m,h*m,l*m,mat,x,y0+y*m,z,ang,sol)};
  // u hacia la fachada (la calle); atrio de losas con su muro, cruceiro
  B(40,.35,24,GRA2,-3,0,-.25,false);for(const v of[-12,12])B(38,1.1,.5,GRA2,-4,v,0,false);B(.5,1.1,24,GRA2,-23,0,0,false);
  B(.5,1.1,8,GRA2,16.8,-8,0,false);B(.5,1.1,8,GRA2,16.8,8,0,false);   // el muro se abre delante de la puerta
  // nave de una sola altura y ábside rectangular más bajo y estrecho, con canecillos bajo el alero
  B(19,7.2,9,RG,0,0,0);{const[x,z]=L(0,0);pon(tejado(10.2*m,19.8*m,3.2*m),TEJ,x,y0+7.2*m,z,ang,true)}
  B(6.5,5.6,6.8,RG2,-12.7,0,0);{const[x,z]=L(-12.7*m,0);pon(tejado(7.8*m,6.9*m,2.4*m),TEJ2,x,y0+5.6*m,z,ang,true)}
  for(const s of[-1,1]){for(let u=-9;u<=9;u+=1.2)B(.35,.35,.6,RG2,u,s*4.75,6.85,false);for(let u=-15.6;u<=-9.8;u+=1.2)B(.35,.35,.6,RG2,u,s*3.65,5.25,false);
   for(const u of[-5,1,6])B(.2,1.6,.35,GRAO,u,s*4.52,3.6,false);                                                   // saeteras
   for(const u of[-9.4,-.5,9.4])B(.9,6,.7,RG2,u,s*4.8,0)}                                                           // contrafuertes
  B(.2,1.6,.35,GRAO,-15.98,0,2.6,false);                                                                           // ventana del ábside
  // fachada: hastial con piñón, portada de tres arquivoltas con columnas, tímpano y la puerta verde
  {const s=new THREE.Shape();s.moveTo(-4.6,0);s.lineTo(4.6,0);s.lineTo(4.6,7.2);s.lineTo(0,10.6);s.lineTo(-4.6,7.2);s.lineTo(-4.6,0);
   const g=new THREE.ExtrudeGeometry(s,{depth:1.1,bevelEnabled:false});g.scale(m,m,m);g.translate(0,0,-.55*m);g.rotateY(Math.PI/2);const[x,z]=L(9.6*m,0);pon(g,RG,x,y0,z,ang,true)}
  B(1.2,1.2,3.4,RG,10.6,0,0,false);
  for(let k=0;k<3;k++){const r=2.1-k*.42;const[x,z]=L((10.3+k*.18)*m,0);const ar=new THREE.TorusGeometry(r*m,.24*m,6,16,Math.PI);ar.rotateY(Math.PI/2);pon(ar,k%2?RG2:RG,x,y0+3.4*m,z,ang)}
  for(const v of[-2.3,-1.85,1.85,2.3])B(.4,3.4,.4,RG2,10.4,v,0,false);
  B(.3,3.2,2.2,VERP,10.1,0,0,false);{const[x,z]=L(10.12*m,0);const ti=new THREE.CylinderGeometry(1.1*m,1.1*m,.3*m,14,1,false,0,Math.PI);ti.rotateZ(Math.PI/2);ti.rotateX(Math.PI/2);pon(ti,RG2,x,y0+3.2*m,z,ang)}
  {const[x,z]=L(10.2*m,0);const g=new THREE.CylinderGeometry(.6*m,.6*m,.3*m,12);g.rotateZ(Math.PI/2);pon(g,GRAO,x,y0+7.6*m,z,ang)}
  {const[x,z]=L(9.9*m,0);caja(.25*m,1.4*m,.25*m,RG2,x,y0+10.4*m,z,ang);caja(.25*m,.25*m,.9*m,RG2,x,y0+11.3*m,z,ang)}
  // torre cuadrada con campanario en el flanco izquierdo de la puerta
  {const tu=7.2,tv=6.9;B(4.6,12.5,4.6,RG,tu,tv,0);B(5.1,.45,5.1,RG2,tu,tv,12.5);
   for(const[du,dv,w,l]of[[2.32,0,.3,1.3],[-2.32,0,.3,1.3],[0,2.32,1.3,.3],[0,-2.32,1.3,.3]])B(w,2.2,l,GRAO,tu+du,tv+dv,9.6,false);
   {const[x,z]=L(tu*m,tv*m);pon(new THREE.ConeGeometry(.5*m,.8*m,10),BRON,x,y0+10.4*m,z);const g=new THREE.ConeGeometry(3.4*m,2.4*m,4);g.rotateY(Math.PI/4);pon(g,RG2,x,y0+14.1*m,z,ang);
    caja(.2*m,1.2*m,.2*m,RG2,x,y0+15.2*m,z,ang);caja(.2*m,.2*m,.8*m,RG2,x,y0+16*m,z,ang)}}
  {const[x,z]=L(15*m,-7*m);cruceiro(x,z,y0,ang)}
  PZ.sanmartino=1}
 // ================= 3) paseos marítimos: muro de granito, farolas, bancos y palmeras =================
 for(const PS of(D.paseos||[])){
  {const pos=[],col=[],cMuro=[[.66,.64,.59],[.62,.6,.55],[.7,.68,.62]],cAlb=[[.78,.76,.71],[.74,.72,.68],[.81,.79,.74]];
   const box=(ax,az,ay,bx,bz,by,e,h,yo,cc)=>{const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<1e-5)return;const nx=-dz/l*e/2,nz=dx/l*e/2;
    const a0=ay+yo,b0=by+yo,a1=a0+h,b1=b0+h;const P=[[ax+nx,a0,az+nz],[bx+nx,b0,bz+nz],[bx+nx,b1,bz+nz],[ax+nx,a1,az+nz],[ax-nx,a0,az-nz],[bx-nx,b0,bz-nz],[bx-nx,b1,bz-nz],[ax-nx,a1,az-nz]];
    for(const[a,b,c,d]of[[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,0,3,7],[1,5,6,2]]){pos.push(...P[a],...P[b],...P[c],...P[a],...P[c],...P[d]);for(let i=0;i<6;i++)col.push(...cc)}};
   for(const t of PS.muro)for(let i=3;i<t.length;i+=3){const k=(i/3|0)%3;box(t[i-3],t[i-2],t[i-1],t[i],t[i+1],t[i+2],.0065,.012,-.006,cMuro[k]);box(t[i-3],t[i-2],t[i-1],t[i],t[i+1],t[i+2],.009,.002,.006,cAlb[k])}
   if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const mm=new THREE.Mesh(g,M(0xffffff,{vertexColors:true,roughness:.9}));mm.name='muro_paseo_'+PZ.id;mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm)}}
  for(const[x,z,y]of PS.farolas){pon(new THREE.CylinderGeometry(.0026,.0032,.006,8),NEG,x,y+.003,z);pon(new THREE.CylinderGeometry(.0011,.0015,.042,6),NEG,x,y+.027,z);
   pon(new THREE.CylinderGeometry(.0042,.0022,.0018,4),NEG,x,y+.049,z,Math.PI/4);pon(new THREE.CylinderGeometry(.0034,.0024,.0075,4,1),LUZF,x,y+.0525,z,Math.PI/4);
   pon(new THREE.ConeGeometry(.0052,.004,4),NEG,x,y+.0584,z,Math.PI/4);pon(new THREE.SphereGeometry(.0011,6,4),NEG,x,y+.0612,z)}
  for(const[x,z,y,a]of PS.bancos){const ca=Math.cos(a),sa=Math.sin(a);
   for(const t of[-1,1])caja(.004,.0055,.0035,GRA2,x-sa*t*.009,y,z+ca*t*.009,a,true);
   caja(.0055,.0012,.024,MAD,x,y+.0055,z,a);caja(.0012,.006,.024,MAD2,x-ca*.0028,y+.0067,z-sa*.0028,a)}
  // palmeras (Phoenix canariensis): tronco grueso con anillos y copa de hojas arqueadas
  for(const[x,z,y,s]of(LT?PS.palmeras.filter((p,i)=>i%2===0):PS.palmeras)){const h=.06+s*.03;
   caja(.012,.0012,.012,GRA2,x,y,z,0);if(arbPon(x,y,z,.036,h*1.24,'pa'))continue;pon(new THREE.CylinderGeometry(.0035,.0045,h,7,3),TRO,x,y+h/2,z);pon(new THREE.SphereGeometry(.0055,7,5),TRO,x,y+h,z);
   const nh=LT?7:11;for(let k=0;k<nh;k++){const t=k/nh*6.283+s,cai=.6+(k%3)*.25,f=new THREE.PlaneGeometry(.034,.0055,4,1);f.translate(.017,0,0);const p=f.attributes.position;
    for(let i=0;i<p.count;i++){const u=p.getX(i);p.setY(i,p.getY(i)*(1-u/.04));p.setZ(i,-u*u*cai*28)}f.rotateX(-Math.PI/2);f.rotateZ(.4);f.rotateY(t);pon(f,PALH,x,y+h+.002,z)}}}
 // ================= 4) porto: norays y gamelas fondeadas que se mecen =================
 if(D.norays)for(const[x,z,y]of(LT?D.norays.filter((n,i)=>i%2===0):D.norays)){pon(new THREE.CylinderGeometry(.0022,.0026,.0045,8),NEG,x,y+.00225,z);pon(new THREE.CylinderGeometry(.003,.003,.0012,8),NEG,x,y+.005,z)}
 if(D.gamelas&&D.gamelas.length&&typeof BARC!=='undefined'&&BARC.casco){const PAL=[[0x2f6fb0,0xf2efe6],[0x2e8b57,0xf2efe6],[0xc8352b,0xf2efe6],[0xf2efe6,0x2f6fb0],[0xe9c234,0x2f6fb0],[0x1f4f8f,0xc8352b],[0xf2efe6,0x2e8b57],[0x7a3e9d,0xf2efe6]];
  const tmp=new THREE.Color();
  const aplana=(g,out)=>{g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh||(o.material&&(o.material.transparent||o.material.isMeshBasicMaterial)))return;let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrixWorld);
   const p=geo.attributes.position,cc=geo.attributes.color,mc=o.material.color||tmp.set(0xffffff);for(let i=0;i<p.count;i++){out.p.push(p.getX(i),p.getY(i),p.getZ(i));if(cc)out.c.push(cc.getX(i)*mc.r,cc.getY(i)*mc.g,cc.getZ(i)*mc.b);else out.c.push(mc.r,mc.g,mc.b)}})};
  const barca=(tipo,ci)=>{const g=new THREE.Group(),[c1,c2]=PAL[ci%PAL.length],MM=BARC.mat;
   if(tipo===0){const cg=BARC.casco({L:.07,B:.026,H:.011,D:.005,NS:14,NU:5,fondo:'plano',popa:.58,arrufo:.008,arrufoPopa:.002,col:c1,banda:c2,obra:0x2f3b2e,flot:-.002,anchoBanda:.0028,franja:0xf2efe6});
    g.add(new THREE.Mesh(cg,MM(0xffffff,{vertexColors:true})));g.add(BARC.cubierta(cg,.03,.93,.0085,MM(0x9b7653)));for(const r of BARC.regala(cg,.0009,MM(0x6b4a2e),.985))g.add(r);
    const sec=cg.userData.sec;for(const t of[.3,.62]){const S=sec(t),b=new THREE.Mesh(new THREE.BoxGeometry(.007,.0014,S.w*1.85),MM(0x9b7653));b.position.set(-.035+t*.07,S.top-.004,0);g.add(b)}}
   else{const cg=BARC.casco({L:.085,B:.03,H:.013,D:.007,NS:14,NU:5,fondo:'v',popa:.82,arrufo:.008,col:c1,banda:c2,obra:0x3a2b2b,flot:-.003,anchoBanda:.004});
    g.add(new THREE.Mesh(cg,MM(0xffffff,{vertexColors:true})));g.add(BARC.cubierta(cg,.04,.97,.007,MM(0x9b7653)));
    const ca_=new THREE.Mesh(new THREE.BoxGeometry(.016,.012,.016),MM(0xf4f3ee));ca_.position.set(-.012,.017,0);g.add(ca_);
    const ma=new THREE.Mesh(new THREE.CylinderGeometry(.0007,.0009,.04,5),MM(0xd8dadc));ma.position.set(.008,.03,0);g.add(ma)}
   return g};
  const MAR_Y=-.03,lista=LT?D.gamelas.filter((b,i)=>i%2===0):D.gamelas,TRES=[{p:[],c:[]},{p:[],c:[]},{p:[],c:[]}],BOY=[];
  for(const[x,z,tipo,ci,a,s]of lista){const g=barca(tipo,ci);g.rotation.y=-a;g.position.set(x,0,z);aplana(g,TRES[Math.floor(s*3)%3]);BOY.push([x+Math.cos(a)*.055,z+Math.sin(a)*.055,ci])}
  const mB=M(0xffffff,{vertexColors:true,roughness:.55,side:THREE.DoubleSide}),mallas=[];
  TRES.forEach((T,k)=>{if(!T.p.length)return;let cx=0,cz=0;for(let i=0;i<T.p.length;i+=3){cx+=T.p[i];cz+=T.p[i+2]}cx/=T.p.length/3;cz/=T.p.length/3;for(let i=0;i<T.p.length;i+=3){T.p[i]-=cx;T.p[i+2]-=cz}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(T.c,3));g.computeVertexNormals();
   const mm=new THREE.Mesh(g,mB);mm.name='gamelas_'+PZ.id;mm.position.set(cx,MAR_Y,cz);mm.castShadow=!LT;mm.receiveShadow=true;mm.userData.fase=k*2.1;G.add(mm);mallas.push(mm)});
  for(const[x,z,ci]of BOY)pon(new THREE.SphereGeometry(.0045,10,8),ci%2?ROJ:M(0xff8a1e,{roughness:.6}),x,MAR_Y+.001,z);
  const t0_=performance.now();const meces=()=>{if(!mallas.length||!mallas[0].parent)return;const t=(performance.now()-t0_)/1000;
   for(const mm of mallas){const f=mm.userData.fase;mm.position.y=MAR_Y+Math.sin(t*1.3+f)*.0012;mm.rotation.z=Math.sin(t*.9+f)*.003;mm.rotation.x=Math.sin(t*1.1+f*1.7)*.0025}
   requestAnimationFrame(meces)};requestAnimationFrame(meces);PZ.gamelas=lista.length}
 // ================= 5) hórreos do Morrazo y cruceiros =================
 // granito sobre pés con tornarratos, cámara de granito con rejillas (algunos de madera), tejado de teja, cruz y pináculo
 if(D.horreos){const HMAD=M(0x7a5a3c,{roughness:.9});
  for(const[x,z,y,a,s]of(LT?D.horreos.filter((h,i)=>i%2===0):D.horreos)){const ca=Math.cos(a),sa=Math.sin(a),lar=.055+s*.035,np_=lar>.075?3:2,cam=s<.3?HMAD:GRA;
   for(let k=0;k<np_;k++){const u=(k/(np_-1)-.5)*(lar-.01);for(const o of[-1,1]){const px=x+ca*u-sa*o*.004,pz=z+sa*u+ca*o*.004;caja(.004,.012,.004,GRA2,px,y-.003,pz,a,true)}
    caja(.008,.0012,.014,GRA,x+ca*u,y+.009,z+sa*u,a)}
   caja(lar,.0016,.016,GRA,x,y+.0102,z,a,true);caja(lar,.016,.012,cam,x,y+.0118,z,a,true);
   for(let k=1;k<lar/.006;k++){const u=-lar/2+k*.006;for(const o of[-1,1])caja(.0012,.011,.0006,GRAO,x+ca*u-sa*o*.0061,y+.0145,z+sa*u+ca*o*.0061,a)}
   pon(tejado(.019,lar+.006,.007),s>.5?TEJ:TEJ2,x,y+.0278,z,a,true);
   {const ux=x+ca*(lar/2+.001),uz=z+sa*(lar/2+.001);caja(.0012,.009,.0012,GRA,ux,y+.033,uz,a);caja(.0012,.0012,.005,GRA,ux,y+.039,uz,a)}
   {const ux=x-ca*(lar/2+.001),uz=z-sa*(lar/2+.001);pon(new THREE.ConeGeometry(.0018,.009,6),GRA,ux,y+.0375,uz)}}}
 if(D.cruceiros)for(const[x,z,y,a]of D.cruceiros)cruceiro(x,z,y,a,1.1);
 // ---------- juntar por material ----------
 const junta=(P_,nombre,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=nombre;mm.castShadow=!LT&&mat!==LUZF&&mat!==AGU;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}}};
 junta(PARTS,'piezas_'+PZ.id,false);
 root.add(G);junta(SOLID,'piezas_'+PZ.id+'_solidas',true);
 PZ.G=G;PZ.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»: la Colexiata, Rodeira y el porto de Cangas; San Martiño, O Con y el porto de Moaña
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Colexiata de Santiago/.test(d[0])))DESTINOS.push(...__MORRAZO_DESTINOS__)}catch(e){}},0);
// ---------- fin de morrazo.js
