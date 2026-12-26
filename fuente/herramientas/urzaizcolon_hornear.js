// Horneado de los sitios de urzaizcolon.js. Se evalúa en la consola del juego (webgl.html) con la zona del centro ya cargada, dentro
// del módulo; devuelve el JSON que se guarda en urzaizcolon_datos.json. Todo en milésimas de unidad.
(()=>{const OUT={},m=v=>Math.round(v*1000),suelo=(x,z)=>{const g=sueloRap(x,z);return g==null?groundY(x,z):g},H=(a,b,k)=>{const s=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
// lo que ya hay en la acera (árboles, bancos, papeleras, marquesinas)
const OC0=[];{const M=new THREE.Matrix4(),W=new THREE.Matrix4();scene.traverse(o=>{if(!o.isInstancedMesh||!/^arboles|_extras/.test(o.name+' '+(o.parent&&o.parent.name||'')))return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);W.multiplyMatrices(o.matrixWorld,M);const e=W.elements;if(!uzcEn(e[12],e[14])||e[0]===0&&e[5]===0)continue;if(uzcDist(e[12],e[14])[0]<.32)OC0.push([e[12],e[14]])}})}
// adornos de Navidad con pie en la acera (casetas, renos, muñecos)
try{const BX=new THREE.Box3(),T3=new THREE.Vector3();for(const o of MNAV.objs||[])o.traverse(q=>{if(!q.isMesh||q.isInstancedMesh)return;BX.setFromObject(q);BX.getSize(T3);const x=(BX.min.x+BX.max.x)/2,z=(BX.min.z+BX.max.z)/2;if(T3.x>.4||T3.z>.4||T3.x<.012||!uzcEn(x,z)||x>92.2)return;if(uzcDist(x,z)[0]<.32&&BX.min.y<suelo(x,z)+.04)OC0.push([x,z])})}catch(e){}
const SOLO=window.__SOLO;for(const S of UZC_S){if(SOLO&&S.id!==SOLO)continue;let T=0;for(let i=1;i<S.L.length;i++)T+=Math.hypot(S.L[i][0]-S.L[i-1][0],S.L[i][1]-S.L[i-1][1]);S.T=T;const D={F:[],J:[],O:[],L:[],P:[],B:[],f:[],E:[],R:[]},OC=OC0.slice(),PF=new Map();let sd=S.id.charCodeAt(1)*771;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const perf=(s,l)=>{const k=Math.round(s*200)*2+(l>0?1:0);let r=PF.get(k);if(r!==undefined)return r;r=null;if(s>=0&&s<=T){const[x,z,tx,tz]=vblEn(S.L,s),nx=tz*l,nz=-tx*l;let a0=null,a1=null,c=false,fin=null;const pa=d=>{const g=sueloRap(x+nx*d,z+nz*d);return g!=null&&pgbEdif(x+nx*d,z+nz*d)>g+.03};
   for(let d=.03;d<.5;d+=.004){const X=x+nx*d,Z=z+nz*d;if(sueloRap(X,Z)==null)break;if(pa(d)){let a=d-.004,b=d;for(let i=0;i<4;i++){const q=(a+b)/2;pa(q)?b=q:a=q}a1=b;break}const n=vblSuelo(X,Z)||'';if(a0==null){if(cell(X,Z).c)c=true;if(!/^(calzada|lineas|puente)/.test(n))a0=d}else if(/^(calzada|lineas)/.test(n)&&fin==null)fin=d}
   r={x,z,tx,tz,nx,nz,a0,a1,c,fin}}PF.set(k,r);return r};
 const sitio=(s,l,lar,fon,sep=.012)=>{let A=0;for(const q of[-lar/2-.02,-lar/4,0,lar/4,lar/2+.02]){const p=perf(s+q,l);if(!p||p.a0==null||p.a0>.3||p.c)return null;const t=Math.min(p.a1??9,p.fin??9);if(t-p.a0<fon+sep+.02)return null;A=Math.max(A,p.a0)}const c=perf(s,l),d=A+sep+fon/2,x=c.x+c.nx*d,z=c.z+c.nz*d;for(const o of OC)if(Math.hypot(o[0]-x,o[1]-z)<lar/2+.028)return null;
  const g=suelo(x,z),h1=suelo(x+c.tx*lar/2,z+c.tz*lar/2),h0=suelo(x-c.tx*lar/2,z-c.tz*lar/2);if(Math.abs(h1-g)>.022||Math.abs(h0-g)>.022)return null;return[x,Math.min(g,h0+.006,h1+.006),z,-Math.atan2(c.tz,c.tx)]};
 // l: lado del banco o la jardinera hacia las casas en el eje propio (z local)
 const pon=(k,s,l,lar,fon,sep)=>{const q=sitio(s,l,lar,fon,sep);if(!q)return false;OC.push([q[0],q[2]]);const c=perf(s,l),ry=q[3],lz=Math.sign(c.nx*Math.sin(ry)+c.nz*Math.cos(ry))||1;D[k].push(...q.map(m),lz,m(lar));if(k==='F')for(let j=0;j<5;j++)for(let i=0;i<5;i++){const y=suelo(q[0]+(i/2-1)*.23,q[2]+(j/2-1)*.23);D.f.push(m(Math.abs(y-q[1])>.05?q[1]:y))}return true};
 const paso=S.tipo==='ala'?.26:S.tipo==='are'?.44:.4,ala=S.tipo==='ala',are=S.tipo==='are',cerca=(k,s,l,lar,fon)=>{for(const d of[0,.02,-.02,.04,-.04])if(pon(k,s+d,l,lar,fon))return true;return false};
 for(const l of[1,-1])for(let s=.06+(l>0?0:paso/2);s<T;s+=paso)cerca('F',s,l,.02,.014);
 for(const l of[1,-1])for(let s=.06+(l>0?0:paso/2)-paso;s<T;s+=paso){if(ala){cerca('L',s+paso/3,l,.02,.018);cerca('L',s+paso*2/3,l,.02,.018)}
   else if(are){if(l<0||S.id==='R2'){cerca('L',s+.11,l,.02,.018);cerca('L',s+.33,l,.02,.018);cerca('J',s+.22,l,.12,.022)||cerca('J',s+.22,l,.06,.022)}}
   else if(S.tipo==='pol'){cerca('O',s+.09,l,.024,.021);cerca('J',s+.2,l,.1,.022)||cerca('J',s+.2,l,.06,.022);if(rn()<.62)cerca('B',s+.31,l,.05,.018)||0;else cerca('O',s+.31,l,.024,.021)}
   else if(S.tipo==='jar'){cerca('O',s+.2,l,.024,.021);cerca('J',s+.105,l,.1,.022)||cerca('J',s+.105,l,.06,.022);cerca('J',s+.295,l,.1,.022)||cerca('J',s+.295,l,.06,.022)}
   else if(S.tipo==='nar'){cerca('L',s+.1,l,.02,.018);cerca('L',s+.3,l,.02,.018);if(rn()<.3)cerca('B',s+.2,l,.05,.018);else cerca('J',s+.2,l,.09,.022)||cerca('J',s+.2,l,.055,.022)}
   else if(S.tipo==='lau'){cerca('L',s+.1,l,.02,.018);cerca('L',s+.3,l,.02,.018);cerca('J',s+.2,l,.085,.022)||cerca('J',s+.2,l,.055,.022)}else{cerca('P',s+.1,l,.026,.024);cerca('P',s+.3,l,.026,.024);if(rn()<.6)cerca('B',s+.2,l,.05,.018)}}
 // paredes seguidas y rectas, de altura parecida
 for(const l of[1,-1]){let R=null;const cierra=()=>{if(S.id!=='PS'&&S.tipo!=='nar'&&!ala&&!are&&R&&R.p.length>4){const p=R.p,a=p[0],b=p[p.length-1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;let ok=L>.07;for(const q of p)if(Math.abs((q[0]-a[0])*nx+(q[1]-a[1])*nz)>.004)ok=false;if(ok)D.R.push(m(a[0]),m(a[1]),m(a[2]),m(b[0]),m(b[1]),m(b[2]),m(R.h),m(R.n[0]),m(R.n[1]))}R=null};
  for(let s=.02;s<T;s+=.02){const p=perf(s,l);if(!p||p.a1==null||p.a1>.42){cierra();continue}const x=p.x+p.nx*p.a1,z=p.z+p.nz*p.a1,h=pgbEdif(x+p.nx*.025,z+p.nz*.025),y=suelo(x-p.nx*.015,z-p.nz*.015);if(!(h>y+.12)){cierra();continue}
   if(R&&(Math.abs(h-R.h)>.02||Math.abs(p.a1-R.a)>.012||R.p.length>=16))cierra();if(!R)R={h,p:[],n:[-p.nx,-p.nz]};R.p.push([x,z,y]);R.a=p.a1;
   if(H(Math.round(x*12),Math.round(z*12),5)>.16)D.E.push(m(x),m(z),m(y),m(Math.abs(suelo(x-p.nx*.07,z-p.nz*.07)-y)>.03?y:suelo(x-p.nx*.07,z-p.nz*.07)),m(-p.nx),m(-p.nz))}cierra()}
 OUT[S.id]=D}
return JSON.stringify(OUT)})()
