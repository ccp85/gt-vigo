import sys,os
# ================= La bici en el mundo abierto (bicimundo.js) =================
# Bicis aparcadas que se cogen y se dejan, y la Senda do Lagares firme a pie y en bici. Las cuatro páginas del mundo abierto, detrás de
# sendafotos.js (usa lagares.js y lagaresbici.js). Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'bicimundo.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- La bici en el mundo abierto (bicimundo.js) ----------';FIN='// ---------- fin de bicimundo.js\n';Q='// ---------- fin de sendafotos.js\n'
CAMBIOS=[
 # a pie por las pasarelas: ni pared ni chapuzón
 ("const blocked=MOTO?((x,y)=>{const t=cell(x,y).t;return t!==0&&t!==4}):((x,y)=>{const pq=ptqEn(x,y);","const blocked=MOTO?((x,y)=>{const t=cell(x,y).t;return t!==0&&t!==4}):((x,y)=>{if(PIE&&bcmPisa(x,y))return false;const pq=ptqEn(x,y);"),
 ("if(PIE&&P.v>.05&&!PTQ.on&&!BUC.on&&!REP.on&&!P.tun&&!P.ferry){","if(PIE&&P.v>.05&&!PTQ.on&&!BUC.on&&!REP.on&&!P.tun&&!P.ferry&&!bcmPisa(P.x,P.y)){"),
 # la cámara cercana, también en bici
 ("!(pie||MODO==='coche'||MODO==='motoc')||P.tun||P.ferry){PRO.c=null;return}","!(pie||MODO==='coche'||MODO==='motoc'||MODO==='bici')||P.tun||P.ferry){PRO.c=null;return}"),
 ("mo=!pie&&(MODO==='motoc'||car.userData.tipo==='moto')","mo=!pie&&(MODO==='motoc'||MODO==='bici'||car.userData.tipo==='moto')"),
 # la partida se guarda yendo en bici; el mando salta con RB y esprinta con el stick
 ("if(MODO!=='coche'&&MODO!=='heli'&&MODO!=='pie')return;\n  localStorage.setItem('gtvigo_partida'","if(MODO!=='coche'&&MODO!=='heli'&&MODO!=='pie'&&MODO!=='bici')return;\n  localStorage.setItem('gtvigo_partida'"),
 ("const aU=(heli||nad)&&(P_(5)||ry<-.3),aD=(heli||nad)&&(P_(4)||ry>.3);","const bci=MODO==='bici',aU=(heli||nad)&&(P_(5)||ry<-.3)||bci&&P_(5),aD=(heli||nad)&&(P_(4)||ry>.3)||bci&&(P_(10)||P_(11));"),
]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    for a,b in CAMBIOS:
        if b in s:continue
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count(Q)==1,f;s=s.replace(Q,Q+JS)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok bicimundo',f)
