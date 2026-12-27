// ---------- motos realistas en el juego (motosreal_juego.js)
// noLote: el agrupador de piezas quietas (lotes_pc) no la junta al estar parada (dejaba trozos blancos sueltos al arrancar).
// La moto que conduces lleva las piezas separadas (ruedas, dirección, freno, piloto) y se anima en motoTick: ruedas que giran según la
// velocidad, manillar con manos que gira, luz de freno y morro que se hunde al frenar. Las del tráfico son las mismas seis motos con
// menos polígonos, en una malla por material y compartiendo geometría. Con window.__MOTOS_VIEJAS=true (antes de cargar) vuelven las de antes.
// Tamaño: 1 m = .021 del juego (motosM); antes una moto medía lo mismo que un coche.
function motosM(){return .021/.624}
function motoT(rol,c,o={}){const st=o_=>new THREE.MeshStandardMaterial(o_);switch(rol){
 case 'pintura':return pintura(c);
 case 'cristal':{const m=st({color:0x141c24,roughness:.05,metalness:.3,transparent:true,opacity:.45,depthWrite:false,envMapIntensity:1.4});REFLEJAN.add(m);return m}
 case 'faro':{const m=st({color:0xfff9ea,roughness:.12,emissive:0xf4f6ff,emissiveIntensity:.4});m.userData.faro='f';FAROMATS.add(m);return m}
 case 'piloto':{const m=st({color:0xb8121a,roughness:.2,emissive:0xff1a1a,emissiveIntensity:.2});m.userData.faro='p';FAROMATS.add(m);return m}}
 const q={color:c,roughness:o.roughness,metalness:Math.min(.8,o.metalness)};if(o.vertexColors)q.vertexColors=true;if(o.map){q.map=o.map;q.alphaTest=o.alphaTest;q.side=o.side}if(o.emissive!=null){q.emissive=o.emissive;q.emissiveIntensity=o.emissiveIntensity}
 const m=st(q);if(o.vertexColors&&o.roughness<.5){m.envMapIntensity=o.metalness>.5?1.25:1;REFLEJAN.add(m)}return m}
function motoHay(){return !!(window.GTV_MOTOS&&!window.__MOTOS_VIEJAS)}
// la del jugador (y la del garaje): mallas sueltas con su grupo en userData.mp
function motoJuego(i=0,pil=true,col=null){const X=window.GTV_MOTOS,c=X.partes(THREE,i,window.LITE?.45:.8,pil),f=motosM()/.6,g=new THREE.Group(),M=X.materiales(THREE,motoT,i),mPil=new Map();if(col!=null)M.P.color.set(col);
 for(const r of c.R){const p=r.part,cond=p==='pi'||p==='pm',geo=X.geoDe(THREE,r,f);
  // la silueta que se ve tras los edificios solo copia lo grande (vestirCoche salta los cilindros)
  if(!(r.mat==='P'||r.mat==='N')||p==='pm')geo.type='CylinderGeometry';
  let mt=M[r.mat];if(cond&&r.mat==='P'){mt=mPil.get('P')||M.P.clone();mPil.set('P',mt);REFLEJAN.add(mt)}
  const m=new THREE.Mesh(geo,mt);m.name=cond?'conductor':r.mat==='P'?'carroceria':'moto_'+r.mat;m.castShadow='PNML'.includes(r.mat);if(r.mat==='V')m.renderOrder=3;
  const k=p==='pm'?'di':p==='pi'?'':p;m.userData.mp={k,f:r.mat==='B'?1:0,n:cond?1:0};m.userData.noLote=1;if(k==='rd'||k==='rt'){m.userData.mp.b=[c[k][0]*f,c[k][1]*f];m.position.set(c[k][0]*f,c[k][1]*f,0)}if(k==='rd'||k==='di')m.userData.mp.e=[c.eje.x*f,c.eje.y*f,c.eje.a];g.add(m)}
 g.add(manchaSombra(.034,.122));const h=hazFaros(.05);h.scale.set(1.1,1,.7);g.add(h);g.scale.setScalar(.6);g.userData.tipo='moto';g.userData.moto=i;return g}
// las del tráfico: geometría compartida
function motoTrafico(col){const X=window.GTV_MOTOS,C=motoTrafico.C||(motoTrafico.C={g:[],m:[]}),i=(Math.random()*X.n)|0,f=motosM(),g=new THREE.Group();
 if(!C.g[i]){const c=X.partes(THREE,i,window.LITE?.2:.34,true),U=new Map();for(const r of c.R){const k=r.mat==='B'?'R':r.mat,d=r.part==='rd'||r.part==='rt'?c[r.part]:[0,0];if(!U.has(k))U.set(k,[]);U.get(k).push([r,d])}
  C.g[i]=[...U].map(([mat,L])=>{const n=L.reduce((s,[r])=>s+r.n,0),R={mat,P:new Float32Array(n*3),N:new Float32Array(n*3),C:new Float32Array(n*3),U:new Float32Array(n*2)};let o=0;
   for(const[r,d]of L){for(let j=0;j<r.n;j++){R.P[(o+j)*3]=r.P[j*3]+d[0];R.P[(o+j)*3+1]=r.P[j*3+1]+d[1];R.P[(o+j)*3+2]=r.P[j*3+2]}R.N.set(r.N,o*3);R.C.set(r.C,o*3);R.U.set(r.U,o*2);o+=r.n}return[mat,X.geoDe(THREE,R,f)]});C.m[i]=X.materiales(THREE,motoT,i)}
 const pt=pintura(col);for(const[mat,geo]of C.g[i]){const m=new THREE.Mesh(geo,mat==='P'?pt:C.m[i][mat]);m.name=mat==='P'?'carroceria':'moto_'+mat;if(mat==='V')m.renderOrder=3;m.castShadow='PNML'.includes(mat);g.add(m)}
 g.add(manchaSombra(.0205,.073));g.add(hazFaros(.03,.6));g.userData.tipo='moto';g.userData.motoT=i;g.userData.motoCol=col;return g}
// al montar una del tráfico se cambia por la detallada, del mismo modelo y color
function motoBuena(src){try{if(src&&src.userData.motoT!=null&&motoHay())return motoJuego(src.userData.motoT,true,src.userData.motoCol)}catch(e){console.warn('moto',e)}return src}
{const V={t:0,g:0,s:0,p:0,fr:0},E=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),pv=new THREE.Vector3(),v=new THREE.Vector3(),Z=new THREE.Vector3(0,0,1);window.__MOTO=V;
 (function motoTick(){requestAnimationFrame(motoTick);try{const n=performance.now(),dt=Math.min(.1,(n-(V.t||n))/1000);V.t=n;const es=car.userData.tipo==='moto';if(!es){if(V.es){V.es=0;car.rotation.z=0}return}
  const dentro=driving&&MODO==='coche';let st=0,fr=0,ac=0;if(dentro)try{st=(keys.left?1:0)-(keys.right?1:0);if(typeof JOY!=='undefined'&&JOY.act)st*=JOY.k;fr=keys.down&&P.v>.01?1:0;ac=keys.up?1:0}catch(e){}V.es=1;
  const sp=Math.abs(P.v),k=Math.min(1,dt*7);V.g=(V.g-Math.sign(P.v)*Math.min(22,sp/.0063)*dt)%(2*Math.PI);V.s+=(st*(.42-.33*Math.min(1,sp*2.5))-V.s)*k;V.p+=((fr*-.045+ac*.02*Math.max(0,1-sp))*Math.min(1,sp*6)-V.p)*Math.min(1,dt*6);car.rotation.z=dentro?V.p:0;
  for(const m of car.children){const d=m.userData&&m.userData.mp;if(!d)continue;if(d.n&&dentro)m.visible=true;const s=m.scale.x;if(d.f){m.material.emissiveIntensity=fr?4.5:.05;m.material.color.setHex(fr?0xff2a20:0x5a0508)}
   if(d.k==='rt')m.rotation.z=V.g;else if(d.e){E.set(Math.sin(-d.e[2]),Math.cos(d.e[2]),0);q1.setFromAxisAngle(E,V.s);pv.set(d.e[0]*s,d.e[1]*s,0);if(d.k==='di'){m.quaternion.copy(q1);m.position.copy(pv).sub(v.copy(pv).applyQuaternion(q1))}
    else{m.quaternion.copy(q1).multiply(q2.setFromAxisAngle(Z,V.g));v.set(d.b[0]*s,d.b[1]*s,0).sub(pv).applyQuaternion(q1);m.position.copy(pv).add(v)}}}}catch(e){if(!V.err){V.err=1;console.warn('motoTick',e)}}})()}
// ---------- fin de motosreal_juego.js
