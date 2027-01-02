import sys,os,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from fluidez_troceos import TROCEOS
# ================= Fluidez del mundo abierto (fluidez.js) =================
# Más imágenes por segundo y sin tirones, sobre todo en el ordenador. En las cuatro páginas del mundo abierto (index, indexm, webgl y gpu), al final de
# todo: después de edit_lagaresfluido.py. Se puede repetir; ?fluidez=0 compara. El guion de la cabecera (FLT) va también en el móvil.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'fluidez.js'),encoding='utf8').read().strip('\n')+'\n'
A='// ---------- Fluidez del mundo abierto · fluidez.js';Z='// ---------- fin de fluidez.js\n'
# Los repasos con temporizador (más de cien: cada calle y cada edificio tiene el suyo) caían varios a la vez en mitad de una imagen. Los de 200 ms o
# más esperan a que acabe la imagen y pasan de uno en uno, hasta donde quepa. Si no se está dibujando (menús, pestaña oculta), van como siempre.
CAB='''<script id="gtvTurnos">/* edit_fluidez.py */(function(){if(/[?&]fluidez=0/.test(location.search)||!window.MessageChannel)return;
 var si=window.setInterval,ci=window.clearInterval,ct=window.clearTimeout,Q=[],V=new Map(),u=-1e9,pend=false,dur=0,ch=new MessageChannel(),T=window.__FLT={cola:Q,n:0,mx:0,ms:0};
 function corre(e){if(e.x)return;var t=performance.now();try{e.f.apply(window,e.a)}catch(x){setTimeout(function(){throw x},0)}t=performance.now()-t;T.n++;T.ms+=t;if(t>T.mx)T.mx=t}
 window.setInterval=function(f,ms){if(typeof f!=='function'||!(ms>=200))return si.apply(window,arguments);var e={f:f,a:[].slice.call(arguments,2),q:false,x:false};
  var id=si.call(window,function(){if(e.q)return;if(performance.now()-u>400){while(Q.length){var w=Q.shift();w.q=false;corre(w)}corre(e);return}e.q=true;Q.push(e)},ms);V.set(id,e);return id};
 function quita(id){var e=V.get(id);if(e){e.x=true;V.delete(id)}}
 window.clearInterval=function(id){quita(id);return ci.call(window,id)};window.clearTimeout=function(id){quita(id);return ct.call(window,id)};
 T.imagen=function(ms){u=performance.now();dur=ms;if(Q.length&&!pend){pend=true;ch.port2.postMessage(0)}};
 ch.port1.onmessage=function(){pend=false;var t=performance.now(),lim=Q.length>40?12:Math.max(1,Math.min(4,11-dur));while(Q.length){var e=Q.shift();e.q=false;corre(e);if(performance.now()-t>lim)break}}})();</script>
'''
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:80]);s=s.replace(a,b)
    # cabecera: antes que cualquier otro guion
    s=re.sub(r'<script id="gtvTurnos">.*?</script>\n','',s,flags=re.S);r('<script>/* edit_proporcion.py */',CAB+'<script>/* edit_proporcion.py */')
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:]
    else:
        r('\nR.setAnimationLoop(()=>{','\n'+JS+'R.setAnimationLoop(()=>{')
    # motor nuevo: los valores comunes a todas las piezas (hora, sol, lluvia...) se suben una vez por imagen y material, no una vez por pieza
    a='GT.U=o=>TSL.uniform(o.value).onRenderUpdate(()=>o.value);';b='GT.U=o=>TSL.uniform(o.value).setGroup(TSL.renderGroup).onRenderUpdate(()=>o.value);'
    if a in s:r(a,b)
    # la sombra lejana no se rehace en la misma imagen que una cara de la foto
    for a,b in [('if(L[2]&&CSMG.f%2===1){','if(L[2]&&CSMG.f%(FLU.off?2:3)!==0&&!FLU.cara){'),('if(L[1]&&CSMG.f%2===0)','if(L[1]&&CSMG.f%(FLU.off?2:3)===0)')]:
        if a in s:r(a,b)
    # piezas dentro de un lote fijo: marcadas, para no recalcular su posición en cada imagen
    s=s.replace('function soltar(o){o.layers.mask=1;EN.delete(o)}','function soltar(o){o.layers.mask=1;o.__fijo=false;EN.delete(o)}').replace('L.mesh=me;for(const o of L.srcs){o.layers.mask=HID;if(','L.mesh=me;for(const o of L.srcs){o.layers.mask=HID;o.__fijo=!L.r;if(')
    # las comprobaciones de subeZonas, jugando, en tandas de 5 ms en vez de 20
    s=s.replace('performance.now()-SZ.t0>20&&k<3','performance.now()-SZ.t0>SZ.lim()&&k<12')
    a='const SZ={on:0,t0:0,pend:0,tm:0};'
    if a in s:r(a,'const SZ={on:0,t0:0,pend:0,tm:0,lim:()=>driving&&!PCA.on&&!window.__RAP?.on?5:20};')
    # repasos y montajes de un tirón, a ratos cortos (gpu_hierba.js y suelos.js solo están en index y gpu)
    for m,a,b in TROCEOS:
        if b in s:continue
        if a not in s and f in('webgl.html','indexm.html') and m in('gpu_hierba.js','suelos.js'):continue
        r(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok fluidez',f)
