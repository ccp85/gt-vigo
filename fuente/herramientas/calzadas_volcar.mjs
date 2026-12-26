// Triángulos de calzada (zonas centro y puerto) de un recuadro, para los scripts de Python:
//   node fuente/herramientas/calzadas_volcar.mjs salida.json x0 z0 x1 z1
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const AQ=path.dirname(fileURLToPath(import.meta.url)),src=fs.readFileSync(path.join(AQ,'lineas_hornear.mjs'),'utf8'),[,,f,x0,z0,x1,z1]=process.argv;
fs.writeFileSync(path.join(AQ,'.glb_tmp.mjs'),src.slice(0,src.indexOf('const TRAF=')).replace("path.dirname(fileURLToPath(import.meta.url))",JSON.stringify(AQ))+'\nexport{mallas,glbZona};');
const{mallas,glbZona}=await import('./.glb_tmp.mjs');fs.unlinkSync(path.join(AQ,'.glb_tmp.mjs'));const O=[];
for(const z of['centro','puerto'])for(const m of mallas(glbZona(z)))if(/^calzada/.test(m.nombre))for(let k=0;k<m.I.length;k+=3){const t=[0,1,2].map(q=>m.I[k+q]*3),P=m.P;if(t.every(i=>P[i]<+x0)||t.every(i=>P[i]>+x1)||t.every(i=>P[i+2]<+z0)||t.every(i=>P[i+2]>+z1))continue;for(const i of t)O.push(+P[i].toFixed(5),+P[i+1].toFixed(5),+P[i+2].toFixed(5))}
fs.writeFileSync(f,JSON.stringify(O));console.log('triángulos',O.length/9)
