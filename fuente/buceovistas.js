// ---------- vistas al nadar y bucear (buceovistas.js)
// Como en el coche: el botón 🎥 Cámara, la tecla C o la X del mando cambian entre la de siempre (por defecto), de cerca y primera persona.
// Se recuerda aparte de la del coche (localStorage gtvigo_camnado), menos la primera persona: ahí no se ve el muñeco y, si se quedaba
// guardada, parecía que había desaparecido. Cada baño empieza con el muñeco a la vista (nadHaz, en nadopro.js). En primera persona se ven los brazos y la cámara mira hacia
// donde bajas o subes.
const NVI={k:0,p:0,o:null,v:new THREE.Vector3()};window.__NVI=NVI;try{const k=+localStorage.getItem('gtvigo_camnado');NVI.k=k===1?1:0}catch(e){}
function nviCambia(){NVI.k=(NVI.k+1)%3;NVI.o=null;try{localStorage.setItem('gtvigo_camnado',NVI.k===1?1:0)}catch(e){}camInit=false;mostrar(['🎥 Vista normal','🎥 Vista de cerca','🎥 Primera persona'][NVI.k])}
function nviDat(bajo){return NVI.k===1?{d:bajo?.07:.09,h:bajo?.014:.035,k:8}:{d:bajo?.125:.145,h:bajo?.028:.058,k:6}}
// primera persona: la cámara va en los ojos (sin cabeza ni tronco, que taparían) y el plano cercano se acerca para que se vean las manos
function nviOjos(dt,bajo,N_,t){const on=NVI.k===2,cab=N_.userData.na&&N_.userData.na.cab;if(cab)cab.visible=!on;const tr=N_.userData.na&&N_.userData.na.tr;if(tr)tr.visible=!on;if(on&&N_.userData.luz)N_.userData.luz.intensity*=.22;pcam.near=on?(bajo?.0022:.006):.01;if(!on)return false;
 const v=NVI.v;if(cab){cab.getWorldPosition(v);v.x-=P.x;v.y-=P.z;v.z-=P.y}else v.set(Math.cos(P.a)*.02,.003,-Math.sin(P.a)*.02);
 if(!NVI.o||!camInit)NVI.o=v.clone();else NVI.o.lerp(v,Math.min(1,dt*10));NVI.p+=(Math.max(-.8,Math.min(.8,(P.vz||0)*3.2))-NVI.p)*Math.min(1,dt*3);
 const c=Math.cos(P.a),s=-Math.sin(P.a);const ad=bajo?-.0015:.004;pcam.position.set(P.x+NVI.o.x+c*ad,P.z+NVI.o.y+(bajo?.0028:.016)+Math.sin(t*1.3)*.0004,P.y+NVI.o.z+s*ad);return true}
function nviMira(t){const a=P.a+Math.sin(t*.6)*.012,p=NVI.p-.05,q=Math.cos(p);look.set(pcam.position.x+Math.cos(a)*q,pcam.position.y+Math.sin(p),pcam.position.z-Math.sin(a)*q);pcam.lookAt(look)}
// ---------- fin de buceovistas.js
