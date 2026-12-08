# Mercedes-AMG GT como cuarto coche oficial (mercedesAMGGT.js + mercedes_of.js), en las siete páginas; va al final de la cadena.
#  - mercedesAMGGT.js es el módulo tal cual (three.js, frente en +Z, metros): aquí se le quita el import/export y se envuelve en
#    window.GTV_AMG(THREE), en un <script id="gtvAMG"> justo antes de los vehículos oficiales.
#  - mercedes_of.js va dentro de GTV_OF: lo gira al frente +X, pasa sus materiales a los roles de T y da las ruedas al menú.
#  - pantalla de inicio: cuarto modelo en la tarjeta del coche (‹ › o ▲ ▼); el selector deja de suponer tres modelos por vehículo.
#  - juego: lo conduces como los demás coches oficiales (tipo 'oficial3').
# Volver a ejecutarlo actualiza los bloques.
import sys, os, re
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
rd = lambda n: open(os.path.join(D, n), encoding='utf8').read()

src = rd('mercedesAMGGT.js')
src = src.replace("import * as THREE from 'three';\n", '')
src = re.sub(r'^export (const|function) ', r'\1 ', src, flags=re.M)
assert 'import ' not in src.split('\n', 3)[0] and '\nexport ' not in src and '</script' not in src
AMG = ('<script id="gtvAMG">\n// ===== Mercedes-AMG GT (fuente/mercedesAMGGT.js envuelto por edit_mercedes.py): window.GTV_AMG(THREE) da el constructor =====\n'
       'window.GTV_AMG=function(THREE){\n' + src.strip('\n') +
       '\nreturn{crearMercedesAMGGT,actualizarMercedesAMGGT,disposeMercedesAMGGT,MERCEDES_AMG_GT_COLORS,MERCEDES_AMG_GT_SPECS}};\n</script>\n')
AMG_RE = re.compile(r'<script id="gtvAMG">\n.*?</script>\n', re.S)
OFJS = rd('mercedes_of.js').strip('\n') + '\n// ---- fin de mercedes_of.js\n'
OF_INI = '// ---- Mercedes-AMG GT (mercedesAMGGT.js'
OF_FIN = '// ---- fin de mercedes_of.js\n'
INFO_AMG = "{n:'Mercedes-AMG GT',k:'Gran Turismo',s:[94,80,74]}"
VALIDO = "(window.GTV_OF_INFO&&Number.isInteger(%s)&&%s>=0&&%s<window.GTV_OF_INFO[k].length)"
CAMBIOS = [
    # fábrica: cuarto coche
    ("const C3=[coche,bouzas,spider],", "const C3=[coche,bouzas,spider,amg],"),
    ("{n:'Samil Spider',k:'Descapotable',s:[76,66,86]}],", "{n:'Samil Spider',k:'Descapotable',s:[76,66,86]}," + INFO_AMG + "],"),
    # lo guardado en 'gtvigo_modelos' vale si existe ese modelo (antes solo 0, 1 o 2)
    ("for(const k in MS)if([0,1,2].includes(v[k]))MS[k]=v[k]", "for(const k in MS)if(" + VALIDO % (('v[k]',) * 3) + ")MS[k]=v[k]"),
    ("for(const k in OF_SEL)if([0,1,2].includes(v[k]))OF_SEL[k]=v[k]", "for(const k in OF_SEL)if(" + VALIDO % (('v[k]',) * 3) + ")OF_SEL[k]=v[k]"),
    ("[k];return [0,1,2].includes(v)?v:0}catch(e){return 0}};", "[k];return " + VALIDO % (('v',) * 3) + "?v:0}catch(e){return 0}};"),
    # selector del menú: tantos puntos y pasos como modelos tenga cada vehículo
    ("MS[k]=(MS[k]+d+3)%3;", "const nM=INFO[k].length;MS[k]=(MS[k]+d+nM)%nM;"),
    ("' (modelo '+(i+1)+' de 3)'", "' (modelo '+(i+1)+' de '+INFO[k].length+')'"),
    ("<b><u></u><u></u><u></u></b><i role=\"button\" aria-label=\"Modelo siguiente\">›</i>';",
     "<b>'+'<u></u>'.repeat(INFO[k].length)+'</b><i role=\"button\" aria-label=\"Modelo siguiente\">›</i>';"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'window.GTV_OF=function' not in s:
        print('sin vehículos oficiales', f); continue
    # módulo del coche
    if AMG_RE.search(s): s = AMG_RE.sub(lambda _: AMG, s, count=1)
    else:
        assert s.count('<script id="gtvOficiales">') == 1, f
        s = s.replace('<script id="gtvOficiales">', AMG + '<script id="gtvOficiales">')
    # adaptador dentro de GTV_OF
    if OF_INI in s:
        a = s.index(OF_INI); b = s.index(OF_FIN) + len(OF_FIN); s = s[:a] + OFJS + s[b:]
    else:
        assert s.count('\nconst C3=[coche,bouzas,spider') == 1, f
        s = s.replace('\nconst C3=[coche,bouzas,spider', '\n' + OFJS + 'const C3=[coche,bouzas,spider', 1)
    for a, b in CAMBIOS:
        if b in s: continue
        n = s.count(a)
        if n == 0: print('  (no está en', f + '):', a[:60]); continue
        assert n == 1, (f, a, n)
        s = s.replace(a, b)
    open(f, 'w', encoding='utf8').write(s); print('ok mercedes', f)
