// Sitios de la calle de Progreso (P1) y la Ronda de Don Bosco (P2) para urzaizcolon_datos.json (mismo formato que urzaizcolon_hornear.js).
// Se evalúa dentro del módulo del juego (webgl.html), con el centro cargado y progreso.js puesto. Las aceras son de poco más de 2 m: el
// sitio se busca a mano, a tan distancia del eje. G: árboles grandes (los de delante del mercado).
(()=>{const OUT={},m=v=>Math.round(v*1000),su=(x,z)=>sueloRap(x,z)??groundY(x,z),PU=[];
const pl=(a,b,p)=>{const R=[];for(let s=a;s<=b+1e-6;s+=p)R.push(s);return R};
const PLAN={P1:{ax:'PR',F:[[1,.35],[1,.85],[1,1.25],[1,1.72],[1,2.18],[1,2.6],[1,3.42],[1,3.85],[1,4.4],[1,4.78],[1,5.12],[-1,.45],[-1,1.0],[-1,1.98],[-1,2.42],[-1,2.9],[-1,3.4],[-1,3.62],[-1,3.98],[-1,4.55],[-1,4.98]],
  L:[...pl(3.36,4.1,.105).map(s=>[1,s]),...pl(3.3,4.05,.105).map(s=>[-1,s]),...pl(4.34,4.68,.11).map(s=>[1,s]),...pl(4.75,5.2,.075).map(s=>[1,s,.092]),...pl(4.48,5.2,.1).map(s=>[-1,s])],J:[[1,2.95],[1,3.06],[-1,3.03],[1,4.26],[-1,4.42],[-1,4.7]],G:[]},
 P2:{ax:'DB',F:[...pl(.35,1.75,.35).map(s=>[-1,s]),...pl(.5,2.4,.38).map(s=>[1,s]),...pl(2.15,4.2,.32).map(s=>[-1,s]),...pl(2.62,4.2,.32).map(s=>[1,s]),...pl(4.45,6.35,.38).map(s=>[-1,s]),...pl(4.6,6.3,.42).map(s=>[1,s])],
  L:[...pl(.28,1.7,.13).map(s=>[-1,s]),...pl(1.02,2.4,.16).map(s=>[1,s]),...pl(2.02,4.2,.105).map(s=>[-1,s]),...pl(2.55,3.12,.11).map(s=>[1,s]),...pl(3.95,4.2,.1).map(s=>[1,s]),...pl(4.4,6.35,.115).map(s=>[-1,s]),...pl(5.4,6.3,.12).map(s=>[1,s])],
  G:pl(3.19,3.85,.165).map(s=>[1,s]),J:[...pl(2.86,3.9,.21).map(s=>[-1,s]),[1,2.5],[1,2.7],[-1,4.86],[-1,5.24]]}};
for(const id in PLAN){const Q=PLAN[id],L=PRG_S.find(s=>s.id===Q.ax).L,D={F:[],J:[],O:[],L:[],P:[],B:[],f:[],E:[],R:[],G:[]};
 const pon=(k,l,s,d0,lar,r)=>{for(const ds of[0,.02,-.02,.04,-.04])for(const dd of[0,.006,.012,.02]){const[x,z,tx,tz]=vblEn(L,s+ds),d=(d0||.0765)+dd,X=x+tz*l*d,Z=z-tx*l*d,g=sueloRap(X,Z);if(g==null||/^(calzada|lineas|puente)/.test(vblSuelo(X,Z)||''))continue;
   if([[.006,0],[-.006,0],[0,.006],[0,-.006]].some(([a,b])=>/^(calzada|lineas)/.test(vblSuelo(X+a,Z+b)||'')))continue;if(cell(X,Z).c||pgbEdif(X,Z)>g+.03||PU.some(o=>Math.hypot(o[0]-X,o[1]-Z)<r+o[2]))continue;
   PU.push([X,Z,r]);const ry=-Math.atan2(tz,tx),nx=tz*l,nz=-tx*l,lz=Math.sign(nx*Math.sin(ry)+nz*Math.cos(ry))||1;D[k].push(m(X),m(g),m(Z),m(ry),lz,m(lar));if(k==='F')for(let j=0;j<5;j++)for(let i=0;i<5;i++){const y=su(X+(i/2-1)*.23,Z+(j/2-1)*.23);D.f.push(m(Math.abs(y-g)>.05?g:y))}return m(X)}return null};
 for(const[l,s,d]of Q.F)pon('F',l,s,d,.02,.018);for(const[l,s,d]of Q.G){const x=pon('L',l,s,d||.079,.02,.03);if(x!=null)D.G.push(x)}for(const[l,s,d]of Q.L)pon('L',l,s,d,.02,.026);for(const[l,s,d]of Q.J)pon('J',l,s,d||.082,.045,.02);
 // escaparates: un trozo de luz cada 1,5 m delante de cada ficha
 for(const[l,s0,s1,e,M]of PRG_F[Q.ax]){if(e==='ruina'||e==='s26'||e==='d12'||e==='d40')continue;for(let s=s0+.012;s<s1-.008;s+=.021){const d=(M[0]+(M[1]-M[0])*(s-s0)/(s1-s0))/1000-.002,[x,z,tx,tz]=vblEn(L,s),nx=tz*l,nz=-tx*l,X=x+nx*d,Z=z+nz*d,y=su(X-nx*.01,Z-nz*.01),y2=su(X-nx*.07,Z-nz*.07);if(uzcH(Math.round(X*12),Math.round(Z*12),5)<.2)continue;D.E.push(m(X),m(Z),m(y),m(Math.abs(y2-y)>.03?y:y2),m(-nx),m(-nz))}}
 OUT[id]=D}
return JSON.stringify(OUT)})()
