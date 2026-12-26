// ---------- Lepanto y Vía Norte, fachadas una a una (lepantofach.js)
// Rúa Lepanto (las dos aceras) y acera sur de la Vía Norte, casa por casa, con Street View (mayo a agosto de 2026) de referencia. Usa el
// motor de Urzáiz y Colón: fichas [acera (1 norte, -1 sur), s inicial, s final, estilo] sobre el eje de LPF_S; las levanta psfCrea
// (policarpofach.js) y las plantas las dibuja ucfPlantas (urzcolonfach.js), con las mismas letras de dibujo. LPF_M son las medidas de la
// pared (herramientas/lepantofach_medir.js). Enfrente, en la Vía Norte, va la plaza de Vialia: vialia.js.
// En el móvil (LITE) no se monta. ?lepantofach=0 o window.__LPF_OFF=true lo quitan; estado en window.__LPF.
const LPF={err:null,F:{},ms:{}};window.__LPF=LPF;
try{if(new URLSearchParams(location.search).get('lepantofach')==='0')window.__LPF_OFF=true}catch(e){}
const LPF_S=[{id:'LE',L:[[97.479,21.853],[97.546,21.709],[97.632,21.606],[98.137,21.196],[98.35,21.072],[98.49,21.019],[98.628,20.996],[98.775,21.0],[98.863,21.043],[99.0,21.18],[99.191,21.497]]},
 {id:'VN',L:[[100.298,22.638],[100.624,22.431],[103.661,20.892],[104.746,20.151],[105.043,19.996],[105.221,19.947]]}];
const LPF_E={
 // ---- Lepanto, acera norte (impares)
 l1:{c:[.86,.86,.84],w:2.6,h:1.45,rec:[.74,.73,.70],pl:['TTTT'],pe:[1,1,1,1],colu:[.72,.70,.66],tie:1,banda:[.13,.15,.20]},
 l5:ucfG('c',{pl:['Gcc','Gii','Gaa'],pe:[1.3,1,1],bl:1,tie:1,rem:7,tol:[.16,.27,.46]}),
 l7:ucfG('g',{pl:['iii','iii','iii','iii','www'],bl:1,tie:1,clave:1,rem:7}),
 l9:ucfG('g',{pl:['III','iii','iii'],arco:1,clave:1,rem:7,bajoC:0}),
 l9b:ucfG('c',{pl:['iii','iii','ccc'],bl:1,tie:1,clave:1,rem:7}),
 l11:{c:[.26,.36,.31],w:2.3,h:2.1,rec:[.30,.42,.36],pl:['R'],vu:.35,ant:[.24,.35,.30],tie:1},
 l13:ucfG('d',{c:[.87,.82,.72],pl:['NiN'],pe:[1.2,1,1.2],tie:1,rem:7,banda:[.30,.55,.62]}),
 l15:ucfG('n',{pl:['ccc','aia','iii'],arco:1,clave:1,rem:7}),
 l17:ucfG('c',{pl:['ccc','aia','qqq'],arco:1,clave:1,tie:0}),
 l19:ucfG('g',{pl:['cc'],clave:1,rem:7}),
 l21:{c:[.93,.93,.92],w:1.9,h:1.35,rec:[.96,.96,.95],pl:['wTw'],pe:[1,1.3,1],curva:[.55,.57,.60],tie:1,bajoC:[.30,.32,.35]},
 l23:ucfG('g',{pl:['ccc','ccc','aia'],clave:1,rem:7,muroA:[.92,.91,.87]}),
 l25:{c:[.60,.50,.41],sil:1,w:1.7,h:1.4,rec:[.72,.64,.54],pl:['wwBw'],pe:[1,1,1.3,1],tie:1},
 l27:ucfG('d',{pl:['iiii','cccc'],clave:1,tie:1,rem:7}),
 // ---- Lepanto, acera sur (pares)
 m2:{c:[.60,.50,.42],sil:1,w:1.8,h:1.5,rec:[.90,.86,.76],pl:['BTTB','cTTc'],pe:[1.2,1,1,1.2],bl:1,tie:1,rem:0},
 m4:{c:[.68,.68,.67],w:1.1,h:2,rec:[.86,.66,.66],pl:['ii','ii'],imp:1,rem:7,tie:0},
 m6:{c:[.58,.49,.41],sil:1,w:1.7,h:1.4,rec:[.64,.55,.46],pl:['ww'],pers:1,tie:1,banda:[.90,.88,.82]},
 m8:ucfG('d',{c:[.88,.83,.73],pl:['ii'],tie:1,rem:1,w:1.5}),
 m10:ucfG('g',{pl:['izzi'],pe:[1,1.2,1.2,1],tie:1,rem:7}),
 m12:ucfG('g',{c:[.62,.62,.61],rec:[.72,.72,.70],pl:['iii'],tie:1,rem:7,colu:[.56,.56,.55]}),
 m14:{c:[.88,.83,.72],sil:1,w:1.3,h:1.9,rec:[.94,.90,.81],pl:['HiH'],pe:[1.2,1,1.2],azul:1,arco:1,rem:7},
 m16:{c:[.58,.49,.41],sil:1,w:1.5,h:1.5,rec:[.90,.90,.88],pl:['wcw'],pe:[1,1.2,1],tie:1,rem:7,banda:[.16,.30,.58]},
 m18:ucfG('g',{pl:['ccc'],clave:1,rem:7}),
 m20:ucfG('n',{pl:['ccc','iii'],arco:1,clave:1,rem:7}),
 m22:ucfG('d',{pl:['iiii','cccc','iiii'],clave:1,tie:1,rem:7}),
 // ---- Vía Norte, acera sur (pares)
 n2:{c:[.62,.33,.25],w:1.6,h:1.4,rec:[.92,.91,.88],pl:['BwB'],pe:[1.4,1,1.4],bl:1,curva:[.92,.91,.88],tie:1,ter:[.92,.91,.88]},
 n4:{c:[.82,.75,.65],w:1.7,h:1.35,rec:[.90,.86,.78],pl:['GwwG'],pe:[1.3,1,1,1.3],curva:[.32,.22,.30],bl:1,tie:1},
 n6:{c:[.91,.90,.87],w:1.8,h:1.4,rec:[.95,.94,.92],pl:['BwwB'],pe:[1.3,1,1,1.3],colu:[.66,.62,.55],bl:1,tie:1},
 n8:{c:[.92,.91,.88],w:1.7,h:1.4,rec:[.95,.94,.92],pl:['BTB'],pe:[1.3,1.2,1.3],colu:[.62,.57,.50],bl:1,tie:1,banda:[.80,.16,.14]},
 n10:{c:[.84,.80,.72],w:1.7,h:1.5,rec:[.56,.43,.33],pl:['tt'],pe:[1,1],ter:[.56,.43,.33],terV:1,vuT:1.2,tie:1},
 n12:{c:[.74,.66,.54],w:2,h:1.6,rec:[.78,.70,.58],pl:['HHHH'],azul:1,curva:[.80,.72,.60],osc:1,bajoC:[.14,.15,.17]},
 n14:{c:[.92,.92,.91],w:2,h:1.4,rec:[.95,.95,.94],pl:['wwwww'],pe:[1,1,1,1,1],curva:[.25,.27,.30],tie:1,bajoC:[.22,.24,.27]},
 n20:{c:[.86,.72,.58],w:1.7,h:1.4,rec:[.80,.62,.54],pl:['NwN'],pe:[1.2,1,1.2],colu:[.78,.58,.50],tie:1},
 n22:{c:[.93,.66,.28],w:1.8,h:1.4,rec:[.95,.93,.88],pl:['BwwwB'],pe:[1.3,1,1,1,1.3],bl:1,ter:[.94,.92,.87],tie:1,banda:[.16,.20,.42]},
 n24:{c:[.66,.50,.36],w:1.7,h:1.35,rec:[.84,.74,.60],pl:['BwB'],pe:[1.3,1,1.3],ter:[.84,.74,.60],tie:1},
 n28:{c:[.88,.88,.85],sil:1,w:1.8,h:1.4,rec:[.93,.93,.90],pl:['BwwBBwwB'],pe:[1.3,1,1,1.3,1.3,1,1,1.3],curva:[.46,.53,.48],ter:[.93,.93,.90],tie:1},
 n32:{c:[.62,.63,.63],w:1.7,h:1.4,rec:[.74,.75,.75],pl:['GwG'],pe:[1.3,1,1.3],tie:1,bajoC:[.12,.42,.22]},
 n36:{c:[.60,.60,.58],sil:1,w:2.2,h:1.3,rec:[.70,.70,.68],pl:['R'],vu:.25,ant:[.66,.66,.64],tie:1},
 n38:{c:[.66,.65,.62],sil:1,w:2.2,h:1.3,rec:[.74,.73,.70],pl:['tR'],pe:[1,1.6],ter:[.74,.73,.70],terB:1,vuT:1,vu:.2,ant:[.72,.71,.68],tie:1}};
Object.assign(PSF_E,Object.fromEntries(Object.entries(LPF_E).map(([k,e])=>['lpf_'+k,e])));
const LPF_F={
 LE:[[1,.195,.49,'l1',[230,232,778,.2]],[1,.5,.655,'l5',[246,246,345]],[1,.66,.795,'l7',[243,243,352]],[1,.8,.93,'l9',[242,240,610,.09]],[1,.935,1.03,'l9b',[163,162,620,.1]],[1,1.035,1.145,'l11',[150,150,612,.12]],[1,1.15,1.255,'l13',[142,142,605,.06]],[1,1.26,1.355,'l15',[148,158,447]],[1,1.36,1.47,'l17',[168,186,522,.06]],[1,1.475,1.535,'l19',[164,170,335,.06]],[1,1.54,1.625,'l21',[194,192,682,.06]],[1,1.63,1.71,'l23',[192,206,410,.08]],[1,1.735,1.9,'l25',[444,420,625,.06]],[1,2.05,2.17,'l27',[372,362,262]],[1,2.18,2.28,'l23',[371,364,345]],
  [-1,.46,.632,'m2',[250,252,470,.08]],[-1,.64,.755,'m4',[250,250,330,.16]],[-1,.76,.852,'m6',[249,247,545]],[-1,.857,.94,'m8',[236,236,590,.06]],[-1,.945,1.012,'m10',[238,242,585,.06]],[-1,1.017,1.15,'m12',[249,249,508,.06]],[-1,1.155,1.265,'m14',[254,250,545,.12]],[-1,1.27,1.385,'m16',[222,190,402,.09]],[-1,1.39,1.495,'m18',[164,98,327,.07]],[-1,1.5,1.61,'m20',[146,124,612,.05]],[-1,1.65,1.85,'m22',[94,90,255]]],
 VN:[[-1,.38,.545,'n2'],[-1,.55,.8,'n4'],[-1,.805,1.072,'n6'],[-1,1.077,1.205,'n8'],[-1,1.21,1.475,'n10'],[-1,1.48,1.645,'n12'],[-1,1.65,1.925,'n14'],[-1,1.93,2.12,'n20'],[-1,2.125,2.415,'n22'],[-1,2.42,2.545,'n24'],[-1,2.55,2.87,'n28'],[-1,2.875,3.19,'n28'],[-1,3.195,3.35,'n32'],[-1,3.355,3.7,'n32'],[-1,4.27,4.4,'n36'],[-1,4.41,4.53,'n38'],[-1,4.535,4.705,'n36'],[-1,4.71,5.02,'n38'],[-1,5.025,5.34,'n36']]};
// medidas en el juego: por tramo y ficha, [distancia al principio, al final, alto] en milésimas; en Lepanto, donde las paredes del Catastro
// van a saltos, están en la propia ficha, con las plantas de verdad y, si hace falta, un cuerpo detrás de tanto fondo
const LPF_M=/*MEDIDAS*/{"LE":[],"VN":[[165,168,894],[166,190,893],[193,162,773],[168,168,774],[168,168,775],[166,166,843],[170,170,770],[166,163,819],[166,166,832],[166,166,844],[184,150,841],[158,161,821],[164,157,860],[173,167,840],[312,312,695],[254,254,816],[231,180,821],[169,166,844],[172,149,843]]}/*FIN*/;
// cuerpo macizo detrás de la fachada, para que ni el alto ni el retranqueo dejen ver el Catastro
function lpfCuerpos(S,FI,ES=LPF_E){const p=[],n=[],c=[],K=new THREE.Color(),V=(q,N,k)=>{for(const i of[0,1,2,0,2,3]){p.push(...q[i]);n.push(...N);c.push(k.r,k.g,k.b)}};for(const[l,s0,s1,e,m]of FI){if(!m||!m[3])continue;const A=vblEn(S.L,s0),B=vblEn(S.L,s1),W=[[A,m[0]/1000],[B,m[1]/1000]].map(([q,d])=>[[q[0]+q[3]*l*d,q[1]-q[2]*l*d],[q[0]+q[3]*l*(d+m[3]),q[1]-q[2]*l*(d+m[3])]]),P=[W[0][0],W[1][0],W[1][1],W[0][1]],g=Math.max(...P.slice(0,2).map(q=>sueloRap(q[0],q[1])??0)),y=g+m[2]/1000-.002,E=ES[e].c,f=[P[0][0]+P[2][0],P[0][1]+P[2][1]];
  for(const i of[1,2,3]){const a=P[i],b=P[(i+1)%4],h=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let X=(b[1]-a[1])/h,Z=-(b[0]-a[0])/h,q=[a,b];if((a[0]+b[0]-f[0])*X+(a[1]+b[1]-f[1])*Z<0){X=-X;Z=-Z;q=[b,a]}K.setRGB(E[0]*.94,E[1]*.94,E[2]*.94,THREE.SRGBColorSpace);V([[q[1][0],g-.05,q[1][1]],[q[0][0],g-.05,q[0][1]],[q[0][0],y,q[0][1]],[q[1][0],y,q[1][1]]],[X,0,Z],K)}
  K.setRGB(.55,.52,.50,THREE.SRGBColorSpace);const T=P.map(q=>[q[0],y,q[1]]);if((P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[1][1]-P[0][1])*(P[2][0]-P[0][0])>0)T.reverse();V(T,[0,1,0],K)}
 if(!p.length)return null;const g=new THREE.BufferGeometry();for(const[k,a]of[['position',p],['normal',n],['color',c]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}));o.name='lepanto_cuerpos';o.castShadow=o.receiveShadow=true;o.userData.noLote=true;return o}
const lpfOn=()=>!window.__LPF_OFF&&!window.__UCF_OFF&&!window.__PSF_OFF&&!window.LITE&&typeof EDF!=='undefined'&&EDF.on;
function lpfChk(){if(!lpfOn()||typeof MAPA==='undefined'||!MAPA||SUBE.cola.length||LPF.err||!Object.keys(UCF.F).length)return;for(const S of LPF_S){if(LPF.F[S.id])continue;const D=LPF_M[S.id];if(!D)continue;if(S.L.some(p=>sueloRap(p[0],p[1])==null))continue;try{const t=performance.now();LPF.F[S.id]=psfCrea(S,LPF_F[S.id].map(([l,a,b,e,m],i)=>{m=m||D[i];return m?[l,a,b,[m[0]/1000,m[1]/1000],m[2]/1000,'lpf_'+e]:0}).filter(q=>q&&q[4]>.1),'lepanto_fachadas_'+S.id);{const o=lpfCuerpos(S,LPF_F[S.id]);if(o)LPF.F[S.id].add(o)}LPF.ms[S.id]=Math.round(performance.now()-t);try{EDR.clear()}catch(e){}}catch(e){console.warn('lepantofach',S.id,e);LPF.err=S.id+' '+e+' '+String(e.stack).slice(0,400)}return}}
setInterval(()=>{try{lpfChk()}catch(e){}},950);
// cada tramo solo se dibuja cerca
setInterval(()=>{try{const c=(driving?pcam:cam).position,q=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z];for(const S of LPF_S)if(LPF.F[S.id]){const X=S.L.map(q=>q[0]),Y=S.L.map(q=>q[1]),d=p=>Math.hypot(Math.max(Math.min(...X)-p[0],0,p[0]-Math.max(...X)),Math.max(Math.min(...Y)-p[1],0,p[1]-Math.max(...Y)));LPF.F[S.id].visible=Math.min(d(q),d([c.x,c.z]))<7}}catch(e){}},720);
// ---------- fin de lepantofach.js
