# Gente de Navidad y aceras de verdad (gentenavidad.js): en las siete páginas; va al final, antes o después de edit_proporcion.py. Repetible.
import re, sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html']
JS = open(os.path.join(D, 'gentenavidad.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Gente de Navidad y aceras de verdad (gentenavidad.js)'
FIN = '// ---------- fin de gentenavidad.js\n'
CAM = [
 # bandas de los pasos de cebra al leer las líneas horneadas (0,5 m de ancho y 3 m de largo, a 1/55 por metro)
 ('w=dv.getUint16(o+16,true)*1e-6;o+=18;\n  const l=Math.hypot(dx,dz)||1e-9,',
  'w=dv.getUint16(o+16,true)*1e-6;o+=18;\n  const l=Math.hypot(dx,dz)||1e-9;if(w>.0089&&w<.0093&&l>.05&&l<.06)(window.__CEB_B=window.__CEB_B||[]).push([ox+ax+dx/2,oz+az+dz/2,dx/l,dz/l]);const '),
 ('const cuadros=(c,s0,a)=>{const w=gvdAncho(c,sDe(c,s0,a));',
  'const cuadros=(c,s0,a)=>{const w=gvdAncho(c,sDe(c,s0,a));(window.__CEB_L=window.__CEB_L||[]).push([gvdPt(c,s0,a,0),gvdPt(c,s0,a,w)]);'),
 # dónde pisa un peatón y por dónde cruza
 ('const peaPisa=(x,y)=>{const c=cell(x,y);return c.t===1||c.t===5||(c.t===2&&c.c)};', 'const peaPisa=(x,y)=>gnPisa(x,y);'),
 ('const c=cell(x+Math.sin(a)*q.side*q.offL,y+Math.cos(a)*q.side*q.offL);return c.t===2&&!!c.c}',
  'const px=x+Math.sin(a)*q.side*q.offL,py=y+Math.cos(a)*q.side*q.offL;return !gnAcera(px,py)&&gnCruza(q,px,py)}'),
 ('const ok=v=>{const t=cell(x+sd*(q.offL+v),y+cd*(q.offL+v)).t;return t===1||t===5};', 'const ok=v=>gnAcera(x+sd*(q.offL+v),y+cd*(q.offL+v));'),
 ('{const t=cell(x+sd*(off+ox),y+cd*(off+ox)).t;ok=t===1||t===5}', 'ok=gnAcera(x+sd*(off+ox),y+cd*(off+ox));if(!ok&&gnCruza(q,x+sd*off,y+cd*off))q.gp=1;else q.gp=0;'),
 ('if(!ok)for(let ex=0;ex<=.24;ex+=.02){const t=cell(x+sd*(off+ex),y+cd*(off+ex)).t;if(t===1||t===5){ox=ex;ok=true;break}if(t===3||t===0)break}',
  'if(!ok&&!q.gp)for(let ex=0;ex<=.24;ex+=.02){const px=x+sd*(off+ex),py=y+cd*(off+ex);if(gnAcera(px,py)){if(q.nuevo||Math.abs(ex-(q.oxs||0))<.05){ox=ex;ok=true}break}const t=cell(px,py).t;if(t===3||t===0)break}'),
 ('if(cz.c||cz.t===1||cz.t===5){q.cruza=true}', 'if(GN.on?q.gp:(cz.c||cz.t===1||cz.t===5)){q.cruza=true}'),
 ('const tc=cell(x+sd*(off+q.oxs),y+cd*(off+q.oxs)).t;if(tc!==1&&tc!==5)q.oxs=ox}', 'if(!gnAcera(x+sd*(off+q.oxs),y+cd*(off+q.oxs)))q.oxs=ox}'),
 ('q.y=y+cd*(off+q.oxs+ls_)}q.a=ang;', 'q.y=y+cd*(off+q.oxs+ls_)}gnCentra(q,dt);q.a=ang;'),
 # la gente de Navidad va en la misma reserva que los peatones
 ("PEA_G=crearGente(N,'peatones');", "PEA_G=crearGente(N+gnReserva(),'peatones');"),
 ('esc:1', 'esc:1') ,
 ('for(let i=0;i<PEA.length;i++){const q=PEA[i];\n  if(!q.r||Math.hypot(', 'for(let i=0;i<PEA.length;i++){const q=PEA[i];if(q.gn){gnMueve(q,i,dt);continue}GN.hi=!q.r||q.r.c===\'P\';\n  if(!q.r||Math.hypot('),
 ('if(i>=PEA.length*QF*DENS.p', 'if(i>=(PEA_N0||PEA.length)*QF*DENS.p'),
]
CAM = [c for c in CAM if c[0] != c[1]]
RES = 'x:1e5,y:1e5,a:0,z:0,ph:Math.random()*6,hu:0})}}'
RES2 = 'x:1e5,y:1e5,a:0,z:0,ph:Math.random()*6,hu:0})}PEA_N0=N;for(let i=0;i<GN.N;i++)PEA.push({gn:1,r:null,s:0,dir:1,v:.02+Math.random()*.014,side:1,x:1e5,y:1e5,a:0,z:0,ph:Math.random()*6,hu:0})}'
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        k = 'function subePaso(){'; assert s.count(k) == 1, f
        s = s.replace(k, JS + k)
    for x, y in CAM + [(RES, RES2)]:
        if y in s: continue
        assert s.count(x) == 1, (f, s.count(x), x)
        s = s.replace(x, y)
    # fuera las figuras de cono y bola: en su sitio, el aviso a gnDecora con los puestos y los adornos
    a = s.find('  // gente: en la explanada, alrededor de los puestos')
    if a >= 0:
        z = 'NAV.gente=N}'; b = s.index(z, a); s = s[:a] + '  gnDecora(pu,objs);/* gentenavidad.js */NAV.gente=0}' + s[b + len(z):]
    assert 'gnDecora(pu,objs);' in s, f
    open(f, 'w', encoding='utf8').write(s); print('ok gentenavidad', f)
