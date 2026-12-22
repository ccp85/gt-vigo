// ---------- Monterreal: costa de rocas, césped y mar bravo (monterrealroca.js) ----------
// Zona B2 (Monterreal), con las fotos del usuario como referencia: fuera de la muralla, entre ella y el mar, ya no hay
// ladera de tierra beige, muro vertical de sillería ni bloques cúbicos («roca» del glb), sino lo que hay de verdad:
// · Ladera de césped y prado con manchas de tojo y brezo, y lanchas de granito asomando entre la hierba.
// · Orilla de granito: losas inclinadas hacia el mar y bolos redondeados, gris dorado con líquenes ocres y blancos,
//   más oscuros y mojados junto al agua; escollos sueltos que salen del agua mar adentro, más en la cara al océano
//   (oeste y norte) que en la del porto.
// · Mar bravo: rompientes contra la costa (las olas de edit_olas.py, ahora también en Monterreal, más fuertes), espuma
//   que sube y baja alrededor de las rocas del agua y golpes de mar que revientan en blanco contra las de fuera.
// El paseo perimetral, los miradores y los bolos de baiona.js se quedan; las rocas no se ponen sobre la senda.
// Con ?mrroca=0 (o window.__MRR_OFF) no se pone nada; estado en window.__MRR.
const MRR={root:null,off:/[?&]mrroca=0/.test(location.search)||!!window.__MRR_OFF};window.__MRR=MRR;
function mrrChk(){if(MRR.off||!MAPA||!MI)return;const B=window.__BYN;if(!B||!B.monterreal||!B.datos)return;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='baiona'&&q.root.parent);if(z&&MRR.root===z.root&&MRR.repasa){const t=performance.now();if(t-(MRR.tr||0)>3000){MRR.tr=t;try{MRR.repasa()}catch(e){}}}if(!z||MRR.root===z.root)return;const r=z.root;MRR.root=r;
 setTimeout(()=>{if(!r.parent)return;try{mrrCrea(r,B.datos.monterreal)}catch(e){console.warn('monterreal rocas',e);MRR.err=String(e)+' '+String(e.stack).slice(0,600)}},2500)}
function mrrCrea(root,MD){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='monterreal_rocas';
 let rs=4711;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const hh=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295};
 const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);return(hh(i,j)*(1-u)+hh(i+1,j)*u)*(1-v)+(hh(i,j+1)*(1-u)+hh(i+1,j+1)*u)*v};
 const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.3+7,z*2.3+3)*.3+vn(x*5.1+1,z*5.1+9)*.15;
 // ---------- 1) rejilla de la zona: agua, muralla y distancia al mar ----------
 const X0=-53.4,Z0=163.0,X1=-42.6,Z1=171.8,st=.02,W=Math.round((X1-X0)/st),H=Math.round((Z1-Z0)/st),N=W*H;
 const AG=new Uint8Array(N),MU=new Uint8Array(N);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const c=cell(X0+(i+.5)*st,Z0+(j+.5)*st);AG[j*W+i]=c.t<=0?1:0}
 const marca=(x,z,r)=>{const i0=Math.floor((x-r-X0)/st),i1=Math.ceil((x+r-X0)/st),j0=Math.floor((z-r-Z0)/st),j1=Math.ceil((z+r-Z0)/st);
  for(let j=Math.max(0,j0);j<=Math.min(H-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(W-1,i1);i++)MU[j*W+i]=1};
 for(const a of MD.almenas)marca(a[0],a[1],.035);for(const g of MD.garitas||[])marca(g[0],g[1],.06);
 for(const k in MD.torres){const t=MD.torres[k];marca(t[0],t[1],.1)}
 // la boca sur de la muralla (hacia la villa) se cierra para que lo de dentro no cuente como costa
 for(let k=0;k<=60;k++){const t=k/60;marca(-49.35+t*2.9,170.9+t*.25,.03)}
 // distancia al agua por tierra, sin cruzar la muralla (hasta ~1,4 unidades), y del agua a la tierra (escollos)
 const DT=new Float32Array(N).fill(1e9),DW=new Float32Array(N).fill(1e9),q=new Int32Array(N*2);
 const bfs=(D,ini,pasa,max)=>{let a=0,b=0;for(let k=0;k<N;k++)if(ini(k)){D[k]=0;q[b++]=k}
  // Dijkstra aproximado en dos pasadas (chaflán) sobre la cola de arranque
  const R2=Math.SQRT2;for(let it=0;it<2;it++){for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!pasa(k))continue;let d=D[k];
    if(i>0)d=Math.min(d,D[k-1]+1);if(j>0){d=Math.min(d,D[k-W]+1);if(i>0)d=Math.min(d,D[k-W-1]+R2);if(i<W-1)d=Math.min(d,D[k-W+1]+R2)}D[k]=d}
   for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const k=j*W+i;if(!pasa(k))continue;let d=D[k];
    if(i<W-1)d=Math.min(d,D[k+1]+1);if(j<H-1){d=Math.min(d,D[k+W]+1);if(i<W-1)d=Math.min(d,D[k+W+1]+R2);if(i>0)d=Math.min(d,D[k+W-1]+R2)}D[k]=d}}
  for(let k=0;k<N;k++)D[k]=D[k]*st>max?1e9:D[k]*st};
 bfs(DT,k=>AG[k],k=>!AG[k]&&!MU[k],1.4);bfs(DW,k=>!AG[k],k=>AG[k],.6);
 const id=(x,z)=>{const i=Math.floor((x-X0)/st),j=Math.floor((z-Z0)/st);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
 // cara al océano (oeste y norte): 1; la boca del porto, hacia el este, menos
 const expo=(x,z)=>1-.75*Math.min(1,Math.max(0,(x+46.6)/1.4))*Math.min(1,Math.max(0,(z-166.6)/1.2));
 const dentroZona=(x,z)=>!(x>-45.7&&z>168.7)&&z<171.35;
 const banda=(x,z)=>{const k=id(x,z);return k>=0&&!AG[k]&&DT[k]<1e8&&dentroZona(x,z)};
 // ancho de la orilla de roca: más en la cara al océano, irregular
 const anchoRoca=(x,z)=>(.1+.22*expo(x,z))*(.55+.9*fbm(x*3.1,z*3.1));
 const esRoca=(x,z)=>{const k=id(x,z);if(k<0)return 0;const d=DT[k];if(d>1e8)return 0;const w=anchoRoca(x,z);
  const r1=1-Math.min(1,Math.max(0,(d-w)/.05));                                // orilla
  const r2=Math.min(1,Math.max(0,(fbm(x*7+20,z*7+40)-.66)/.06))*(d<.9?1:0);  // lanchas entre la hierba
  return Math.max(r1,r2*.95)};
 // senda: no poner rocas encima
 const SEN=[];for(const s of MD.senda)for(let i=0;i<s.length;i+=3)SEN.push(s[i],s[i+2]);
 const SG=new Uint8Array(N);for(let p=0;p<SEN.length;p+=2){const x=SEN[p],z=SEN[p+1];const i0=Math.floor((x-.05-X0)/st),j0=Math.floor((z-.05-Z0)/st);
  for(let j=j0;j<=j0+5;j++)for(let i=i0;i<=i0+5;i++)if(i>=0&&j>=0&&i<W&&j<H)SG[j*W+i]=1}
 for(const m of MD.miradores||[]){const k0=id(m[1],m[2]);if(k0>=0){const i0=k0%W,j0=(k0/W)|0;for(let j=j0-6;j<=j0+6;j++)for(let i=i0-6;i<=i0+6;i++)if(i>=0&&j>=0&&i<W&&j<H)SG[j*W+i]=1}}
 // nivel del mar junto a Monterreal
 let WY=MARG?MARG.position.y:-.036;{const L=[];root.traverse(o=>{if(o.isMesh&&WATERS.includes(o.material))L.push(o)});
  const rc=new THREE.Raycaster(new THREE.Vector3(-51.6,3,165.5),new THREE.Vector3(0,-1,0),0,10);const h=L.length?rc.intersectObjects(L,false)[0]:null;if(h)WY=h.point.y}
 MRR.WY=WY;const suelo=(x,z)=>{try{const y=sueloRap(x,z);if(y!=null&&isFinite(y))return y}catch(e){}return WY};
 // ---------- 2) esconder lo de antes: bloques «roca», muro vertical y piel de sillería de la cara al mar ----------
 const costaMuro=(x,z)=>{if(!dentroZona(x,z)||expo(x,z)<.3)return false;const k=id(x,z);if(k<0)return false;
  return AG[k]?DW[k]<.4:(DT[k]<.3)};
 let esc=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 const esconde=(o,f)=>{o.updateMatrixWorld(true);const g=o.geometry,p=g.attributes.position;if(!p)return;const ix=g.index,n=ix?ix.count:p.count,mw=o.matrixWorld;
  if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(mw);if(bb.max.x<X0||bb.min.x>X1||bb.max.z<Z0||bb.min.z>Z1)return;let cam=0;
  for(let t=0;t<n;t+=3){const i0=ix?ix.getX(t):t,i1=ix?ix.getX(t+1):t+1,i2=ix?ix.getX(t+2):t+2;a.fromBufferAttribute(p,i0).applyMatrix4(mw);b.fromBufferAttribute(p,i1).applyMatrix4(mw);c.fromBufferAttribute(p,i2).applyMatrix4(mw);
   const cx=(a.x+b.x+c.x)/3,cz=(a.z+b.z+c.z)/3;if(cx<X0||cx>X1||cz<Z0||cz>Z1||!f(cx,cz,a,b,c))continue;
   if(ix){ix.setX(t+1,i0);ix.setX(t+2,i0)}else{p.setXYZ(t+1,p.getX(t),p.getY(t),p.getZ(t));p.setXYZ(t+2,p.getX(t),p.getY(t),p.getZ(t))}cam++}
  if(cam){if(ix)ix.needsUpdate=true;else p.needsUpdate=true;esc+=cam}o.userData.mrrG=g};
 const SUELOS=/^(tierra|verde|verde_paseo|labio|zocalo)$/;const ov=[];
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G)return;const nm=o.name||'';
  if(SUELOS.test(nm))ov.push(o)});
 // los cubos («roca» del glb) y el muro vertical al mar; se repasa cada poco por si la zona rehace sus mallas
 const repasa=()=>{root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||o.userData.mrrG===o.geometry)return;const nm=o.name||'';
  if(nm==='roca')esconde(o,(x,z)=>dentroZona(x,z)||x<-45);
  else if(/^(muro_costa|faldon|sillar_peiraos_baiona)$/.test(nm))esconde(o,costaMuro)});MRR.esc=esc};
 // los bloques cúbicos de escollera genérica (puerto_extras) que caían en la costa de Monterreal
 const bloques=()=>{const m=new THREE.Matrix4(),p=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.name!=='puerto'||!o.parent||o.parent.name!=='puerto_extras'||o.userData.mrrN===o.count)return;
  o.updateMatrixWorld(true);let k=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);if(p.x>X0&&p.x<X1&&p.z>Z0&&p.z<Z1&&dentroZona(p.x,p.z)){o.setMatrixAt(i,Z);k++}}
  if(k){o.instanceMatrix.needsUpdate=true;MRR.bloques=(MRR.bloques||0)+k}o.userData.mrrN=o.count})};
 const repasa0=repasa;const repasa2=()=>{repasa0();bloques()};repasa2();MRR.repasa=repasa2;
 // donde estaba el muro vertical queda mar: una lámina color agua somera, por debajo del suelo, para que no se vea el fondo azul
 {const mw=new THREE.MeshStandardMaterial({color:0x6aa8ad,roughness:.25,metalness:.1});if(mw){const pos=[],e=st*2;for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2){const x=X0+i*st,z=Z0+j*st,k=j*W+i;if((AG[k]?DW[k]>.08:DT[k]>.6)||!dentroZona(x,z)||expo(x,z)<.3)continue;
   pos.push(x,WY-.0008,z, x,WY-.0008,z+e, x+e,WY-.0008,z, x+e,WY-.0008,z, x,WY-.0008,z+e, x+e,WY-.0008,z+e)}
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const nr=new Float32Array(pos.length);for(let i=1;i<nr.length;i+=3)nr[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(nr,3));
   const me=new THREE.Mesh(g,mw);me.name='mar_relleno_monterreal';me.receiveShadow=false;G.add(me);MRR.relleno=pos.length/18}}}
 // ---------- 3) suelo nuevo: césped, prado, tojo y granito sobre los propios triángulos ----------
 const C=h=>{const k=new THREE.Color(h);return[k.r,k.g,k.b]};
 const CES=[C(0x5f8a3c),C(0x6e9744),C(0x7e9e4c),C(0x587f37)],PRA=C(0x93a45a),TOJ=C(0x48612f),BRE=C(0x7c6a52),
  GR1=C(0xa09b92),GR2=C(0xb7ae9d),GR3=C(0x88837b),LIQ=C(0xb39c66),MOJ=C(0x58544e),FLO=C(0xd9c444);
 const colSuelo=(x,z)=>{const r=esRoca(x,z),k=id(x,z),d=k>=0?DT[k]:1;
  const n=fbm(x*9,z*9),n2=fbm(x*23+5,z*23+2);
  // hierba: césped verde en lo alto, prado más amarillento y tojo oscuro hacia la orilla
  let g=CES[Math.min(3,(n*4)|0)].slice();const pr=Math.min(1,Math.max(0,(.42-d)/.3))*(.5+.5*n2);for(let i=0;i<3;i++)g[i]+=(PRA[i]-g[i])*pr*.7;
  const to=Math.max(0,(fbm(x*14+3,z*14+8)-.6)/.15);if(to>0){const m=Math.min(1,to)*.85,s=n2>.55?BRE:TOJ;for(let i=0;i<3;i++)g[i]+=(s[i]-g[i])*m}
  if(hh(Math.floor(x*160),Math.floor(z*160))>.985)g=FLO.slice();                                  // flores de tojo
  // granito: gris dorado con líquenes ocres; mojado y oscuro junto al agua
  const gt=n2<.33?GR3:n2<.7?GR1:GR2,rr=gt.slice();const lq=Math.max(0,(fbm(x*31,z*31)-.55)/.2)*Math.min(1,d/.05);for(let i=0;i<3;i++)rr[i]+=(LIQ[i]-rr[i])*Math.min(.7,lq);
  const mj=1-Math.min(1,d/.035);for(let i=0;i<3;i++)rr[i]+=(MOJ[i]-rr[i])*mj*.8;
  return[g[0]+(rr[0]-g[0])*r,g[1]+(rr[1]-g[1])*r,g[2]+(rr[2]-g[2])*r]};
 {const pos=[],col=[],uv=[],TMAX=LT?.09:.045,ALZA=.0012;
  const emite=(A,B,Cc,lv)=>{const l=Math.max(A.distanceTo(B),B.distanceTo(Cc),Cc.distanceTo(A));
   if(l>TMAX&&lv<7){const ab=A.clone().lerp(B,.5),bc=B.clone().lerp(Cc,.5),ca=Cc.clone().lerp(A,.5);emite(A,ab,ca,lv+1);emite(ab,B,bc,lv+1);emite(ca,bc,Cc,lv+1);emite(ab,bc,ca,lv+1);return}
   for(const v of[A,B,Cc]){const cs=colSuelo(v.x,v.z);pos.push(v.x,v.y+ALZA,v.z);col.push(cs[0],cs[1],cs[2]);uv.push(v.x*22,v.z*22)}};
  for(const o of ov){o.updateMatrixWorld(true);const g=o.geometry,p=g.attributes.position;if(!p)continue;const ix=g.index,n=ix?ix.count:p.count,mw=o.matrixWorld;
   if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(mw);if(bb.max.x<X0||bb.min.x>X1||bb.max.z<Z0||bb.min.z>Z1)continue;
   for(let t=0;t<n;t+=3){const i0=ix?ix.getX(t):t,i1=ix?ix.getX(t+1):t+1,i2=ix?ix.getX(t+2):t+2;if(i1===i0&&i2===i0)continue;
    a.fromBufferAttribute(p,i0).applyMatrix4(mw);b.fromBufferAttribute(p,i1).applyMatrix4(mw);c.fromBufferAttribute(p,i2).applyMatrix4(mw);
    const cx=(a.x+b.x+c.x)/3,cz=(a.z+b.z+c.z)/3;if(!banda(cx,cz))continue;
    // solo lo que mira hacia arriba (no las paredes verticales)
    const ny=Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)),nl=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a)).length();if(nl>0&&ny/nl<.35)continue;
    emite(a.clone(),b.clone(),c.clone(),0)}}
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
   const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));
   // grano: briznas y motas en gris neutro (multiplica el color de cada vértice)
   const TX=LT?128:256,cv=document.createElement('canvas');cv.width=cv.height=TX;const x2=cv.getContext('2d');x2.fillStyle='#e6e6e6';x2.fillRect(0,0,TX,TX);
   for(let k=0;k<(LT?500:2200);k++){const v=170+(rn()*85)|0;x2.strokeStyle=`rgba(${v},${v},${v},.55)`;x2.lineWidth=1;const x=rn()*TX,y=rn()*TX;x2.beginPath();x2.moveTo(x,y);x2.lineTo(x+(rn()-.5)*3,y-2-rn()*4);x2.stroke()}
   for(let k=0;k<(LT?200:800);k++){const v=(rn()<.5?140:255);x2.fillStyle=`rgba(${v},${v},${v},.35)`;x2.fillRect(rn()*TX,rn()*TX,1+rn()*2,1+rn()*2)}
   const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
   const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
   mm.name='suelo_monterreal';mm.receiveShadow=true;G.add(mm);MRR.suelo=pos.length/9}}
 // ---------- 4) rocas de granito: losas inclinadas, bolos y escollos ----------
 const PROTO=[];{const det=LT?0:1;for(let k=0;k<6;k++){let g=new THREE.IcosahedronGeometry(1,det);g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.deleteAttribute('normal');
  const p=g.attributes.position,sx=1+k*.37,sz=2+k*.71,cache=new Map();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),key=Math.round(x*1e3)+','+Math.round(y*1e3)+','+Math.round(z*1e3);let f=cache.get(key);
   if(f===undefined){f=.72+.5*vn(x*1.7+sx,z*1.7+sz)+.18*vn(y*2.4+sz,x*2.4+sx);if(y>.2)f*=k%2?1:.92;cache.set(key,f)}
   // la parte de arriba se aplana un poco (losas gastadas) y la de abajo se ensancha
   p.setXYZ(i,x*f*(y<0?1.08:1),y*f*(y>0?.8:1),z*f*(y<0?1.08:1))}
  PROTO.push(g)}}
 const rpos=[],rcol=[],rocas=[],up=new THREE.Vector3(0,1,0),m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),eu=new THREE.Euler(),sc=new THREE.Vector3(),tr=new THREE.Vector3(),vv=new THREE.Vector3(),nv=new THREE.Vector3();
 // dirección hacia el mar (gradiente de la distancia al agua)
 const haciaMar=(x,z)=>{const e=.04,f=(x,z)=>{const k=id(x,z);if(k<0)return 0;return AG[k]?-DW[k]:DT[k]>1e8?1.5:DT[k]};const gx=f(x+e,z)-f(x-e,z),gz=f(x,z+e)-f(x,z-e),l=Math.hypot(gx,gz)||1;return[-gx/l,-gz/l]};
 const pon=(x,z,s,enAgua)=>{const k=id(x,z);if(k<0||SG[k])return;const[mx,mz]=haciaMar(x,z),gy=enAgua?WY:suelo(x,z);
  const losa=!enAgua&&rn()<.55,sx=s*(losa?1.4+rn()*.8:.8+rn()*.5),sz=s*(losa?.9+rn()*.6:.7+rn()*.5),sy=s*(losa?.28+rn()*.2:.45+rn()*.35)*(enAgua?1.2:1);
  const ang=Math.atan2(mz,mx)+(rn()-.5)*.9,tilt=losa?.25+rn()*.35:rn()*.3;
  // inclinada hacia el mar, como las lanchas de granito de las fotos
  eu.set(0,-ang,0);qq.setFromEuler(eu);const qt=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(-mz,0,mx).normalize(),-tilt);qq.premultiply(qt);
  const y=enAgua?WY-sy*(.35+rn()*.4):gy-sy*(.3+rn()*.25);sc.set(sx,sy,sz);tr.set(x,y,z);m4.compose(tr,qq,sc);
  const g=PROTO[(rn()*PROTO.length)|0],p=g.attributes.position;const base=rn(),liq=rn();
  for(let i=0;i<p.count;i+=3){
   // color por cara: granito gris dorado, líquenes en lo alto, mojado y oscuro abajo
   let cy=0;const vs=[];for(let t=0;t<3;t++){vv.fromBufferAttribute(p,i+t).applyMatrix4(m4);vs.push(vv.x,vv.y,vv.z);cy+=vv.y}cy/=3;
   const fx=vs[0],fz=vs[2];const n=fbm(fx*40,fz*40);let cc=(base<.35?GR3:base<.75?GR1:GR2).slice();
   for(let t=0;t<3;t++)cc[t]*=.86+.28*n;
   const alto=(cy-WY)/.02;if(alto>.6&&(fbm(fx*60+3,fz*60)>.58||liq<.25)){const l=liq<.12?[.86,.84,.78]:LIQ;for(let t=0;t<3;t++)cc[t]+=(l[t]-cc[t])*.55}
   const mo=1-Math.min(1,Math.max(0,alto/1.1));for(let t=0;t<3;t++)cc[t]+=(MOJ[t]-cc[t])*mo*.85;
   if(alto<.35){cc[0]*=.92;cc[1]*=1.0;cc[2]*=.9}                                                  // verdín junto al agua
   for(let t=0;t<3;t++){rpos.push(vs[t*3],vs[t*3+1],vs[t*3+2]);rcol.push(cc[0],cc[1],cc[2])}}
  rocas.push([x,z,s,enAgua?1:0,mx,mz,y+sy])};
 {const NT=LT?2500:9000;let n=0;
  // en tierra: orilla de roca y lanchas sueltas
  for(let t=0;t<NT*4&&n<NT;t++){const x=X0+rn()*(X1-X0),z=Z0+rn()*(Z1-Z0);if(!banda(x,z))continue;const r=esRoca(x,z);if(r<.5||rn()>r)continue;
   const k=id(x,z),d=DT[k],e=expo(x,z);if(rn()>(.35+.65*e)*(d<.06?1:.55))continue;
   const s=(.012+rn()*rn()*.05)*(d<.08?1.25:.8)*(.7+.5*e);pon(x,z,s,false);n++}
  // en el agua: escollos que salen del mar (más en la cara al océano)
  const NA=LT?500:1800;let m=0;for(let t=0;t<NA*8&&m<NA;t++){const x=X0+rn()*(X1-X0),z=Z0+rn()*(Z1-Z0),k=id(x,z);if(k<0||!AG[k]||!dentroZona(x,z))continue;
   const d=DW[k],e=expo(x,z);if(d>1e8)continue;const lim=(.06+.22*e)*(.5+fbm(x*4,z*4));if(d>lim||rn()>1-d/lim*.7)continue;
   pon(x,z,(.012+rn()*rn()*.045)*(.6+.6*e)*(1.1-d/lim*.5),true);m++}
  MRR.rocas=n;MRR.escollos=m}
 if(rpos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rpos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(rcol,3));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true}));mm.name='rocas_monterreal';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm)}
 // ---------- 5) espuma alrededor de las rocas del agua (sube y baja con el oleaje) ----------
 const RA=rocas.filter(r=>r[3]||(id(r[0],r[1])>=0&&DT[id(r[0],r[1])]<.03));
 if(RA.length){const TX=128,cv=document.createElement('canvas');cv.width=cv.height=TX;const x2=cv.getContext('2d');
  for(let k=0;k<420;k++){const an=rn()*6.283,rr=TX*(.18+rn()*.3),x=TX/2+Math.cos(an)*rr,y=TX/2+Math.sin(an)*rr,s=2+rn()*7;const gr=x2.createRadialGradient(x,y,0,x,y,s);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x2.fillStyle=gr;x2.fillRect(x-s,y-s,2*s,2*s)}
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const pos=[],uv=[],fa=[];for(const r of RA){const s=r[2]*(2.4+rn()*1.2),an=rn()*6.283,ph=rn()*6.283,ca=Math.cos(an)*s,sa=Math.sin(an)*s,y=WY+.0015;
   const P4=[[-ca+sa,-sa-ca],[ca+sa,sa-ca],[ca-sa,sa+ca],[-ca-sa,-sa+ca]];for(const t of[0,1,2,0,2,3]){pos.push(r[0]+P4[t][0],y,r[1]+P4[t][1]);uv.push(t===0||t===3?0:1,t<2?0:1);fa.push(ph)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('fase',new THREE.Float32BufferAttribute(fa,1));
  const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  m.onBeforeCompile=sh=>{sh.uniforms.uT=UW.uT;sh.vertexShader='attribute float fase;varying float vFa;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFa=fase;');
   sh.fragmentShader='uniform float uT;varying float vFa;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float w=.5+.5*sin(uT*1.35+vFa);diffuseColor.a*=.25+.95*w*w;}')};
  m.customProgramCacheKey=()=>'mrrespuma';const me=new THREE.Mesh(g,m);me.name='espuma_monterreal';me.renderOrder=2;G.add(me)}
 // ---------- 6) golpes de mar contra las rocas de fuera ----------
 {const sitios=rocas.filter(r=>r[3]&&expo(r[0],r[1])>.7&&r[2]>.022);for(let i=sitios.length-1;i>0;i--){const j=(rn()*(i+1))|0;[sitios[i],sitios[j]]=[sitios[j],sitios[i]]}
  const S=sitios.slice(0,LT?18:60),NB=LT?6:14;
  if(S.length){const geo=new THREE.IcosahedronGeometry(1,LT?0:1),mat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xdfe8ee,emissiveIntensity:.35,roughness:1,transparent:true,opacity:.7,depthWrite:false});
   const im=new THREE.InstancedMesh(geo,mat,S.length*NB);im.name='golpes_mar_monterreal';im.frustumCulled=false;im.castShadow=false;im.renderOrder=3;
   const B=[];for(const s of S){const per=5+rn()*6,ph=rn()*per;for(let k=0;k<NB;k++)B.push({s,per,ph,vx:(rn()-.5)*.05-s[4]*.03,vz:(rn()-.5)*.05-s[5]*.03,vy:.09+rn()*.12,r:s[2]*(.1+rn()*.2),d:rn()*.25})}
   const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sc=new THREE.Vector3(),T=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);let ult=0;
   im.onBeforeRender=(r,sc2,ca)=>{const now=performance.now()/1000;if(now-ult<.03)return;ult=now;
    const lejos=Math.hypot(ca.position.x+48.5,ca.position.z-167)>14||window.__BAJO;
    for(let i=0;i<B.length;i++){const b=B[i];if(lejos){im.setMatrixAt(i,Z);continue}const t=((now+b.ph)%b.per)-b.d;
     if(t<0||t>1.8){im.setMatrixAt(i,Z);continue}const g=.16,x=b.s[0]+b.vx*t,z=b.s[1]+b.vz*t,y=b.s[6]-.004+b.vy*t-g*t*t*.5;
     const f=Math.sin(Math.min(1,t/1.8)*Math.PI),rr=b.r*(.6+t*.9)*f;if(y<WY-.01||rr<=0){im.setMatrixAt(i,Z);continue}
     T.set(x,y,z);Sc.set(rr,rr*.8,rr);M.compose(T,Q,Sc);im.setMatrixAt(i,M)}
    im.instanceMatrix.needsUpdate=true};
   for(let i=0;i<B.length;i++)im.setMatrixAt(i,Z);G.add(im);MRR.golpes=S.length}}
 root.add(G);MRR.G=G;MRR.esc=esc;setTimeout(MRR.repasa,4000);MRR.ms=Math.round(performance.now()-t0)}
// ---------- fin de monterrealroca.js
