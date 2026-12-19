import {MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
// Saca los barcos viejos (prismas triangulares) de la malla «barcos» del GLB de Baiona y deja en baiona_barcos.json,
// clave «viejos», los que no tienen ya encima un barco de los pantalanes o fondeado: [x, z, rumbo de la proa, eslora].
// Uso: node baiona_viejos_hornear.mjs baiona.glb baiona_barcos.json   (baiona.glb = baiona_glb_1.png + _2.png ya descomprimidos)
await MeshoptDecoder.ready;
const [fglb,fjson]=process.argv.slice(2);
const b=fs.readFileSync(fglb);const jl=b.readUInt32LE(12);const J=JSON.parse(b.slice(20,20+jl).toString());const bin=b.slice(20+jl+8);
function bv(i){const v=J.bufferViews[i];const e=v.extensions&&v.extensions.EXT_meshopt_compression;
 if(e){const src=bin.slice(e.byteOffset||0,(e.byteOffset||0)+e.byteLength);const out=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(out,e.count,e.byteStride,new Uint8Array(src),e.mode,e.filter);return Buffer.from(out)}
 return bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)}
const node=J.nodes.find(n=>n.name==='barcos');const m=J.meshes[node.mesh].primitives[0];
const pa=J.accessors[m.attributes.POSITION],ia=J.accessors[m.indices];
const pb=bv(pa.bufferView),st=J.bufferViews[pa.bufferView].byteStride||6;
const P=[];for(let i=0;i<pa.count;i++){const o=(pa.byteOffset||0)+i*st;P.push([0,1,2].map(k=>Math.max(-1,pb.readInt16LE(o+2*k)/32767)*node.scale[k]+node.translation[k]))}
const ib=bv(ia.bufferView);const I=[];for(let i=0;i<ia.count;i++)I.push(ib.readUInt16LE((ia.byteOffset||0)+2*i));
const par=[...Array(pa.count).keys()];const f=x=>par[x]===x?x:(par[x]=f(par[x]));
for(let t=0;t<I.length;t+=3){const a=f(I[t]);par[f(I[t+1])]=a;par[f(I[t+2])]=a}
const G=new Map();for(let i=0;i<pa.count;i++){const r=f(i);if(!G.has(r))G.set(r,[]);G.get(r).push(i)}
const D=JSON.parse(fs.readFileSync(fjson));const nuevos=[...D.amarres.map(a=>[a[0],a[1]]),...D.fondeo.map(a=>[a[0],a[1]])];
const out=[];
for(const vs of G.values()){// planta: puntos distintos en x,z (el triángulo de arriba)
 const pl=[];for(const i of vs){const p=P[i];if(!pl.some(q=>Math.hypot(q[0]-p[0],q[1]-p[2])<1e-4))pl.push([p[0],p[2]])}
 let cx=0,cz=0;for(const q of pl){cx+=q[0];cz+=q[1]}cx/=pl.length;cz/=pl.length;
 let ap=null,a,L;
 if(pl.length===3){// la proa es el vértice opuesto al lado más corto
  let best=1e9,k=0;for(let j=0;j<3;j++){const A=pl[(j+1)%3],B=pl[(j+2)%3],d=Math.hypot(A[0]-B[0],A[1]-B[1]);if(d<best){best=d;k=j}}
  ap=pl[k];const A=pl[(k+1)%3],B=pl[(k+2)%3],mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;a=Math.atan2(ap[1]-mz,ap[0]-mx);L=Math.hypot(ap[0]-mx,ap[1]-mz);cx=(ap[0]+mx)/2;cz=(ap[1]+mz)/2}
 else{let sxx=0,szz=0,sxz=0;for(const q of pl){const dx=q[0]-cx,dz=q[1]-cz;sxx+=dx*dx;szz+=dz*dz;sxz+=dx*dz}a=.5*Math.atan2(2*sxz,sxx-szz);let u0=1e9,u1=-1e9;for(const q of pl){const u=(q[0]-cx)*Math.cos(a)+(q[1]-cz)*Math.sin(a);u0=Math.min(u0,u);u1=Math.max(u1,u)}L=u1-u0}
 if(nuevos.some(([x,z])=>Math.hypot(x-cx,z-cz)<.06))continue;
 out.push([+cx.toFixed(4),+cz.toFixed(4),+a.toFixed(3),+Math.max(.08,Math.min(.17,L)).toFixed(3)])}
D.viejos=out;fs.writeFileSync(fjson,JSON.stringify(D));console.log('viejos',out.length,out.slice(0,3));
