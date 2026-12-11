// Saca los triángulos de las mallas de una zona (posiciones en mundo e índices) a JSON. Uso: node ap9liso_glb.mjs zona.glb '^(puente|calzada|carril)' salida.json
// Necesita meshoptimizer (npm i meshoptimizer@0.21) en MESHOPT o en /tmp/mo.
import fs from 'fs';const {MeshoptDecoder}=await import(process.env.MESHOPT||'/tmp/mo/node_modules/meshoptimizer/index.js');
await MeshoptDecoder.ready;
const [,,file,pat,outf]=process.argv;const b=fs.readFileSync(file);const L=b.readUInt32LE(12);const j=JSON.parse(b.slice(20,20+L).toString());
let off=20+L;const bins=[];while(off<b.length){const l=b.readUInt32LE(off),t=b.readUInt32LE(off+4);if(t===0x004E4942)bins.push(b.slice(off+8,off+8+l));off+=8+l}
const re=new RegExp(pat);const out=[];
const view=(acc)=>{const a=j.accessors[acc],bv=j.bufferViews[a.bufferView];const e=bv.extensions&&bv.extensions.EXT_meshopt_compression;let data,st;
 if(e){const src=bins[0].slice(e.byteOffset,e.byteOffset+e.byteLength);data=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(data,e.count,e.byteStride,new Uint8Array(src),e.mode,e.filter||'NONE');st=e.byteStride}
 else{data=new Uint8Array(bins[0].buffer,bins[0].byteOffset+(bv.byteOffset||0),bv.byteLength);st=bv.byteStride}
 return {a,dv:new DataView(data.buffer,data.byteOffset,data.byteLength),st}};
for(const n of j.nodes){if(n.mesh==null||!re.test(n.name||''))continue;const m=j.meshes[n.mesh];const T=n.translation||[0,0,0],S=n.scale||[1,1,1];
 for(const pr of m.primitives){const {a,dv,st}=view(pr.attributes.POSITION);const s=st||6;const P=new Float32Array(a.count*3);
  for(let i=0;i<a.count;i++){const o=(a.byteOffset||0)+i*s;for(let k=0;k<3;k++){const v=a.componentType===5122?Math.max(dv.getInt16(o+2*k,true)/32767,-1):a.componentType===5126?dv.getFloat32(o+4*k,true):a.componentType===5123?dv.getUint16(o+2*k,true)/65535:NaN;P[i*3+k]=v*S[k]+T[k]}}
  const I=view(pr.indices);const ic=I.a.componentType,isz=ic===5125?4:ic===5123?2:1,ist=I.st||isz;const X=new Uint32Array(I.a.count);for(let i=0;i<I.a.count;i++){const o=(I.a.byteOffset||0)+i*ist;X[i]=isz===4?I.dv.getUint32(o,true):isz===2?I.dv.getUint16(o,true):I.dv.getUint8(o)}
  out.push({name:n.name,P:Array.from(P,v=>+v.toFixed(5)),I:Array.from(X)})}}
fs.writeFileSync(outf,JSON.stringify(out));
