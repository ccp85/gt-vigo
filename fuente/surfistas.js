// ---- el surfista y la surfera (surfistas.js, dic 2026): cuerpos con anatomía real (base CC0 de MakeHuman, horneados en
// surfistas.bin con herramientas/surfistas_hornear.py), un esqueleto de 26 huesos y ropa a elegir. Se mide en metros; el grupo lleva la escala.
// Ejes del cuerpo: +x su izquierda, +y arriba, +z al frente. Ejes de la tabla: +x la punta, +y arriba, +z la derecha.
// Las posturas (scPose) no son animaciones grabadas: cada una dice dónde van cadera, pecho, mirada, pies y manos; las piernas y los brazos
// se colocan solos (cinemática inversa) y todo se mueve con inercia, así que se pasa de una a otra sin saltos.
const SC={K:.083/1.8*.8,dat:null,carga:null,DECK:.034};
const SC_QUIEN={el:{n:'🏄‍♂️ Surfista',ropa:{neopreno:'Neopreno',banador:'Bañador'}},ella:{n:'🏄‍♀️ Surfera',ropa:{neopreno:'Neopreno',bikini:'Bikini',banador:'Bañador'}}};
function scCargar(){return SC.carga||(SC.carga=fetch('surfistas.bin').then(r=>{if(!r.ok)throw new Error('surfistas.bin '+r.status);return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true);SC.H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));SC.b=b;SC.o=4+n;return SC}).catch(e=>{SC.carga=null;throw e}))}
const scLin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);
function scGeo(o0,m){const g=new THREE.BufferGeometry(),n=m.n,A=(T,[o,l])=>new T(SC.b.slice(SC.o+o0+o,SC.o+o0+o+l*T.BYTES_PER_ELEMENT)),f=(a,k)=>{const r=new Float32Array(a.length);for(let i=0;i<a.length;i++)r[i]=a[i]*k;return r};
 g.setAttribute('position',new THREE.BufferAttribute(f(A(Int16Array,m.p),1e-4),3));g.setAttribute('normal',new THREE.BufferAttribute(f(A(Int8Array,m.nn),1/127),3));
 const c=A(Uint8Array,m.c),L=new Float32Array(256);for(let i=0;i<256;i++)L[i]=scLin(i/255);const col=new Float32Array(c.length);for(let i=0;i<c.length;i++)col[i]=L[c[i]];g.setAttribute('color',new THREE.BufferAttribute(col,3));g.userData.crudo=c;
 g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(A(Uint8Array,m.h)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(f(A(Uint8Array,m.w),1/255),4));if(m.t)g.setIndex(new THREE.BufferAttribute(scIdx(o0,m),1));return g}
const scIdx=(o0,m)=>{const T=m.b===2?Uint16Array:Uint32Array;return new Uint32Array(new T(SC.b.slice(SC.o+o0+m.t[0],SC.o+o0+m.t[0]+m.t[1]*m.b)))};
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
function scCuerpo(q){const H=SC.H[q],g=new THREE.Group(),raiz=new THREE.Group();g.add(raiz);const J=H.J.map(a=>v3(...a)),hu=H.huesos.map((n,i)=>{const b=new THREE.Bone();b.name=n;return b}),ix={};H.huesos.forEach((n,i)=>ix[n]=i);
 hu.forEach((b,i)=>{const p=H.padres[i];b.position.copy(J[i]);if(p>=0){b.position.sub(J[p]);hu[p].add(b)}else raiz.add(b)});
 const inv=J.map(j=>new THREE.Matrix4().makeTranslation(-j.x,-j.y,-j.z)),esq=new THREE.Skeleton(hu,inv);
 const mP=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.46}),mR=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide});
 const piel=new THREE.SkinnedMesh(scGeo(H.o,H.piel),mP),ropa={};const pone=m=>{m.frustumCulled=false;m.userData.notoon=1;m.userData.toonMov=1;raiz.add(m);m.bind(esq,new THREE.Matrix4())};pone(piel);
 for(const c in H.conj){const m=new THREE.SkinnedMesh(scGeo(H.o,H.conj[c].ropa),mR);m.visible=false;pone(m);ropa[c]={m,i:new THREE.BufferAttribute(scIdx(H.o,H.conj[c].piel),1)}}
 return{q,g,raiz,H,J,ix,hu,piel,ropa,mR,F:null,gq:hu.map(()=>new THREE.Quaternion()),gp:hu.map(()=>v3()),pelo:[v3(0,-1,0),v3(0,-1,0),v3(0,-1,0)],ve:[v3(),v3(),v3()]}}
// viste el cuerpo: conjunto, color principal y de detalle
function scVestir(C,conj,c1,c2){if(!C.ropa[conj])conj='neopreno';for(const k in C.ropa)C.ropa[k].m.visible=k===conj;const R_=C.ropa[conj];C.piel.geometry.setIndex(R_.i);
 const a=new THREE.Color(c1),b=new THREE.Color(c2),g=R_.m.geometry,cr=g.userData.crudo,col=g.attributes.color;for(let i=0;i<col.count;i++){const t=cr[i*3]/255,s=.55+.5*cr[i*3+1]/255;col.setXYZ(i,(a.r+(b.r-a.r)*t)*s,(a.g+(b.g-a.g)*t)*s,(a.b+(b.b-a.b)*t)*s)}col.needsUpdate=true;C.mR.roughness=conj==='neopreno'?.42:.62}
// ---- tabla corta: contorno, curva, cantos y tres quillas de verdad; el dibujo va en un canvas
const SC_T={L:1.86,W:.50,T:.062};
const scAncho=u=>{const a=Math.max(0,1-Math.pow(Math.max(0,(u-.02)/.98),2.35)),b=Math.max(0,1-Math.pow(Math.max(0,-(u-.02)/1.02),2.6)*.70);return SC_T.W/2*(u>.02?Math.pow(a,.80):b)};
const scCurva=u=>u>0?.115*Math.pow(u,2.6):.045*Math.pow(-u,2.4);
function scTabla(){const g=new THREE.Group(),nu=44,nv=24,P=[],U=[],I=[];for(let i=0;i<=nu;i++){const s=i/nu,u=-1+2*(s<.5?s:1-Math.pow(1-s,1.25)*Math.pow(.5,-.25)),w=Math.max(.0015,scAncho(u)),e=SC_T.T*(.30+.70*Math.pow(Math.max(0,1-Math.pow(Math.abs(u+.05),3.2)),.7)),x=u*SC_T.L/2,y0=scCurva(u);
  for(let j=0;j<=nv;j++){const a=j/nv*Math.PI*2,c=Math.cos(a),z=Math.sign(c)*Math.pow(Math.abs(c),.62)*w,q=Math.sin(a),y=q>0?Math.pow(q,.72)*e*.56:-Math.pow(-q,.55)*e*.44;P.push(x,y0+y+.002,z);U.push(.5+u*.5,(q>=0?.25:.75)+z/SC_T.W*.46)}}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,a+1,b,a+1,b+1,b)}
 {const c0=P.length/3;P.push(-SC_T.L/2,scCurva(-1),0);U.push(0,.25);for(let j=0;j<nv;j++)I.push(c0,j+1,j)}
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();
 {const n=ge.attributes.normal;for(let i=0;i<=nu;i++){const a=i*(nv+1),b=a+nv;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
 const cv_=document.createElement('canvas');cv_.width=1024;cv_.height=512;const tx=new THREE.CanvasTexture(cv_);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const mt=new THREE.MeshStandardMaterial({map:tx,roughness:.16,side:THREE.DoubleSide}),t=new THREE.Mesh(ge,mt);g.add(t);
 const mq=new THREE.MeshStandardMaterial({color:0x222831,roughness:.35,side:THREE.DoubleSide}),qu=(x,z,h,inc)=>{const s=new THREE.Shape();s.moveTo(.06,0);s.bezierCurveTo(.03,-h*.55,-.02,-h*.95,-.075,-h);s.bezierCurveTo(-.055,-h*.6,-.052,-h*.25,-.05,0);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false,curveSegments:8}),mq);m.position.set(x,scCurva(x/(SC_T.L/2))-.018,z);m.rotation.set(inc,z>0?-.05:z<0?.05:0,0);g.add(m)};qu(-.80,-.003,.115,0);qu(-.63,.155,.112,-.12);qu(-.63,-.155,.112,.12);
 // almohadilla de goma en la cola
 const gm=new THREE.MeshStandardMaterial({color:0x1a1d22,roughness:.95}),pd=(x0,x1,z0,z1,h=.006)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,h,z1-z0),gm);m.position.set((x0+x1)/2,scCurva((x0+x1)/2/(SC_T.L/2))+.034,(z0+z1)/2);g.add(m)};pd(-.80,-.47,-.045,.045);pd(-.78,-.47,.052,.135);pd(-.78,-.47,-.135,-.052);pd(-.83,-.80,-.13,.13,.026);
 return{g,cv:cv_,tx,mq}}
function scPinta(T,c1,c2){const x=T.cv.getContext('2d'),W=1024,h1=c=>'#'+c.toString(16).padStart(6,'0');x.fillStyle=h1(c1);x.fillRect(0,0,W,512);
 for(const y of[0,256]){x.save();x.beginPath();x.rect(0,y,W,256);x.clip();x.fillStyle=h1(c2);x.beginPath();x.moveTo(W,y);x.lineTo(700,y);x.bezierCurveTo(760,y+90,760,y+166,700,y+256);x.lineTo(W,y+256);x.fill();x.lineWidth=9;x.strokeStyle=h1(c2);x.beginPath();x.moveTo(668,y);x.bezierCurveTo(728,y+90,728,y+166,668,y+256);x.stroke();
  x.fillStyle='rgba(120,84,48,.75)';x.fillRect(0,y+126,W,3.5);x.fillStyle=h1(c2);x.font='italic 900 44px Inter,Arial,sans-serif';x.textAlign='center';x.save();x.translate(520,y+(y?108:150));if(!y)x.scale(1,-1);x.fillText('PATOS',0,0);x.restore();x.fillStyle='rgba(0,0,0,.10)';for(let i=0;i<(y?0:900);i++)x.fillRect(300+Math.random()*420,y+20+Math.random()*216,2,2);x.restore()}T.tx.needsUpdate=true}
// ---- cinemática: de «dónde va cada cosa» a los huesos
const scQ=(z,y)=>{const Z=z.clone().normalize(),X=y.clone().cross(Z).normalize(),Y=Z.clone().cross(X);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z))};   // giro con el frente en z y la cabeza hacia y
const scDos=(d0,p0,d,p)=>{const b=(d_,p_)=>{const D=d_.clone().normalize(),X=p_.clone().cross(D);if(X.lengthSq()<1e-8)X.set(1,0,0);X.normalize();return new THREE.Matrix4().makeBasis(X,D,D.clone().cross(X).negate())};return new THREE.Quaternion().setFromRotationMatrix(b(d,p).multiply(b(d0,p0).transpose()))};
function scResuelve(C,T){const{J,ix,hu,gq,gp}=C,sl=(a,b,t)=>a.clone().slerp(b,t),pon=(n,q)=>{const i=ix[n],p=C.H.padres[i];gq[i].copy(q);if(p<0){hu[i].quaternion.copy(q);gp[i].copy(T.cad);hu[i].position.copy(T.cad)}else{hu[i].quaternion.copy(gq[p]).invert().multiply(q);gp[i].copy(J[i]).sub(J[p]).applyQuaternion(gq[p]).add(gp[p])}};
 pon('pelvis',T.qc);pon('spine_01',sl(T.qc,T.qp,.28));pon('spine_02',sl(T.qc,T.qp,.62));pon('spine_03',T.qp);pon('neck_01',sl(T.qp,T.qh,.45));pon('head',T.qh);
 const dos=(a,b,c,fin,polo,p0,qf)=>{const i=ix[a],j=ix[b],k=ix[c],A=gp[i],d=fin.clone().sub(A),l1=J[j].distanceTo(J[i]),l2=J[k].distanceTo(J[j]);let l=d.length();const mx=(l1+l2)*.995;if(l>mx){d.multiplyScalar(mx/l);l=mx}l=Math.max(l,Math.abs(l1-l2)+.02);const D=d.clone().normalize(),co=(l1*l1+l*l-l2*l2)/(2*l1*l),se=Math.sqrt(Math.max(0,1-co*co)),Pn=polo.clone().addScaledVector(D,-polo.dot(D)).normalize(),u=D.clone().multiplyScalar(co).addScaledVector(Pn,se);
  const cod=A.clone().addScaledVector(u,l1),v=A.clone().addScaledVector(D,l).sub(cod);pon(a,scDos(J[j].clone().sub(J[i]),p0,u,Pn.clone().addScaledVector(u,-Pn.dot(u))));pon(b,scDos(J[k].clone().sub(J[j]),p0,v,Pn.clone().addScaledVector(v,-Pn.dot(v)/v.lengthSq())));pon(c,qf||gq[j])};
 for(const s of['l','r']){const i=ix['clavicle_'+s],h=T['m'+s],pa=ix.spine_03,sg=s==='l'?1:-1;gp[i].copy(J[i]).sub(J[pa]).applyQuaternion(gq[pa]).add(gp[pa]);
  // el hombro acompaña a la mano (sube y se adelanta un poco)
  const lo=h.p.clone().sub(gp[i]).applyQuaternion(gq[pa].clone().invert()).normalize();pon('clavicle_'+s,gq[pa].clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-sg*.32*lo.z,sg*Math.max(-.08,.42*(lo.y+.15)),'XYZ'))));
  dos('upperarm_'+s,'lowerarm_'+s,'hand_'+s,h.p,h.c,v3(0,0,-1));const f=T['p'+s];dos('thigh_'+s,'calf_'+s,'foot_'+s,f.p,f.r,v3(0,0,1),f.q);pon('ball_'+s,f.q)}
 if(ix.pelo1!=null)for(let k=0;k<3;k++){const n='pelo'+(k+1),d0=k===0?v3(0,-.7,-.5):v3(0,-.95,-.2);pon(n,scDos(d0,v3(0,0,1),C.pelo[k],v3(0,0,1).applyQuaternion(T.qh)))}}
// la coleta: tres péndulos que cuelgan, se retrasan con el movimiento y ondean con el viento de la velocidad
function scColeta(C,dt,g,vt,t){if(C.ix.pelo1==null||dt<=0)return;const n=Math.min(4,Math.ceil(dt/.012)),h=dt/n;const at=v3(0,0,-1).applyQuaternion(C.gq[C.ix.head]);for(let q=0;q<n;q++)for(let k=0;k<3;k++){const d=C.pelo[k],v=C.ve[k],o=g.clone().multiplyScalar(1).add(vt).addScaledVector(at,k===0?.8:.25);o.y+=.10*Math.sin(t*7+k*1.3);o.z+=.16*Math.sin(t*9.3+k*1.7)*vt.length();o.normalize();const ks=60-14*k;v.addScaledVector(o.sub(d),ks*h).multiplyScalar(Math.exp(-6*h));d.addScaledVector(v,h).normalize()}}
// ---- posturas. f=+1 pie izquierdo delante (regular), −1 derecho delante (goofy); muro: a qué lado de la tabla está la pared (+1 derecha)
function scObjetivo(C,pose,t,x){const F=x.f||1,D=SC.DECK,V=v3,T={},tob=C.J[C.ix.foot_l].y,kH=C.J[C.ix.pelvis].y/.977,fr=F>0?'l':'r',tr=F>0?'r':'l',pie=(a,c,b,q,...r)=>({p:V(a,c,b),q,r:V(...r)}),eul=(q,a,b,c)=>q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(a,b,c,'YXZ')));
 const mira=(fx,fy,fz,uy=V(0,1,0))=>scQ(V(fx,fy,fz),uy),no=(k,f=1)=>Math.sin(t*f*1.7+k*2.1)*.6+Math.sin(t*f*2.9+k*4.7)*.4;
 if(pose==='pie'||pose==='aire'){const air=pose==='aire',c=air?.95:Math.max(0,Math.min(1.15,((x.cr||1)-.75)/.8)),inc=(x.inc||0),mu=x.muro||F,fsd=mu===F,gi=x.giro||0,ug=x.g?Math.max(-.8,Math.min(.8,-x.g.z)):0,pop=x.pop==null?1:x.pop;   // gi: cuánto lleva el giro (cutback)
  const yh=D+tob+sgL(.80,.42,c)*kH,cx=-.10+.03*no(1)-.05*gi,cz=-F*(.05+.13*c)+ug*.20+inc*.10+.012*no(2);T.cad=V(cx,yh+.012*no(3,1.4),cz);
  // caderas y pecho de lado, abiertos hacia la punta; la espalda se inclina hacia delante
  const yw=a=>[Math.sin(a),0,F*Math.cos(a)],pech=(a,p,r)=>{const f=V(...yw(a)),up=V(0,Math.cos(p),0).addScaledVector(f,Math.sin(p));up.z+=r;return scQ(f.clone().multiplyScalar(Math.cos(p)).add(V(0,-Math.sin(p),0)),up.normalize())};
  T.qc=pech(.42-.5*gi,.40+.38*c,inc*.35+ug*.35);T.qp=pech(.72-1.0*gi,.42+.30*c-(x.tubo?.05:0),inc*.55+ug*.75+.03*no(4));
  {const a=1.22-1.7*gi;T.qh=mira(Math.sin(a),-.10+.06*no(5,.6),F*Math.cos(a)*(1)+(fsd?.0:-F*.0))}
  const sep=air?.86:1;T['p'+fr]=pie(.27*sep,D+tob+.004,-F*.055,mira(.52,0,F),.30,0,F*1.0);T['p'+tr]=pie(-.44*sep,D+tob+.012,-F*.05,mira(.10,0,F),1.0,0,F*.6);
  const y1=yh+.20;
  if(air){T['m'+fr]={p:V(.10,D+.03,-F*.27),c:V(.2,.2,-F*1)};T['m'+tr]={p:V(-.62,y1+.52,F*.12),c:V(-.3,-1,-F*.4)}}
  else{T['m'+fr]={p:V(cx+.60-.10*c+.03*no(6)-.35*gi,y1+.10+.05*no(7)+.10*inc*F-.14*gi,F*(.20+.10*c)+.03*no(8)+F*.35*gi),c:V(-.1,-1,-F*.35)};T['m'+tr]={p:V(cx-.50+.03*no(9)+.05*gi,y1+.24+.06*no(10)-.10*inc*F-.10*gi,-F*.02+.04*no(11)+F*.38*gi),c:V(-.45,-1,-F*.2)};
   if(x.tubo){T['m'+fr]={p:V(cx+.62,y1-.04+.03*no(6),F*.24),c:V(0,-1,-F*.4)};if(mu===F)T['m'+tr]={p:V(cx-.34,y1+.16+.03*no(9,2),mu*(.52+.05*(x.freno||0))),c:V(-.7,-.8,0)};else T['m'+tr]={p:V(cx-.42,y1+.12+.03*no(9,2),mu*.50),c:V(-.7,-.8,0)}}   // la mano de atrás roza la pared
   else if(x.freno){T['m'+tr]={p:V(cx-.42,y1-.06,mu*.55),c:V(-.6,-.8,0)}}}
  if(pop<1){const q=sgSm(.35,1,pop);for(const s of['l','r']){const z=s==='l'?-1:1;T['m'+s].p.lerp(V(.36,D+.02,z*.20),1-q)}T.cad.lerp(V(-.22,D+.52,0),(1-q)*.8);T.qh.slerp(mira(1,.05,0),1-q)}}
 else if(pose==='rema'||pose==='pato'){const pa=pose==='pato'?x.q||0:0,br=pose==='pato'?0:1,alto=.17+.10*Math.sin(Math.min(1,pa*1.6)*Math.PI),ab=V(0,-1,0),pt=(p)=>scQ(V(Math.sin(p),-Math.cos(p),0),V(Math.cos(p),Math.sin(p),0)),bal=.05*Math.sin((x.fi||0));
  T.cad=V(-.20,D+.115+(pa?alto*.5:0),0);T.qc=eul(pt(.05),0,bal,0);T.qp=eul(pt(.36+(pa?.25:0)),0,bal*2.4,0);T.qh=mira(1,pa?-.35:.10,0);
  for(const s of['l','r']){const z=s==='l'?-1:1,fi=-(x.fi||0)+(z>0?Math.PI:0);T['p'+s]=pie(-.20-.88*kH,D+.10+.05*Math.sin((x.fi||0)*2+z)*br+(pa&&z>0?.16:0),z*.085,scQ(V(-.75,-.6,0),V(-.6,.75,0)),.0,-1,z*.25);
   T['m'+s]=br&&x.v>1.5?{p:V(.36+.46*Math.cos(fi),D+.02+.27*Math.sin(fi)+.05,z*(.36+.05*Math.sin(fi))),c:V(-.25,.75,z*.8)}:{p:V(pa?.30:.34,D+.01+(pa?0:0),z*.215),c:V(-.6,.5,z*.7)}}}
 else if(pose==='sentado'){const o=Math.sin(t*1.5)*.02;T.cad=V(-.26,D+.085,0);T.qc=mira(1,.10,.04*no(1,.4));T.qp=mira(1,-.20+o,.10*no(1,.4));T.qh=mira(1,-.02,.55*Math.sin(t*.45)+.1);for(const s of['l','r']){const z=s==='l'?-1:1;T['p'+s]=pie(.10+.10*Math.sin(t*1.9+z),-.44,z*(.33+.03*Math.sin(t*1.4)),mira(.8,-.7,z*.3),1,.7,z*.8);T['m'+s]={p:V(.13,D+.12,z*.19),c:V(-.7,-.1,z*.8)}}}
 else{const k=Math.min(1,t/.35),a=t*4.2;T.cad=V(-.05-.2*t,D+.55*(1-k*.4)+.25*Math.sin(Math.min(Math.PI,t*3)),-F*.35*k);const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(a*.9,.6*F+a*.35,F*a*.5));T.qc=q;T.qp=eul(q,.45+.2*no(1,3),.3*no(2,2),0);T.qh=eul(T.qp,-.2,.4*no(3,3),0);
  for(const s of['l','r']){const z=s==='l'?1:-1;const lp=(x_,y_,z_)=>V(x_,y_,z_).applyQuaternion(q).add(T.cad);T['p'+s]={p:lp(z*(.20+.10*no(z+4,4)),-.62+.15*no(z+5,4),.12+.25*no(z+6,4)),q:eul(q,.5,0,0),r:V(z*.3,0,1).applyQuaternion(q)};T['m'+s]={p:lp(z*(.52+.1*no(z+7,4)),.62+.2*no(z+8,4),.25+.2*no(z+9,4)),c:V(z*.6,-.6,-.6).applyQuaternion(q)}}}
 return T}
// aplica una postura con inercia: cada parte persigue su sitio (las manos y la cabeza, algo más tarde)
function scPose(C,pose,t,dt,x={}){const T=scObjetivo(C,pose,t,x),A=C.F;if(!A||x.ya)C.F=T;else{const k=v=>1-Math.exp(-dt*v),r=pose==='cae'?22:pose==='rema'&&C.po==='rema'?26:x.pop!=null&&x.pop<1?15:8.5;A.cad.lerp(T.cad,k(r*1.1));A.qc.slerp(T.qc,k(r));A.qp.slerp(T.qp,k(r*.8));A.qh.slerp(T.qh,k(r*.7));
  for(const s of['l','r']){const p=A['p'+s],q=T['p'+s],m=A['m'+s],n=T['m'+s];p.p.lerp(q.p,k(r*1.5));p.q.slerp(q.q,k(r*1.5));p.r.lerp(q.r,k(r));m.p.lerp(n.p,k(r*.9));m.c.lerp(n.c,k(r))}}
 C.po=pose;scResuelve(C,C.F);scColeta(C,dt,x.g||v3(0,-1,0),x.vt||v3(),t);scResuelvePelo(C)}
function scResuelvePelo(C){if(C.ix.pelo1==null)return;const T=C.F;for(let k=0;k<3;k++){const i=C.ix['pelo'+(k+1)],p=C.H.padres[i],d0=k===0?v3(0,-.7,-.5):v3(0,-.95,-.2),q=scDos(d0,v3(0,0,1),C.pelo[k],v3(0,0,1).applyQuaternion(T.qh));C.gq[i].copy(q);C.hu[i].quaternion.copy(C.gq[p]).invert().multiply(q)}}
