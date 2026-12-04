// Vuelca todas las mallas de un .glb (meshopt + cuantizado) a JSON en coordenadas del mundo: {"malla#prim#material":{pos,idx}}
// uso: node rande_glbdump.mjs zona.glb salida.json   (necesita npm i @gltf-transform/core @gltf-transform/extensions meshoptimizer)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(process.argv[2]);const out={};
for(const n of doc.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const M=n.getWorldMatrix();
 m.listPrimitives().forEach((p,k)=>{const a=p.getAttribute('POSITION');const N=a.getCount(),pos=new Float32Array(N*3),e=[];
  for(let i=0;i<N;i++){a.getElement(i,e);const x=e[0],y=e[1],z=e[2];pos[i*3]=M[0]*x+M[4]*y+M[8]*z+M[12];pos[i*3+1]=M[1]*x+M[5]*y+M[9]*z+M[13];pos[i*3+2]=M[2]*x+M[6]*y+M[10]*z+M[14]}
  const ix=p.getIndices();const key=n.getName()+'#'+k+'#'+(p.getMaterial()?.getName()||'');
  out[key]={pos:Array.from(pos,v=>+v.toFixed(4)),idx:ix?Array.from(ix.getArray()):null}})}
fs.writeFileSync(process.argv[3],JSON.stringify(out));console.log(Object.keys(out).length)
