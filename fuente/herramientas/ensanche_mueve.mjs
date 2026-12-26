// Lleva a la acera nueva lo que quedaría en la franja ensanchada: farolas, palmeras, laureles, jardineras y bancos de urzaizcolon_datos.json
// (y las alturas del charco de luz) y el mobiliario de vigo_mobiliario.json. Una sola vez tras ensanche_hornear.mjs, desde la raíz:
//   node fuente/herramientas/ensanche_mueve.mjs   (guarda «ensanche»:1 en los datos para no moverlos dos veces)
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const AQ=path.dirname(fileURLToPath(import.meta.url)),src=fs.readFileSync(path.join(AQ,'lineas_hornear.mjs'),'utf8');
fs.writeFileSync(path.join(AQ,'.glb_tmp.mjs'),src.slice(0,src.indexOf('const TRAF=')).replace("path.dirname(fileURLToPath(import.meta.url))",JSON.stringify(AQ))+'\nexport{mallas,glbZona};');
const{mallas,glbZona}=await import('./.glb_tmp.mjs');fs.unlinkSync(path.join(AQ,'.glb_tmp.mjs'));
(0,eval)(fs.readFileSync(path.join(AQ,'..','ensanche.js'),'utf8').replace(/^const ENS=/m,'var ENS=')+';globalThis.ensCuadros=ensCuadros;globalThis.ensResta=ensResta;globalThis.ensAsfalto=ensAsfalto');
const J=JSON.parse(fs.readFileSync('vigo_ensanche.json')),Q=ensCuadros(J),A=[],C=ensAsfalto(J),K=[92.5,14.3,102.8,17.8];
for(const m of[...mallas(glbZona('centro')),...mallas(glbZona('puerto'))]){const ac=/^aceras/.test(m.nombre);if(!ac&&!/^calzada/.test(m.nombre))continue;for(let k=0;k<m.I.length;k+=3){const T=[0,1,2].map(q=>{const i=m.I[k+q]*3;return[m.P[i],m.P[i+1],m.P[i+2]]});if(T.every(p=>p[0]<K[0])||T.every(p=>p[0]>K[2])||T.every(p=>p[2]<K[1])||T.every(p=>p[2]>K[3]))continue;
  if(!ac){C.push(...T.flat());continue}const L=ensResta(T,Q);for(const P of L||[T])for(let i=1;i+1<P.length;i++)A.push(...P[0],...P[i],...P[i+1])}}
const RA=new window.__lineasRejilla(Float32Array.from(A),.04),RC=new window.__lineasRejilla(Float32Array.from(C),.04),suelo=(x,z,y)=>{const a=RA.alt(x,z,y),c=RC.alt(x,z,y);return isNaN(a)?c:isNaN(c)?a:Math.max(a,c)};
// desplazamiento de un punto: si está a menos de m del bordillo nuevo por el lado de la calzada, se corre lo que se ha ensanchado
const mueve=(x,z,m)=>{let b=null;for(const F of J)for(let i=1;i<F.length;i++){const p=F[i-1],q=F[i],dx=q[0]-p[0],dz=q[1]-p[1],l2=dx*dx+dz*dz||1,t=((x-p[0])*dx+(z-p[1])*dz)/l2;if(t<0||t>1)continue;const ix=p[0]+dx*t,iz=p[1]+dz*t,ox=p[3]+(q[3]-p[3])*t,oz=p[4]+(q[4]-p[4])*t,g=Math.hypot(ox-ix,oz-iz),nx=(ox-ix)/g,nz=(oz-iz)/g,e=(x-ix)*nx+(z-iz)*nz;if(e>.002&&e<g+m&&g>.012){const w=Math.min(g-.008,g+Math.max(m,Math.min(e-.008,m*1.6))-e);if(w>.001)b=[x+nx*w,z+nz*w]}}return b};
const D=JSON.parse(fs.readFileSync(path.join(AQ,'urzaizcolon_datos.json')));if(D.ensanche){console.log('ya movidos');process.exit()}let n=0,q=0;
for(const S in D){const s=D[S],F0=s.F||[];for(const k of['F','J','O','L','P','B']){const V=s[k]||[],N=[];for(let i=0;i+6<=V.length;i+=6){const v=V.slice(i,i+6),r=mueve(v[0]/1000,v[2]/1000,k==='P'||k==='L'?.016:k==='B'?.014:.012);let fuera=false;
    if(r){const y=RA.alt(r[0],r[1],v[1]/1000);if(isNaN(y)){fuera=true;q++}else{v[0]=Math.round(r[0]*1000);v[2]=Math.round(r[1]*1000);v[1]=Math.round(y*1000);n++;if(k==='F'){const f=s.f,o=i/6*25;for(let b=0;b<5;b++)for(let a=0;a<5;a++){const h=suelo(r[0]+(a/2-1)*.23,r[1]+(b/2-1)*.23,y);if(!isNaN(h))f[o+b*5+a]=Math.round(h*1000)}}}}
    if(fuera&&k==='F'){fuera=false;console.log('farola sin sitio',S,v)}if(!fuera)N.push(...v)}if(V.length)s[k]=N}}
D.ensanche=1;fs.writeFileSync(path.join(AQ,'urzaizcolon_datos.json'),JSON.stringify(D));console.log('movidos',n,'quitados',q);
const B=JSON.parse(fs.readFileSync('vigo_mobiliario.json'));let m=0;for(const k of['cajas','arboles','semaforos'])for(const v of B[k]){if(v[0]<92||v[0]>103||v[1]<14||v[1]>18)continue;const r=mueve(v[0],v[1],.012);if(r&&!isNaN(RA.alt(r[0],r[1],NaN))){v[0]=+r[0].toFixed(3);v[1]=+r[1].toFixed(3);m++}}
fs.writeFileSync('vigo_mobiliario.json',JSON.stringify(B));console.log('mobiliario',m);
