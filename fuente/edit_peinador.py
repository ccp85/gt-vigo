# Aeropuerto de Peinador y aeroclub (peinador.js), en las siete páginas; va justo después de edit_areal.py.
# Zona nueva del mapa «peinador» (fuera de vigo_mapa, al este de Lavadores): sus celdas salen de peinador_celdas.png
# (cell() las consulta solo mientras la zona está puesta) y el relieve lejano se hunde allí mientras tanto.
# Datos: herramientas/peinador_hornear.py (sale peinador_datos.json, que se mete aquí en la línea "const PED=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','peinador_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'peinador.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__PEINADOR_DATOS__',DAT)
JS=JS.replace('__GOLF_DATOS__',open(os.path.join(D,'herramientas','golf_datos.json'),encoding='utf8').read().strip())   # campo de golf (herramientas/golf_datos.json)
INI='// ---------- Aeropuerto de Peinador y aeroclub (peinador.js)'
FIN='// ---------- fin de peinador.js\n'
# parches del juego (cada uno se aplica una sola vez): celdas, caché de edifReal y aviones manejables (modo helicóptero con vuelo propio)
PAR=[("try{arChk()}catch(e){console.warn('areal',e)}","try{peiChk()}catch(e){console.warn('peinador',e)}",'after'),
 ("const cell=(x,y)=>{if(!MAPA)return{t:1,z:0};","if(x>139.9&&window.__PEC){const q=window.__PEC(x,y);if(q)return q}",'after'),
 ("const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((y-MAPA.oy)*MAPA.res),k=j*MAPA.w+i;",
  "const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((y-MAPA.oy)*MAPA.res),k=(i>=0&&i<MAPA.w)?j*MAPA.w+i:-(j*100000+i)-1;",'replace'),
 ("function updateHeli(dt){","if(window.__AVI&&__AVI.on){aviUpdate(dt);return}",'after'),
 ("lim=v.tipo==='moto'?.22:v.tipo==='heli'?.26:.14;","lim=v.tipo==='avion'?(v.r||.3):v.tipo==='moto'?.22:v.tipo==='heli'?.26:.14;",'replace'),
 ("txt:v.tipo==='moto'?(v.lancha?","txt:v.tipo==='avion'?(v.txt||'Subir al avión'):v.tipo==='moto'?(v.lancha?",'replace'),
 ("if(objetivo.k==='aparc'){const v=objetivo.v;","if(objetivo.k==='aparc'&&objetivo.v.tipo==='avion'){aviSubir(objetivo.v);return}",'before'),
 ("  const g=mkHeli();scene.add(g);APARC.push({tipo:'heli',g,x:P.x,y:P.y,a:P.a,z:P.z});",
  "  if(window.__AVI&&__AVI.on)aviAparca();else{const g=mkHeli();scene.add(g);APARC.push({tipo:'heli',g,x:P.x,y:P.y,a:P.a,z:P.z})}",'replace'),
 ("objetivo={k:'bajar'};return 'Bajar del helicóptero'","objetivo={k:'bajar'};return window.__AVI&&__AVI.on?'Bajar del avión':'Bajar del helicóptero'",'replace'),
 ("'⤒ / Q para despegar'","(window.__AVI&&__AVI.on?'↑ para rodar · Q / Espacio para despegar':'⤒ / Q para despegar')",'replace')]
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];print('actualizado peinador',f)
    else:
        assert s.count("function subePaso(){")==1;s=s.replace("function subePaso(){",JS+"function subePaso(){");print('ok peinador',f)
    for a,b,modo in PAR:
        hecho=(a+b if modo=='after' else b+a if modo=='before' else b)
        if hecho in s:continue
        if a.startswith('lim=v.tipo') and "lim=v.tipo==='avion'" in s:continue   # ya puesto (y retocado después por edit_motosria u otros)
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,a+b if modo=='after' else b+a if modo=='before' else b)
    open(f,'w',encoding='utf8').write(s)
