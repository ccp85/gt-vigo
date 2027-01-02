// ---------- Casco Vello paseable (cascopaso.js) ----------
// Andar por las rúas del Casco Vello. El mapa de celdas del juego es de 0,05 u (unos 3,6 m): en calles de 3 a 6 m las celdas de
// edificio se comían la calle y dejaban plazas aisladas. Aquí se dibuja una rejilla fina (0,005 u, unos 36 cm) con la planta de
// verdad de las casas, triángulo a triángulo, y dentro de la zona manda ella: a pie, en coche y para la cámara.
// Lo que no llega al suelo de la calle (mesas, bordillos, canaletas, peldaños) no bloquea. Se rehace si llegan casas nuevas.
// ?cascopaso=0 lo quita; estado en window.__CPS (__CPS.en(x,z): true sólido, false libre, undefined fuera de la zona).
const CPS={off:/[?&]cascopaso=0/.test(location.search),X0:83,X1:87.8,Z0:14.2,Z1:18.15,E:200,M:null,W:0,H:0,t:0,firma:-1,CAJ:new Map()};window.__CPS=CPS;
CPS.en=(x,z)=>{const M=CPS.M;if(!M||x<CPS.X0||x>=CPS.X1||z<CPS.Z0||z>=CPS.Z1)return undefined;return M[((z-CPS.Z0)*CPS.E|0)*CPS.W+((x-CPS.X0)*CPS.E|0)]===1};
// obstáculos con nombre que ponen otros módulos: polígonos en el plano [[x,z],...]
CPS.pon=(n,P)=>{CPS.CAJ.set(n,P);CPS.firma=-1};
function cpsChk(){if(CPS.off||!MAPA||!MI)return;const n=performance.now();if(n-CPS.t<1500)return;CPS.t=n;if(sueloRap(86.1,15.85)==null||sueloRap(85.3,16.12)==null)return;
 const L=[];let f=0;scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|casco2$)/.test(o.name))return;if(o.name==='casco2'&&!(window.OBST||[]).includes(o))return;const g=o.geometry;if(!g.attributes.position)return;if(!g.boundingBox)g.computeBoundingBox();let b=o.userData.bbcv2;if(!b)b=o.userData.bbcv2=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(b.max.x<CPS.X0||b.min.x>CPS.X1||b.max.z<CPS.Z0||b.min.z>CPS.Z1)return;L.push(o);f=(f*31+o.id*7+(g.index?g.index.version:g.attributes.position.version))%2147483647});
 if(L.length<30){CPS.M=null;return}f+=CPS.CAJ.size*13;if(f===CPS.firma)return;CPS.firma=f;try{cpsHaz(L)}catch(e){console.warn('cascopaso',e);CPS.err=String(e)}}
function cpsHaz(L){const g=CPS.gen=cpsHazG(L);fluTanda(function*(){while(CPS.gen===g&&!g.next().done)yield}())}
function*cpsHazG(L){const t0=performance.now(),{X0,Z0,E}=CPS,W=Math.round((CPS.X1-X0)*E),H=Math.round((CPS.Z1-Z0)*E),M=new Uint8Array(W*H);
 // alturas del suelo en una rejilla gruesa
 const p=.05,nx=Math.ceil((CPS.X1-X0)/p)+2,G=new Map(),gs=(x,z)=>{const i=Math.round((x-X0)/p),j=Math.round((z-Z0)/p),k=j*nx+i;let v=G.get(k);if(v===undefined){v=sueloRap(X0+i*p,Z0+j*p);if(v==null)v=groundY(X0+i*p,Z0+j*p);G.set(k,v)}return v};
 const tri=(x0,y0,x1,y1,x2,y2)=>{const a=Math.max(0,Math.floor(Math.min(y0,y1,y2))),b=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));for(let j=a;j<=b;j++){const y=j+.5;let l=1e9,r=-1e9;for(const[ax,ay,bx,by]of[[x0,y0,x1,y1],[x1,y1,x2,y2],[x2,y2,x0,y0]]){if((ay<=y)===(by<=y))continue;const x=ax+(y-ay)/(by-ay)*(bx-ax);if(x<l)l=x;if(x>r)r=x}if(r<l)continue;const i0=Math.max(0,Math.ceil(l-.5)),i1=Math.min(W-1,Math.floor(r-.5));for(let i=i0;i<=i1;i++)M[j*W+i]=1}};
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();for(const o of L){const g=o.geometry,ix=g.index,q=g.attributes.position,n=ix?ix.count:q.count,I=k=>ix?ix.getX(k):k,mw=o.matrixWorld;
  for(let i=0;i+2<n;i+=3){if(i%768===0)yield;a.fromBufferAttribute(q,I(i)).applyMatrix4(mw);b.fromBufferAttribute(q,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(q,I(i+2)).applyMatrix4(mw);const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(mx<X0-.6||mx>CPS.X1+.6||mz<Z0-.6||mz>CPS.Z1+.6)continue;if(Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))<2e-6)continue;if(Math.max(a.y,b.y,c.y)<gs(mx,mz)+.06)continue;
   tri((a.x-X0)*E,(a.z-Z0)*E,(b.x-X0)*E,(b.z-Z0)*E,(c.x-X0)*E,(c.z-Z0)*E)}}
 // las cornisas y aleros vuelan sobre la calle: se recorta un paso (~0,5 cm de juego) para no chocar con el aire
 const N=new Uint8Array(W*H);for(let j=1;j<H-1;j++){if(j%64===0)yield;for(let i=1;i<W-1;i++){const k=j*W+i;if(M[k]&&M[k-1]&&M[k+1]&&M[k-W]&&M[k+W])N[k]=1}}
 const M2=N;for(const P of CPS.CAJ.values()){for(let i=1;i+1<P.length;i++){yield;const q=[P[0],P[i],P[i+1]].map(v=>[(v[0]-X0)*E,(v[1]-Z0)*E]);M.fill(0);tri(...q[0],...q[1],...q[2]);for(let k=0;k<M.length;k++)if(M[k])M2[k]=1}}
 CPS.W=W;CPS.H=H;CPS.M=M2;CPS.casas=L.length;CPS.ms=Math.round(performance.now()-t0);CPS.n=(CPS.n||0)+1}
// el resto del juego (motos, patinete, peatones...) pregunta por edifReal
{const orig=edifReal;edifReal=function(x,y){const q=CPS.en(x,y);return q===undefined?orig(x,y):q};window.edifReal=edifReal}
// ---------- fin de cascopaso.js
