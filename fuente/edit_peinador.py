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
INI='// ---------- Aeropuerto de Peinador y aeroclub (peinador.js)'
FIN='// ---------- fin de peinador.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado peinador',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{arChk()}catch(e){console.warn('areal',e)}","try{arChk()}catch(e){console.warn('areal',e)}try{peiChk()}catch(e){console.warn('peinador',e)}")
    # celdas de la zona nueva (fuera de vigo_mapa)
    r("const cell=(x,y)=>{if(!MAPA)return{t:1,z:0};const i=",
      "const cell=(x,y)=>{if(!MAPA)return{t:1,z:0};if(x>139.9&&window.__PEC){const q=window.__PEC(x,y);if(q)return q}const i=")
    # edificios fuera del mapa: la caché de edifReal no puede usar el índice del mapa (se solaparía con otra fila)
    r("const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((y-MAPA.oy)*MAPA.res),k=j*MAPA.w+i;",
      "const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((y-MAPA.oy)*MAPA.res),k=(i>=0&&i<MAPA.w)?j*MAPA.w+i:-(j*100000+i)-1;")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok peinador',f)
