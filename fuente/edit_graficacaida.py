# Pantalla azul al entrar en los minijuegos (dic 2026). Va después de edit_menunuevo.py y edit_pantallacarga.py. Se puede repetir.
#  1. con el menú delante ya no se dibuja el mundo por detrás (al «Salir» preparaba todos los materiales otra vez: 20 s de bloqueo)
#  2. graficacaida.js (index y gpu): si aun así se cae la gráfica, recarga sola y vuelve al minijuego
#  3. las cuatro páginas del mundo abierto: tras esa recarga, entran solas en el minijuego
#  4. las siete páginas: una foto o un sonido que no carga ya no vuelve a sacar el cartel de carga (dejaba el juego sin arrancar)
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','gpu.html','webgl.html','indexm.html'] if os.path.exists(f)]
L=lambda n:open(os.path.join(D,n),encoding='utf8').read().strip('\n')+'\n'
def bloque(s,js,ini,fin,tras):
    if ini in s:a=s.index(ini);b=s.index(fin)+len(fin);return s[:a]+js+s[b:]
    assert s.count(tras)==1,(tras,s.count(tras));return s.replace(tras,tras+js)
MJ='// ---------- fin de menujuego.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    a="if(PCA.on&&PCA.mudo){scene.updateMatrixWorld();return}";b="if(PCA.on&&PCA.mudo||!driving&&!document.getElementById('selz').hidden){scene.updateMatrixWorld();return}"
    if b not in s:assert s.count(a)==1,f;s=s.replace(a,b)
    s=bloque(s,L('graficavuelve.js'),'// ---------- Volver al minijuego tras caerse la gráfica','// ---------- fin de graficavuelve.js\n',MJ)
    if os.path.basename(f) in('index.html','gpu.html'):
        # al arrancar del todo: aquí ya existen el motor y los minijuegos
        c='R.setAnimationLoop(()=>{';ini='// ---------- La tarjeta gráfica se cae'
        if ini in s:s=bloque(s,L('graficacaida.js'),ini,'// ---------- fin de graficacaida.js\n','')
        else:assert s.count('\n'+c)==1,(f,s.count('\n'+c));s=s.replace('\n'+c,'\n'+L('graficacaida.js')+c)
        # un fallo suelto ya no apaga para siempre la calidad alta (y una vez, se quita ese apagado a quien le haya quedado guardado)
        for a,b in [("lrb().on.value=0;lrbGuarda()}catch(e){","lrb().on.value=0;lrbGuarda();POST.seg=0}catch(e){"),
                    ("pcam.clearViewOffset();postFallo(e);R.render(scene,pcam)}}","pcam.clearViewOffset();if(window.__GCA&&__GCA.sana)__GCA.sana(e);POST.seg=(POST.seg||0)+1;if(POST.seg<30){if(POST.seg===1)console.error('imagen saltada',e);return}postFallo(e);R.render(scene,pcam)}}"),
                    (" try{localStorage.setItem('gtvigo_post','0')}catch(_){}const t_='⚡ Calidad alta"," const t_='⚡ Calidad alta"),
                    ("try{const v=localStorage.getItem('gtvigo_post');if(v!==null){","try{if(!localStorage.getItem('gtvigo_post_rep')){localStorage.setItem('gtvigo_post_rep','1');if(localStorage.getItem('gtvigo_post')==='0')localStorage.removeItem('gtvigo_post')}const v=localStorage.getItem('gtvigo_post');if(v!==null){")]:
            if s.count(a):assert s.count(a)==1,(f,a);s=s.replace(a,b)
            else:assert s.count(b)==1,(f,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('actualizado',f)
for f in sys.argv[1:] or [f for f in ['index.html','gpu.html','webgl.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]:
    s=open(f,encoding='utf8',newline='').read()
    a='addEventListener("error",e=>{const l=';b='addEventListener("error",e=>{const q=e.target;if(window.msgOff||q&&q!==window&&q.tagName!=="SCRIPT")return;const l='
    if b not in s:assert s.count(a)==1,f;s=s.replace(a,b);open(f,'w',encoding='utf8',newline='').write(s)
    print('cartel de carga',f)
