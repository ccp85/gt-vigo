# árbol de luces de la Porta do Sol (arbolsol.js), en las siete páginas; va al final de la cadena, después de edit_santaluces.py.
# Repetible: si ya está, solo cambia el bloque. ?arbolsol=0 vuelve al árbol anterior.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'arbolsol.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- árbol de luces de la Porta do Sol (arbolsol.js)'
FIN = '// ---------- fin de arbolsol.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        r('try{lvnCrea(objs)}', "try{aslCrea(objs)}catch(e){console.error('arbolsol',e)}try{lvnCrea(objs)}")
        r('try{lvnTick(dt)}', 'try{aslTick(dt)}catch(e){if(!window.__aslErr){window.__aslErr=1;console.error(e)}}try{lvnTick(dt)}')
        # estrella y halos de antes, y el bosque de luz, solo con ?arbolsol=0
        i = s.index('H=2.2,RB=.25;\n'); j = s.index('NAV.refl.push({x:ax,z:z0,y:ay,col:0xffe2a0', i); t = s[i:j]
        a = 'for(let k=0;k<10;k++){const a=k/10*6.283,r=k%2?.05:.13;'; b = 'halo(ax,z0+H*.5,ay,0xff9ad0,1.4);'
        assert t.count(a) == 1 and t.count(b) == 1, f
        s = s[:i] + t.replace(a, 'if(ASL.off){' + a).replace(b, b + '}') + s[j:].replace('col:0xffe2a0', 'col:ASL.off?0xffe2a0:0x4a60ff', 1)
        r("for(let k=0;k<10;k++){const a=k/10*6.283+.3,p=sitio(87.45", "if(ASL.off)for(let k=0;k<10;k++){const a=k/10*6.283+.3,p=sitio(87.45")
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok arbolsol', f)
