// ---------- Teis: suelo, fachadas, A Guía, San Salvador y Punta Lagoa (teis.js)
// Con Street View (2022-2026), la ortofoto del IGN y OpenStreetMap de referencia; toda la geometría y las texturas son propias.
// El oeste de Teis (Guixar, Sanjurjo Badía, Maceiras, A Guía, Os Caños, O Paraixal) era una explanada blanca con todos los edificios grises.
//  1) SUELO por parcelas con la máscara de bouzas.js (teSuelo, copia de bzSuelo con el solado más oscuro que hace edit_teis2.py), sacada del color de la ortofoto (teis2_suelo.png): jardines y huertas,
//     prado y solado, con muros de cierre, sebes, parras y postes de la luz (teis2_jardin.json) y ~3.800 árboles donde hay copas.
//  2) COLOR de cada edificio (teiColor, gancho en subeMalla).
//  3) FACHADAS una a una con el motor de granviafach.js (TEI_S): Sanjurjo Badía, Avenida de Galicia, Bos Aires, Enrique Lorenzo y
//     Pedro Alvarado. Lo que se vio en Street View va en su sitio; el resto, por número de plantas.
//  4) CALLE: árboles de bola, farolas de pie granate, contenedores y las dos glorietas (Pedro Alvarado y Doutor Corbal).
//  5) ERMIDA DA GUÍA (torre de granito con campanario y la imagen encima, nave blanca de tejado de teja, pórtico y cruceiro) e IGREXA
//     DE SAN SALVADOR de granito con su campanario; en los dos sitios había una caja del catastro, que se quita.
//  7) Avenida de Galicia: asfalto en la rendija y rampa en el escalón donde se juntan las zonas del mapa (teiRampas).
//  6) PUNTA LAGOA: pantalanes en su sitio real y ~200 veleros y lanchas amarrados.
// Datos: herramientas/teis_hornear.py. ?teis=0 o window.__TEI_OFF=true lo quitan; estado en window.__TEI.
const TEI={err:null,D:null,J:null,G:null,carga:null,mm:new WeakSet(),ocu:new WeakSet(),col:0,quitados:0};window.__TEI=TEI;
try{if(new URLSearchParams(location.search).get('teis')==='0')window.__TEI_OFF=true}catch(e){}
const TEI_CAJA=[108,-15,138,6];
const TEI_S=[
 {id:'T1',b:[112.0,-0.8,120.7,6.6],L:[[112.658,5.878],[113.454,5.228],[114.975,4.028],[115.581,3.504],[115.867,3.277],[117.176,2.255],[117.913,1.664],[118.475,1.184],[120.048,-0.063]],
  E:[[0.04,0.32,'grantot'],[0.46,0.68,'granbal'],[0.76,0.9,'granitogal'],[2.74,2.94,'grisesq'],[2.94,3.2,'blancoliso'],[3.2,3.32,'terracota'],[3.32,3.52,'granbal'],[3.52,3.74,'grantot'],[3.92,4.12,'blancopil'],[4.32,4.52,'granbal'],[4.94,5.0,'blancolad'],[5.0,5.08,'grisesq'],[5.3,5.38,'ladocre'],[5.9,6.14,'beigeesq'],[7.22,7.32,'grisesq'],[7.32,7.46,'ocre'],[8.02,8.76,'blancolad'],[8.76,9.06,'terrtost'],[9.2,9.48,'blancolad']],
  O:[[0.0,0.12,'blancolad'],[0.12,0.32,'ladocre'],[0.32,0.58,'blancolad'],[0.58,0.8,'ladocre'],[0.88,1.02,'grisesq'],[1.06,1.64,'blancopil'],[1.64,1.8,'ladrojo'],[1.86,1.94,'blancolad'],[2.38,2.58,'blancopil'],[2.58,2.68,'grisesq'],[2.68,2.8,'terracota'],[2.8,2.96,'beigeesq'],[2.96,3.14,'blancop'],[3.24,3.6,'ladrojo'],[4.52,4.66,'beigeesq'],[4.66,4.76,'granviejo'],[4.76,4.92,'ladocre'],[5.2,5.5,'rosapal'],[5.84,6.06,'ladocre'],[6.38,6.56,'mirgris'],[6.84,7.04,'granito'],[7.22,7.34,'granart'],[7.4,7.48,'granviejo'],[7.48,7.58,'blanco4'],[8.18,8.4,'beigeesq'],[8.52,8.9,'ladrojo'],[8.9,9.28,'mirgris'],[9.28,9.48,'ladrojo']]},
 {id:'T2',b:[119.8,-3.0,123.5,0.2],L:[[120.512,-0.46],[122.786,-2.295]],
  E:[[0.08,0.36,'ladrojo'],[1.28,1.54,'granviejo'],[1.76,2.08,'grantot'],[2.08,2.2,'granart'],[2.22,2.76,'granviejo']],
  O:[[0.0,0.36,'beigeesq'],[0.46,0.6,'blancop'],[0.6,0.76,'grisesq'],[0.88,1.14,'corona'],[1.3,1.7,'corona'],[1.8,1.96,'clasico2'],[1.96,2.34,'blancop'],[2.5,2.74,'blancoliso']]},
 {id:'T3',b:[122.1,-4.7,125.4,-1.6],L:[[122.786,-2.295],[122.901,-2.378],[123.399,-2.836],[123.997,-3.59],[124.228,-3.789],[124.712,-4.042]],
  E:[[0.04,0.34,'ladbandas']],
  O:[[0.14,0.38,'blancopil'],[0.66,0.76,'blancoliso'],[1.68,1.88,'ladocre']]},
 {id:'T4',b:[122.1,-3.0,125.4,1.5],L:[[122.786,-2.295],[123.335,-1.398],[123.616,-0.97],[123.777,-0.679],[124.061,-0.277],[124.292,0.091],[124.711,0.805]],
  E:[[0.18,0.34,'blancop'],[0.34,0.5,'blancolad'],[0.5,0.66,'granbal'],[0.66,0.8,'grantot'],[0.8,0.94,'blancolad'],[0.94,1.1,'grisesq'],[1.14,1.22,'blancoliso'],[1.22,1.32,'beigeesq'],[1.32,1.4,'blancoliso'],[2.82,3.0,'ladocre'],[3.02,3.1,'mirbeige'],[3.1,3.28,'terracota'],[3.28,3.34,'mirbeige'],[3.34,3.48,'grisesq'],[3.48,3.66,'blancolad']],
  O:[[0.24,0.32,'blancop'],[0.32,0.52,'terracota'],[0.52,0.62,'beigeesq'],[1.0,1.1,'granart'],[1.3,1.38,'ladrojo'],[1.38,1.48,'grisesq'],[2.62,2.76,'granviejo']]},
 {id:'T5',b:[116.2,-3.5,120.9,0.4],L:[[120.169,-0.276],[119.953,-0.368],[117.909,-2.014],[116.893,-2.77]],
  E:[[0.24,0.5,'beigeesq'],[0.5,0.58,'grisesq'],[0.58,0.68,'blancoliso'],[0.68,0.94,'terracota'],[3.08,3.68,'ocre'],[3.72,3.86,'mirbeige'],[3.86,3.98,'blancop']],
  O:[[0.08,0.3,'grisesq'],[0.4,0.5,'mirbeige'],[0.5,0.6,'granbal'],[0.6,0.7,'mirbeige'],[0.7,0.8,'granbal'],[0.8,0.9,'mirbeige'],[0.9,1.04,'blancolad'],[1.04,1.22,'beigeesq'],[1.72,1.96,'blancop'],[2.2,2.38,'blanco4'],[2.38,2.54,'ladocre'],[2.56,2.74,'blancoliso'],[2.86,2.92,'terracota'],[2.92,3.0,'granito'],[3.58,3.72,'blancoliso'],[3.72,4.0,'beigeesq']]},
 {id:'T6',b:[119.4,-6.0,121.1,0.3],L:[[120.326,-0.404],[120.402,-2.295],[120.365,-2.925],[120.247,-3.434],[120.134,-5.315]],
  E:[[0.06,0.32,'grisesq'],[0.32,0.46,'blancoliso'],[0.46,0.7,'terracota'],[0.7,1.22,'granbal'],[2.1,2.16,'blanco4'],[2.38,2.5,'granitogal'],[2.7,2.8,'ocre'],[3.42,3.5,'blancoliso']],
  O:[[0.0,0.08,'grantot'],[0.3,0.48,'grisesq'],[1.54,1.72,'terracota'],[1.72,1.86,'beigeesq'],[2.02,2.2,'grisesq'],[2.2,2.26,'mirbeige'],[2.32,2.52,'granviejo']]}];
if(!window.__TEI_OFF){try{GVF_S.push(...TEI_S)}catch(e){TEI.err='fachadas '+e}try{TEIS.erm=1}catch(e){}}   // la ermita genérica de antes ya no se crea
// colores: naves y astilleros, la ETEA y, en lo demás, lo que se ve en el barrio (enlucido blanco y crema, granito, ladrillo)
const TEI_ZC=[[113,-3.7,116.5,-1.3,.66,.71,.76,2],[130.8,-15.3,133,-12.9,.90,.91,.91,2],[122.4,-11.6,127,-7.5,.92,.90,.84,2],[111.2,-8.3,113.6,-6.4,.80,.83,.85,2]];
const TEI_PAL=[[.17,.88,.86,.81,2],[.33,.88,.80,.67,2],[.49,.64,.59,.51,3],[.59,.80,.72,.60,2],[.67,.72,.72,.70,2],[.77,.64,.36,.27,2],[.85,.66,.50,.32,2],[.91,.86,.70,.44,2],[.96,.82,.61,.52,2],[1.01,.60,.68,.74,2]];
function teiColor(gx,gz){if(window.__TEI_OFF||gx<109||gx>TEI_CAJA[2]||gz<TEI_CAJA[1]||gz>5.5)return null;
 const h=Math.abs(Math.sin(gx*127.3+gz*269.1)*43758.5453)%1,v=.95+.08*(Math.abs(Math.sin(gx*83.1+gz*41.7)*1e4)%1),q=TEI_ZC.find(b=>gx>b[0]&&gx<b[2]&&gz>b[1]&&gz<b[3]),r=q?q.slice(3):TEI_PAL.find(p=>h<p[0]);TEI.col++;
 return[0,Math.min(1,r[1]*v),Math.min(1,r[2]*v),Math.min(1,r[3]*v),r[4]]}
/*__TESUELO__*/
function teiDen(P,x,z){let c=false;for(let i=0,n=P.length/2,j=n-1;i<n;j=i++){const xi=P[2*i],zi=P[2*i+1],xj=P[2*j],zj=P[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
function teiChk(){if(window.__TEI_OFF||!MAPA||!MI)return;const px=driving?P.x:ctl.target.x,pz=driving?P.y:ctl.target.z,d=Math.hypot(Math.max(TEI_CAJA[0]-px,0,px-TEI_CAJA[2]),Math.max(TEI_CAJA[1]-pz,0,pz-TEI_CAJA[3]));
 if(TEI.G)TEI.G.visible=d<20;if(d>10)return;
 if(!TEI.carga)TEI.carga=Promise.all(['teis2_detalle.json','teis2_jardin.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}))).then(([a,b])=>{TEI.D=a;TEI.J=b}).catch(e=>{TEI.carga=null;console.warn('teis json',e)});
 if(!TEI.D)return;TEI.t=(TEI.t||0)+1;
 if(!TEI.G||TEI.t%4===0)for(const q of ZROOTS){const r=q.root;if(!r||!r.parent||!/^(puerto|este|hueco3|teis)$/.test(r.name))continue;
  if(r.name!=='teis')r.traverse(o=>{if(!o.isMesh||o.userData.trozo||TEI.mm.has(o)||!/^tierra/.test(o.name))return;TEI.mm.add(o);
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<TEI_CAJA[0]||b.min.x>TEI_CAJA[2]||b.max.z<TEI_CAJA[1]||b.min.z>TEI_CAJA[3])return;
   const real=o.userData.__trozosListos&&o.userData.materialReal?o.userData.materialReal:o.material;for(const m of[].concat(real))try{teSuelo(m,TEI.J,'teis2')}catch(e){TEI.err='suelo '+e}});
  if(!TEI.ocu.has(r)){let hay=false;r.traverse(o=>{if(/^edificios/.test(o.name))hay=true});if(hay){TEI.ocu.add(r);teiOculta(r)}}}
 if(!TEI.G&&!TEI.haz){TEI.esp=TEI.esp||performance.now();if(performance.now()-TEI.esp<60000&&[[117,-9.2],[121.2,-6.5],[117.5,2.3],[130.9,-11.8]].some(p=>sueloRap(p[0],p[1])==null))return;
  TEI.haz=1;setTimeout(async ()=>{try{await tzMonta(()=>teiCrea(TEI.D,TEI.J))}catch(e){TEI.err=String(e)+' '+String(e.stack).slice(0,600);console.warn('teis',e)}},400)}}
setInterval(()=>{try{teiChk();teiRampas()}catch(e){TEI.err=String(e)}},1300);
// las rendijas sin calzada se rellenan entre sus dos bordes y, en los escalones de verdad, la calzada sube con un 6 % hasta alcanzar el borde alto (envolvente de las alturas)
function teiRampas(){if(TEI.ramp||!TEI.G||typeof gvfCal!=='function')return;if(!['puerto','este','teis'].every(n=>ZROOTS.some(q=>q.root&&q.root.parent&&q.root.name===n)))return;
 if((TEI.rt=(TEI.rt||0)+1)<4)return;TEI.ramp=1;const src=GROUND.find(o=>/^calzada/.test(o.name)&&o.parent&&o.parent.name==='puerto');if(!src)return;
 const E=[[122.72,-2.24],[122.901,-2.378],[123.399,-2.836],[123.997,-3.59],[124.228,-3.789],[124.712,-4.042]];
 for(const[s0,s1]of[[.05,1.15],[1.45,2.75]]){const DS=.025,DO=.02,nS=Math.round((s1-s0)/DS),nO=18,H=[],XZ=[];
  for(let i=0;i<=nS;i++){const[x,z,tx,tz]=vblEn(E,s0+i*DS);H.push([]);XZ.push([]);for(let j=0;j<=nO;j++){const o=(j-nO/2)*DO,px=x-tz*o,pz=z+tx*o;XZ[i].push([px,pz]);H[i].push(gvfCal(px,pz))}}
  const hu=H.map(f=>f.map(()=>false));for(let j=0;j<=nO;j++)for(let i=1;i<nS;i++){if(H[i][j]!=null||hu[i][j])continue;let a=i-1,b=i;while(b<=nS&&H[b][j]==null)b++;if(H[a][j]==null||b>nS||b-a>5)continue;const h0=H[a][j],h1=H[b][j];for(let k=a+1;k<b;k++){H[k][j]=h0+(h1-h0)*(k-a)/(b-a);hu[k][j]=true}hu[a][j]=hu[b][j]=true}
  const V=H.map((f,i)=>f.map((h,j)=>{if(h==null)return null;let v=h;for(let k=-14;k<=14;k++){const q=H[i+k]&&H[i+k][j];if(q!=null)v=Math.max(v,q-.06*Math.abs(k)*DS)}return v})),pos=[],uv=[];
  for(let i=0;i<nS;i++)for(let j=0;j<nO;j++){const C=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]];if(C.some(([a,b])=>V[a][b]==null)||!C.some(([a,b])=>hu[a][b]||V[a][b]-H[a][b]>.004))continue;const P=C.map(([a,b])=>[XZ[a][b][0],V[a][b]+.0003,XZ[a][b][1]]);
   for(const t of[[0,1,2],[0,2,3]]){const[a,b,c]=t.map(k=>P[k]),up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0;for(const q of up?[a,b,c]:[a,c,b]){pos.push(...q);uv.push(q[0]*4,q[2]*4)}}}
  if(!pos.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const m=new THREE.Mesh(g,src.userData.__trozosListos&&src.userData.materialReal?src.userData.materialReal:src.material);m.name='calzada_teis_rampa';m.receiveShadow=true;m.userData.noLote=true;TEI.G.add(m);m.updateMatrixWorld(true);try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}GROUND.push(m);TEI.nr=(TEI.nr||0)+pos.length/9}
 try{EDR.clear()}catch(e){}}
// las cajas del catastro de la ermita y de la iglesia, triángulo a triángulo
function teiOculta(root){const a=new THREE.Vector3();root.updateMatrixWorld(true);
 // contorno un poco agrandado desde su centro
 const PO=['guia','igrexa'].map(k=>{const Q=TEI.D.sing[k],n=Q.length/2;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=Q[2*i]/n;cz+=Q[2*i+1]/n}return Q.map((v,i)=>i%2?cz+(v-cz)*1.35:cx+(v-cx)*1.35)});
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|piezas|zocalo)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  const L=PO.filter(Q=>!(bb.max.x<Q[0]-.4||bb.min.x>Q[0]+.5||bb.max.z<Q[1]-.4||bb.min.z>Q[1]+.4));if(!L.length)return;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;let ch=0;
  for(let i=0;i+2<cnt;i+=3){let x=0,z=0;for(let k=0;k<3;k++){a.fromBufferAttribute(pos,I(i+k)).applyMatrix4(o.matrixWorld);x+=a.x/3;z+=a.z/3}if(!L.some(Q=>teiDen(Q,x,z)))continue;
   if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}
  if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;TEI.quitados+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});
 const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
 root.traverse(o=>{if(!o.isInstancedMesh||/arbol|copa|tronco|farola/.test(o.name)||o.userData.arrB)return;let c=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);if(PO.some(Q=>teiDen(Q,W4.elements[12],W4.elements[14]))){o.setMatrixAt(i,Z4);c++}}if(c)o.instanceMatrix.needsUpdate=true})}
async function teiCrea(D,JD){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='teis_detalle';let sd=41;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.88},o));
 const tex=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const mota=(x,n,k,a)=>{for(let i=0;i<k;i++){const v=rn()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${rn()*a})`;x.fillRect(rn()*n,rn()*n,2,2)}};
 // ---- muros, sebes, parras y postes: las piezas de bouzas.js
 await tzCede();try{const r=new THREE.Group(),pz={id:'teis2'};await tzCede();bzCrea(r,JD,pz);if(pz.G){r.remove(pz.G);await tzCede();G.add(pz.G)}}catch(e){TEI.err='jardín '+e}
 // ---- árboles
 await tzCede();{const ES=['eu','pi','fr','ma','ab'];let n=0;await tzCede();D.arb.forEach(([x,z,y,e,r,h],i)=>{if(LT&&i%3)return;if(arbPon(x,y-.004,z,r,h,ES[e]))n++});
  await tzCede();D.ac.forEach(([x,z,y],i)=>{if(arbPon(x,y-.002,z,.026+.006*((i*7)%5)/5,.098+.02*((i*3)%5)/5,'fr',i%3?0x6f8f35:0x5f8430))n++});await tzCede();TEI.arb=n}
 // ---- materiales y piezas
 await tzCede();const GRA=M({map:tex(128,(x,n)=>{x.fillStyle='#7f776a';x.fillRect(0,0,n,n);for(let r=0;r<8;r++)for(let k=-1;k<4;k++){const v=(rn()-.5)*30;x.fillStyle=`rgb(${164+v},${154+v},${137+v})`;x.fillRect(k*36+(r%2)*18+1,r*16+1,34,14)}mota(x,n,1500,.13)})}),
  TEJ=M({map:tex(128,(x,n)=>{x.fillStyle='#8d4630';x.fillRect(0,0,n,n);for(let r=0;r<8;r++)for(let k=0;k<8;k++){const v=(rn()-.5)*34;x.fillStyle=`rgb(${172+v},${88+v*.6},${60+v*.4})`;x.fillRect(k*16+1,r*16,12,14)}}),side:THREE.DoubleSide}),
  ADO=M({map:tex(128,(x,n)=>{x.fillStyle='#6d6659';x.fillRect(0,0,n,n);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=142+rn()*36|0;x.fillStyle=`rgb(${v},${v-7},${v-20})`;x.fillRect(i*16+1,j*16+1,14,14)}})}),
  CES=M({roughness:1,map:tex(128,(x,n)=>{x.fillStyle='#5f8a34';x.fillRect(0,0,n,n);for(let i=0;i<1400;i++){x.fillStyle=['#527a2c','#6f9a3f','#7f9a45','#4c7230'][rn()*4|0];x.fillRect(rn()*n,rn()*n,2,3)}})}),
  VCO=M({vertexColors:true});
 await tzCede();const PZ=new Map(),C3=new THREE.Color(),add=(m,g,col)=>{g=g.index?g.toNonIndexed():g;if(m===VCO){C3.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i]=C3.r;a[3*i+1]=C3.g;a[3*i+2]=C3.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));if(g.attributes.uv)g.deleteAttribute('uv')}if(!PZ.has(m))PZ.set(m,[]);PZ.get(m).push(g)};
 const uvk=(g,k)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,u=[];for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));ay>ax&&ay>az?u.push(p.getX(i)*k*1.8,p.getZ(i)*k*1.8):ax>az?u.push(p.getZ(i)*k*1.8,p.getY(i)*k):u.push(p.getX(i)*k*1.8,p.getY(i)*k)}g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g};
 // marco local: u, v en planta (v = u girado 90º a la izquierda del plano), h hacia arriba
 await tzCede();const marco=(x0,z0,an,y0)=>{const c=Math.cos(an),s=Math.sin(an),pon=g=>{g.rotateY(-an);g.translate(x0,y0,z0);return g};
  return{W:(u,v)=>[x0+u*c-v*s,z0+u*s+v*c],geo:(m,g,col)=>add(m,m===VCO?pon(g):uvk(pon(g),16),col),
   caja(m,u0,u1,v0,v1,h0,h1,col){const g=new THREE.BoxGeometry(u1-u0,h1-h0,v1-v0);g.translate((u0+u1)/2,(h0+h1)/2,(v0+v1)/2);this.geo(m,g,col)},
   cil(m,u,v,r0,r1,h0,h1,n,col,gi=0){const g=new THREE.CylinderGeometry(r1,r0,h1-h0,n);g.rotateY(gi);g.translate(u,(h0+h1)/2,v);this.geo(m,g,col)},
   // tejado a dos aguas con la cumbrera a lo largo de u; los hastiales, del material del muro
   agua(mt,mm,u0,u1,v0,v1,h0,h1,al=.006,col){const vm=(v0+v1)/2,k=(h1-h0)/((v1-v0)/2),g=new THREE.BufferGeometry(),p=[],q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d),e=.004;
    q([u0-al,h0-al*k+e,v1+al],[u1+al,h0-al*k+e,v1+al],[u1+al,h1+e,vm],[u0-al,h1+e,vm]);q([u1+al,h0-al*k+e,v0-al],[u0-al,h0-al*k+e,v0-al],[u0-al,h1+e,vm],[u1+al,h1+e,vm]);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geo(mt,g);
    const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([u1,h0,v1,u1,h0,v0,u1,h1,vm,u0,h0,v0,u0,h0,v1,u0,h1,vm],3));t.computeVertexNormals();this.geo(mm,t,col)}}};
 await tzCede();const BLA='#efece3',OSC='#2b2a28',PIE='#a29886',PIO='#8b8271';
 // ================= Ermida da Guía =================
 // esquina noroeste de la planta real; u hacia el sur, v (hacia el oeste) negativa: la nave crece hacia el este
 await tzCede();{const an=Math.atan2(.139,.046),Q=D.sing.guia;let y=9;await tzCede();for(let i=0;i<Q.length;i+=2){await tzCede();const v=sueloRap(Q[i],Q[i+1]);if(v!=null&&v<y)y=v}await tzCede();const yc=sueloRap(116.99,-8.8);if(y>8)y=yc??.9;const Y=Math.max(y,(yc??y)-.03),F=marco(Q[0],Q[1],an,Y),b=-.04;
  // nave blanca con zócalo y esquinas de granito
  await tzCede();F.caja(GRA,.03,.172,-.150,0,b,.03);await tzCede();F.caja(VCO,.032,.170,-.148,-.002,.03,.150,BLA);await tzCede();for(const u of[.03,.162]){await tzCede();for(const v of[-.150,-.010]){await tzCede();F.caja(GRA,u,u+.010,v,v+.010,.03,.152);}}await tzCede();F.caja(GRA,.027,.175,-.153,.003,.148,.156);await tzCede();F.agua(TEJ,VCO,.03,.172,-.150,0,.156,.222,.007,BLA);
  await tzCede();for(const u of[.065,.100,.135]){await tzCede();for(const v of[-.1505,.0005]){await tzCede();F.caja(GRA,u-.011,u+.011,v-.001,v+.001,.062,.128);F.caja(VCO,u-.007,u+.007,v-.0016,v+.0016,.068,.122,OSC)}}
  await tzCede();F.cil(TEJ,.172,-.075,.045,.004,.128,.170,10);await tzCede();F.cil(VCO,.172,-.075,.041,.041,b,.128,10,BLA);   // cabecera
  // cuerpo de los pies y pórtico con arco y escalinata (mira al norte)
  await tzCede();F.caja(GRA,-.004,.034,-.148,-.066,b,.032);await tzCede();F.caja(GRA,-.004,.034,-.148,-.128,.03,.088);await tzCede();F.caja(GRA,-.004,.034,-.086,-.066,.03,.088);await tzCede();F.caja(VCO,.006,.034,-.128,-.086,.03,.088,OSC);
  await tzCede();{const s=new THREE.Shape();await tzCede();s.moveTo(-.041,0);await tzCede();s.lineTo(.041,0);await tzCede();s.lineTo(.041,.040);await tzCede();s.lineTo(-.041,.040);await tzCede();s.lineTo(-.041,0);const h=new THREE.Path();await tzCede();h.moveTo(-.021,0);await tzCede();h.absarc(0,0,.021,Math.PI,0,true);await tzCede();h.lineTo(-.021,0);await tzCede();s.holes.push(h);const g=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:10});await tzCede();g.rotateY(-Math.PI/2);await tzCede();g.translate(.008,.082,-.107);await tzCede();F.geo(GRA,g)}
  await tzCede();F.caja(VCO,-.005,.034,-.1485,-.0655,.114,.122,BLA);await tzCede();F.agua(TEJ,VCO,-.006,.036,-.150,-.064,.122,.150,.004,BLA);
  await tzCede();for(let k=0;k<6;k++){await tzCede();F.caja(GRA,-.010-.007*k,-.003,-.132-.001*k,-.082+.001*k,b,.030-.0065*(k+1)+.0065);}
  await tzCede();F.caja(GRA,.028,.036,-.120,-.094,.150,.205);await tzCede();F.caja(VCO,.0268,.029,-.1115,-.1025,.160,.194,PIO);   // hornacina
  // torre: basa ataluzada, fuste con paño liso, cuerpo de campanas ochavado, linterna e imagen de la Virgen
  await tzCede();F.caja(GRA,-.006,.066,-.070,.002,b,.085);await tzCede();F.caja(GRA,-.002,.062,-.066,-.002,.085,.300);await tzCede();F.caja(VCO,-.0032,-.001,-.052,-.016,.100,.285,'#b3aa98');await tzCede();F.caja(VCO,-.0036,-.001,-.0385,-.0295,.130,.158,OSC);await tzCede();F.caja(VCO,-.0036,-.001,-.0385,-.0295,.215,.243,OSC);
  await tzCede();F.caja(GRA,-.007,.067,-.071,.003,.300,.311);await tzCede();for(const u of[-.003,.063]){await tzCede();for(const v of[-.067,-.001]){await tzCede();F.cil(GRA,u,v,.0045,.0035,.311,.330,6);F.cil(GRA,u,v,.0038,.0006,.330,.350,6)}}
  await tzCede();const cu=.030,cv=-.034;await tzCede();F.cil(GRA,cu,cv,.031,.031,.311,.322,8,null,Math.PI/8);await tzCede();F.cil(VCO,cu,cv,.021,.021,.322,.385,8,'#3a3732',Math.PI/8);
  await tzCede();for(let k=0;k<8;k++){await tzCede();const a=k*Math.PI/4+Math.PI/8;F.cil(VCO,cu+Math.cos(a)*.025,cv+Math.sin(a)*.025,.0052,.0052,.322,.385,6,BLA)}await tzCede();F.cil(GRA,cu,cv,.033,.033,.385,.394,8,null,Math.PI/8);await tzCede();F.cil(TEJ,cu,cv,.034,.014,.394,.420,8,null,Math.PI/8);
  await tzCede();F.cil(GRA,cu,cv,.013,.011,.418,.440,8);await tzCede();F.cil(VCO,cu,cv,.0095,.0055,.440,.486,9,'#efeade');await tzCede();F.geo(VCO,(g=>{g.translate(cu,.492,cv);return g})(new THREE.SphereGeometry(.0062,9,7)),'#efeade');await tzCede();F.caja(VCO,cu-.0035,cu+.0035,cv-.012,cv+.012,.468,.473,'#efeade');
  await tzCede();for(let k=0;k<8;k+=2){await tzCede();const a=k*Math.PI/4,g=new THREE.SphereGeometry(.0075,8,5,0,6.2832,0,1.6);g.translate(cu+Math.cos(a)*.021,.350,cv+Math.sin(a)*.021);F.geo(VCO,g,'#8d6b30')}
  // cruceiro, farolas de fundición y cipreses del atrio
  await tzCede();const suelo=(x,z)=>sueloRap(x,z)??Y;await tzCede();{const x=117.075,z=-9.215,C=marco(x,z,an,suelo(x,z)-.004);await tzCede();for(let k=0;k<3;k++){await tzCede();C.caja(GRA,-.022+.006*k,.022-.006*k,-.022+.006*k,.022-.006*k,.007*k,.007*(k+1));}await tzCede();C.cil(GRA,0,0,.0034,.0028,.021,.098,8);await tzCede();C.caja(GRA,-.006,.006,-.006,.006,.098,.106);await tzCede();C.caja(GRA,-.0022,.0022,-.0022,.0022,.106,.142);await tzCede();C.caja(GRA,-.0022,.0022,-.012,.012,.124,.129)}
  await tzCede();for(const[u,v]of[[-.10,.03],[-.10,-.17],[.10,.09],[.24,-.07]]){await tzCede();const[x,z]=F.W(u,v),L=marco(x,z,0,suelo(x,z)-.003);L.cil(VCO,0,0,.0055,.0032,0,.014,8,'#2f4038');L.cil(VCO,0,0,.0017,.0014,.014,.086,7,'#2f4038');L.cil(VCO,0,0,.0030,.0048,.086,.098,6,'#e9dfbf');L.cil(VCO,0,0,.0056,.001,.098,.105,6,'#2f4038')}
  await tzCede();for(const[u,v]of[[-.018,-.062],[-.018,-.152]]){await tzCede();const[x,z]=F.W(u,v);arbPon(x,suelo(x,z)-.002,z,.011,.062,'ab')}await tzCede();TEI.guia=[Q[0],Y,Q[1]]}
 // ================= Igrexa de San Salvador de Teis =================
 await tzCede();{const Q=D.sing.igrexa,an=Math.atan2(Q[3]-Q[1],Q[2]-Q[0]);const[y,yM]=D.singY.igrexa;const F=marco(Q[0],Q[1],an,Math.max(y,yM-.05)),b=-.05,L=.265,V0=-.104,V1=0;
  await tzCede();F.caja(GRA,0,L*.72,V0,V1,b,.150);await tzCede();F.agua(TEJ,GRA,0,L*.72,V0,V1,.150,.215,.006);await tzCede();F.caja(GRA,L*.72-.002,L,V0+.012,V1-.012,b,.128);await tzCede();F.agua(TEJ,GRA,L*.72,L,V0+.012,V1-.012,.128,.178,.005);
  await tzCede();F.caja(GRA,.112,.200,V1-.002,V1+.036,b,.098);await tzCede();F.agua(TEJ,GRA,.112,.200,V1-.034,V1+.036,.098,.138,.004);await tzCede();F.caja(GRA,.134,.206,V0-.034,V0+.002,b,.092);await tzCede();F.agua(TEJ,GRA,.134,.206,V0-.034,V0+.032,.092,.128,.004);
  // fachada oeste: puerta de medio punto, óculo, campanario y pináculos
  await tzCede();F.caja(VCO,-.0016,.001,-.064,-.040,b,.055,'#5a3a26');await tzCede();F.caja(GRA,-.0030,.001,-.070,-.064,b,.066);await tzCede();F.caja(GRA,-.0030,.001,-.040,-.034,b,.066);await tzCede();F.caja(GRA,-.0030,.001,-.070,-.034,.055,.068);await tzCede();F.geo(VCO,(g=>{g.rotateZ(Math.PI/2);g.translate(-.001,.118,-.052);return g})(new THREE.CylinderGeometry(.009,.009,.003,14)),OSC);
  const cu=.016,cv=-.018;await tzCede();F.caja(GRA,-.002,.034,-.036,0,.150,.232);await tzCede();F.caja(GRA,-.005,.037,-.039,.003,.232,.239);await tzCede();for(const u of[.003,.029]){await tzCede();for(const v of[-.031,-.005]){await tzCede();F.caja(GRA,u-.004,u+.004,v-.004,v+.004,.239,.282);}}await tzCede();F.caja(VCO,.009,.023,-.025,-.011,.250,.268,'#8d6b30');await tzCede();F.caja(GRA,-.004,.036,-.038,.002,.282,.290);
  await tzCede();F.geo(GRA,(g=>{g.scale(1,1.35,1);g.translate(cu,.290,cv);return g})(new THREE.SphereGeometry(.0165,12,7,0,6.2832,0,1.571)));await tzCede();F.cil(GRA,cu,cv,.003,.0008,.310,.336,6);await tzCede();for(const[u,v]of[[.003,V0+.006],[L*.72-.006,V0+.006],[L*.72-.006,V1-.006]]){await tzCede();F.cil(GRA,u,v,.0045,.004,.150,.166,6);F.cil(GRA,u,v,.004,.0006,.166,.190,6)}
  await tzCede();F.caja(GRA,L*.72-.004,L*.72,-.055,-.049,.215,.240);await tzCede();F.caja(GRA,L*.72-.004,L*.72,-.061,-.043,.228,.232);
  await tzCede();for(const u of[.05,.09,.165]){await tzCede();for(const v of[V0-.0006,V1+.0006]){await tzCede();if(!(u>.11&&u<.21))F.caja(VCO,u-.005,u+.005,v-.001,v+.001,.075,.122,OSC);}}await tzCede();TEI.igrexa=[Q[0],y,Q[1]]}
 // ================= glorietas: anillo de adoquín, césped y su planta =================
 await tzCede();D.rot.forEach(([x,z,y,r],k)=>{let ys=0,ny=0;if(typeof gvfCal==='function')for(let i=0;i<8;i++){const v=gvfCal(x+Math.cos(i*.785)*r,z+Math.sin(i*.785)*r);if(v!=null){ys+=v;ny++}}const yy=ny?ys/ny:(sueloRap(x,z)??y),F=marco(x,z,0,yy-.014);F.cil(ADO,0,0,r,r-.003,-.012,.0165,30);F.cil(GRA,0,0,r-.014,r-.014,0,.021,30);{const g=new THREE.SphereGeometry(r-.017,26,6,0,6.2832,0,1.571);g.scale(1,.24,1);g.translate(0,.018,0);F.geo(CES,g)}
  if(k===0){for(let i=0;i<7;i++){const a=i*2.4,q=.008+.0032*i,u=Math.cos(a)*q,v=Math.sin(a)*q,h=.028+.028*((i*5)%4)/4;F.cil(VCO,u,v,.0016,.0014,.024,.030+h,5,'#5c4a38');for(let j=0;j<11;j++){const g=new THREE.ConeGeometry(.0016,.024,3);g.translate(0,.012,0);g.rotateZ(.5+.55*(j%3));g.rotateY(j*.571*2);g.translate(u,.029+h,v);F.geo(VCO,g,j%2?'#4b3a3f':'#5b4b3a')}}
   for(let i=0;i<9;i++){const a=i/9*6.283,g=new THREE.IcosahedronGeometry(.0085,1);g.scale(1,.75,1);g.translate(Math.cos(a)*(r-.026),.026,Math.sin(a)*(r-.026));F.geo(VCO,g,i%2?'#3f6630':'#4c7437')}}
  else{arbPon(x-.012,yy+.018,z,.026,.078,'fr',0x8a9a6a);for(let i=0;i<8;i++){const g=new THREE.IcosahedronGeometry(.010+.003*(i%3),1);g.scale(1,.8,1);g.translate(.018+.006*(i%4),.030,-.012+.007*(i>>1));F.geo(VCO,g,i%2?'#6d7a3c':'#7d7440')}}
  for(let i=0;i<3;i++){const a=i*2.094+.5,u=Math.cos(a)*(r-.022),v=Math.sin(a)*(r-.022);F.cil(VCO,u,v,.0009,.0009,.018,.040,5,'#9aa0a4');const g=new THREE.CylinderGeometry(.0075,.0075,.0012,14);g.rotateZ(Math.PI/2);g.rotateY(-a);g.translate(u,.046,v);F.geo(VCO,g,'#1d56b4')}});
 // ================= contenedores =================
 await tzCede();for(const[x,z,y,a]of D.co){await tzCede();for(const o of[-.022,.022]){await tzCede();const F=marco(x,z,-a+Math.PI/2,y);F.caja(VCO,o-.017,o+.017,-.009,.009,.003,.026,'#2f7a45');F.caja(VCO,o-.018,o+.018,-.010,.010,.026,.031,'#3b8f54')}}
 await tzCede();for(const[m,gs]of PZ){await tzCede();const g=mergeGeometries(gs);if(!g){TEI.err='no se juntan piezas';continue}const o=new THREE.Mesh(g,m);o.name='teis_piezas';o.castShadow=!LT;o.receiveShadow=true;o.userData.noLote=true;G.add(o)}
 // ================= farolas: báculo galvanizado con el pie granate y brazo corto =================
 await tzCede();const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),VV=new THREE.Vector3(),S1=new THREE.Vector3(1,1,1),EJ=new THREE.Vector3(0,1,0);
 const inst=(geo,mat,L,nom,som,col)=>{if(!L.length)return;const c=new Map();for(const q of L){const k=Math.floor(q[0]/4)+','+Math.floor(q[2]/4);if(!c.has(k))c.set(k,[]);c.get(k).push(q)}
  for(const l of c.values()){const im=new THREE.InstancedMesh(geo,mat,l.length);l.forEach(([x,y,z,a,s=1,cc],i)=>{QQ.setFromAxisAngle(EJ,a);M4.compose(VV.set(x,y,z),QQ,S1.set(s,s,s));im.setMatrixAt(i,M4);if(col)im.setColorAt(i,C3.set(cc))});im.name=nom;im.castShadow=som&&!LT;im.receiveShadow=true;im.computeBoundingSphere();G.add(im)}};
 const tin=(g,col)=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');C3.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i]=C3.r;a[3*i+1]=C3.g;a[3*i+2]=C3.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g},cy=(r0,r1,h0,h1,n)=>{const g=new THREE.CylinderGeometry(r1,r0,h1-h0,n);g.translate(0,(h0+h1)/2,0);return g},bx=(w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return g};
 await tzCede();{const br=bx(.034,.0016,.0016,.016,.197,0),ca=new THREE.SphereGeometry(.0062,10,6);await tzCede();ca.scale(1.25,.34,.8);await tzCede();ca.translate(.036,.1965,0);const g=mergeGeometries([tin(cy(.0032,.0027,0,.062,7),'#8c2536'),tin(cy(.0019,.0014,.062,.206,6),'#a9aeb2'),tin(br,'#a9aeb2'),tin(ca,'#8c2536')]);
  const L=D.fa.map(q=>[q[0],q[2]-.002,q[1],-q[3]]);await tzCede();inst(g,M({vertexColors:true,roughness:.5,metalness:.25}),L,'farolas_teis',true);const l=new THREE.CylinderGeometry(.0056,.0056,.0008,10);await tzCede();l.translate(.036,.1943,0);const ml=M({color:0xfff3d8,emissive:0xffe0a0,emissiveIntensity:.3});await tzCede();inst(l,ml,L,'farolas_teis',false);
  await tzCede();TEI.luz=setInterval(()=>{let n=0;try{n=CIELO.nf||0}catch(e){}ml.emissiveIntensity=.2+3*THREE.MathUtils.smoothstep(n,.15,.6)},2000);await tzCede();TEI.farolas=L.length}
 // ================= Punta Lagoa: pantalanes y barcos =================
 await tzCede();{const mP=M({color:0xb9ad97,roughness:.95}),gp=[],VE=[],LA=[],COL=['#f4f4f1','#f4f4f1','#eceff0','#e8e4da','#24406e','#f4f4f1','#8c2430'];const agua=(x,z)=>{try{return cell(x,z).t===0}catch(e){return false}};
  await tzCede();for(const P of D.pan){await tzCede();const n=P.length/2,pl=[];let ba=0,bl=0;await tzCede();for(let i=0;i<n-1;i++){await tzCede();pl.push(new THREE.Vector2(P[2*i],-P[2*i+1]));const dx=P[2*i+2]-P[2*i],dz=P[2*i+3]-P[2*i+1],l=Math.hypot(dx,dz);if(l>bl){bl=l;ba=i}}
   await tzCede();if(!agua((P[2*ba]+P[2*ba+2])/2,(P[2*ba+1]+P[2*ba+3])/2))continue;const g=new THREE.ExtrudeGeometry(new THREE.Shape(pl),{depth:.012,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-.026,0);gp.push(g.index?g.toNonIndexed():g);
   if(bl<.4)continue;const x=P[2*ba],z=P[2*ba+1],dx=(P[2*ba+2]-x)/bl,dz=(P[2*ba+3]-z)/bl;let cx=0,cz=0;await tzCede();for(let i=0;i<n-1;i++){await tzCede();cx+=P[2*i]/(n-1);cz+=P[2*i+1]/(n-1)}await tzCede();const lc=Math.sign((cx-x)*-dz+(cz-z)*dx)||1,an=.03;
   await tzCede();for(const s of[1,-1]){await tzCede();for(let t=.05;t<bl-.03;t+=.058){if(rn()<.12)continue;const L=.085+rn()*.05,o=s>0?an+.008+L/2:-(.008+L/2),bx_=x+dx*t-dz*lc*o,bz_=z+dz*t+dx*lc*o;if(!agua(bx_,bz_)||!agua(bx_-dz*lc*Math.sign(o)*L*.55,bz_+dx*lc*Math.sign(o)*L*.55)||[...VE,...LA].some(q=>Math.hypot(q[0]-bx_,q[2]-bz_)<.043))continue;
    const a=Math.atan2(-dx*lc*s,-dz*lc*s)+(rn()<.5?Math.PI:0);(rn()<.62?VE:LA).push([bx_,-.033,bz_,a+(rn()-.5)*.05,L/.11,COL[rn()*7|0]])}}}
  await tzCede();if(gp.length){const o=new THREE.Mesh(mergeGeometries(gp),mP);await tzCede();o.name='pantalanes_teis';await tzCede();o.receiveShadow=true;await tzCede();G.add(o)}
  const cas=(B,H)=>{const s=new THREE.Shape();s.moveTo(-.055,-B*.8);s.lineTo(.015,-B);s.quadraticCurveTo(.045,-B*.7,.055,0);s.quadraticCurveTo(.045,B*.7,.015,B);s.lineTo(-.055,B*.8);s.lineTo(-.055,-B*.8);const g=new THREE.ExtrudeGeometry(s,{depth:H,bevelEnabled:false,curveSegments:6});g.rotateX(-Math.PI/2);return g};
  const W='#ffffff',ve=mergeGeometries([tin(cas(.0165,.017),W),tin(bx(.038,.007,.017,.004,.020,0),'#dfe3e4'),tin(bx(.030,.0028,.0174,.004,.0205,0),'#2d3942'),tin(cy(.0011,.0008,.017,.165,5),'#c9ced1'),tin(bx(.046,.0042,.0042,-.022,.036,0),'#2c4a7c'),tin(bx(.0006,.0006,.030,0,.110,0),'#c9ced1')]),
   la=mergeGeometries([tin(cas(.018,.020),W),tin(bx(.044,.013,.024,-.004,.026,0),'#eef0f0'),tin(bx(.045,.0045,.0246,-.004,.029,0),'#1f2a33'),tin(bx(.026,.0025,.022,-.008,.040,0),'#e4e6e6'),tin(cy(.0008,.0008,.040,.058,4),'#c9ced1')]);
  await tzCede();const mB=M({vertexColors:true,roughness:.35});await tzCede();for(const[g,L]of[[ve,VE],[la,LA]]){await tzCede();g.rotateY(-Math.PI/2);inst(g,mB,L,'barcos_lagoa',true,true)}await tzCede();TEI.barcos=VE.length+LA.length}
 await tzCede();await tzPara(G,o=>{o.userData.noLote=true});await tzCede();scene.add(G);await tzCede();TEI.G=G;await tzCede();TEI.ms=Math.round(performance.now()-t0)}
// ---------- fin de teis.js
