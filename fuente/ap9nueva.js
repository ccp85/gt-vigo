// ---------- AP-9 nueva (ap9nueva.js)
// La AP-9 seguía con baches, losas de asfalto de canto, medianas, farolas y pórticos plantados en los carriles, un corte
// en Teis y el monte de A Madroa atravesado. Ahora lleva una calzada propia, horneada con
// herramientas/ap9nueva_hornear.py: una sola plataforma continua (3 carriles y arcén por sentido, ramales de un carril)
// que sale de un único campo de alturas, con marcas viales, mediana entre sentidos y biondas solo en el borde.
//  - vigo_ap9nueva.json / .bin: mallas por zona, barreras y farolas; vigo_ap9nueva.png: altura y distancia al borde.
// Al cargar cada zona, antes de que entre en el suelo del juego: lo viejo que queda debajo de la plataforma se quita, el
// terreno de los lados se trocea fino y se lleva a la altura de la autopista (talud suave hasta 0,45 u) y se cuelga de la
// zona su parte de calzada nueva, así que choques, tráfico y sombreado del asfalto funcionan como en cualquier calle.
// Si los datos no cargan, se usa la AP-9 lisa de antes (ap9liso.js). En la consola, __AP9V.
const AP9V={meta:null,img:null,bin:null,ok:false,zonas:[],ms:0,mat:null};window.__AP9V=AP9V;
AP9V.pr=Promise.all([fetch('vigo_ap9nueva.json?v=1').then(r=>r.ok?r.json():null),fetch('vigo_ap9nueva.bin?v=1').then(r=>r.ok?r.arrayBuffer():null),
 fetch('vigo_ap9nueva.png?v=1').then(r=>r.ok?r.blob():null).then(b=>b?createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}):null)
]).then(([m,b,bm])=>{if(!m||!b||!bm)return false;const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0);
 AP9V.meta=m;AP9V.bin=b;AP9V.img={w:bm.width,d:x.getImageData(0,0,bm.width,bm.height).data};c.width=c.height=1;try{bm.close()}catch(e){}return AP9V.ok=true}).catch(e=>{console.warn('ap9nueva',e);AP9V.err=String(e);return false});
// [altura de la autopista, distancia al borde (negativa dentro)] en (x,z), o null lejos de ella
const AP9V_O=[0,0];
function ap9vD(x,z){const M=AP9V.meta,T=M.px,re=T/M.tile;if(M.idx[Math.floor(x/M.tile)+','+Math.floor(z/M.tile)]===undefined)return null;
 const fx=x*re-.5,fz=z*re-.5,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,D=AP9V.img.d,W=AP9V.img.w;let h=0,d=0,s=0;
 for(let a=0;a<2;a++)for(let b=0;b<2;b++){const pi=i+a,pj=j+b,tx=Math.floor(pi/T),ty=Math.floor(pj/T),k=M.idx[tx+','+ty];if(k===undefined)continue;
  const w=(a?u:1-u)*(b?v:1-v),o=((Math.floor(k/M.cols)*T+pj-ty*T)*W+(k%M.cols)*T+pi-tx*T)*4;h+=w*(D[o]*256+D[o+1]);d+=w*D[o+2];s+=w}
 if(s<1e-6)return null;AP9V_O[0]=h/s/65535*6;AP9V_O[1]=d/s/255*.8-.1;return AP9V_O}
const AP9V_R=.45,AP9V_SU=/^(tierra|calzada|aceras|acera|verde|lineas|carril|paseo|labio|zocalo|charcos)/;
// a qué distancia por debajo de la plataforma se queda cada capa (sin pelearse entre ellas)
const ap9vCapa=n=>/^lineas/.test(n)?.0045:/^(acera|paseo)/.test(n)?.0055:/^(calzada|carril)/.test(n)?.0065:/^verde/.test(n)?.009:/^tierra/.test(n)?.012:.015;
function ap9vCaja(bb){const M=AP9V.meta,t=M.tile;for(let a=Math.floor(bb.min.x/t);a<=Math.floor(bb.max.x/t);a++)for(let b=Math.floor(bb.min.z/t);b<=Math.floor(bb.max.z/t);b++)if(M.idx[a+','+b]!==undefined)return true;return false}
// trocea los triángulos cercanos (por aristas, para que no se abran rendijas), quita los que quedan bajo la plataforma y
// lleva el resto a su altura
function ap9vMalla(o){const g=o.geometry,P0=g.attributes.position;if(!P0||!P0.count||Object.keys(g.morphAttributes).length)return 0;
 const mw=o.matrixWorld,inv=new THREE.Matrix4().copy(mw).invert(),V=new THREE.Vector3(),cap=ap9vCapa(o.name),lin=/^lineas/.test(o.name),tie=/^tierra/.test(o.name);
 const nom=Object.keys(g.attributes).filter(k=>k!=='normal'),AT=nom.map(k=>{const a=g.attributes[k],n=a.itemSize,F=new Array(a.count*n),GT=['getX','getY','getZ','getW'];for(let c=0;c<n;c++)for(let i=0;i<a.count;i++)F[i*n+c]=a[GT[c]](i);return{k,n,F}}),PO=AT[nom.indexOf('position')].F;
 const X=[],Y=[],Z=[],DD=[];const pon=i=>{V.set(PO[3*i],PO[3*i+1],PO[3*i+2]).applyMatrix4(mw);X[i]=V.x;Y[i]=V.y;Z[i]=V.z;const s=ap9vD(V.x,V.z);DD[i]=s?s[1]:9};
 for(let i=0;i<P0.count;i++)pon(i);const n0=P0.count;let nv=n0;
 const E=new Map(),cerca=(x,z)=>{const s=ap9vD(x,z);return s?s[1]:9};
 const parte=(a,b)=>{const k=a<b?a*4194304+b:b*4194304+a;let m=E.get(k);if(m!==undefined)return m;const L=Math.hypot(X[a]-X[b],Z[a]-Z[b]);m=-1;
  if(L>.07){let d=Math.min(DD[a],DD[b]);const q=Math.min(24,Math.ceil(L/.12));for(let i=1;i<q&&d>=AP9V_R;i++)d=Math.min(d,cerca(X[a]+(X[b]-X[a])*i/q,Z[a]+(Z[b]-Z[a])*i/q));
   if(d<AP9V_R&&L>(d<.06?.07:.13)){m=nv++;for(const A of AT)for(let c=0;c<A.n;c++)A.F[m*A.n+c]=(A.F[a*A.n+c]+A.F[b*A.n+c])/2;pon(m)}}
  E.set(k,m);return m};
 const ix=g.index,tot=ix?ix.count:P0.count,GR=g.groups.length?g.groups:[{start:0,count:tot,materialIndex:0}],out=[],ng=[];let quit=0;
 for(const gr of GR){const s0=out.length,fin=Math.min(tot,gr.start+gr.count);
  for(let t=gr.start;t+2<fin;t+=3){const i0=ix?ix.getX(t):t,i1=ix?ix.getX(t+1):t+1,i2=ix?ix.getX(t+2):t+2;
   // lejos de la autopista: tal cual
   if(DD[i0]>=9&&DD[i1]>=9&&DD[i2]>=9&&Math.abs(X[i0]-X[i1])+Math.abs(Z[i0]-Z[i1])<.12&&Math.abs(X[i0]-X[i2])+Math.abs(Z[i0]-Z[i2])<.12){out.push(i0,i1,i2);continue}
   const st=[ix?ix.getX(t):t,ix?ix.getX(t+1):t+1,ix?ix.getX(t+2):t+2,0];
   while(st.length){const pr=st.pop(),c=st.pop(),b=st.pop(),a=st.pop();
    const ab=pr<9?parte(a,b):-1,bc=pr<9?parte(b,c):-1,ca=pr<9?parte(c,a):-1,p=pr+1;
    if(ab<0&&bc<0&&ca<0){
     // debajo de la plataforma: fuera (las marcas viejas, también en el arcén de tierra)
     const da=DD[a],db=DD[b],dc=DD[c],mx=Math.max(da,db,dc);if(mx<-.008||(lin&&Math.min(da,db,dc)<.02)){quit++;continue}
     out.push(a,b,c);continue}
    if(ab>=0&&bc>=0&&ca>=0)st.push(a,ab,ca,p,ab,b,bc,p,ca,bc,c,p,ab,bc,ca,p);
    else if(ab>=0&&bc>=0)st.push(a,ab,c,p,ab,bc,c,p,ab,b,bc,p);else if(bc>=0&&ca>=0)st.push(b,bc,a,p,bc,ca,a,p,bc,c,ca,p);else if(ca>=0&&ab>=0)st.push(c,ca,b,p,ca,ab,b,p,ca,a,ab,p);
    else if(ab>=0)st.push(a,ab,c,p,ab,b,c,p);else if(bc>=0)st.push(b,bc,a,p,bc,c,a,p);else st.push(c,ca,b,p,ca,a,b,p)}}
  ng.push([s0,out.length-s0,gr.materialIndex])}
 let mov=0;for(let i=0;i<nv;i++){if(DD[i]>=AP9V_R)continue;const s=ap9vD(X[i],Z[i]);if(!s)continue;const d=s[1];let w=1-Math.min(1,Math.max(0,(d-.12)/(AP9V_R-.12)));w=w*w*(3-2*w);
  const y=Y[i]+(s[0]-cap-Y[i])*w-(tie?.05*w*(1-w):0);V.set(X[i],y,Z[i]).applyMatrix4(inv);PO[3*i]=V.x;PO[3*i+1]=V.y;PO[3*i+2]=V.z;mov++}
 if(!mov&&!quit)return 0;
 const g2=new THREE.BufferGeometry();for(const A of AT)g2.setAttribute(A.k,new THREE.BufferAttribute(new Float32Array(A.F),A.n));
 g2.setIndex(nv>65535?new THREE.BufferAttribute(new Uint32Array(out),1):new THREE.BufferAttribute(new Uint16Array(out),1));if(g.groups.length)for(const q of ng)g2.addGroup(...q);
 if(g.attributes.normal)g2.computeVertexNormals();g2.computeBoundingBox();g2.computeBoundingSphere();g2.name=g.name;g2.userData=g.userData;o.geometry=g2;g.dispose();delete o.userData.bbw;return mov}
function ap9vMats(){if(AP9V.mat)return AP9V.mat;const S=o=>new THREE.MeshStandardMaterial(Object.assign({side:THREE.DoubleSide},o));
 return AP9V.mat={hor:S({color:0xc4bfb4,roughness:.92}),bio:S({color:0xb4bbc1,roughness:.38,metalness:.55}),pos:S({color:0x868e95,roughness:.5,metalness:.4}),luz:S({color:0xfff4d6,emissive:0xffd88a,emissiveIntensity:1.1})}}
// mediana de hormigón (M) y bionda (B) de la zona, y farolas dobles en la mediana
function ap9vBarreras(root,B){const Q={hor:[],bio:[],pos:[],luz:[]},LT=!!window.LITE;
 const cinta=(m,p,q)=>{const a=Q[m];for(let k=0;k<p.length-1;k++)a.push(...p[k],...p[k+1],...q[k+1],...p[k],...q[k+1],...q[k])};
 const caja=(m,x,y,z,w,h,d,r)=>{const g=new THREE.BoxGeometry(w,h,d).toNonIndexed();g.rotateY(r);g.translate(x,y+h/2,z);const p=g.attributes.position.array;for(let i=0;i<p.length;i++)Q[m].push(p[i])};
 for(const b of B.b){const P=[];for(let i=1;i+2<b.length;i+=3)P.push([b[i],b[i+1],b[i+2]]);
  const N=P.map((_,i)=>{const a=P[Math.max(0,i-1)],c=P[Math.min(P.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2])||1;return[-(c[2]-a[2])/l,(c[0]-a[0])/l]});
  const L=(o,h)=>P.map((p,i)=>[p[0]+N[i][0]*o,p[1]+h,p[2]+N[i][1]*o]);
  if(b[0]==='M'){for(const s of[1,-1]){cinta('hor',L(s*.0065,-.004),L(s*.0045,.005));cinta('hor',L(s*.0045,.005),L(s*.0022,.0165))}cinta('hor',L(.0022,.0165),L(-.0022,.0165));
   for(const e of[0,P.length-1]){const p=P[e],n=N[e];Q.hor.push(p[0]+n[0]*.0065,p[1]-.004,p[2]+n[1]*.0065,p[0]-n[0]*.0065,p[1]-.004,p[2]-n[1]*.0065,p[0],p[1]+.0165,p[2])}}
  else{cinta('bio',L(0,.0068),L(.0012,.0098));cinta('bio',L(.0012,.0098),L(0,.0128));for(let i=0;i<P.length-1;i+=LT?3:1)caja('pos',P[i][0],P[i][1]-.006,P[i][2],.0018,.0186,.0018,0)}}
 for(const[x,y,z,a]of B.f){const c=Math.cos(a),s=Math.sin(a);caja('pos',x,y,z,.0032,.15,.0032,0);caja('hor',x,y,z,.009,.0175,.009,-a);for(const k of[1,-1]){caja('pos',x+c*k*.018,y+.148,z+s*k*.018,.036,.002,.002,-a);caja('luz',x+c*k*.036,y+.1465,z+s*k*.036,.016,.003,.008,-a)}}
 const M=ap9vMats();for(const k in Q){if(!Q[k].length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Q[k],3));g.computeVertexNormals();const m=new THREE.Mesh(g,M[k]);m.name='ap9v_'+k;root.add(m)}}
async function ap9vZona(root){const ok=await Promise.race([AP9V.pr,new Promise(r=>setTimeout(()=>r(false),15000))]);if(!ok)return false;const M=AP9V.meta,id=root.name,t0=performance.now();
 ap9vMapa();root.updateMatrixWorld(true);const BB=new THREE.Box3(),L=[],mt={};let n=0;
 root.traverse(o=>{if(!o.isMesh)return;if(!o.isInstancedMesh){const k=/^(calzada|lineas|verde)/.exec(o.name);if(k&&!Array.isArray(o.material)){(mt[k[1]]=mt[k[1]]||[]).push(o)}}
  if(o.isInstancedMesh||!AP9V_SU.test(o.name)||/puente/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();BB.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(ap9vCaja(BB))L.push(o)});
 let tc=performance.now();for(const o of L){const tq=performance.now();try{n+=ap9vMalla(o)}catch(e){console.warn('ap9nueva',o.name,e);AP9V.err=o.name+' '+e}AP9V.cpu=(AP9V.cpu||0)+performance.now()-tq;if(performance.now()-tc>12){await new Promise(r=>setTimeout(r));tc=performance.now()}}
 // árboles, farolas y piezas: siguen al terreno; los que caen en la plataforma se quitan
 const V=new THREE.Vector3(),M4=new THREE.Matrix4(),inv=new THREE.Matrix4(),Z0=new THREE.Matrix4().makeScale(0,0,0);let fu=0;
 root.traverse(o=>{if(!o.isInstancedMesh||!o.count)return;inv.copy(o.matrixWorld).invert();let k=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);const s=ap9vD(V.x,V.z);if(!s||s[1]>=AP9V_R)continue;const h=s[0],d=s[1];
   if(d<.025){if(Math.abs(V.y-h)<.45){o.setMatrixAt(i,Z0);k++;fu++}continue}
   let w=1-Math.min(1,Math.max(0,(d-.12)/(AP9V_R-.12)));w=w*w*(3-2*w);V.y+=(h-.01-V.y)*w;V.applyMatrix4(inv);M4.setPosition(V);o.setMatrixAt(i,M4);k++}
  if(k){o.instanceMatrix.needsUpdate=true;if(o.boundingSphere)o.computeBoundingSphere();if(o.boundingBox)o.computeBoundingBox()}});
 // hierba agostada junto a la autopista, como antes
 let vs=null;if(AP9L.meta&&AP9L.img)for(const o of mt.verde||[])try{if(ap9lCaja(BB.copy(o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox)).applyMatrix4(o.matrixWorld)))ap9lSeca(o)}catch(e){console.warn('ap9nueva seca',e)}
 // la parte de calzada, marcas y arcén de esta zona
 const nor=mt.calzada&&!!mt.calzada[0].geometry.attributes.normal;
 for(const[z,nom,of,nv,ni]of M.mallas){if(z!==id)continue;const base=mt[nom]&&mt[nom][0];let m;
  if(base){m=base.material;if(nom==='verde'){m=m.clone();if(m.color)m.color.lerp(AP9L_SECO,.62)}}
  else m=new THREE.MeshStandardMaterial({color:nom==='calzada'?0x54565b:nom==='lineas'?0xd9d7cf:0xa1ad77,roughness:.9});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(AP9V.bin,of,nv*3).slice(),3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(AP9V.bin,of+nv*12,ni).slice(),1));
  if(base&&base.geometry.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(nv*2),2));if(base&&base.geometry.attributes.color)g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*3).fill(1),3));
  g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.name=nom+'_ap9n';o.userData.ap9n=1;root.add(o)}
 if(M.bar[id])ap9vBarreras(root,M.bar[id]);
 // los parches de costura entre calzadas de zonas vecinas no hacen falta en la plataforma
 try{if(COS.pts&&!COS.ap9v){COS.ap9v=1;COS.pts.forEach((p,k)=>{const s=ap9vD(p[0],p[1]);if(s&&s[1]<.05){COS.hecho[2*k]=0;COS.hecho[2*k+1]=0;p[2]=p[3]=0}})}}catch(e){}
 AP9V.ms+=performance.now()-t0;AP9V.zonas.push(id+':'+n+'/'+fu);root.updateMatrixWorld(true);return true}
// en el mapa del juego, la plataforma es calzada (también en A Madroa, donde no había nada)
function ap9vMapa(){if(AP9V.map||!MAPA||!MI)return;AP9V.map=1;const M=AP9V.meta;for(const k in M.idx){const[a,b]=k.split(',').map(Number),r=MAPA.res,t=M.tile;
  for(let j=Math.ceil((b*t-MAPA.oy)*r);j<((b+1)*t-MAPA.oy)*r;j++)for(let i=Math.ceil((a*t-MAPA.ox)*r);i<((a+1)*t-MAPA.ox)*r;i++){if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const s=ap9vD(MAPA.ox+i/r,MAPA.oy+j/r);if(!s||s[1]>-.005)continue;const o=(j*MAPA.w+i)*4,T=Math.round(MI[o]/40);
   if(T===1||T===2||T===5){MI[o]=80;MI[o+1]=Math.max(0,Math.min(255,Math.round(s[0]/MAPA.zmax*255)));MI[o+2]=0}}}}
// ---------- fin de ap9nueva.js
