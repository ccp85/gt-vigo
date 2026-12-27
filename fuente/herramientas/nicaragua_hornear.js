// Sitios de la calle de Nicaragua (NW, NE y NX) para NIC_D de nicaragua.js, con el formato de urzaizcolon_datos.json. Se evalúa dentro
// del módulo del juego (webgl.html), con el centro cargado y nicaragua.js puesto. Los sitios se buscan en la acera (unos 3 m), a mano.
(()=>{const OUT={},m=v=>Math.round(v*1000),su=(x,z)=>sueloRap(x,z)??groundY(x,z),PU=[],pl=(a,b,p)=>{const R=[];for(let s=a;s<=b+1e-6;s+=p)R.push(s);return R};
const PLAN={NW:{F:[...pl(.2,1.05,.4).map(s=>[1,s]),...pl(.4,.95,.5).map(s=>[-1,s]),...pl(1.5,3.0,.42).map(s=>[1,s]),...pl(1.7,3.35,.4).map(s=>[-1,s])],
  L:[...pl(.13,1.06,.1).map(s=>[1,s]),...pl(.14,.98,.11).map(s=>[-1,s]),...pl(1.1,1.2,.09).map(s=>[-1,s]),...pl(1.78,3.42,.2).map(s=>[-1,s]),...pl(3.12,3.36,.085).map(s=>[1,s])],J:pl(1.88,3.3,.2).map(s=>[-1,s])},
 NE:{F:[...pl(.2,1.0,.38).map(s=>[1,s]),...pl(.38,.95,.4).map(s=>[-1,s]),[1,1.42],[-1,1.3]],L:[...pl(.14,1.0,.095).map(s=>[1,s]),...pl(.12,.98,.1).map(s=>[-1,s]),...pl(1.29,1.68,.09).map(s=>[1,s]),...pl(1.27,1.64,.09).map(s=>[-1,s])],J:[]},
 NX:{F:[...pl(.4,1.3,.33).map(s=>[1,s]),...pl(.28,1.05,.33).map(s=>[-1,s])],L:[...pl(.34,1.33,.11).map(s=>[1,s]),...pl(.36,1.05,.11).map(s=>[-1,s])],J:[[1,.62],[1,.95],[-1,.62],[-1,.87]]}};
for(const id in PLAN){const Q=PLAN[id],L=NIC_S.find(s=>s.id===id).L,D={F:[],J:[],O:[],L:[],P:[],B:[],f:[],E:[],R:[]};
 const pon=(k,l,s,d0,lar,r)=>{for(const ds of[0,.02,-.02,.04,-.04])for(const dd of[0,.005,.01,.016]){const[x,z,tx,tz]=vblEn(L,s+ds),d=d0+dd,X=x+tz*l*d,Z=z-tx*l*d,g=sueloRap(X,Z),cal=/^(calzada|lineas|puente|elipti)/;if(g==null||cal.test(vblSuelo(X,Z)||''))continue;
   if([[.006,0],[-.006,0],[0,.006],[0,-.006]].some(([a,b])=>cal.test(vblSuelo(X+a,Z+b)||'')))continue;if(pgbEdif(X,Z)>g+.03||PU.some(o=>Math.hypot(o[0]-X,o[1]-Z)<r+o[2]))continue;
   PU.push([X,Z,r]);const ry=-Math.atan2(tz,tx),nx=tz*l,nz=-tx*l,lz=Math.sign(nx*Math.sin(ry)+nz*Math.cos(ry))||1;D[k].push(m(X),m(g),m(Z),m(ry),lz,m(lar));if(k==='F')for(let j=0;j<5;j++)for(let i=0;i<5;i++){const y=su(X+(i/2-1)*.23,Z+(j/2-1)*.23);D.f.push(m(Math.abs(y-g)>.05?g:y))}return}};
 for(const[l,s]of Q.F)pon('F',l,s,.0775,.02,.016);for(const[l,s]of Q.J)pon('J',l,s,.082,.045,.03);for(const[l,s]of Q.L)pon('L',l,s,.080,.02,.024);
 for(const[l,s0,s1,e,M]of NIC_F[id]){if(/^(tab|s48|n41|s6)$/.test(e))continue;for(let s=s0+.012;s<s1-.008;s+=.021){const d=(M[0]+(M[1]-M[0])*(s-s0)/(s1-s0))/1000-.002,[x,z,tx,tz]=vblEn(L,s),nx=tz*l,nz=-tx*l,X=x+nx*d,Z=z+nz*d,y=su(X-nx*.01,Z-nz*.01),y2=su(X-nx*.07,Z-nz*.07);if(uzcH(Math.round(X*12),Math.round(Z*12),5)<.2)continue;D.E.push(m(X),m(Z),m(y),m(Math.abs(y2-y)>.03?y:y2),m(-nx),m(-nz))}}
 OUT[id]=D}
// C: coches aparcados en línea [x,z,suelo,giro,cuesta,escala,tipo,color], como vigo_aparcados.json; lejos de cruces, pasos y contenedores
{const LIN=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&/linea/.test(o.name)&&o.parent)LIN.push(o)});const rc=new THREE.Raycaster(),pas=(L,s)=>{let n=0;for(let d=-.058;d<=.058;d+=.004){const[x,z,tx,tz]=vblEn(L,s);rc.set(new THREE.Vector3(x+tz*d,3,z-tx*d),new THREE.Vector3(0,-1,0));if(LIN.some(o=>rc.intersectObject(o,false).length))n++}return n>=9},
 Z={},C=[],cal=/^calzada/,CON=[['NW',-1,2.05,2.12],['NE',-1,.2,.24],['NX',-1,.7,.77],['NW',1,1.43,1.47]];
 for(const S of NIC_S){if(S.solo)continue;const T=S.id==='NW'?3.42:S.id==='NE'?1.7:1.36;Z[S.id]=[];for(let s=.04;s<T;s+=.01)if(pas(S.L,s))Z[S.id].push(s)}
 const PL=[['NW',1,.16,1.04],['NW',-1,.12,.92],['NW',1,1.54,3.38],['NW',-1,1.74,3.2],['NE',1,.14,.98],['NE',-1,.33,.94],['NE',1,1.3,1.62],['NE',-1,1.3,1.6],['NX',1,.33,1.3],['NX',-1,.24,1.05]];let k=0;
 for(const[id,l,a,b]of PL){const L=NIC_S.find(s=>s.id===id).L;for(let s=a;s<=b;s+=.092+.014*uzcH(k,3,1)){k++;if(uzcH(k,7,2)<.2)continue;if(Z[id].some(z=>Math.abs(z-s)<.062)||CON.some(q=>q[0]===id&&q[1]===l&&s>q[2]-.065&&s<q[3]+.065))continue;const[x,z,tx,tz]=vblEn(L,s),X=x+tz*l*.0465,W_=z-tx*l*.0465,y=su(X,W_);
   if([[0,0],[.036,0],[-.036,0],[0,.011],[0,-.011]].some(([u,v])=>!cal.test(vblSuelo(X+tx*u+tz*l*v,W_+tz*u-tx*l*v)||'')))continue;if((APN.J||[]).some(q=>!(NIC_D.C||[]).includes(q)&&Math.hypot(q[0]-X,q[1]-W_)<.095))continue;
   const y1=su(X+tx*.03,W_+tz*.03),y0=su(X-tx*.03,W_-tz*.03),r4=v=>Math.round(v*1e4)/1e4;C.push([r4(X),r4(W_),r4(y),r4(-Math.atan2(tz,tx)+(uzcH(k,5,3)-.5)*.05),r4((y1-y0)/.06),.84,[0,0,1,2,0,1,3,0,1,4][uzcH(k,9,4)*10|0],uzcH(k,11,5)*8|0])}}
 // A: líneas azules de aparcamiento [x,z,suelo,giro], a los dos lados, donde no hay cruce ni paso
 const A=[],CR={NW:[[.09,1.06],[1.5,3.4]],NE:[[.12,1.02],[1.27,1.66]],NX:[[.27,1.34]]};for(const S of NIC_S)if(CR[S.id])for(const[a,b]of CR[S.id])for(const l of[1,-1])for(let s=a;s<b;s+=.062){if(Z[S.id].some(z=>Math.abs(z-s)<.028))continue;const[x,z,tx,tz]=vblEn(S.L,s),X=x+tz*l*.0335,W_=z-tx*l*.0335;if(!cal.test(vblSuelo(X,W_)||''))continue;A.push([X,W_,Math.max(su(X+tx*.012,W_+tz*.012),su(X-tx*.012,W_-tz*.012)),-Math.atan2(tz,tx)].map(v=>Math.round(v*1e4)/1e4))}
 OUT.C=C;OUT.Z=Z;OUT.A=A}
return JSON.stringify(OUT)})()
