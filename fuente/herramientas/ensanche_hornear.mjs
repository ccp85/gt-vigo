// Franjas para ensanchar calles (ensanche.js) -> vigo_ensanche.json. Uso, desde la raíz:  node fuente/herramientas/ensanche_hornear.mjs
// y después lineas_hornear.mjs centro puerto, urzaizcolon_mueve.py y los edit_*.py correspondientes.
// CALLES: eje L, lado (1 derecha según avanza, -1 izquierda), cuánto se gana y en cuánto se abre en cada extremo.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const AQ=path.dirname(fileURLToPath(import.meta.url)),src=fs.readFileSync(path.join(AQ,'lineas_hornear.mjs'),'utf8');
fs.writeFileSync(path.join(AQ,'.glb_tmp.mjs'),src.slice(0,src.indexOf('const TRAF=')).replace("path.dirname(fileURLToPath(import.meta.url))",JSON.stringify(AQ))+'\nexport{mallas,glbZona};');
const{mallas,glbZona}=await import('./.glb_tmp.mjs');fs.unlinkSync(path.join(AQ,'.glb_tmp.mjs'));
const CB=[[93.084,17.53],[93.052,15.27]],AR=[[98.2,14.97],[99.5,15.07],[100.1,15.07],[102.26,14.786]];
const CALLES=[{L:CB,s:-1,g:.035,e:[0,0]},{L:CB,s:1,g:.013,e:[0,0]},{L:AR,s:1,g:.08,e:[.3,0]}];
const M=[...mallas(glbZona('centro')),...mallas(glbZona('puerto'))],caja=[92.5,14.3,102.8,17.8];
const rej=re=>{const T=[];for(const m of M)if(re.test(m.nombre))for(let k=0;k<m.I.length;k+=3){const t=[0,1,2].map(q=>m.I[k+q]*3),P=m.P;if(t.every(i=>P[i]<caja[0])||t.every(i=>P[i]>caja[2])||t.every(i=>P[i+2]<caja[1])||t.every(i=>P[i+2]>caja[3]))continue;for(const i of t)T.push(P[i],P[i+1],P[i+2])}return new window.__lineasRejilla(Float32Array.from(T),.04)};
const RC=rej(/^calzada/),RA=rej(/^aceras/),med=a=>{const b=a.filter(v=>v===v).sort((x,y)=>x-y);return b[b.length>>1]};
const J=[];for(const C of CALLES){const ac=[0];for(let i=1;i<C.L.length;i++)ac.push(ac[i-1]+Math.hypot(C.L[i][0]-C.L[i-1][0],C.L[i][1]-C.L[i-1][1]));const LT=ac[ac.length-1],n=Math.round(LT/.05),S=[];
 for(let k=0;k<=n;k++){const s=LT*k/n;let i=1;while(i<ac.length-1&&ac[i]<s)i++;const a=C.L[i-1],b=C.L[i],l=ac[i]-ac[i-1],f=(s-ac[i-1])/l,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,nx=-uz*C.s,nz=ux*C.s,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;let y=RC.alt(x,z,NaN),d=0;while(d<.2){const h=RC.alt(x+nx*d,z+nz*d,y);if(isNaN(h)||Math.abs(h-y)>.012)break;y=h;d+=.002}S.push({s,x,z,nx,nz,d,y})}
 const F=[];for(let k=0;k<=n;k++){const q=S[k],m=med(S.slice(Math.max(0,k-8),k+9).map(v=>v.d));q.m=m;const t0=C.e[0]?Math.min(1,q.s/C.e[0]):1,t1=C.e[1]?Math.min(1,(LT-q.s)/C.e[1]):1,su=v=>v*v*(3-2*v),g=C.g*su(t0)*su(t1);
  const di=Math.min(q.d,m)-.008,dz=m+g,P=v=>[q.x+q.nx*v,q.z+q.nz*v],[ix,iz]=P(di),[ox,oz]=P(dz),yi=RC.alt(ix,iz,q.y);const a0=RA.alt(...P(m+.006),yi),a1=RA.alt(ox,oz,yi),c1=RC.alt(ox,oz,yi);
  let yo=!isNaN(c1)&&Math.abs(c1-yi)<.02?c1:!isNaN(a0)&&!isNaN(a1)&&Math.abs(a1-a0)<.02?yi+a1-a0:yi;F.push([ix,iz,yi,ox,oz,yo])}
 for(let v=0;v<2;v++)for(let k=1;k<n;k++)F[k][5]=(F[k-1][5]+2*F[k][5]+F[k+1][5])/4;
 console.log('franja',C.s,'bordillo',med(S.map(v=>v.d)).toFixed(3),'→',(med(S.map(v=>v.d))+C.g).toFixed(3),'NaN',F.flat().filter(v=>v!==v).length);J.push(F.map(p=>p.map(v=>+v.toFixed(5))))}
fs.writeFileSync('vigo_ensanche.json',JSON.stringify(J));
