import sys,os
# ================= Navidad sin moto de agua ni búsqueda del regalo en el mar =================
# El reparto de Navidad ya no lleva la misión de la moto de agua (y, con ella, la de bucear a por el regalo perdido en la ría):
# ni la primera vez ni en las vueltas siguientes. Orden: centro, centro, skate, luces, centro, centro, alrededores, casa,
# alrededores, helicóptero y, en bucle, ruta larga, ruta larga, helicóptero, ruta larga, skate.
# La moto de agua y el buceo del mundo abierto (motos de Samil, galeones, nado libre) no se tocan.
# Las siete páginas. Se puede volver a ejecutar. Va al final, después de edit_navvallas.py.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
R=[
 ("['a',0],['a',1],['h'],['m']];\n","['a',0],['a',1],['h']];\n"),
 ("return{v:'heli',txt:'🚁 Helicóptero · chimenea'};return{v:'moto',mar:'Cangas',txt:'🌊 Moto de agua · Cangas'}}\n","return{v:'heli',txt:'🚁 Helicóptero · chimenea'}}\n"),
 ("const c=Math.floor((k-9)/5),j=(k-9)%5;if(j<2)","const c=Math.floor((k-8)/4),j=(k-8)%4;if(j<2)"),
 (" if(j===3)return{v:'coche',rad:Math.min(REP_RMAX,17+3*c),txt:'🗺️ Vigo · ruta larga'};\n const n=CAMP_MAR[(c+1)%3];return{v:'moto',mar:n,txt:'🌊 Moto de agua · '+(n==='Cíes'?'Islas Cíes':n)}}\n",
  " return{v:'coche',rad:Math.min(REP_RMAX,17+3*c),txt:'🗺️ Vigo · ruta larga'}}\n"),
 ("esSkaK=k=>k===2||(k>14&&(k-15)%6===0);","esSkaK=k=>k===2||(k>13&&(k-14)%5===0);"),
]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if all(a not in s and s.count(b)==1 for a,b in R):print('ya estaba',f);continue
    for a,b in R:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok navsinmoto',f)
