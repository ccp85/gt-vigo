// ---------- árbol de luces de la Porta do Sol (arbolsol.js)
// El árbol gigante como en la foto de la Navidad de Vigo 2026: cono de cortinas de LED azules con una banda blanca que sube y la
// punta lila, y arriba una estrella de varillas, azul celeste por dentro y roja por fuera. Los LED van corriendo y, cada pocos
// segundos, un color nuevo sube desde abajo y tiñe el árbol entero (azul → rojo → azul → oro → azul → violeta → azul → verde).
// La luz del árbol tiñe la plaza y las fachadas del mismo color. Alrededor, seis árboles de luces doradas con tronco de celosía.
// Entra con los adornos de Navidad (navMundo). En «Encendido de luces» está apagado hasta su cinemática: sube con los LED y la
// estrella se enciende al final. Sustituye a los puntos y al bosque de luz de antes. ?arbolsol=0 vuelve al anterior.
const ASL={G:null,m:null,t:0,tp:0,k:0,f:9,x:87.45,y:18.0,H:2.2,RB:.25,NU:56,NV:46,off:/[?&]arbolsol=0/.test(location.search)};window.__ASL=ASL;
// programas de color: cuerpo, banda, punta, varilla por dentro y por fuera, y vueltas de la espiral
const ASL_P=[[0x1026ff,0xe2dcff,0xb48cff,0x1fa8ff,0xff1226,0],[0xff0a1c,0xffffff,0xffb0a0,0xffffff,0xff1226,2],[0x1026ff,0xe2dcff,0xb48cff,0x1fa8ff,0xff1226,0],[0xffa01c,0xfff6dc,0xfff0b0,0xffb52e,0xffffff,0],
 [0x1026ff,0xe2dcff,0xb48cff,0x1fa8ff,0xff1226,0],[0x8a14ff,0xff7ad0,0xff9ae0,0xff4fc0,0x28c8ff,1],[0x1026ff,0xe2dcff,0xb48cff,0x1fa8ff,0xff1226,0],[0x08c048,0xffe27a,0xfff0b0,0xffc83a,0xff1226,2]];
const ASL_S=[[87.12,17.83],[86.84,17.66],[87.80,17.84],[87.82,18.05],[87.87,17.67],[87.90,18.21]];
function aslRGB(h){const c=new THREE.Color(h);return[c.r,c.g,c.b]}
function aslTex(){if(ASL.tex)return ASL.tex;const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');let sd=5;const rn=()=>(sd=sd*16807%2147483647)/2147483647;x.fillStyle='#6c6c6c';x.fillRect(0,0,256,512);
 for(let i=0;i<16;i++){const a=i*16+8;x.fillStyle='#777';x.fillRect(a-1.5,0,3,512);for(let b=0;b<512;b+=12){const q=rn(),r=2.2+q*2.6;x.fillStyle=q<.16?'#666':'#fff';x.beginPath();x.arc(a+(rn()-.5)*7,b+rn()*8,r,0,6.2832);x.fill()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,7);t.anisotropy=4;return ASL.tex=t}
// un árbol de luces: tronco de celosía con aros menta y copa de ramas que caen, en tres grupos de LED que centellean por turnos
function aslArbolito(){let sd=31;const rn=()=>(sd=sd*16807%2147483647)/2147483647,P=[[],[],[]],C=[[],[],[]],ram=[],co=new THREE.Color(),oc=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]],ca=[[0,1,2],[2,1,3],[3,1,5],[5,1,0],[2,4,0],[3,4,2],[5,4,3],[0,4,5]];let n=0;const LT=window.LITE?.4:1;
 const led=(x,y,z,c,r=.0007+rn()*.0005)=>{const q=n++%3;co.set(c);for(const f of ca)for(const i of f){const o=oc[i];P[q].push(x+o[0]*r,y+o[1]*r*1.3,z+o[2]*r);C[q].push(co.r,co.g,co.b)}};
 const HT=.092,Rt=y=>.0175-.0095*Math.min(1,y/HT),ORO=['#ffc21e','#ffd95a','#fff0b8','#ffffff','#ffb8a0'],col=()=>ORO[Math.min(4,rn()*rn()*5.6|0)];
 for(let k=0;k<560*LT;k++){const y=rn()*HT,a=rn()*6.283;led(Math.cos(a)*Rt(y),y,Math.sin(a)*Rt(y),rn()<.55?'#fff2c4':rn()<.6?'#8effdc':'#ffd95a')}
 for(const h of[.012,.03,.048,.066])for(let k=0;k<26;k++){const a=k/26*6.283;led(Math.cos(a)*Rt(h)*1.03,h,Math.sin(a)*Rt(h)*1.03,'#5cf5cc',.0009)}
 for(let i=0;i<34;i++){const a=i*2.39996+rn()*.4,q=(i%3+rn())/3,R=.03+.05*q,al=.105-.075*q+rn()*.02,p=s=>{const w=Math.sin(s*7+i)*.003*s;return[Math.cos(a)*(R*s**1.25+.004)-Math.sin(a)*w,HT*.92+al*(2.1*s-1.25*s*s),Math.sin(a)*(R*s**1.25+.004)+Math.cos(a)*w]};
  let u=p(0);for(let k=1;k<=7;k++){const v=p(k/7);ram.push(u,v);u=v}
  for(let k=0;k<88*LT;k++){const s=.05+.95*rn(),v=p(s),j=.0022+.003*Math.sin(s*3.14);led(v[0]+(rn()-.5)*j*2,v[1]+(rn()-.6)*j*2.6,v[2]+(rn()-.5)*j*2,col())}
  for(let t=0;t<2;t++){const s=.45+.5*rn(),v=p(s),b=a+(rn()-.5)*2.4,L=.008+.01*rn();for(let k=0;k<13*LT;k++){const e=(k+1)/(13*LT);led(v[0]+Math.cos(b)*L*e,v[1]-.012*e*e+(rn()-.5)*.002,v[2]+Math.sin(b)*L*e,col())}}}
 const pal=[],Y=new THREE.Vector3(0,1,0),Q=new THREE.Quaternion(),v=new THREE.Vector3(),barra=(a,b,r)=>{v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=v.length(),g=new THREE.CylinderGeometry(r,r,L,4,1,true);g.applyQuaternion(Q.setFromUnitVectors(Y,v.divideScalar(L)));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);pal.push(g.toNonIndexed())};
 for(let i=0;i<ram.length;i+=2)barra(ram[i],ram[i+1],.00035);for(let k=0;k<8;k++){const a=k*.7854;barra([Math.cos(a)*Rt(0),0,Math.sin(a)*Rt(0)],[Math.cos(a)*Rt(HT),HT,Math.sin(a)*Rt(HT)],.0006)}
 {const g=new THREE.CylinderGeometry(.021,.021,.006,16);g.translate(0,.003,0);pal.push(g.toNonIndexed())}
 return{led:P.map((p,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C[i],3));return g}),pal:mergeGeometries(pal),n}}
function aslMonta(){const G=ASL.G,{x:X,y:Y,H,RB,NU,NV}=ASL,z0=ASL.z0=groundMap(X,Y),todo=[],basic=o=>new THREE.MeshBasicMaterial(Object.assign({toneMapped:false},o));let sd=9;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
 const malla=(g,m,n,ro=0)=>{const o=new THREE.Mesh(g,m);o.name='arbolsol_'+n;o.renderOrder=ro;o.userData.noLote=true;G.add(o);todo.push(o);return o},geo=(p,u,i)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(p.length),3));if(i)g.setIndex(i);return g};
 // cono de cortinas de LED (la textura pone los hilos y los puntos; el color va por vértice)
 {const P=[],U=[],I=[];ASL.ru=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const t=j/NV,a=i/NU*6.28319,r=RB*(1-t)+.006;P.push(X+Math.cos(a)*r,z0+.02+t*H,Y+Math.sin(a)*r);U.push(i/NU,t);ASL.ru.push(i===NU?ASL.ru[j*(NU+1)]:rn());if(i<NU&&j<NV){const k=j*(NU+1)+i;I.push(k,k+NU+1,k+1,k+1,k+NU+1,k+NU+2)}}
  ASL.cono=malla(geo(P,U,I),basic({map:aslTex(),vertexColors:true}),'cono')}
 // aros de la estructura
 {const L=[];for(let k=1;k<13;k++){const t=k/13,g=new THREE.TorusGeometry(RB*(1-t)+.0085,.0013,4,40);g.rotateX(Math.PI/2);g.translate(X,z0+.02+t*H,Y);L.push(g)}malla(mergeGeometries(L),new THREE.MeshStandardMaterial({color:0x22242c,roughness:.6}),'aros')}
 // destellos sueltos por encima
 {const N=window.LITE?500:1500,P=[];ASL.pt=[];for(let k=0;k<N;k++){const t=1-Math.sqrt(1-rn()*.995),a=rn()*6.283,r=(RB*(1-t))*1.015+.008;P.push(X+Math.cos(a)*r,z0+.02+t*H,Y+Math.sin(a)*r);ASL.pt.push(t,a/6.283,rn()*6.28)}
  const o=new THREE.Points(geo(P),new THREE.PointsMaterial({size:.022,map:ledTex(),vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));o.name='arbolsol_destellos';o.renderOrder=5;o.userData.noLote=true;G.add(o);todo.push(o);ASL.des=o}
 // estrella de varillas: reparto uniforme en la esfera; cuatro tramos por varilla
 {const N=window.LITE?90:150,P=[],I=[],d=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),cy=ASL.cy=z0+H+.13;ASL.va=[];for(let k=0;k<N;k++){const y=1-2*(k+.5)/N;if(y<-.86)continue;const q=Math.sqrt(1-y*y),a=k*2.39996;d.set(Math.cos(a)*q,y,Math.sin(a)*q);u.set(0,1,0);if(Math.abs(d.y)>.9)u.set(1,0,0);v.crossVectors(d,u).normalize();u.crossVectors(v,d);const L=.35+rn()*.09,b0=P.length/3;
   for(let s=0;s<=5;s++){const e=.035+(L-.035)*s/5,w=.0042;for(const[A,B]of[[w,0],[0,w],[-w,0],[0,-w]])P.push(X+d.x*e+u.x*A+v.x*B,cy+(d.y*e+u.y*A+v.y*B)*1.12,Y+d.z*e+u.z*A+v.z*B);if(s<5)for(let c=0;c<4;c++){const p=b0+s*4+c,r=b0+s*4+(c+1)%4;I.push(p,p+4,r,r,p+4,r+4)}}ASL.va.push(rn())}
  ASL.est=malla(geo(P,null,I),basic({vertexColors:true}),'estrella',1);const g=new THREE.IcosahedronGeometry(.045,1);g.translate(X,cy,Y);ASL.nuc=malla(g,basic({color:0}),'nucleo',1)}
 const spr=(s,ro)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:ledTex(),color:0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false}));o.scale.setScalar(s);o.renderOrder=ro;G.add(o);return o};
 ASL.hE=spr(1.15,4);ASL.hE.position.set(X,ASL.cy,Y);ASL.hA=spr(1,4);ASL.hA.scale.set(1.0,2.6,1);ASL.hA.position.set(X,z0+H*.45,Y);
 // luz en el suelo: el árbol y cada arbolito
 const lam=(cx,cy,R,n,al)=>{const P=[],T=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=cx+(i/n*2-1)*R,z=cy+(j/n*2-1)*R;P.push(x,pzsAlto(x,z)+al,z);T.push(i/n,j/n);if(i<n&&j<n){const k=i*(n+1)+j;I.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);return g},ms=()=>basic({map:lsuTex('punto'),color:0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});
 ASL.sue=malla(lam(X,Y,.75,30,.005),ms(),'suelo',2);
 // arbolitos dorados
 const S=ASL_S,A=aslArbolito(),M=new THREE.Matrix4(),inst=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,S.length);S.forEach(([x,z],i)=>{const e=1+.14*Math.sin(i*2.3);M.makeRotationY(i*1.7).scale(new THREE.Vector3(e,e,e)).setPosition(x,pzsAlto(x,z),z);o.setMatrixAt(i,M)});o.instanceMatrix.needsUpdate=true;o.name='arbolsol_'+n;o.userData.noLote=true;o.computeBoundingSphere&&o.computeBoundingSphere();G.add(o);todo.push(o);return o};
 ASL.leds=A.n;inst(A.pal,new THREE.MeshStandardMaterial({color:0x3a3024,roughness:.8}),'ramas');ASL.al=A.led.map((g,i)=>inst(g,basic({vertexColors:true}),'luces'+i));
 ASL.sa=malla(mergeGeometries(S.map(([x,z])=>lam(x,z,.13,8,.006))),ms(),'suelos',2);
 ASL.m={todo}}
function aslCrea(objs){if(ASL.m){for(const o of ASL.m.todo)o.geometry.dispose()}ASL.m=null;ASL.err=null;ASL.t=ASL.tp=0;ASL.k=0;ASL.f=9;ASL.ea=0;if(ASL.off)return;const G=ASL.G=new THREE.Group();G.name='arbolsol';G.userData.noLote=true;scene.add(G);objs.push(G);
 // una luz de verdad que tiñe las fachadas y la plaza (no en los móviles sencillos)
 ASL.pl=null;if(!window.LITE){const l=ASL.pl=new THREE.PointLight(0x2030ff,0,2.1,1.3);l.position.set(ASL.x,groundMap(ASL.x,ASL.y)+.95,ASL.y);G.add(l)}}
function aslTick(dt){if(!ASL.G||!ASL.G.parent||ASL.err)return;ASL.t+=dt;const d=Math.hypot(P.x-ASL.x,P.y-ASL.y);if(NAV.arbolPts)NAV.arbolPts.geometry.setDrawRange(0,0);
 if(!ASL.m){if(d>14||!(PZS.G||PZS.err||window.__PZS_OFF||ASL.t>45))return;try{aslMonta()}catch(e){ASL.err=String(e)+' '+String(e.stack).slice(0,300);console.error('arbolsol',e);return}}
 // los arbolitos no se atraviesan
 if(d<1&&/^(coche|pie|moto|motoc|skate)$/.test(MODO))for(const[x,z]of ASL_S){const a=P.x-x,b=P.y-z,q=Math.hypot(a,b);if(q<.036&&q>1e-6){P.x=x+a/q*.036;P.y=z+b/q*.036;P.v*=Math.max(0,1-dt*4)}}
 // nivel de encendido: en la misión sube con la cinemática
 let lv=1,es=1;if(LUZ.on){const q=(LUZ.esp||[]).find(e=>e.tipo==='arbol');if(CINE.on&&CINE.U){lv=CINE.U.uP.value;es=CINE.star?1:0}else lv=es=q&&!q.lit?0:1}
 if(CINE.objs){if(CINE.estM)CINE.estM.visible=false;if(CINE.est)CINE.est.visible=false;if(CINE.leds)CINE.leds.visible=CINE.on}
 ASL.ea+=((lv>.05?1:0)-ASL.ea)*Math.min(1,dt*2.5);if((ASL.tp-=dt)>0)return;const paso=.06-ASL.tp;ASL.tp=.06;
 // cambio de color: el nuevo sube desde abajo
 const T=ASL.t,D=ASL.pr||(ASL.pr=ASL_P.map(p=>[...p.slice(0,5).map(aslRGB),p[5]]));if(lv<1){ASL.k=0;ASL.f=9}else ASL.f+=paso;if(ASL.f>13){ASL.f=0;ASL.k=(ASL.k+1)%D.length}
 const f=Math.min(1.2,ASL.f/3.6*1.2),nu=D[ASL.k],vi=D[(ASL.k+D.length-1)%D.length],nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0,noc=Math.max(nf,LUZ.noche?1:0),base=.1+.42*(1-noc),fu=.3+.7*noc,o=[0,0,0],sm=THREE.MathUtils.smoothstep;
 // color de un punto: t = altura (0-1), a = giro (0-1), r = azar propio
 const col=(t,a,r)=>{const p=t<f?nu:vi,fr=ASL.f<3.7?Math.max(0,1-Math.abs(t-f)/.045):0,z=t*1.0-(T*.075)%1.35+.12,b=Math.max(Math.max(0,1-Math.abs(z)/.075),.75*Math.max(0,1-Math.abs(z+.675)/.05)),es=p[5]?sm(Math.sin((a*p[5]+t*2.4-T*.12)*6.283),.45,.8)*.85:0,w=Math.min(1,Math.max(b,es,fr)),c=sm(t,.86,.97)*(1-w)*.8,on=t<=lv?1:0;
  const l=on*((.5+.3*Math.sin(t*9-T*1.9)+.2*Math.sin(T*3.1+r*40))*(.6+.4*sm(t,0,.45))*1.05+.34+w*.6);for(let i=0;i<3;i++)o[i]=((p[0][i]*(1-w)+p[1][i]*w)*(1-c)+p[2][i]*c)*l;return o};
 {const A=ASL.cono.geometry.attributes.color,q=A.array,NU=ASL.NU,NV=ASL.NV;let k=0,n=0;for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const c=col(j/NV,i/NU,ASL.ru[n++]);q[k++]=c[0]*fu*1.25+base*.2;q[k++]=c[1]*fu*1.25+base*.21;q[k++]=c[2]*fu*1.25+base*.24}A.needsUpdate=true}
 {const A=ASL.des.geometry.attributes.color,q=A.array,p=ASL.pt;for(let i=0;i*3<q.length;i++){const c=col(p[i*3],p[i*3+1],p[i*3+2]),v=Math.max(0,Math.sin(T*2.4+p[i*3+2]*3))*noc*1.1,w=.22*(c[0]+c[1]+c[2]);q[i*3]=(c[0]+w)*v;q[i*3+1]=(c[1]+w)*v;q[i*3+2]=(c[2]+w)*v}A.needsUpdate=true;ASL.des.visible=noc>.05&&lv>0}
 // estrella: la frontera entre los dos colores entra y sale
 const pe=f>1?nu:vi,ab=Math.min(1,ASL.ee=es?Math.min(1,(ASL.ee||0)+paso*1.4):0);{const A=ASL.est.geometry.attributes.color,q=A.array;let k=0;for(const r of ASL.va){const co=.6+.17*Math.sin(T*1.1+r*1.2),br=.8+.3*Math.sin(T*4+r*30);for(let s=0;s<=5;s++){const e=s/5,m=sm(e,co-.1,co+.1),bl=Math.max(0,1-Math.abs(e-co+.12)/.16)*.35,l=(e<=ab*1.01?1:0)*br*fu*1.15;for(let c=0;c<4;c++)for(let i=0;i<3;i++)q[k++]=(pe[3][i]*(1-m)+pe[4][i]*m+bl)*l+base*.4}}A.needsUpdate=true}
 const M=(i)=>nu[0][i]*Math.min(1,f)+vi[0][i]*(1-Math.min(1,f)),pu=.9+.1*Math.sin(T*1.9),L=lv*noc*pu;ASL.nuc.material.color.setRGB(pe[3][0]*ab*fu*.6+.03,pe[3][1]*ab*fu*.6+.03,pe[3][2]*ab*fu*.6+.04);
 ASL.hE.material.color.setRGB(pe[3][0]*ab*noc*.4+pe[4][0]*ab*noc*.12,pe[3][1]*ab*noc*.4,pe[3][2]*ab*noc*.4);ASL.hA.material.color.setRGB(M(0)*L*.22,M(1)*L*.22,M(2)*L*.22);ASL.sue.material.color.setRGB(M(0)*L*.26,M(1)*L*.26,M(2)*L*.26);ASL.hE.visible=ASL.hA.visible=ASL.sue.visible=noc>.02&&lv>0;
 if(ASL.pl){ASL.pl.color.setRGB(M(0)*.85+.08,M(1)*.85+.08,M(2)*.85+.08);ASL.pl.intensity=L*2.1}
 // arbolitos
 const ea=ASL.ea;ASL.al.forEach((m,i)=>{const v=.22+.3*(1-noc)+ea*(.3+.75*noc)*(.95+.4*Math.sin(T*2.2+i*2.094));m.material.color.setRGB(v,v,v)});const g=ea*noc*.27;ASL.sa.material.color.setRGB(g,g*.72,g*.32);ASL.sa.visible=g>.01}
// ---------- fin de arbolsol.js
