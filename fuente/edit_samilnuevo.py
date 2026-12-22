# Samil rehecho (samilnuevo.js), en las siete páginas; va al final de todo. Arena limpia (sin coches ni árboles), el paseo
# detrás de la arena y el césped, las piscinas y los servicios entre el paseo y la avenida. Repetible: si ya está, solo se
# cambia el bloque de samilnuevo.js. ?samilnuevo=0 deja lo de antes.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'samilnuevo.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Samil rehecho (samilnuevo.js)'
FIN='// ---------- fin de samilnuevo.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado samilnuevo',f);continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("function subePaso(){",JS+"function subePaso(){")
    r("setTimeout(()=>{try{samCrea()}catch(e){console.warn('samil',e);SAM.err=String(e)}},900)","setTimeout(()=>{try{if(SMN.off)samCrea();else smnCrea().catch(e=>{console.warn('samil',e);SAM.err=String(e)+' '+String(e.stack).slice(0,400)})}catch(e){console.warn('samil',e);SAM.err=String(e)}},900)")
    # los bañistas, solo en la arena
    r("const malo=(x,z)=>{if(!MAPA)return false;","const malo=(x,z)=>{if(!MAPA)return false;if(smnNoArena(x,z))return true;")
    # el pantalán de las motos de agua acaba en la arena, no detrás del paseo
    if 'const MR_ENT=[27.55,61.5]' in s: r("const MR_ENT=[27.55,61.5]","const MR_ENT=[27.12,61.5]")
    open(f,'w',encoding='utf8').write(s);print('ok samilnuevo',f)
