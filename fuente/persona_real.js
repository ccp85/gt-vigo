function mkPersona(){return mkPersonaR({})}   // protagonista (edit_realista.py)
// persona realista (edit_realista.py): proporciones de adulto (7,5 cabezas), cabeza esculpida con ojos, cejas, nariz, labios y orejas, pelo con volumen
// mira hacia +x · pies en y=0 · él mide .083 (1,80 m), ella 1,68 m · userData.piernas/brazos con dos hijos cada uno (los usan andar, nadar, la moto, el skate, el basket y las palas)
// se mide en metros y se pasa a unidades del juego con S. Por defecto, los colores de siempre del protagonista (el taxi, el skate y el basket los recolorean)
// o: {mujer, nino (cabeza algo mayor), esc, ropa:'calle'|'bikini'|'banador', peinado:'corto'|'melena'|'coleta'|'calvo', gafas (de sol en la cabeza), c:{colores}}
function mkPersonaR(o){o=o||{};const g=new THREE.Group(),F=!!o.mujer,ropa=o.ropa||'calle',PEI=o.peinado||(F?'melena':'corto');
 const S=.083/1.8*(F?.935:1)*(o.esc||1),C=Object.assign({PIEL:0xf0bf94,PIEL2:0xe2a47c,ROPA:0xf6f5f1,ROPA2:0xdcdad4,PANT:0x2f5596,PANT2:0x4a74b8,ZAP:0xf4f3ee,SUELA:0x2a2c33,FRANJA:0x2b8fd6,PELO:0x6a4c38,PELO2:0x7a4e2c,CORDON:0xf2efe8,
  LABIO:F?0xc25a62:0xc27a6a,ESCLERA:0xf2eee6,IRIS:0x5a3a22,PUPILA:0x120c08,BANO:0xd23b5c,CHANCLA:0xff7aa8},o.c||{});
 for(const k in C)if(typeof C[k]!=='number')C[k]=new THREE.Color(C[k]).getHex();
 if(o.c&&o.c.PIEL!=null&&o.c.PIEL2==null)C.PIEL2=new THREE.Color(C.PIEL).multiplyScalar(.92).getHex();
 const MC={};const M=(c,r=.62,x={})=>{const k=c+'|'+r+'|'+JSON.stringify(x);return MC[k]||(MC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},x)))};
 const T=(geo,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{if(rx||ry||rz)geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)));geo.scale(sx,sy,sz);geo.translate(x,y,z);return geo};   // en metros: gira, escala (ejes finales) y coloca
 const J=(...gs)=>{const L=gs.map(q=>{const n=q.index?q.toNonIndexed():q;for(const k in n.attributes)if(k!=='position'&&k!=='normal'&&k!=='uv')n.deleteAttribute(k);if(!n.attributes.uv)n.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n.attributes.position.count*2),2));return n});const r=L.length>1?mergeGeometries(L):L[0];r.scale(S,S,S);return r};
 const add=(par,geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x*S,y*S,z*S);par.add(m);return m};
 const grp=(par,x=0,y=0,z=0)=>{const q=new THREE.Group();q.position.set(x*S,y*S,z*S);par.add(q);return q};
 const L=!!o.ligero,ESF=(r,a=16,b=12,...x)=>new THREE.SphereGeometry(r,L?Math.min(a,7):a,L?Math.min(b,5):b,...x),CAP=(r,l,s=12)=>new THREE.CapsuleGeometry(r,l,L?1:5,L?Math.min(s,5):s),CIL=(a,b,h,s=16)=>new THREE.CylinderGeometry(a,b,h,L?Math.min(s,7):s);
 // miembro torneado: perfil [y, radio] de arriba abajo, cerrado en los extremos
 const TOR=(pf,seg=16)=>{if(L)seg=Math.min(seg,6);const p=[new THREE.Vector2(0,pf[pf.length-1][0])];for(let i=pf.length-1;i>=0;i--)p.push(new THREE.Vector2(pf[i][1],pf[i][0]));p.push(new THREE.Vector2(0,pf[0][0]));return new THREE.LatheGeometry(p,seg)};
 // tubo entre dos puntos (tiras del bikini y de las chanclas)
 const tira=(a,b,r)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),L=d.length(),q=CIL(r,r,L,5);q.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())));q.translate(A.x+d.x/2,A.y+d.y/2,A.z+d.z/2);return q};
 const CALLE=ropa==='calle',mP=M(C.PIEL,.55),mPant=CALLE?M(C.PANT,.85):ropa==='banador'?M(C.BANO,.7):mP;
 // ---- piernas: cadera (y=.93) → rodilla → tobillo; vaqueros rectos con el bajo vuelto y zapatillas (o piernas y pies descalzos con chanclas)
 const HIP=.93;const piernas=grp(g,0,HIP,0);
 for(const s of[-1,1]){const pv=grp(piernas,0,0,s*(F?.085:.094));
  if(CALLE)add(pv,J(T(TOR(F?[[.05,.09],[0,.096],[-.12,.086],[-.28,.07],[-.42,.056],[-.47,.054]]:[[.05,.088],[0,.093],[-.12,.085],[-.28,.072],[-.42,.06],[-.47,.057]]),0,0,0,0,0,0,1.05,1,1)),mPant);   // muslo
  else{add(pv,J(T(TOR(F?[[.05,.088],[0,.094],[-.12,.083],[-.28,.066],[-.4,.05],[-.46,.046]]:[[.05,.085],[0,.09],[-.12,.082],[-.28,.068],[-.4,.053],[-.46,.049]]),0,0,0,0,0,0,1.05,1,1)),mP);
   if(ropa==='banador')add(pv,J(T(TOR([[.04,.098],[-.08,.094],[-.2,.088],[-.22,.087]]),0,0,0,0,0,0,1.05,1,1)),mPant)}   // pernera del bañador
  const rod=grp(pv,0,-.44,0);pv.userData.rod=rod;
  if(CALLE){add(rod,J(TOR([[.03,.058],[-.06,.057],[-.22,.055],[-.38,.054]])),mPant);                       // pierna del pantalón (el basket la pinta de piel)
   add(rod,J(T(CIL(.057,.058,.04,18),0,-.385,0)),M(C.PANT2,.85))}                                           // bajo vuelto (en el basket, calcetín)
  else add(rod,J(T(ESF(.046,10,8),0,0,0),TOR([[0,.045],[-.07,.05],[-.16,.046],[-.3,.032],[-.4,.028]])),mP);   // rodilla, gemelo y tobillo
  const pie=grp(rod,0,-.43,0);                                                                               // tobillo a .06 del suelo
  if(CALLE){add(pie,J(T(CAP(.046,.16,14),.065,-.022,0,0,0,Math.PI/2,1,.8,1.05),T(ESF(.04,14,10),-.005,.005,0,0,0,0,1.1,1.2,1.15)),M(C.ZAP,.5));   // empeine y talón
   add(pie,J(T(CAP(.05,.18,14),.065,-.052,0,0,0,Math.PI/2,1,.3,1.12)),M(C.SUELA,.8));                      // suela
   add(pie,J(T(CAP(.048,.17,14),.066,-.036,0,0,0,Math.PI/2,1.01,.16,1.08)),M(C.FRANJA,.5));                // franja de color
   add(pie,J(T(CAP(.016,.07,8),.075,.006,0,0,0,Math.PI/2-.35,1,.45,1.5)),M(C.CORDON,.6))}                   // cordones
  else{add(pie,J(T(CAP(.034,.15,10),.06,-.032,0,0,0,Math.PI/2,1,.72,1.15),T(ESF(.032,10,8),-.004,-.01,0,0,0,0,1.1,1.25,1),...(L?[]:[0,1,2,3,4].map(k=>T(ESF(.0105-k*.0012,6,5),.145,-.04,(k-1.6)*.017)))),mP);   // pie con dedos
   add(pie,J(T(CAP(.042,.17,10),.06,-.057,0,0,0,Math.PI/2,1,.18,1.2)),M(C.CHANCLA,.6));                    // chancla
   add(pie,J(tira([.11,-.05,0],[.06,-.03,.035],.006),tira([.11,-.05,0],[.06,-.03,-.035],.006)),M(C.CHANCLA,.6))}}   // tiras en V
 g.userData.piernas=piernas;mkPersona.CAD=HIP*.083/1.8;
 // ---- tronco (pivota en la cadera para inclinarse y girar al andar)
 const tronco=grp(g,0,HIP,0);g.userData.tronco=tronco;
 const CAD=F?[[.14,.13],[.11,.15],[.05,.18],[-.02,.176],[-.06,.14],[-.08,.06]]:[[.13,.15],[.1,.158],[.04,.17],[-.02,.168],[-.06,.14],[-.075,.06]];
 add(tronco,J(T(TOR(CAD,22),0,0,0,0,0,0,F?.63:.62,1,1.07)),CALLE||ropa==='banador'?mPant:mP);                // cadera (vaqueros, bañador o piel)
 const TRO=F?[[.585,.06],[.56,.11],[.52,.165],[.47,.17],[.40,.158],[.32,.138],[.24,.128],[.17,.14],[.10,.158],[.03,.166],[.005,.166]]
  :[[.585,.07],[.56,.13],[.52,.188],[.47,.196],[.40,.188],[.32,.176],[.24,.165],[.17,.167],[.10,.174],[.03,.182],[.005,.184]];
 if(CALLE){add(tronco,J(T(TOR(F?TRO.map(([y,r])=>[y,y<.12?Math.max(r*1.04,.19):r*1.04]):TRO,22),0,0,0,0,0,0,.6,1,1),...(F?[-1,1].map(k=>T(ESF(.058,14,10),.062,.385,k*.056,0,0,0,.72,.86,1)):[])),M(C.ROPA,.82));   // camiseta
  add(tronco,J(T(CIL(F?.188:.186,F?.188:.186,.022,22),0,.012,0,0,0,0,.61,1,1)),M(C.ROPA2,.85));          // bajo de la camiseta
  add(tronco,J(T(new THREE.TorusGeometry(.066,.011,8,22),0,.583,0,Math.PI/2,0,0,.72,1.25,1)),M(C.ROPA2,.85))}   // cuello redondo
 else{add(tronco,J(T(TOR(TRO,22),0,0,0,0,0,0,.6,1,1),...(F?[-1,1].map(k=>T(ESF(.055,14,10),.06,.385,k*.055,0,0,0,.7,.85,1)):[
   ...[-1,1].map(k=>T(ESF(.07,12,8),.05,.43,k*.075,0,0,0,.45,.55,1))])),mP);                              // torso desnudo (pecho)
  if(ropa==='bikini'){const mB=M(C.BANO,.42);
   add(tronco,J(T(TOR([[.07,.142],[.04,.162],[0,.178],[-.03,.178],[-.06,.15],[-.083,.07]],22),0,0,0,0,0,0,.65,1,1.09),
    ...[-1,1].map(k=>T(ESF(.012,6,5),0,.055,k*.19))),mB);                                                  // braguita con lazos
   add(tronco,J(...[-1,1].map(k=>T(ESF(.058,14,10),.0605,.385,k*.055,0,0,0,.72,.87,1.03)),
    T(new THREE.TorusGeometry(.13,.007,6,24),0,.335,0,Math.PI/2,0,0,.66,1,1.04),
    ...[-1,1].flatMap(k=>[tira([.098,.43,k*.052],[.09,.5,k*.058],.005),tira([.09,.5,k*.058],[.05,.578,k*.055],.005),tira([.05,.578,k*.055],[-.04,.585,k*.045],.005)])),mB)}}                                  // copas, banda y tiras al cuello
 // ---- brazos: hombro (y=.50 sobre la cadera) → codo → mano con dedos y pulgar
 const brazos=grp(tronco),ZA=F?.176:.2;
 for(const s of[-1,1]){const b=grp(brazos,0,.5,s*ZA);b.rotation.x=s<0?.07:-.07;
  if(CALLE){add(b,J(T(ESF(F?.052:.058,16,12),0,-.016,0,0,0,0,.92,1,1)),M(C.ROPA,.82));                    // hombro (deltoides)
   add(b,J(TOR(F?[[.01,.045],[0,.056],[-.09,.054],[-.15,.05]]:[[.01,.05],[0,.064],[-.09,.062],[-.165,.058]],16)),M(C.ROPA,.82));   // manga corta
   add(b,J(T(CIL(F?.052:.06,F?.052:.06,.022,16),0,F?-.152:-.168,0)),M(C.ROPA2,.85))}                     // borde de la manga
  else add(b,J(T(ESF(F?.046:.054,14,10),0,-.03,0,0,0,0,.95,1.25,.8)),mP);                                     // hombro
  add(b,J(TOR(F?[[CALLE?-.1:0,.04],[-.2,.037],[-.28,.032],[-.32,.031]]:[[CALLE?-.11:0,.046],[-.2,.044],[-.28,.039],[-.32,.037]],14)),mP);   // brazo
  if(o.mangas)add(b,J(TOR([[-.15,F?.054:.06],[-.25,F?.05:.056],[-.33,F?.048:.054]],14)),M(C.ROPA,.82));      // manga larga
  const codo=grp(b,0,-.31,0);b.userData.codo=codo;const k_=F?.85:1;
  if(o.mangas){add(codo,J(T(ESF(.052*k_,12,8),0,0,0),TOR([[0,.052*k_],[-.12,.05*k_],[-.23,.045*k_]],14)),M(C.ROPA,.82));add(codo,J(T(CIL(.05*k_,.05*k_,.03,14),0,-.235,0)),M(C.ROPA2,.9))}
  add(codo,J(T(ESF(.037*k_,12,8),0,0,0),TOR([[0,.037*k_],[-.06,.04*k_],[-.16,.033*k_],[-.245,.026*k_]],14)),mP);   // antebrazo
  // mano relajada: palma de canto (pulgar hacia delante), cuatro dedos algo doblados
  const dedos=[];if(!L)for(let k=0;k<4;k++){const dx=.022-k*.015,l=[.042,.05,.047,.038][k];
   dedos.push(T(CAP(.0085,l*.8,6),dx-.004,-.338-l*.36,s*-.011,s*.55,0,.12,1,1,1))}
  add(codo,J(T(ESF(.046,12,10),0,-.3,0,0,0,0,.95,1.1,.48),T(ESF(.028,10,8),0,-.262,0,0,0,0,1,1,.8),...dedos,
   T(CAP(.011,.04,6),.034,-.29,s*-.012,s*.4,0,-.3,1,1,1)),mP)}
 g.userData.brazos=brazos;
 // ---- cuello y cabeza (pivota en la nuca); la cara mira a +x
 add(tronco,J(T(CIL(F?.044:.05,F?.05:.058,.12,14),.004,.6,0,0,0,-.08,1,1,1.05)),mP);
 const cab=grp(tronco,.006,F?.595:.605,0);g.userData.cabeza=cab;if(o.nino)cab.scale.setScalar(1.14);
 add(cab,J(geoCabeza(()=>1,true,L?13:0,L?10:0,F),...[-1,1].map(k=>T(ESF(.031,12,8),-.01,.12,k*.078,0,0,0,.6,F?.9:1,.27))),mP);   // cara y orejas
 add(cab,J(...[-1,1].map(k=>T(ESF(.0123,14,10),.078,.122,k*.033))),M(C.ESCLERA,.25));                    // blanco del ojo
 add(cab,J(...[-1,1].map(k=>T(ESF(.0064,12,8),.0878,.1215,k*.0335,0,0,0,.42,1,1))),M(C.IRIS,.18));         // iris
 if(!L)add(cab,J(...[-1,1].map(k=>T(ESF(.003,8,6),.0903,.1215,k*.0335,0,0,0,.4,1,1))),M(C.PUPILA,.1));           // pupila
 if(!L)add(cab,J(...[-1,1].map(k=>T(ESF(.0131,12,6,0,Math.PI*2,0,Math.PI*.26),.0782,.1222,k*.033,0,0,-.5,1,1,1.06))),M(C.PIEL2,.6));   // párpados
 if(F&&!L)add(cab,J(...[-1,1].map(k=>T(CAP(.0022,.022,5),.0905,.1295,k*.034,Math.PI/2,k*.1,0,.6,1,1))),M(0x1a1210,.5));   // pestañas (raya)
 add(cab,J(...[-1,1].map(k=>T(CAP(F?.0026:.0036,.032,6),.0875,F?.149:.147,k*.035,Math.PI/2,k*(F?.35:.25),0,.55,1,1))),M(C.PELO,.9));   // cejas (mismo color que el pelo)
 add(cab,J(T(CAP(F?.0068:.0058,.026,6),.0785,.061,0,Math.PI/2,0,0,.7,.85,.8),T(CAP(F?.0068:.0056,.022,6),.0768,.0515,0,Math.PI/2,0,0,.75,.9,.75)),M(C.LABIO,.45));   // labios
 // pelo: corto con volumen, melena suelta o coleta; por debajo de la línea del pelo se esconde dentro del cráneo
 const mH=M(C.PELO,.9);
 const HA=L?11:0,HB=L?8:0;
 if(PEI==='corto')add(cab,J(geoCabeza(relPelo,false,HA,HB)),mH);
 else if(PEI==='melena')add(cab,J(geoCabeza(relMelena,false,HA,HB),...(o.tumbada?[T(ESF(.1,10,8),-.07,.2,0,0,0,0,.4,1.15,1.35)]:[T(new THREE.SphereGeometry(.1,L?9:16,L?7:12,Math.PI*.12,Math.PI*1.76,Math.PI*.3,Math.PI*.7),-.024,.06,0,0,0,0,.98,1.75,1.2)])),mH);   // tumbada: abierta sobre la toalla   // y la caída hasta los hombros
 else if(PEI==='coleta'){add(cab,J(geoCabeza(relRecogido,false,HA,HB),T(CAP(.03,.12,8),-.15,.12,0,0,0,-.35,1,1,1.1),T(CAP(.022,.08,8),-.17,.0,0,0,0,-.1,1,1,1.1)),mH);
  add(cab,J(T(new THREE.TorusGeometry(.026,.008,6,12),-.13,.19,0,0,Math.PI/2,-.35+Math.PI/2)),M(C.CHANCLA,.6))}   // coleta y goma
 if(o.gafas){const mG=M(0x15171c,.2,{metalness:.4});add(cab,J(...[-1,1].map(k=>T(ESF(.022,10,8),.07,.235,k*.034,0,0,-.6,.4,1,1)),T(CAP(.004,.03,5),.08,.24,0,Math.PI/2)),mG)}   // gafas de sol en la cabeza
 // barba (y bigote), sobre la cara: la misma cabeza un poco más grande por la mandíbula; larga, con una caída bajo la barbilla
 if(o.barba!=null){const mB=M(o.barba,.95);add(cab,J(geoCabeza(relBarba,false,L?14:32,L?10:24),T(CAP(.009,.05,6),.087,.072,0,Math.PI/2,0,0,.9,1,1.05),
   ...(o.barbaL?[T(ESF(.06,12,10),.06,-.005,0,0,0,-.3,.75,1.25,.95)]:[])),mB)}
 // túnica larga (Reyes) o abrigo de Papá Noel: falda desde la cintura que tapa las piernas, con ribete abajo
 if(o.tunica!=null){const lar=o.tunicaL||.86,mT=M(o.tunica,.75);
  add(tronco,J(T(TOR([[.14,.175],[.0,.2],[-lar*.5,.25],[-lar,.29]],20),0,0,0,0,0,0,.7,1,1)),mT);
  if(o.ribete!=null)add(tronco,J(T(new THREE.TorusGeometry(.29,.03,6,22),0,-lar,0,Math.PI/2,0,0,.7,1,1)),M(o.ribete,.95))}
 if(o.capa!=null)add(tronco,J(T(new THREE.CylinderGeometry(.2,.31,.95,18,1,true,Math.PI*1.1,Math.PI*.8),-.02,.1,0,0,0,0,1,1,1.05)),M(o.capa,.85,{side:THREE.DoubleSide}));
 if(o.cinto){add(tronco,J(T(CIL(.19,.19,.05,20),0,.14,0,0,0,0,.66,1,1)),M(0x16171c,.5));add(tronco,J(T(new THREE.BoxGeometry(.025,.06,.07),.128,.14,0)),M(0xf5c84a,.25,{metalness:.9}))}
 // gorro de Papá Noel, corona o turbante (con su corona pequeña)
 if(o.gorro){const ORO=M(0xf5c84a,.22,{metalness:.9}),R_=new THREE.Euler();
  if(o.gorro==='noel'){const mR=M(o.gorroC||0xc21f2a,.75),mW=M(0xf6f4ee,.95);
   add(cab,J(T(new THREE.ConeGeometry(.1,.2,16),-.04,.29,0,0,0,.55),T(ESF(.06,12,8),-.14,.3,0,0,0,0,1,.8,1)),mR);
   add(cab,J(T(new THREE.TorusGeometry(.098,.026,8,22),-.01,.2,0,Math.PI/2,0,.15,1,1,.95),T(ESF(.03,10,8),-.1,.375,0)),mW)}
  else{const tur=o.gorro==='turbante',cy=tur?.255:.225,cr=tur?.07:.094;
   if(tur)add(cab,J(T(ESF(.115,18,12),-.012,.195,0,0,0,0,1,.68,.92),...[0,1,2].map(k=>T(new THREE.TorusGeometry(.1-k*.012,.018,6,18),-.012,.16+k*.032,0,Math.PI/2,0,0,1,1,.92))),M(o.turb||0xf3efe4,.9));
   add(cab,J(T(CIL(cr,cr*.92,.06,18),-.01,cy,0),...[0,1,2,3,4,5,6].flatMap(k=>{const a=k/7*Math.PI*2;return[T(new THREE.ConeGeometry(.018,.06,5),-.01+Math.cos(a)*cr*.96,cy+.055,Math.sin(a)*cr*.96),T(ESF(.011,6,5),-.01+Math.cos(a)*cr*.96,cy+.088,Math.sin(a)*cr*.96)]})),ORO);
   add(cab,J(T(ESF(.02,10,8),-.01+cr,cy,0,0,0,0,.6,1,1)),M(o.gema||0xd51f1f,.2,{emissive:o.gema||0xd51f1f,emissiveIntensity:.5}));
   if(!tur)add(cab,J(T(ESF(.088,14,10,0,Math.PI*2,0,Math.PI*.5),-.01,cy+.01,0,0,0,0,1,.7,1)),M(o.forro||0x8e1a2a,.9))}}
 g.traverse(q=>{if(q.isMesh)q.castShadow=true});return g}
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
function geoCabeza(rel,sculpt,a,b,fem){const HC=.125,q=new THREE.SphereGeometry(1,a||(sculpt?48:40),b||(sculpt?36:28)),pa=q.attributes.position,f=fem?1:0;
  const Gs=(y,z,yy,zz,sy,sz)=>Math.exp(-(((y-yy)/sy)**2)-(((z-zz)/sz)**2));
  for(let i=0;i<pa.count;i++){const dx=pa.getX(i),dy=pa.getY(i),dz=pa.getZ(i);let x=dx*.1,y=dy*.113,z=dz*.077;
   if(dy<0){const j=-dy;z*=1-(.24+.08*f)*j*j;x*=dx>0?1-.03*j:1-.32*j*j}                 // mandíbula más estrecha y nuca que baja al cuello
   if(dx<0)x*=1.07;if(dy>0)z*=1+.06*dy;                                           // cráneo más ancho detrás y arriba
   if(sculpt){const fr=Math.max(0,dx)**1.5,az=Math.abs(z);
    x+=fr*((.03-.008*f)*Gs(y,z,-.022,0,.022,.0095)+(.01-.002*f)*Gs(y,z,-.043,0,.009,.012)          // nariz: tabique y punta
     +(.0075-.004*f)*Gs(y,az,.024,.03,.0085,.022)                                           // arco de las cejas
     -.008*Gs(y,az,-.002,.034,.015,.016)                                         // cuencas de los ojos
     +(.0055+.002*f)*Gs(y,az,-.03,.05,.015,.013)                                            // pómulos
     +.003*Gs(y,z,-.066,0,.017,.024)                                              // boca
     -.003*Gs(y,z,-.083,0,.0045,.016)                                              // hoyo bajo el labio
     +(.0095-.0035*f)*Gs(y,z,-.098,0,.012,.018))                                               // barbilla
     +(Math.max(0,dx)**.5)*(.003*Gs(y,az,-.048,.012,.006,.007))}                    // aletas de la nariz
   const k=rel(dx,dy,dz);pa.setXYZ(i,x*k,y*k+HC,z*k)}
  q.computeVertexNormals();return q}
// pelo corto: grosor del pelo en cada dirección; por debajo de la línea del pelo (alta en la frente, baja en la nuca) queda dentro del cráneo
function relPelo(dx,dy,dz){const thr=.17+.27*dx-(dx<0?.45*dx*dx:0),d=dy-thr;if(d<0)return .9;
  const n=Math.sin(dx*31+dz*7)*Math.cos(dz*29-dy*9)*.012+Math.sin((dx+dz)*17+dy*23)*.008;return 1.05+Math.min(1,d*5)*(.04+.07*Math.max(0,dy)+n)}
// melena: más gruesa y con la línea del pelo baja por los lados y la nuca (la caída hasta los hombros va aparte)
function relMelena(dx,dy,dz){const thr=.2+.26*dx-(dx<0?.9:0),d=dy-thr;if(d<0)return .9;
  const n=Math.sin(dx*23+dz*11)*Math.cos(dz*19-dy*7)*.015;return 1.06+Math.min(1,d*5)*(.05+.06*Math.max(0,dy)+n)}
// pelo recogido (coleta): pegado a la cabeza, con la frente despejada
function relRecogido(dx,dy,dz){const thr=.2+.24*dx-(dx<0?.5*dx*dx:0),d=dy-thr;if(d<0)return .9;return 1.035+Math.min(1,d*6)*(.02+.015*Math.max(0,dy)+Math.sin(dz*40+dy*12)*.004)}
// barba: crece por la mandíbula, las mejillas y la barbilla (por delante y por debajo de las orejas); el resto queda dentro de la cara
function relBarba(dx,dy,dz){const w=(-.24-dy)*3.5+(dx-.1)*.8;if(w<0||dx<-.3)return .93;return 1.03+Math.min(1,w)*(.1+.05*Math.sin(dz*30+dy*20))}
// bañistas tumbados y sentados en la toalla (edit_realista.py): se posa una persona ligera (bañador o bikini), se hornea en su sitio
// y se separa por partes para dibujarla con instancias: piel (tintada por persona), traje, pelo y cara (ojos, labios y pestañas con su color).
// Tumbados boca arriba con la cabeza hacia +x y la cadera en x≈-.006; sentados mirando a +x, con las piernas estiradas y la cadera en x=0.
function banistasReales(){const R={},V=new THREE.Vector3(),PIEL=0xf0bf94,PIEL2=0xe2a47c,BANO=0xd23b5c,PELO=0x6a4c38,CHANCLA=0xff7aa8;
 const CARA={0xf2eee6:[.95,.94,.92],0x5a3a22:[.3,.2,.12],0x120c08:[.05,.04,.03],0xc25a62:[.72,.33,.36],0xc27a6a:[.72,.45,.4],0x1a1210:[.08,.06,.05]};
 const limpio=(m)=>{let q=m.geometry.clone();q.applyMatrix4(m.matrixWorld);q=q.index?q.toNonIndexed():q;for(const k in q.attributes)if(k!=='position'&&k!=='normal')q.deleteAttribute(k);return q};
 const hornea=(F,sent,pei)=>{const p=mkPersonaR({mujer:F,ropa:F?'bikini':'banador',peinado:pei,ligero:1,esc:.78,tumbada:!sent}),ud=p.userData,pl=ud.piernas.children,ba=ud.brazos.children;
  if(sent){for(let i=0;i<2;i++){pl[i].rotation.z=Math.PI/2;pl[i].rotation.x=(i?-1:1)*.08;pl[i].userData.rod.rotation.z=-.12;ba[i].rotation.z=-.55;ba[i].rotation.x=(i?-1:1)*-.18;ba[i].userData.codo.rotation.z=.05}
   ud.tronco.rotation.z=.32;ud.cabeza.rotation.z=-.2}
  else{for(let i=0;i<2;i++){pl[i].rotation.x=(i?-1:1)*.06;ba[i].rotation.x=(i?-1:1)*.2;ba[i].userData.codo.rotation.z=.05}
   p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1)))}
  p.updateMatrixWorld(true);const P={piel:[],traje:[],pelo:[],cara:[]};
  p.traverse(m=>{if(!m.isMesh)return;const c=m.material.color.getHex();if(c===CHANCLA)return;const q=limpio(m);
   if(c===PIEL||c===PIEL2)P.piel.push(q);else if(c===BANO)P.traje.push(q);else if(c===PELO)P.pelo.push(q);
   else if(CARA[c]){const n=q.attributes.position.count,a=new Float32Array(n*3),k=CARA[c];for(let i=0;i<n;i++)a.set(k,i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));P.cara.push(q)}});
  ud.tronco.getWorldPosition(V);let mn=1e9;for(const q of P.piel){const pa=q.attributes.position;for(let i=0;i<pa.count;i++)mn=Math.min(mn,pa.getY(i))}
  const dx=(sent?0:-.006)-V.x,dz=-V.z;const out={};for(const k in P){if(!P[k].length)continue;const g=mergeGeometries(P[k]);g.translate(dx,-mn,dz);out[k]=g}return out};
 for(const sent of[false,true]){const K=sent?'S':'T',h=hornea(false,sent,'corto'),m=hornea(true,sent,'melena'),c=hornea(true,sent,'coleta');
  R['piel'+K]=h.piel;R['short'+K]=h.traje;R['pelo'+K]=h.pelo;R['cara'+K]=h.cara;
  R['piel'+K+'f']=m.piel;R['bikini'+K+'f']=m.traje;R['peloL'+K]=m.pelo;R['cara'+K+'f']=m.cara;R['peloC'+K]=c.pelo}
 return R}
