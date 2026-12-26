// Hornea las marcas viales rectas de cada zona (lineasrectas.js) en <zona>_lineas.bin.
// Uso, desde la carpeta del juego:  node fuente/herramientas/lineas_hornear.mjs [zona ...]
// Lee <zona>_partes.json + <zona>_glb_N.png (GLB dentro de un PNG), vigo_trafico.json y herramientas/cebras_juego.json (pasos de cebra
// reales de OSM, si existe) y escribe <zona>_lineas.bin.
// Necesita el decodificador de meshopt:  npm i meshoptimizer  (en cualquier carpeta del camino)
// Volver a hornear si cambian las calles (vigo_trafico.json), la calzada o las marcas de una zona.
import fs from 'fs';import zlib from 'zlib';import path from 'path';import {fileURLToPath} from 'url';
import {MeshoptDecoder} from 'meshoptimizer';
const AQUI=path.dirname(fileURLToPath(import.meta.url));
globalThis.window=globalThis;globalThis.THREE={};
(0,eval)(fs.readFileSync(path.join(AQUI,'..','lineasrectas.js'),'utf8'));
await MeshoptDecoder.ready;
function png(file){const d=fs.readFileSync(file);let p=8,w=0,h=0;const idat=[];
 while(p<d.length){const len=d.readUInt32BE(p),t=d.toString('latin1',p+4,p+8);if(t==='IHDR'){w=d.readUInt32BE(p+8);h=d.readUInt32BE(p+12)}else if(t==='IDAT')idat.push(d.subarray(p+8,p+8+len));else if(t==='IEND')break;p+=12+len}
 const raw=zlib.inflateSync(Buffer.concat(idat)),bpp=3,st=w*bpp,out=new Uint8Array(st*h);
 for(let y=0;y<h;y++){const f=raw[y*(st+1)],src=y*(st+1)+1,o=y*st;for(let x=0;x<st;x++){const a=x>=bpp?out[o+x-bpp]:0,b=y?out[o-st+x]:0,c=(x>=bpp&&y)?out[o-st+x-bpp]:0;let v=raw[src+x];
  if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=(a+b)>>1;else if(f===4){const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);v+=(pa<=pb&&pa<=pc)?a:(pb<=pc?b:c)}out[o+x]=v&255}}
 return out}
function glbZona(id){const pj=JSON.parse(fs.readFileSync(id+'_partes.json'));if(pj.formato!=='png')throw new Error('formato '+pj.formato);
 // cada PNG lleva delante la longitud (uint32) de su trozo del GLB
 const parts=[...Array(pj.partes)].map((_,i)=>{const p=Buffer.from(png(id+'_glb_'+(i+1)+'.png'));return p.subarray(4,4+p.readUInt32LE(0))});
 return Buffer.concat(parts)}
function mallas(g){const jl=g.readUInt32LE(12);const j=JSON.parse(g.subarray(20,20+jl).toString('utf8'));const bin=g.subarray(20+jl+8);const cache={};
 const bv=i=>{if(cache[i])return cache[i];const v=j.bufferViews[i],e=v.extensions&&v.extensions.EXT_meshopt_compression;
  if(e){const src=new Uint8Array(bin.buffer,bin.byteOffset+(e.byteOffset||0),e.byteLength),out=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(out,e.count,e.byteStride,src,e.mode,e.filter);return cache[i]={u8:out,st:e.byteStride}}
  return cache[i]={u8:new Uint8Array(bin.buffer,bin.byteOffset+(v.byteOffset||0),v.byteLength),st:v.byteStride}};
 const G={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'},S={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
 const acc=i=>{const a=j.accessors[i],b=bv(a.bufferView),nc=NC[a.type],es=S[a.componentType],st=b.st||nc*es,dv=new DataView(b.u8.buffer,b.u8.byteOffset),out=new Float64Array(a.count*nc);
  for(let k=0;k<a.count;k++)for(let c=0;c<nc;c++){let v=dv[G[a.componentType]]((a.byteOffset||0)+k*st+c*es,true);
   if(a.normalized){if(a.componentType===5122)v=Math.max(v/32767,-1);else if(a.componentType===5123)v/=65535;else if(a.componentType===5120)v=Math.max(v/127,-1);else if(a.componentType===5121)v/=255}out[k*nc+c]=v}return out};
 const res=[];for(const n of j.nodes){if(n.mesh==null)continue;if(n.rotation||n.matrix||n.children)throw new Error('nodo con giro/hijos: '+n.name);const t=n.translation||[0,0,0],s=n.scale||[1,1,1];
  for(const p of j.meshes[n.mesh].primitives){const P=acc(p.attributes.POSITION);for(let i=0;i<P.length;i+=3){P[i]=P[i]*s[0]+t[0];P[i+1]=P[i+1]*s[1]+t[1];P[i+2]=P[i+2]*s[2]+t[2]}
   const I=p.indices!=null?Uint32Array.from(acc(p.indices)):Uint32Array.from({length:P.length/3},(_,i)=>i);
   res.push({nombre:n.name||'',mat:(j.materials[p.material]||{}).name||'',P:Float32Array.from(P),I})}}
 return res}
const TRAF=JSON.parse(fs.readFileSync('vigo_trafico.json'));
// pasos de cebra reales de OpenStreetMap (herramientas/cebras_hornear.py); sin el archivo, las cebras se rehacen donde estaban
const FCEB=path.join(AQUI,'cebras_juego.json'),CEB=fs.existsSync(FCEB)?JSON.parse(fs.readFileSync(FCEB)).p:null;
// carriles reales del centro (herramientas/carriles_hornear.py): solo dentro de RC (lo que recorre el reparto de Navidad). Las posiciones de
// los carriles se guardan en vigo_carriles.json para que el tráfico vaya por ellos.
const FCAR=path.join(AQUI,'carriles_juego.json'),CAR=fs.existsSync(FCAR)?JSON.parse(fs.readFileSync(FCAR)).t:{},RC=[86,11.5,106,32.8],SAL={};
// un tramo del juego que cambia de carriles por el camino (Colón y Urzáiz, por ejemplo) se parte en trozos: w.t=[{p,r,s0}]
TRAF.forEach((w,i)=>{let x=0,z=0;const R=CAR[i];for(const q of w.p){x+=q[0]/w.p.length;z+=q[1]/w.p.length}if(!(x>RC[0]&&x<RC[2]&&z>RC[1]&&z<RC[3]))return;w.rc=1;if(!R)return;
 w.i=i;w.t=[];let a=0,ac=0,k=0,cur=[w.p[0]];for(let j=1;j<w.p.length;j++){const p=w.p[j-1],q=w.p[j],l=Math.hypot(q[0]-p[0],q[1]-p[1]);
  while(k<R.length-1&&R[k][0]<ac+l){const f=(R[k][0]-ac)/l,m=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];cur.push(m);w.t.push({p:cur,r:R[k][1],s0:a});a=R[k][0];cur=[m];k++}cur.push(q);ac+=l}
 w.t.push({p:cur,r:R[k][1],s0:a})});
const PASOS=fs.existsSync(FCAR)?JSON.parse(fs.readFileSync(FCAR)).c:[];
// baldosa de botones en la acera, a los dos lados de cada paso de cebra con carriles reales: vigo_vados.json, 6 alturas por pieza
const VAD=[],VU=1/55;
function vados(ceb,M){const T=[];for(const m of M)if(/^aceras/.test(m.nombre))for(let k=0;k<m.I.length;k+=3){const a=m.I[k]*3,b=m.I[k+1]*3,c=m.I[k+2]*3,P=m.P;if(Math.min(P[a],P[b],P[c])>RC[2]+1||Math.max(P[a],P[b],P[c])<RC[0]-1||Math.min(P[a+2],P[b+2],P[c+2])>RC[3]+1||Math.max(P[a+2],P[b+2],P[c+2])<RC[1]-1)continue;
  const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(Math.abs(ny)<.7*Math.hypot(nx,ny,nz))continue;T.push(P[a],P[a+1],P[a+2],P[b],P[b+1],P[b+2],P[c],P[c+1],P[c+2])}
 if(!T.length)return;const R=new window.__lineasRejilla(Float32Array.from(T),.04);
 for(const[cx,cz,ux,uz,e0,e1,y]of ceb)for(const sg of[1,-1]){const nx=-uz*sg,nz=ux*sg,e=sg>0?e0:e1;let d=e-.6*VU;while(d<e+2.5*VU&&isNaN(R.alt(cx+nx*d,cz+nz*d,y)))d+=.1*VU;
  const a=d+.35*VU,b=a+1.3*VU,H=[];let ok=true;for(const q of[a,b])for(const t of[-1,0,1]){const h=R.alt(cx+nx*q+ux*t*1.5*VU,cz+nz*q+uz*t*1.5*VU,y);if(isNaN(h)||Math.abs(h-y)>.03)ok=false;H.push(+h.toFixed(4))}
  if(ok)VAD.push([+(cx+nx*a).toFixed(4),+(cz+nz*a).toFixed(4),+ux.toFixed(3),+uz.toFixed(3),sg,...H])}}
// calles ensanchadas (ensanche.js): el asfalto de las franjas se suma y la acera se recorta igual que en el juego
(0,eval)(fs.readFileSync(path.join(AQUI,'..','ensanche.js'),'utf8').replace(/^const ENS=/m,'var ENS=')+';globalThis.ensCuadros=ensCuadros;globalThis.ensResta=ensResta;globalThis.ensAsfalto=ensAsfalto');
const ENSJ=fs.existsSync('vigo_ensanche.json')?JSON.parse(fs.readFileSync('vigo_ensanche.json')):[],ENSQ=ensCuadros(ENSJ);
function ensAceras(M){if(!ENSQ.length)return;for(const m of M){if(!/^aceras/.test(m.nombre))continue;const P=Array.from(m.P),I=[];for(let k=0;k<m.I.length;k+=3){const T=[0,1,2].map(q=>{const i=m.I[k+q]*3;return[P[i],P[i+1],P[i+2]]}),L=ensResta(T,ENSQ);if(!L){I.push(m.I[k],m.I[k+1],m.I[k+2]);continue}for(const R of L)for(let i=1;i+1<R.length;i++)for(const v of[R[0],R[i],R[i+1]]){I.push(P.length/3);P.push(...v)}}m.P=Float32Array.from(P);m.I=Uint32Array.from(I)}}
// coches en las plazas pintadas: vigo_aparcados.json, [x, z, suelo, giro, cuesta, escala, tipo, color] (aparcadoscentro.js). Unas ocho de cada
// diez ocupadas, siempre las mismas; libres las que pisan el circuito de Navidad o tienen algo del mobiliario encima
const PT=['turismo','familiar','furgoneta','taxi','deportivo'];
function aparca(L){let sd=20261226;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,lee=f=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):null,C=((lee('vigo_circuito_navidad.json')||{}).p||[]),B=((lee('vigo_mobiliario.json')||{}).cajas||[]).filter(v=>v[0]>RC[0]&&v[0]<RC[2]&&v[1]>RC[1]&&v[1]<RC[3]),O=[];
 for(const[x,z,y,a,pe,an]of L){const u=rn(),v=rn(),c=rn(),j=rn();if(u>.8||C.some(q=>Math.hypot(q[0]-x,q[1]-z)<.1)||B.some(q=>Math.hypot(q[0]-x,q[1]-z)<.035))continue;const t=v<.5?0:v<.76?1:v<.91?2:v<.95?3:4,co=[0,0,0,1,1,2,2,3,3,4,5,6,7][c*13|0],e=Math.min(.86,an*.97/(t===4?.0505:.0478)),d=(j-.5)*.012;
  O.push([+(x+Math.cos(a)*d).toFixed(4),+(z-Math.sin(a)*d).toFixed(4),+(y+pe*d).toFixed(4),+(a+(j*7%1-.5)*.04).toFixed(3),+pe.toFixed(4),+e.toFixed(3),t,t===3?0:co])}
 fs.writeFileSync('vigo_aparcados.json',JSON.stringify(O));console.log('aparcados',O.length,'de',L.length)}
const ids=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync('.').filter(f=>/_partes\.json$/.test(f)).map(f=>f.replace('_partes.json',''));
for(const id of ids){const t0=Date.now();let M;try{M=mallas(glbZona(id))}catch(e){console.log(id,'sin GLB:',e.message);continue}
 const cal=M.filter(m=>/^calzada/.test(m.nombre)||(/^puente/.test(m.nombre)&&m.mat==='calzada'));const lin=M.filter(m=>/^lineas/.test(m.nombre));
 if(!cal.length||lin.length!==1){console.log(id,'sin calzada o marcas',cal.length,lin.length);if(fs.existsSync(id+'_lineas.bin'))fs.unlinkSync(id+'_lineas.bin');continue}
 // triángulos de asfalto (solo los que miran hacia arriba)
 const T=[];for(const m of cal)for(let k=0;k<m.I.length;k+=3){const a=m.I[k]*3,b=m.I[k+1]*3,c=m.I[k+2]*3,P=m.P;
  const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(Math.abs(ny)<.7*Math.hypot(nx,ny,nz))continue;T.push(P[a],P[a+1],P[a+2],P[b],P[b+1],P[b+2],P[c],P[c+1],P[c+2])}
 // el asfalto del centro está repartido entre «centro» y «puerto»: las calles de RC se miden con los dos y las pinta solo «centro»
 if(id==='centro'){const M2=mallas(glbZona('puerto'));for(const m of M2)if(/^calzada/.test(m.nombre))for(let k=0;k<m.I.length;k+=3){const a=m.I[k]*3,b=m.I[k+1]*3,c=m.I[k+2]*3,P=m.P,mx=(P[a]+P[b]+P[c])/3,mz=(P[a+2]+P[b+2]+P[c+2])/3;if(mx<RC[0]-.6||mx>RC[2]+.6||mz<RC[1]-.6||mz>RC[3]+.6)continue;
  const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(Math.abs(ny)<.7*Math.hypot(nx,ny,nz))continue;T.push(P[a],P[a+1],P[a+2],P[b],P[b+1],P[b+2],P[c],P[c+1],P[c+2])}M.push(...M2.filter(m=>/^aceras/.test(m.nombre)));T.push(...ensAsfalto(ENSJ));ensAceras(M)}
 const tris=Float32Array.from(T);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<tris.length;i+=3){x0=Math.min(x0,tris[i]);x1=Math.max(x1,tris[i]);z0=Math.min(z0,tris[i+2]);z1=Math.max(z1,tris[i+2])}
 const ways=[];for(const w of TRAF){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of w.p){a=Math.min(a,q[0]);c=Math.max(c,q[0]);b=Math.min(b,q[1]);d=Math.max(d,q[1])}
  if(c<x0-.1||a>x1+.1||d<z0-.1||b>z1+.1)continue;for(const t of w.t||[w])ways.push({c:w.c,u:w.u,p:t.p,r:t.r,i:t.r?w.i+':'+t.s0:null,no:id==='puerto'&&w.rc,bb:[a,b,c,d]})}
 const L=lin[0],comps=window.__lineasComps(L.P,L.I);
 let reales=null;if(CEB){reales=[];for(let k=0;k<CEB.length;k+=2)if(CEB[k]>x0-.1&&CEB[k]<x1+.1&&CEB[k+1]>z0-.1&&CEB[k+1]<z1+.1)reales.push(CEB[k],CEB[k+1])}
 const r=await window.__lineasConstruir(tris,ways,{comps,reales,dirs:PASOS});
 const keep=[];for(const cid of r.keep)for(const t of comps[cid].ts)for(let j=0;j<3;j++){const v=L.I[t+j]*3;keep.push(L.P[v],L.P[v+1],L.P[v+2])}
 // marcas viejas junto a una calle con carriles reales (bordes que pisaban la acera de Urzáiz): fuera
 {const S=[];for(const w of ways)if(w.r)for(let i=1;i<w.p.length;i++)S.push([...w.p[i-1],...w.p[i]]);const d=(x,z)=>{let b=9;for(const[ax,az,bx,bz]of S){const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))),q=Math.hypot(ax+dx*t-x,az+dz*t-z);if(q<b)b=q}return b};
  if(S.length){const q=[];for(let i=0;i<keep.length;i+=9){const x=(keep[i]+keep[i+3]+keep[i+6])/3,z=(keep[i+2]+keep[i+5]+keep[i+8])/3;if(d(x,z)>.24)for(let k=0;k<9;k++)q.push(keep[i+k])}keep.length=0;for(const v of q)keep.push(v)}}
 for(const v of r.tris)keep.push(v);Object.assign(SAL,r.carriles);if(id==='centro')aparca(r.plazas);vados(r.ceb,M);
 const buf=window.__lineasCodifica(r.rects,keep);fs.writeFileSync(id+'_lineas.bin',Buffer.from(buf));
 console.log(id,JSON.stringify(r.n),'rect',r.rects.length/7,'kB',(buf.byteLength/1024).toFixed(0),'s',((Date.now()-t0)/1000).toFixed(1))}
// vigo_carriles.json: por tramo de vigo_trafico.json, trozos [desde s, [[o, bus], ...] a favor, [[o, bus], ...] en contra]
const VC={};for(const k in SAL){const[i,s]=k.split(':');(VC[i]=VC[i]||[]).push([+(+s).toFixed(3),...SAL[k]])}for(const i in VC)VC[i].sort((a,b)=>a[0]-b[0]);
if(ids.includes('centro')&&ids.includes('puerto')){fs.writeFileSync('vigo_carriles.json',JSON.stringify(VC));fs.writeFileSync('vigo_vados.json',JSON.stringify(VAD));console.log('vados',VAD.length)}
