# Red de seguridad: el coche nunca se queda invisible conduciendo.
# Si mientras conduces (coche a la vista, sin vista interior y fuera del túnel) alguna pieza del coche se ha quedado
# escondida, se vuelve a mostrar (la sombra y el haz de los faros se dejan como están). Si la posición del coche
# queda rota (NaN), vuelve a la del jugador. Se comprueba dos veces por segundo. Va al final de todo, en las siete páginas.
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gp.html','nav.html','navm.html','webgl.html','gpu.html'] if os.path.exists(f)]
S=("\n<script>/* edit_cochesseguro.py: el coche nunca se queda invisible conduciendo */\n"
   "setInterval(()=>{try{const G=window.__G;if(!G||!G.car||!G.P)return;const c=G.car,P=G.P,CB=window.__CAB;"
   "if(!c.visible||P.tun||(CB&&CB.on))return;"
   "if(!isFinite(c.position.x)||!isFinite(c.position.y)||!isFinite(c.position.z)){if(isFinite(P.x)&&isFinite(P.y))c.position.set(P.x,isFinite(P.gy)?P.gy:c.position.y||0,P.y)}"
   "c.traverse(o=>{if(o===c||o.name==='haz'||o.name==='sombra')return;if((o.isMesh||o.isGroup)&&!o.visible)o.visible=true})}catch(e){}},500);\n</script>\n")
for f in FILES:
    s=open(f,encoding='utf8').read()
    if 'edit_cochesseguro.py' in s:print('ya estaba',f);continue
    s=s.rstrip('\n')+S
    open(f,'w',encoding='utf8').write(s);print('ok cocheseguro',f)
