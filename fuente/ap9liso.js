// ---------- AP-9 lisa (ap9liso.js)
// En muchos tramos la calzada de la AP-9 iba pegada al relieve: baches cada pocos metros y, en las laderas de Teis,
// Chapela y Rande, la autopista inclinada de lado hasta un 50-100 % (el coche parecía ir por una pared). Con las mallas
// de las zonas se horneó (herramientas/ap9liso_hornear.py) un perfil suave de la autopista y, a su alrededor, cuánto hay
// que subir o bajar el suelo en cada punto: vigo_ap9liso.png (atlas de teselas de 2×2 u, 64 px; R = desplazamiento,
// G = altura original de la calzada, B = zona de la autopista) y vigo_ap9liso.json (qué tesela va en cada hueco).
// Al cargar cada zona, antes de que entre en el suelo del juego, se mueven en vertical los vértices de tierra, calzada,
// aceras, verde, marcas viales y zócalo, y los árboles y piezas instanciadas: la plataforma queda plana de lado a lado
// y con rasante suave, y a los lados el terreno baja o sube en desmonte o terraplén hasta volver a su sitio. Las calzadas
// de otras carreteras que cruzan a otra altura no se tocan. Además, la hierba junto a la autopista pasa a ser hierba
// seca y tierra (menos verde, como en la autopista real). Con ?ap9=antes se ve como era.
const AP9L={meta:null,img:null,pr:null,n:0,ms:0,zonas:[],verdes:0};window.__AP9L=AP9L;
AP9L.pr=(/[?&]ap9=antes/.test(location.search)||window.__AP9L_OFF)?Promise.resolve(null):Promise.all([
 fetch('vigo_ap9liso.json?v=1').then(r=>r.ok?r.json():null),
 fetch('vigo_ap9liso.png?v=1').then(r=>r.ok?r.blob():null).then(b=>b?createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}):null)
]).then(([m,bm])=>{if(!m||!bm)return null;const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0);
 AP9L.meta=m;AP9L.img={w:bm.width,d:x.getImageData(0,0,bm.width,bm.height).data};c.width=c.height=1;try{bm.close()}catch(e){}return AP9L.img}).catch(e=>{console.warn('ap9liso',e);AP9L.err=String(e);return null});
// valor de un píxel del atlas (canal ch) en coordenadas de píxel del mundo; fuera de las teselas: sin cambio
function ap9lPx(i,j,ch){const M=AP9L.meta,T=M.px,tx=Math.floor(i/T),ty=Math.floor(j/T),k=M.idx[tx+','+ty];if(k===undefined)return ch===0?128:0;
 const r=Math.floor(k/M.cols)*T+(j-ty*T),c=(k%M.cols)*T+(i-tx*T);return AP9L.img.d[(r*AP9L.img.w+c)*4+ch]}
// [desplazamiento, altura original de la calzada, zona de autopista 0..1] en (x,z) del mundo, o null si no hay tesela
function ap9lD(x,z){const M=AP9L.meta,T=M.px,res=M.tile/T;if(M.idx[Math.floor(x/M.tile)+','+Math.floor(z/M.tile)]===undefined)return null;
 const fx=x/res-.5,fz=z/res-.5,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,o=[0,0,0];
 for(let ch=0;ch<3;ch++)o[ch]=(ap9lPx(i,j,ch)*(1-u)+ap9lPx(i+1,j,ch)*u)*(1-v)+(ap9lPx(i,j+1,ch)*(1-u)+ap9lPx(i+1,j+1,ch)*u)*v;
 return [(o[0]-128)*.0025,o[1]/255*5.2,o[2]/255]}
function ap9lCaja(bb){const M=AP9L.meta,t=M.tile;for(let tx=Math.floor(bb.min.x/t);tx<=Math.floor(bb.max.x/t);tx++)for(let ty=Math.floor(bb.min.z/t);ty<=Math.floor(bb.max.z/t);ty++)if(M.idx[tx+','+ty]!==undefined)return true;return false}
const AP9L_SU=/^(tierra|calzada|aceras|acera|verde|lineas|carril|paseo|labio|zocalo)/,AP9L_VIA=/^(calzada|lineas|aceras|acera|carril|paseo)/;
async function ap9lAlisa(root){if(!AP9L.pr)return;const im=await Promise.race([AP9L.pr,new Promise(r=>setTimeout(()=>r(null),9000))]);if(!im||!AP9L.meta)return;
 const t0=performance.now();root.updateMatrixWorld(true);const V=new THREE.Vector3(),inv=new THREE.Matrix4(),M4=new THREE.Matrix4(),BB=new THREE.Box3();let n=0;const verdes=[];
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!AP9L_SU.test(o.name)||/puente/.test(o.name))return;
  const g=o.geometry,pos=g&&g.attributes.position;if(!pos||!pos.count)return;if(!g.boundingBox)g.computeBoundingBox();BB.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(!ap9lCaja(BB))return;
  inv.copy(o.matrixWorld).invert();const via=AP9L_VIA.test(o.name);let k=0;
  for(let i=0;i<pos.count;i++){V.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);const s=ap9lD(V.x,V.z);if(!s)continue;let d=s[0];
   // calzadas de otras carreteras que pasan por encima o por debajo: se quedan donde están
   if(via&&s[1]>0){const e=Math.abs(V.y-s[1]);if(e>.07)d*=Math.max(0,1-(e-.07)/.06)}
   if(Math.abs(d)<2e-4)continue;V.y+=d;V.applyMatrix4(inv);pos.setXYZ(i,V.x,V.y,V.z);k++}
  if(k){pos.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();if(g.attributes.normal)g.computeVertexNormals();delete o.userData.bbw;n+=k}
  if(/^verde/.test(o.name)&&!/paseo/.test(o.name))verdes.push(o)});
 // árboles, farolas y demás piezas instanciadas de la zona: siguen al suelo
 root.traverse(o=>{if(!o.isInstancedMesh||!o.count)return;o.updateMatrixWorld(true);inv.copy(o.matrixWorld).invert();let k=0;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);const s=ap9lD(V.x,V.z);if(!s||Math.abs(s[0])<2e-4)continue;
   V.y+=s[0];V.applyMatrix4(inv);M4.setPosition(V);o.setMatrixAt(i,M4);k++}
  if(k){o.instanceMatrix.needsUpdate=true;if(o.boundingSphere)o.computeBoundingSphere();if(o.boundingBox)o.computeBoundingBox();n+=k}});
 for(const o of verdes)try{ap9lSeca(o)}catch(e){console.warn('ap9liso seca',e)}
 AP9L.n+=n;AP9L.ms+=performance.now()-t0;AP9L.zonas.push(root.name+':'+n)}
// hierba seca junto a la autopista: los triángulos del verde que caen en la zona de la AP-9 pasan a otra malla con el
// mismo material en tono de hierba agostada y tierra (sigue llamándose «verde…»: mismo sombreado de césped y mismo suelo)
const AP9L_SECO=new THREE.Color(0xa39a68);
function ap9lSeca(o){const g=o.geometry,ix=g.index,pos=g.attributes.position;if(Array.isArray(o.material)||g.groups&&g.groups.length>1)return;
 const n=ix?ix.count:pos.count,A=[],B=[],V=new THREE.Vector3();o.updateMatrixWorld(true);
 for(let t=0;t+2<n;t+=3){let cx=0,cz=0;for(let q=0;q<3;q++){V.fromBufferAttribute(pos,ix?ix.getX(t+q):t+q).applyMatrix4(o.matrixWorld);cx+=V.x;cz+=V.z}
  const s=ap9lD(cx/3,cz/3),L=(s&&s[2]>.5)?B:A;for(let q=0;q<3;q++)L.push(ix?ix.getX(t+q):t+q)}
 if(!B.length)return;
 const g2=new THREE.BufferGeometry();for(const k in g.attributes)g2.setAttribute(k,g.attributes[k]);g2.setIndex(B);g.setIndex(A);g.computeBoundingBox();g.computeBoundingSphere();g2.computeBoundingBox();g2.computeBoundingSphere();
 const m2=o.material.clone();if(m2.color)m2.color.lerp(AP9L_SECO,.62);const o2=new THREE.Mesh(g2,m2);o2.name=o.name+'_ap9';
 o2.position.copy(o.position);o2.quaternion.copy(o.quaternion);o2.scale.copy(o.scale);o.parent.add(o2);AP9L.verdes+=B.length/3}
// ---------- fin de ap9liso.js
