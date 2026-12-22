# Cambiar la calidad gráfica (🎨) sin salir de la partida ni recargar (index, webgl, indexm y gpu; va al final de todo, después
# de edit_volver.py, edit_bajamenos.py, edit_menunuevo.py y edit_tutorial.py). Lee calidadviva.js; se puede repetir.
# En el ordenador todas las calidades usan ya el mismo motor (index.html, WebGPU; sin WebGPU, webgl.html). En el móvil el cambio
# también es al momento, pero al abrir el juego la próxima vez se sigue entrando en la versión de cada calidad.
import os,re,sys
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html'] if os.path.exists(f)]
MOD=open(os.path.join(D,'calidadviva.js'),encoding='utf8').read()
for f in FILES:
    s=open(f,encoding='utf8').read()
    if '(calidadviva.js)' in s:
        s=re.sub(r'// -{10} calidad en vivo \(calidadviva\.js\).*?// -{10} fin de calidadviva\.js\n',lambda m:MOD,s,flags=re.S)
        open(f,'w',encoding='utf8').write(s);print('actualizado',f);continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:100]);s=s.replace(a,b)
    # --- motor
    r('const PRmax=window.LITE?','let PRmax=window.LITE?')
    r('function resolucionAdaptativa(dt){',MOD+'function resolucionAdaptativa(dt){')
    r("const PRmin=window.LITE?Math.min(window.GAMA_BAJA?.65:.75,devicePixelRatio):matchMedia('(pointer:coarse)').matches?.6:.7,QMAX=window.LITE?(window.GAMA_BAJA?.5:.8):1,",
      "const PRmin=Math.min(CVN.pm,PRmax),QMAX=CVN.q,")
    r('if(QF>(window.GAMA_BAJA?.25:.35))QF=Math.max(window.GAMA_BAJA?.25:.35,QF-.1)','if(QF>CVN.qm)QF=Math.max(CVN.qm,QF-.1)')
    r('else QF=Math.max(.5,QF-.15)}','else QF=Math.max(CVN.qm,QF-.15)}')
    r('if(QF<1)QF=Math.min(1,QF+.1);else if(prAct<PRmax)','if(QF<QMAX)QF=Math.min(QMAX,QF+.1);else if(prAct<PRmax)')
    r('if(window.LITE&&window.GAMA_BAJA){DENS.t*=.5;DENS.p*=.4}','if(window.LITE&&window.GAMA_BAJA){DENS.t*=.5;DENS.p*=.4}else if(CVN&&CVN.d){DENS.t*=CVN.d;DENS.p*=CVN.d}')
    # --- a qué página se entra: en el ordenador, siempre la de WebGPU
    r("const dest=(cal==='baja'||cal==='media')?'indexm.html':cal==='alta'?'webgl.html':(navigator.gpu?'index.html':'webgl.html');",
      "let PC_=false;try{PC_=!matchMedia('(pointer:coarse)').matches}catch(e){}const dest=PC_?(navigator.gpu?'index.html':'webgl.html'):(cal==='baja'||cal==='media')?'indexm.html':cal==='alta'?'webgl.html':(navigator.gpu?'index.html':'webgl.html');")
    r("if(cal==='maxima'&&pg==='webgl.html'&&","if((PC_||cal==='maxima')&&pg==='webgl.html'&&")
    # --- botón 🎨 de la partida
    r("if(v===window.CALIDAD){cierra();return}","if(v===window.CALIDAD){cierra();return}\n   if(window.__calidad){cierra();window.__calidad(v);return}   // al momento, sin recargar (calidadviva.js)")
    r("<i>Al cambiarla se recarga el juego</i>","<i>El cambio se nota al momento, sin salir de la partida</i>")
    # --- menú principal y tutorial
    r("+'. Al cambiarla se recarga el juego';","+'.';")
    r("clic('ajCal',v=>{if(v===(window.CALIDAD||'auto'))return;","clic('ajCal',v=>{if(v===(window.CALIDAD||'auto'))return;if(window.__calidad&&!matchMedia('(pointer:coarse)').matches){window.__calidad(v);return}")
    r(" Al cambiarla, el juego se recarga."," Cambia al momento, sin salir de la partida.")
    open(f,'w',encoding='utf8').write(s);print('ok calidadviva',f)
