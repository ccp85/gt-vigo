# Calles valladas en el reparto de Navidad (dic 2026; navvallas.js). Va al final de todo, en las siete páginas, después de
# edit_mundofluido.py; se puede repetir. ?navvallas=0 lo quita para comparar.
# 1) Las calles de la línea azul, cerradas por los lados con vallas hinchables; las bocacalles también.
# 2) Contra las vallas (o una fachada) la carroza rebota y vuelve a la ruta; el golpe de chapa se cambia por un muelle.
# 3) Dentro del pasillo no hay tráfico, se corre igual en toda la calzada y no se entra en el túnel de la Praza de España.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'navvallas.js'),encoding='utf8').read().strip('\n')
A,Z='// ---------- Calles valladas del reparto de Navidad ·','// ---------- fin de navvallas.js'
R=[
 ("function golpe(){","function golpe(){if(nvaGolpe())return;"),
 ("(RR&&REP.cerrado&&!repLibre(x,y))});","(RR&&(NVA.on?nvaFuera(x,y):REP.cerrado&&!repLibre(x,y)))});"),
 (" const n=normalAt(P.x+dx_,P.y+dy_,P.a);"," const NV_=RR&&nvaCoche();if(NV_){nvaEmpuja(dt);dx_+=NVA.vx*dt;dy_+=NVA.vy*dt}\n const n=normalAt(P.x+dx_,P.y+dy_,P.a);"),
 (" if(!n){P.x+=dx_;P.y+=dy_}\n else{const vn="," if(!n){P.x+=dx_;P.y+=dy_}\n else if(NV_)nvaRebota(n,dx_,dy_,Math.max(dt,1e-4));\n else{const vn="),
 ("Math.min(road?1.05:.6,LIM","Math.min(road||NVA.on?1.05:.6,LIM"),
 ("(REP.on&&LUZ.on))return false;const fx","(REP.on&&(LUZ.on||NVA.on)))return false;const fx"),
 ("for(let i=0;i<ns;i++)updateCar(d0/ns);","for(let i=0;i<ns;i++)updateCar(d0/ns);nvaTick(d0);"),
 ("if(NVF.ok||!PCA.rep)return;NVF.ok=true;","if(NVF.ok||!PCA.rep)return;NVF.ok=true;try{nvaCrea()}catch(e){console.warn('vallas',e)}"),
 ("function apnChoca(){","function apnChoca(){if(NVA.on)return;"),
 ("REP.rad=0;REP.muro=null;if(!REP.on)return;","REP.rad=0;REP.muro=null;nvaQuita();if(!REP.on)return;"),
]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:];q='actualizado'
    else:
        for a,b in R:
            assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
        a='// ---------- Mundo abierto fluido ·';assert s.count(a)==1,(f,'ancla');s=s.replace(a,JS+'\n'+a);q='ok'
    open(f,'w',encoding='utf8',newline='').write(s);print(q,'navvallas',f)
