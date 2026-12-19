# Peatones repartidos (lee peadispersa.js). Las siete páginas; va al final de todo, después de edit_peatonesvivos.py.
# Se puede repetir: si ya está, solo se cambia el bloque entre "// ---------- Peatones repartidos (peadispersa.js)"
# y "// ---------- fin de peadispersa.js".
#  - menos peatones: en el ordenador 64 de base (antes 96) y x1,5 en el centro y los barrios (antes x2,2); en el móvil 40 (antes 60) y x1,4
#  - al colocarlos, tramo de acera según su longitud y más separados de los demás (~20 m en vez de ~12 m)
#  - los que tienen demasiada gente alrededor o rebotan una y otra vez en el mismo bordillo se llevan a otra acera (sin que se vea)
#  - charlas en la acera la mitad de a menudo y esperas en rojo de 10 s como mucho (antes 16)
# ?pdisp=0 o window.__PD_OFF=true lo quitan (el número de peatones se queda en el nuevo); estado en window.__PD
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'peadispersa.js'),encoding='utf8').read().rstrip('\n')+'\n'
A='// ---------- Peatones repartidos (peadispersa.js)';B='// ---------- fin de peadispersa.js\n'
HOOKS=[
 ("function crearPeatones(){const N0=window.LITE?14:matchMedia('(pointer:coarse)').matches?60:96,N=Math.round(N0*(window.LITE||matchMedia('(pointer:coarse)').matches?1.7:2.2));",
  "function crearPeatones(){const N0=window.LITE?14:matchMedia('(pointer:coarse)').matches?40:64,N=Math.round(N0*(window.LITE?1.7:matchMedia('(pointer:coarse)').matches?1.4:1.5));",True),
 ("function crearPeatones(){const N=window.LITE?14:matchMedia('(pointer:coarse)').matches?60:96;",
  "function crearPeatones(){const N=window.LITE?14:matchMedia('(pointer:coarse)').matches?40:64;",True),
 ("const grupo=o.g?TRAF:PEA,sep=o.g?1:.18;for(let k=0;k<16;k++){const r=(o.g&&lista===CERCA&&CERCA_WT>0)?rutaPeso():lista[Math.floor(Math.random()*lista.length)];",
  "const grupo=o.g?TRAF:PEA,sep=o.g?1:(pdOn()?.3:.18);for(let k=0;k<16;k++){const r=(o.g&&lista===CERCA&&CERCA_WT>0)?rutaPeso():(!o.g&&pdOn()?pdRuta(lista):lista[Math.floor(Math.random()*lista.length)]);",False),
 ("pvPre(dt);\n for(let i=0;i<PEA.length;i++){const q=PEA[i];",
  "pvPre(dt);pdTick(dt);\n for(let i=0;i<PEA.length;i++){const q=PEA[i];",False),
 ("else{q.cruza=false;q.dir=-q.dir;q.s+=q.dir*.02;q.mal=(q.mal||0)+.25;if(q.mal<=1.5)",
  "else{q.cruza=false;q.dir=-q.dir;q.s+=q.dir*.02;q.mal=(q.mal||0)+.25;pdRebote(q);if(q.mal<=1.5)",False),
 ("if(Math.random()<.2){const t=5+Math.random()*8;q.charla=o.charla=t;",
  "if(Math.random()<(pdOn()?.1:.2)){const t=5+Math.random()*8;q.charla=o.charla=t;",False),
 ("if(q.espera<16&&pvRojo(q))",
  "if(q.espera<(pdOn()?10:16)&&pvRojo(q))",False),
]
for f in FILES:
    s=open(f,encoding='utf8').read()
    if A in s:
        i=s.index(A);j=s.index(B,i)+len(B);s=s[:i]+JS+s[j:]
    else:
        assert s.count('function subePaso(){')==1,(f,'subePaso')
        s=s.replace('function subePaso(){',JS+'function subePaso(){')
    n=0
    for a,b,opc in HOOKS:
        if b in s:n+=opc;continue
        if opc and s.count(a)==0:continue
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b);n+=opc
    assert n==1,(f,'crearPeatones',n)
    open(f,'w',encoding='utf8').write(s);print('ok peatones repartidos',f)
