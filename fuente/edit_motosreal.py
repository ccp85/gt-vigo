# Motos realistas (motosreal.js + motosreal_juego.js), en las siete páginas; va al final de la cadena.
# Las seis motos oficiales (menú y juego) y las del tráfico pasan a la geometría detallada de window.GTV_MOTOS. La que conduces tiene
# ruedas, manillar, freno y piloto con movimiento; se corrige su tamaño (antes, tan larga como un coche) y se acerca la cámara.
# Repetible: si ya está, solo se cambian los dos bloques. window.__MOTOS_VIEJAS=true vuelve a las de antes.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
rd=lambda n:open(os.path.join(D,n),encoding='utf8').read().strip('\n')+'\n'
A=rd('motosreal.js');B=rd('motosreal_juego.js')
IA='// ---------- Motos realistas (motosreal.js)';FA='// ---------- fin de motosreal.js\n'
IB='// ---------- motos realistas en el juego (motosreal_juego.js)';FB='// ---------- fin de motosreal_juego.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if IA in s:
        for i,n,j in((IA,FA,A),(IB,FB,B)):
            a=s.index(i);b=s.index(n)+len(n);s=s[:a]+j+s[b:]
        open(f,'w',encoding='utf8').write(s);print('actualizado motosreal',f);continue
    def r(a,b,op=False):
        global s
        if op and not s.count(a):return
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    r('<script id="gtvOficiales">','<script id="gtvMotos">\n'+A+'</script>\n<script id="gtvOficiales">')
    r("moto:(i=0,o)=>M3[i](o)","moto:(i=0,o)=>window.GTV_MOTOS&&!window.__MOTOS_VIEJAS?window.GTV_MOTOS.grupo(THREE,T,i,{q:window.LITE?.45:1,...o}):M3[i](o)")
    r("const moto=(i=0,pil=true)=>{","const moto=(i=0,pil=true)=>{if(motoHay())return motoJuego(i,pil);",f in('gp.html','nav.html','navm.html'))
    r("// el coche del jugador toma la forma del vehículo que coge",B+"// el coche del jugador toma la forma del vehículo que coge")
    r("function mkVehiculo(tipo,col){","function mkVehiculo(tipo,col){if(tipo==='moto'&&motoHay())try{return motoTrafico(col)}catch(e){console.warn('motosreal',e)}")
    r("function vestirCoche(src,tipo){","function vestirCoche(src,tipo){src=motoBuena(src);")
    PM="const pm=new THREE.MeshStandardMaterial({color:col,roughness:.35,metalness:.15});";k=s.index("function copiaCoche(col){");a=s.index(PM,k);assert a-k<900,(f,a-k)
    s=s[:a]+PM.replace("pm=new","pm=car.userData.tipo==='moto'?pintura(col):new")+s[a+len(PM):]
    r("*.35*Math.min(1,Math.abs(P.v)*1.5):0;car.userData.lean","*.5*Math.min(1,Math.abs(P.v)*1.5):0;car.userData.lean")
    r("(MOTOC?.3:.4)+.06*sp","(MOTOC?.128:.4)+(MOTOC?.035:.06)*sp")
    r("MOTOC?.26:.34;","MOTOC?.1:.34;")
    r("MOTOC?.25:.34)+((MOTOC?.36:.46)-dist)","MOTOC?.07:.34)+((MOTOC?.165:.46)-dist)")
    r("P.x+dx*(PIE?.15:.3),gy+(PIE?.03:0),P.y+dz*(PIE?.15:.3)","P.x+dx*(PIE?.15:MOTOC?.12:.3),gy+(PIE?.03:MOTOC?.026:0),P.y+dz*(PIE?.15:MOTOC?.12:.3)")
    r("moto?[[.022,0],[-.022,0]]","moto?[[.015,0],[-.015,0]]",True)
    open(f,'w',encoding='utf8').write(s);print('ok motosreal',f)
