# Misiones de Navidad: rutas del GPS y arreglos (misionesnav.js). Va al final de todo, en las siete páginas; se puede repetir.
#  - encendido de luces: ruta propia por la calzada, arcos de Praza de España en el sentido de la rotonda y textos en su sitio
#  - reparto en carroza: la ruta evita pasos tapados y peatonales y acaba en el punto de entrega
#  - red del GPS: los enlaces inventados entre calles sueltas ya no atraviesan edificios si hay otro camino
#  - chocar con un puesto resta 5 s de bonus; sin avisos de llegada repetidos
#  - «Seguir» retoma la misión en curso; el regalo de la casa solo puntúa una vez
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'misionesnav.js'),encoding='utf8').read().strip('\n')
A,Z='// ================= Misiones de Navidad: rutas y arreglos','// ---------- fin de misionesnav.js'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:]
        open(f,'w',encoding='utf8',newline='').write(s);print('actualizado misionesnav',f);continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:90]);s=s.replace(a,b)
    # módulo
    r("function lucesInicio(m){",JS+"\nfunction lucesInicio(m){")
    # GPS
    r("function gpsCalcular(x,y,tx,ty){","function gpsCalcular(x,y,tx,ty){if(mnvCoche()){const rl=LUZ.on&&mnvLuces(x,y,tx,ty)||mnvLarga(x,y,tx,ty);if(rl)return rl}")
    r("const pts=gpsCalcular(P.x,P.y,d[1],d[2]);if(!pts||pts.length<2){mostrar('No encuentro","const pts=mnvRuta(P.x,P.y,d[1],d[2]);if(!pts||pts.length<2){mostrar('No encuentro")
    r(" const extremos=[];\n"," const extremos=[];\n const tapado=(i,j)=>{const n=Math.ceil(Math.hypot(X[j]-X[i],Y[j]-Y[i])/.025);for(let q=1;q<n;q++){const t=_cellG(X[i]+(X[j]-X[i])*q/n,Y[i]+(Y[j]-Y[i])*q/n).t;if(t===3||t===0)return 30}return 1};   // edit_misionesnav.py\n")
    r("arista(i,best,bd+.005)","arista(i,best,(bd+.005)*tapado(i,best))")
    r("arista(i,best,bd*1.5)","arista(i,best,bd*1.5*tapado(i,best))")
    # Praza de España: arcos en el sentido de la rotonda, desde donde entras
    r("a0=Math.atan2(P.y-C[1],P.x-C[0]);for(let k=0;k<3;k++){const a=a0+.7+k*2.094,","a0=mnvEntrada(C);for(let k=0;k<3;k++){const a=a0-.6-k*1.3,")
    r("L.push(luzArco(['Praza de España',x,y,-Math.sin(a),Math.cos(a)]))","L.push(luzArco(['Praza de España',x,y,Math.sin(a),-Math.cos(a)]))")
    r("Ahora enciende los muñecos de nieve de Príncipe","Ahora enciende los muñecos de nieve de Praza de España")
    # en el encendido no te traga el túnel de la plaza
    r(" if(!P.tun){if(P.v<.05)return false;"," if(!P.tun){if(P.v<.05||(REP.on&&LUZ.on))return false;")
    # Seguir
    r("REP.guardado=false}repSiguiente()}","REP.guardado=false}if(REP.red&&!REP.heli)mnvSeguir();else repSiguiente()}")
    # avisos y golpes: el juego ya anuncia cada llegada; chocar resta 5 s de bonus (antes quitaba el regalo, pero se entregaba igual)
    r("mostrar('🏁 Has llegado a '+GPS.dest[0]);gpsParar();return}","if(!REP.on)mostrar('🏁 Has llegado a '+GPS.dest[0]);gpsParar();return}")
    r("if(REP.carga>0){REP.carga--;repPila();repPop('💥 -1 🎁','aviso')}","if(REP.fase==='entregar'&&REP.dest&&!LUZ.on&&REP.t>0){REP.t=Math.max(0,REP.t-5);repPop('💥 -5 s de bonus','aviso')}")
    # casa: los 150 puntos del regalo, una vez por casa
    r("REP.pts+=150;repPop('🎁 ¡Regalo bajo el árbol! +150','gran');","if(!C.pag){C.pag=true;REP.pts+=150;repPop('🎁 ¡Regalo bajo el árbol! +150','gran')}else repPop('🎁 ¡Regalo bajo el árbol!','gran');")
    r("Object.assign(CASM,{on:true,fase:'ir',d,","Object.assign(CASM,{on:true,fase:'ir',pag:false,d,")
    open(f,'w',encoding='utf8',newline='').write(s);print('ok misionesnav',f)
