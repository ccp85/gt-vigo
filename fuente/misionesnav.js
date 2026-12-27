// ================= Misiones de Navidad: rutas y arreglos · misionesnav.js (lo mete edit_misionesnav.py) =================
// Encendido de luces: el GPS ya no usa la red de tráfico tramo a tramo (los sentidos únicos y los enlaces del mapa lo mandaban a dar
// vueltas a la manzana y a cruzar casas entre un arco y el siguiente). Dos caminos:
//  · tramo corto (de arco a arco): mnvCorta, por la calzada de verdad (celdas de calle libres), separada de los bordes.
//  · tramo largo (hasta Praza de España, o si te alejas): mnvLarga, por la red de calles prefiriendo avenidas y sin pasar por enlaces tapados.
// La línea sigue un poco más allá del arco, hacia el siguiente: así no se apaga justo antes de pasar por debajo.
const mnvLibre=(x,y)=>{const t=cell(x,y).t;return(t===2||t===4)&&CPS.en(x,y)!==true};
function mnvCorta(x,y,tx,ty){const h=.03,M=1.1,x0=Math.min(x,tx)-M,y0=Math.min(y,ty)-M,w=Math.ceil((Math.abs(tx-x)+2*M)/h),H=Math.ceil((Math.abs(ty-y)+2*M)/h),N=w*H;
 const L=new Uint8Array(N);for(let j=0;j<H;j++)for(let i=0;i<w;i++)L[j*w+i]=mnvLibre(x0+(i+.5)*h,y0+(j+.5)*h)?1:0;
 // distancia al borde de la calzada (hasta 3 casillas)
 const B=new Uint8Array(N);for(let j=0;j<H;j++)for(let i=0;i<w;i++){if(!L[j*w+i])continue;let d=4;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=w||jj>=H||!L[jj*w+ii])d=Math.min(d,Math.max(Math.abs(a),Math.abs(b)))}B[j*w+i]=d}
 const cerca=(px,py)=>{const ci=Math.floor((px-x0)/h),cj=Math.floor((py-y0)/h);let k=-1,bd=1e9;for(let b=-16;b<=16;b++)for(let a=-16;a<=16;a++){const i=ci+a,j=cj+b;if(i<0||j<0||i>=w||j>=H||B[j*w+i]<1)continue;const d=a*a+b*b;if(d<bd){bd=d;k=j*w+i}}return k};
 const s=cerca(x,y),t=cerca(tx,ty);if(s<0||t<0)return null;
 const D=new Float32Array(N).fill(1e9),V=new Int32Array(N).fill(-1),Q=[[]],CO=[0,3.5,1.7,1.2,1];D[s]=0;Q[0].push(s);let fin=false;   // cubos de coste
 for(let c=0;c<Q.length&&!fin;c++){const q=Q[c];if(!q)continue;for(let n=0;n<q.length;n++){const k=q[n];if(Math.floor(D[k]*2)<c)continue;if(k===t){fin=true;break}const i=k%w,j=(k-i)/w;
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=w||jj>=H)continue;const v=jj*w+ii;if(!B[v]||(a&&b&&(!B[j*w+ii]||!B[jj*w+i])))continue;
    const nd=D[k]+(a&&b?1.4142:1)*CO[B[v]];if(nd<D[v]-1e-4){D[v]=nd;V[v]=k;const z=Math.floor(nd*2);(Q[z]||(Q[z]=[])).push(v)}}}}
 if(D[t]>=1e9)return null;const C=[];for(let k=t;k>=0;k=V[k])C.push([x0+(k%w+.5)*h,y0+(Math.floor(k/w)+.5)*h]);C.reverse();
 let p=C.filter((_,i)=>i%4===0||i===C.length-1);for(let v=0;v<2;v++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(p[p.length-1]);p=q}
 p[0]=[x,y];if(mnvLibre(tx,ty))p.push([tx,ty]);return p}
function mnvLarga(x,y,tx,ty){const G=gpsGrafo();if(!G)return null;const N=G.X.length,a=gpsNodoDelante(x,y,P.a),b=gpsNodo(tx,ty);if(a<0||b<0)return null;
 const PEA=G.PEA||(G.PEA=new Map()),tapa=(u,v)=>{const k=u<v?u*N+v:v*N+u;let r=PEA.get(k);if(r===undefined){r=1;const n=Math.ceil(Math.hypot(G.X[u]-G.X[v],G.Y[u]-G.Y[v])/.03);let ac=0;for(let q=0;q<=n;q++){const t=cell(G.X[u]+(G.X[v]-G.X[u])*q/(n||1),G.Y[u]+(G.Y[v]-G.Y[u])*q/(n||1)).t;if(t===3||t===0)r=60;else if(t!==2&&t!==4)ac++}if(r===1&&ac>n*.5)r=6;PEA.set(k,r)}return r};
 // hacia el destino (A*): el peso de cada tramo nunca baja de su largo en línea recta, así que sale la misma ruta mirando menos calles
 const hx=G.X[b],hy=G.Y[b],h=v=>Math.hypot(G.X[v]-hx,G.Y[v]-hy);
 const cl=i=>{const c=G.CLS[i];return c==='T'||c==='P'||c==='R'?1:c==='S'?1.25:c==='E'?1.6:2.2};
 const dist=new Float64Array(N).fill(1e18),prev=new Int32Array(N).fill(-1),H=[[h(a),a]];dist[a]=0;
 const pop=()=>{const t=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){const c1=2*i+1,c2=c1+1;let m=i;if(c1<H.length&&H[c1][0]<H[m][0])m=c1;if(c2<H.length&&H[c2][0]<H[m][0])m=c2;if(m===i)break;[H[i],H[m]]=[H[m],H[i]];i=m}}return t};
 const push=(d,k)=>{H.push([d,k]);let i=H.length-1;while(i>0){const j=(i-1)>>1;if(H[j][0]<=H[i][0])break;[H[i],H[j]]=[H[j],H[i]];i=j}};
 while(H.length){const[f,u]=pop();if(u===b)break;const d=dist[u];if(f>d+h(u)+1e-9)continue;const A=G.ADJ[u];for(let k=0;k<A.length;k+=2){const v=A[k],nd=d+A[k+1]*cl(v)*tapa(u,v);if(nd<dist[v]){dist[v]=nd;prev[v]=u;push(nd+h(v),v)}}}
 if(prev[b]<0)return null;const o=[];for(let u=b;u>=0;u=prev[u]){o.push(u);if(u===a)break}o.reverse();
 return o.map((u,k)=>{const p=o[Math.max(0,k-1)],q=o[Math.min(o.length-1,k+1)];let dx=G.X[q]-G.X[p],dy=G.Y[q]-G.Y[p];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;for(const s of[.05,.03,0]){const X=G.X[u]-dy*s,Y=G.Y[u]+dx*s;if(!s||mnvLibre(X,Y))return[X,Y]}})}
function mnvLuces(x,y,tx,ty){const a=LUZ.ruta[LUZ.i];if(!a||Math.hypot(a.x-tx,a.y-ty)>.01)return null;const d=Math.hypot(tx-x,ty-y);let r=null;
 // Praza de España: siempre girando en el sentido de la rotonda. Hasta el último arco sigue un poco el aro, y luego se completa la
 // vuelta hasta la boca de Gran Vía (la ruta más corta mandaba dar media vuelta)
 const mu=LUZ.ruta.findIndex(q=>q.tipo==='munecos'),nx_=LUZ.ruta[mu+1];
 if(mu>0&&nx_&&LUZ.i>=mu-1&&LUZ.i<=mu+1){const C=[93.72,30.14],r0=Math.hypot(x-C[0],y-C[1]);if(r0<.45){const u=Math.atan2(y-C[1],x-C[0]),V=2*Math.PI,ult=LUZ.i===mu-1;
   let g=(u-(ult?Math.atan2(a.y-C[1],a.x-C[0]):Math.atan2(nx_.y-C[1],nx_.x-C[0])+.12))%V;if(g<0)g+=V;
   if(ult?g<5:g>.35&&g<5.9){const o=[[x,y]],fin=ult?g+1.9:g;for(let q=.12;q<fin;q+=.12){const R=r0+(.285-r0)*Math.min(1,q/.6);o.push([C[0]+Math.cos(u-q)*R,C[1]+Math.sin(u-q)*R])}
    if(ult){if(o.length>3)return o}
    else{const e=o[o.length-1],f=mnvCorta(e[0],e[1],nx_.x,nx_.y);if(f){for(let i=1;i<f.length;i++)o.push(f[i]);const s=LUZ.ruta[mu+2],c=s&&mnvCorta(nx_.x,nx_.y,s.x,s.y);if(c)for(let i=1,l=0;i<c.length&&l<.5;i++){l+=Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]);o.push(c[i])}return o}}}}}
 if(a.tipo==='munecos'&&LUZ.ruta[LUZ.i+1]){const n=LUZ.ruta[LUZ.i+1];return mnvCorta(x,y,n.x,n.y)}   // están en la isleta: basta con dar la vuelta
 if(d<3)r=mnvCorta(x,y,tx,ty);
 if(!r){r=mnvLarga(x,y,tx,ty);if(r){let k=r.length-1;while(k>0&&Math.hypot(r[k][0]-tx,r[k][1]-ty)<.9)k--;const f=mnvCorta(r[k][0],r[k][1],tx,ty);if(f)r=r.slice(0,k).concat(f)}}
 if(!r||r.length<2)return null;
 const s=LUZ.ruta[LUZ.i+1];if(s&&Math.hypot(s.x-a.x,s.y-a.y)<3){const c=mnvCorta(a.x,a.y,s.x,s.y)||mnvLarga(a.x,a.y,s.x,s.y);if(c){let l=0;for(let i=1;i<c.length&&l<.5;i++){l+=Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]);r.push(c[i])}}}
 return r}
// Praza de España: ángulo por el que entras en la rotonda, para poner los tres arcos por orden en el sentido de la marcha
function mnvEntrada(C){const r=mnvLarga(P.x,P.y,C[0],C[1]);let e=[P.x,P.y];if(r){const q=r.find(p=>Math.hypot(p[0]-C[0],p[1]-C[1])<.55);if(q)e=q}return Math.atan2(e[1]-C[1],e[0]-C[0])}
// Misiones de reparto en carroza (y camino al puerto, a la casa o al skate): la red de calles sin enlaces tapados; al fijar la ruta,
// el último trozo va por la calzada hasta el punto de entrega
const mnvCoche=()=>REP.on&&!REP.heli&&REP.red&&MODO==='coche';
function mnvRuta(x,y,tx,ty){const r=gpsCalcular(x,y,tx,ty);if(!r||r.length<2||!mnvCoche()||LUZ.on)return r;const e=r[r.length-1];if(Math.hypot(e[0]-tx,e[1]-ty)<.12)return r;
 let k=r.length-1;while(k>0&&Math.hypot(r[k][0]-tx,r[k][1]-ty)<.5)k--;if(Math.hypot(r[k][0]-tx,r[k][1]-ty)>1.4)return r;const f=mnvCorta(r[k][0],r[k][1],tx,ty);return f?r.slice(0,k).concat(f):r}
// «Seguir» después de «Terminar»: sigue la misión que tenías (antes ponía un destino cualquiera, sin relación con la misión)
function mnvSeguir(){if(LUZ.on){lucesSiguiente();return}if(REP.fase==='espera'){repMisionNueva(false);return}
 if(REP.dest){if(MODO!=='skate'&&MODO!=='casa'){REP.marca.visible=!INTRO.on;campRuta(REP.dest)}repHud()}}
// ---------- fin de misionesnav.js
