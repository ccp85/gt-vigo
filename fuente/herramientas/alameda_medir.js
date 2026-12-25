// Medidas en la consola del juego (como urzaizcolon_hornear.js) para alameda_hornear.py: bordes del parque -> alameda_borde.json;
 (()=>{const O=[];const rc=new THREE.Raycaster(),D=new THREE.Vector3(0,-1,0),PZ=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&/^piezas_2[3-8]$|^lote$/.test(o.name))PZ.push(o)});
 for(let i=0;i<=112;i++){const x=88.8+i*.05;const zc=x<93.05?15.66-(x-88.9)*.164:14.91-(x-93.2)*.17;const f=s=>{let p=null;for(let d=0;d<.4;d+=.003){const z=zc+s*d,n=vblSuelo(x,z)||'';if(/^aceras/.test(n))return[z,sueloRap(x,z)];if(/^calzada/.test(n))return[z,-1];p=n}return null};
 rc.set(new THREE.Vector3(x,3,zc+.03),D);rc.far=6;const h=rc.intersectObjects(PZ,false).filter(q=>q.point.y<.3)[0];
 O.push([+x.toFixed(2),f(-1),f(1),sueloRap(x,zc),h?[h.point.y,h.object.name]:null])}return JSON.stringify(O)})()
// bordes de la calle del norte -> alameda_calle.json
 (()=>{const L=[[88.85,15.325],[92.9,14.695]],O=[];for(let i=0;i<=81;i++){const x=88.87+i*.05;if(x>92.88)break;const z=15.325-(x-88.85)*(.63/4.05);const f=s=>{let y=sueloRap(x,z),Z=z;for(let d=0;d<.12;d+=.002){const q=z+s*d,n=vblSuelo(x,q)||'';if(!/^(calzada|lineas)/.test(n))break;Z=q;y=sueloRap(x,q)}return[Z,y]};const a=f(-1),b=f(1);O.push(...[x,a[0],a[1],b[0],b[1]].map(v=>Math.round(v*10000)))}return JSON.stringify(O)})()
// huecos de tierra entre las aceras del Areal y las casas o el parque -> alameda_rellenos.json
 (()=>{const O={L:[],V:[]},R=v=>Math.round(v*10000);for(const S of UZC_S)if(/^R/.test(S.id)){let T=0;for(let i=1;i<S.L.length;i++)T+=Math.hypot(S.L[i][0]-S.L[i-1][0],S.L[i][1]-S.L[i-1][1]);
 for(const l of[-1,1]){let ab={};for(let s=0;s<=T+.001;s+=.05){const[x,z,tx,tz]=vblEn(S.L,Math.min(s,T)),nx=tz*l,nz=-tx*l;let prev=null,yp=0,gap=null,fin=[];
  for(let d=.06;d<.34;d+=.005){const X=x+nx*d,Z=z+nz*d,y=sueloRap(X,Z);if(y==null)break;const n=vblSuelo(X,Z)||'';if(pgbEdif(X,Z)>y+.05){if(gap)fin.push([...gap,d+.004,gap[1]]);gap=null;break}
   const t=/^aceras/.test(n)?'a':/^tierra/.test(n)?'t':/^verde/.test(n)?'v':'c';if(t==='c'){if(d>.1){gap=null;break}continue}
   if(t==='t'){if(prev==='a'&&!gap)gap=[d-.005,yp]}else{if(gap){fin.push([...gap,d+(t==='v'?.02:.001),y,t]);gap=null}}prev=t;yp=y}
  let k=0;const nu={};for(const g of fin){const m=g[4]==='v'?'V':'L',id=m+(k++);if(ab[id])O[m].push([...ab[id],x+nx*g[0],z+nz*g[0],g[1],x+nx*g[2],z+nz*g[2],g[3]].map(R));nu[id]=[x+nx*g[0],z+nz*g[0],g[1],x+nx*g[2],z+nz*g[2],g[3]]}ab=nu}}}
 return JSON.stringify(O)})()
