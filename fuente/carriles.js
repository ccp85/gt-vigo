// ---------- Carriles de verdad en el centro (carriles.js)
// Las líneas del centro se pintan con los carriles reales (herramientas/carriles_hornear.py y lineas_hornear.mjs). Aquí:
//  1) el tráfico va por el centro de esos carriles y no a una distancia fija del eje; cada coche elige carril y lo mantiene, y los
//     Vitrasa van por el carril bus (vigo_carriles.json);
//  2) baldosa de botones en la acera, delante de cada paso de cebra (vigo_vados.json).
// ?carriles=0 o window.__CRR_OFF=true lo quitan; estado en window.__CRR.
const CRR={J:null,V:null,m:null,n:0};window.__CRR=CRR;try{if(new URLSearchParams(location.search).get('carriles')==='0')window.__CRR_OFF=true}catch(e){}
if(!window.__CRR_OFF){fetch('vigo_carriles.json').then(r=>r.ok?r.json():null).then(j=>{CRR.J=j}).catch(e=>console.warn('carriles',e));fetch('vigo_vados.json').then(r=>r.ok?r.json():null).then(j=>{CRR.V=j}).catch(e=>console.warn('vados',e))}
// distancia del coche al eje de su calle, hacia su derecha
function crrFijo(c){const g=c.r.c==='m'?.02:.04;if(!CRR.J||c.r._i==null)return g;const T=CRR.J[c.r._i];if(!T)return g;let k=0;while(k<T.length-1&&T[k+1][0]<=c.s)k++;const L=T[k][c.dir<0?2:1];if(!L||!L.length)return g;
 let q=null;if(c.bus)q=L.find(l=>l[1])||L[c.dir<0?0:L.length-1];else{const N=L.filter(l=>!l[1]);if(!N.length)return g;if(c._cr==null)c._cr=Math.random();q=N[Math.min(N.length-1,Math.floor(c._cr*N.length))]}
 return c.dir<0?-q[0]:q[0]}
function crrOff(c,dt){const t=crrFijo(c);if(c._co==null||c.z==null||!dt)c._co=t;else c._co+=Math.max(-dt*.05,Math.min(dt*.05,t-c._co));return c._co}   // cambia de carril poco a poco
function crrVados(){if(CRR.m||!CRR.V||window.__CRR_OFF||typeof MAPA==='undefined'||!MAPA||!ZROOTS.some(z=>z.root&&z.root.name==='centro'))return;const U=1/55,P=[],T=[],I=[];
 for(const v of CRR.V){const[x,z,ux,uz,sg]=v,nx=-uz*sg,nz=ux*sg,b=P.length/3;for(let j=0;j<2;j++)for(let i=0;i<3;i++){const t=(i-1)*1.5*U,d=j*1.3*U;P.push(x+nx*d+ux*t,v[5+j*3+i]+.0012,z+nz*d+uz*t);T.push(i*1.5/1.3,j)}
  for(const i of[0,1]){const a=b+i,q=[a,a+1,a+4,a,a+4,a+3];if(sg>0)q.reverse();I.push(...q)}}
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#a9a39a';x.fillRect(0,0,256,256);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=((i*7+j*5)%4)*5;x.fillStyle=`rgb(${150+k},${82+k},${68+k})`;x.fillRect(i*64+2,j*64+2,60,60);for(let b=0;b<4;b++)for(let a=0;a<4;a++){const X=i*64+10+a*15,Y=j*64+10+b*15;x.fillStyle='rgba(40,18,12,.55)';x.beginPath();x.arc(X+1.5,Y+1.5,4.6,0,7);x.fill();x.fillStyle=`rgb(${182+k},${108+k},${92+k})`;x.beginPath();x.arc(X,Y,4.2,0,7);x.fill()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();
 const m=CRR.m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.name='vados';m.receiveShadow=true;CRR.n=CRR.V.length;scene.add(m)}
setInterval(()=>{try{crrVados();if(CRR.m)CRR.m.visible=ZROOTS.some(z=>z.root&&z.root.name==='centro')}catch(e){if(!CRR.err){CRR.err=String(e);console.warn('vados',e)}}},1500);
// ---------- fin de carriles.js
