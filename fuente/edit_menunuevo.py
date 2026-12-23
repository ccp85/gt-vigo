# Menú principal nuevo (va al final de todo; index, webgl, indexm y gpu; se puede repetir):
# Continuar, Jugar, Minijuegos, Carrera, Navidad y Ajustes; el mapa (con nombres) queda en el botón «🗺️ Mapa» del juego, y el coche
# se elige solo en Carrera (con los coches oficiales); en el garaje del chalet espera siempre el Ría GT. Con fotos de Vigo sacadas del juego de fondo.
# Lee menunuevo.html, menunuevo.css, menunuevo.js y menujuego.js. Fotos en img/menu/ (herramientas/menu_fotos.py).
import os,re,sys
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html'] if os.path.exists(f)]
L=lambda n:open(os.path.join(D,n),encoding='utf8').read().strip('\n')
FONDO='<div class="iBg" aria-hidden="true"><i data-f="img/menu/fondo1.jpg"></i><i data-f="img/menu/fondo2.jpg"></i><i data-f="img/menu/fondo3.jpg"></i><div class="vig"></div></div>'
for f in FILES:
    s=open(f,encoding='utf8').read()
    def r(a,b,n=1):
        global s
        if (b in s) if a in b else (a not in s and b in s):return   # ya estaba
        assert s.count(a)==n,(f,s.count(a),a[:100]);s=s.replace(a,b)
    # --- pantalla
    s,n=re.subn(r'<div class="iBg" aria-hidden="true">.*?(?=\n <canvas id="iGl")',lambda m:FONDO,s,count=1,flags=re.S);assert n==1,f
    H='<!-- menunuevo -->\n'+L('menunuevo.html')+'\n<!-- /menunuevo -->'
    if '<!-- menunuevo -->' in s:s=re.sub(r'<!-- menunuevo -->.*?<!-- /menunuevo -->',lambda m:H,s,flags=re.S)
    else:
        s,n=re.subn(r' <div class="iFoot">.*?(?= <div class="iTick")',lambda m:H+'\n',s,count=1,flags=re.S);assert n==1,f
    r('Toca un sitio del mapa y arrancas allí en','Elige un nombre o toca cualquier punto. Llegas en')
    r('<b>¿Dónde empiezas?</b>','<b>¿A dónde vas?</b>')
    # --- estilos y lógica del menú, detrás de inicio.js
    B='<style id="menuNuevoCss">\n'+L('menunuevo.css')+'\n</style>\n<script id="menuNuevoJs">\n'+L('menunuevo.js')+'\n</script>\n<!-- fin menunuevo js -->\n'
    if '<style id="menuNuevoCss">' in s:s=re.sub(r'<style id="menuNuevoCss">.*?<!-- fin menunuevo js -->\n',lambda m:B,s,flags=re.S)
    else:
        i=s.index('<script id="gtvVariantes">');i=s.index('</script>\n',i)+10;s=s[:i]+B+s[i:]
    # --- inicio.js: el texto de JUGAR y las teclas las lleva el menú nuevo
    r("$('iSub').textContent=v.verbo+' '+n.dataset.n;$('iMapaV')","$('iMapaV')")
    r(" if(!visible())return;\n if(!mapa.hidden)"," if(!visible()||window.GTV_MENU)return;\n if(!mapa.hidden)")
    r(" if(SZ.hidden||!SZ.getClientRects().length||!document.getElementById('iMapa').hidden)return;"," if(window.GTV_MENU||SZ.hidden||!SZ.getClientRects().length||!document.getElementById('iMapa').hidden)return;")
    r("(v.verbo+' '+cards[cur].querySelector('.name').dataset.n).toUpperCase()","cards[cur].querySelector('.name').dataset.n")
    s=re.sub(r"const h=SZ\.querySelector\('\.iHint'\);if\(h\)h\.textContent=[^;\n]*;?","",s)
    # --- vehículo del menú más grande y sin dibujarse debajo de los paneles
    r("const mapaAbierto=!document.getElementById('iMapa').hidden;","const mapaAbierto=!document.getElementById('iMapa').hidden||window.__MENU_TAPA;")
    r("const asp=r.width/r.height,d=10.5*Math.max(1,1.55/asp);","const asp=r.width/r.height,gar=SZ.classList.contains('gar'),d=({coche:13,moto:12.2,heli:16.4}[v.card.dataset.v]||13)*(innerWidth<innerHeight?.74:1)*Math.max(1,1/asp);")
    r("v.cam.lookAt(0,1.05,0)","v.cam.lookAt(0,innerWidth<innerHeight?.95:2.05,0)")   # apoyado en el suelo de la foto
    r("v.ring.material.opacity=on?.55+Math.sin(t*4)*.3:.18;","v.ring.visible=false;")
    r("v.gm.material.opacity=on?1:.45;","v.gm.material.opacity=.35;")
    r("v.a+=dt*(on?.7:.25);","v.a+=dt*.16;")
    r("s:.85,a:Math.random()*6}","s:.85,a:-.75}")
    # --- mando: Ⓑ cierra el panel que se ve
    r("const m=ov.querySelector('.menu');m&&m.click()","const m=[...ov.querySelectorAll('.menu')].find(x=>x.getClientRects().length);m&&m.click()")
    # --- carrera: también con los coches oficiales (solo para la carrera)
    r("const RIVNOM=[","if(window.GTV_OF_INFO)COCHES.unshift(...GTV_OF_INFO.coche.map((d,i)=>({t:'of'+i,of:i,n:d.n,vmax:1.43+.19*Math.max(0,Math.min(1,(d.s[0]-46)/48)),acc:1.25+.6*Math.max(0,Math.min(1,(d.s[1]-46)/50)),giro:2.5+.8*Math.max(0,Math.min(1,(d.s[2]-60)/32)),masa:[1,1.45,.9,1.1,.8,.9,1.2,1.35,.85,.7][i]||1,col:[[0xff4a26,0xd9902f,0x2fb5a8,0x3f8f4a,0xb9bec6,0x1f3f8f,0xf0f0f0,0x3a6ea5,0xc0392b,0xf4f1ea][i]||0xffffff]})));\nconst RIVNOM=[")
    VIE="window.GTV_ponModelo('coche',spec.of);window.GTV_MODELO3D&&window.GTV_MODELO3D('coche',spec.of);try{const v=JSON.parse(localStorage.getItem('gtvigo_modelos')||'{}');v.coche=spec.of;localStorage.setItem('gtvigo_modelos',JSON.stringify(v))}catch(e){}vestirCoche(CAR_OF,'oficial')"
    s=s.replace(VIE,"vestirCoche(OFJ.coche(spec.of),'oficial')")
    r("else vestirCoche(mkVehiculo(spec.t,col),spec.t);P.vestidoMoto=spec.t==='moto';\n RACE.spec=spec;","else if(spec.of!=null){vestirCoche(OFJ.coche(spec.of),'oficial')}else vestirCoche(mkVehiculo(spec.t,col),spec.t);P.vestidoMoto=spec.t==='moto';\n RACE.spec=spec;")
    # el coche del mundo abierto (y del garaje del chalet) es siempre el Ría GT: no vale lo guardado de antes ni lo elegido en Carrera
    r("OF_SEL[k]=v[k]}catch(e){}\nlet CAR_OF=","OF_SEL[k]=v[k]}catch(e){}OF_SEL.coche=0;\nlet CAR_OF=")
    r("MS[k]=v[k]}catch(e){}\n","MS[k]=v[k]}catch(e){}MS.coche=0;\n")
    # el menú ya no enseña vehículos: tampoco se montan ni se dibujan
    r("function despierta(){if(!visible()||!parado)return;","function despierta(){if(window.GTV_MENU||!visible()||!parado)return;")
    r("const tipos=LISTA().map(c=>c.t).filter(t=>","const tipos=LISTA().filter(c=>c.of==null).map(c=>c.t).filter(t=>")
    r("else{g=mkVehiculo(spec.t,col);g.children=g.children.filter(c=>c.name!=='sombra')}","else{g=spec.of!=null?OFJ.coche(spec.of):mkVehiculo(spec.t,col);g.children=g.children.filter(c=>c.name!=='sombra'&&(spec.of==null||c.name!=='haz'))}")
    # --- mapa: los nombres mandan su punto exacto
    r("function zonaEnCanvas(ev){const cv2=","function zonaEnCanvas(ev){if(ev.__p){const p=ev.__p;let b=null,d0=1e9;for(const z of ZMETA.zonas){const d=zonaDist(z,...p);if(d<d0){d0=d;b=z}}return{z:b,p:p.slice()}}const cv2=")
    # --- tutorial: espera si se entra directo a un minijuego; los dibujos de los controles sirven para Ajustes
    r(" if(visto||fuera()){listoT=0;return}"," if(visto||window.__SIN_TUT||fuera()){listoT=0;return}")
    r("window.tutorialGT=abrir;","window.tutorialGT=abrir;window.GTV_DIB={teclado:dibTeclado,mando:dibMando};")
    # --- «✕ Salir» del mundo abierto: al menú principal (antes, a la maqueta), sin volver a poner la pantalla completa
    r("if(RACE.on){escCarrera();return}setDrive(!driving)};","if(RACE.on){escCarrera();return}const iba=driving;setDrive(!driving);if(iba&&!driving&&!window.SOLO_CARRERA){todoMapa=false;document.getElementById('selz').hidden=false;dibujarSelector(null)}};")
    r("e&&e.addEventListener('click',auto)}}","e&&e.addEventListener('click',()=>{if(q!=='#bCoche'||driving)auto()})}}")
    r("Sales a la maqueta de Vigo. Desde allí, con <b>🗺️ Mapa</b>, eliges otro sitio de la ría o cambias de vehículo.","Vuelves al menú principal. Con <b>Continuar</b> sigues donde lo dejaste.")
    # --- juego
    J='\n'+L('menujuego.js')+'\n'
    if '// ---------- Menú: entrada directa y partida guardada (menujuego.js)' in s:
        s=re.sub(r'\n// ---------- Menú: entrada directa y partida guardada \(menujuego\.js\).*?// ---------- fin de menujuego\.js\n',lambda m:J,s,flags=re.S)
    else:s=s.replace('function subePaso(){','@@SUBE@@',1).replace('@@SUBE@@',J.lstrip('\n')+'function subePaso(){',1)
    open(f,'w',encoding='utf8').write(s);print('ok menunuevo',f)
