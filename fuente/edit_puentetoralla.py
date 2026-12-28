# Puente de Toralla: paso libre, barandillas y salto de cabeza al mar (puentetoralla.js), en las siete páginas; va después de
# edit_choquefijo.py (envuelve CHQ.val) y de edit_nadopro.py. Repetible: si ya está, solo cambia el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'puentetoralla.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Puente de Toralla: paso libre, barandillas y salto al mar (puentetoralla.js)'
FIN = '// ---------- fin de puentetoralla.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
        open(f, 'w', encoding='utf8').write(s); print('actualizado puentetoralla', f); continue
    r('function subePaso(){', JS + 'function subePaso(){')
    # movimiento a pie y en coche
    r(' if(tunel(dt))return;\n', ' if(tunel(dt))return;if(ptqPaso(dt))return;\n')
    r("return t!==0&&t!==4}):((x,y)=>{const t=cell(x,y).t;", "return t!==0&&t!==4}):((x,y)=>{const pq=ptqEn(x,y);if(pq!==undefined)return pq;const t=cell(x,y).t;")
    r('if(PIE&&P.v>.05&&!BUC.on&&!REP.on&&!P.tun&&!P.ferry){', 'if(PIE&&P.v>.05&&!PTQ.on&&!BUC.on&&!REP.on&&!P.tun&&!P.ferry){')
    r(' // anti-atasco: si aceleras y no avanzas', ' ptqDentro();\n // anti-atasco: si aceleras y no avanzas')
    # acción
    r("if(MODO==='pie'){let bd=1e9;if(P.ferry){objetivo=null;return null}", "if(MODO==='pie'){let bd=1e9;if(P.ferry||PTQ.sal){objetivo=null;return null}if(ptqBorde()){objetivo={k:'salto'};return 'Saltar de cabeza al mar'}")
    r("function accion(){if(!driving)return;", "function accion(){if(!driving||PTQ.sal)return;if(MODO==='pie'&&!PAL.on&&!palasCerca()&&ptqSalta())return;")
    r("MODO==='pie'?(objetivo?'Subir':'—')", "MODO==='pie'?(objetivo?objetivo.k==='salto'?'Saltar':'Subir':'—')")
    # nado: por debajo del puente se pasa
    r("cell(nx,ny).t!==0&&P.v>.03){const o=pieOK(cell(nx,ny).t)", "ptqMar(nx,ny).t!==0&&P.v>.03){const o=pieOK(ptqMar(nx,ny).t)")
    r("if(o&&pieOK(cell(o[0],o[1]).t)){nadoSale", "if(o&&pieOK(ptqMar(o[0],o[1]).t)){nadoSale")
    r("if(B.libre&&!B.W&&cell(nx,ny).t===0){}else if(cell(nx,ny).t!==0||", "if(B.libre&&!B.W&&ptqMar(nx,ny).t===0){}else if(ptqMar(nx,ny).t!==0||")
    r("const fz=B.W?B.hB(P.x,P.y)+.022:-9", "const fz=B.W?ptqFondo(B,P.x,P.y)+.022:-9")
    a = s.index('function nadoOrilla(){'); b = s.index('function updateNado(dt)', a); o = s[a:b]
    assert o.count('pieOK(cell(') == 2, f; s = s[:a] + o.replace('pieOK(cell(', 'pieOK(ptqMar(') + s[b:]
    open(f, 'w', encoding='utf8').write(s); print('ok puentetoralla', f)
