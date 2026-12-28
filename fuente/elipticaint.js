// ---------- Interior del centro comercial de la Praza Elíptica (elipticaint.js)
// El interior que el usuario hizo aparte (visor de Gemini, plaza_eliptica_vigo_3d.html) metido bajo la plaza, a escala 1 m = 1/64:
// atrio elíptico de 27 × 35 m con planta 0 (mosaico, escaparates, taquillas de cine), planta 1 en anillo con friso de madera,
// barandilla de vidrio y columnas cromadas, dos escaleras fijas y dos mecánicas, mural, papeleras y maceteros.
// El balcón de la planta 2 queda dentro del pabellón de cristal de la plaza: su puerta es la del pabellón (entrada de arriba).
// La planta 1 está a la altura de la galería de Simón Bolívar: un pasillo con escaparates une la puerta del centro comercial
// de la fachada (entrada de abajo) con el atrio. Sin techo abovedado propio: encima está la cúpula del pabellón.
// Dentro se camina en un modo propio (como el túnel de la Praza de España): suelo por rayos sobre las superficies caminables
// del interior, escaleras mecánicas que empujan y cámara corta bajo el techo.
const EINT={hecho:0,listo:0,err:null,cam:[],G:null,luz:null,dentro:null};
function eintChk(){if(EINT.hecho||typeof ELI==='undefined'||!ELI.listo||!ELI.PAB||!ELI.ESC)return;
 const[cx,cz]=ELI.C;if(typeof P==='undefined'||Math.hypot(P.x-cx,P.y-cz)>1.1)return;EINT.hecho=1;
 setTimeout(async ()=>{try{await tzMonta(()=>eintCrea())}catch(e){console.warn('eliptica interior',e);EINT.err=String(e&&e.stack||e)}},300)}
// se mira aparte de subeZonas: la llamada de allí se perdió en un cambio y el interior no se montaba nunca
{const t=setInterval(()=>{if(EINT.hecho){clearInterval(t);return}try{eintChk()}catch(e){console.warn('eliptica interior',e)}},1500)}
// ---------- texturas (las del visor, sin logotipos ni marcas)
function eintTexMarmol(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#d7d2c9';x.fillRect(0,0,512,512);
 for(let i=0;i<512;i+=64)for(let j=0;j<512;j+=64){x.fillStyle=((i+j)/64)%2===0?'rgba(255,255,255,0.08)':'rgba(105,98,90,0.06)';x.fillRect(i,j,64,64);x.strokeStyle='rgba(120,114,106,0.22)';x.lineWidth=1;x.strokeRect(i,j,64,64)}
 for(let i=0;i<65;i++){x.strokeStyle=i%2===0?'rgba(130,126,120,0.16)':'rgba(255,252,245,0.22)';x.lineWidth=1+(i%3);x.beginPath();const sx=(i*79)%512,sy=(i*113)%512;x.moveTo(sx,sy);x.bezierCurveTo(sx+40,sy+18,sx+90,sy-20,sx+145,sy+12);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
// mosaico elíptico del suelo del atrio: los colores del original (azul cielo, melocotón, amarillo, terracota) en ondas abstractas
function eintTexMosaico(){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),cx=512,cy=512,rx=472,ry=352;
 x.save();x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);x.clip();x.fillStyle='#74b9d2';x.fillRect(0,0,S,S);
 const ondas=[['#f6eeb5',.92,0],['#f1c59f',.74,1.3],['#d8523b',.56,2.6],['#f6eeb5',.38,3.9],['#74b9d2',.2,5.2]];
 for(const[col,r,f]of ondas){x.fillStyle=col;x.beginPath();for(let i=0;i<=180;i++){const a=i/180*Math.PI*2,k=r*(1+.07*Math.sin(a*5+f));const px=cx+Math.cos(a)*rx*k,py=cy+Math.sin(a)*ry*k;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();x.fill()}
 x.strokeStyle='rgba(255,255,255,0.5)';x.lineWidth=5;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.beginPath();x.moveTo(cx+Math.cos(a)*rx*.2,cy+Math.sin(a)*ry*.2);x.lineTo(cx+Math.cos(a)*rx*.95,cy+Math.sin(a)*ry*.95);x.stroke()}
 for(let i=0;i<3500;i++){x.fillStyle=i%2===0?'rgba(255,255,255,0.09)':'rgba(30,30,30,0.07)';x.fillRect((i*197)%S,(i*353)%S,2,2)}
 x.restore();x.strokeStyle='rgba(130,125,118,0.45)';x.lineWidth=4;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);x.stroke();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function eintTexMadera(base,veta){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
 for(let i=0;i<256;i+=32){x.fillStyle=i%64===0?'rgba(255,255,255,0.03)':'rgba(0,0,0,0.04)';x.fillRect(i,0,32,256);x.fillStyle='rgba(20,10,4,0.28)';x.fillRect(i,0,1.5,256)}
 x.strokeStyle=veta;x.globalAlpha=.25;for(let i=0;i<60;i++){const px=(i*23)%256;x.beginPath();x.moveTo(px,0);x.bezierCurveTo(px+4,85,px-4,170,px+2,256);x.stroke()}x.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,1);return t}
function eintTexMural(){const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.fillStyle='#7e8fa6';x.fillRect(0,0,1024,256);
 const F=[['#586d94',[[0,110],[160,65],[310,130],[420,90],[420,256],[0,256]]],['#c47b47',[[90,150],[210,115],[340,175],[290,256],[70,256]]],['#d7c246',[[240,85],[355,95],[380,195],[270,205]]],
  ['#22262b',[[415,40],[495,55],[475,256],[395,256]]],['#b8b153',[[560,95],[700,80],[725,245],[570,250]]],['#1b1d20',[[585,135],[715,125],[718,175],[590,182]]],['#4d67a1',[[730,60],[920,45],[1024,110],[1024,256],[730,256]]],['#d6a944',[[790,120],[910,95],[960,210],[825,240]]]];
 for(const[col,p]of F){x.fillStyle=col;x.beginPath();x.moveTo(...p[0]);for(let i=1;i<p.length;i++)x.lineTo(...p[i]);x.closePath();x.fill()}
 x.strokeStyle='rgba(245,242,235,0.6)';x.lineWidth=4;for(let i=0;i<12;i++){x.beginPath();x.moveTo(420+i*3,70+i*14);x.lineTo(465+i*2,62+i*14);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.set(2,1);return t}
function eintTexRotulo(texto,bg,fg,W,H){const c=document.createElement('canvas');c.width=W||512;c.height=H||128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
 x.strokeStyle='rgba(255,255,255,0.22)';x.lineWidth=4;x.strokeRect(6,6,c.width-12,c.height-12);x.fillStyle=fg;x.font=`bold ${Math.round(c.height*.36)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(texto,c.width/2,c.height*.52);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function eintTexEscMec(){const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.fillStyle='#5c636b';x.fillRect(0,0,128,256);
 for(let y=0;y<256;y+=16){x.fillStyle='#3d434a';x.fillRect(0,y,128,6);x.fillStyle='#dfbe3c';x.fillRect(4,y+6,120,2)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,3.5);return t}
function eintTexTiendas(){const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d'),rn=eliRnd(99);
 const R=[['ZAPATERÍA','#3a2f2a'],['ÓPTICA','#1f3b57'],['MODA','#141414'],['CAFETERÍA','#5a3a22'],['LIBRERÍA','#2f4a3a'],['TELEFONÍA','#30305a'],['PERFUMERÍA','#5a2a45'],['DEPORTES','#1d4a5a']];
 for(let i=0;i<8;i++){const[n,col]=R[i];x.fillStyle='#e9e6df';x.fillRect(i*128,0,128,128);x.fillStyle=col;x.fillRect(i*128+6,8,116,22);x.fillStyle='#fff';x.font='bold 13px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,i*128+64,19);
  x.fillStyle=`rgba(${40+rn()*30|0},${55+rn()*30|0},${70+rn()*30|0},0.92)`;x.fillRect(i*128+8,36,112,88);x.fillStyle='rgba(255,240,210,0.35)';for(let k=0;k<4;k++)x.fillRect(i*128+14+k*27,70+rn()*30,18,40);x.fillStyle='#9ea6b0';x.fillRect(i*128+62,36,3,88)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;return t}
// ---------- construcción del interior (en metros, como en el visor) y colocación bajo la plaza
async function eintCrea(){const[cx,cz]=ELI.C,PB=ELI.PAB,E=ELI.ESC,m=1/64;
 // alturas: planta 1 = explanada de Simón Bolívar; planta 2 = suelo del pabellón; techo plano por debajo de la plaza
 const Y1w=E.Yp,Y2w=PB.y,Y0w=Y1w-4.5*m;let ymin=1e9;await tzCede();for(let i=0;i<=24;i++){await tzCede();for(let j=0;j<=12;j++){await tzCede();const x=cx-.29+.58*i/24,z=cz-.22+.44*j/12;if(((x-cx)/.2734)**2+((z-cz)/.2109)**2<=1.02)ymin=Math.min(ymin,ELI.Y(x,z)+.0012)}}
 await tzCede();const Yc=Math.min(ymin,Y2w)-.004,Y_P1=4.5,Y_P2=(Y2w-Y0w)/m,Y_CEIL=(Yc-Y0w)/m;await tzCede();EINT.Y0=Y0w;await tzCede();EINT.Yc=Yc;await tzCede();EINT.Y_P2=Y_P2;await tzCede();EINT.Y_CEIL=Y_CEIL;
 // pabellón en coordenadas del interior (x local = z del mundo; z local = -x del mundo)
 const PBX=PB.b/m,PBZ=PB.a/m,enPab=(x,z,ins)=>(x/(PBX-(ins||0)))**2+(z/(PBZ-(ins||0)))**2<=1;
 // entrada del pasillo en la pared del atrio, mirando a la fachada de Simón Bolívar
 const dF=[E.F[0]-cx,E.F[1]-cz],lF=Math.hypot(...dF),uF=[dF[0]/lF,dF[1]/lF],tE=1/Math.sqrt((uF[0]/.2734)**2+(uF[1]/.2109)**2);
 const EW=[cx+uF[0]*tE,cz+uF[1]*tE],ELx=(EW[1]-cz)/m,ELz=-(EW[0]-cx)/m;await tzCede();EINT.EW=EW;
 const G=new THREE.Group();await tzCede();G.name='CC_PlazaEliptica_interior';const CAM=[];
 const matDebug=new THREE.MeshBasicMaterial({color:0x22ff66,transparent:true,opacity:.38,side:THREE.DoubleSide});
 const reg=(mesh,zona,tipo,dir)=>{mesh.userData.esCaminable=true;mesh.userData.nombreZona=zona;mesh.userData.tipoCaminable=tipo||'suelo';mesh.userData.dirMecanica=dir||0;mesh.visible=false;CAM.push(mesh);return mesh};
 const RX_EXT=13.5,RZ_EXT=17.5,RX_HUECO=8.2,RZ_HUECO=11.4,Y_P0=0;
 const texMarmol=eintTexMarmol();await tzCede();texMarmol.repeat.set(6,7);const texMarmolB=eintTexMarmol();await tzCede();texMarmolB.repeat.set(1,1);
 const matMarmol=new THREE.MeshStandardMaterial({map:texMarmol,roughness:.24,metalness:.08}),matMarmolB=new THREE.MeshStandardMaterial({map:texMarmolB,roughness:.24,metalness:.08});
 const matBlanco=new THREE.MeshStandardMaterial({color:0xeceae5,roughness:.68,metalness:.04}),matMadera=new THREE.MeshStandardMaterial({map:eintTexMadera('#7a4626','#4a2610'),roughness:.45,metalness:.06});
 const matCromo=new THREE.MeshStandardMaterial({color:0xcfd6de,roughness:.14,metalness:.94}),matAcero=new THREE.MeshStandardMaterial({color:0x9ea6b0,roughness:.34,metalness:.82});
 const matAceroOscuro=new THREE.MeshStandardMaterial({color:0x2b3138,roughness:.48,metalness:.72}),matGoma=new THREE.MeshStandardMaterial({color:0x17191c,roughness:.62,metalness:.08});
 await tzCede();const matAzulPapelera=new THREE.MeshStandardMaterial({color:0x1b3d78,roughness:.48,metalness:.25});
 const matCristal=new THREE.MeshStandardMaterial({color:0xd4eaf5,roughness:.08,metalness:.16,transparent:true,opacity:.34,depthWrite:false});
 const matCristalEscaparate=new THREE.MeshStandardMaterial({color:0x1b2630,roughness:.14,metalness:.3,transparent:true,opacity:.68});
 const matFoco=new THREE.MeshStandardMaterial({color:0xfff7e6,emissive:0xffe0a3,emissiveIntensity:1.7,roughness:.2});
 const matPlanta=new THREE.MeshStandardMaterial({color:0x396b3c,roughness:.84,metalness:.02}),matEscMec=new THREE.MeshStandardMaterial({map:eintTexEscMec(),roughness:.46,metalness:.58});
 const matMural=new THREE.MeshStandardMaterial({map:eintTexMural(),roughness:.72,metalness:.04,side:THREE.DoubleSide});
 await tzCede();const matTecho=new THREE.MeshStandardMaterial({color:0xf1efea,roughness:.8,side:THREE.DoubleSide});
 const add=o=>{G.add(o);return o};
 const geoPoste=new THREE.CylinderGeometry(.025,.025,1.04,6),geoFoco=new THREE.CylinderGeometry(.11,.11,.03,8);
 // 1) planta 0 con el mosaico elíptico
 await tzCede();{const sh=new THREE.Shape();await tzCede();sh.absellipse(0,0,RX_EXT,RZ_EXT,0,Math.PI*2,false,0);const g=new THREE.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:false,curveSegments:40});await tzCede();g.rotateX(-Math.PI/2);await tzCede();g.translate(0,-.35,0);await tzCede();add(new THREE.Mesh(g,matMarmol));
  const s2=new THREE.Shape();await tzCede();s2.absellipse(0,0,RX_EXT-.55,RZ_EXT-.55,0,Math.PI*2,false,0);const g2=new THREE.ExtrudeGeometry(s2,{depth:.3,bevelEnabled:false,curveSegments:32});await tzCede();g2.rotateX(-Math.PI/2);await tzCede();g2.translate(0,-.3,0);await tzCede();add(reg(new THREE.Mesh(g2,matDebug),'Planta 0 · Atrio'));
  const gl=new THREE.PlaneGeometry(9.6,9.6);await tzCede();gl.rotateX(-Math.PI/2);const ml=new THREE.Mesh(gl,new THREE.MeshStandardMaterial({map:eintTexMosaico(),transparent:true,roughness:.22,metalness:.08}));await tzCede();ml.position.set(0,.015,.4);await tzCede();add(ml)}
 // 2) planta 1 en anillo, friso de madera, focos y barandilla de vidrio (con los pasos de las escaleras)
 await tzCede();{const sh=new THREE.Shape();await tzCede();sh.absellipse(0,0,RX_EXT,RZ_EXT,0,Math.PI*2,false,0);const h=new THREE.Path();await tzCede();h.absellipse(0,0,RX_HUECO,RZ_HUECO,0,Math.PI*2,true,0);await tzCede();sh.holes.push(h);
  const g=new THREE.ExtrudeGeometry(sh,{depth:.32,bevelEnabled:false,curveSegments:40});await tzCede();g.rotateX(-Math.PI/2);await tzCede();g.translate(0,Y_P1-.32,0);await tzCede();add(new THREE.Mesh(g,matMarmol));
  const gs=new THREE.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:false,curveSegments:36});await tzCede();gs.rotateX(-Math.PI/2);await tzCede();gs.translate(0,Y_P1-.67,0);await tzCede();add(new THREE.Mesh(gs,matBlanco));
  const s2=new THREE.Shape();await tzCede();s2.absellipse(0,0,RX_EXT-.55,RZ_EXT-.55,0,Math.PI*2,false,0);const h2=new THREE.Path();await tzCede();h2.absellipse(0,0,RX_HUECO-.15,RZ_HUECO-.15,0,Math.PI*2,true,0);await tzCede();s2.holes.push(h2);
  const g2=new THREE.ExtrudeGeometry(s2,{depth:.3,bevelEnabled:false,curveSegments:32});await tzCede();g2.rotateX(-Math.PI/2);await tzCede();g2.translate(0,Y_P1-.3,0);await tzCede();add(reg(new THREE.Mesh(g2,matDebug),'Planta 1 · Galería comercial'));
  const N=40;await tzCede();for(let i=0;i<N;i++){await tzCede();const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2,x0=Math.cos(a0)*RX_HUECO,z0=Math.sin(a0)*RZ_HUECO,x1=Math.cos(a1)*RX_HUECO,z1=Math.sin(a1)*RZ_HUECO,mx=(x0+x1)/2,mz=(z0+z1)/2,len=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0);
   const fr=new THREE.Mesh(new THREE.BoxGeometry(.14,.85,len+.04),matMadera);fr.position.set(mx,Y_P1-.25,mz);fr.rotation.y=ang;add(fr);
   if(i%2===0){const f=new THREE.Mesh(geoFoco,matFoco);f.position.set(Math.cos(a0)*(RX_HUECO+.75),Y_P1-.68,Math.sin(a0)*(RZ_HUECO+.75));add(f)}
   const ap1=mx>3.2&&mx<7.8&&mz<-6.2&&mz>-10.8,ap2=mx<-2.4&&mx>-7.8&&mz<-6&&mz>-11.2,apM=Math.abs(mx)<2.25&&mz>RZ_HUECO-1.2;
   if(!ap1&&!ap2&&!apM){const p=new THREE.Mesh(geoPoste,matCromo);p.position.set(x0,Y_P1+.52,z0);add(p);const c=new THREE.Mesh(new THREE.BoxGeometry(.024,.82,len-.04),matCristal);c.position.set(mx,Y_P1+.52,mz);c.rotation.y=ang;add(c);
    const pm=new THREE.Mesh(new THREE.BoxGeometry(.065,.045,len+.04),matCromo);pm.position.set(mx,Y_P1+1.04,mz);pm.rotation.y=ang;add(pm)}}}
 // 3) balcón de la planta 2: dentro del pabellón de cristal, del lado de su puerta (este del mundo = z local negativa)
 await tzCede();{const zF=-8.6,ins=.35,rx=PBX-ins,rz=PBZ-ins,xF=rx*Math.sqrt(Math.max(0,1-(zF/rz)**2)),pts=[],arc=[];
  // borde de delante del balcón (algo curvado hacia el atrio) y, por detrás, el contorno del pabellón hasta la puerta
  // con una muesca donde baja la escalera fija P1 → P2 (si no, el balcón la taparía)
  const nA=-6.35,nB=-2.75,zN=-11.45;await tzCede();for(let i=0;i<=48;i++){await tzCede();const t=i/48,x=-xF+2*xF*t;let z=zF+Math.sin(t*Math.PI)*.9;if(x>nA&&x<nB)z=zN;pts.push([x,z])}
  await tzCede();{const iA=pts.findIndex(p=>p[0]>nA),iB=pts.findIndex(p=>p[0]>=nB);await tzCede();pts.splice(iB,0,[nB,zN],[nB,zF+Math.sin((nB+xF)/(2*xF)*Math.PI)*.9]);await tzCede();pts.splice(iA,0,[nA,zF+Math.sin((nA+xF)/(2*xF)*Math.PI)*.9],[nA,zN])}
  await tzCede();const a0=Math.asin(Math.max(-1,Math.min(1,zF/rz)));await tzCede();for(let i=1;i<30;i++){await tzCede();const a=a0+(-Math.PI-2*a0)*i/30;arc.push([rx*Math.cos(a),rz*Math.sin(a)])}
  await tzCede();const poly=[...pts,...arc];
  const sh=new THREE.Shape(poly.map(p=>new THREE.Vector2(p[0],-p[1])));
  const mk=(d,y,mat)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:16});g.rotateX(-Math.PI/2);g.translate(0,y,0);return new THREE.Mesh(g,mat)};
  await tzCede();add(mk(.42,Y_P2-.42,matMarmolB));await tzCede();add(mk(.35,Y_P2-.77,matBlanco));await tzCede();add(reg(mk(.3,Y_P2-.3,matDebug),'Planta 2 · Salida a la plaza'));
  // la puerta del pabellón queda en z local = -(xd-cx)/m: umbral caminable que sale un poco fuera
  const zD=-(PB.xd-cx)/m,gu=new THREE.BoxGeometry(3.2,.3,3.2);const um=new THREE.Mesh(gu,matDebug);await tzCede();um.position.set(0,Y_P2-.15,zD-.6);await tzCede();add(reg(um,'Planta 2 · Puerta del pabellón'));
  await tzCede();for(let i=0;i<pts.length-1;i++){await tzCede();const pA=pts[i],pB=pts[i+1],mx=(pA[0]+pB[0])/2,mz=(pA[1]+pB[1])/2,len=Math.hypot(pB[0]-pA[0],pB[1]-pA[1]),ang=Math.atan2(pB[0]-pA[0],pB[1]-pA[1]);
   const fb=new THREE.Mesh(new THREE.BoxGeometry(.16,.9,len+.05),matMadera);fb.position.set(mx,Y_P2-.28,mz);fb.rotation.y=ang;add(fb);
   if(!(pA[0]>-6.4&&pA[0]<-2.7&&pB[0]>-6.4&&pB[0]<-2.7)&&len>.05){const p=new THREE.Mesh(geoPoste,matCromo);p.position.set(pA[0],Y_P2+.52,pA[1]);add(p);const c=new THREE.Mesh(new THREE.BoxGeometry(.024,.82,len-.03),matCristal);c.position.set(mx,Y_P2+.52,mz);c.rotation.y=ang;add(c);
    const pm=new THREE.Mesh(new THREE.BoxGeometry(.065,.045,len+.04),matCromo);pm.position.set(mx,Y_P2+1.04,mz);pm.rotation.y=ang;add(pm)}}}
 // 4) escaleras: fija P0→P1, fija P1→P2 (llega al balcón) y dos mecánicas al sur
 await tzCede();const escFija=(p0,p1,ancho,zona)=>{const dx=p1.x-p0.x,dy=p1.y-p0.y,dz=p1.z-p0.z,dH=Math.hypot(dx,dz),L=Math.hypot(dH,dy),aY=Math.atan2(dx,dz),pit=Math.atan2(dy,dH),nP=22,hu=dH/nP,ch=dy/nP;
  const pv=new THREE.Group();pv.position.copy(p0);pv.rotation.y=aY;const gp=new THREE.BoxGeometry(ancho,ch+.06,hu+.05);for(let i=0;i<nP;i++){const p=new THREE.Mesh(gp,matMarmolB);p.position.set(0,(i+.5)*ch,(i+.5)*hu);pv.add(p)}
  const rv=new THREE.Group();rv.position.set(0,dy/2,dH/2);rv.rotation.x=-pit;const lo=new THREE.Mesh(new THREE.BoxGeometry(ancho+.12,.34,L+.3),matBlanco);lo.position.y=-.22;rv.add(lo);
  for(const s of[-1,1]){const z1=new THREE.Mesh(new THREE.BoxGeometry(.14,.72,L+.35),matMadera);z1.position.set(s*(ancho/2+.08),-.05,0);rv.add(z1);const c=new THREE.Mesh(new THREE.BoxGeometry(.024,.85,L),matCristal);c.position.set(s*(ancho/2-.02),.58,0);rv.add(c);
   const pm=new THREE.Mesh(new THREE.BoxGeometry(.06,.045,L+.2),matCromo);pm.position.set(s*(ancho/2-.02),1.04,0);rv.add(pm)}
  const rc=new THREE.Mesh(new THREE.BoxGeometry(ancho+.25,.24,L+1.4),matDebug);rc.position.y=-.04;reg(rc,zona,'escalera');rv.add(rc);pv.add(rv);
  const e1=new THREE.Mesh(new THREE.BoxGeometry(ancho+.4,.24,1.3),matDebug);e1.position.set(0,-.11,-.35);reg(e1,zona,'descanso');const e2=new THREE.Mesh(new THREE.BoxGeometry(ancho+.4,.24,1.4),matDebug);e2.position.set(0,dy-.11,dH+.35);reg(e2,zona,'descanso');pv.add(e1,e2);add(pv)};
 await tzCede();escFija(new THREE.Vector3(6.8,Y_P0,-.8),new THREE.Vector3(5.6,Y_P1,-8.8),2.2,'Escalera fija · P0 → P1');
 await tzCede();{const mc=new THREE.Mesh(new THREE.BoxGeometry(2.3,.55,2.2),matMarmolB);await tzCede();mc.position.set(6.5,.275,-2.5);await tzCede();add(mc)}
 await tzCede();escFija(new THREE.Vector3(-6.8,Y_P1,-3.2),new THREE.Vector3(-3.6,Y_P2,-11.4),2.1,'Escalera fija · P1 → P2');
 await tzCede();{const zI=4.6,zF=12.2,dM=zF-zI,LM=Math.hypot(dM,Y_P1),pM=Math.atan2(Y_P1,dM);
  await tzCede();for(const[xm,dir,lab]of[[-.95,1,'Escalera mecánica · subida'],[.95,-1,'Escalera mecánica · bajada']]){await tzCede();const g=new THREE.Group();g.position.set(xm,Y_P1/2,(zI+zF)/2);g.rotation.x=-pM;
   const ch=new THREE.Mesh(new THREE.BoxGeometry(1.35,.65,LM),matAcero);ch.position.y=-.34;g.add(ch);const ci=new THREE.Mesh(new THREE.BoxGeometry(1.18,.08,LM-.1),matEscMec);ci.position.y=-.02;g.add(ci);
   await tzCede();for(const s of[-1,1]){await tzCede();const c=new THREE.Mesh(new THREE.BoxGeometry(.03,.85,LM),matCristal);c.position.set(s*.64,.44,0);g.add(c);const gm=new THREE.Mesh(new THREE.BoxGeometry(.08,.06,LM+.3),matGoma);gm.position.set(s*.64,.9,0);g.add(gm)}
   await tzCede();const cm=new THREE.Mesh(new THREE.BoxGeometry(1.45,.25,LM+1.5),matDebug);cm.position.y=-.05;reg(cm,lab,'mecanica',dir);g.add(cm);add(g);
   await tzCede();for(const[y,z]of[[Y_P0+.03,zI-.35],[Y_P1+.03,zF+.35]]){await tzCede();const pl=new THREE.Mesh(new THREE.BoxGeometry(1.35,.06,.9),matAceroOscuro);pl.position.set(xm,y,z);add(pl)}}
  await tzCede();for(const s of[-1,1]){await tzCede();const al=new THREE.Mesh(new THREE.BoxGeometry(.28,3.6,1.4),matBlanco);al.position.set(s*2.55,Y_P1-.6,10.6);al.rotation.z=s*.26;add(al);const pe=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.4,.45),matMadera);pe.position.set(s*2.1,Y_P1-.4,10.9);add(pe)}}
 // 5) columnas cromadas con capitel blanco (en la planta 1 no pasan del techo fuera del pabellón)
 await tzCede();{const gF0=new THREE.CylinderGeometry(.32,.32,Y_P1-.85,16),gC=new THREE.CylinderGeometry(.58,.56,.85,16);
  await tzCede();for(const a of[.22,.72,1.25,1.88,2.42,2.92,3.45,4.02,4.55,5.12,5.65,6.08]){await tzCede();const x=Math.cos(a)*(RX_HUECO+.65),z=Math.sin(a)*(RZ_HUECO+.65);if(Math.abs(x)<2.3&&z>9.5)continue;
   const f0=new THREE.Mesh(gF0,matCromo);f0.position.set(x,(Y_P1-.85)/2,z);const c0=new THREE.Mesh(gC,matBlanco);c0.position.set(x,Y_P1-.75,z);add(f0);add(c0);
   const top=enPab(x,z,.6)?Y_P2-.45:Math.min(Y_P2-.45,Y_CEIL-.425),h1=top-.425-Y_P1;if(h1>.3){const f1=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,h1,16),matCromo);f1.position.set(x,Y_P1+h1/2,z);const c1=new THREE.Mesh(gC,matBlanco);c1.position.set(x,top,z);add(f1);add(c1)}}}
 // 6) muro perimetral (hasta el techo), escaparates en P0, mural en P1 y hueco del pasillo de Simón Bolívar en P1
 await tzCede();{const N=32;await tzCede();for(let i=0;i<N;i++){await tzCede();const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2,x0=Math.cos(a0)*RX_EXT,z0=Math.sin(a0)*RZ_EXT,x1=Math.cos(a1)*RX_EXT,z1=Math.sin(a1)*RZ_EXT,mx=(x0+x1)/2,mz=(z0+z1)/2,len=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0);
   const hueco=Math.hypot(mx-ELx,mz-ELz)<2.4,alto=hueco?Y_P1-.67:Y_CEIL;
   const mu=new THREE.Mesh(new THREE.BoxGeometry(.35,alto,len+.08),matBlanco);mu.position.set(mx,alto/2,mz);mu.rotation.y=ang;add(mu);
   if(hueco){const din=new THREE.Mesh(new THREE.BoxGeometry(.35,Math.max(.1,Y_CEIL-Y_P1-2.6),len+.08),matBlanco);din.position.set(mx,(Y_P1+2.6+Y_CEIL)/2,mz);din.rotation.y=ang;add(din)}
   else if(Y_CEIL-Y_P1>2.4&&!(mx>5&&mz<-6)){const pm=new THREE.Mesh(new THREE.BoxGeometry(.28,Y_CEIL-Y_P1-1.1,len+.08),matMural);pm.position.set(mx*.985,(Y_P1+.95+Y_CEIL-.15)/2,mz*.985);pm.rotation.y=ang;add(pm)}
   await tzCede();if(i%2===0&&!(mz<-15&&Math.abs(mx)<5.5)){const es=new THREE.Mesh(new THREE.BoxGeometry(.18,3.1,len*1.45),matCristalEscaparate);es.position.set(mx*.97,1.55,mz*.97);es.rotation.y=ang;add(es)}}}
 // gimnasio (P1 noreste), rótulos y taquillas del cine (P0 norte): sin marcas reales
 await tzCede();{const gy=new THREE.Mesh(new THREE.PlaneGeometry(6.8,3.0),new THREE.MeshStandardMaterial({map:eintTexRotulo('GIMNASIO','#e84910','#ffffff',512,256),roughness:.42}));await tzCede();gy.position.set(8.8,Y_P1+1.75,-11.4);await tzCede();gy.rotation.y=-.62;await tzCede();add(gy);
  const gw=new THREE.Mesh(new THREE.BoxGeometry(5.2,2.6,.14),matCristalEscaparate);await tzCede();gw.position.set(11.6,Y_P1+1.5,-6.4);await tzCede();gw.rotation.y=-1.12;await tzCede();add(gw);
  const bx=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.72),new THREE.MeshStandardMaterial({map:eintTexRotulo('BOXEO','#1d2226','#d8e0c8')}));await tzCede();bx.position.set(4.5,Y_P1+2.2,-14.6);await tzCede();bx.rotation.y=-.25;await tzCede();add(bx);
  const cg=new THREE.Group();await tzCede();cg.position.set(0,0,-15.4);const mo=new THREE.Mesh(new THREE.BoxGeometry(7.2,1.15,.95),matAceroOscuro);await tzCede();mo.position.y=.575;
  const rt=eintTexRotulo('CINES','#4d141b','#ffd56b');const ro=new THREE.Mesh(new THREE.PlaneGeometry(6.6,1.1),new THREE.MeshStandardMaterial({map:rt,emissiveMap:rt,emissive:0xffffff,emissiveIntensity:.5}));await tzCede();ro.position.set(0,3.35,.55);
  await tzCede();for(const qx of[4.2,5.25]){await tzCede();const q=new THREE.Mesh(new THREE.BoxGeometry(.62,1.68,.45),matBlanco);q.position.set(qx,.84,.9);const pa=new THREE.Mesh(new THREE.PlaneGeometry(.45,.65),new THREE.MeshStandardMaterial({color:0x8ad4ff,emissive:0x58b4f0,emissiveIntensity:.7}));pa.position.set(qx,1.25,1.13);cg.add(q,pa)}
  await tzCede();cg.add(mo,ro);await tzCede();add(cg);
  const ap=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.75),new THREE.MeshStandardMaterial({map:eintTexRotulo('MODA','#141414','#f7e5b7')}));await tzCede();ap.position.set(-7.6,3.25,-13.3);await tzCede();ap.rotation.y=.48;await tzCede();add(ap)}
 // 7) papeleras azules, maceteros cromados con plantas
 await tzCede();{const gP=new THREE.CylinderGeometry(.2,.18,.74,10),gM=new THREE.CylinderGeometry(.38,.34,.52,12),gC=new THREE.DodecahedronGeometry(.48,0);
  await tzCede();for(const[x,z]of[[-4.8,7.6],[4.8,7.6],[-6.8,-5.2],[7.2,3.5]]){await tzCede();const p=new THREE.Mesh(gP,matAzulPapelera);p.position.set(x,.37,z);add(p)}
  await tzCede();for(const[x,y,z]of[[5.8,Y_P0,-1.5],[-6.4,Y_P0,4.2],[-2.8,Y_P1,-11.8],[2.6,Y_P2,-12.6]]){await tzCede();const a=new THREE.Mesh(gM,matCromo);a.position.set(x,y+.26,z);const b=new THREE.Mesh(gC,matPlanta);b.position.set(x,y+.92,z);add(a);add(b)}}
 // 8) techo plano bajo la plaza, con el hueco del pabellón (allí se ve la cúpula), y focos
 await tzCede();{const sh=new THREE.Shape();await tzCede();sh.absellipse(0,0,RX_EXT+.2,RZ_EXT+.2,0,Math.PI*2,false,0);const h=new THREE.Path();await tzCede();h.absellipse(0,0,PBX,PBZ,0,Math.PI*2,true,0);await tzCede();sh.holes.push(h);
  const g=new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false,curveSegments:48});await tzCede();g.rotateX(-Math.PI/2);await tzCede();g.translate(0,Y_CEIL-.3,0);await tzCede();add(new THREE.Mesh(g,matTecho));
  await tzCede();for(let i=0;i<28;i++){await tzCede();const a=i/28*Math.PI*2,x=Math.cos(a)*(RX_EXT-2),z=Math.sin(a)*(RZ_EXT-2.5);if(enPab(x,z,-.5))continue;const f=new THREE.Mesh(geoFoco,matFoco);f.position.set(x,Y_CEIL-.32,z);add(f)}}
 // ---- juntar por material (en metros) y colocar: 1 m = 1/64, la "norte" del visor mira al este (la puerta del pabellón)
 await tzCede();G.updateMatrixWorld(true);const porMat=new Map(),cams=[];
 await tzCede();await tzPara(G,o=>{if(!o.isMesh)return;if(o.userData.esCaminable){cams.push(o);return}let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);
  for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  if(!porMat.has(o.material))porMat.set(o.material,[]);porMat.get(o.material).push(g)});
 const R=new THREE.Group();await tzCede();R.name='CC_PlazaEliptica';
 await tzCede();for(const[mat,gs]of porMat){await tzCede();const g=mergeGeometries(gs);if(!g)continue;g.computeBoundingSphere();const me=new THREE.Mesh(g,mat);me.receiveShadow=true;me.castShadow=false;me.userData.eli=1;if(mat.transparent)me.renderOrder=1;R.add(me)}
 await tzCede();const W=new THREE.Group();await tzCede();for(const o of cams){await tzCede();const c=new THREE.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld),matDebug);c.userData=o.userData;c.visible=false;W.add(c)}
 await tzCede();const T=new THREE.Group();await tzCede();T.add(R,W);await tzCede();T.scale.setScalar(m);await tzCede();T.rotation.y=-Math.PI/2;await tzCede();T.position.set(cx,Y0w,cz);await tzCede();T.userData.eli=1;await tzCede();scene.add(T);await tzCede();T.updateMatrixWorld(true);await tzCede();EINT.G=T;
 await tzCede();EINT.cam=W.children.slice();await tzCede();EINT.rot=T.matrixWorld;
 // ---- pasillo de Simón Bolívar (coordenadas del mundo): de la puerta del centro comercial a la pared del atrio en la planta 1
 await tzCede();{const D=E.d,n=E.n,F=E.F,at=(u,k)=>[F[0]+n[0]*u+D[0]*k,F[1]+n[1]*u+D[1]*k],[d1,d0]=E.puerta||[-.072,-.034],um=(d0+d1)/2,ancho=Math.abs(d0-d1);
  const A=at(um,E.kP+.008),Bp=at(um,.2),Cp=[cx+(EW[0]-cx)*.94,cz+(EW[1]-cz)*.94],yS=E.Yp,yT=E.Yp+.033;await tzCede();EINT.pasillo=[A,Bp,Cp];
  const gr=new THREE.Group();await tzCede();gr.userData.eli=1;const tex=eintTexTiendas();
  const mSuelo=new THREE.MeshStandardMaterial({map:(()=>{const t=eintTexMarmol();t.repeat.set(2,6);return t})(),roughness:.3}),mTecho=new THREE.MeshStandardMaterial({color:0xf1efea,roughness:.8});
  const mPared=new THREE.MeshStandardMaterial({map:tex,roughness:.5,side:THREE.DoubleSide}),mFoco=matFoco;
  const tramo=(a,b,w0,w1)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz),cxm=(a[0]+b[0])/2,czm=(a[1]+b[1])/2,w=Math.max(w0,w1);
   const s=new THREE.Mesh(new THREE.BoxGeometry(w,.002,L+w*.6),mSuelo);s.position.set(cxm,yS-.001,czm);s.rotation.y=ry;s.receiveShadow=true;gr.add(s);
   {const g=new THREE.PlaneGeometry(w+.004,L+w*.6);g.rotateX(Math.PI/2);const t=new THREE.Mesh(g,mTecho);t.position.set(cxm,yT,czm);t.rotation.y=ry;gr.add(t)}
   for(const sg of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(L+w*.6,yT-yS),mPared);p.material.map.repeat.set(Math.max(1,Math.round(L*64/14)),1);p.position.set(cxm+Math.cos(ry)*sg*w/2,(yS+yT)/2,czm-Math.sin(ry)*sg*w/2);p.rotation.y=ry+Math.PI/2;gr.add(p)}
   for(let f=.1;f<1;f+=.2){const fo=new THREE.Mesh(new THREE.CylinderGeometry(.0018,.0018,.0006,8),mFoco);fo.position.set(a[0]+dx*f,yT-.0004,a[1]+dz*f);gr.add(fo)}
   const c=new THREE.Mesh(new THREE.BoxGeometry(w*.95,.004,L+w*.7),matDebug);c.position.set(cxm,yS-.002,czm);c.rotation.y=ry;c.visible=false;c.userData={esCaminable:true,nombreZona:'Pasillo de Simón Bolívar',tipoCaminable:'suelo'};gr.add(c);EINT.cam.push(c)};
  await tzCede();tramo(A,Bp,ancho,ancho);await tzCede();tramo(Bp,Cp,.05,.05);await tzCede();scene.add(gr);await tzCede();gr.updateMatrixWorld(true);await tzCede();EINT.gPas=gr}
 await tzCede();EINT.listo=1;if(ELI.tapa)ELI.tapa.visible=false}
// ---------- modo interior: entrar por las puertas, caminar, escaleras mecánicas y cámara
const _eiRC=new THREE.Raycaster(),_eiO=new THREE.Vector3(),_eiD=new THREE.Vector3(0,-1,0);
function eintSuelo(x,z,y){const m=1/64;_eiO.set(x,y+2.2*m,z);_eiRC.set(_eiO,_eiD);_eiRC.far=6*m;const hs=_eiRC.intersectObjects(EINT.cam,false);let best=null;
 for(const h of hs){const hy=h.point.y;if(hy<=y+1.15*m&&hy>=y-1.5*m&&(!best||hy>best.point.y))best=h}return best}
function eintEntrada(){if(!EINT.listo||typeof MODO==='undefined'||MODO!=='pie'||!driving)return null;const E=ELI.ESC,PB=ELI.PAB,[cx,cz]=ELI.C,fx=Math.cos(P.a),fy=-Math.sin(P.a);
 // puerta de abajo: desde la explanada, andando hacia dentro
 {const dx=P.x-E.F[0],dz=P.y-E.F[1],u=dx*E.n[0]+dz*E.n[1],k=dx*E.d[0]+dz*E.d[1],[d1,d0]=E.puerta||[-.072,-.034];
  if(u>d1+.003&&u<d0-.003&&k>E.kP-.008&&k<E.kP+.004&&fx*E.d[0]+fy*E.d[1]>.3&&P.gy!=null&&Math.abs(P.gy-E.Yp)<.01)return{x:P.x+E.d[0]*.006,z:P.y+E.d[1]*.006,y:E.Yp}}
 // puerta de arriba: la del pabellón de la plaza, andando hacia el oeste
 if(P.x>PB.xd-.002&&P.x<PB.xd+.014&&Math.abs(P.y-cz)<PB.zw*.9&&fx<-.3)return{x:PB.xd-.006,z:P.y,y:PB.y};return null}
function eintTick(dt){if(!EINT.listo)return false;const m=1/64;
 if(!EINT.dentro){const e=eintEntrada();if(!e)return false;const h=eintSuelo(e.x,e.z,e.y);if(!h)return false;EINT.dentro={y:h.point.y,zona:h.object.userData.nombreZona};P.x=e.x;P.y=e.z;P.v=0;camInit=false;
  if(!EINT.luz){EINT.luz=new THREE.PointLight(0xfff1dc,.9,.22,0);EINT.luz.position.set(ELI.C[0],EINT.Y0+5*m,ELI.C[1]);scene.add(EINT.luz)}EINT.luz.visible=true;try{mostrar('Centro comercial Plaza Elíptica')}catch(e){}}
 const S=EINT.dentro,veh=persona;
 // andar: arriba/abajo avanza y retrocede, izquierda/derecha gira
 if(keys.left)P.a+=2.4*dt;if(keys.right)P.a-=2.4*dt;const vel=(keys.up?1:0)-(keys.down?.6:0);const fx=Math.cos(P.a),fy=-Math.sin(P.a);
 let dx=fx*vel*2.6*m*dt,dz=fy*vel*2.6*m*dt;
 const hA=eintSuelo(P.x,P.y,S.y);if(hA&&hA.object.userData.tipoCaminable==='mecanica'){dx+=-hA.object.userData.dirMecanica*1.45*m*dt}
 if(dx||dz){let nx=P.x+dx,nz=P.y+dz,h=eintSuelo(nx,nz,S.y);
  // salidas (se miran antes de deslizar por el borde): de vuelta a la explanada o a la plaza por la puerta del pabellón
  if(!h){const E=ELI.ESC,PB=ELI.PAB,ddx=nx-E.F[0],ddz=nz-E.F[1],k=ddx*E.d[0]+ddz*E.d[1],u=ddx*E.n[0]+ddz*E.n[1],[d1,d0]=E.puerta||[-.072,-.034];
   let sal=null;if(k<E.kP-.004&&u>d1-.004&&u<d0+.004&&Math.abs(S.y-E.Yp)<.01)sal={x:nx,z:nz,gy:E.Yp};
   else if(nx>PB.xd+.002&&Math.abs(nz-ELI.C[1])<PB.zw&&Math.abs(S.y-PB.y)<.012)sal={x:nx+.004,z:nz,gy:null};
   if(sal){P.x=sal.x;P.y=sal.z;P.gy=sal.gy;P._sx=P.x;P._sy=P.y;EINT.dentro=null;if(EINT.luz)EINT.luz.visible=false;camInit=false;veh.rotation.set(0,P.a,0);return false}
   h=eintSuelo(nx,P.y,S.y);if(h)nz=P.y;else{h=eintSuelo(P.x,nz,S.y);if(h)nx=P.x}}
  if(h){P.x=nx;P.y=nz;S.y+=(h.point.y-S.y)*.45;S.zona=h.object.userData.nombreZona}}
 veh.position.set(P.x,S.y,P.y);veh.rotation.set(0,P.a,0);
 // cámara corta, por debajo del techo y sin salirse de lo caminable
 let dist=4.6*m;for(let k=0;k<3;k++){if(eintSuelo(P.x-fx*dist,P.y-fy*dist,S.y))break;dist*=.75}
 const xc=P.x-fx*dist,zc=P.y-fy*dist;let techo=S.y+3.5*m;if(/Pasillo/.test(S.zona||''))techo=Math.min(techo,ELI.ESC.Yp+.031);{const PB=ELI.PAB,[cx,cz]=ELI.C;const enP=((xc-cx)/PB.a)**2+((zc-cz)/PB.b)**2<1;if(!enP&&S.y<EINT.Yc)techo=Math.min(techo,EINT.Yc-.006);if(enP)techo=Math.max(techo,S.y+1.4*m)}
 const want=new THREE.Vector3(xc,Math.min(S.y+3.1*m,techo-.25*m),zc);if(!camInit){pcam.position.copy(want);camInit=true}else pcam.position.lerp(want,Math.min(1,dt*10));
 look.set(P.x+fx*.03,S.y+1.7*m,P.y+fy*.03);pcam.lookAt(look);pcam.fov=62;pcam.updateProjectionMatrix();
 if(EINT.luz)EINT.luz.position.set(P.x,S.y+3*m,P.y);
 try{document.getElementById('vel').firstChild.nodeValue=0;const s_=document.querySelector('#vel small');if(s_)s_.textContent=S.zona||''}catch(e){}
 return true}
if(typeof tunel==='function'){const _tunelOrig=tunel;tunel=function(dt){try{if(eintTick(dt))return true}catch(e){console.warn('eliptica interior',e);EINT.dentro=null}return _tunelOrig(dt)}}
// ---------- fin de elipticaint.js
