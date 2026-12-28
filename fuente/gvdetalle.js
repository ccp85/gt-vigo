// ---------- Gran Vía con detalle, de Praza de España a Urzaiz (gvdetalle.js)
// Con las capturas de Google Earth (diciembre 2026) del tramo de las rampas, del Pezseto a Urzaiz:
//  1) Marcas viales (gvMarcas, al cargar la zona «centro», justo después de lineasRectas): en cada cruce, en las dos
//     calzadas, paso de peatones elevado como el de verdad: dos líneas de cuadrados (semáforo) en vez de cebra, una fila de
//     dientes de dragón (triángulos) en cada rampa, línea de detención continua y líneas de carril continuas antes del cruce;
//     flechas de carril (recto y, en el de la derecha, recto y a la derecha), «30» dentro de un óvalo en todos los carriles al
//     salir y al llegar a Praza de España, zigzag amarillo de la parada de bus (calzada de bajada, entre Nicaragua y Bolivia),
//     paso de bicis rojo con bordes de cuadrados y carril bici verde en Venezuela (lado oeste), y tapas de registro en los
//     carriles. Las marcas horneadas que caían en esos tramos (cebras y trazos) se quitan.
//  2) Tejados (gvTejados, como tejados_centro): en las manzanas de las dos aceras, azoteas con casetones, máquinas de aire,
//     depósitos, claraboyas, antenas y placas solares (en filas inclinadas en las azoteas y pegadas a la teja en los tejados),
//     chimeneas y antenas en la teja; y menos pizarra que en el resto (en Google Earth casi todo es teja roja o azotea gris).
// El tramo se describe sobre una recta de A (Praza de España) a B (Urzaiz): s a lo largo y o hacia el este; GVD.T da, cada
// 0,05 de s desde 0,45, el bordillo oeste, el borde oeste de la mediana, el borde este de la mediana y el bordillo este
// (sacados de la calzada y de la mediana del modelo). Las bocas de las calles transversales salen de la misma calzada.
// window.__GVD_OFF=true antes de cargar deja la Gran Vía como antes.
const GVD={A:[93.73,29.9],u:[.41440660,-.91009185],S0:.45,DS:.05,
 T:[[-0.2376,-0.0242,0.1442,0.3333],[-0.2378,-0.0244,0.1438,0.3328],[-0.2378,-0.0248,0.1434,0.3317],[-0.2378,-0.0253,0.1429,0.3317],[-0.2378,-0.0257,0.1425,0.3317],[-0.2378,-0.0261,0.1421,0.3307],[-0.2380,-0.0263,0.1416,0.3307],[-0.2379,-0.0268,0.1401,0.3305],[-0.2380,-0.0272,0.1387,0.3300],[-0.2381,-0.0278,0.1382,0.3294],[-0.2381,-0.0285,0.1334,0.3254],[-0.2381,-0.0294,0.1284,0.3201],[-0.2382,-0.0302,0.1275,0.3182],[-0.2381,-0.0313,0.1260,0.3180],[-0.2380,-0.0463,0.1171,0.3162],[-0.2375,-0.0596,0.1099,0.3144],[-0.2301,-0.0596,0.1099,0.3070],[-0.2220,-0.0596,0.1099,0.3036],[-0.2153,-0.0596,0.1099,0.2953],[-0.2133,-0.0583,0.1112,0.2886],[-0.2137,-0.0558,0.1138,0.2874],[-0.2141,-0.0525,0.1155,0.2872],[-0.2161,-0.0519,0.1161,0.2877],[-0.2161,-0.0515,0.1165,0.2883],[-0.2161,-0.0513,0.1167,0.2886],[-0.2161,-0.0508,0.1172,0.2886],[-0.2167,-0.0506,0.1172,0.2883],[-0.2171,-0.0502,0.1172,0.2892],[-0.2175,-0.0502,0.1172,0.2900],[-0.2178,-0.0502,0.1169,0.2909],[-0.2182,-0.0501,0.1167,0.2913],[-0.2187,-0.0500,0.1152,0.2922],[-0.2190,-0.0500,0.1145,0.2931],[-0.2194,-0.0500,0.1137,0.2935],[-0.2197,-0.0502,0.1128,0.2935],[-0.2195,-0.0523,0.1118,0.2934],[-0.2197,-0.0530,0.1111,0.2928],[-0.2199,-0.0539,0.1111,0.2924],[-0.2201,-0.0547,0.1111,0.2922],[-0.2206,-0.0556,0.1111,0.2922],[-0.2210,-0.0565,0.1111,0.2920],[-0.2215,-0.0578,0.1107,0.2915],[-0.2219,-0.0586,0.1098,0.2911],[-0.2226,-0.0595,0.1089,0.2904],[-0.2230,-0.0603,0.1081,0.2896],[-0.2234,-0.0612,0.1072,0.2892],[-0.2237,-0.0621,0.1064,0.2887],[-0.2239,-0.0625,0.1055,0.2883],[-0.2243,-0.0629,0.1051,0.2881],[-0.2246,-0.0634,0.1046,0.2876],[-0.2249,-0.0640,0.1040,0.2870],[-0.2254,-0.0649,0.1031,0.2862],[-0.2258,-0.0660,0.1023,0.2858],[-0.2329,-0.0671,0.0981,0.2853],[-0.2353,-0.0696,0.0974,0.2814],[-0.2376,-0.0704,0.0970,0.2805],[-0.2385,-0.0713,0.0964,0.2797],[-0.2404,-0.0722,0.0960,0.2788],[-0.2408,-0.0728,0.0958,0.2782],[-0.2413,-0.0731,0.0954,0.2777],[-0.2417,-0.0733,0.0949,0.2775],[-0.2441,-0.0741,0.0930,0.2771],[-0.2464,-0.0754,0.0926,0.2767],[-0.2473,-0.0763,0.0917,0.2762],[-0.2496,-0.0771,0.0909,0.2754],[-0.2505,-0.0780,0.0904,0.2745],[-0.2529,-0.0789,0.0900,0.2736],[-0.2552,-0.0797,0.0893,0.2730],[-0.2561,-0.0806,0.0885,0.2726],[-0.2575,-0.0812,0.0874,0.2722],[-0.2589,-0.0823,0.0857,0.2717],[-0.2589,-0.0832,0.0848,0.2708],[-0.2593,-0.0840,0.0842,0.2702],[-0.2593,-0.0849,0.0838,0.2699],[-0.2600,-0.0858,0.0832,0.2695],[-0.2602,-0.0862,0.0825,0.2694],[-0.2610,-0.0870,0.0816,0.2692],[-0.2610,-0.0879,0.0812,0.2690],[-0.2619,-0.0883,0.0764,0.2686],[-0.2623,-0.0890,0.0760,0.2678],[-0.2639,-0.0898,0.0758,0.2592],[-0.2648,-0.0907,0.0740,0.2587],[-0.2650,-0.0916,0.0735,0.2586],[-0.2667,-0.0935,0.0723,0.2587],[-0.2668,-0.0938,0.0723,0.2587],[-0.2670,-0.0942,0.0723,0.2586],[-0.2687,-0.0945,0.0723,0.2585],[-0.2688,-0.0963,0.0717,0.2584],[-0.2707,-0.0967,0.0713,0.2583],[-0.2725,-0.0985,0.0710,0.2582],[-0.2728,-0.0988,0.0692,0.2578],[-0.2747,-0.0992,0.0688,0.2563],[-0.2765,-0.1010,0.0685,0.2560],[-0.2783,-0.1013,0.0667,0.2542],[-0.2787,-0.1032,0.0663,0.2538],[-0.2805,-0.1035,0.0660,0.2520],[-0.2822,-0.1038,0.0642,0.2517],[-0.2823,-0.1042,0.0638,0.2515],[-0.2833,-0.1060,0.0632,0.2498],[-0.2852,-0.1063,0.0618,0.2497],[-0.2863,-0.1067,0.0613,0.2493],[-0.2881,-0.1070,0.0610,0.2475],[-0.2903,-0.1087,0.0607,0.2472],[-0.2904,-0.1088,0.0602,0.2453],[-0.2904,-0.1090,0.0598,0.2415],[-0.2904,-0.1092,0.0597,0.2413],[-0.2903,-0.1092,0.0595,0.2413],[-0.2902,-0.1092,0.0593,0.2413],[-0.2898,-0.1093,0.0593,0.2413],[-0.2895,-0.1093,0.0595,0.2414],[-0.2888,-0.1092,0.0593,0.2417],[-0.2885,-0.1090,0.0593,0.2437],[-0.2878,-0.1092,0.0592,0.2437],[-0.2878,-0.1090,0.0595,0.2437],[-0.2877,-0.1088,0.0595,0.2437],[-0.2875,-0.1088,0.0593,0.2436],[-0.2873,-0.1088,0.0593,0.2426],[-0.2872,-0.1090,0.0597,0.2417],[-0.2870,-0.1088,0.0597,0.2413],[-0.2870,-0.1087,0.0597,0.2410],[-0.2870,-0.1087,0.0598,0.2409],[-0.2868,-0.1087,0.0599,0.2408],[-0.2868,-0.1085,0.0600,0.2407],[-0.2868,-0.1083,0.0600,0.2407],[-0.2868,-0.1083,0.0602,0.2407],[-0.2870,-0.1082,0.0603,0.2407],[-0.2898,-0.1080,0.0603,0.2441],[-0.2901,-0.1080,0.0603,0.2459],[-0.2904,-0.1078,0.0605,0.2459],[-0.2908,-0.1077,0.0607,0.2459],[-0.2910,-0.1077,0.0605,0.2462],[-0.2912,-0.1078,0.0607,0.2461],[-0.2913,-0.1077,0.0608,0.2460],[-0.2917,-0.1075,0.0608,0.2458],[-0.2920,-0.1077,0.0608,0.2457],[-0.2923,-0.1077,0.0610,0.2455],[-0.2927,-0.1077,0.0612,0.2453],[-0.2930,-0.1075,0.0610,0.2452],[-0.2933,-0.1075,0.0608,0.2450],[-0.2935,-0.1075,0.0610,0.2448],[-0.2937,-0.1075,0.0612,0.2447],[-0.2938,-0.1073,0.0612,0.2446],[-0.2938,-0.1072,0.0610,0.2444],[-0.2938,-0.1073,0.0610,0.2444],[-0.2938,-0.1072,0.0612,0.2444],[-0.2928,-0.1070,0.0612,0.2444],[-0.2928,-0.1070,0.0612,0.2474],[-0.2927,-0.1071,0.0612,0.2477],[-0.2928,-0.1070,0.0613,0.2479],[-0.2928,-0.1068,0.0615,0.2481],[-0.2930,-0.1068,0.0615,0.2482],[-0.2932,-0.1070,0.0618,0.2483],[-0.2936,-0.1069,0.0619,0.2484],[-0.2938,-0.1068,0.0618,0.2485],[-0.2942,-0.1067,0.0620,0.2487],[-0.2945,-0.1068,0.0622,0.2490],[-0.2945,-0.1068,0.0622,0.2492],[-0.2945,-0.1067,0.0622,0.2492],[-0.2945,-0.1065,0.0622,0.2492],[-0.2947,-0.1067,0.0622,0.2493],[-0.2947,-0.1065,0.0620,0.2493],[-0.2948,-0.1065,0.0620,0.2495],[-0.2947,-0.1063,0.0620,0.2493],[-0.2918,-0.1065,0.0622,0.2495],[-0.2912,-0.1063,0.0622,0.2495],[-0.2910,-0.1063,0.0620,0.2493],[-0.2908,-0.1062,0.0618,0.2477]],
 // bocas de las calles transversales en cada calzada [s0,s1] (W = bajada hacia Praza de España, E = subida hacia Urzaiz)
 X:{W:[[.3,.61],[1.17,1.306],[1.978,2.114],[2.978,3.11],[4.214,4.502],[5.458,5.59],[6.658,6.79],[7.594,7.726],[8.766,9.2]],
    E:[[.3,.61],[1.238,1.37],[1.99,2.122],[3.078,3.206],[4.294,4.582],[5.55,5.678],[6.69,6.826],[7.678,7.814],[8.742,9.2]]},
 SMIN:.47,SMAX:8.79,hecho:{}};window.__GVD=GVD;
function gvdEje(s,o){const A=GVD.A,u=GVD.u;return[A[0]+u[0]*s-u[1]*o,A[1]+u[1]*s+u[0]*o]}
function gvdBorde(s,k){const T=GVD.T,f=(s-GVD.S0)/GVD.DS,i=Math.max(0,Math.min(T.length-2,Math.floor(f))),t=Math.max(0,Math.min(1,f-i));return T[i][k]+(T[i+1][k]-T[i][k])*t}
// calzada c: interior (mediana) y exterior (bordillo, a la derecha del conductor), sentido d (+1 hacia B, -1 hacia A)
const GVD_C={W:{i:1,o:0,d:-1},E:{i:2,o:3,d:1}};
// punto en el marco del conductor: desde s0, «a» metros hacia delante y «b» metros desde la mediana hacia el bordillo
function gvdPt(c,s0,a,b){const C=GVD_C[c],U=1/55,s=s0+C.d*a*U,oi=gvdBorde(s,C.i),oo=gvdBorde(s,C.o);return gvdEje(s,oi+(oo-oi)*b/(Math.abs(oo-oi)/U))}
function gvdAncho(c,s){const C=GVD_C[c];return Math.abs(gvdBorde(s,C.o)-gvdBorde(s,C.i))*55}
function gvMarcas(root,id){if(id!=='centro'||window.__GVD_OFF)return;
 const U=1/55;root.updateMatrixWorld(true);
 // ---- alturas: rejilla de los triángulos de la calzada en el tramo
 const X0=91.8,Z0=20.9,X1=98.6,Z1=31.2,CS=.02,NX=Math.ceil((X1-X0)/CS),NZ=Math.ceil((Z1-Z0)/CS),cel=new Map(),TR=[];
 const a_=new THREE.Vector3(),b_=new THREE.Vector3(),c_=new THREE.Vector3();
 root.traverse(o=>{if(!o.isMesh||!/^calzada/.test(o.name))return;const g=o.geometry,p=g.attributes.position,ix=g.index;if(!p)return;const mw=o.matrixWorld,n=ix?ix.count:p.count;
  for(let t=0;t<n;t+=3){const i0=ix?ix.getX(t):t,i1=ix?ix.getX(t+1):t+1,i2=ix?ix.getX(t+2):t+2;a_.fromBufferAttribute(p,i0).applyMatrix4(mw);
   if(a_.x<X0-.3||a_.x>X1+.3||a_.z<Z0-.3||a_.z>Z1+.3)continue;b_.fromBufferAttribute(p,i1).applyMatrix4(mw);c_.fromBufferAttribute(p,i2).applyMatrix4(mw);
   const k=TR.length;TR.push(a_.x,a_.y,a_.z,b_.x,b_.y,b_.z,c_.x,c_.y,c_.z);
   const i0_=Math.max(0,Math.floor((Math.min(a_.x,b_.x,c_.x)-X0)/CS)),i1_=Math.min(NX-1,Math.floor((Math.max(a_.x,b_.x,c_.x)-X0)/CS)),j0=Math.max(0,Math.floor((Math.min(a_.z,b_.z,c_.z)-Z0)/CS)),j1=Math.min(NZ-1,Math.floor((Math.max(a_.z,b_.z,c_.z)-Z0)/CS));
   for(let j=j0;j<=j1;j++)for(let i=i0_;i<=i1_;i++){const key=j*NX+i;let L=cel.get(key);if(!L)cel.set(key,L=[]);L.push(k)}}});
 if(!TR.length)return;
 const alt=(x,z)=>{const i=Math.floor((x-X0)/CS),j=Math.floor((z-Z0)/CS);if(i<0||j<0||i>=NX||j>=NZ)return NaN;const L=cel.get(j*NX+i);if(!L)return NaN;let best=NaN;
  for(const k of L){const ax=TR[k],az=TR[k+2],bx=TR[k+3]-ax,bz=TR[k+5]-az,cx=TR[k+6]-ax,cz=TR[k+8]-az,px=x-ax,pz=z-az,den=bx*cz-cx*bz;if(Math.abs(den)<1e-14)continue;
   const u=(px*cz-cx*pz)/den,v=(bx*pz-px*bz)/den;if(u<-1e-5||v<-1e-5||u+v>1+1e-5)continue;const y=TR[k+1]+u*(TR[k+4]-TR[k+1])+v*(TR[k+7]-TR[k+1]);if(!(y<=best))best=y}
  return best};
 // ---- geometría: triángulos por color (0 blanco, 1 amarillo, 2 rojo, 3 verde, 4 tapa clara, 5 tapa oscura)
 const OUT=[[],[],[],[],[],[]],LIFT=.00025;
 const triW=(col,p,q,r)=>{const ya=alt(p[0],p[1]),yb=alt(q[0],q[1]),yc=alt(r[0],r[1]);if(isNaN(ya)||isNaN(yb)||isNaN(yc))return;
  const ym=alt((p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3),up=isNaN(ym)?0:Math.max(0,ym-(ya+yb+yc)/3);const O=OUT[col];
  // cara hacia arriba
  if((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0)O.push(p[0],ya+up+LIFT,p[1],q[0],yb+up+LIFT,q[1],r[0],yc+up+LIFT,r[1]);else O.push(p[0],ya+up+LIFT,p[1],r[0],yc+up+LIFT,r[1],q[0],yb+up+LIFT,q[1])};
 // en el marco del conductor de la calzada c desde s0: triángulo, rectángulo (troceado cada metro) y trazo
 const T3=(c,s0,col,P)=>triW(col,gvdPt(c,s0,P[0],P[1]),gvdPt(c,s0,P[2],P[3]),gvdPt(c,s0,P[4],P[5]));
 const R4=(c,s0,col,a0,a1,b0,b1)=>{const na=Math.max(1,Math.ceil(Math.abs(a1-a0)/1.2)),nb=Math.max(1,Math.ceil(Math.abs(b1-b0)/1.2));
  for(let i=0;i<na;i++)for(let j=0;j<nb;j++){const A0=a0+(a1-a0)*i/na,A1=a0+(a1-a0)*(i+1)/na,B0=b0+(b1-b0)*j/nb,B1=b0+(b1-b0)*(j+1)/nb;
   T3(c,s0,col,[A0,B0,A1,B0,A1,B1]);T3(c,s0,col,[A0,B0,A1,B1,A0,B1])}};
 const SG=(c,s0,col,a0,b0,a1,b1,w)=>{const L=Math.hypot(a1-a0,b1-b0)||1e-9,ta=(a1-a0)/L,tb=(b1-b0)/L,na=-tb*w/2,nb=ta*w/2,n=Math.max(1,Math.ceil(L/1.2));
  for(let k=0;k<n;k++){const p0a=a0+(a1-a0)*k/n,p0b=b0+(b1-b0)*k/n,p1a=a0+(a1-a0)*(k+1)/n,p1b=b0+(b1-b0)*(k+1)/n;
   T3(c,s0,col,[p0a+na,p0b+nb,p1a+na,p1b+nb,p1a-na,p1b-nb]);T3(c,s0,col,[p0a+na,p0b+nb,p1a-na,p1b-nb,p0a-na,p0b-nb])}};
 const dentro=(c,s)=>s>GVD.SMIN&&s<GVD.SMAX;
 const sDe=(c,s0,a)=>s0+GVD_C[c].d*a*U;
 // zonas donde se quitan las marcas horneadas (polígonos en x,z)
 const QUITA=[];const quita=(c,s0,a0,a1,bi=-5.5)=>{const w=gvdAncho(c,sDe(c,s0,(a0+a1)/2));QUITA.push([gvdPt(c,s0,a0,bi),gvdPt(c,s0,a1,bi),gvdPt(c,s0,a1,w+.6),gvdPt(c,s0,a0,w+.6)])};
 // piezas
 const cuadros=(c,s0,a)=>{const w=gvdAncho(c,sDe(c,s0,a));const n=Math.max(1,Math.floor((w-.3)/.9));const pad=(w-n*.9+.45)/2;for(let k=0;k<n;k++){const b=pad+k*.9;R4(c,s0,0,a-.225,a+.225,b,b+.45)}};
 const dientes=(c,s0,a,sg)=>{const w=gvdAncho(c,sDe(c,s0,a));const n=Math.max(1,Math.floor(w/1.15)),pad=(w-n*1.15)/2+.575;for(let k=0;k<n;k++){const b=pad+k*1.15;T3(c,s0,0,[a,b-.45,a,b+.45,a+sg*1.3,b])}};
 const flecha=(c,s0,a,b,der)=>{SG(c,s0,0,a,b,a+3.3,b,.16);T3(c,s0,0,[a+3.2,b-.36,a+3.2,b+.36,a+4.9,b]);
  if(der){SG(c,s0,0,a+1.2,b,a+2.3,b+.55,.16);const ta=.89,tb=.45;T3(c,s0,0,[a+2.3-tb*.34,b+.55+ta*.34,a+2.3+tb*.34,b+.55-ta*.34,a+2.3+ta*1.25,b+.55+tb*1.25])}};
 const treinta=(c,s0,a,b)=>{// óvalo alargado (como se pintan en la calzada) con «30»: 4,2 m de largo y 2,5 de ancho
  const ca=a+2.1,ra=2.1,rb=1.25,N=36;for(let k=0;k<N;k++){const t0=k/N*6.2832,t1=(k+1)/N*6.2832;
   const o=(t,r)=>[ca+Math.sin(t)*(ra-r),b+Math.cos(t)*(rb-r)];const p0=o(t0,0),p1=o(t1,0),q0=o(t0,.2),q1=o(t1,.2);T3(c,s0,0,[p0[0],p0[1],p1[0],p1[1],q1[0],q1[1]]);T3(c,s0,0,[p0[0],p0[1],q1[0],q1[1],q0[0],q0[1]])}
  const H=2.3,Wd=.7,st=.17,a0=ca-H/2,G=(b0,pts)=>{for(let i=1;i<pts.length;i++)SG(c,s0,0,a0+pts[i-1][1]*H,b0+pts[i-1][0]*Wd,a0+pts[i][1]*H,b0+pts[i][0]*Wd,st)};
  G(b-.85,[[0,1],[1,1],[1,0],[0,0]]);G(b-.85,[[.3,.5],[1,.5]]);G(b+.15,[[0,0],[1,0],[1,1],[0,1],[0,0]])};
 const tapa=(c,s0,a,b)=>{const N=12,rd=.3,rr=.38,p=(t,r)=>[a+Math.cos(t)*r,b+Math.sin(t)*r];for(let k=0;k<N;k++){const t0=k/N*6.2832,t1=(k+1)/N*6.2832,p0=p(t0,rd),p1=p(t1,rd),q0=p(t0,rr),q1=p(t1,rr);
  T3(c,s0,5,[a,b,p0[0],p0[1],p1[0],p1[1]]);T3(c,s0,4,[p0[0],p0[1],q0[0],q0[1],q1[0],q1[1]]);T3(c,s0,4,[p0[0],p0[1],q1[0],q1[1],p1[0],p1[1]])}};
 const OCUP={W:[],E:[]},ZON={W:[],E:[]};// tramos de s ocupados (para no poner tapas encima) y sin trazos de carril
 // todas las marcas horneadas de las dos calzadas se quitan (no casaban con los carriles) y se pintan de nuevo aquí
 for(const c of['W','E'])for(let s=GVD.SMIN;s<GVD.SMAX;s+=.2){const s1=Math.min(GVD.SMAX,s+.2);if(GVD_C[c].d>0)quita(c,s,0,(s1-s)*55,-5);else quita(c,s1,0,(s1-s)*55,-5)}
 for(const c of['W','E']){const C=GVD_C[c],d=C.d,X=GVD.X[c];
  X.forEach(([m0,m1],ix)=>{const sU=d>0?m0:m1,sD=d>0?m1:m0;ZON[c].push([m0,m1],[sU,sDe(c,sU,-21.5)].sort((p,q)=>p-q),[sD,sDe(c,sD,7.5)].sort((p,q)=>p-q));
   // antes del cruce (si la calzada llega): detención, dientes, paso de cuadrados, carriles continuos y flechas
   if(dentro(c,sDe(c,sU,-1))){
    quita(c,sU,-23,.4);OCUP[c].push([sDe(c,sU,-23),sU]);
    const wU=gvdAncho(c,sDe(c,sU,-3));cuadros(c,sU,-1.05);cuadros(c,sU,-4.55);dientes(c,sU,-5.4,-1);R4(c,sU,0,-7.6,-7.2,0,wU);
    for(const f of[1/3,2/3])R4(c,sU,0,-21.5,-7.6,wU*f-.08,wU*f+.08);
    // flechas: a 10 m de la detención y otra 25 m antes si cabe
    const prev=X[ix-d],libre=a=>{const s=sDe(c,sU,a);if(!dentro(c,s))return false;if(!prev)return true;const pD=d>0?prev[1]:prev[0];return d>0?s>pD+20*U:s<pD-20*U};
    for(const a of[-17,-42])if(libre(a-1)){for(let k=0;k<3;k++)flecha(c,sU,a,wU*(k+.5)/3,k===2);OCUP[c].push([sDe(c,sU,a-1),sDe(c,sU,a+6)])}}
   // después del cruce: paso de cuadrados y dientes de la rampa de bajada
   if(dentro(c,sDe(c,sD,1))&&dentro(c,sDe(c,sD,7))){quita(c,sD,-.4,7.5);OCUP[c].push([sD,sDe(c,sD,8)]);cuadros(c,sD,1.05);cuadros(c,sD,4.55);dientes(c,sD,5.4,1)}});
  // «30» en todos los carriles junto a Praza de España (al salir subiendo y al llegar bajando)
  {const sP=d>0?.61:1.306,a=d>0?8.6:-28,w=gvdAncho(c,sDe(c,sP,a+2));for(let k=0;k<3;k++)treinta(c,sP,a,w*(k+.5)/3);OCUP[c].push([sDe(c,sP,a-1),sDe(c,sP,a+5)])}}
 // separación de carriles: trazos de 3 m y huecos de 5 m en lo que queda libre entre cruces, empezando en cada tramo
 for(const c of['W','E']){const d=GVD_C[c].d,Z=ZON[c].slice().sort((p,q)=>p[0]-q[0]),lib=[];let cur=GVD.SMIN;for(const[p,q]of Z){if(p>cur)lib.push([cur,Math.min(p,GVD.SMAX)]);cur=Math.max(cur,q)}if(cur<GVD.SMAX)lib.push([cur,GVD.SMAX]);
  for(const[p,q]of lib){if(q-p<4*U)continue;const s0=d>0?p:q,L=(q-p)*55;for(let a=.5;a+3<=L-.3;a+=8){const w0=gvdAncho(c,sDe(c,s0,a)),w1=gvdAncho(c,sDe(c,s0,a+3));for(const f of[1/3,2/3])SG(c,s0,0,a,w0*f,a+3,w1*f,.15)}}}
 // zigzag amarillo de la parada de bus: calzada de bajada, carril de la derecha, entre Bolivia y Nicaragua
 {const c='W',s0=2.82,L=16,w=gvdAncho(c,2.6),bA=w-1.95,bB=w-.4;let a=0,lado=0;SG(c,s0,1,0,bB,L,bB,.12);while(a<L-1e-6){const a2=Math.min(L,a+1.6);SG(c,s0,1,a,lado?bA:bB,a2,lado?bB:bA,.12);a=a2;lado^=1}OCUP.W.push([s0-L*U,s0])}
 // Venezuela, lado oeste: paso de bicis rojo cruzando la calzada de bajada (en la boca norte) y carril bici verde por Venezuela
 {const c='W',sU=4.502,w=gvdAncho(c,sU);quita(c,sU,0,3.2);R4(c,sU,2,.5,2.5,0,w);for(const a of[.3,2.7]){const n=Math.floor(w/.6);for(let k=0;k<n;k++)R4(c,sU,0,a-.15,a+.15,k*.6+.15,k*.6+.45)}
  // carril verde: desde el bordillo oeste de Gran Vía hacia el oeste por Venezuela, pegado a su acera norte
  const P0=gvdPt(c,sU,7.9,w+.3),V=[[94.338,25.555],[92.499,24.971]],dx=V[1][0]-V[0][0],dz=V[1][1]-V[0][1],l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l,nx=-tz,nz=tx;// nx,nz: hacia el norte
  let prevP=null;for(let k=0;k<=26;k++){const e=k*1.2*U,cx=P0[0]+tx*e,cz=P0[1]+tz*e;let q=0;while(q<20*U&&!isNaN(alt(cx+nx*(q+.25*U),cz+nz*(q+.25*U))))q+=.25*U;
   const px=cx+nx*(q-1.1*U),pz=cz+nz*(q-1.1*U);if(q<2*U||isNaN(alt(px,pz))){prevP=null;continue}
   if(prevP){const w2=.9*U,a=[prevP[0]+nx*w2,prevP[1]+nz*w2],b=[px+nx*w2,pz+nz*w2],c2=[px-nx*w2,pz-nz*w2],d2=[prevP[0]-nx*w2,prevP[1]-nz*w2];triW(3,a,b,c2);triW(3,a,c2,d2)}prevP=[px,pz]}}
 // tapas de registro en los carriles, cada 20-35 m, fuera de cruces y marcas
 {let rs=97;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const c of['W','E']){for(let k=0;k<3;k++){let s=GVD.SMIN+.1+rn()*.3;while(s<GVD.SMAX-.1){const ok=!OCUP[c].some(([p,q])=>s>Math.min(p,q)-3*U&&s<Math.max(p,q)+3*U)&&!GVD.X[c].some(([p,q])=>s>p-2*U&&s<q+2*U);
    if(ok){const w=gvdAncho(c,s);tapa(c,s,0,w*(k+.5)/3+(rn()-.5)*.8)}s+=(20+rn()*15)*U}}}}
 // ---- quitar las marcas horneadas que caen en las zonas rehechas
 let lin=null;root.traverse(o=>{if(!lin&&o.isMesh&&/^lineas/.test(o.name))lin=o});
 if(lin&&lin.geometry.index&&QUITA.length){const g=lin.geometry,p=g.attributes.position,ix=g.index,mw=lin.matrixWorld;let n=0;
  const bb=QUITA.map(Q=>[Math.min(...Q.map(v=>v[0])),Math.min(...Q.map(v=>v[1])),Math.max(...Q.map(v=>v[0])),Math.max(...Q.map(v=>v[1]))]);
  const enQ=(x,z,Q)=>{let r=false;for(let i=0,j=3;i<4;j=i++){const a=Q[i],b=Q[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
  for(let t=0;t<ix.count;t+=3){a_.fromBufferAttribute(p,ix.getX(t)).applyMatrix4(mw);if(a_.x<X0||a_.x>X1||a_.z<Z0||a_.z>Z1)continue;b_.fromBufferAttribute(p,ix.getX(t+1)).applyMatrix4(mw);c_.fromBufferAttribute(p,ix.getX(t+2)).applyMatrix4(mw);
   const x=(a_.x+b_.x+c_.x)/3,z=(a_.z+b_.z+c_.z)/3;for(let q=0;q<QUITA.length;q++){const B=bb[q];if(x<B[0]||x>B[2]||z<B[1]||z>B[3])continue;if(enQ(x,z,QUITA[q])){const i0=ix.getX(t);ix.setX(t+1,i0);ix.setX(t+2,i0);n++;break}}}
  if(n)ix.needsUpdate=true;GVD.quitadas=n}
 // ---- mallas nuevas: las blancas con el mismo material que las demás marcas (desgaste, mojado...), las de color aparte
 const base=lin?lin.material:new THREE.MeshStandardMaterial({color:0xffffff});const COL=[null,0xe8a51a,0xa8332a,0x2f8a4c,0x8d8f92,0x2b2d31];let tot=0;
 OUT.forEach((P,k)=>{if(!P.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const N=new Float32Array(P.length);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.computeBoundingSphere();g.computeBoundingBox();
  const m=base.clone();if(k){m.name='gvpintura'+k;m.map=null;m.color=new THREE.Color(COL[k]);m.userData={}}
  const me=new THREE.Mesh(g,m);me.name=k===0?'lineas_granvia':'gvpintura_'+k;me.receiveShadow=true;me.castShadow=false;root.add(me);tot+=P.length/9});
 GVD.hecho.marcas=tot}
// ---------- tejados del tramo (como tejados_centro): azoteas con casetones, máquinas, depósitos, claraboyas, antenas y placas
// solares; tejados de teja con chimeneas, antenas y alguna placa pegada a la teja
const GVT={hecha:0};window.__GVT=GVT;
const gvEnTramo=(x,y)=>{const A=GVD.A,u=GVD.u,dx=x-A[0],dy=y-A[1],s=dx*u[0]+dy*u[1],o=-dx*u[1]+dy*u[0];return s>.25&&s<9.1&&o>-.75&&o<.7&&(o<-.2||o>.22)};
function gvtChk(){if(GVT.hecha||typeof MAPA==='undefined'||!MAPA||window.__GVD_OFF)return;for(const[x,y]of[[95.3,26.5],[96.6,23.6],[94.3,28.6]])if(sueloRap(x,y)==null)return;
 if(repAltura(95.9,25.4,repMallas(95.9,25.4))<0)return;GVT.hecha=1;setTimeout(async ()=>{try{await tzMonta(()=>gvTejados())}catch(e){console.warn('gvtejados',e);GVT.err=String(e)}},3000)}
async function gvTejados(){const LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='tejados_granvia';let rs=331;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const top=(x,y)=>repAltura(x,y,repMallas(x,y)),gy=(x,y)=>sueloRap(x,y);
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const GRA=M(0xb3aca1),GRO=M(0x8f8a82),BLA=M(0xe4e2dc),MET=M(0x9aa1a8,{metalness:.5,roughness:.45}),OSC=M(0x3b3f45,{metalness:.3,roughness:.5}),
  CRI=M(0x8fb3c9,{metalness:.3,roughness:.15}),TER=M(0xa5503a);
 // placa solar: celdas azul oscuro con marco de aluminio
 const pcv=document.createElement('canvas');await tzCede();pcv.width=64;await tzCede();pcv.height=40;await tzCede();{const x=pcv.getContext('2d');await tzCede();x.fillStyle='#c9ccd0';await tzCede();x.fillRect(0,0,64,40);await tzCede();x.fillStyle='#16233d';await tzCede();x.fillRect(2,2,60,36);
  await tzCede();x.strokeStyle='#40567a';await tzCede();x.lineWidth=1;await tzCede();for(let i=1;i<6;i++){await tzCede();x.beginPath();x.moveTo(2+i*10,2);x.lineTo(2+i*10,38);x.stroke()}await tzCede();for(let j=1;j<3;j++){await tzCede();x.beginPath();x.moveTo(2,2+j*12);x.lineTo(62,2+j*12);x.stroke()}}
 await tzCede();const ptx=new THREE.CanvasTexture(pcv);await tzCede();ptx.colorSpace=THREE.SRGBColorSpace;await tzCede();ptx.anisotropy=4;
 const PAN=new THREE.MeshStandardMaterial({map:ptx,roughness:.3,metalness:.4}),PANB=M(0x9aa1a8,{metalness:.5,roughness:.45});
 const L=new Map(),add=(geo,mat,x,y,z,ry,sx,sy,sz,rx=0)=>{if(!L.has(mat))L.set(mat,new Map());const m=L.get(mat);if(!m.has(geo))m.set(geo,[]);m.get(geo).push([x,y,z,ry,sx,sy,sz,rx])};
 const B=new THREE.BoxGeometry(1,1,1),CY=new THREE.CylinderGeometry(.5,.5,1,10),PO=new THREE.CylinderGeometry(.5,.5,1,4),PL=new THREE.BoxGeometry(1,1,1);
 const ejeR=Math.atan2(-GVD.u[1],GVD.u[0]);// giro para alinear las filas de placas con la avenida
 const tareas=[],X0=91.6,X1=99.4,Y0=20.9,Y1=31.6,PS=LT?.05:.034;let n=0,pl=0;
 await tzCede();for(let x=X0;x<X1;x+=PS){await tzCede();for(let y0=Y0;y0<Y1;y0+=PS*6){await tzCede();tareas.push(((x,y0)=>()=>{for(let y=y0;y<Math.min(Y1,y0+PS*6-1e-6);y+=PS){const px=x+(rn()-.5)*PS*.8,py=y+(rn()-.5)*PS*.8;if(!gvEnTramo(px,py))continue;
   const ct=cell(px,py).t;if(ct===0||ct===2||ct===4)continue;const g=gy(px,py);if(g==null)continue;const h=top(px,py);if(h<g+.1)continue;
   const e=.008,hx1=top(px+e,py),hx0=top(px-e,py),hy1=top(px,py+e),hy0=top(px,py-e);if(Math.min(hx1,hx0,hy1,hy0)<g+.08)continue;
   const sx=(hx1-hx0)/(2*e),sy=(hy1-hy0)/(2*e),pend=Math.hypot(sx,sy),ry=rn()*.2+Math.round(rn()*2)*Math.PI/2,r=rn();n++;
   if(pend<.08){// azotea plana
    if(r<.07){const w=.016+rn()*.012,d=.014+rn()*.01,hh=.012+rn()*.008;add(B,GRA,px,h+hh/2,py,ry,w,hh,d);add(B,GRO,px,h+hh+.0012,py,ry,w*1.06,.0024,d*1.06);if(rn()<.5)add(PO,MET,px+.004,h+hh+.012,py,0,.0008,.022,.0008)}
    else if(r<.16){for(let k=0;k<1+((rn()*3)|0);k++){const ox=(rn()-.5)*.02,oy=(rn()-.5)*.02;add(B,BLA,px+ox,h+.003,py+oy,ry,.008,.006,.005)}}
    else if(r<.2){add(CY,MET,px,h+.007,py,0,.012,.014,.012);add(CY,MET,px,h+.0145,py,0,.0125,.0015,.0125)}
    else if(r<.25){add(B,CRI,px,h+.002,py,ry,.014,.004,.01)}
    else if(r<.28){add(PO,OSC,px,h+.015,py,0,.0007,.03,.0007);add(B,OSC,px,h+.026,py,ry,.012,.0007,.0007)}
    else if(r<.4){// placas solares en filas, inclinadas, alineadas con la avenida: solo si toda la fila cae en la misma azotea
     const nf=2+((rn()*2)|0),nc=3+((rn()*3)|0),pw=.031,pd=.019,cs=Math.cos(ejeR),sn=Math.sin(ejeR);let ok=true;const P=[];
     for(let f=0;f<nf&&ok;f++)for(let k=0;k<nc;k++){const lx=(k-(nc-1)/2)*pw*1.04,lz=(f-(nf-1)/2)*pd*1.9,qx=px+lx*cs+lz*sn,qy=py-lx*sn+lz*cs;
      for(const[ex,ey]of[[0,0],[.014,.008],[-.014,-.008],[.014,-.008],[-.014,.008]]){const t=top(qx+ex,qy+ey);if(Math.abs(t-h)>.0025){ok=false;break}}if(!ok)break;P.push([qx,qy])}
     if(ok)for(const[qx,qy]of P){add(PL,PAN,qx,h+.0042,qy,ejeR,pw,.0011,pd,-.3);add(B,PANB,qx,h+.002,qy,ejeR,pw*.9,.004,.002);pl++}}}
   else if(pend<1.6){// tejado de teja: chimeneas, antenas y alguna placa pegada a la teja
    if(r<.2){const cw=.005+rn()*.003,ch=.012+rn()*.006;add(B,GRA,px,h+ch/2-.003,py,ry,cw,ch,cw*1.3);add(B,GRO,px,h+ch-.002,py,ry,cw*1.35,.0018,cw*1.65);
     if(rn()<.4)add(B,TER,px,h+ch+.0013,py,ry,cw*.6,.0035,cw*.6)}
    else if(r<.26){add(PO,OSC,px,h+.012,py,0,.0006,.026,.0006);add(B,OSC,px,h+.02,py,ry,.011,.0006,.0006);add(B,OSC,px,h+.016,py,ry+Math.PI/2,.008,.0006,.0006)}
    else if(r<.3&&pend>.25&&pend<1.2){// placas sobre la teja: giradas cuesta abajo y con la pendiente del tejado
     const dx=-sx/pend,dy=-sy/pend,ang=Math.atan(pend),rot=Math.atan2(dx,dy);let ok=true;const P=[];
     for(let f=0;f<2&&ok;f++)for(let k=-1;k<=1;k++){const qx=px-dy*k*.032+dx*f*.02,qy=py+dx*k*.032+dy*f*.02,t=top(qx,qy),pe=h-pend*(f*.02);if(Math.abs(t-pe)>.003){ok=false;break}P.push([qx,qy,pe])}
     if(ok)for(const[qx,qy,pe]of P){add(PL,PAN,qx,pe+.0015,qy,rot,.031,.0009,.019,ang);pl++}}}}})(x,y0));}}
 await tzCede();tareas.push(()=>{const mm=new THREE.Matrix4(),q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(),E=new THREE.Euler(0,0,0,'YXZ');let k=0;
  for(const[mat,gs]of L)for(const[geo,A]of gs){const im=new THREE.InstancedMesh(geo,mat,A.length);A.forEach(([x,y,z,ry,a,b,c,rx],i)=>{E.set(rx,ry,0,'YXZ');q.setFromEuler(E);mm.compose(V.set(x,y,z),q,S.set(a,b,c));im.setMatrixAt(i,mm)});
   im.castShadow=!LT;im.receiveShadow=true;im.computeBoundingSphere();G.add(im);k+=A.length}
  scene.add(G);GVT.G=G;GVT.piezas=k;GVT.placas=pl;GVT.puntos=n;GVT.lista=1});
 let tU=performance.now();const paso=()=>{const t0=performance.now(),gap=t0-tU;tU=t0;const bud=Math.min(80,Math.max(8,gap*.25));while(tareas.length&&performance.now()-t0<bud){const f_=tareas.shift();try{f_()}catch(e){console.warn('gvtejados',e);GVT.err=String(e)}}GVT.quedan=tareas.length;if(tareas.length)setTimeout(paso,20)};await tzCede();paso()}
// ---------- fin de gvdetalle.js
