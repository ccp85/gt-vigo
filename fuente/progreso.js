// ---------- Rúa do Progreso y Ronda de Don Bosco (progreso.js)
// Las dos calles enteras, con Street View (mayo de 2026 y agosto de 2025) y la ortofoto del IGN de referencia (geometría y texturas propias).
//  1) CASAS una a una: fichas [acera (1 norte, -1 sur), s inicial, s final, estilo, [distancia al principio, al final, alto, fondo]] en
//     milésimas sobre los ejes de PRG_S, con el motor de policarpofach.js (psfCrea) y las letras de urzcolonfach.js. El alto es el del
//     juego; donde el Catastro se queda corto va el de verdad con un cuerpo detrás (fondo). 'a' delante del alto: cota absoluta.
//  2) SINGULARES: MARCO (la antigua cárcel: muros blancos con recercos de granito, frontón del reloj, linterna), Mercado do Progreso con su
//     plaza encima, edificio de terrazas de Progreso 41, igrexa de María Auxiliadora y las pérgolas de glicinia de la Ronda.
//  3) CALLE: los tramos P1 y P2 de urzaizcolon.js (farolas, árboles, jardineras y luz de noche; sitios de herramientas/progreso_hornear.js).
//  4) COLOR y TEJADOS de lo que no lleva ficha: paleta de urzaizcolon.js (uzcColor) y teja en casi todo (prgTejado).
// En el móvil (LITE), solo singulares y calle. ?progreso=0 o window.__PRG_OFF=true lo quitan; estado en window.__PRG.
const PRG={err:null,F:{},ms:{}};window.__PRG=PRG;
try{if(new URLSearchParams(location.search).get('progreso')==='0')window.__PRG_OFF=true}catch(e){}
const PRG_S=[{id:'PR',L:[[86.939,21.086],[88.424,21.089],[90.565,21.031],[91.153,21.017],[92.235,21.336]]},
 {id:'DB',L:[[87.307,22.184],[88.644,22.08],[88.947,22.073],[91.132,21.985],[91.634,21.946],[91.705,21.905],[92.051,21.624],[92.483,20.917],[92.824,20.24]]},
 {id:'VM',L:[[91.153,21.017],[91.132,21.985]]},{id:'MP',L:[[90.505,21.15],[90.458,21.88]]}];
const PRG_E={
 // ---- Progreso, acera norte (impares)
 pracer:{c:[.80,.74,.63],sil:1,w:1.6,h:1.6,rec:[.86,.80,.69],pl:['aTa'],pe:[1,1.4,1],colu:[.76,.70,.59],tie:1},
 n3:{c:[.76,.70,.60],sil:1,w:1.5,h:1.5,rec:[.84,.79,.69],pl:['wBw'],pe:[1,1.5,1],tie:1,ter:[.33,.36,.40]},
 n5:{c:[.80,.80,.78],sil:1,w:1.6,h:1.5,rec:[.86,.86,.84],pl:['wwww'],pe:[1,1,1,1.4],anteP:[.88,.56,.20],tie:1,bajoC:[.70,.66,.60]},
 n9:ucfG('g',{c:[.76,.72,.64],w:1.4,h:1.5,pl:['wTTw'],pe:[1,1.3,1.3,1],tie:1,rem:7,tol:[.10,.12,.13]}),
 n11:{c:[.80,.73,.61],sil:1,w:1.7,h:1.35,rec:[.86,.79,.67],pl:['wTTq'],pe:[1,1.2,1.2,.7],imp:1,tie:1},
 n13:ucfG('n',{c:[.70,.64,.55],pl:['wH'],pe:[1,1.3],arco:1,imp:1,rem:7}),
 hotel:{c:[.78,.77,.74],w:1.6,h:1.35,rec:[.86,.85,.82],pl:['R','ww'],pe:[1,1],ant:[.74,.73,.70],vu:.05,tie:1,bajoC:[.28,.26,.25],tol:[.14,.14,.15]},
 n15:ucfG('c',{c:[.84,.82,.76],pl:['iii','iii','R'],ant:[.62,.30,.22],arco:0,clave:1,rem:7}),
 n17:ucfG('g',{c:[.72,.70,.66],pl:['cci','iic','cci'],arco:1,clave:1}),
 n19:ucfG('c',{c:[.80,.76,.68],pl:['iwcwi','awiwa'],pe:[1,.9,1.3,.9,1],bl:1,clave:1,rem:7}),
 ruina:ucfG('n',{c:[.68,.62,.52],pl:['aIa','ici'],ruina:1,arco:1,rem:1}),
 n23:ucfG('c',{c:[.83,.79,.71],pl:['wiwwiwwi','aiaaiaai','wwwwwwww'],bl:1,clave:1,imp:1}),
 n25:ucfG('c',{c:[.86,.83,.75],pl:['ccc','iii','R'],bl:1,ant:[.56,.60,.62],vu:.05,clave:1}),
 n27:ucfG('d',{c:[.83,.77,.66],pl:['iwwi','iiwi','awwa','wwww'],clave:1,imp:1,tie:1}),
 n29:ucfG('d',{c:[.83,.77,.66],pl:['iG'],pe:[1,1.3],bl:1,clave:1,tie:1}),
 n31:{c:[.76,.68,.54],sil:1,w:1.3,h:1.9,rec:[.82,.75,.62],pl:['ii'],bl:1,imp:1,tie:1,rem:7,tol:[.10,.30,.66]},
 n33:ucfG('g',{c:[.76,.71,.63],pl:['cccc','cccc','cccc','wwww'],arco:1,clave:1,rem:4}),
 n35:ucfG('g',{c:[.78,.73,.64],pl:['Nccc','Nccc','cccc','wwww'],pe:[1.2,1,1,1],arco:1,clave:1,rem:7}),
 n37a:ucfG('c',{c:[.84,.78,.68],pl:['iG','iG','iw'],pe:[1,1.5],bl:1,arco:1,tie:1,tol:[.16,.44,.24]}),
 n37:ucfG('c',{c:[.85,.79,.69],pl:['iccG','iccG','iccG','wiiw','wwww'],pe:[1,1,1,1.2],bl:1,arco:1,clave:1,rem:7}),
 n39:{c:[.80,.80,.79],w:2.3,h:1.4,rec:[.90,.90,.89],pl:['Tt'],pe:[1.5,1],ter:[.92,.92,.91],terB:1,bl:1,vuT:.8,curva:[.90,.90,.90],tie:1,tol:[.40,.68,.58]},
 n39b:{c:[.76,.75,.73],w:2.1,h:1.4,rec:[.88,.88,.87],pl:['tT'],pe:[1,1.4],ter:[.90,.90,.89],terB:1,bl:1,vuT:.8,curva:[.88,.88,.88],tie:1,tol:[.80,.13,.10]},
 n41:{c:[.70,.70,.69],sil:1,w:2.2,h:1.5,rec:[.80,.80,.79],pl:['TT'],tie:1,bajoC:[.14,.15,.16]},
 // ---- Progreso, acera sur (pares)
 s2:ucfG('n',{c:[.70,.61,.48],pl:['iwi','ccc'],tie:0,clave:1,rem:7}),
 s4:ucfG('n',{c:[.72,.66,.56],pl:['iii','aia'],bl:1,clave:1,rem:7}),
 s8:{c:[.66,.56,.42],sil:1,w:1.3,h:1.6,rec:[.74,.65,.51],pl:['wBw','www'],pe:[1,1.4,1],ter:[.70,.62,.50],imp:0,rem:7},
 enlu:{c:[.90,.89,.85],w:1.4,h:1.5,rec:[.94,.93,.90],pl:['wiw'],tie:1,rem:7},
 gris:ucfG('n',{c:[.62,.58,.51],pl:['iwiwiw','awcwaw'],rem:7}),
 aux:ucfG('d',{c:[.76,.66,.50],pl:['cccc'],tie:1,tol:[.10,.26,.20],imp:1,rem:1}),
 blanca:{c:[.93,.93,.92],w:1.7,h:1.4,rec:[.95,.95,.94],pl:['tT'],pe:[1.2,1],ter:[.94,.94,.93],vuT:.8,curva:[.94,.94,.93],tie:1,anteP:[.74,.28,.22],bajoC:[.86,.86,.85]},
 s14:ucfG('n',{c:[.69,.63,.54],pl:['wTw','aTa'],pe:[1,1.3,1],tie:1,tol:[.24,.34,.62],colu:[.65,.59,.50]}),
 s16:{c:[.70,.63,.52],sil:1,w:1.6,h:1.5,rec:[.94,.93,.91],pl:['wBw'],pe:[1,1.4,1],ter:[.52,.48,.38],tie:1,rem:7},
 s18:ucfG('n',{c:[.72,.66,.56],pl:['wH','wH','aH'],pe:[1,1.5],tie:1,imp:1}),
 s20:{c:[.82,.76,.65],sil:1,w:1.5,h:1.5,rec:[.76,.70,.59],pl:['iTH'],pe:[1,1.2,1.3],azul:0,tie:1,bajoC:[.78,.72,.62]},
 s22:{c:[.66,.61,.53],sil:1,w:1.3,h:1.4,rec:[.76,.71,.63],pl:['HwwwwH'],pe:[1.3,1,1,1,1,1.3],imp:1,rem:7,tie:1},
 s24:{c:[.85,.79,.68],sil:1,w:1.2,h:1.9,rec:[.90,.85,.75],pl:['ccc'],bl:1,aleM:0,tie:1,rem:0,tejB:1},
 s26:ucfG('n',{c:[.70,.63,.52],pl:['aiai','iaia'],ruina:1,arco:1,rem:7}),
 s34:ucfG('n',{c:[.70,.62,.50],pl:['iai','aia'],tie:1,tol:[.70,.13,.12],rem:7}),
 s36:ucfG('n',{c:[.68,.61,.50],pl:['cccc','iaai'],tie:1,rem:7,tol:[.30,.44,.26]}),
 telma:{c:[.63,.58,.51],w:2,h:1.4,rec:[.68,.63,.56],pl:['tT','wTT'],ter:[.70,.68,.64],terB:1,vuT:.3,imp:1,tie:1,bajoC:[.86,.86,.85]},
 cara:ucfG('g',{c:[.72,.70,.66],pl:['cic','iii','GGG','GGG'],bl:0,tie:1,rem:7}),
 flow:{c:[.80,.80,.78],w:2.1,h:1.45,rec:[.68,.26,.16],pl:['wTw'],pe:[1,1.3,1],anteP:[.88,.88,.86],aleM:[.90,.90,.88],bl:1,tie:1,bajoC:[.62,.60,.57]},
 s44:ucfG('n',{c:[.74,.69,.59],pl:['wccw'],bl:1,tie:1,clave:1,imp:1,rem:7}),
 // ---- Ronda de Don Bosco, norte
 r1:ucfG('d',{c:[.78,.68,.52],pl:['CcC','aTa'],pe:[1,1.2,1],esq:1,rem:1,tol:[.12,.24,.56]}),
 r3:{c:[.80,.77,.70],w:1.9,h:1.4,rec:[.88,.86,.80],pl:['BwTB'],pe:[1.3,1,1.2,1.3],bl:1,tie:1},
 r9:{c:[.93,.92,.89],w:1.4,h:1.6,rec:[.84,.80,.72],pl:['iiii','wiww'],bl:1,imp:1,tie:1,rem:7},
 r11:ucfG('n',{c:[.72,.66,.56],pl:['iwi','aia'],tie:1,rem:7,tol:[.13,.13,.14]}),
 r13:ucfG('g',{c:[.72,.69,.63],pl:['wiw','wTw'],tie:1,rem:7}),
 r25:ucfG('d',{c:[.75,.67,.54],pl:['iwi','iai'],arco:0,tie:1,rem:7,tol:[.90,.88,.80]}),
 r27:{c:[.84,.80,.72],sil:1,w:1.6,h:1.35,rec:[.90,.87,.80],pl:['twT'],pe:[1.3,.8,1],ter:[.93,.92,.90],terB:1,bl:1,vuT:.9,tie:1},
 r29:{c:[.85,.82,.75],sil:1,w:1.7,h:1.35,rec:[.90,.87,.81],pl:['wtw','wTt'],ter:[.92,.91,.88],terB:1,bl:1,vuT:.8,tie:1},
 r31:{c:[.80,.68,.52],sil:1,w:2,h:1.35,rec:[.92,.92,.90],pl:['tT.Tt'],pe:[1.3,1,.7,1,1.3],ter:[.88,.86,.80],terB:1,bl:1,vuT:.8,anteP:[.93,.93,.92],colP:[.45,.62,.52],tie:1,banda:[.92,.60,.34]},
 r33:{c:[.72,.69,.63],w:2,h:1.4,rec:[.80,.78,.73],pl:['t'],pe:[1],ter:[.84,.82,.77],vuT:1.5,mac:.35,muroP:[.44,.32,.24],tie:1,banda:[.92,.92,.90]},
 r35:{c:[.76,.72,.65],sil:1,w:1.5,h:1.4,rec:[.84,.80,.73],pl:['cTc','tTw'],pe:[1.2,1,1.2],ter:[.92,.91,.88],terB:1,bl:1,vuT:.8,tie:1},
 r37:ucfG('n',{c:[.71,.67,.60],pl:['iiii','iGGi'],pe:[1,1,1,1],arco:0,rem:7,tejB:1,tie:1,banda:[.92,.90,.86]}),
 r39:{c:[.88,.86,.81],w:2,h:1.4,rec:[.92,.91,.88],pl:['R'],ant:[.62,.20,.17],vu:.3,tie:1},
 pazo:{c:[.86,.83,.76],sil:1,w:2.1,h:2.4,rec:[.92,.90,.84],pl:['KKKKKK','TTTTTT'],pil:1,imp:1,cor:0,rem:1},
 r45:ucfG('g',{c:[.72,.67,.58],pl:['cc'],tie:1,rem:7}),
 r47:ucfG('d',{c:[.78,.71,.59],pl:['Iw','iw','iw'],pe:[1.5,1],arco:1,clave:1,imp:1,tol:0}),
 r49:{c:[.80,.75,.66],sil:1,w:1.2,h:1.6,rec:[.84,.79,.70],pl:['wBBw'],pe:[1,1.3,1.3,1],ter:[.76,.71,.62],arco:1,imp:1,rem:1},
 r51:ucfG('d',{c:[.80,.74,.63],pl:['wiw','www'],bl:1,imp:1,tie:1,rem:7}),
 r53:ucfG('n',{c:[.74,.69,.59],pl:['wci','wcw'],bl:1,tie:1,imp:1,rem:7}),
 // ---- Ronda de Don Bosco, sur
 d2:{c:[.78,.76,.71],w:2.3,h:1.4,rec:[.84,.82,.77],pl:['Btq'],pe:[1.3,1.6,.7],ter:[.80,.78,.73],vuT:1,bl:1,mac:.2,tie:1,bajoC:[.36,.38,.40]},
 d4:{c:[.70,.70,.68],sil:1,w:2.4,h:1.4,rec:[.92,.92,.90],pl:['TRRT'],pe:[1,1.4,1.4,1],ant:[.72,.72,.70],vu:.7,tie:1,bajoC:[.52,.52,.50]},
 d12:{c:[.76,.67,.53],sil:1,w:1.2,h:1.9,rec:[.84,.77,.64],pl:['iiw'],rem:7},
 d14:{c:[.68,.19,.17],w:1.9,h:1.4,rec:[.92,.91,.88],pl:['Bww'],pe:[1.5,1,1],bl:0,ter:[.84,.82,.78],curva:[.92,.91,.88],tie:1,bajoC:[.62,.56,.48]},
 d18:ucfG('n',{c:[.68,.63,.54],pl:['CCC','ccc'],arco:0,clave:1,imp:1,rem:7}),
 d20:ucfG('d',{c:[.82,.74,.62],pl:['vIv','wHw','wHw'],pe:[1,1.6,1],bl:1,clave:1,rem:4,tie:1,tol:[.11,.12,.13]}),
 d22:ucfG('n',{c:[.72,.66,.56],pl:['cccc','cccc','iwwi'],bl:1,tie:1,rem:7}),
 d24:ucfG('g',{c:[.74,.70,.63],pl:['iaai','awwa'],bl:0,tie:1,rem:7,banda:[.84,.82,.76]}),
 d26:ucfG('d',{c:[.84,.78,.67],pl:['III','ccc','iii'],arco:0,tie:1,clave:1,tol:[.10,.38,.24],rem:5}),
 d28:{c:[.86,.80,.69],sil:1,w:1.3,h:1.9,rec:[.80,.74,.63],pl:['ccc','iii'],tie:1,rem:0},
 d30:ucfG('d',{c:[.84,.78,.68],pl:['cc','TH','TH','wH'],pe:[1,1.2],clave:1,tie:1,rem:4}),
 d32:ucfG('c',{c:[.82,.77,.68],pl:['iwi','aGa'],bl:1,tie:1,clave:1,rem:7}),
 d34:{c:[.84,.80,.72],w:1.7,h:1.4,rec:[.90,.87,.80],pl:['wTw'],pe:[1,1.3,1],tie:1,banda:[.12,.30,.56]},
 d36:{c:[.72,.71,.69],sil:1,w:2.1,h:1.4,rec:[.78,.77,.75],pl:['HTB'],pe:[1.2,1.2,1],ter:[.74,.73,.71],tie:1},
 d38:{c:[.84,.79,.69],sil:1,w:1.5,h:1.75,rec:[.78,.73,.63],pl:['qqq'],anteP:[.46,.60,.62],tie:1,rem:0},
 d40:ucfG('n',{c:[.70,.67,.60],pl:['ii'],bl:1,rem:7}),
 d42:ucfG('n',{c:[.72,.66,.57],pl:['wHw'],pe:[1,1.4,1],tie:1,rem:4,imp:1}),
 d46:ucfG('c',{c:[.84,.82,.76],pl:['wiw','aia','aia'],pe:[1,1.3,1],bl:1,clave:1,rem:1,tol:[.40,.50,.42],arco:0,tie:1}),
 d48:ucfG('n',{c:[.70,.65,.56],pl:['wcw','wiw'],pe:[.8,1.3,.8],bl:1,tie:1,imp:1,rem:7}),
 d50:ucfG('n',{c:[.72,.64,.52],pl:['III'],arco:1,clave:1,rem:4,friso:[.66,.58,.46]}),
 d52:{c:[.84,.78,.67],sil:1,w:1.4,h:1.9,rec:[.88,.83,.73],pl:['ziiiz'],pe:[1.3,1,1,1,1.3],azul:1,imp:1,tie:1,banda:[.16,.50,.30],bajoC:[.80,.74,.63]},
 d54:{c:[.76,.66,.50],sil:1,w:1.2,h:1.9,rec:[.82,.73,.58],pl:['iaia'],tie:1,rem:7,tol:[.12,.16,.14]},
 d56:{c:[.80,.78,.73],sil:1,w:2.2,h:1.7,rec:[.93,.93,.92],pl:['TTwT'],pe:[1.3,1,.8,1],anteP:[.94,.94,.93],imp:1,tie:1,colu:[.78,.75,.70],bajo:[.78,.75,.69]},
 d62:{c:[.70,.66,.62],sil:1,w:2,h:1.4,rec:[.60,.56,.52],pl:['BHT'],pe:[1,1.3,1],ter:[.66,.58,.54],tie:1,bajo:[.62,.52,.30]},
 d64:{c:[.72,.52,.46],sil:1,w:2,h:1.5,rec:[.76,.56,.50],pl:['R'],ant:[.78,.58,.52],vu:.3,tie:1,banda:[.12,.13,.14],bajo:[.50,.28,.22]},
 // ---- Progreso 41: basamento de granito y seis plantas de terrazas de hormigón
 p41:{c:[.70,.69,.66],w:2.4,h:1.5,rec:[.86,.86,.84],pl:['R','t'],pe:[1],ant:[.84,.83,.79],vu:.05,ter:[.76,.75,.71],vuT:1.5,mac:.25,muroP:[.66,.68,.69],cristB:1,tie:1,bajoC:[.42,.27,.22]}};
Object.assign(PSF_E,Object.fromEntries(Object.entries(PRG_E).map(([k,e])=>['prg_'+k,e])));
const PRG_F={
 PR:[[1,.085,.164,'pracer',[100,100,628]],[1,.167,.285,'pracer',[100,100,538]],[1,.32,.525,'n3',[100,100,455]],[1,.53,.712,'n5',[100,104,738]],[1,.942,1.16,'n9',[96,103,430]],
   [1,1.165,1.325,'n11',[104,109,428]],[1,1.33,1.428,'n13',[111,112,400,.12]],[1,1.433,1.547,'hotel',[133,124,612]],[1,1.552,1.665,'n15',[104,101,418]],[1,1.67,1.757,'n17',[112,108,400]],
   [1,1.762,1.985,'n19',[117,104,412]],[1,1.988,2.057,'ruina',[107,103,218]],[1,2.062,2.322,'n23',[101,103,343]],[1,2.327,2.43,'n25',[103,100,372]],[1,2.435,2.625,'n27',[103,111,454]],[1,2.63,2.732,'n29',[111,108,454,.1]],
   [1,3.032,3.127,'n31',[104,100,335,.12]],[1,3.335,3.585,'n33',[100,100,440]],[1,3.59,3.765,'n35',[100,100,455]],[1,3.77,3.92,'n37a',[100,100,438]],[1,3.925,4.13,'n37',[103,111,524]],
   [1,4.283,4.457,'n39',[108,104,430]],[1,4.46,4.575,'n39b',[104,113,388]],[1,4.58,4.685,'n41',[106,104,449]],
  [-1,.155,.273,'s2',[116,116,376]],[-1,.277,.4,'s4',[116,116,390]],[-1,.408,.527,'s2',[116,116,312]],[-1,.56,.658,'s8',[116,116,538]],[-1,.785,.916,'enlu',[414,350,458]],[-1,.922,1.185,'gris',[350,314,374]],
   [-1,1.19,1.26,'s4',[309,296,300]],[-1,1.265,1.4,'gris',[293,274,316]],[-1,1.408,1.514,'aux',[271,224,391]],[-1,1.757,1.835,'blanca',[108,104,503]],[-1,1.925,2.045,'s14',[104,108,467]],[-1,2.05,2.205,'s16',[109,104,386]],
   [-1,2.21,2.34,'s18',[112,116,449]],[-1,2.345,2.463,'s20',[117,120,461]],[-1,2.467,2.7,'s22',[108,107,454]],[-1,2.705,2.835,'s24',[108,109,318]],[-1,2.84,3.057,'s26',[118,117,305]],[-1,3.697,4.075,'p41',[112,112,'a1127',.72]],
   [-1,4.355,4.437,'s34',[112,150,250]],[-1,4.442,4.637,'s36',[160,104,362]],[-1,4.642,4.798,'telma',[104,107,470]],[-1,4.805,4.918,'cara',[111,107,394]],[-1,4.923,5.067,'flow',[108,108,546]],[-1,5.073,5.215,'s44',[108,111,396]]],
 DB:[[1,.083,.18,'r1',[106,117,293]],[1,.188,.313,'r3',[117,155,582]],[1,.34,.475,'r11',[466,424,334]],[1,.553,.628,'r9',[227,253,812]],[1,.698,.777,'r9',[304,308,521]],[1,.782,.853,'r11',[308,313,540]],[1,.88,.942,'r13',[312,338,252]],
   [1,.952,1.128,'r13',[332,306,250]],[1,1.135,1.242,'r25',[300,256,290]],[1,1.44,1.546,'r27',[108,113,632]],[1,1.552,1.665,'r29',[136,144,884]],[1,1.672,1.938,'r31',[112,104,750]],[1,1.943,2.034,'r33',[104,105,758]],[1,2.045,2.175,'r35',[103,112,418]],
   [1,2.18,2.325,'r37',[112,109,440]],[1,2.345,2.478,'r39',[60,72,282]],[1,3.262,3.675,'p41',[118,121,'a1127',.1]],[1,3.955,4.25,'pazo',[84,88,300,.2]],
   [1,4.355,4.507,'r45',[112,117,236]],[1,4.513,4.637,'r47',[112,102,384]],[1,4.642,4.803,'r49',[100,104,300]],[1,4.808,4.936,'r51',[106,104,388]],[1,4.941,5.055,'r53',[70,68,362]],
  [-1,.215,.457,'d2',[108,104,750]],[-1,.462,.808,'d4',[119,103,680]],[-1,1.567,1.737,'d12',[106,100,176,.1]],[-1,1.957,2.068,'d14',[107,102,670]],[-1,2.077,2.282,'d18',[102,109,290]],[-1,2.287,2.402,'d20',[110,108,350]],[-1,2.407,2.532,'d22',[108,102,320]],[-1,2.537,2.72,'d24',[104,108,288]],
   [-1,2.726,2.81,'d26',[106,104,330]],[-1,2.815,2.968,'d28',[108,97,443]],[-1,2.973,3.09,'d30',[102,97,465]],[-1,3.095,3.24,'d32',[96,97,400]],[-1,3.245,3.312,'d34',[147,146,460]],[-1,3.32,3.42,'d36',[100,97,516]],[-1,3.425,3.543,'d38',[116,119,432]],[-1,3.55,3.663,'d40',[102,90,212]],
   [-1,3.68,3.78,'d42',[150,157,436]],[-1,3.785,3.905,'d42',[114,120,362]],[-1,3.92,4.032,'d46',[90,98,354]],[-1,4.037,4.144,'d46',[89,87,360]],[-1,4.149,4.243,'d48',[107,125,357]],[-1,4.396,4.558,'d50',[111,104,272]],[-1,4.563,4.725,'d52',[104,104,440]],[-1,4.73,4.8,'d34',[104,104,535]],
   [-1,4.87,5.115,'d54',[101,111,205,.1]],[-1,5.33,5.6,'d56',[106,104,654]],[-1,5.81,5.97,'d62',[63,77,394]],[-1,5.976,6.15,'d64',[76,80,170,.1]],[-1,6.157,6.352,'d64',[79,95,172]]],
 VM:[[-1,.125,.885,'p41',[101,101,'a1127']],[1,.165,.3,'s34',[95,93,250]],[1,.305,.47,'s36',[92,90,240]],[1,.655,.86,'pazo',[78,82,300]]],
 MP:[[1,.004,.72,'p41',[104,102,'a1127']]]};
// alto de cota absoluta: se resta el suelo más alto de sus puntas, como hace psfCrea
function prgFichas(S){return PRG_F[S.id].map(([l,s0,s1,e,m])=>{m=m.slice();if(typeof m[2]==='string'){const su=(s,d)=>{const q=vblEn(S.L,s);return sueloRap(q[0]+q[3]*l*(d-.02),q[1]-q[2]*l*(d-.02))??groundY(q[0],q[1])};m[2]=Math.round(+m[2].slice(1)-1000*Math.max(su(s0+.004,m[0]/1000),su(s1-.004,m[1]/1000)))}return[l,s0,s1,'prg_'+e,m]})}
// tejados: teja en casi todas; pizarra o azotea en una de cada ocho (ortofoto)
function prgTejado(x,z){if(window.__PRG_OFF||x<86.8||x>92.95||z<20.45||z>22.75)return null;return Math.abs(Math.sin(x*71.3+z*193.1)*24634.6345)%1<.12?1:0}
const prgOn=()=>!window.__PRG_OFF&&!window.__UCF_OFF&&!window.__PSF_OFF&&!window.LITE&&typeof EDF!=='undefined'&&EDF.on;
function prgChk(){if(window.__PRG_OFF||typeof MAPA==='undefined'||!MAPA||SUBE.cola.length||PRG.err)return;
 if(!PRG.G&&[[88.6,22.15],[90.4,21.05],[92,21.68],[92.6,20.55]].every(p=>sueloRap(p[0],p[1])!=null)&&pgbEdif(90.35,21.5)>0){try{prgSingulares()}catch(e){console.warn('progreso',e);PRG.err='singulares '+e+' '+String(e.stack).slice(0,500)}return}
 if(!PRG.G||!prgOn()||!Object.keys(UCF.F).length)return;for(const S of PRG_S){if(PRG.F[S.id])continue;if(S.L.some(p=>sueloRap(p[0],p[1])==null))continue;try{const t=performance.now(),FI=prgFichas(S);PRG.F[S.id]=psfCrea(S,FI.map(([l,a,b,e,m])=>[l,a,b,[m[0]/1000,m[1]/1000],m[2]/1000,e]),'progreso_fachadas_'+S.id);const o=lpfCuerpos(S,FI,PSF_E);if(o)PRG.F[S.id].add(o);PRG.ms[S.id]=Math.round(performance.now()-t);try{EDR.clear()}catch(e){}}catch(e){console.warn('progreso',S.id,e);PRG.err=S.id+' '+e+' '+String(e.stack).slice(0,500)}return}}
setInterval(()=>{try{prgChk()}catch(e){}},970);
// solo se dibuja cerca
setInterval(()=>{try{const c=(driving?pcam:cam).position,q=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z],d=p=>Math.hypot(Math.max(86.9-p[0],0,p[0]-92.8),Math.max(20.2-p[1],0,p[1]-22.6)),v=Math.min(d(q),d([c.x,c.z]))<7;for(const k in PRG.F)PRG.F[k].visible=v}catch(e){}},730);
// ---------- singulares
let PRG_M=null;
function prgMats(){if(PRG_M)return PRG_M;let s=53;const rn=()=>(s=(s*16807)%2147483647)/2147483647,tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},S=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.88},o)),
  gra=(x,X,Y,W,H,k)=>{for(let i=0;i<k;i++){const q=rn();x.fillStyle=q<.5?'rgba(60,54,44,.07)':'rgba(255,255,255,.10)';x.fillRect(X+rn()*W,Y+rn()*H,1+rn()*3,1+rn()*3)}},
  // sillares: hiladas de hh píxeles, piezas de lw, color base
  sil=(x,X,Y,W,H,hh,lw,[r,g,b])=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.fillStyle=`rgb(${r*.78|0},${g*.77|0},${b*.75|0})`;x.fillRect(X,Y,W,H);let j=0;for(let y=Y;y<Y+H;y+=hh,j++)for(let i=X-(j%2)*lw/2;i<X+W;i+=lw){const v=.92+rn()*.15;x.fillStyle=`rgb(${Math.min(255,r*v)|0},${Math.min(255,g*v)|0},${Math.min(255,b*v)|0})`;x.fillRect(i+1,y+1,lw-2,hh-2)}x.restore();gra(x,X,Y,W,H,W*H/90)},
  cri=(x,X,Y,W,H,nx,ny,mar)=>{const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'#76889a');g.addColorStop(.6,'#475564');g.addColorStop(1,'#333e49');x.fillStyle=g;x.fillRect(X,Y,W,H);x.fillStyle=mar;const e=Math.max(2,W*.05);for(let i=0;i<=nx;i++)x.fillRect(X+(W-e)*i/nx,Y,e,H);for(let i=0;i<=ny;i++)x.fillRect(X,Y+(H-e)*i/ny,W,e)};
 const G1=[196,182,156],p=58.2,m=v=>v*p;   // MARCO: 17,6 m de alto en 1024 px; 5 m de ancho en 256 px (51 px por metro)
 const mar=(modo,W=256)=>tx(W,1024,(x,W,H)=>{const w=v=>v*51.2,hue=(cx,y,an,al,nx,ny)=>{sil(x,cx-w(an/2+.36),m(y-.36),w(an+.72),m(al+.72),m(.5),w(.62),G1);nx?cri(x,cx-w(an/2),m(y),w(an),m(al),nx,ny,'#efece4'):(x.fillStyle='#272a2c',x.fillRect(cx-w(an/2),m(y),w(an),m(al)),x.fillStyle='rgba(255,255,255,.10)',x.fillRect(cx-w(an/2),m(y+al*.7),w(an),m(al*.3)))};
   x.fillStyle='#f1efea';x.fillRect(0,0,W,H);gra(x,0,0,W,H,5200);for(let i=0;i<12;i++){x.fillStyle=`rgba(120,108,90,${.02+rn()*.04})`;x.fillRect(rn()*W,m(rn()*8),4+rn()*20,m(2+rn()*3))}
   sil(x,0,0,W,m(.62),m(.31),w(1.2),[178,166,144]);sil(x,0,m(4.15),W,m(.75),m(.4),w(1.25),G1);sil(x,0,m(8.25),W,m(.85),m(.44),w(1.25),G1);sil(x,0,m(11.1),W,H,m(.48),w(1.1),[186,170,142]);
   const c=W/2;if(modo==='cen'){for(const u of[.05,.33,.67,.95]){sil(x,W*u-w(.42),m(.6),w(.84),m(10.6),m(.5),w(.84),G1)}for(const u of[.19,.5,.81]){hue(W*u,1.45,1.15,2.1,2,3);if(u!==.5)hue(W*u,5.6,1.15,2.1,2,3)}
     hue(c,5.5,1.7,.95,0);sil(x,c-w(1.35),m(7.2),w(2.7),m(4),m(.5),w(.7),G1);x.fillStyle='#ecebe6';x.beginPath();x.moveTo(c-w(.95),m(11.1));x.lineTo(c-w(.95),m(8.1));x.arc(c,m(8.1),w(.95),Math.PI,0);x.lineTo(c+w(.95),m(11.1));x.fill();x.strokeStyle='#b9b6ae';x.lineWidth=3;for(const s of[-1,1])for(const y of[8.3,9.6]){x.strokeRect(c+s*w(.47)-w(.34),m(y),w(.68),m(1.1))}x.fillStyle='#a7a49c';x.fillRect(c-1,m(7.2),3,m(3.9));for(const u of[.19,.81])hue(W*u,9.45,1.5,.75,0)}
   else if(modo==='lat'){hue(c,1.45,1.05,2,2,3);hue(c,5.9,1.75,.9,0);hue(c,9.5,1.65,.8,0)}else{hue(c,1.45,1.1,2.05,2,3);hue(c,5.4,1.15,2.2,2,3);hue(c,9.45,1.5,.75,0)}});
 // mercado: losas de granito gris, paños de malla metálica y cornisa de hormigón (5,8 m de vano, 8 m de alto)
 const mer=tx(512,704,(x,W,H)=>{const q=88;sil(x,0,0,W,H,q*.95,W/6,[176,175,171]);x.fillStyle='#9b9994';x.fillRect(0,0,W,q*1.05);x.fillStyle='rgba(40,38,34,.28)';for(let i=0;i<26;i++)x.fillRect(rn()*W,0,3+rn()*9,q*(.4+rn()));x.fillStyle='#6f6e6a';x.fillRect(0,q*1.05,W,8);
   x.fillStyle='#4a4b4c';x.fillRect(W*.09,q*3.1,W*.82,q*3.7);x.strokeStyle='#8f9090';x.lineWidth=1.6;for(let i=-40;i<70;i++){x.beginPath();x.moveTo(W*.09+i*11,q*3.1);x.lineTo(W*.09+i*11+q*1.9,q*6.8);x.moveTo(W*.09+i*11+q*1.9,q*3.1);x.lineTo(W*.09+i*11,q*6.8);x.save();x.beginPath();x.rect(W*.09,q*3.1,W*.82,q*3.7);x.restore();x.stroke()}
   sil(x,0,q*3.1,W*.09,q*3.7,q*.95,W*.09,[170,169,165]);sil(x,W*.91,q*3.1,W*.09,q*3.7,q*.95,W*.09,[170,169,165]);sil(x,0,q*1.2,W,q*1.9,q*.95,W/6,[180,179,175]);sil(x,0,q*6.8,W,q*1.2,q*.6,W/6,[150,149,145]);x.fillStyle='#a9aaaa';for(let i=0;i<=4;i++)x.fillRect(W*.09+W*.82*i/4-2,q*3.1,4,q*3.7)}),
  los=tx(512,512,(x,W,H)=>sil(x,0,0,W,H,64,128,[186,185,181])),pla=tx(512,512,(x,W,H)=>sil(x,0,0,W,H,64,64,[176,172,164])),
  muc=tx(512,512,(x,W,H)=>{x.fillStyle='#57656c';x.fillRect(0,0,W,H);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const g=x.createLinearGradient(0,j*128,0,j*128+128);g.addColorStop(0,'#8ba0aa');g.addColorStop(1,'#54646c');x.fillStyle=g;x.fillRect(i*128+4,j*128+4,120,120)}});
 // iglesia: sillería dorada; cada paño, su dibujo (1 m = 28 px)
 const D1=[205,188,152],D2=[222,206,172],oj=(x,cx,y,w,h,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(cx-w/2,y+h);x.lineTo(cx-w/2,y+w*.72);x.quadraticCurveTo(cx-w*.46,y+w*.2,cx,y);x.quadraticCurveTo(cx+w*.46,y+w*.2,cx+w/2,y+w*.72);x.lineTo(cx+w/2,y+h);x.closePath();x.fill()},rgb=c=>`rgb(${c})`,q=28,
  ven=(x,cx,y,w,h)=>{oj(x,cx,y-9,w+22,h+11,rgb([176,158,124]));oj(x,cx,y-5,w+12,h+6,rgb(D2));oj(x,cx,y,w,h,'#3c4a55');x.strokeStyle='#7d8a92';x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(cx-w/2+w*i/4,y+w*.35);x.lineTo(cx-w/2+w*i/4,y+h);x.stroke()}for(let i=1;i<6;i++){x.beginPath();x.moveTo(cx-w/2,y+w*.6+(h-w*.6)*i/6);x.lineTo(cx+w/2,y+w*.6+(h-w*.6)*i/6);x.stroke()}},
  por=(x,cx,H,w,h)=>{for(let k=0;k<4;k++)oj(x,cx,H-h-34+k*9,w+68-k*17,h+34-k*9,rgb(k%2?[150,133,102]:D2));oj(x,cx,H-h,w,h,rgb([188,170,136]));x.fillStyle='#2f3b40';x.beginPath();x.arc(cx,H-h+w*.62,w*.26,0,7);x.fill();x.strokeStyle=rgb(D2);x.lineWidth=5;for(let i=0;i<5;i++){const a=i*1.2566;x.beginPath();x.arc(cx+Math.cos(a)*w*.15,H-h+w*.62+Math.sin(a)*w*.15,w*.11,0,7);x.stroke()}x.fillStyle='#20302c';x.fillRect(cx-w/2+4,H-h+w*1.02,w-8,h-w*1.02);x.fillStyle='#5a3b22';x.fillRect(cx-w/2+8,H-h+w*1.06,w/2-10,h-w*1.06);x.fillRect(cx+2,H-h+w*1.06,w/2-10,h-w*1.06)},
  imp=(x,W,ys)=>{for(const[y,a]of ys){x.fillStyle=rgb([174,157,124]);x.fillRect(0,y,W,a);x.fillStyle=rgb(D2);x.fillRect(0,y,W,a*.45)}},
  igO=tx(504,448,(x,W,H)=>{sil(x,0,0,W,H,q*.5,q*1.2,D1);imp(x,W,[[0,14],[q*7.6,9],[q*13.6,8],[q*15,10]]);for(const u of[.17,.34,.66,.83])ven(x,W*u,q*1.9,q*2,q*5.3)}),
  igN=tx(560,448,(x,W,H)=>{sil(x,0,0,W,H,q*.5,q*1.1,D1);for(const u of[0,.36,.68,.95]){sil(x,W*u,q*1.2,q*.95,H,q*.5,q*.95,D2)}imp(x,W,[[0,12],[q*.8,10],[q*6.9,10]]);for(const u of[.12,.24,.45,.57,.77,.87])ven(x,W*u,q*2.2,q*.95,q*3.6);por(x,W*.2,H,q*2.1,q*7.2);x.fillStyle=rgb([176,158,124]);x.beginPath();x.ellipse(W*.51,q*10.1,q*1.25,q*1.6,0,0,7);x.fill();x.fillStyle='#39434a';x.beginPath();x.ellipse(W*.51,q*10.1,q*.85,q*1.2,0,0,7);x.fill();por(x,W*.83,H,q*1.8,q*6.6)}),
  igE=tx(532,448,(x,W,H)=>{sil(x,0,0,W,H,q*.5,q*1.1,D1);for(const u of[0,.25,.7,.945])sil(x,W*u,0,q*1.05,H,q*.5,q*1.05,D2);imp(x,W,[[q*6.7,10],[0,12]]);ven(x,W*.13,q*1.8,q*1.1,q*4.2);ven(x,W*.87,q*1.8,q*1.1,q*4.2);ven(x,W*.4,q*1.2,q*1.3,q*4.8);ven(x,W*.6,q*1.2,q*1.3,q*4.8);por(x,W*.5,H,q*2.6,q*8)}),
  igL=tx(256,256,(x,W,H)=>sil(x,0,0,W,H,16,40,D1)),tej=tx(256,256,(x,W,H)=>{for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=.84+rn()*.3;x.fillStyle=`rgb(${184*v|0},${132*v|0},${96*v|0})`;x.fillRect(i*16,j*16,15,15);x.fillStyle='rgba(60,34,22,.28)';x.fillRect(i*16+12,j*16,4,16);x.fillRect(i*16,j*16+13,16,3)}});
 const rot=(w,h,f,c,t,fu)=>tx(w,h,(x,W,H)=>{x.fillStyle=f;x.fillRect(0,0,W,H);x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font=fu;if(h>w)[...t].forEach((q,i)=>x.fillText(q,W/2,H*(i+.5)/t.length+3));else x.fillText(t,W/2,H/2+3)});
 const T=(t,o)=>S(Object.assign({map:t},o)),L=(t,o)=>T(t,Object.assign({emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12,roughness:.5},o)),plz=T(pla);
 return PRG_M={MAR:T(mar('n')),MAL:T(mar('lat')),MAC:T(mar('cen',768)),MER:T(mer),LOS:T(los),PLA:plz,MUC:T(muc,{roughness:.16,metalness:.4}),IGO:T(igO),IGN:T(igN),IGE:T(igE),IGL:T(igL),TEJ:T(tej),
  GRA:S({color:0xb7a98f}),GRO:S({color:0x8d8270}),DOR:S({color:0xc9b48c}),ZIN:S({color:0x878d93,roughness:.6,metalness:.25}),CLA:S({color:0x5d84a3,roughness:.15,metalness:.45}),HOR:S({color:0x9d9b96}),MET:S({color:0x8d9296,roughness:.45,metalness:.5}),BLA:S({color:0xeceae4}),COR:S({color:0x7a3d26,roughness:.8}),MDR:S({color:0x9a7248}),ROJ:S({color:0x8a3427,roughness:.6}),ESF:S({color:0xf4f2ea}),NEG:S({color:0x1e2022}),
  R1:L(rot(1024,128,'#b3202a','#ffffff','MERCADO DO PROGRESO','700 74px Arial,sans-serif')),R2:L(rot(128,128,'#1d4fa0','#ffffff','P','700 104px Arial,sans-serif')),R3:L(rot(96,640,'#efece6','#c22a2a','HOTEL','700 92px Arial,sans-serif')),R4:L(rot(1024,96,'#1b1c1e','#e9e6de','MUSEO DE ARTE CONTEMPORÁNEA','500 52px Arial,sans-serif'))}}
function prgSingulares(){const t0=performance.now(),LT=!!window.LITE,M=prgMats(),GM=gvfMats(),UM=uzcMats(),G=new THREE.Group();G.name='progreso_singulares';const PARTS=new Map(),CH=[],add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)},su=(x,z)=>sueloRap(x,z)??groundY(x,z);
 // muro entre dos puntos mirando hacia fuera del centro C; T alto de la textura (anclada arriba), an ancho de un vano
 const muro=(m,a,b,C,y0,y1,an,T)=>{const nx=-(b[1]-a[1]),nz=b[0]-a[0];if(nx*((a[0]+b[0])/2-C[0])+nz*((a[1]+b[1])/2-C[1])<0)[a,b]=[b,a];const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=an?L/Math.max(1,Math.round(L/an)):L;add(m,pgbMuro(a,b,y0,y1,k,T?1-(y1-y0)/T:0,1))},
  // marco local en un tramo: u a lo largo, v hacia fuera
  loc=(a,b,C)=>{let L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;const c=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(nx*(c[0]-C[0])+nz*(c[1]-C[1])<0){nx=-nx;nz=-nz}const ry=Math.atan2(nx,nz),tx=nz,tz=-nx;return{L,nx,nz,p:(u,v)=>[c[0]+tx*u+nx*v,c[1]+tz*u+nz*v],pon:(m,g,u,y,v)=>{g.rotateY(ry);g.translate(c[0]+tx*u+nx*v,y,c[1]+tz*u+nz*v);add(m,g)}}},
  caja=(w,h,d)=>new THREE.BoxGeometry(w,h,d),fronton=(w,h,d)=>{const s=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(0,h)]);return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false})};
 // ---- MARCO
 {const P=[[91.846,20.060],[91.662,20.390],[91.662,20.438],[91.674,20.462],[91.626,20.484],[91.657,20.845],[92.172,21.036],[92.452,20.836],[92.455,20.778],[92.440,20.748],[92.513,20.707],[92.681,20.407],[92.681,20.356]],C=[92.12,20.52],Y1=su(91.9,21.03)+.262,Y0=.44,H=.44;
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),fr=i===5||i===12;muro(fr?M.MAR:M.MAL,a,b,C,Y0,Y1,.074,H);const F=loc(a,b,C);F.pon(M.GRA,caja(L+.008,.007,.012),0,Y1-.001,.002);F.pon(M.GRO,caja(L+.004,.004,.008),0,Y1-.0065,.002);
   for(const s of[-1,1])F.pon(M.GRA,caja(.011,Y1-Y0-.006,.004),s*(L/2-.0055),(Y0+Y1)/2-.003,.0012);
   if(fr){const w=.21,[p,q]=[F.p(-w/2,.008),F.p(w/2,.008)];muro(M.MAC,p,q,C,Y0,Y1+.004,0,H);for(const s of[-1,1])F.pon(M.GRA,caja(.004,Y1-Y0,.009),s*w/2,(Y0+Y1)/2,.0045);F.pon(M.GRA,caja(w+.012,.008,.02),0,Y1+.006,.005);F.pon(M.GRA,caja(w,.018,.014),0,Y1+.018,.001);F.pon(M.GRO,caja(w+.006,.003,.018),0,Y1+.0285,.001);F.pon(M.GRA,fronton(.104,.03,.014),0,Y1+.03,-.006);F.pon(M.GRO,fronton(.112,.0335,.002),0,Y1+.0295,-.0075);
    if(i===5){F.pon(M.GRO,new THREE.CylinderGeometry(.0105,.0105,.003,20).rotateX(Math.PI/2),0,Y1+.0425,.009);F.pon(M.ESF,new THREE.CylinderGeometry(.0085,.0085,.0036,20).rotateX(Math.PI/2),0,Y1+.0425,.0093);F.pon(M.NEG,caja(.0009,.0066,.001),0,Y1+.0455,.0115);F.pon(M.NEG,caja(.0048,.0009,.001),.0022,Y1+.0425,.0115)}}}
  add(M.ZIN,pgbTapa(P,Y1));const c=[92.313,20.476],R=.128;add(M.ZIN,pgbCil(R,R,.05,c[0],Y1+.025,c[1],32));add(M.GRA,pgbCil(R+.005,R+.005,.006,c[0],Y1+.05,c[1],32));add(M.ZIN,pgbCil(R*.42,R,.022,c[0],Y1+.064,c[1],32));add(M.CLA,pgbCil(R*.36,R*.42,.018,c[0],Y1+.082,c[1],20));{const g=new THREE.SphereGeometry(R*.4,20,8,0,6.2832,0,1.571);g.scale(1,.55,1);g.translate(c[0],Y1+.09,c[1]);add(M.ZIN,g)}add(M.GRA,pgbCil(.001,.003,.03,c[0],Y1+.13,c[1],6));
  // lucernarios de las galerías, en abanico
  for(const[a,r1]of[[203,.42],[141,.43],[90,.33],[38,.15]]){const t=a*Math.PI/180,r0=R+.02;if(r1<r0+.05)continue;const Q=(r,d)=>[c[0]+Math.cos(t)*r-Math.sin(t)*d,c[1]+Math.sin(t)*r+Math.cos(t)*d],w0=.03,w1=.075;add(M.CLA,pgbTapa([Q(r0,-w0),Q(r1,-w1),Q(r1,w1),Q(r0,w0)],Y1+.004));for(const s of[-1,1]){const A=Q(r0,s*w0),B=Q(r1,s*w1),L=Math.hypot(B[0]-A[0],B[1]-A[1]);add(M.ZIN,pgbCaja(L,.012,.006,(A[0]+B[0])/2,Y1+.005,(A[1]+B[1])/2,-Math.atan2(B[1]-A[1],B[0]-A[0])))}{const A=Q(r1,-w1),B=Q(r1,w1);add(M.ZIN,pgbCaja(Math.hypot(B[0]-A[0],B[1]-A[1]),.012,.006,(A[0]+B[0])/2,Y1+.005,(A[1]+B[1])/2,-Math.atan2(B[1]-A[1],B[0]-A[0])))}}
  // pabellón bajo de cristal delante del museo
  {const a=[91.770,21.100],b=[92.156,21.213],C2=[91.95,21.02],F=loc(a,b,C2),y=Math.max(su(...F.p(-F.L/2,.02)),su(...F.p(F.L/2,.02))),T=Math.max(pgbEdif(...F.p(0,-.02)),y+.06)+.004;muro(M.MUC,a,b,C2,y-.05,T-.012,.12,0);F.pon(M.NEG,caja(F.L+.012,.014,.07),0,T-.005,-.028);{const g=new THREE.PlaneGeometry(.2,.0095);F.pon(M.R4,g,0,T-.005,.0075)}}}
 // ---- Mercado do Progreso: planta baja de losas y malla, y plaza encima
 {const A=[90.190,21.150],B=[90.602,21.143],C1=[90.557,21.902],D=[90.085,21.902],C=[90.37,21.5],T=Math.max(pgbEdif(90.35,21.5),pgbEdif(90.25,21.7),pgbEdif(90.45,21.3))+.004,m=(a,b)=>Math.min(su(...a),su(...b))-.03;
  muro(M.MER,A,B,C,m([90.21,21.12],[90.6,21.12]),T,.08,.2);muro(M.MER,D,A,C,m([90.08,21.88],[90.18,21.16]),T,.08,.2);muro(M.LOS,D,C1,C,m([90.11,21.93],[90.55,21.93]),T,.075,0);muro(M.LOS,C1,B,C,T-.2,T,.075,0);
  {const g=pgbTapa([A,D,C1,B],T);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/.09,u.getY(i)/.09);add(M.PLA,g)}
  const bar=(a,b)=>{const F=loc(a,b,C),n=Math.max(1,Math.round(F.L/.04));for(const y of[.009,.017,.026])F.pon(M.MET,caja(F.L,y>.02?.0016:.0009,.0014),0,T+y,-.004);for(let i=0;i<=n;i++)F.pon(M.MET,caja(.0014,.026,.002),(i/n-.5)*F.L,T+.013,-.004);CH.push((()=>{const g=caja(F.L,.05,.006),q=F.p(0,-.004);g.rotateY(Math.atan2(F.nx,F.nz));g.translate(q[0],T+.02,q[1]);return g})())};
  bar([90.38,21.149],B);bar([90.105,21.80],[90.174,21.31]);bar([90.205,21.902],C1);
  // escalera a la Ronda
  {const y0=su(90.17,21.93),n=7;for(let i=0;i<n;i++){const h=(T-y0)*(i+1)/(n+1);add(M.HOR,pgbCaja(.1,h,.006*(n-i),90.146,y0+h/2,21.902+.003*(n-i)))}for(const s of[-1,1])add(M.LOS,pgbCaja(.007,T-y0+.03,.045,90.146+s*.0535,(T+y0)/2-.01,21.9235))}
  // caja de cristal de dos plantas en la esquina
  {const Q=[[90.206,21.149],[90.372,21.145],[90.366,21.305],[90.186,21.305]],c=[90.28,21.23];for(let i=0;i<4;i++)muro(M.MUC,Q[i],Q[(i+1)%4],c,T-.055,T+.088,.11,0);add(M.HOR,pgbCaja(.198,.012,.172,90.281,T+.094,21.226));const F=loc(Q[0],Q[1],c);F.pon(M.HOR,caja(.006,.145,.008),-F.L/2,T+.018,.002);F.pon(M.HOR,caja(.006,.145,.008),F.L/2,T+.018,.002)}
  {const F=loc(A,B,C);F.pon(M.R1,caja(.17,.021,.012),.06,T-.032,.006);F.pon(M.R2,caja(.026,.026,.006),.175,T-.075,.008);F.pon(M.NEG,caja(.075,.06,.003),.155,su(90.53,21.12)+.028,.002)}
  // templete, casetón y bancos blancos
  add(M.HOR,pgbCaja(.17,.006,.085,90.33,T+.054,21.45));for(const[x,z]of[[90.265,21.42],[90.395,21.42],[90.265,21.48],[90.395,21.48]])add(M.LOS,pgbCaja(.02,.052,.02,x,T+.026,z));add(M.LOS,pgbCaja(.05,.05,.05,90.33,T+.025,21.45));add(M.LOS,pgbCaja(.075,.035,.045,90.47,T+.0175,21.62));add(M.HOR,pgbCaja(.08,.003,.05,90.47,T+.036,21.62));
  for(const[x,z,r]of[[90.29,21.862,0],[90.38,21.862,0],[90.49,21.862,0],[90.172,21.70,1.45],[90.185,21.58,1.45],[90.36,21.72,0]]){add(M.BLA,pgbCaja(.042,.0018,.013,x,T+.011,z,r));add(M.BLA,pgbCaja(.042,.0075,.0016,x+(r?-.006:0),T+.0175,z+(r?0:-.0062),r));for(const s of[-1,1])add(M.BLA,pgbCaja(.0022,.011,.012,x+(r?0:s*.017),T+.0055,z+(r?s*.017:0),r))}}
 // ---- torrecillas del edificio de pilastras de la Ronda
 for(const[x,z]of[[91.288,21.80],[91.505,21.79]]){const y=su(91.4,21.93)+.297;add(M.DOR,pgbCaja(.075,.05,.075,x,y+.025,z));add(M.GRO,pgbCaja(.084,.005,.084,x,y+.052,z));add(M.ZIN,pgbCaja(.07,.004,.07,x,y+.056,z));for(const[a,b]of[[-.018,1],[0,1],[.018,1]])add(M.CLA,pgbCaja(.011,.028,.002,x+a,y+.024,z+.0375*b));for(const a of[-.018,0,.018])for(const k of[-1,1])add(M.CLA,pgbCaja(.002,.028,.011,x+k*.0375,y+.024,z+a))}
 // ---- igrexa de María Auxiliadora
 {const X0=88.172,XM=88.42,X1=88.704,Zo=22.203,Ze=22.287,Zs=22.552,C=[88.44,22.42],g=Math.max(su(88.3,22.17),su(88.55,22.2)),g0=Math.min(su(88.2,22.17),su(88.72,22.25))-.04,T=g+.402,H=.4;
  muro(M.IGL,[XM,Zo],[X0,Zo],C,g0,T-H,.09,0);muro(M.IGO,[XM,Zo],[X0,Zo],C,T-H,T,0,0);muro(M.IGN,[X1,Ze],[XM,Ze],C,T-H,T,0,0);muro(M.IGL,[X1,Ze],[XM,Ze],C,g0,T-H,.09,0);muro(M.IGE,[X1,Zs],[X1,Ze],C,T-H,T,0,0);muro(M.IGL,[X1,Zs],[X1,Ze],C,g0,T-H,.09,0);muro(M.IGL,[XM,Ze],[XM,Zo],[88.3,22.3],g0,T,.09,0);muro(M.IGL,[X0,Zo],[X0,Zs],C,g0,T,.09,0);muro(M.IGL,[X0,Zs],[X1,Zs],C,g0,T,.09,0);
  const caras=(x0,x1,z0,z1,h)=>{const zc=(z0+z1)/2;for(const[za,s]of[[z0,1],[z1,-1]]){const k=.007*(za===z0?-1:1),q=new THREE.BufferGeometry(),a=[x0-.004,T,za+k],b=[x1+.004,T,za+k],c=[x1+.004,T+h,zc],d=[x0-.004,T+h,zc],V=s>0?[b,a,d,b,d,c]:[a,b,c,a,c,d],U=s>0?[1,0,0,0,0,1,1,0,0,1,1,1]:[0,0,1,0,1,1,0,0,1,1,0,1];q.setAttribute('position',new THREE.Float32BufferAttribute(V.flat(),3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U.map((v,i)=>v*(i%2?1.8:3.2)),2));q.computeVertexNormals();add(M.TEJ,q)}
    for(const[x,s]of[[x0,-1],[x1,1]]){const q=new THREE.BufferGeometry(),A=[x,T,z0],B=[x,T,z1],D=[x,T+h,zc],V=s>0?[B,A,D]:[A,B,D];q.setAttribute('position',new THREE.Float32BufferAttribute(V.flat(),3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,3,0,1.5,1.2],2));q.computeVertexNormals();add(M.IGL,q)}};
  caras(X0,XM,Zo,Zs,.085);caras(XM,X1,Ze,Zs,.1);
  const pin=(x,z,k=1)=>{add(M.DOR,pgbCaja(.011*k,.028*k,.011*k,x,T+.014*k,z));add(M.DOR,pgbCaja(.014*k,.003,.014*k,x,T+.028*k,z));const c=new THREE.ConeGeometry(.0072*k,.034*k,LT?4:6);c.translate(x,T+.046*k,z);add(M.DOR,c);const b=new THREE.SphereGeometry(.0028*k,6,5);b.translate(x,T+.064*k,z);add(M.DOR,b)};
  for(let i=0;i<=5;i++)pin(X1-.004-(X1-XM-.012)*i/5,Ze+.003,i%5?.9:1.15);pin(X1-.003,Zs-.004,1.15);pin(X0+.006,Zo+.004);pin(XM-.006,Zo+.004);add(M.DOR,pgbCaja(X1-XM,.012,.004,(XM+X1)/2,T+.006,Ze+.002));add(M.DOR,pgbCaja(XM-X0,.007,.01,(XM+X0)/2,T+.003,Zo+.001));
  {const x=X1-.002,z=(Ze+Zs)/2,y=T+.1;add(M.DOR,pgbCaja(.004,.03,.003,x,y+.018,z));add(M.DOR,pgbCaja(.004,.003,.017,x,y+.024,z))}   // cruz del hastial
  // terraza con balaustrada y escalinata hacia el este
  const y=g+.034,x1=88.60;add(M.IGL,pgbCaja(x1-XM,.05,Ze-22.214,(x1+XM)/2,y-.025,(Ze+22.214)/2));for(let i=0;i<6;i++)add(M.GRA,pgbCaja(.011,.006+(y-g)*(1-(i+1)/7),Ze-22.224,x1+.0055+i*.011,g+(y-g)*(1-(i+1)/7)/2-.003,(Ze+22.224)/2));
  add(M.DOR,pgbCaja(x1-XM,.004,.007,(x1+XM)/2,y+.026,22.218));add(M.DOR,pgbCaja(x1-XM,.004,.007,(x1+XM)/2,y+.002,22.218));for(let x=XM+.006;x<x1;x+=.0095)add(M.DOR,pgbCil(.0016,.0022,.021,x,y+.0135,22.218,LT?4:6));for(const x of[XM+.004,x1-.004])add(M.DOR,pgbCaja(.009,.034,.009,x,y+.015,22.218));CH.push(pgbCaja(x1-XM,.1,.01,(x1+XM)/2,y+.02,22.218),pgbCaja(X1-X0,.5,Zs-Ze,(X0+X1)/2,g+.2,(Zs+Ze)/2),pgbCaja(XM-X0,.5,.09,(X0+XM)/2,g+.2,Zo+.045))}
 // ---- pérgolas de madera con glicinias, bancos de acero corten y terrazas
 {const DB=PRG_S[1],en=(s,d)=>{const[x,z,tx,tz]=vblEn(DB.L,s);return[x+tz*d,z-tx*d]};let sd=911;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;PRG.per=0;
  for(const[s,d,L,W]of[[.965,.205,.17,.105],[1.17,.185,.16,.1]]){const c=en(s,d),q=[[-.42,-.36],[.42,-.36],[-.42,.36],[.42,.36],[0,.02]].map(([a,b])=>en(s+a*L,d+b*W)),ys=q.map(p=>sueloRap(...p));if(ys.some(v=>v==null)||q.some(p=>pgbEdif(...p)>su(...p)+.05)||Math.max(...ys)-Math.min(...ys)>.09)continue;PRG.per++;const y=Math.max(...ys)+.082,ry=.044;
   q.forEach((p,i)=>{if(i===4&&LT)return;const h=y-ys[i],g=pgbCil(.0016,.0022,h*1.03,0,0,0,6);g.rotateZ((i%2?1:-1)*.12);g.translate(p[0],ys[i]+h/2,p[1]);add(M.MET,g);CH.push(pgbCaja(.006,.09,.006,p[0],ys[i]+.045,p[1]))});
   const n=LT?12:26;for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*L,p=en(s+u,d),w=W*(1.05-.35*Math.abs(u/L*2)**2),g=caja(.0016,.0034,w);g.rotateX(.06*Math.sin(i*.45));g.rotateY(ry);g.translate(p[0],y+.004*Math.sin(i*.32+s*9),p[1]);add(M.MDR,g)}for(const b of[-.3,.3]){const p=en(s,d+b*W);add(M.MET,pgbCaja(L*.96,.0026,.0026,p[0],y-.003,p[1],ry))}
   for(let i=0;i<(LT?18:95);i++){const u=(rn()-.5)*L*.98,b=(rn()-.5)*W*.92,p=en(s+u,d+b),r=.0045+rn()*.006,g=new THREE.IcosahedronGeometry(r,LT?0:1);g.scale(1.3,.55,1.3);g.translate(p[0],y+.005+rn()*.005,p[1]);add(GM.CES,g)}
   for(const[u,b,l]of[[-.1,-.62,.07],[.32,-.6,.05]]){const p=en(s+u*L,d+b*W),g=sueloRap(...p);if(g==null)continue;add(M.COR,pgbCaja(l,.011,.011,p[0],g+.0055,p[1],ry));CH.push(pgbCaja(l,.03,.011,p[0],g+.012,p[1],ry))}
   if(!LT)for(const[u,b]of[[-.25,.12],[.1,.2],[.22,-.12]]){const p=en(s+u*L,d+b*W),g=sueloRap(...p);if(g==null)continue;add(M.MET,pgbCil(.0075,.0075,.0012,p[0],g+.0185,p[1],10));add(M.NEG,pgbCil(.0008,.0008,.018,p[0],g+.009,p[1],5));for(const a of[0,2.1,4.2]){const x=p[0]+Math.cos(a+u)*.0145,z=p[1]+Math.sin(a+u)*.0145;add(M.NEG,pgbCaja(.0065,.0012,.0065,x,g+.0115,z,a));add(M.NEG,pgbCaja(.0055,.011,.001,x+Math.cos(a+u)*.003,g+.017,z+Math.sin(a+u)*.003,-a-u+1.571));add(M.NEG,pgbCaja(.001,.0115,.001,x,g+.0057,z))}}}}
 // ---- apeos de la casa en ruina y rótulo del hotel; faroles de pared en el tramo estrecho
 if(!LT){const PR=PRG_S[0],en=(s,l,d)=>{const[x,z,tx,tz]=vblEn(PR.L,s);return[x+tz*l*d,z-tx*l*d,-Math.atan2(tz,tx)]};{const p=en(2.948,-1,.1),y=su(p[0],p[1]);for(const h of[.142,.158,.216])add(M.ROJ,pgbCaja(.216,.0028,.0028,p[0],y+h,p[1],p[2]));for(const s of[2.86,2.95,3.04]){const q=en(s,-1,.103);add(M.ROJ,pgbCaja(.0026,.21,.0026,q[0],y+.115,q[1]))}}
  {const p=en(1.447,1,.114),g=caja(.004,.1,.015);g.translate(p[0],su(p[0],p[1])+.27,p[1]);add(M.R3,g)}
  for(const[l,S0]of[[1,[.24,.62,1.05,1.3,1.6,1.9,2.2,2.5]],[-1,[.3,1.8,2.1,2.4,2.7]]])for(const s of S0){const f=PRG_F.PR.find(q=>q[0]===l&&s>=q[1]&&s<=q[2]);if(!f)continue;const d=(f[4][0]+(f[4][1]-f[4][0])*(s-f[1])/(f[2]-f[1]))/1000,a=en(s,l,d-.02),b=en(s,l,d-.027),y=su(a[0],a[1])+.118;{const g=caja(.0016,.0016,.018);g.rotateY(a[2]);g.translate(a[0],y-.002,a[1]);add(UM.FUN,g)}add(UM.FAR,pgbCil(.0042,.0026,.0095,b[0],y+.004,b[1],6));add(UM.FUN,pgbCil(.0006,.0052,.0045,b[0],y+.011,b[1],6));add(UM.FUN,pgbCil(.0024,.001,.0035,b[0],y-.0025,b[1],6))}}
 gvfMonta(G,PARTS,CH);PRG.G=G;PRG.ms.sing=Math.round(performance.now()-t0);try{EDR.clear()}catch(e){}}
setInterval(()=>{try{if(!PRG.G)return;const p=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z],c=(driving?pcam:cam).position,d=q=>Math.hypot(Math.max(87.8-q[0],0,q[0]-92.7),Math.max(20-q[1],0,q[1]-22.6));PRG.G.visible=Math.min(d(p),d([c.x,c.z]))<9;let n=0,ap=1;try{n=CIELO.nf||0;if(LUZ.noche)ap=.15+.85*Math.min(1,LUZ.ilum||0)}catch(e){}const k=.12+.75*THREE.MathUtils.smoothstep(n,.15,.65)*ap;for(const q of['R1','R2','R3','R4'])PRG_M[q].emissiveIntensity=k}catch(e){}},740);
// ---------- fin de progreso.js
