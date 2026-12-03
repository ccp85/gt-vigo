function mkPersona(){const g=new THREE.Group();   // protagonista realista (edit_realista.py): proporciones de adulto (7,5 cabezas), cara con ojos, cejas, nariz, labios y orejas, pelo con volumen, camiseta, vaqueros y zapatillas
 // mira hacia +x · pies en y=0 · mide .083 (1,80 m) · userData.piernas/brazos con dos hijos cada uno (los usan andar, nadar, la moto, el skate y el basket)
 // se mide en metros y se pasa a unidades del juego con S. Mismos colores de siempre para piel, ropa y pelo (el taxi, el skate y el basket los recolorean)
 const S=.083/1.8,C={PIEL:0xf0bf94,PIEL2:0xe2a47c,ROPA:0xf6f5f1,ROPA2:0xdcdad4,PANT:0x2f5596,PANT2:0x4a74b8,ZAP:0xf4f3ee,SUELA:0x2a2c33,FRANJA:0x2b8fd6,PELO:0x6a4c38,PELO2:0x7a4e2c,CORDON:0xf2efe8,
  LABIO:0xc27a6a,ESCLERA:0xf2eee6,IRIS:0x5a3a22,PUPILA:0x120c08};
 const MC={};const M=(c,r=.62,x={})=>{const k=c+'|'+r+'|'+JSON.stringify(x);return MC[k]||(MC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},x)))};
 const T=(geo,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{if(rx||ry||rz)geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));geo.scale(sx,sy,sz);geo.translate(x,y,z);return geo};   // en metros: gira, escala (ejes finales) y coloca
 const J=(...gs)=>{const L=gs.map(q=>{const n=q.index?q.toNonIndexed():q;for(const k in n.attributes)if(k!=='position'&&k!=='normal'&&k!=='uv')n.deleteAttribute(k);return n});const r=L.length>1?mergeGeometries(L):L[0];r.scale(S,S,S);return r};
 const add=(par,geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x*S,y*S,z*S);par.add(m);return m};
 const grp=(par,x=0,y=0,z=0)=>{const q=new THREE.Group();q.position.set(x*S,y*S,z*S);par.add(q);return q};
 const ESF=(r,a=16,b=12,...x)=>new THREE.SphereGeometry(r,a,b,...x),CAP=(r,l,s=12)=>new THREE.CapsuleGeometry(r,l,5,s),CIL=(a,b,h,s=16)=>new THREE.CylinderGeometry(a,b,h,s);
 // miembro torneado: perfil [y, radio] de arriba abajo, cerrado en los extremos
 const TOR=(pf,seg=16)=>{const p=[new THREE.Vector2(0,pf[pf.length-1][0])];for(let i=pf.length-1;i>=0;i--)p.push(new THREE.Vector2(pf[i][1],pf[i][0]));p.push(new THREE.Vector2(0,pf[0][0]));return new THREE.LatheGeometry(p,seg)};
 // ---- piernas: cadera (y=.93) → rodilla → tobillo; vaqueros rectos con el bajo vuelto y zapatillas
 const HIP=.93;const piernas=grp(g,0,HIP,0);
 for(const s of[-1,1]){const pv=grp(piernas,0,0,s*.094);
  add(pv,J(T(TOR([[.05,.088],[0,.093],[-.12,.085],[-.28,.072],[-.42,.06],[-.47,.057]]),0,0,0,0,0,0,1.05,1,1)),M(C.PANT,.85));   // muslo
  const rod=grp(pv,0,-.44,0);pv.userData.rod=rod;
  add(rod,J(TOR([[.03,.058],[-.06,.057],[-.22,.055],[-.38,.054]])),M(C.PANT,.85));                       // pierna del pantalón (el basket la pinta de piel)
  add(rod,J(T(CIL(.057,.058,.04,18),0,-.385,0)),M(C.PANT2,.85));                                            // bajo vuelto (en el basket, calcetín)
  const pie=grp(rod,0,-.43,0);                                                                               // tobillo a .06 del suelo
  add(pie,J(T(CAP(.046,.16,14),.065,-.022,0,0,0,Math.PI/2,1,.8,1.05),T(ESF(.04,14,10),-.005,.005,0,0,0,0,1.1,1.2,1.15)),M(C.ZAP,.5));   // empeine y talón
  add(pie,J(T(CAP(.05,.18,14),.065,-.052,0,0,0,Math.PI/2,1,.3,1.12)),M(C.SUELA,.8));                      // suela
  add(pie,J(T(CAP(.048,.17,14),.066,-.036,0,0,0,Math.PI/2,1.01,.16,1.08)),M(C.FRANJA,.5));                // franja de color
  add(pie,J(T(CAP(.016,.07,8),.075,.006,0,0,0,Math.PI/2-.35,1,.45,1.5)),M(C.CORDON,.6))}                   // cordones
 g.userData.piernas=piernas;mkPersona.CAD=HIP*S;
 // ---- tronco (pivota en la cadera para inclinarse y girar al andar)
 const tronco=grp(g,0,HIP,0);g.userData.tronco=tronco;
 add(tronco,J(T(TOR([[.13,.15],[.1,.158],[.04,.17],[-.02,.168],[-.06,.14],[-.075,.06]],22),0,0,0,0,0,0,.62,1,1.07)),M(C.PANT,.85));   // cadera de los vaqueros
 add(tronco,J(T(TOR([[.585,.07],[.56,.12],[.52,.172],[.47,.192],[.40,.188],[.32,.176],[.24,.165],[.17,.167],[.10,.174],[.03,.182],[.005,.184]],22),0,0,0,0,0,0,.6,1,1)),M(C.ROPA,.82));   // camiseta
 add(tronco,J(T(CIL(.186,.186,.022,22),0,.012,0,0,0,0,.61,1,1)),M(C.ROPA2,.85));                         // bajo de la camiseta
 add(tronco,J(T(new THREE.TorusGeometry(.066,.011,8,22),0,.583,0,Math.PI/2,0,0,.72,1.25,1)),M(C.ROPA2,.85));   // cuello redondo
 // ---- brazos: hombro (y=.50 sobre la cadera) → codo → mano con dedos y pulgar
 const brazos=grp(tronco);
 for(const s of[-1,1]){const b=grp(brazos,0,.5,s*.2);b.rotation.x=s<0?.07:-.07;
  add(b,J(T(ESF(.058,16,12),0,-.016,0,0,0,0,.92,1,1)),M(C.ROPA,.82));                                     // hombro (deltoides)
  add(b,J(TOR([[.01,.05],[0,.064],[-.09,.062],[-.165,.058]],16)),M(C.ROPA,.82));                                    // manga corta
  add(b,J(T(CIL(.06,.06,.022,16),0,-.168,0)),M(C.ROPA2,.85));                                             // borde de la manga
  add(b,J(TOR([[-.11,.046],[-.2,.044],[-.28,.039],[-.32,.037]],14)),M(C.PIEL,.55));                       // brazo
  const codo=grp(b,0,-.31,0);b.userData.codo=codo;
  add(codo,J(T(ESF(.037,12,8),0,0,0),TOR([[0,.037],[-.06,.04],[-.16,.033],[-.245,.026]],14)),M(C.PIEL,.55));   // antebrazo
  // mano relajada: palma de canto (pulgar hacia delante), cuatro dedos algo doblados
  const dedos=[];for(let k=0;k<4;k++){const dx=.022-k*.015,l=[.042,.05,.047,.038][k];
   dedos.push(T(CAP(.0085,l*.8,6),dx-.004,-.338-l*.36,s*-.011,s*.55,0,.12,1,1,1))}
  add(codo,J(T(ESF(.046,12,10),0,-.3,0,0,0,0,.95,1.1,.48),T(ESF(.028,10,8),0,-.262,0,0,0,0,1,1,.8),...dedos,
   T(CAP(.011,.04,6),.034,-.29,s*-.012,s*.4,0,-.3,1,1,1)),M(C.PIEL,.55))}
 g.userData.brazos=brazos;
 // ---- cuello y cabeza (pivota en la nuca); la cara mira a +x
 add(tronco,J(T(CIL(.05,.058,.12,14),.004,.6,0,0,0,-.08,1,1,1.05)),M(C.PIEL,.55));
 const cab=grp(tronco,.006,.605,0);g.userData.cabeza=cab;
 add(cab,J(geoCabeza(()=>1,true),...[-1,1].map(k=>T(ESF(.031,12,8),-.01,.12,k*.078,0,0,k*.0,.6,1,.27))),M(C.PIEL,.55));   // cara y orejas
 add(cab,J(...[-1,1].map(k=>T(ESF(.0123,14,10),.078,.122,k*.033))),M(C.ESCLERA,.25));                    // blanco del ojo
 add(cab,J(...[-1,1].map(k=>T(ESF(.0064,12,8),.0878,.1215,k*.0335,0,0,0,.42,1,1))),M(C.IRIS,.18));         // iris
 add(cab,J(...[-1,1].map(k=>T(ESF(.003,8,6),.0903,.1215,k*.0335,0,0,0,.4,1,1))),M(C.PUPILA,.1));           // pupila
 add(cab,J(...[-1,1].map(k=>T(ESF(.0131,12,6,0,Math.PI*2,0,Math.PI*.26),.0782,.1222,k*.033,0,0,-.5,1,1,1.06))),M(C.PIEL2,.6));   // párpados
 add(cab,J(...[-1,1].map(k=>T(CAP(.0036,.032,6),.0875,.147,k*.035,Math.PI/2,k*.25,0,.55,1,1))),M(C.PELO,.9));   // cejas (mismo color que el pelo)
 add(cab,J(T(CAP(.0058,.026,6),.0785,.061,0,Math.PI/2,0,0,.7,.85,.8),T(CAP(.0056,.022,6),.0768,.0515,0,Math.PI/2,0,0,.75,.9,.75)),M(C.LABIO,.45));   // labios
 // pelo corto con volumen: la misma cabeza un poco más grande; por debajo de la línea del pelo (alta en la frente, baja en la nuca) se esconde dentro del cráneo
 add(cab,J(geoCabeza(relPelo,false)),M(C.PELO,.9));
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
// animación al andar (o quieto, respirando): piernas con rodilla, brazos con codo, tronco, cadera y cabeza
function animPersona(p,t,amp){const ud=p.userData,ph=t*14,s=Math.sin(ph),c=Math.cos(ph);
 const pl=ud.piernas.children;for(let i=0;i<2;i++){const sg=i?-1:1,L=pl[i];L.rotation.z=sg*s*.5*amp;if(L.userData.rod)L.userData.rod.rotation.z=-Math.max(0,sg*c)*.9*amp-.06*amp}
 if(ud.brazos){const ba=ud.brazos.children;for(let i=0;i<2;i++){const sg=i?1:-1,B=ba[i];B.rotation.z=sg*s*.42*amp;if(B.userData.codo)B.userData.codo.rotation.z=.18+.25*amp+Math.max(0,sg*s)*.3*amp}}
 const res=Math.sin(t*2.2);
 if(ud.tronco){ud.tronco.rotation.y=s*.09*amp;ud.tronco.rotation.z=-.05*amp;ud.tronco.rotation.x=s*.025*amp;ud.tronco.scale.y=1+res*.006*(1-amp)}
 if(ud.cabeza){ud.cabeza.rotation.y=-s*.07*amp+Math.sin(t*.7)*.18*(1-amp);ud.cabeza.rotation.z=.03*amp+res*.015*(1-amp)}}
// cabeza esculpida (en metros, la barbilla en y≈.012 y la cara mirando a +x): una esfera deformada con cráneo, mandíbula, cuencas de los ojos,
// cejas, pómulos, nariz, boca y barbilla, lisa y sin costuras. rel(dx,dy,dz) escala el radio en cada dirección (el pelo la usa).
// La usan el protagonista (mkPersona) y la gente de la calle (GEO_G).
function geoCabeza(rel,sculpt,a,b){const HC=.125,q=new THREE.SphereGeometry(1,a||(sculpt?48:24),b||(sculpt?36:16)),pa=q.attributes.position;
  const Gs=(y,z,yy,zz,sy,sz)=>Math.exp(-(((y-yy)/sy)**2)-(((z-zz)/sz)**2));
  for(let i=0;i<pa.count;i++){const dx=pa.getX(i),dy=pa.getY(i),dz=pa.getZ(i);let x=dx*.1,y=dy*.113,z=dz*.077;
   if(dy<0){const j=-dy;z*=1-.24*j*j;x*=dx>0?1-.03*j:1-.32*j*j}                 // mandíbula más estrecha y nuca que baja al cuello
   if(dx<0)x*=1.07;if(dy>0)z*=1+.06*dy;                                           // cráneo más ancho detrás y arriba
   if(sculpt){const fr=Math.max(0,dx)**1.5,az=Math.abs(z);
    x+=fr*(.03*Gs(y,z,-.022,0,.022,.0095)+.01*Gs(y,z,-.043,0,.009,.012)          // nariz: tabique y punta
     +.0075*Gs(y,az,.024,.03,.0085,.022)                                           // arco de las cejas
     -.008*Gs(y,az,-.002,.034,.015,.016)                                         // cuencas de los ojos
     +.0055*Gs(y,az,-.03,.05,.015,.013)                                            // pómulos
     +.003*Gs(y,z,-.066,0,.017,.024)                                              // boca
     -.003*Gs(y,z,-.083,0,.0045,.016)                                              // hoyo bajo el labio
     +.0095*Gs(y,z,-.098,0,.012,.018))                                               // barbilla
     +(Math.max(0,dx)**.5)*(.003*Gs(y,az,-.048,.012,.006,.007))}                    // aletas de la nariz
   const k=rel(dx,dy,dz);pa.setXYZ(i,x*k,y*k+HC,z*k)}
  q.computeVertexNormals();return q}
// pelo corto: grosor del pelo en cada dirección; por debajo de la línea del pelo (alta en la frente, baja en la nuca) queda dentro del cráneo
function relPelo(dx,dy,dz){const thr=.17+.27*dx-(dx<0?.45*dx*dx:0),d=dy-thr;if(d<0)return .9;
  const n=Math.sin(dx*31+dz*7)*Math.cos(dz*29-dy*9)*.012+Math.sin((dx+dz)*17+dy*23)*.008;return 1.05+Math.min(1,d*5)*(.04+.07*Math.max(0,dy)+n)}
