import sys,os,re
# ================= Navidad por tandas (navtandas.js) =================
# Orden nuevo del reparto (luces, 4+4, skate, 8+8, casa, 16+16…), ciudad que se abre y rutas que se alargan en cada tanda, y
# cartel con las teclas del helicóptero. Sin moto de agua ni regalo perdido en el mar.
# Las siete páginas. Se puede repetir (actualiza navtandas.js). Va al final, después de edit_navvallas.py.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'navtandas.js'),encoding='utf8').read().strip('\n')+'\n'
INI=JS.split('\n')[0];FIN='// ---------- fin de navtandas.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN,a)+len(FIN);s=s[:a]+JS+s[b:]
        open(f,'w',encoding='utf8',newline='').write(s);print('actualizado navtandas',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    a=s.index("const CAMP_MAR=[");b=s.index("// ---------- arcos de luces\n",a);assert b-a<4000,f
    s=s[:a]+JS+s[b:]
    # calles y distancias de cada misión
    r("function repEtapa(){const m=REP.mis||{},k=REP.nEnt||0;return m.centro||k<5?0:k<12?1:2}","function repEtapa(){const m=REP.mis||{};return m.et??0}")
    r("const dmn=cen?1.6:2.4,dmx=cen?7:Math.min(11,4+R*.35),","const dmn=m.d0||2.4,dmx=m.d1||Math.min(11,4+R*.35),")
    r("if(!L.length)L=pool.filter(d=>dep(d)<R-.3&&dp(d)>1.2&&nuevo(d));if(!L.length)L=pool.filter(d=>dep(d)<R);","if(!L.length){L=pool.filter(d=>dep(d)<R-.3&&dp(d)>1.2&&nuevo(d)).sort((a,b)=>dp(b)-dp(a));L=L.slice(0,Math.ceil(L.length*.2))}if(!L.length)L=pool.filter(d=>dep(d)<R);")
    # tejados: dentro de la zona abierta y a la distancia de la misión; si no sale ninguno, se afloja
    r("function repTejado(){const x0=P.x,y0=P.y;\n","function repTejado(){const x0=P.x,y0=P.y,mt=!REP.heli&&REP.mis&&REP.mis.d1?REP.mis:null;\n")
    r("rr=REP_HMIN+Math.random()*(REP_HMAX-REP_HMIN),x=x0+Math.cos(a)*rr,y=y0+Math.sin(a)*rr;\n","h0=mt?(t<350?mt.d0:1.8):REP_HMIN,h1=mt?mt.d1:REP_HMAX,rr=h0+Math.random()*(h1-h0),x=x0+Math.cos(a)*rr,y=y0+Math.sin(a)*rr;if(mt&&t<500&&Math.hypot(x-REP_DEP[1],y-REP_DEP[2])>REP.rad)continue;\n")
    # la carroza espera siempre dentro de la zona abierta
    r("for(const d of repPool()){if(d.length<5)continue;const e=Math.hypot(d[1]-P.x,d[2]-P.y);if(e<bd){bd=e;b=d}}\n if(!b)","for(const d of repPool()){if(d.length<5||(REP.rad&&Math.hypot(d[1]-REP_DEP[1],d[2]-REP_DEP[2])>REP.rad))continue;const e=Math.hypot(d[1]-P.x,d[2]-P.y);if(e<bd){bd=e;b=d}}\n if(!b)")
    # misión nueva: zona abierta y helicóptero seguido, sin volver a despegar desde la calle
    r("Misión: '+((m&&m.txt)||k))}catch(e){}REP.fase='entregar';","Misión: '+((m&&m.txt)||k))}catch(e){}if(m.abre)REP.rad=m.rad;else if(m.rad>REP.rad)REP.rad=m.rad;REP.fase='entregar';")
    r("try{gtvEv('mision/'+((m&&m.txt)||k),'Misión: '+((m&&m.txt)||k))}catch(e){}if(m.abre)","try{const tx=m.txt.replace(/ · entrega.*/,'');gtvEv('mision/'+tx,'Misión: '+tx)}catch(e){}if(m.abre)")
    r("if(m.v==='heli'){campVeh('heli',P.x,P.y,P.a);REP.mis=m;","if(m.v==='heli'){const sube=MODO!=='heli';if(sube)campVeh('heli',P.x,P.y,P.a);REP.mis=m;")
    r("aviso('🚁 Misión '+(k+1)+' · ¡Al helicóptero!',2,'cuenta');setTimeout(","if(!sube){repPop('🎁 '+m.txt,'aviso');return}aviso('🚁 ¡Al helicóptero! · '+m.txt.split('/')[1]+' entregas',2.2,'cuenta');setTimeout(")
    r("mostrar('⤒ Q sube · ⤓ Z baja · aterriza en el tejado junto a la chimenea iluminada')","mostrar((document.body.classList.contains('pad')?'RB sube · LB baja':matchMedia('(pointer:coarse)').matches?'⤒ sube · ⤓ baja':'Q sube · Z baja')+' · aterriza en el tejado junto a la chimenea iluminada')")
    r("sonRotor(MODO==='heli'&&!REP.fin,P.v);","sonRotor(MODO==='heli'&&!REP.fin,P.v);hTecTick();")
    # arranque: lo primero son las luces
    r("aviso(quien+' ya está en Vigo · ¡a repartir!',2,'cuenta');","aviso(quien+' ya está en Vigo · ¡enciende las luces!',2,'cuenta');")
    r("mostrar('▲ acelera · ◀ ▶ gira · sigue el GPS: cada entrega te lleva a la siguiente')","mostrar('▲ acelera · ◀ ▶ gira · sigue el GPS y pasa por debajo de los arcos apagados')")
    r("Misiones por el centro, los alrededores, en helicóptero hasta una chimenea y en moto de agua hasta Cangas… y Vigo se va abriendo","Enciende las luces y reparte en carroza y en helicóptero: cada vez más entregas, más lejos… y Vigo se va abriendo")
    open(f,'w',encoding='utf8',newline='').write(s);print('ok navtandas',f)
