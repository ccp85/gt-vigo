# El helicóptero que coges es el mismo que pilotas y el mismo que dejas al bajar (antes el modelo y el color cambiaban al subir y al bajar).
# Uso, desde la raíz: python3 fuente/edit_helicolor.py (las cuatro del mundo abierto; se puede repetir)
import sys
PAGS=sys.argv[1:] or ['index.html','indexm.html','webgl.html','gpu.html']
R=[("function mkHeli(){return OFJ.heli(OFJ.nHeli++?Math.random()*3|0:OF_SEL.heli)}",
    "function mkHeli(i){if(i==null)i=OFJ.nHeli++?Math.random()*3|0:OF_SEL.heli;const g=OFJ.heli(i);g.userData.modelo=i;return g}   // cada helicóptero recuerda su modelo (edit_helicolor.py)"),
   ("else{const g=mkHeli();scene.add(g);APARC.push({tipo:'heli',g,x:P.x,y:P.y,a:P.a,z:P.z})}",
    "else{const g=mkHeli(OF_SEL.heli);scene.add(g);APARC.push({tipo:'heli',g,x:P.x,y:P.y,a:P.a,z:P.z})}"),
   ("if(v.tipo==='heli'){P.z=v.z;P.vz=0;HELI.posado=true}",
    "if(v.tipo==='heli'){if(v.g.userData.modelo!=null)GTV_ponModelo('heli',v.g.userData.modelo);P.z=v.z;P.vz=0;HELI.posado=true}"),
   ("u.rcola=n.userData.rcola;u.oficial=true}};",
    "u.rcola=n.userData.rcola;u.oficial=true;u.orig=null}};")]   # orig: materiales guardados por el reparto de Navidad, ya no valen
# el del Monte do Castro es siempre rojo: modelo 3 = el Cíes H-1 con la pintura roja (no sale en el menú ni al azar)
R+=[("const heli=(i=0)=>{const b=F.heli(i),f=.06,",
     "const heli=(i=0)=>{const b=F.heli(i===3?0:i),f=.06,"),
    ("  for(const o of [...b.children]){o.position.multiplyScalar(f);o.position.x+=dx;o.position.y+=dy;o.scale.multiplyScalar(f);",
     "  if(i===3)b.traverse(o=>{if(o.isMesh&&o.name==='carroceria')o.material.color.set(0xc8101c)});   // rojo (edit_helicolor.py)\n  for(const o of [...b.children]){o.position.multiplyScalar(f);o.position.x+=dx;o.position.y+=dy;o.scale.multiplyScalar(f);"),
    ("const g=mkHeli();g.visible=false;scene.add(g);APARC.push({tipo:'heli',g,x:hx,",
     "const g=mkHeli(hx===86.6?3:null);g.visible=false;scene.add(g);APARC.push({tipo:'heli',g,x:hx,")]
FU='fuente/oficiales_juego.js'   # el módulo, para que edit_oficiales.py no lo pierda
for f in PAGS+[FU]:
  s=open(f,encoding='utf8',newline='').read()
  for a,b in R:
    if s.count(b)==1: continue
    if f==FU and a not in s: continue
    assert s.count(a)==1,(f,a[:50],s.count(a));s=s.replace(a,b)
  open(f,'w',encoding='utf8',newline='').write(s);print('ok',f)
