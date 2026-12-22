# Vitrasa de verdad (lee vitrasa.js y, en el juego, vitrasa.json). Las siete páginas; va al final de todo. Se puede repetir:
# si ya está, solo se cambia el bloque entre "// ---------- Vitrasa de verdad (vitrasa.js)" y "// ---------- fin de vitrasa.js".
#  - autobús nuevo con letrero de línea; circulan solo por sus líneas reales dentro de la ciudad, de Canido a Chapela
#  - si cambia vigo_trafico.json hay que repetir herramientas/vitrasa_hornear.py
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vitrasa.js'),encoding='utf8').read().rstrip('\n')+'\n'
A='// ---------- Vitrasa de verdad (vitrasa.js)';B='// ---------- fin de vitrasa.js\n'
ANCLA="PRIMERA.then(()=>fetch(ZONA+'_trafico.json'))"
HOOKS=[
 ("{RUTAS=j.map(r=>{const p=r.p;","{VT.n=j.length;RUTAS=j.map((r,vti)=>{const p=r.p;"),
 ("return{...r,acc,L}}).filter(r=>r.L>.04);","return{...r,_i:vti,acc,L}}).filter(r=>r.L>.04);"),
 ("  if(bus){const b=new THREE.Mesh(new THREE.BoxGeometry(.2,.05,.05),m);","  if(bus&&VT.on)g=vtBus();else if(bus){const b=new THREE.Mesh(new THREE.BoxGeometry(.2,.05,.05),m);"),
 ("for(const [r,e] of conexiones(fin[0],fin[1])){if(r===o.r)continue;","for(const [r,e] of vtCon(o,conexiones(fin[0],fin[1]))){if(r===o.r)continue;"),
 ("const cx=conexiones(fin[0],fin[1]).filter(([r])=>r!==c.r);","const cx=vtCon(c,conexiones(fin[0],fin[1])).filter(([r])=>r!==c.r);"),
 ("function recolocar(o,lista,dmin,dmax){const grupo","function recolocar(o,lista,dmin,dmax){if(o.bus&&o.g&&VT.on)return vtRecoloca(o,dmin,dmax);const grupo"),
 ("cercaT=1;rutasCerca();","cercaT=1;rutasCerca();vtCerca();"),
 ("  if(c.inact){c.inact=false;if(CERCA.length&&recolocar(","  if(c.bus&&vtFuera(c,dt))continue;\n  if(c.inact){c.inact=false;if(CERCA.length&&recolocar("),
 ("hl=c.bus?.07:c.tipo==='moto'","hl=c.bus?.078:c.tipo==='moto'"),
 ("function tvLargo(c){return c.bus?.14:","function tvLargo(c){return c.bus?.156:"),
]
for f in FILES:
    s=open(f,encoding='utf8').read()
    if A in s:
        i=s.index(A);j=s.index(B,i)+len(B);s=s[:i]+JS+s[j:]
    else:
        assert s.count(ANCLA)==1,(f,'ancla');s=s.replace(ANCLA,JS+ANCLA)
    for a,b in HOOKS:
        if b in s:continue
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s);print('ok vitrasa',f)
