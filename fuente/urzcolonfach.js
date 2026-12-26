// ---------- Urzáiz y Colón, fachadas una a una (urzcolonfach.js)
// Segunda pasada de la Rúa de Urzáiz (de Colón a Vialia) y la Rúa Colón, con Street View (2023-2026) de referencia, para el mundo
// abierto y el reparto de Navidad. Cada casa lleva su ficha en UCF_F: acera, tramo sobre el eje de UZC_S, distancia de la pared en
// cada punta, alto y estilo (y, si la medida no vale, la suya a mano); las levanta psfCrea (policarpofach.js) y las plantas las dibuja ucfPlantas con el «dibujo» de UCF_E.pl:
// una cadena por planta, una letra por hueco:
//   w ventana · a con antepecho de hierro · q cuadrada de marco hondo · T de tres hojas · R en cinta · v de arco
//   i balcón suelto · I con arco · c balcón corrido · C corrido con arcos · B balcón de obra · t terraza con antepecho
//   G galería blanca · N mirador de hierro negro · H mirador de piedra o de obra en tres caras · L galería porticada · . muro
// En el móvil (LITE) no se monta. ?urzcolonfach=0 o window.__UCF_OFF=true lo quitan; estado en window.__UCF.
const UCF={n:{},err:null,F:{},ms:{}};window.__UCF=UCF;
try{if(new URLSearchParams(location.search).get('urzcolonfach')==='0')window.__UCF_OFF=true}catch(e){}
const ucfOn=()=>!window.__UCF_OFF&&!window.__PSF_OFF&&!window.LITE&&typeof EDF!=='undefined'&&EDF.on;
// granitos de la zona: dorado, claro, gris y ennegrecido
const UCF_G={d:[.88,.81,.68],c:[.89,.86,.79],g:[.78,.76,.71],n:[.64,.59,.52]},UCF_R={d:[.95,.89,.78],c:[.96,.94,.88],g:[.87,.85,.80],n:[.78,.74,.67]};
const ucfG=(g,o)=>Object.assign({c:UCF_G[g],rec:UCF_R[g],sil:1,w:1.2,h:2.2,imp:1,cor:0},o);
// pl dibujo de las plantas; pe peso de cada vano; bl hierro blanco; rem remate (1 balaustrada, 2 crestas, 4 frontón curvo, 5 mansarda
// con buhardas, 6 cresta con pináculos); esq cadenas en las esquinas; pil pilastras; fr frontón sobre el hueco; tol toldos
const UCF_E={
 // ---- Urzáiz, acera norte (impares)
 u1:{c:[.72,.70,.65],w:2,h:1.4,rec:[.80,.78,.73],pl:['R'],vu:.35,ant:[.80,.78,.73],tie:1},
 u3:ucfG('c',{pl:['iiiiii'],rem:2,arco:1,clave:1,v:2.7}),
 u5:ucfG('c',{w:1.5,h:2.5,pl:['wwww','wwww','aaaa'],rem:7,pil:1,tie:1,tol:[.12,.12,.13]}),
 u5t:ucfG('c',{w:1.3,h:1.5,pl:['wTw','cCc','wTw','wTw'],rem:1,pil:1,arco:1}),
 u7:ucfG('n',{pl:['HcH','HTH','HTH'],pe:[1.5,1.1,1.5],w:1.4,rem:4,pil:1,arco:1,friso:[.32,.42,.56],clave:1}),
 u9:{c:[.90,.84,.72],w:2,h:1.6,rec:[.95,.90,.80],pl:['R','t','t'],pe:[1],ter:[.40,.62,.82],terV:1,vuT:1.5,tie:1},
 u11:ucfG('n',{pl:['CC'],rem:2,arco:1,esq:1,clave:1}),
 u13:ucfG('d',{pl:['aaa','III','ccc'],rem:6,arco:1,clave:1}),
 u15:ucfG('n',{pl:['aaa','III','ccc'],rem:6,arco:1,clave:1,esq:1}),
 u17:ucfG('n',{w:1.5,pl:['vvv','aIa','IIi'],pe:[1.2,1,1.2],rem:4,arco:1,clave:1,esq:1}),
 u19:ucfG('n',{w:1.5,pl:['vvv','aIa','cIc'],pe:[1.2,1,1.2],rem:4,arco:1,clave:1,esq:1}),
 u21:ucfG('g',{pl:['GiG'],pe:[1.3,1,1.3],bl:1,rem:6,tie:1,tol:[.14,.14,.15]}),
 u23:ucfG('g',{pl:['GiG','GIG','www'],pe:[1.3,1,1.3],bl:1,rem:4,tie:1,clave:1}),
 u25:ucfG('d',{pl:['aca','ccc'],rem:7,pil:1,arco:1,clave:1}),
 u27:ucfG('d',{pl:['ccc','cTc','iTi'],pe:[1,1.5,1],rem:2,pil:1,tie:1,tol:[.10,.10,.11]}),
 u29:{c:[.62,.63,.64],w:2,h:1.5,rec:[.66,.67,.68],pl:['R'],vu:.3,ant:[.66,.67,.68],marcoO:1,tie:1,tol:[.12,.12,.13]},
 u31:{c:[.88,.84,.75],w:1.2,h:2,rec:[.94,.91,.84],pl:['GvG','cGc','iGi'],pe:[1.2,1,1.2],imp:1,tie:1},
 u33:{c:[.74,.60,.50],w:1.9,h:1.35,rec:[.66,.60,.50],pl:['ccccc','qqqqq'],pe:[1,1,1,1,1],colu:[.64,.58,.48],tie:1,rem:7,tol:[.80,.78,.72]},
 u37:{c:[.86,.85,.83],w:1.7,h:1.4,rec:[.92,.91,.89],pl:['tqqt'],pe:[1.6,1,1,1.7],ter:[.88,.87,.85],vuT:1,tie:1,banda:[.78,.16,.16],muroP:[.30,.33,.37]},
 u39:ucfG('d',{pl:['iiGii'],bl:1,arco:1,rem:7}),
 u41:{c:[.71,.63,.53],sil:1,w:1.8,h:1.3,rec:[.68,.60,.50],pl:['wTw','HTH'],pe:[1.4,1.6,1.4],rem:7,tejB:1,tie:1,tol:[.10,.28,.22]},
 u43:ucfG('d',{pl:['cccc','iiii','iiii','wwww'],tie:1,rem:7}),
 // ---- Urzáiz, acera sur (pares)
 v2:ucfG('g',{pl:['ccc'],bl:1,tie:1,clave:1}),
 v4:ucfG('c',{pl:['iTi','iTi','CTC'],pe:[1,1.5,1],bl:1,rem:4,tie:1,clave:1}),
 v6:ucfG('c',{pl:['HwH','OwO','TTT'],pe:[1.4,1,1.4],rem:1,arco:1,w:1.4}),
 v8:ucfG('c',{pl:['GiH','GiH','aBB','www'],pe:[1.1,1,1.3],bl:1,rem:1,tie:1}),
 v10:ucfG('d',{pl:['vvT','iiT','IIT'],pe:[1,1,1.3],bl:1,rem:4,tie:1,clave:1}),
 v12:{c:[.86,.87,.87],w:2,h:1.4,rec:[.80,.82,.83],pl:['.','R'],vu:.5,ant:[.90,.91,.91],tie:1},
 v14:ucfG('n',{pl:['iii','ccc'],bajoC:[.40,.44,.50],tie:0,rem:7}),
 v26:ucfG('g',{pl:['NccIccN'],pe:[1.1,1,1,1,1,1,1.1],rem:5,arco:1,clave:1}),
 v28:ucfG('g',{pl:['LcccHcccL','LcccHcccL','LcccHcccL','.www.www.'],pe:[1.1,.9,.9,.9,1.6,.9,.9,.9,1.1],rem:6,arco:1,clave:1}),
 v30:ucfG('g',{pl:['icc','icc','icc','www'],bl:1,tie:1,clave:1,rem:7}),
 v32:ucfG('d',{pl:['iii'],bl:1,tie:1,clave:1}),
 v34:{c:[.52,.58,.64],w:1.2,h:2,rec:[.60,.66,.72],pl:['wiw'],imp:1,arco:1,rem:7},
 v36:ucfG('g',{pl:['ccc','iii','BBB'],tie:1,clave:1}),
 v38:ucfG('d',{pl:['ccc','iii'],arco:1,clave:1,rem:7}),
 v40:{c:[.78,.72,.63],w:3.6,h:1.55,rec:[.88,.86,.80],pl:['wwww'],pe:[1,1,1,1],aleM:[.86,.83,.75],tie:1,banda:[.82,.13,.12]},
 v42:{c:[.86,.81,.70],w:1.8,h:1.5,rec:[.92,.88,.78],pl:['HBH'],pe:[1,1.5,1],bl:1,tie:1,rem:7,banda:[.82,.13,.12]},
 v44:ucfG('c',{pl:['Gcci'],pe:[1.3,1,1,1],bl:1,arco:1,rem:1,clave:1}),
 v46:ucfG('d',{pl:['ccwcc','ccwcc','awwwa'],tie:1,banda:[.75,.13,.13],rem:7}),
 v48:{c:[.88,.86,.80],w:2,h:1.35,rec:[.93,.91,.86],pl:['wwww','t','qqqq'],pe:[1,1,1,1],ter:[.90,.88,.82],vuT:.9,tie:1},
 v50:ucfG('n',{c:[.62,.60,.56],pl:['cTccTc','aTaaTa','wTwwTw'],pe:[1,1.4,1,1,1.4,1],w:1.1,tie:1,rem:7}),
 // ---- Urzáiz, de Gran Vía a Vialia
 w51:ucfG('n',{pl:['ccc','ccc','aaa'],bl:1,tie:1,clave:1}),
 w53:ucfG('n',{c:[.62,.56,.50],pl:['cccIccc','cccIccc','cccIccc','wwwwwww'],pe:[1,1,1,1,1,1,1],bl:1,tie:1,clave:1}),
 w57:{c:[.80,.74,.62],w:2.4,h:2.3,rec:[.84,.78,.66],pl:['HwH'],pe:[1.1,1,1.3],azul:1,tie:1},
 w59:{c:[.72,.71,.68],w:3,h:1.4,rec:[.78,.77,.74],pl:['R'],vu:.2,ant:[.76,.75,.72],tie:1},
 w61:ucfG('n',{pl:['cccc'],bl:1,tie:1,clave:1}),
 w63:ucfG('d',{pl:['cccc'],bl:1,esq:1,arco:1,clave:1}),
 w69:{c:[.74,.68,.57],sil:1,w:1.5,h:1.3,rec:[.90,.88,.82],pl:['wqqw'],pe:[1,1,1,1],colu:[.66,.58,.46],tie:1},
 w71:{c:[.66,.62,.55],w:2.3,h:1.6,rec:[.90,.90,.89],pl:['ww'],pe:[1,1],anteP:[.36,.37,.39],tie:1,colu:[.60,.56,.50]},
 w73:ucfG('n',{c:[.66,.60,.51],w:1.5,pl:['vvvvv','iwwwi','wwwww'],pe:[1,1,1,1,1],pil:1,rem:7,tie:1,banda:[.80,.14,.14]}),
 w75:{c:[.76,.71,.62],w:1.8,h:1.4,rec:[.84,.79,.70],pl:['BwwB'],pe:[1.3,1,1,1.3],tie:1},
 w77:{c:[.86,.85,.81],w:1.5,h:1.35,rec:[.90,.89,.85],pl:['BwwB'],pe:[1.2,1,1,1.2],hondo:[.88,.74,.52],tie:1},
 w81:{c:[.50,.10,.12],w:2.2,h:2,rec:[.92,.91,.88],pl:['R','t'],ter:[.88,.87,.83],terB:1,vuT:1.3,tie:1,ant:[.76,.62,.52],colP:[.50,.10,.12],bajo:[.78,.64,.54]},
 x50:ucfG('n',{c:[.60,.55,.48],w:1.7,h:1.5,pl:['wTw','BBB','wTw'],pe:[1,1.3,1],tie:1,rem:7}),
 x52:ucfG('g',{pl:['ccc','iii'],w:1.1,tie:1,colu:[.62,.60,.55]}),
 x54:ucfG('n',{c:[.62,.57,.50],pl:['iG','iG','aG','wT'],pe:[1,2],bl:1,tie:1,rem:1}),
 x60:{c:[.78,.74,.66],w:1.9,h:1.5,rec:[.84,.80,.72],pl:['R','BHB','wHw'],pe:[1,1.3,1],bl:1,tie:1,colF:1,ant:[.80,.76,.68]},
 x62:ucfG('g',{pl:['cccc','cccc','iiii'],bl:1,arco:1,clave:1}),
 x68:ucfG('d',{pl:['cccc'],arco:1,rem:6,clave:1}),
 x70:ucfG('n',{pl:['iciii','Gccic','iccic'],bl:1,arco:1,clave:1,rem:7}),
 x72:ucfG('n',{pl:['ccc'],bl:1,arco:1,clave:1}),
 x74:ucfG('c',{pl:['HiH'],pe:[1.4,1,1.4],bl:1,tie:1}),
 x80:{c:[.55,.53,.50],sil:1,w:1.1,h:1.6,rec:[.52,.50,.47],pl:['www','aaa'],imp:1,rem:7,tie:1,pers:1},
 x82:ucfG('c',{w:1.7,h:1.5,pl:['wwwww','wTTTw','wwwww'],pe:[1,1.2,1.2,1.2,1],rem:1,arco:1}),
 x84:{c:[.78,.75,.67],sil:1,w:1.3,h:1.5,rec:[.88,.86,.80],pl:['twww'],pe:[1.5,1,1,1],ter:[.86,.84,.78],terB:1,bl:1,vuT:1,arco:1},
 x86:{c:[.80,.75,.67],w:2.6,h:1.5,rec:[.84,.80,.72],pl:['tT'],pe:[1.6,1],ter:[.84,.80,.73],vuT:1.1,tie:1,banda:[.76,.12,.16],muroP:[.36,.24,.18]},
 x88:{c:[.77,.69,.57],sil:1,w:1.5,h:1.4,rec:[.92,.91,.88],pl:['wwwwwww'],pe:[1,1,1,1,1,1,1],tie:1,tol:[.16,.14,.13]},
 x90:{c:[.77,.69,.57],sil:1,w:1.5,h:1.4,rec:[.93,.92,.89],pl:['wwww','Bwww'],pe:[1.4,1,1,1],muroA:[.92,.67,.55],bl:1,tie:1},
 x92:{c:[.77,.69,.57],sil:1,w:1.5,h:1.4,rec:[.93,.92,.89],pl:['wwwwwwwwwww','BwwwBBwwwBw'],pe:[1.3,1,1,1,1.3,1.3,1,1,1,1.3,1],muroA:[.92,.67,.55],bl:1,tie:1,tol:[.10,.10,.12]},
 // ---- Colón, acera oeste (pares)
 c40:ucfG('n',{c:[.70,.67,.61],pl:['iciN','iciN'],pe:[1,1,1,1.2],bl:1,rem:6,esq:1,arco:0,galB:1}),
 c38:ucfG('d',{pl:['iii','iii','ccc'],rem:4,arco:1,clave:1}),
 c36:ucfG('n',{pl:['iii','ccc','ccc'],tie:1,clave:1}),
 c34:ucfG('n',{pl:['ii','cc','cc'],tie:1,clave:1}),
 c34b:ucfG('g',{pl:['iii','GiG','ccc'],pe:[1.3,1,1.3],bl:1,tie:1,rem:0}),
 c32:ucfG('g',{pl:['iii','GiG','ccc'],pe:[1.3,1,1.3],bl:1,arco:1}),
 c30:{c:[.90,.87,.79],sil:1,w:1.2,h:2.1,rec:[.95,.93,.87],pl:['iii','ccc','ccc'],bl:1,imp:1,rem:5,tie:1},
 c28:ucfG('g',{pl:['ILI','ILI','iTi','ccc'],pe:[1,1.3,1],rem:4,arco:1,clave:1}),
 c26:ucfG('c',{c:[.74,.71,.65],pl:['iiIii','ccicc','ccicc'],bl:1,esq:1,arco:1,clave:1,pe:[1,1,1.1,1,1]}),
 c24:ucfG('g',{w:1.3,h:1.6,pl:['www'],tie:1}),
 c22:ucfG('g',{pl:['iii','III','iii'],arco:1,clave:1,rem:7}),
 c20:ucfG('n',{c:[.72,.68,.61],pl:['ccccccc','cccIccc','cccIccc','iiiIiii'],pe:[1,1,1,1,1,1,1],arco:1,clave:1,esq:1,rem:1}),
 c18:{c:[.70,.71,.71],w:1.9,h:1.35,rec:[.62,.64,.65],pl:['wwwwww'],pe:[1,1,1,1,1,1],aleta:[.10,.11,.12],tie:1,banda:[.80,.10,.10],bajoC:[.22,.25,.25]},
 // ---- Colón, acera este (impares)
 d41:ucfG('d',{c:[.84,.79,.69],w:1.3,pl:['iHi','iHi'],pe:[1,1.4,1],tie:1}),
 d39:ucfG('d',{c:[.78,.70,.57],pl:['IIII','iiii','ccii'],rem:6,arco:1,clave:1}),
 d37:ucfG('c',{pl:['CCI','cci','cci','cci'],rem:6,arco:1,clave:1}),
 d35:ucfG('c',{pl:['ICC','icc','icc','icc'],rem:6,arco:1,clave:1}),
 d33:{c:[.74,.72,.67],w:2.4,h:1.45,rec:[.80,.78,.73],pl:['ttt','twt'],pe:[1.2,1,1.2],ter:[.86,.84,.78],terB:1,bl:1,vuT:.9,tie:1,banda:[.80,.14,.14],azul:1},
 d23:ucfG('d',{pl:['iccicciici','iiiiiiiiii'],pe:[1,1,1,1,1,1,1,1,1,1],arco:1,clave:1,esq:1,rem:5}),
 d21:ucfG('d',{pl:['iccii','iiiii'],pe:[1,1,1,1,1],arco:1,clave:1,esq:1,rem:5}),
 d19:ucfG('d',{pl:['aaaaa','NcccN'],pe:[1.2,1,1,1,1.2],arco:1,rem:7,clave:1}),
 d17:{c:[.64,.65,.65],w:3.4,h:1.6,rec:[.84,.85,.86],pl:['wwww'],pe:[1,1,1,1],aleM:[.80,.82,.84],azul:1,tie:1,bajoC:[.16,.17,.18]},
 d13:{c:[.80,.70,.62],sil:1,w:1.3,h:1.35,rec:[.88,.80,.73],pl:['TTTTTTTT','qqqqqqqqqqq'],bajoG:1,rem:0},
 d11:{c:[.66,.66,.64],w:1,h:1,rec:[.5,.5,.5],pl:['T','T','w'],tie:1,bajoC:[.16,.34,.46]},
 d9:{c:[.82,.77,.68],sil:1,w:4,h:1.7,rec:[.36,.35,.34],pl:['pp'],pe:[1.6,1.2],tie:1},
 d7:{c:[.62,.61,.57],w:1.9,h:1.4,rec:[.72,.71,.67],pl:['R','TTT','wwww'],vu:.3,ant:[.64,.63,.59],tie:1,colu:[.55,.54,.50]},
 d5:{c:[.80,.78,.72],w:2,h:1.5,rec:[.86,.84,.78],pl:['tt'],ter:[.84,.82,.76],vuT:1.2,tie:1,ant:[.84,.82,.76],muroP:[.42,.28,.22]},
 d3:{c:[.70,.72,.74],w:2,h:2,rec:[.80,.80,.80],pl:['z'],azul:1,tie:1},
 d1:{c:[.95,.94,.91],w:1.15,h:2.2,rec:[.76,.69,.57],pl:['ccccccc','iiiiiii'],imp:1,cor:0,arco:1,rem:7,clave:1},
 e14:ucfG('c',{c:[.88,.84,.74],rec:[.94,.91,.82],w:1.9,h:2.3,pl:['KKKK','TTTT','aTTa','wwww'],pe:[1,1,1,1],rem:1,pil:1,arco:0,noble:1}),
 e12:ucfG('c',{pl:['BHi','iTi','iTi','BTB'],pe:[1,1.4,1],rem:4,tie:1,tol:[.10,.10,.11]}),
 e8:{c:[.95,.95,.94],w:1.9,h:1.25,rec:[.97,.97,.96],pl:['wwwwww'],pe:[1,1,1,1,1,1],curva:[.98,.98,.97],tie:1,bajoC:[.90,.90,.89]},
 e6:ucfG('g',{pl:['cTTc','iTTi'],pe:[1,1.3,1.3,1],tie:1,rem:7}),
 e4:{c:[.60,.61,.60],w:2.2,h:1.5,rec:[.66,.67,.66],pl:['ttT'],pe:[1.2,1.2,1],ter:[.66,.66,.64],vuT:.9,tie:1,bajoC:[.20,.22,.23],tol:[.22,.26,.31]},
 e2:{c:[.68,.69,.69],w:2.2,h:1.35,rec:[.40,.36,.31],pl:['Tw'],pe:[1.6,1.1],curva:[.72,.73,.73],tie:1,bajoC:[.20,.22,.23],tol:[.22,.26,.31]},
 e0:{c:[.82,.81,.78],w:2,h:1.4,rec:[.86,.85,.82],pl:['BwBw'],pe:[1.2,1,1.2,1],mac:1,tie:1,ter:[.86,.85,.82]}};
Object.assign(PSF_E,Object.fromEntries(Object.entries(UCF_E).map(([k,e])=>['ucf_'+k,e])));
// por tramo de UZC_S: [acera (1 norte u oeste, -1 sur o este), s inicial, s final, estilo]; distancias y alto, en UCF_M
const UCF_F={
 UB:[[1,0,.135,'u1'],[1,.14,.465,'u3'],[1,.47,.775,'u5'],[1,.785,.905,'u5t'],[1,.91,1.05,'u7'],[1,1.055,1.17,'u9'],[1,1.39,1.45,'u11'],[1,1.453,1.547,'u13'],[1,1.55,1.655,'u15'],[1,1.66,1.805,'u17'],[1,1.81,1.96,'u19'],[1,1.97,2.11,'u21'],[1,2.115,2.25,'u23'],[1,2.252,2.345,'u25'],[1,2.35,2.59,'u27'],[1,2.595,2.725,'u29'],[1,2.73,2.83,'u31'],[1,2.835,3.05,'u33'],[1,3.055,3.23,'u37'],[1,3.45,3.55,'u39'],[1,3.555,3.655,'u41'],[1,3.66,3.75,'u43'],
  [-1,.265,.41,'v2'],[-1,.415,.525,'v4'],[-1,.53,.65,'v6'],[-1,.66,.77,'v8'],[-1,.78,.905,'v10'],[-1,.915,1.14,'v12'],[-1,1.3,1.425,'v14'],[-1,1.43,1.63,'v26'],[-1,1.635,1.865,'v28'],[-1,1.87,2.01,'v30'],[-1,2.015,2.17,'v32'],[-1,2.18,2.31,'v34'],[-1,2.315,2.43,'v36'],[-1,2.435,2.545,'v38'],[-1,2.61,2.85,'v40'],[-1,2.875,3.045,'v42'],[-1,3.055,3.15,'v44'],[-1,3.375,3.45,'v46'],[-1,3.46,3.57,'v48'],[-1,3.575,3.765,'v50']],
 UA:[[1,.28,.345,'w51'],[1,.375,.63,'w53'],[1,.64,.755,'w57'],[1,.76,.835,'w59'],[1,1.02,1.155,'w61'],[1,1.17,1.305,'w63'],[1,3.225,3.345,'w69'],[1,3.355,3.45,'w71',[215,218,800]],[1,3.455,3.69,'w73'],[1,3.7,3.875,'w75'],[1,3.885,4.265,'w77',[218,222,790]],[1,4.27,4.75,'w81'],
  [-1,.135,.225,'x50'],[-1,.24,.385,'x54'],[-1,.395,.51,'x52'],[-1,.515,.635,'x50'],[-1,1.175,1.33,'x60'],[-1,1.335,1.45,'x62'],[-1,1.925,2.09,'x68'],[-1,2.095,2.225,'x70'],[-1,2.23,2.33,'x72'],[-1,2.335,2.47,'x74'],[-1,2.77,2.87,'x80'],[-1,2.875,3.13,'x82'],[-1,3.135,3.37,'x84'],[-1,3.375,3.565,'x86'],[-1,3.57,3.96,'x88'],[-1,3.965,4.27,'x90'],[-1,4.275,4.8,'x92']],
 CA:[[1,.135,.27,'c40'],[1,.275,.37,'c38'],[1,.375,.525,'c36'],[1,.53,.63,'c34'],[1,.635,.73,'c34b'],[1,.735,.905,'c32'],[1,.91,.995,'c30'],[1,1,1.15,'c28'],[1,1.155,1.35,'c26'],[1,1.355,1.475,'c24'],[1,1.48,1.59,'c22'],[1,1.595,1.865,'c20'],[1,1.87,2.11,'c18'],
  [-1,.01,.11,'d41'],[-1,.115,.27,'d39'],[-1,.275,.41,'d37'],[-1,.415,.55,'d35'],[-1,.555,.675,'d33'],[-1,1.015,1.385,'d23'],[-1,1.39,1.595,'d21'],[-1,1.6,1.85,'d19'],[-1,1.855,2.095,'d17']],
 CB:[[1,.055,.45,'e14'],[1,.475,.615,'e12'],[1,.835,1.09,'e8'],[1,1.095,1.245,'e6'],[1,1.275,1.53,'e4'],[1,1.535,1.725,'e2'],[1,1.73,2.045,'e0'],
  [-1,.065,.65,'d13'],[-1,.935,1.01,'d11'],[-1,1.02,1.205,'d9'],[-1,1.21,1.48,'d7'],[-1,1.485,1.655,'d5',[128,140,770]],[-1,1.66,1.765,'d5',[134,137,540]],[-1,1.768,1.812,'d3',[137,139,540]],[-1,1.815,2.095,'d1',[139,143,335]]]};
// medidas en el juego (herramientas/urzcolonfach_medir.js): por tramo y ficha, [distancia al principio, al final, alto] en milésimas
const UCF_M=/*MEDIDAS*/{"UB":[[208,193,836],[215,224,371],[227,224,365],[215,223,890],[231,225,373],[226,226,921],[218,218,352],[217,222,350],[224,224,376],[218,213,277],[212,212,353],[236,236,377],[211,207,499],[162,162,361],[150,150,609],[148,153,760],[148,148,625],[152,152,719],[152,152,562],[215,211,191],[212,212,266],[218,233,365],[235,222,314],[248,239,542],[236,230,469],[228,210,373],[212,212,446],[219,210,578],[199,193,214],[211,203,329],[209,204,548],[210,204,387],[206,218,339],[222,222,392],[216,212,369],[213,218,293],[219,215,835],[215,222,371],[217,213,294],[224,219,469],[218,218,618],[211,223,289]],"UA":[[282,264,463],[219,212,425],[241,237,608],[246,246,627],[211,231,282],[227,220,346],[215,211,802],[330,330,93],[211,227,608],[220,220,465],[206,282,788],[242,215,839],[217,214,971],[212,224,363],[227,212,466],[254,254,446],[280,319,1004],[220,220,391],[216,212,301],[212,212,299],[214,214,365],[216,216,433],[220,220,541],[220,213,505],[212,212,436],[216,216,669],[216,216,657],[214,214,657],[219,214,612]],"CA":[[227,220,317],[225,217,390],[217,214,468],[216,216,397],[210,210,373],[211,218,383],[216,216,351],[216,216,692],[216,219,316],[218,218,616],[218,218,381],[213,217,667],[223,220,692],[195,214,438],[231,219,444],[217,221,449],[220,220,460],[220,220,605],[229,219,386],[219,224,532],[227,219,538],[229,214,760]],"CB":[[190,201,616],[189,176,466],[184,170,542],[172,172,443],[172,166,856],[173,170,684],[165,162,589],[121,118,904],[196,196,842],[131,135,768],[155,168,841],[128,140,770],[136,129,620],[134,143,540]]}/*FIN*/;
let UCF_X=null;
function ucfMats(){if(UCF_X)return UCF_X;const S=o=>{const m=new THREE.MeshStandardMaterial(o);m.userData.noMate=1;return m},c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#e9ebe8';x.fillRect(0,0,256,13);x.fillRect(0,119,256,9);for(let i=0;i<15;i++)x.fillRect(i*256/15+6,0,6,128);x.lineWidth=5;for(let i=0;i<8;i++){x.beginPath();x.arc(i*32+16,84,9,0,7);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return UCF_X={BLA:S({map:t,transparent:true,alphaTest:.02,depthWrite:false,side:THREE.DoubleSide,roughness:.5})}}
// plantas y remate de una casa. C son las herramientas de psfCrea: u a lo largo de la pared, y altura, v hacia la calle
function ucfPlantas(C){const{E,L,yb,ym,top,fh,n,V,HX,HY,M,HU,mu,cl,R0,rn,cj,Q,N0,hu,arco,py,mas,rx,rz,nx,nz,lm}=C,X=ucfMats(),MR=uzcMats().MIR,LIS=M.LIS,EU=3.2*HX,EV=3.2*HY,mg=.004,REJ=E.bl?X.BLA:M.BAR,GB=[.94,.94,.92],NEG=[.10,.11,.12],y1=py(1);
 // cuadro vertical entre dos puntos de la planta (u,v), con su normal; con color, muro; con d, hueco
 const vert=(m,p,q,y0,h,o)=>{const du=q[0]-p[0],dv=q[1]-p[1],l=Math.hypot(du,dv)||1,a=-dv/l,b=du/l,N=[rx*a+nx*b,0,rz*a+nz*b];Q(m,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y0+h,q[1]],[p[0],y0+h,p[1]]],N,o.uv||[[0,y0/EV],[l/EU,y0/EV],[l/EU,(y0+h)/EV],[0,(y0+h)/EV]],o.d?{d:o.d,m:o.m||[l,h]}:o.c?{c:lm(o.c)}:null)},
  tapa=(P,y,s,c)=>Q(LIS,(s>0?P:[P[3],P[2],P[1],P[0]]).map(p=>[p[0],y,p[1]]),[0,s,0],[[0,0],[1,0],[1,1],[0,1]],{c:lm(c)}),
  reja=(u0,u1,y,al,v)=>{const r=(u1-u0)/(1.9*HX);Q(REJ,[[u0,y,v],[u1,y,v],[u1,y+al,v],[u0,y+al,v]],N0,[[0,0],[r,0],[r,1],[0,1]])},
  rejaL=(u,y,al,v0,v1)=>{const r=(v1-v0)/(1.9*HX);Q(REJ,[[u,y,v0],[u,y,v1],[u,y+al,v1],[u,y+al,v0]],[rx,0,rz],[[0,0],[r,0],[r,1],[0,1]])},
  bal=(u0,u1,y,f=.85,al=1)=>{const F=f*HX,A=al*HY;cj(LIS,u0,u1,y-.0045,y,V,V+F,cl(R0,.97));cj(LIS,u0+.001,u1-.001,y-.0078,y-.0045,V,V+F*.8,cl(R0,.86));reja(u0+.0005,u1-.0005,y,A,V+F-.0006);rejaL(u0+.0006,y,A,V,V+F);rejaL(u1-.0006,y,A,V,V+F);
   const k=Math.max(2,Math.round((u1-u0)/(2.4*HX)));for(let i=0;i<k;i++){const q=u0+(u1-u0)*(i+.5)/k;cj(LIS,q-.0014,q+.0014,y-.018,y-.0078,V,V+F*.55,cl(R0,.9))}mas('balcones')},
  // hueco normal con su recercado; ar arco
  win=(u,cW,y,h,o={})=>{const j=E.sil?.0019:.0014,vr=V+.0032+(o.sal||0),ar=o.ar;hu(u,cW,y,h,14,Math.floor(rn()*7.99),.0035,V+.0012,[0,o.pta?0:.27,o.tres?1:2/3,1]);if(E.pers&&rn()<.6)cj(LIS,u-cW/2+.0006,u+cW/2-.0006,y+h*(.25+.5*rn()),y+h-.001,V,V+.0018,[.72,.58,.36]);
   for(const s of[-1,1])cj(LIS,u+s*(cW/2+j/2)-j/2,u+s*(cW/2+j/2)+j/2,y,y+h,V,vr,R0);
   if(ar)arco(u,cW/2,y+h,V+.0004,R0,1);else{cj(LIS,u-cW/2-j*1.4,u+cW/2+j*1.4,y+h,y+h+.0045,V,vr+.0006,R0);if(E.clave){cj(LIS,u-cW/2-j*2,u+cW/2+j*2,y+h+.0045,y+h+.0062,V,vr+.0028,cl(R0,1.02));cj(LIS,u-.0014,u+.0014,y+h,y+h+.0066,V,vr+.0018,cl(R0,1.04))}}
   if(!o.pta)cj(LIS,u-cW/2-j*1.5,u+cW/2+j*1.5,y-.0022,y,V,vr+.0014,R0);if(o.tres)for(const s of[-1,1])cj(LIS,u+s*cW/6-.0009,u+s*cW/6+.0009,y,y+h,V,V+.0028,R0);mas('huecos')},
  // mirador en caja (galería blanca o de hierro)
  caja=(u,W,y,f,neg,ini,fin)=>{const F=f*HX,a=u-W/2,b=u+W/2,h=fh*(fin?.93:1),cc=neg?NEG:GB;if(neg){const o=rn()<.6?.5:0,U=(r0,r1)=>[[r0,o+.12],[r1,o+.12],[r1,o+.5],[r0,o+.5]];vert(MR,[a,V+F],[b,V+F],y+.012,h-.012,{uv:U(0,1)});vert(MR,[b,V+F],[b,V],y+.012,h-.012,{uv:U(0,.25)});vert(MR,[a,V],[a,V+F],y+.012,h-.012,{uv:U(0,.25)});cj(LIS,a-.0006,b+.0006,y,y+.013,V,V+F+.0006,cc)}
   else{const it=Math.floor(rn()*7.99);const ya=y+fh*.26,ha=h-fh*.26-.003,m=Math.max(1,Math.round(W/(2.1*HX)));vert(LIS,[a,V+F],[b,V+F],y,h,{c:cc});vert(LIS,[b,V+F],[b,V],y,h,{c:cc});vert(LIS,[a,V],[a,V+F],y,h,{c:cc});for(let i=0;i<m;i++)hu(a+W*(i+.5)/m,W/m-.0012,ya,ha,14,it,.0015,V+F+.0006,[0,.27,1,1]);for(const[p,q]of[[[b+.0006,V+F-.001],[b+.0006,V+.001]],[[a-.0006,V+.001],[a-.0006,V+F-.001]]])vert(HU,p,q,ya,ha,{uv:[[0,.27],[1/3,.27],[1/3,1],[0,1]],d:[14,it,rn(),.001],m:[F*3,ha/.73]});for(let i=0;i<m*2;i++)cj(LIS,a+W*(i+.14)/m/2,a+W*(i+.86)/m/2,y+fh*.05,y+fh*.2,V+F,V+F+.0009,cl(cc,1.02));cj(LIS,a-.001,b+.001,y-.002,y+.002,V,V+F+.001,cc)}
   if(ini){cj(LIS,a-.0015,b+.0015,y-.005,y,V,V+F+.0015,neg?cl(R0,.95):cc);for(const s of[-1,1])cj(LIS,u+s*W*.32-.002,u+s*W*.32+.002,y-.018,y-.005,V,V+F*.6,cl(R0,.88))}
   if(fin){cj(LIS,a-.0018,b+.0018,y+h,y+h+.004,V,V+F+.002,cc);cj(LIS,a+.001,b-.001,y+h+.004,y+h+.0065,V,V+F*.8,cc)}mas(neg?'miradores':'galerias')},
  // mirador de obra en tres caras
  hexa=(u,W,y,ini,fin)=>{const F=.95*HX,i=W*.26,A=[u-W/2,V],B=[u-W/2+i,V+F],C_=[u+W/2-i,V+F],D=[u+W/2,V],c=E.sil?cl(E.c,1.04):E.rec,m=E.sil?mu:LIS,a=fh*(E.azul?.08:.27),b=fh*(E.azul?.95:.86);for(const[p,q,z]of[[A,B,0],[B,C_,1],[C_,D,0]]){vert(m,p,q,y,a,{c});vert(m,p,q,y+b,fh-b,{c});const e=.07,P=[p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e],R=[q[0]-(q[0]-p[0])*e,q[1]-(q[1]-p[1])*e];vert(LIS,p,q,y+a,b-a,{c:cl(c,.93)});
    const N=[P,R].map(r=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[r[0]-(q[1]-p[1])/l*.0008,r[1]+(q[0]-p[0])/l*.0008]});if(E.azul)vert(M.AZU,N[0],N[1],y+a,b-a,{uv:[[.01,0],[z?.24:.12,0],[z?.24:.12,1],[.01,1]]});else vert(HU,N[0],N[1],y+a,b-a,{uv:z?[[0,.27],[1,.27],[1,1],[0,1]]:[[0,.27],[1/3,.27],[1/3,1],[0,1]],d:[14,Math.floor(rn()*7.99),rn(),.002],m:[Math.hypot(q[0]-p[0],q[1]-p[1])*(z?1:3),(b-a)/.73]})}
   const P=[A,D,C_,B].reverse();for(const yy of[y+a])cj(LIS,u-W/2+i-.001,u+W/2-i+.001,yy-.002,yy,V+F*.9,V+F+.0014,R0);if(ini){tapa([A,B,C_,D],y,-1,cl(c,.75));cj(LIS,u-W*.3,u+W*.3,y-.012,y,V,V+F*.6,cl(c,.92));cj(LIS,u-W*.18,u+W*.18,y-.022,y-.012,V,V+F*.35,cl(c,.88))}
   if(fin){tapa([A,B,C_,D],y+fh,1,cl(c,1.02));if(E.tejB){cj(LIS,u-W*.42,u+W*.42,y+fh,y+fh+.005,V,V+F*1.12,[.42,.24,.17])}else{cj(LIS,u-W*.36,u+W*.36,y+fh,y+fh+.004,V,V+F*1.05,R0);reja(u-W*.3,u+W*.3,y+fh+.004,.7*HY,V+F*.95)}}mas('miradoresObra')};
 // ---- un dibujo por planta
 const pat=k=>{const p=E.pl;return typeof p==='function'?p(k,n):p[Math.min(k-1,p.length-1)]};let m0=1;
 for(let k=1;k<=n;k++){const y=py(k),S=pat(k),m=S.length,pe=E.pe&&E.pe.length===m?E.pe:Array(m).fill(1),sp=pe.reduce((a,b)=>a+b,0),X0=[];{let u=mg;for(let i=0;i<m;i++){X0.push(u);u+=(L-2*mg)*pe[i]/sp}X0.push(L-mg)}m0=Math.max(m0,m);
  const ant=k>1?pat(k-1):'',sig=k<n?pat(k+1):'',ult=k===n;
  if(E.imp)cj(LIS,0,L,y-.0022,y+.0008,V,V+.003,cl(R0,.93));
  if(E.muroA&&k>1)Q(LIS,[[0,y,V+.0006],[L,y,V+.0006],[L,y+fh,V+.0006],[0,y+fh,V+.0006]],N0,[[0,0],[L/EU,0],[L/EU,1],[0,1]],{c:lm(E.muroA)});
  if(E.friso&&k>1)cj(LIS,.002,L-.002,y-.006,y-.0022,V,V+.0014,E.friso);
  for(let i=0;i<m;i++){const t=S[i],a=X0[i],b=X0[i+1],W=b-a,u=(a+b)/2,mis=ant.length===m&&ant[i]===t,misS=sig.length===m&&sig[i]===t,cW=Math.min(E.w*HX,W*.72),cH=Math.min(E.h*HY,fh*.8),yw=y+Math.max(.018,(fh-cH)*.55),hw=Math.min(cH,y+fh*.93-yw);
   // tramos corridos (balcón o terraza) en su primera letra
   const cor='cCtp'.includes(t)&&(i===0||S[i-1]!==t);let e=i;if(cor)while(e+1<m&&S[e+1]===t)e++;const ub=cor?X0[e+1]:b;
   if(t==='c'||t==='C'){if(cor)bal(a+W*.06,ub-W*.06,y);win(u,cW,y+.0015,t==='C'?cH*.86:cH,{pta:1,ar:t==='C'})}
   else if(t==='i'||t==='I'){bal(u-Math.min(W*.43,1.05*HX),u+Math.min(W*.43,1.05*HX),y);win(u,cW,y+.0015,t==='I'?cH*.86:cH,{pta:1,ar:t==='I'})}
   else if(t==='w'||t==='a'||t==='v'){win(u,cW,yw,t==='v'?hw*.84:hw,{ar:t==='v'});if(t==='a')reja(u-cW/2,u+cW/2,yw,.55*HY,V+.0036);if(E.anteP)cj(LIS,u-cW/2-.002,u+cW/2+.002,y,yw-.002,V,V+.0024,E.anteP)}
   else if(t==='q'){const w=Math.min(cW,1.15*HX*(E.w>1.5?1.5:1)),h=Math.min(hw,1.2*HY);hu(u,w,yw,h,14,Math.floor(rn()*7.99),.004,V+.0012,[0,.27,2/3,1]);for(const s of[-1,1])cj(LIS,u+s*(w/2+.0008)-.0008,u+s*(w/2+.0008)+.0008,yw-.001,yw+h+.001,V,V+.0055,R0);cj(LIS,u-w/2-.0016,u+w/2+.0016,yw+h,yw+h+.0022,V,V+.0055,R0);cj(LIS,u-w/2-.0016,u+w/2+.0016,yw-.0024,yw,V,V+.0062,R0);if(E.muroP)cj(LIS,a,b,yw-.003,yw+h+.003,V,V+.001,E.muroP);mas('huecos')}
   else if(t==='T'||t==='O'){win(u,Math.min(W*.82,2.7*HX),yw,hw,{tres:1});if(t==='O')reja(u-W*.4,u+W*.4,yw,.55*HY,V+.0036)}
   else if(t==='K'){const w=W*.74,Y=y+.006,h=fh*.9;hu(u,w,Y,h,14,3,.006,V+.0012);for(const s of[-1,1])for(const d of[0,.0044]){const q=u+s*(W/2-.0032-d);cj(LIS,q-.0016,q+.0016,Y+.004,Y+h,V,V+.0085,cl(R0,1.03));cj(LIS,q-.0021,q+.0021,Y,Y+.004,V,V+.0095,R0);cj(LIS,q-.0021,q+.0021,Y+h-.004,Y+h,V,V+.0095,R0)}reja(u-w/2,u+w/2,Y,h*.97,V+.004);cj(LIS,a,b,y+fh-.004,y+fh+.002,V,V+.0105,R0);mas('huecos')}
   else if(t==='B'){const u0=a+W*.05,u1=b-W*.05,F=.95*HX,c=E.ter||cl(R0,.98);if(E.hondo)cj(LIS,a+W*.04,b-W*.04,y,y+fh*.95,V,V+.0008,E.hondo);cj(LIS,u0,u1,y-.006,y,V,V+F,c);if(E.bl||E.hondo){reja(u0,u1,y,1*HY,V+F-.0006);rejaL(u0+.0004,y,1*HY,V,V+F);rejaL(u1-.0004,y,1*HY,V,V+F)}else{cj(LIS,u0,u1,y,y+.9*HY,V+F-.0016,V+F,c);for(const q of[u0,u1-.0014])cj(LIS,q,q+.0014,y,y+.9*HY,V,V+F,c)}win(u,Math.min(W*.6,1.7*HX),y+.0015,Math.min(2.1*HY,fh*.8),{pta:1});if(E.mac)for(let j=0;j<4;j++)if(rn()<.75){const q=u0+(u1-u0)*(j+.5)/4;cj(LIS,q-.0036,q+.0036,y+.9*HY,y+.9*HY+.004+.005*rn(),V+F-.004,V+F+.001,[.34,.46,.22])}mas('balcones')}
   else if(t==='G')caja(u,W*.86,y,.7,false,!mis,!misS);
   else if(t==='N')caja(u,W*.84,y,.75,!E.galB,!mis,!misS);
   else if(t==='H')hexa(u,W*.94,y,!mis,!misS);
   else if(t==='L'){// galería porticada: hueco hondo, dos columnas, antepecho calado y dintel
     const F=.8*HX,u0=a+W*.05,u1=b-W*.05,h=fh*.98;cj(LIS,u0,u1,y,y+h,V,V+.0008,cl(E.c,.42));win(u,W*.36,y+.002,cH*.9,{pta:1});cj(LIS,u0,u1,y-.005,y+.0008,V,V+F+.001,R0);cj(LIS,u0,u1,y+h-.008,y+h,V,V+F,R0);cj(LIS,u0,u1,y+.9*HY,y+HY,V+F-.0022,V+F,R0);const q=Math.max(4,Math.round((u1-u0)/.0045));for(let j=0;j<q;j++)cj(LIS,u0+(j+.3)*(u1-u0)/q,u0+(j+.7)*(u1-u0)/q,y,y+.9*HY,V+F-.0018,V+F-.0004,R0);
     for(const g of[u0+.0018,u1-.0018]){cj(LIS,g-.0015,g+.0015,y,y+h-.008,V+F-.0034,V+F-.0004,cl(R0,1.03));cj(LIS,g-.0022,g+.0022,y+h-.0115,y+h-.008,V+F-.0042,V+F+.0004,R0)}if(!mis)for(const s of[-1,1])cj(LIS,u+s*W*.32-.002,u+s*W*.32+.002,y-.022,y-.005,V,V+F*.7,cl(R0,.86));mas('porticos')}
   else if(t==='R'){const f=(E.vu||.3)*HX,an=E.ant||R0,h=E.h*HY,ya=y+(fh-h)*.6,r=W/(1.45*HX)/8,o=Math.floor(rn()*8)/8;cj(LIS,a-.003,b+.003,y,ya,V-.004,V+f,an);Q(E.azul&&!E.cri?M.AZU:M.CRI,[[a,ya,V+f-.0012],[b,ya,V+f-.0012],[b,ya+h,V+f-.0012],[a,ya+h,V+f-.0012]],N0,[[o,0],[o+r,0],[o+r,1],[o,1]]);cj(LIS,a-.003,b+.003,ya+h,y+fh+.0004,V-.004,V+f,cl(an,.97));for(const q of[a-.003,b+.0015])cj(LIS,q,q+.0015,ya,ya+h,V,V+f,cl(an,.9))}
   else if(t==='t'){if(cor){const F=(E.vuT||1)*HX,c=E.ter||R0,A=E.terB?.12*HY:E.terV?.32*HY:.82*HY;if(E.colP||E.muroP)cj(LIS,a,ub,y,y+fh*.95,V,V+.0008,E.colP||E.muroP);else cj(LIS,a,ub,y,y+fh*.95,V,V+.0008,cl(E.c,.78));cj(LIS,a-.002,ub+.002,y-.006,y,V,V+F,E.terV?[.95,.90,.80]:c);cj(LIS,a-.002,ub+.002,y,y+A,V+F-.0016,V+F+.0004,c);for(const q of[a-.002,ub+.0006])cj(LIS,q,q+.0014,y,y+A,V,V+F,c);
      if(E.terV){Q(M.VID,[[a,y+A,V+F-.0006],[ub,y+A,V+F-.0006],[ub,y+1.05*HY,V+F-.0006],[a,y+1.05*HY,V+F-.0006]],N0,[[0,0],[1,0],[1,1],[0,1]]);cj(LIS,a,ub,y+1.05*HY,y+1.05*HY+.001,V+F-.0012,V+F,[.75,.8,.84])}else if(E.terB){reja(a-.001,ub+.001,y+A,.92*HY,V+F-.0006);for(const q of[a-.001,ub+.001])rejaL(q,y+A,.92*HY,V,V+F)}else cj(LIS,a,ub,y+A+.12*HY,y+A+.16*HY,V+F-.001,V+F,[.45,.46,.48]);
      if(E.mac){const q=Math.round((ub-a)/(1.1*HX));for(let j=0;j<q;j++)if(rn()<(E.mac===1?.6:E.mac)){const g=a+(ub-a)*(j+.3+.4*rn())/q,d=rn()<.2?.009:.002;cj(LIS,g-.005,g+.005,y+A-d,y+A+.004+.007*rn(),V+F-.003,V+F+.0022,rn()<.12?[.70,.34,.42]:[.30+.12*rn(),.43+.1*rn(),.20])}}if(E.cristB&&!E.terV){Q(M.VID,[[a,y+A,V+F-.0004],[ub,y+A,V+F-.0004],[ub,y+1.05*HY,V+F-.0004],[a,y+1.05*HY,V+F-.0004]],N0,[[0,0],[1,0],[1,1],[0,1]])}
      const q=Math.max(1,Math.round((ub-a)/(2.9*HX)));for(let j=0;j<q;j++)hu(a+(ub-a)*(j+.5)/q,(ub-a)/q*.74,y+.0015,Math.min(2.15*HY,fh*.82),14,Math.floor(rn()*7.99),.003,V+.0016,[0,0,1,1]);mas('terrazas')}}
   else if(t==='p'){// paños de lamas oscuras y cristal
     const w=W*.86,ya=y+fh*.14,h=fh*.72;Q(M.CRI,[[u-w/2,ya,V+.001],[u+w/2,ya,V+.001],[u+w/2,ya+h,V+.001],[u-w/2,ya+h,V+.001]],N0,[[0,0],[.5,0],[.5,1],[0,1]]);const j0=Math.floor(rn()*3);for(let j=0;j<5;j++)if((j+j0)%3!==1)for(let z=0;z<6;z++){const q=u-w/2+w*(j+(z+.25)/6)/5;cj(LIS,q,q+w/5/6*.55,ya,ya+h,V+.001,V+.0032,[.24,.23,.23])}mas('huecos')}
   else if(t==='z'){if(E.vino)for(const r of[0,.34,.67,1])cj(LIS,a+(b-a)*r-.0007,a+(b-a)*r+.0007,y,y+fh,V,V+.004,[.45,.17,.17]);if(E.vino)cj(LIS,a,b,y+fh*.42,y+fh*.46,V,V+.0036,[.45,.17,.17]);Q(E.vino||E.cri?M.CRI:M.AZU,[[a-.002,y+.002,V+.0025],[b+.002,y+.002,V+.0025],[b+.002,y+fh,V+.0025],[a-.002,y+fh,V+.0025]],N0,[[0,0],[.25,0],[.25,1],[0,1]])}
   if((t==='c'||t==='i')&&rn()<.12)cj(LIS,u-.005,u+.005,y,y+.007,V+.004,V+.0085,rn()<.5?[.62,.26,.22]:[.33,.45,.24])}
  // columnas de obra, montantes y aletas entre vanos
  if(E.pil||E.colu||E.aleM||E.aleta||E.colF)for(let i=0;i<=m;i++){const u=Math.max(.0026,Math.min(L-.0026,X0[i]));if(E.pil&&S!=='R')cj(mu,u-.0026,u+.0026,y,y+fh+(ult?-.013:0),V,V+.0026,cl(R0,.98));if(E.colu&&(m<4||i%2===0))cj(LIS,u-.0045,u+.0045,y,y+fh,V,V+(E.pier?.0145:.0045),E.colu);if(E.aleM)cj(LIS,u-.0009,u+.0009,y,y+fh,V,V+.0075,E.aleM);if(E.aleta&&k>1&&i>0&&i<m)cj(LIS,u-.0016,u+.0016,y,y+fh,V,V+.0135,E.aleta);if(E.colF&&k>1)cj(LIS,u-.0012,u+.0012,y,y+fh,V,V+.004,R0)}
  if(E.curva){const c=E.curva,ya=y+Math.max(.018,(fh-E.h*HY)*.55)-.004;cj(LIS,-.001,L+.001,y-.004,ya,V,V+.0055,c);cj(LIS,-.001,L+.001,ya,ya+.0018,V,V+.0072,cl(c,.96));cj(LIS,-.001,L+.001,y+fh-.006,y+fh-.004,V,V+.0072,cl(c,.96))}}
 // ---- bajos: color propio, banda corrida y toldos
 if(E.bajoC){cj(LIS,0,L,ym,yb+.01,V,V+.0052,E.bajoC);cj(LIS,0,L,y1-.022,y1-.003,V,V+.0052,E.bajoC)}
 if(E.bajo){cj(LIS,0,L,ym,yb+.012,V,V+.0052,E.bajo);cj(LIS,0,L,y1-.016,y1,V,V+.0052,E.bajo);const q=Math.max(1,Math.round((L-.008)/(3.2*HX)));for(let i=0;i<=q;i++){const u=.004+(L-.008)*i/q;cj(LIS,Math.max(0,u-.004),Math.min(L,u+.004),ym,y1,V,V+.0062,E.bajo)}}
 if(E.banda)cj(LIS,.001,L-.001,y1-.024,y1-.008,V,V+.0075,E.banda);
 if(E.bajoG){const q=Math.round(L/(4.4*HX));for(let i=0;i<q;i++){const u=L*(i+.5)/q,w=L/q;hu(u,w*.84,yb+.004,y1-yb-.01,0,8+i%6,.004,V+.0062);for(const s of[-1,1])cj(LIS,u+s*w*.46-w*.04,u+s*w*.46+w*.04,ym,y1,V,V+.0085,R0)}cj(LIS,L*.4,L*.6,yb+.072,yb+.09,V,V+.03,[.40,.43,.47])}
 if(E.noble){for(let i=0;i<=8;i++)cj(LIS,0,L,ym+(y1-ym)*i/9,ym+(y1-ym)*i/9+.0009,V,V+.0008,cl(E.c,.7))}
 if(E.tol){const q=Math.max(1,Math.round(L/(3.6*HX))),c=E.tol,yt=yb+2.95*HY,yo=yb+2.35*HY,f=1.25*HX;for(let i=0;i<q;i++){const u0=L*i/q+.003,u1=L*(i+1)/q-.003;if(q>2&&i===Math.floor(q/2))continue;const P=[[u0,yo,V+.004+f],[u1,yo,V+.004+f],[u1,yt,V+.004],[u0,yt,V+.004]],l=Math.hypot(f,yt-yo),a=(yt-yo)/l,b=f/l,N=[nx*a,b,nz*a],UV=[[0,0],[1,0],[1,1],[0,1]];Q(LIS,P,N,UV,{c:lm(c)});Q(LIS,[P[3],P[2],P[1],P[0]],N.map(v=>-v),UV,{c:lm(cl(c,.7))});cj(LIS,u0,u1,yo-.006,yo,V+.0035+f,V+.0042+f,c);mas('toldos')}}
 // cadenas de sillares en las esquinas
 if(E.esq){const h=.4*HY,q=Math.floor((top-.014-y1)/h);for(let i=0;i<q;i++){const w=(i%2?.55:.85)*HX;for(const z of[0,L-w])cj(LIS,z,z+w,y1+i*h+.0005,y1+(i+1)*h-.0005,V,V+.0022,cl(R0,.97))}}
 // ---- remates
 const vC=-.008,r=E.rem||0,yt=top+.005,disco=(u,w,y,h,v0,v1,c)=>{for(let i=0;i<8;i++){const t=(i+.5)/8*Math.PI/2,ha=Math.cos(t)*w;cj(LIS,u-ha,u+ha,y+h*Math.sin(i/8*Math.PI/2),y+h*Math.sin((i+1)/8*Math.PI/2),v0,v1,c)}},pina=(u,y)=>{cj(LIS,u-.0034,u+.0034,y,y+.018,vC,V+.0012,R0);cj(LIS,u-.0042,u+.0042,y+.018,y+.0205,vC-.0008,V+.002,cl(R0,.95));cj(LIS,u-.0022,u+.0022,y+.0205,y+.029,vC+.004,V-.002,R0);cj(LIS,u-.001,u+.001,y+.029,y+.038,vC+.006,V-.004,R0)};
 if(r===1){cj(LIS,0,L,yt,yt+.004,vC,V,R0);cj(LIS,0,L,yt+.017,yt+.021,vC,V+.001,R0);const q=Math.round(L/.0052);for(let i=0;i<q;i++)cj(LIS,(i+.3)*L/q,(i+.7)*L/q,yt+.004,yt+.017,vC+.004,V-.003,cl(R0,.95));for(let i=0;i<=2;i++){const u=Math.max(.004,Math.min(L-.004,L*i/2));cj(LIS,u-.004,u+.004,yt,yt+.026,vC-.001,V+.0015,R0)}}
 if(r===2){cj(LIS,0,L,yt,yt+.009,vC,V,R0);const q=Math.max(2,Math.min(m0,Math.round(L/.04)));for(let i=0;i<q;i++){const u=L*(i+.5)/q;disco(u,.0125,yt+.009,.013,vC,V+.001,R0);disco(u,.007,yt+.009,.008,V,V+.0022,cl(R0,.93))}for(const u of[.004,L-.004])pina(u,yt)}
 if(r===4||r===6){cj(LIS,0,L,yt,yt+.0075,vC,V,R0);cj(LIS,-.001,L+.001,yt+.0075,yt+.0095,vC-.001,V+.0015,cl(R0,.95));for(const u of[.0045,L-.0045])pina(u,yt)}
 if(r===4){const u=L/2,w=Math.min(.03,L*.2);cj(mu,u-w,u+w,yt,yt+.034,vC,V+.001,E.c);for(const s of[-1,1]){cj(LIS,u+s*w-.0028,u+s*w+.0028,yt,yt+.036,vC-.001,V+.0028,R0);disco(u+s*(w+.0085),.009,yt+.0095,.015,vC+.001,V,R0)}cj(LIS,u-w-.003,u+w+.003,yt+.034,yt+.0375,vC-.001,V+.0032,R0);disco(u,w*.95,yt+.0375,.02,vC,V+.0012,R0);cj(LIS,u-.003,u+.003,yt+.0565,yt+.064,vC+.003,V-.002,R0);disco(u,.0045,yt+.064,.006,vC+.002,V-.001,R0);hu(u,Math.min(w*1.05,1.1*HX),yt+.004,.024,14,2,.003,V+.0016,[0,.2,2/3,1]);arco(u,Math.min(w*1.05,1.1*HX)/2,yt+.0265,V+.0014,R0,1)}
 if(r===6){const u=L/2,w=Math.min(.026,L*.17);cj(LIS,u-w,u+w,yt+.0095,yt+.02,vC,V+.001,R0);cj(LIS,u-w*.68,u+w*.68,yt+.02,yt+.03,vC,V+.001,R0);disco(u,w*.5,yt+.03,.013,vC,V+.001,R0);cj(LIS,u-.0012,u+.0012,yt+.043,yt+.053,vC+.004,V-.003,R0);disco(u,.006,yt+.015,.009,V,V+.0026,cl(R0,.88));for(const s of[-1,1])disco(u+s*(w+.007),.007,yt+.0095,.01,vC+.001,V,R0)}
 if(r===5){const h=.05,d=.03,PZ=[.22,.24,.27];cj(LIS,0,L,yt,yt+.005,vC,V+.001,R0);const a=h/Math.hypot(h,d),b=d/Math.hypot(h,d);Q(LIS,[[0,yt+.005,-.001],[L,yt+.005,-.001],[L,yt+.005+h,-.001-d],[0,yt+.005+h,-.001-d]],[nx*a,b,nz*a],[[0,0],[L/EU,0],[L/EU,1],[0,1]],{c:lm(PZ)});cj(LIS,0,L,yt+.004+h,yt+.007+h,-.034-d,-d,cl(R0,.9));for(const[z,s]of[[0,-1],[L,1]]){const P=[[z,yt+.005,-.03-d],[z,yt+.005,-.001],[z,yt+.005+h,-.001-d],[z,yt+.005+h,-.03-d]];Q(LIS,s>0?[P[1],P[0],P[3],P[2]]:P,[rx*s,0,rz*s],[[0,0],[.5,0],[.5,1],[0,1]],{c:lm(cl(R0,.85))})}
  const q=Math.max(1,m0);for(let i=0;i<q;i++){const u=L*(i+.5)/q,w=.0088;cj(LIS,u-w,u+w,yt+.005,yt+.036,-d,.002,R0);cj(LIS,u-w-.0016,u+w+.0016,yt+.036,yt+.039,-d,.0035,cl(R0,.95));disco(u,w,yt+.039,.008,-d,.002,PZ);hu(u,.012,yt+.0085,.026,14,3,.002,.0026,[0,.2,2/3,1])}mas('mansardas')}
 if(r===7){cj(LIS,0,L,yt,yt+.011,vC,V-.001,cl(R0,.97));cj(LIS,-.001,L+.001,yt+.011,yt+.013,vC-.001,V+.001,R0)}
 mas('casas')}
function ucfChk(){if(!ucfOn()||typeof UZC_S==='undefined'||SUBE.cola.length||UCF.err)return;for(const id in UCF_F){const S=UZC_S.find(q=>q.id===id);if(!S||!S.hecha||UCF.F[id])continue;const D=UCF_M[id];if(!D)continue;try{const t=performance.now();UCF.F[id]=psfCrea(S,UCF_F[id].map(([l,a,b,e,m],i)=>{m=m||D[i];return m?[l,a,b,[m[0]/1000,m[1]/1000],m[2]/1000,'ucf_'+e]:0}).filter(q=>q&&q[4]>.1),'urzcolon_fachadas_'+id);UCF.ms[id]=Math.round(performance.now()-t);try{EDR.clear()}catch(e){}}catch(e){console.warn('urzcolonfach',id,e);UCF.err=id+' '+e+' '+String(e.stack).slice(0,500)}return}}
setInterval(()=>{try{ucfChk()}catch(e){}},900);
// cada tramo solo se dibuja cerca
setInterval(()=>{try{const p=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z];for(const id in UCF.F){let a=99,b=99,c=0,d=0;for(const q of UZC_S.find(s=>s.id===id).L){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1])}UCF.F[id].visible=Math.hypot(Math.max(a-p[0],0,p[0]-c),Math.max(b-p[1],0,p[1]-d))<7}}catch(e){}},700);
// ---------- fin de urzcolonfach.js
