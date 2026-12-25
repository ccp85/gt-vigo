# Alameda (Praza de Compostela) y Rúa do Areal (alameda.js), en las siete páginas; va al final de la cadena, después de edit_urzaizcolon.py
# (tramos AN, AS y R1 a R4) y edit_policarpofach.py (psfCrea). En el juego lee alameda.json (herramientas/alameda_hornear.py).
# Repetible: si ya está, solo cambia el bloque. ?alameda=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'alameda.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Alameda e Rúa do Areal (alameda.js)'
FIN = '// ---------- fin de alameda.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        # antes de preparar la zona: fuera el paseo de la primera maqueta y tejados con su color
        r('try{uzcPiezas(rt);uzcGaleria(rt)}', 'try{alaPiezas(rt)}catch(e){console.warn(\'alameda\',e)}try{uzcPiezas(rt);uzcGaleria(rt)}')
    # mercado de Navidad: las casetas estaban hundidas y cortaban las aceras; ahora, en las dos plazoletas de tierra, a ras del suelo
    v = "for(let x=90.2;x<93&&n_<10;x+=.22)for(const y of[15.0,15.55]){const p=[x,y];if(cell(x,y).t===3||!libre(x,y,.05)||n_>=10)continue;n_++;const g=G(p,y>15.2?Math.PI:0);"
    if v in s:
        i = s.index(v); j = s.index('\n', i); b = s[i:j]
        n = b.replace(v, "for(const[x,y,h_,s_]of[[89.585,15.364,0.1599,0],[90.63,15.201,0.1538,0],[90.77,15.178,0.1516,0],[90.91,15.158,0.1496,0],[90.63,15.549,0.1578,1],[90.77,15.521,0.1573,1],[90.91,15.493,0.157,1]]){const p=[x,y];n_++;const g=G(p,s_?Math.PI:0,h_-groundMap(x,y));").replace('const z0=groundMap(x,y);', 'const z0=h_;').replace('y>15.2', 's_')
        assert n.count('s_?') == 2 and 'z0=h_' in n, f
        s = s[:i] + n + s[j:]
    open(f, 'w', encoding='utf8').write(s); print('ok alameda', f)
