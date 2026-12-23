import sys,os
# ================= Minijuego «🚁 Salvamento Marítimo» (salvamento.js) y línea azul del GPS en vuelo =================
# Rescates en helicóptero desde el Monte do Castro. Las cuatro páginas del mundo abierto (index, indexm, webgl y gpu). Va después de
# edit_motosria.py; después hay que pasar edit_menunuevo.py y edit_gpsmapa.py (menú y mapa). Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'salvamento.js'),encoding='utf8').read().strip('\n')
INI='// ================= Minijuego: Salvamento Marítimo';FIN='// ---------- fin de salvamento.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+'\n'+FIN+s[b:];open(f,'w',encoding='utf8',newline='').write(s);print('actualizado salvamento',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    # helicóptero: más rápido de guardia y cámara de rescate
    r("const tgt=keys.up?1.6*(REP.on&&REP.boost>0?1.6:1):","const tgt=keys.up?1.6*(SV.on?SV.vel:REP.on&&REP.boost>0?1.6:1):")
    a=s.index("function updateHeli(dt){");k=s.index("const want=new THREE.Vector3(P.x-dx*dist,P.z+hgt,P.y-dz*dist);",a);w="const want=new THREE.Vector3(P.x-dx*dist,P.z+hgt,P.y-dz*dist);";s=s[:k]+w+"svCam(want);"+s[k+len(w):]
    r("look.set(P.x+dx*.35,P.z-.02-Math.min(.25,alto*.05),P.y+dz*.35);pcam.lookAt(look);","look.set(P.x+dx*.35,P.z-.02-Math.min(.25,alto*.05),P.y+dz*.35);svLook(look);pcam.lookAt(look);")
    # GPS: en el aire, la línea azul vuela recta hasta el destino
    r("function gpsMalla(){if(GPS.mesh){scene.remove(GPS.mesh);GPS.mesh.geometry.dispose();GPS.mesh=null}if(!GPS.pts)return;","function gpsMalla(){if(GPS.mesh){scene.remove(GPS.mesh);GPS.mesh.geometry.dispose();GPS.mesh=null}if(!GPS.pts)return;if(GPS.vuelo){gpsMallaV();return}")
    r("function gpsIniciar(d){","function gpsIniciar(d){if(enVuelo()){gpsVuelo(d);return}GPS.vuelo=false;")
    r("function gpsParar(){GPS.on=false;","function gpsParar(){GPS.on=false;GPS.vuelo=false;")
    r("function gpsTick(dt){if(!GPS.on||!driving)return;","function gpsTick(dt){if(!GPS.on||!driving)return;if(gpsTickV(dt))return;")
    r("if(!on&&window.motosSalir)window.motosSalir();","if(!on&&window.motosSalir)window.motosSalir();if(!on&&window.salvamentoSalir)window.salvamentoSalir();")
    q="try{motosTick(dt)}catch(e){if(!window.__mrErr){window.__mrErr=1;console.error(e)}}"
    r(q,q+"try{salvamentoTick(dt)}catch(e){if(!window.__svErr){window.__svErr=1;console.error(e)}}")
    k=s.index("'mrFicha',",s.index("function padMenuVis("));s=s[:k]+"'svFicha',"+s[k:]
    r("// ---------- minimapa ----------\n",JS+"\n"+FIN+"// ---------- minimapa ----------\n")
    open(f,'w',encoding='utf8',newline='').write(s);print('ok salvamento',f)
