# Nombre de la zona en el rótulo de calles (zonanombre.js). Uso, desde la raíz: python3 fuente/edit_zonanombre.py
# Re-ejecutable. Solo las cuatro páginas del mundo abierto (Gran Premio y Navidad siguen solo con la calle).
import os,sys
D=os.path.dirname(os.path.abspath(__file__))
JS=open(os.path.join(D,'zonanombre.js'),encoding='utf8').read().strip()+'\n'
INI='// ---------- Nombre de la zona (zonanombre.js)';FIN='// ---------- fin de zonanombre.js\n'
for p in sys.argv[1:] or ['index.html','webgl.html','gpu.html','indexm.html']:
    s=open(p,encoding='utf8',newline='').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN,a)+len(FIN);s=s[:a]+JS+s[b:];m='actualizado'
    else:
        def r(a,b):
            global s
            assert s.count(a)==1,(p,s.count(a),a[:80]);s=s.replace(a,b)
        g='// ---------- GPS: eliges destino y te marca el camino'
        r(g,JS+'\n'+g)
        r('if(driving){recortar(dt);nombreCalle(dt);',"if(driving){recortar(dt);nombreCalle(dt);try{zonaTick(dt)}catch(e){if(!window.__znErr){window.__znErr=1;console.warn('zonas',e)}}")
        r("function mostrarCalle(n){const el=","function mostrarCalle(n){if(zonaConCalle(n))return;const el=")
        r("x.trim()?x.trim()+' ':''):n));\n el.classList.add('on')","x.trim()?x.trim()+' ':''):n));if(zonaAct)zonaLinea(el,zonaAct);\n el.classList.add('on')")
        r('#calle small{',"#calle .zn{display:block;font:600 14px var(--body);opacity:.9;margin-top:4px}\n#calle small{")
        r("g.fillText(calle?('📍 '+calle).slice(0,30):'📍 Vigo',22,30)","g.fillText(('📍 '+(calle||zonaAct||'Vigo')).slice(0,30),22,30)")
        r("t:'🪧 Calle',x:'El nombre de la calle o el sitio por el que vas.'","t:'🪧 Zona y calle',x:'La zona en la que estás (barrio, playa, pueblo o ría) y, en tierra, la calle por la que vas.'")
        m='añadido'
    open(p,'w',encoding='utf8',newline='').write(s);print(m,p)
