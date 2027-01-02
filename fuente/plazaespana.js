// ---------- Praza de España, la plaza y sus bordes (plazaespana.js)
// Con Street View (julio y agosto de 2026), la ortofoto del IGN y OpenStreetMap como referencia. El monumento y la isleta van en espana.js.
//  · Rotonda de asfalto: fuera el disco claro que la tapaba; arcos de línea discontinua de los carriles y zigzag amarillo del bus.
//  · Aceras de granito en las puntas que faltaban: delante del chalé, Gran Vía–Pizarro, Pizarro–Porto Rico y Gran Vía–Avda. de Madrid.
//  · Chalé de la torre (Manuel Olivié–Fernando Conde): muro de contención de mampostería con pilastras, balaustrada y pérgola de granito,
//    buganvillas y magnolio por encima, y la torre con su galería de arcos y tejado de teja a cuatro aguas.
//  · Gasolinera (Gran Vía–San Amaro): marquesina triangular de faldón oscuro sobre pilares, lucernarios, surtidores, tienda y tótem.
//  · Solar de Pizarro–Honduras con su tapia de grafitis y el matorral; el jardín de los plátanos grandes y las dos casas de Gran Vía.
//  · Farolas azules altas y curvas, plátanos y arbolillos de bola, palmeras, bancos, papeleras, buzón, vallas publicitarias y
//    paneles de dirección amarillos; macizo de flores en la boca de Gran Vía. Colores de las fachadas que dan a la plaza (PES_COL).
// Coordenadas del juego. Plano: 1 m = 0,0139 en horizontal y 0,025 en vertical; el mobiliario va a escala de las personas (1 m = 0,025).
// ?plazaespana=0 o window.__PES_OFF=true lo quitan; estado en window.__PES.
const PES={hecha:0,t:0,n:0,err:null,G:null,C:[93.717,30.15]};window.__PES=PES;
try{if(new URLSearchParams(location.search).get('plazaespana')==='0')window.__PES_OFF=true}catch(e){}
// huella de cada edificio (x,z...), color y tipo (2 enlucido, 3 piedra)
const PES_COL=[
 [[92.319,31.443,92.397,31.233,92.482,31.250,92.623,31.397,92.586,31.504],0.94,0.93,0.9,2]/*Gondomar 12, blanco*/,
 [[92.623,31.397,92.875,31.572,92.776,31.827,92.532,31.774,92.551,31.729,92.506,31.712],0.94,0.93,0.9,2]/*Gran Vía 62, blanco*/,
 [[92.319,31.443,92.586,31.504,92.506,31.712,92.394,31.686,92.373,31.740,92.218,31.705],0.9,0.88,0.83,2]/*Zamora 1*/,
 [[92.218,31.705,92.776,31.827,92.673,32.101,92.197,31.982,92.161,32.078,92.082,32.047],0.88,0.84,0.76,2]/*Gran Vía 64*/,
 [[92.406,32.032,92.673,32.101,92.565,32.364,92.298,32.296],0.8,0.72,0.62,2]/*66*/,
 [[92.200,32.383,92.286,32.125,92.198,32.093,92.111,32.319],0.88,0.86,0.82,2],
 [[92.200,32.383,92.480,32.548,92.565,32.364,92.236,32.275],0.86,0.82,0.74,2]/*68*/,
 [[92.874,29.292,92.833,29.329,92.833,29.400,92.794,29.405,92.787,29.532,92.814,29.553,92.805,29.667,92.889,29.659,92.890,29.634,92.972,29.619,93.023,29.574,93.029,29.498,92.962,29.503,92.970,29.331,92.917,29.340,92.916,29.286],0.8,0.72,0.58,3]/*chalé de la torre*/,
 [[95.199,29.116,95.106,28.898,95.186,28.852,95.185,28.795,95.219,28.773,95.330,29.040],0.8,0.8,0.78,2]/*Pizarro 5*/,
 [[95.355,29.046,95.330,29.040,95.213,28.763,95.306,28.673,95.338,28.672,95.458,28.965,95.447,28.992],0.72,0.62,0.52,2],
 [[95.371,28.753,95.498,28.691,95.592,28.897,95.458,28.965],0.84,0.8,0.72,2]/*9*/,
 [[95.049,28.619,95.306,28.673,95.096,28.876,95.206,29.127,95.062,29.233,95.039,29.225,94.970,29.117,94.982,29.108,94.888,29.005,94.900,28.995,94.859,28.946,95.028,28.779,94.963,28.707],0.8,0.8,0.78,2],
 [[94.786,28.887,94.963,28.707,95.028,28.779,94.859,28.946],0.76,0.74,0.7,2],
 [[94.567,28.681,94.638,28.506,94.806,28.559,94.783,28.610,94.820,28.622,94.843,28.571,94.929,28.597,94.911,28.638,95.003,28.667,94.790,28.875,94.587,28.723],0.83,0.8,0.74,2],
 [[94.686,28.360,94.733,28.254,94.769,28.230,95.045,28.323,94.989,28.460,94.829,28.412,94.839,28.391,94.809,28.381,94.800,28.402],0.7,0.68,0.64,3],
 [[94.933,28.599,94.638,28.506,94.680,28.374,94.989,28.460],0.86,0.83,0.78,2],
 [[94.933,28.599,95.045,28.323,95.161,28.360,95.054,28.615,95.035,28.632],0.78,0.74,0.68,2],
 [[95.490,28.671,95.662,28.676,95.716,28.814,95.592,28.897],0.86,0.62,0.52,2],
 [[95.662,28.676,95.735,28.527,96.001,28.625,95.978,28.676,95.729,28.822],0.84,0.78,0.68,2],
 [[93.521,28.408,93.617,28.207,93.718,28.240,93.697,28.286,93.822,28.328,93.843,28.280,93.877,28.291,93.855,28.340,93.888,28.351,93.818,28.499],0.66,0.69,0.7,3]/*Honduras 1, piedra gris y cristal*/,
 [[93.824,28.486,93.829,28.502,94.087,28.581,94.135,28.550,94.195,28.405,94.002,28.332,93.977,28.386,93.921,28.368,93.947,28.314,93.911,28.302],0.72,0.73,0.73,3],
 [[93.968,27.896,93.881,28.076,93.697,28.018,93.690,28.001,93.777,27.829,93.954,27.875,93.947,27.889],0.8,0.78,0.74,2],
 [[93.881,28.076,93.980,27.885,94.151,27.944,94.065,28.133],0.84,0.82,0.78,2],
 [[93.162,28.364,93.145,28.183,93.159,28.146,93.414,28.224,93.339,28.403],0.88,0.84,0.76,2]/*Fernando Conde, crema*/,
 [[92.972,28.471,92.898,28.323,93.159,28.146,93.145,28.183,93.162,28.364],0.82,0.76,0.66,2],
 [[93.429,28.203,93.408,28.215,93.177,28.151,93.210,28.073,93.312,28.099,93.327,28.064,93.224,28.037,93.262,27.954,93.487,28.026,93.495,28.046],0.78,0.74,0.68,2],
 [[92.908,28.309,92.897,28.287,92.884,28.295,92.861,28.248,92.874,28.240,92.827,28.180,92.828,28.149,93.032,28.020,93.111,28.178],0.86,0.82,0.74,2],
 [[92.736,27.998,92.951,27.864,93.032,28.020,92.828,28.149,92.816,28.126,92.804,28.134,92.772,28.036,92.759,28.044],0.74,0.56,0.46,2],
 [[93.311,27.970,93.435,27.708,93.569,27.743,93.589,27.804,93.487,28.026],0.84,0.82,0.78,2],
 [[95.268,29.819,95.502,29.683,95.428,29.504,95.825,29.274,95.894,29.437,96.072,29.333,96.003,29.168,96.078,29.125,96.014,28.971,95.169,29.459,95.256,29.668,95.215,29.692],0.8,0.78,0.74,2]/*bloques de terrazas*/,
 [[95.816,29.792,95.964,29.706,96.060,29.933,95.912,30.019],0.62,0.38,0.3,2]/*ladrillo y bandas blancas*/,
 [[95.804,30.109,95.909,30.352,96.029,30.281,95.925,30.038],0.62,0.38,0.3,2],
 [[92.450,30.297,92.644,30.293,92.621,30.437,92.427,30.441],0.9,0.84,0.72,2],
 [[92.466,30.715,92.445,30.543,92.688,30.471,92.701,30.595],0.93,0.9,0.84,2],
 [[93.972,31.580,94.057,31.725,93.809,31.904,93.757,31.815,93.804,31.781,93.792,31.760,93.871,31.674,93.862,31.659],0.45,0.46,0.47,2]/*centro médico, gris*/];
function pesPar(a){const P=[];for(let i=0;i<a.length;i+=2)P.push([a[i],a[i+1]]);return P}
function pesColor(gx,gz){if(window.__PES_OFF||gx<91.9||gx>96.1||gz<27.7||gz>32.6)return null;
 for(const c of PES_COL){const P=c.P||(c.P=pesPar(c[0]));if(pgbDentro(gx,gz,P)){const v=.97+.05*(Math.abs(Math.sin(gx*91.3+gz*37.1)*1e4)%1);PES.col=(PES.col||0)+1;return[0,c[1]*v,c[2]*v,c[3]*v,c[4]]}}return null}
// ---- contornos
const PES_GAS=[[93.262,30.508],[93.304,30.552],[92.97,31.19],[93.03,31.243],[92.964,31.392],[92.578,31.009]],   // marquesina y tienda
 PES_FORE=[[93.29,30.475],[93.345,30.545],[93.0,31.42],[92.93,31.41],[92.53,31.01],[92.545,30.96]],   // explanada de la gasolinera
 PES_MURO=[[92.955,29.165],[93.384,29.768],[93.288,29.905],[93.228,30.036],[92.463,30.062],[92.43,30.01]],   // muro del jardín del chalé
 PES_SOLAR=[[94.28,29.972],[94.986,29.557],[95.03,29.872],[94.925,30.3],[94.84,30.425],[94.44,30.415],[94.215,30.335],[94.286,30.13]],
 PES_PLAT=[[94.49,28.9],[94.64,28.945],[94.814,29.14],[94.886,29.318],[94.1,29.787],[94.09,29.735],[94.18,29.66]],   // jardín de los plátanos
 PES_SUR=[[93.62,30.909],[93.737,30.909],[93.906,31.4],[93.8,31.44],[93.586,31.5],[93.377,31.507]];
const pesArco=(a0,a1,r,n)=>{const P=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;P.push([PES.C[0]+Math.cos(a)*r,PES.C[1]+Math.sin(a)*r])}return P};
function pesChk(){if(window.__PES_OFF)return;const ahora=performance.now();if(ahora-PES.t<900)return;PES.t=ahora;if(typeof MAPA==='undefined'||!MAPA)return;
 if(PES.hecha){pesDisco();return}
 for(const p of[[93.72,30.45],[93.32,29.85],[92.85,31.05],[94.6,30.2],[94.3,29.6],[93.7,31.2],[93.62,29.4]])if(sueloRap(p[0],p[1])==null)return;
 let n=0;for(const o of GROUND)if(/^(calzada|verde|aceras)/.test(o.name)&&o.parent&&o.parent.name==='centro')n++;if(n<3)return;
 pesDisco();PES.hecha=-1;setTimeout(()=>{try{pesIsleta()}catch(e){PES.errI=String(e)}try{pesCrea();PES.hecha=1}catch(e){console.warn('plazaespana',e);PES.err=String(e)+' '+String(e.stack).slice(0,500)}},900)}
setInterval(()=>{try{pesChk()}catch(e){}},1000);
// el disco claro (y las rayas en relieve) que tapaban el asfalto de la rotonda: triángulos a ras de suelo de piezas_N y de sus lotes
// Se repasa varias veces (al preparar la zona, el juego vuelve a poner índices de antes): cada malla, a los 1, 2, 4, 8... 128 segundos de aparecer
const PES_LEJOS=new WeakSet(),PES_VEZ=new WeakMap();
function pesDisco(){const[cx,cz]=PES.C;scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||PES_LEJOS.has(o.geometry)||!/^(piezas_\d+|lote|faldon|aceras|verde|verde_paseo|lineas)$/.test(o.name)||(/^(aceras|verde|lineas)/.test(o.name)&&(!PES.isleta||!o.parent||o.parent.name!=='centro'))||o.userData.pes||o.userData.pze)return;const g=o.geometry,p=g.attributes.position,I=g.index;if(!p)return;const ix=j=>I?I.getX(j):j,N=I?I.count:p.count;
  if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<cx-1.3||b.min.x>cx+.7||b.max.z<cz-.7||b.min.z>cz+1.3){PES_LEJOS.add(g);return}const vz=(PES_VEZ.get(g)||0)+1;PES_VEZ.set(g,vz);if(vz>128){PES_LEJOS.add(g);return}if(vz&(vz-1))return;const V=new THREE.Vector3(),ys=sueloRap(cx,cz+.3);if(ys==null)return;const fal=/^(faldon|aceras|verde|lineas)/.test(o.name),ver=/^(verde|lineas)/.test(o.name);let ch=0;
  for(const t of fluTris(o,cx-1.3,cz-.7,cx+.7,cz+1.3)){if(I&&I.getX(t)===I.getX(t+1)&&I.getX(t)===I.getX(t+2))continue;let x=0,z=0,y=-9;for(let k=0;k<3;k++){V.fromBufferAttribute(p,ix(t+k)).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3;y=Math.max(y,V.y)}
   const d=Math.hypot(x-cx,z-cz);if(fal?d<.262||(!ver&&x<93.4&&z>30.4&&pgbDentro(x,z,PES_FORE)):d<.62&&y<ys+(d<.16?.08:d<.27?.05:.03)){const a=ix(t);if(I){I.setX(t+1,a);I.setX(t+2,a)}else{if(p.getX(t+1)===p.getX(a)&&p.getZ(t+1)===p.getZ(a)&&p.getX(t+2)===p.getX(a)&&p.getZ(t+2)===p.getZ(a))continue;for(let k=1;k<3;k++)p.setXYZ(t+k,p.getX(a),p.getY(a),p.getZ(a))}ch++}}
  if(ch){if(I)I.needsUpdate=true;else p.needsUpdate=true;PES.disco=(PES.disco||0)+ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}})}
// la isleta horneada (un óvalo torcido, más grande que la de verdad): se quita su bordillo y su césped y se parchea el asfalto
function pesIsleta(){const[cx,cz]=PES.C,RI=.262;let mat=null,n=0;const L=GROUND.filter(o=>o.parent&&/^(aceras|verde|verde_paseo|calzada|lineas)$/.test(o.name)&&o.parent.name==='centro');const V=new THREE.Vector3(),ys=[];
 const cal=L.find(o=>o.name==='calzada');if(!cal)return;const rc=new THREE.Raycaster();const N=48,R0=RI+.012,Y=[];for(let i=0;i<N;i++){const a=i/N*6.28319;rc.set(new THREE.Vector3(cx+Math.cos(a)*R0,3,cz+Math.sin(a)*R0),new THREE.Vector3(0,-1,0));rc.far=4;const h=rc.intersectObject(cal,false).filter(q=>q.point.y<1.9);Y.push(h.length?h[0].point.y:null)}
 const med=Y.filter(y=>y!=null).sort((a,b)=>a-b)[N>>1];if(med==null)return;
 const T=L.concat([]);scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.name==='lineas'&&o.parent&&o.parent.name==='centro'&&!T.includes(o))T.push(o)});
 for(const o of T){if(o===cal)continue;const g=o.geometry,p=g.attributes.position,I=g.index;let ch=0;const M=I?I.count:p.count;for(let t=0;t+2<M;t+=3){const a=I?I.getX(t):t;let x=0,z=0;for(let k=0;k<3;k++){V.fromBufferAttribute(p,I?I.getX(t+k):t+k).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3}
   if(Math.hypot(x-cx,z-cz)>RI&&!(o.name==='aceras'&&x<93.4&&pgbDentro(x,z,PES_FORE)))continue;if(I){I.setX(t+1,a);I.setX(t+2,a)}else for(let k=1;k<3;k++)p.setXYZ(t+k,p.getX(a),p.getY(a),p.getZ(a));ch++}
  if(ch){n+=ch;if(I)I.needsUpdate=true;else p.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}}
 const pos=[],uv=[],id=[];pos.push(cx,Y.reduce((s,y)=>s+(y??med),0)/N,cz);for(let i=0;i<N;i++){const a=i/N*6.28319;pos.push(cx+Math.cos(a)*R0,(Y[i]??med)+.0002,cz+Math.sin(a)*R0)}pos[1]+=.0012;for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*4,pos[i+2]*4);
 for(let i=0;i<N;i++)id.push(0,1+(i+1)%N,1+i);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();
 const o=new THREE.Mesh(g,cal.material);o.name='calzada_pes';o.receiveShadow=true;o.userData.pes=1;o.userData.noLote=true;o.userData.pze=1;scene.add(o);o.updateMatrixWorld(true);try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}GROUND.push(o);PES.isleta=n}
// esconde lo del catastro (y sus detalles) dentro de un contorno, por encima del suelo
function pesOculta(P,margen,raiz=scene){const c=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]),Q=P.map(p=>{const d=Math.hypot(p[0]-c[0],p[1]-c[1])||1;return[p[0]+(p[0]-c[0])/d*margen,p[1]+(p[1]-c[1])/d*margen]});
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of Q){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const V=new THREE.Vector3(),M=new THREE.Matrix4(),W=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0);let n=0;
 raiz.traverse(o=>{if(!o.isMesh||o.userData.pes||o.userData.pze)return;const ed=o.userData.edf||(o.parent&&o.parent.userData&&o.parent.userData.edf);if(!/^(edificios|piezas|faldon)/.test(o.name)&&!ed)return;
  if(o.isInstancedMesh){if(o.userData.arrB)return;let ch=0;const A=o.instanceMatrix.array,w=o.matrixWorld.elements;for(let i=0,k=0;i<o.count;i++,k+=16){if(A[k]===0&&A[k+5]===0)continue;const a=A[k+12],b=A[k+13],c=A[k+14],x=w[0]*a+w[4]*b+w[8]*c+w[12];if(x<x0||x>x1)continue;const z=w[2]*a+w[6]*b+w[10]*c+w[14];if(z<z0||z>z1)continue;if(pgbDentro(x,z,Q)){o.setMatrixAt(i,Z);ch++}}if(ch){o.instanceMatrix.needsUpdate=true;n+=ch}return}
  const g=o.geometry,p=g.attributes.position,I=g.index;if(!p)return;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<x0||b.min.x>x1||b.max.z<z0||b.min.z>z1)return;const N=I?I.count:p.count;let ch=0;
  let ce=o.userData.pesC;if(!ce||ce.p!==p||ce.I!==I||ce.a.length!==(N/3|0)*2||(!I&&ce.v!==p.version)){const a=new Float32Array((N/3|0)*2);for(let t=0,q=0;t+2<N;t+=3,q+=2){let x=0,z=0;for(let k=0;k<3;k++){V.fromBufferAttribute(p,I?I.getX(t+k):t+k).applyMatrix4(o.matrixWorld);x+=V.x/3;z+=V.z/3}a[q]=x;a[q+1]=z}ce=o.userData.pesC={p,I,v:p.version,a}}
  for(let t=0,q=0;t+2<N;t+=3,q+=2){const x=ce.a[q],z=ce.a[q+1];if(x<x0||x>x1||z<z0||z>z1)continue;const a=I?I.getX(t):t;if(I&&I.getX(t+1)===a&&I.getX(t+2)===a)continue;
   if(x<x0||x>x1||z<z0||z>z1||!pgbDentro(x,z,Q))continue;if(I){I.setX(t+1,a);I.setX(t+2,a)}else for(let k=1;k<3;k++)p.setXYZ(t+k,p.getX(t),p.getY(t),p.getZ(t));ch++}
  if(ch){n+=ch;if(I)I.needsUpdate=true;else p.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});PES.oc=(PES.oc||0)+n;return n}
let PES_M=null;
function pesMats(){if(PES_M)return PES_M;let s=61;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 const tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const gr=(x,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=rn()<.5?`rgba(0,0,0,${a*rn()})`:`rgba(255,255,255,${a*rn()})`;x.fillRect(rn()*w,rn()*h,1+rn()*2.5,1+rn()*2.5)}};
 const S=(o,c)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.88},c?{color:c}:{},o));
 const M=PES_M={
  LOS:S({map:tx(256,256,(x,w,h)=>{x.fillStyle='#8f8a80';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<3;i++){const v=172+rn()*22|0;x.fillStyle=`rgb(${v},${v-4},${v-12})`;x.fillRect(((i+(j%2)*.5)%3)*85.3+1.5,j*64+1.5,82.5,61);if((i+(j%2)*.5)>2)x.fillRect(1,j*64+1.5,41,61)}gr(x,w,h,7000,.11)})}),
  BOR:S({},0xb3aea3),GRA:S({map:tx(128,128,(x,w,h)=>{x.fillStyle='#a9a294';x.fillRect(0,0,w,h);gr(x,w,h,5200,.2)})}),
  // mampostería de granito irregular con junta clara y manchas de humedad
  MAM:S({map:tx(512,256,(x,w,h)=>{x.fillStyle='#8d8372';x.fillRect(0,0,w,h);let y=2;while(y<h){const H=26+rn()*22;let X=-rn()*40;while(X<w+40){const L=28+rn()*58,v=rn()*34;x.fillStyle=`rgb(${150+v|0},${140+v|0},${120+v*.9|0})`;x.beginPath();const e=4+rn()*5;
     x.moveTo(X+e,y+rn()*4);x.lineTo(X+L-e,y+rn()*4);x.lineTo(X+L-1.5,y+e+3);x.lineTo(X+L-2,y+H-e);x.lineTo(X+L-e,y+H-2-rn()*3);x.lineTo(X+e,y+H-2-rn()*3);x.lineTo(X+1.5,y+H-e);x.lineTo(X+1.5,y+e);x.fill();X+=L}y+=H}
     gr(x,w,h,16000,.13);for(let i=0;i<14;i++){const X=rn()*w,g=x.createLinearGradient(0,0,0,h*.7);g.addColorStop(0,'rgba(40,42,30,.34)');g.addColorStop(1,'rgba(40,42,30,0)');x.fillStyle=g;x.fillRect(X,0,8+rn()*30,h*.7)}})}),
  GRF:S({map:tx(1024,128,(x,w,h)=>{x.fillStyle='#b9b6ad';x.fillRect(0,0,w,h);const C=['#1c1d20','#e9e7e0','#2f6ea8','#c43b5b','#3f8f5a','#e0a92e','#6b4a9a','#17181a','#d8d5cc'];
     for(let i=0;i<13;i++){const X=i*w/13+rn()*20,W=60+rn()*36,c=C[(rn()*C.length)|0];x.fillStyle=c;x.globalAlpha=.85;x.beginPath();x.moveTo(X,h*.86);x.bezierCurveTo(X-14,h*.2,X+W*.3,h*.1,X+W*.5,h*.22);x.bezierCurveTo(X+W*.8,h*.05,X+W+12,h*.4,X+W,h*.88);x.fill();x.globalAlpha=1;
      x.strokeStyle=c==='#1c1d20'||c==='#17181a'?'#e9e7e0':'#141416';x.lineWidth=3.5;x.stroke();x.lineWidth=4+rn()*2;const n=2+(rn()*3|0);for(let k=0;k<n;k++){const a=X+10+k*W*.8/n,q=()=>rn()*22-11;x.beginPath();x.moveTo(a+q()*.3,h*(.68+rn()*.12));for(let e=0;e<3;e++)x.bezierCurveTo(a+q(),h*(.25+rn()*.5),a+14+q(),h*(.2+rn()*.5),a+6+q(),h*(.3+rn()*.45));x.stroke()}if(rn()<.5){x.lineWidth=1.8;x.strokeStyle='#2b2b2e';x.beginPath();x.moveTo(X-8,h*.3);for(let e=0;e<8;e++)x.lineTo(X-8+e*5,h*(.12+rn()*.22));x.stroke()}}gr(x,w,h,5000,.1);x.fillStyle='rgba(60,58,50,.35)';x.fillRect(0,h*.93,w,h*.07)})}),
  TEJ:S({map:tx(128,128,(x,w,h)=>{x.fillStyle='#b5553a';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){const g=x.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'#7d3423');g.addColorStop(.5,'#cf7250');g.addColorStop(1,'#8a3d28');x.fillStyle=g;x.fillRect(i*16,0,16,h)}x.fillStyle='rgba(50,18,10,.32)';for(let j=0;j<8;j++)x.fillRect(0,j*16,w,2.5);gr(x,w,h,2500,.16)})}),
  CUB:S({map:tx(128,128,(x,w,h)=>{x.fillStyle='#8a4f3f';x.fillRect(0,0,w,h);x.fillStyle='#754033';for(let i=0;i<16;i++)x.fillRect(i*8,0,2.5,h);gr(x,w,h,2600,.14)})}),
  LUC:S({roughness:.5},0xd9d3bd),FAL:S({roughness:.45},0x23262b),NAR:S({roughness:.5},0xe0701c),ROJ:S({roughness:.5},0xc4262b),BLA:S({roughness:.6},0xecebe6),PIN:S({},0xe9e5da),AZU:S({roughness:.42,metalness:.3},0x27549a),VER:S({roughness:.5,metalness:.25},0x26402f),
  NEG:S({roughness:.55,metalness:.3},0x232528),MAD:S({},0x5d4633),AMA:S({roughness:.5},0xeab11d),AMP:S({roughness:.6},0xd9a03a),VID:S({roughness:.12,metalness:.35},0x46606e),HOR:S({},0xa8a59d),
  LUZ:S({emissive:0xfff0cf,emissiveIntensity:.25},0xf3f1e8),FOC:S({emissive:0xffe2b0,emissiveIntensity:.15,roughness:.4},0xe8e6df),
  BLN:S({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},0xdedcd4),AMR:S({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},0xd9b13c),
  BUG:S({alphaTest:.45,side:THREE.DoubleSide,map:tx(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<620;i++){x.fillStyle=['#c0308c','#d24aa0','#a8257c','#e070b4','#b8359a','#3f6b2c','#4f7d36'][(rn()*7)|0];x.save();x.translate(rn()*w,rn()*h);x.rotate(rn()*6.3);x.beginPath();x.ellipse(0,0,7+rn()*5,4+rn()*3,0,0,7);x.fill();x.restore()}})}),
  SETP:S({roughness:1},0x5d8a38),SET:S({},0x3d6a2f),FLO:S({map:tx(128,128,(x,w,h)=>{x.fillStyle='#2f5a26';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){x.fillStyle=['#c9182b','#e02a3a','#a81224','#3f6d30'][(rn()*4)|0];x.beginPath();x.arc(rn()*w,rn()*h,2+rn()*3.5,0,7);x.fill()}})}),
  VAL:S({roughness:.6,map:tx(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1f7fb5');g.addColorStop(1,'#8fd0e0');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#e9d9a6';x.beginPath();x.moveTo(0,h);x.lineTo(0,h*.8);x.quadraticCurveTo(w*.5,h*.62,w,h*.84);x.lineTo(w,h);x.fill();x.fillStyle='#2f6b4a';x.beginPath();x.moveTo(w*.5,h*.62);x.quadraticCurveTo(w*.7,h*.3,w*.83,h*.44);x.quadraticCurveTo(w*.95,h*.36,w,h*.55);x.lineTo(w,h*.66);x.fill();
     x.fillStyle='#fff';x.font='bold 62px Arial,sans-serif';x.fillText('Illas Cíes',28,86);x.font='30px Arial,sans-serif';x.fillText('a 40 minutos en barco',30,130)})}),
  DIR:S({roughness:.5,map:tx(256,256,(x,w,h)=>{const T=['Centro','Porto','Estación','Castrelos','Samil'];for(let i=0;i<5;i++){x.fillStyle='#8a6a10';x.fillRect(0,i*51.2,w,51.2);x.fillStyle='#efb21e';x.fillRect(3,i*51.2+3,w-6,45);x.fillStyle='#15161a';x.font='bold 30px Arial,sans-serif';x.fillText('◄ '+T[i],14,i*51.2+36)}})}),
  TOT:S({roughness:.5,map:tx(128,256,(x,w,h)=>{x.fillStyle='#23262b';x.fillRect(0,0,w,h);x.fillStyle='#e0701c';x.fillRect(0,0,w,64);x.fillStyle='#fff';x.font='bold 22px Arial,sans-serif';x.textAlign='center';x.fillText('GASOLINEIRA',w/2,40,w-10);x.font='bold 26px Arial,sans-serif';['95  1,489','98  1,639','DS  1,429'].forEach((t,i)=>{x.fillStyle='#0f1113';x.fillRect(8,78+i*56,w-16,44);x.fillStyle='#ffc93c';x.fillText(t,w/2,109+i*56,w-26)})})})};
 if(typeof arbSeto==='function')arbSeto(M.SET);return M}
// noche: farolas y techo de la gasolinera
function pesNoche(){let n=0;try{n=CIELO.nf||0}catch(e){}const k=THREE.MathUtils.smoothstep(n,.15,.6),M=PES_M;M.FOC.emissiveIntensity=.15+3.2*k;M.LUZ.emissiveIntensity=.25+1.5*k}
function pesCrea(){const t0=performance.now(),LT=!!window.LITE,M=pesMats(),G=new THREE.Group();G.name='praza_espana_borde';PES.G=G;const PARTS=new Map(),CH=[],add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)},H=.0139,E=.025;
 let sd=733;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,[CX,CZ]=PES.C,caja=pgbCaja,cil=pgbCil;
 // altura del suelo base (sin bordillos): calzada + acera, o césped
 const rc=new THREE.Raycaster(),AB=new THREE.Vector3(0,-1,0),SU=GROUND.filter(o=>o.parent&&/^(calzada|verde|tierra)/.test(o.name));rc.firstHitOnly=true;
 const cal=(x,z)=>{rc.set(new THREE.Vector3(x,3,z),AB);rc.far=4;let y=null;for(const h of rc.intersectObjects(SU,false)){if(h.point.y>1.9)continue;const v=h.point.y+(/^verde/.test(h.object.name)?-.014:/^tierra/.test(h.object.name)?.002:0);if(y==null||v>y)y=v}return y==null?groundY(x,z):y};
 const LOSAS=[],alt=(x,z)=>{let m=null;for(const L of LOSAS)if(pgbDentro(x,z,L.P))m=Math.max(m||0,L.a);if(m!==null)return cal(x,z)+m;const y=sueloRap(x,z);return y==null?cal(x,z):y};
 // losa de acera: contorno con el suelo de debajo, bordillo alrededor
 const losa=(P,a,mat,bor=true)=>{const pos=[],uv=[],bp=[],T=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]),Y=new Map(),y=(p)=>{const k=p[0].toFixed(4)+','+p[1].toFixed(4);let v=Y.get(k);if(v===undefined){v=cal(p[0],p[1])+a;Y.set(k,v)}return v};
  const tri=(A,B,C,n)=>{const l=[[A,B],[B,C],[C,A]].map(q=>Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1])),m=Math.max(...l);if(m>.075&&n<9){const i=l.indexOf(m),R=[A,B,C],p=R[i],q=R[(i+1)%3],r=R[(i+2)%3],h=[(p[0]+q[0])/2,(p[1]+q[1])/2];tri(p,h,r,n+1);tri(h,q,r,n+1);return}
    const up=(B[1]-A[1])*(C[0]-A[0])-(B[0]-A[0])*(C[1]-A[1])>0;for(const p of up?[A,B,C]:[A,C,B]){pos.push(p[0],y(p),p[1]);uv.push(p[0]/(H*4.5),p[1]/(H*4.5))}};
  for(const t of T)tri(P[t[0]],P[t[1]],P[t[2]],0);
  if(bor)for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.04)),L=(t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];for(let k=0;k<n;k++){const u=L(k/n),v=L((k+1)/n),yu=cal(u[0],u[1])+a+.0006,yv=cal(v[0],v[1])+a+.0006,l=Math.hypot(v[0]-u[0],v[1]-u[1]),g=new THREE.BoxGeometry(l*.98,.03,.006);
    g.rotateZ(Math.atan2(yv-yu,l));g.rotateY(-Math.atan2(v[1]-u[1],v[0]-u[0]));g.translate((u[0]+v[0])/2,(yu+yv)/2-.015,(u[1]+v[1])/2);add(M.BOR,g)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const o=new THREE.Mesh(g,mat);o.name='acera_plazaespana';o.receiveShadow=true;o.userData.pes=1;o.userData.noLote=true;G.add(o);o.updateMatrixWorld(true);try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}GROUND.push(o);LOSAS.push({P,a})};
 const choque=(x,z,w,h,d,ry,y)=>CH.push(caja(w,h,d,x,y+h/2,z,ry));
 // pared entre a y b con el suelo de debajo: f(tramo) con ángulo y altura
 const tramos=(a,b,paso,f)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/paso)),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<n;i++){const t=(i+.5)/n;f(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,L/n,ry,i,n)}};
 const uvs=(g,u,v,du=0)=>{const t=g.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)*u+du,t.getY(i)*v);return g};
 // ---- aceras
 losa([PES_MURO[1],PES_MURO[2],PES_MURO[3],...pesArco(189,232,.425,12)],.022,M.LOS,false);
 losa([PES_SOLAR[0],PES_SOLAR[7],PES_SOLAR[6],...pesArco(25,-15,.452,10)],.022,M.LOS);
 losa(PES_PLAT,.01,M.LOS);losa(PES_SUR,.01,M.LOS);
 losa([[93.6,31.0],[93.73,31.0],[93.81,31.34],[93.6,31.4],[93.48,31.35],[93.5,31.2]],.026,M.SETP);
 losa(PES_FORE,.024,M.HOR);
 // ---- marcas viales: arcos discontinuos de los carriles, línea de borde de la isleta y zigzag del bus
 const cinta=(m,A,B,w)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/L*w/2,nz=(B[0]-A[0])/L*w/2,q=[[A[0]+nx,A[1]+nz],[B[0]+nx,B[1]+nz],[B[0]-nx,B[1]-nz],[A[0]-nx,A[1]-nz]],pos=[],id=(B[1]-A[1])*0;for(const k of[0,1,2,0,2,3])pos.push(q[k][0],cal(q[k][0],q[k][1])+.0011+id,q[k][1]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const p=g.attributes.position.array;for(let k=0;k<18;k+=9)for(let c=0;c<3;c++){const t=p[k+3+c];p[k+3+c]=p[k+6+c];p[k+6+c]=t}g.computeVertexNormals()}g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(12),2));add(m,g)};
 for(const[r,d,h]of[[.222,9,13],[.292,8,11],[.362,6.5,9]])for(let a=0;a<360-h*.5;a+=d+h){const P=pesArco(a+r*40,a+r*40+d,r,3);for(let i=1;i<P.length;i++)cinta(M.BLN,P[i-1],P[i],.0034)}
 {const P=pesArco(0,360,.166,72);for(let i=1;i<P.length;i++)if(i%6)cinta(M.BLN,P[i-1],P[i],.0024)}
 {const P=pesArco(192,229,.404,14),Q=pesArco(192,229,.419,14);for(let i=1;i<P.length;i++)cinta(M.AMR,i%2?P[i-1]:Q[i-1],i%2?Q[i]:P[i],.0024)}
 // ---- chalé de la torre: muro, balaustrada, pérgola
 {const HM=.066,GR=.012,Y=(x,z)=>alt(x,z);
  const pared=(a,b,h,rico)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),y0=Math.min(Y(a[0],a[1]),Y(b[0],b[1]))-.012,y1=Math.max(Y(a[0],a[1]),Y(b[0],b[1]))+h,ry=-Math.atan2(b[1]-a[1],b[0]-a[0]),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   add(M.MAM,uvs(caja(L,y1-y0,GR,mx,(y0+y1)/2,mz,ry),L/.14,(y1-y0)/.075));add(M.GRA,caja(L+GR,.0055,GR+.007,mx,y1+.002,mz,ry));add(M.GRA,caja(L,.014,GR+.004,mx,y0+.018,mz,ry));choque(mx,mz,L,y1-y0+.03,GR+.004,ry,y0);
   const n=Math.max(1,Math.round(L/(rico?.085:.16)));for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;add(M.GRA,caja(.0125,y1-y0+.003,GR+.0065,x,(y0+y1)/2,z,ry));if(rico){add(M.GRA,caja(.011,.031,.011,x,y1+.018,z,ry));if(i%2===0||LT===false)add(M.GRA,caja(.0135,.004,.0135,x,y1+.0345,z,ry))}}
   if(!rico)return;const nb=Math.round(L/(LT?.012:.0068)),lat=LT?new THREE.CylinderGeometry(.0018,.0018,.021,5):new THREE.LatheGeometry([[.0021,0],[.0021,.002],[.0012,.0035],[.0024,.0085],[.0011,.0155],[.0021,.0185],[.0021,.021]].map(q=>new THREE.Vector2(q[0],q[1]-.0105)),7);
   for(let i=0;i<nb;i++){const t=(i+.5)/nb,g=lat.clone();g.translate(a[0]+(b[0]-a[0])*t,y1+.0155,a[1]+(b[1]-a[1])*t);add(M.GRA,g)}
   add(M.GRA,caja(L,.0035,.0095,mx,y1+.0275,mz,ry));
   // pérgola: pies derechos, dos vigas y viguetas
   const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let nx=-uz,nz=ux;if((92.95-mx)*nx+(29.7-mz)*nz<0){nx=-nx;nz=-nz}const D=.042,yp=y1+.076;
   for(const o of[.002,D]){add(M.GRA,caja(L+.01,.0055,.0065,mx+nx*o,yp,mz+nz*o,ry));const k=Math.max(2,Math.round(L/.075));for(let i=0;i<=k;i++){const t=i/k;add(M.GRA,caja(.0065,yp-y1,.0065,a[0]+(b[0]-a[0])*t+nx*o,(yp+y1)/2,a[1]+(b[1]-a[1])*t+nz*o,ry))}}
   const nv=Math.round(L/.026);for(let i=0;i<=nv;i++){const t=i/nv;add(M.GRA,caja(.004,.0042,D+.016,a[0]+(b[0]-a[0])*t+nx*D/2,yp+.0045,a[1]+(b[1]-a[1])*t+nz*D/2,ry))}
   if(typeof arbPon==='function'){const k=Math.round(L/.04);for(let i=0;i<k;i++){const t=(i+.5)/k,q=.012+rn()*.045,x=a[0]+(b[0]-a[0])*t+nx*q,z=a[1]+(b[1]-a[1])*t+nz*q,c=rn();arbPon(x,y1+.01,z,.022+rn()*.012,.055+rn()*.035,'ma',c<.5?0x4f7a3a:0x5f8a40)}}
   for(let i=0,k=Math.round(L/.024);i<k;i++){if(rn()<.22)continue;const t=(i+rn())/k,q=rn()*.05-.006,g=new THREE.IcosahedronGeometry(1,LT?1:2),p=g.attributes.position,o=rn()*9;for(let j=0;j<p.count;j++){const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j),f=1+.22*Math.sin(X*4+o)*Math.cos(Y*5+Z*3+o);p.setXYZ(j,X*f,Y*f,Z*f)}
    g.scale(.016+rn()*.012,.013+rn()*.016,.014+rn()*.01);g.computeVertexNormals();const arr=rn()<.45;g.translate(a[0]+(b[0]-a[0])*t+nx*q,arr?yp+.008+rn()*.012:y1+.022+rn()*.045,a[1]+(b[1]-a[1])*t+nz*q);add(M.BUG,uvs(g,2,1.4))}};
  const A=PES_MURO,ent=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  pared(A[1],A[2],HM,true);pared(A[2],A[3],HM,true);const f=ent(A[1],A[0],.24),o=ent(A[3],A[4],.2);pared(A[1],f,HM,true);pared(A[3],o,HM,true);
  for(const[p,q]of[[f,A[0]],[o,A[4]]])for(let i=0;i<3;i++)pared(ent(p,q,i/3),ent(p,q,(i+1)/3),HM*(.8-.12*i),false);
  // torre: cuerpo de piedra, galería de cinco arcos por cara, alero oscuro y tejado a cuatro aguas con pináculos
  const tx=92.945,tz=29.5,s=.062,yb=pgbEdif(tx,tz);if(yb>0){const y0=yb-.05,y1=yb+.098,ry=.6,W=(x,z)=>[tx+x*Math.cos(ry)+z*Math.sin(ry),tz-x*Math.sin(ry)+z*Math.cos(ry)];
   add(M.GRA,caja(s*2,y1-y0,s*2,tx,(y0+y1)/2,tz,ry));add(M.GRA,caja(s*2+.006,.005,s*2+.006,tx,yb+.035,tz,ry));add(M.MAD,caja(s*2+.034,.005,s*2+.034,tx,y1+.002,tz,ry));
   const g=new THREE.ConeGeometry(1,1,4,1);g.rotateY(Math.PI/4);g.scale((s+.018)*1.414,.036,(s+.018)*1.414);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*10,u.getY(i)*2);g.rotateY(ry);g.translate(tx,y1+.0225,tz);add(M.TEJ,g);
   add(M.NEG,cil(.0006,.0009,.03,tx,y1+.052,tz,5));for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const[x,z]=W(a*(s+.012),b*(s+.012));add(M.GRA,new THREE.SphereGeometry(.0042,7,5).translate(x,y1+.011,z));add(M.GRA,cil(.0012,.002,.008,x,y1+.006,z,6))}
   for(let c=0;c<4;c++){const ra=ry+c*Math.PI/2;for(let i=0;i<4;i++){const o=(i-1.5)*.0265,hv=.036,w=.0165,sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,hv-w/2);sh.absarc(0,hv-w/2,w/2,0,Math.PI,false);sh.lineTo(-w/2,0);
      for(const[m,k,d]of[[M.PIN,1.24,.0006],[M.VID,1,.0012]]){const v=new THREE.ShapeGeometry(sh,6);v.scale(k,k,1);v.translate(o,k>1?-.003:0,s+d);v.rotateY(ra);v.translate(tx,yb+.045,tz);add(m,v)}}}}
  // verde del jardín: magnolio grande, palmera y arbolado
  if(typeof arbPon==='function')for(const[x,z,r,h,e,c]of[[93.17,29.9,.085,.34,'fr',0x3a5f2c],[93.05,29.96,.06,.22,'fr',0x4f7d3a],[93.29,29.74,.045,.17,'fr',0x5c8a3f],[93.2,29.62,.05,.2,'fr',0x47703a],[92.62,29.92,.055,.21,'fr',null],[92.75,29.95,.05,.18,'fr',null],[92.8,29.72,.04,.24,'pa',null]])arbPon(x,cal(x,z)+.012,z,r,h,e,c)}
 // ---- gasolinera
 {pesOculta(PES_GAS,.03);for(const t of[5000,14000,30000])setTimeout(()=>{try{pesOculta(PES_GAS,.03)}catch(e){}},t);
  const y0=Math.max(...PES_GAS.map(p=>cal(p[0],p[1])))+.024,yt=y0+.135,A=PES_GAS,R=[A[0],A[1],[93.0,31.13],[92.7,30.9]],g=pgbTapa(R,yt+.0262);{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)*.6+p.getZ(i)*.8)/.06,(p.getX(i)*.8-p.getZ(i)*.6)/.06)}
  add(M.CUB,g);{const b=pgbTapa(R,yt);const p=b.index;for(let i=0;i<p.count;i+=3){const q=p.getX(i+1);p.setX(i+1,p.getX(i+2));p.setX(i+2,q)}b.computeVertexNormals();add(M.LUZ,b)}
  for(let i=0;i<4;i++){const a=R[i],b=R[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;add(M.FAL,caja(L+.01,.03,.01,x,yt+.014,z,ry));add(M.NAR,caja(L+.012,.0045,.012,x,yt+.0045,z,ry))}
  // lucernarios en tiras, cada vez más cortas hacia la punta
  for(let i=0;i<9;i++){const t=.1+i*.088,L0=[R[0][0]+(R[3][0]-R[0][0])*t,R[0][1]+(R[3][1]-R[0][1])*t],L1=[R[1][0]+(R[2][0]-R[1][0])*t,R[1][1]+(R[2][1]-R[1][1])*t],a=[L0[0]+(L1[0]-L0[0])*.18,L0[1]+(L1[1]-L0[1])*.18],b=[L0[0]+(L1[0]-L0[0])*.82,L0[1]+(L1[1]-L0[1])*.82];
   add(M.LUC,caja(Math.hypot(b[0]-a[0],b[1]-a[1]),.007,.014,(a[0]+b[0])/2,yt+.029,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0])))}
  const eje=t=>[93.27+(92.86-93.27)*t,30.56+(31.0-30.56)*t],ux=-.682,uz=.731,ry=-Math.atan2(uz,ux);
  for(const[t,o]of[[.1,0],[.36,.05],[.36,-.05],[.68,.1],[.68,-.1],[.97,.13],[.97,-.13]]){const[x,z]=eje(t),X=x-uz*o,Z=z+ux*o;add(M.BLA,caja(.0095,.135,.0095,X,y0+.0675,Z,ry));add(M.FAL,caja(.0115,.02,.0115,X,y0+.01,Z,ry));choque(X,Z,.012,.12,.012,ry,y0)}
  for(const[t,o]of[[.36,0],[.6,.055],[.6,-.055],[.84,.07],[.84,-.07]]){const[x,z]=eje(t),X=x-uz*o,Z=z+ux*o;add(M.BOR,caja(.07,.005,.022,X,y0+.0025,Z,ry));for(const k of[-.018,.018]){const px=X+ux*k,pz=Z+uz*k;add(M.BLA,caja(.017,.04,.012,px,y0+.025,pz,ry));add(M.NAR,caja(.0175,.009,.0125,px,y0+.0495,pz,ry));add(M.NEG,caja(.0118,.012,.0128,px,y0+.034,pz,ry));for(const q of[-1,1])add(M.NEG,cil(.0009,.0009,.022,px+ux*.0095*q,y0+.026,pz+uz*.0095*q,5))}choque(X,Z,.06,.05,.016,ry,y0)}
  // tienda acristalada en la parte ancha
  {const P=[[92.69,30.925],[92.985,31.165],[93.02,31.243],[92.962,31.385],[92.59,31.01]],yy=y0+.1;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=-Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,vit=i<2;
     add(vit?M.VID:M.PIN,caja(L,.1,.006,x,y0+.05,z,r));add(M.FAL,caja(L+.006,.016,.012,x,yy-.002,z,r));if(vit){add(M.NAR,caja(L+.006,.004,.0125,x,yy-.012,z,r));const n=Math.round(L/.035);for(let k=0;k<=n;k++)add(M.BLA,caja(.0025,.092,.0085,a[0]+(b[0]-a[0])*k/n,y0+.046,a[1]+(b[1]-a[1])*k/n,r))}else add(M.GRA,caja(L,.02,.009,x,y0+.01,z,r));choque(x,z,L,.1,.01,r,y0)}
   add(M.CUB,pgbTapa(P,yy+.004))}
  // tótem de precios y jardinera de la punta
  {const x=93.315,z=30.51,y=alt(x,z);add(M.NEG,caja(.032,.13,.006,x,y+.075,z,-.9));for(const s of[1,-1]){const q=new THREE.PlaneGeometry(.03,.126);q.translate(0,0,.0034);if(s<0)q.rotateY(Math.PI);q.rotateY(-.9);q.translate(x,y+.075,z);add(M.TOT,q)}choque(x,z,.034,.12,.01,-.9,y)}}
 // ---- solar de Pizarro: tapia con grafitis y matorral
 {const P=PES_SOLAR;let du=0;for(let i=0;i<P.length;i++)tramos(P[i],P[(i+1)%P.length],.17,(x,z,L,ry)=>{const y=cal(x,z)+.016,h=.054;add(M.GRF,uvs(caja(L,h,.006,x,y+h/2-.004,z,ry),L/.62,1,du));du+=L/.62;add(M.BOR,caja(L+.002,.004,.0095,x,y+h-.003,z,ry));choque(x,z,L,h,.01,ry,y-.004)});
  if(typeof arbPon==='function'){let n=0;for(let i=0;i<400&&n<(LT?10:46);i++){const x=94.2+rn()*.82,z=29.58+rn()*.94;if(!pgbDentro(x,z,P)||!pgbDentro(x+.05,z,P)||!pgbDentro(x-.05,z,P)||!pgbDentro(x,z+.05,P)||!pgbDentro(x,z-.05,P))continue;const a=rn();arbPon(x,cal(x,z)+.012,z,.03+rn()*.03,a<.7?.045+rn()*.05:.12+rn()*.1,a<.7?'ma':'fr',[0x4a7234,0x587f3b,0x3f662f,0x6a8a44][(rn()*4)|0]);n++}}}
 // ---- casas blancas de Gran Vía: dos plantas, ventanas corridas y tejado de teja
 const casa=(x,z,a,b,ry,h,muro)=>{const y=cal(x,z)+.01;add(muro,caja(a,h,b,x,y+h/2,z,ry));add(M.GRA,caja(a+.004,.012,b+.004,x,y+.006,z,ry));add(M.PIN,caja(a+.02,.005,b+.02,x,y+h+.002,z,ry));
  const c=pgbTronco([[-a/2-.012,-b/2-.012],[a/2+.012,-b/2-.012],[a/2+.012,b/2+.012],[-a/2-.012,b/2+.012]],[[-a/2+b/2,-.002],[a/2-b/2,-.002],[a/2-b/2,.002],[-a/2+b/2,.002]],0,.034);const p=c.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push((p.getX(i)+p.getZ(i)*.3)/.07,p.getY(i)/.03);c.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));c.rotateY(ry);c.translate(x,y+h+.0045,z);add(M.TEJ,c);
  for(const[L,D,g]of[[a,b,0],[b,a,Math.PI/2],[a,b,Math.PI],[b,a,-Math.PI/2]])for(const q of[.022,.022+h/2])for(let i=0,n=Math.max(2,Math.round(L/.042));i<n;i++)for(const[m,w,k,d]of[[M.GRA,.026,.034,.0006],[M.VID,.022,.03,.0012]]){const v=new THREE.PlaneGeometry(w,k);v.translate((i+.5)/n*L-L/2,q+.02,D/2+d);v.rotateY(ry+g);v.translate(x,y,z);add(m,v)}
  choque(x,z,a,h,b,ry,y)};
 casa(93.625,29.372,.165,.105,-.45,.15,M.BLA);casa(94.505,29.09,.13,.09,1.15,.13,M.BLA);casa(94.45,29.41,.14,.1,.5,.13,M.PIN);
 // muretes de piedra con seto en las puntas
 const murete=(P,h)=>{for(let i=1;i<P.length;i++)tramos(P[i-1],P[i],.12,(x,z,L,ry)=>{const y=alt(x,z)-.004;add(M.MAM,uvs(caja(L+.002,h,.009,x,y+h/2,z,ry),L/.14,h/.075));add(M.GRA,caja(L+.004,.0035,.012,x,y+h,z,ry));choque(x,z,L,h,.011,ry,y)})};
 murete([[93.33,29.215],[93.585,29.575],[93.68,29.595],[93.9,29.1]],.03);murete([[94.19,29.68],[94.8,29.31],[94.745,29.165],[94.6,28.99]],.034);murete([[94.24,30.62],[94.2,30.72],[94.29,31.03],[94.44,31.32]],.03);
 {const P=[[93.35,29.21],[93.59,29.545],[93.67,29.565],[93.88,29.1]];for(let i=1;i<P.length;i++)tramos(P[i-1],P[i],.1,(x,z,L,ry)=>add(M.SET,caja(L+.002,.034,.016,x,cal(x,z)+.027,z,ry)))}
 // ---- macizo de flores en la boca de Gran Vía y jardín del triángulo sur
 const macizo=(x,z,a,b,ry,y)=>{const d=(r,h,m,k=1)=>{const g=new THREE.CylinderGeometry(r,r*1.02,h,30);g.scale(a*k,1,b*k);g.rotateY(ry);g.translate(x,y+h/2,z);add(m,g)};d(1,.012,M.BOR);d(.95,.0135,M.SET);const f=new THREE.TorusGeometry(.72,.17,6,30);f.rotateX(Math.PI/2);f.scale(a,.05,b);uvs(f,8,2);f.rotateY(ry);f.translate(x,y+.0155,z);add(M.FLO,f);
  const s=new THREE.SphereGeometry(1,16,10);s.scale(a*.42,.03,b*.6);s.rotateY(ry);s.translate(x,y+.026,z);add(M.SET,s);choque(x,z,a*1.2,.03,b*1.2,ry,y)};
 macizo(93.905,29.665,.05,.032,1.14,cal(93.905,29.665));macizo(93.67,31.08,.045,.045,0,alt(93.67,31.08));
 // ---- farolas azules: fuste alto y curvo con la luminaria en forma de hoja
 const farola=(x,z,ry)=>{const y=alt(x,z),C=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,.12,0),new THREE.Vector3(0,.235,0),new THREE.Vector3(.052,.275,0)),t=new THREE.TubeGeometry(C,LT?5:9,.0016,LT?5:7),l=new THREE.SphereGeometry(1,10,6);t.rotateY(ry);t.translate(x,y,z);add(M.AZU,t);add(M.AZU,cil(.0016,.0029,.122,x,y+.061,z,8));add(M.AZU,cil(.0045,.005,.004,x,y+.002,z,8));
  l.scale(.017,.0026,.0068);l.rotateZ(.35);l.translate(.041,.2555,0);l.rotateY(ry);l.translate(x,y,z);add(M.NEG,l);const f=new THREE.SphereGeometry(1,8,5);f.scale(.012,.0016,.0046);f.rotateZ(.35);f.translate(.0412,.2538,0);f.rotateY(ry);f.translate(x,y,z);add(M.FOC,f);choque(x,z,.006,.12,.006,0,y)};
 for(const[x,z]of[[93.338,29.94],[93.4,29.79],[93.648,29.625],[94.115,29.755],[94.175,30.05],[94.165,30.275],[93.68,30.925],[93.335,30.555],[93.25,30.225],[94.215,30.66],[93.86,31.35],[93.42,31.47],[94.62,29.45]])farola(x,z,-Math.atan2(CZ-z,CX-x));
 // ---- mobiliario a escala de las personas
 const banco=(x,z,ry)=>{const y=alt(x,z);for(const o of[-.0055,0,.0055])add(M.MAD,(g=>{g.translate(0,.0115,o);g.rotateY(ry);g.translate(x,y,z);return g})(new THREE.BoxGeometry(.046,.0014,.0042)));for(const o of[.0165,.0225])add(M.MAD,(g=>{g.translate(0,o,-.0085);g.rotateY(ry);g.translate(x,y,z);return g})(new THREE.BoxGeometry(.046,.0042,.0014)));
   for(const s of[-1,1])add(M.NEG,(g=>{g.translate(s*.018,.0055,-.001);g.rotateY(ry);g.translate(x,y,z);return g})(new THREE.BoxGeometry(.002,.011,.015)))},
  papel=(x,z)=>{const y=alt(x,z);add(M.NEG,cil(.0062,.0055,.022,x,y+.012,z,10));add(M.NEG,cil(.007,.007,.002,x,y+.0245,z,10))};
 const mira=(x,z)=>Math.atan2(CX-x,CZ-z);
 for(const[x,z]of[[93.315,29.965],[93.35,29.885],[93.405,29.815],[94.225,30.09],[94.185,30.22],[94.2,29.71],[93.67,30.95]])banco(x,z,mira(x,z));for(const[x,z]of[[93.33,29.925],[94.19,30.15],[94.23,29.7],[93.72,30.95]])papel(x,z);
 {const x=93.425,z=29.787,y=alt(x,z);add(M.AMA,cil(.0072,.0072,.03,x,y+.018,z,14));add(M.AMA,new THREE.SphereGeometry(.0076,12,6,0,6.2832,0,1.571).translate(x,y+.033,z));add(M.NEG,cil(.0078,.0078,.004,x,y+.002,z,14))}
 // valla publicitaria sobre postes: Cíes
 const valla=(x,z,ry,w,h,y1)=>{const y=alt(x,z),W=(u,v)=>[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)];add(M.BLA,caja(w+.008,h+.008,.006,x,y+y1+h/2,z,ry));const p=new THREE.PlaneGeometry(w,h);p.translate(0,0,.0036);p.rotateY(ry);p.translate(x,y+y1+h/2,z);add(M.VAL,p);for(const s of[-.35,.35]){const[X,Z]=W(w*s,-.004);add(M.NEG,cil(.0018,.0018,y1+h*.6,X,y+(y1+h*.6)/2,Z,6));choque(X,Z,.006,.08,.006,0,y)}};
 valla(94.36,30.06,-1.72,.17,.085,.07);valla(93.79,31.27,3.25,.15,.075,.05);
 // paneles amarillos de direcciones
 const panel=(x,z,ry)=>{const y=alt(x,z),W=u=>[x+u*Math.cos(ry),z-u*Math.sin(ry)];for(const s of[-1,1]){const[X,Z]=W(s*.02);add(M.NEG,cil(.0015,.0015,.125,X,y+.0625,Z,6))}add(M.NEG,caja(.06,.062,.0026,x,y+.093,z,ry));const p=new THREE.PlaneGeometry(.058,.06);p.translate(0,0,.0016);p.rotateY(ry);p.translate(x,y+.093,z);add(M.DIR,p)};
 panel(93.945,29.6,.45);panel(94.16,30.3,-1.9);panel(93.25,30.73,2.5);panel(93.64,30.96,3.0);
 // ---- arbolado
 if(typeof arbPon==='function'){const T=[// plátanos grandes entre Gran Vía y Pizarro
   [94.33,29.42,.105,.4,'fr',0x5f8a38],[94.26,29.56,.085,.33,'fr',0x6a9340],[94.42,29.27,.09,.35,'fr',0x557f34],[94.6,29.27,.08,.3,'fr',0x64903c],[94.52,28.97,.055,.2,'fr',null],[94.68,29.12,.055,.2,'fr',null],
   // arbolillos de copa redonda
   [93.31,30.0,.022,.095,'fr',0x5f7f3c],[93.375,29.865,.026,.12,'fr',0x57783a],[93.45,29.75,.036,.13,'fr',0x4c7a30],[93.36,30.075,.03,.12,'fr',null],[93.26,30.52,.03,.115,'fr',0x3c6b2c],[93.3,30.24,.032,.12,'fr',0x3c6b2c],[93.16,30.3,.036,.13,'fr',null],[93.0,30.32,.036,.13,'fr',null],
   [93.45,29.33,.036,.14,'fr',null],[93.77,29.3,.04,.15,'fr',null],[93.8,29.12,.045,.17,'fr',null],[94.2,30.235,.026,.11,'fr',0x3f6e2e],
   // triángulo sur: bolas y palmeras
   [93.54,31.2,.045,.16,'fr',0x5a7a30],[93.48,31.34,.045,.17,'fr',0x64803a],[93.73,31.18,.045,.27,'pa',null],[93.79,31.36,.045,.24,'pa',null],[93.68,31.36,.04,.21,'pa',null],
   // bosquete de Porto Rico – Avda. de Madrid
   [94.33,30.74,.07,.24,'fr',null],[94.42,30.86,.075,.27,'fr',null],[94.5,30.73,.07,.25,'fr',null],[94.36,31.0,.065,.23,'fr',null],[94.52,30.98,.075,.28,'fr',null],[94.64,30.85,.07,.26,'fr',null],[94.48,31.17,.07,.25,'fr',null],[94.62,31.1,.07,.24,'fr',null],[94.76,30.98,.065,.24,'pi',null],[94.31,30.86,.05,.1,'ma',null],[94.4,31.1,.05,.1,'ma',null],
   // acera de la gasolinera y Gran Vía sur
   [93.0,31.5,.045,.16,'fr',0x4c7a30],[92.9,31.75,.045,.17,'fr',0x4c7a30],[92.82,31.97,.045,.16,'fr',0x4c7a30],[93.3,31.75,.05,.18,'fr',0x6a7f34],[93.2,31.98,.05,.18,'fr',0x6a7f34]];
  for(const[x,z,r,h,e,c]of T){if(pgbEdif(x,z)>cal(x,z)+.04)continue;arbPon(x,Math.max(cal(x,z)+.008,sueloRap(x,z)||-9),z,r,h,e,c)}}
 for(const[m,gs]of PARTS)for(let i=0;i<gs.length;i++)if(m.map&&!gs[i].attributes.uv){const p=gs[i].attributes.position,u=[];for(let k=0;k<p.count;k++)u.push((p.getX(k)+p.getZ(k))/.05,p.getY(k)/.05);gs[i].setAttribute('uv',new THREE.Float32BufferAttribute(u,2))}
 pgbJunta(G,PARTS);G.traverse(o=>{o.userData.pes=1;o.userData.noLote=true});if(CH.length){const g=mergeGeometries(CH.map(q=>q.index?q.toNonIndexed():q)),o=new THREE.Mesh(g,new THREE.MeshBasicMaterial());o.visible=false;o.name='plazaespana_choque';o.userData.pes=1;o.userData.noLote=true;G.add(o);o.updateMatrixWorld(true);try{colaBVH(o,false)}catch(e){}}
 let puesto=false;G.traverse(o=>{if(!puesto&&o.isMesh&&o.visible){o.onBeforeRender=pesNoche;puesto=true}});
 scene.add(G);G.updateMatrixWorld(true);PES.n=PARTS.size;PES.tri=0;G.traverse(o=>{if(o.isMesh)PES.tri+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});PES.ms=Math.round(performance.now()-t0)}
// ---------- fin de plazaespana.js
