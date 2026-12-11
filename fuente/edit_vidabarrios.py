# Más gente en los barrios, no solo en el centro, y ropa de verano en las playas (lee vidabarrios.js). Va después de
# edit_vidacentro.py, en las cuatro páginas del mundo abierto (index, indexm, webgl y gpu).
#  - En los barrios (Bouzas, Coia, Castrelos, Teis, Lavadores, Cangas, Moaña, el puerto, Samil, Nigrán y Baiona...) los
#    peatones salen todos y más cerca del jugador, como en el centro. Fuera de esas zonas, como antes.
#  - En Samil, Nigrán y Baiona y las Cíes, los peatones (también los del paseo) llevan ropa de verano.
#  - En el ordenador hay más gente: 211 peatones en la reserva (antes 163), hasta 220 sentados y 96 de pie en el centro.
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vidabarrios.js'),encoding='utf8').read()
for f in FILES:
    s=open(f,encoding='utf8').read()
    if '(edit_vidabarrios.py)' in s:print('ya estaba',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:100]); s=s.replace(a,b)
    r("function vcRp(r){const V=window.__VC;V.en=driving&&!window.__VC_OFF&&vcEnCentro(F.x,F.y);return V.en?Math.min(r,MODO==='pie'?1.7:2.5):r}\n",JS)
    r("N=Math.round(N0*1.7)","N=Math.round(N0*(window.LITE||matchMedia('(pointer:coarse)').matches?1.7:2.2))")
    r("tactil?80:150;V.capP=LT?(window.GAMA_BAJA?0:16):tactil?36:64;","tactil?80:220;V.capP=LT?(window.GAMA_BAJA?0:16):tactil?36:96;")
    open(f,'w',encoding='utf8').write(s);print('ok vida barrios',f)
