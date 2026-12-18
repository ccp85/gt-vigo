import sys,os
# ================= BUCEO SIN PARPADEO Y PECES QUE NADAN COMO PECES =================
# 1) Parpadeo al bucear: la cámara decidía en qué lado de la superficie ponerse mirando su propia altura deseada
#    (nadador + 3,5 m), con un margen. A poca o media profundidad (fondo de 4-7 m) esa altura quedaba justo en la
#    superficie y, al moverte o cambiar el fondo, la cámara saltaba de arriba (cielo, ciudad) a abajo (niebla azul) y
#    vuelta: destellos. Además, con el nadador buceando la cámara se podía quedar arriba mirando a través del agua.
#    Ahora el lado lo decide el nadador: sumergido → cámara siempre bajo el agua (aunque el fondo sea poco hondo);
#    en la superficie → cámara arriba. Con margen, para que no salte, y el nadador que deja de bucear sube del todo
#    a la superficie (antes se quedaba flotando justo en el límite).
# 2) Peces serpenteantes: todo el cuerpo ondulaba como una culebra (onda corta y el doble de ancha que el pez) y, en el
#    motor clásico, la fase dependía de la posición del pez, que cambia en cada imagen: temblaban a saltos. Ahora la
#    cabeza va casi quieta y la cola bate (como una sardina), con la fase fija de cada pez, y el pez se balancea menos.
# Todas las páginas con buceo. Se puede repetir.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
R=[
 # cámara: el lado lo marca el nadador
 ("{const wy=B.WY,w=want.y;if(B.cs===undefined)B.cs=pcam.position.y<wy;if(B.cs&&w>wy+.016)B.cs=false;else if(!B.cs&&w<wy-.02)B.cs=true;"
  "const yc=pcam.position.y;if(B.cs&&yc>wy-.018)pcam.position.y=wy-.018;else if(!B.cs&&yc<wy+.014)pcam.position.y=wy+.014}   // edit_buceoflash.py v2",
  "{const wy=B.WY;if(B.cs===undefined)B.cs=P.z<sup-.015;if(B.cs&&P.z>sup-.006)B.cs=false;else if(!B.cs&&P.z<sup-.022)B.cs=true;"
  "const yc=pcam.position.y;if(B.cs&&yc>wy-.018)pcam.position.y=wy-.018;else if(!B.cs&&yc<wy+.014)pcam.position.y=wy+.014}   // edit_buceocalma.py"),
 # sin pulsar nada, el nadador sube hasta la superficie (no se queda en el límite de «buceando»)
 ("keys.alt_up?.24:(bajo?.035:0)","keys.alt_up?.24:(P.z<sup-.002?.035:0)"),
 # peces (motor clásico, GLSL)
 ("float ph=uT*13.+ip.x*53.+ip.z*31.+ip.y*17.;transformed.z+=sin(ph+position.x*2.6)*.2*smoothstep(.4,-1.5,position.x);",
  "float ph=uT*10.+float(gl_InstanceID)*2.3,cs=smoothstep(.35,-1.45,position.x);transformed.z+=sin(ph+position.x*1.3)*.11*cs*cs;"),
 # peces (motor nuevo, TSL)
 ("if(kind==='pez'){const ph=uT.mul(13).add(iph.mul(2.3));m.positionNode=positionLocal.add(vec3(0,0,sin(ph.add(positionGeometry.x.mul(2.6))).mul(.2).mul(smoothstep(.4,-1.5,positionGeometry.x))))}",
  "if(kind==='pez'){const ph=uT.mul(10).add(iph.mul(2.3)),cs=smoothstep(.35,-1.45,positionGeometry.x);m.positionNode=positionLocal.add(vec3(0,0,sin(ph.add(positionGeometry.x.mul(1.3))).mul(.11).mul(cs.mul(cs))))}"),
 # el banco gira menos de lado a lado
 ("a=hd+Math.sin(t*2.3+f.ph)*.12","a=hd+Math.sin(t*1.1+f.ph)*.05"),
]
for f in FILES:
    s=open(f,encoding='utf8').read();n=0
    for a,b in R:
        if a in s:s=s.replace(a,b);n+=1
    open(f,'w',encoding='utf8').write(s);print('buceocalma',f,n,'cambios')
