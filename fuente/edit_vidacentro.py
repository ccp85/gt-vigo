# Vida en las calles del centro (lee vidacentro.js). Va al final de todo, en las cuatro páginas del mundo abierto
# (index, indexm, webgl y gpu).
#  - Peatones: un 70 % más en la reserva; fuera del centro salen los mismos que antes y en el centro salen todos y,
#    además, más cerca del jugador (radio 2,5 en vehículo y 1,7 a pie en vez de 4,2), así que la acera se ve llena.
#  - Terrazas de bar y bancos de las calles peatonales a escala real (antes eran de juguete: mesas de 30 cm y sillas de
#    27 cm junto a gente de 1,78 m): mesa redonda de 70 cm a 75 cm de alto con pie, sillas con respaldo y patas,
#    sombrilla de 2,3 m; bancos de 1,8 m con respaldo. Las mesas se separan más y piden aceras algo más anchas.
#  - Gente sentada en las sillas de las terrazas (antebrazos en la mesa) y en los bancos (manos en las piernas).
#  - Corrillos de 2 a 4 personas charlando de pie en las calles peatonales anchas y gente esperando en las paradas de bus,
#    que gesticula y se gira un poco al hablar.
#  - Todo según la hora y el tiempo (terrazas llenas a mediodía y al caer la tarde, vacías de madrugada; con lluvia se
#    vacían). Se dibuja con instancias y solo lo cercano. En calidad Baja del móvil no hay gente sentada ni corrillos.
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vidacentro.js'),encoding='utf8').read()
for f in FILES:
    s=open(f,encoding='utf8').read()
    if '(edit_vidacentro.py)' in s:print('ya estaba',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:100]); s=s.replace(a,b)
    # código nuevo al principio del módulo principal (antes de que se use)
    r("<script type=\"module\">\nconst ZONA='vigo'","<script type=\"module\">\n"+JS+"const ZONA='vigo'")
    # ---- peatones: más en la reserva; fuera del centro, los mismos que antes
    r("function crearPeatones(){const N=window.LITE?14:matchMedia('(pointer:coarse)').matches?60:96;",
      "function crearPeatones(){const N0=window.LITE?14:matchMedia('(pointer:coarse)').matches?60:96,N=Math.round(N0*1.7);window.__VC.fo=N0/N;   // más gente para el centro (edit_vidacentro.py)\n")
    r("if(i>=PEA.length*QF*DENS.p){","if(i>=PEA.length*QF*DENS.p*(window.__VC.en?1:window.__VC.fo)){")
    r("F.Rp=4.2;return}","F.Rp=vcRp(4.2);return}")
    r("F.Rp=Math.min(3.6,F.R)}","F.Rp=vcRp(Math.min(3.6,F.R))}")
    r("function updatePeatones(dt){","function updatePeatones(dt){vcTick(dt);")
    r("function lluviaTick(dt,on){","function lluviaTick(dt,on){window.__VCR=on;")
    # ---- terrazas y bancos a escala real (U = un metro)
    r("const GEO={poste:","const U=window.VCU||.0202,VC=window.__VC,hsh=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};let nS=0;\n"
      " const mg_=(...gs)=>mergeGeometries(gs.map(g=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');return g}));\n"
      " const GEO={poste:")
    r("banco:new THREE.BoxGeometry(.022,.0016,.006),resp:new THREE.BoxGeometry(.022,.005,.0012),pata:new THREE.BoxGeometry(.0012,.004,.005),",
      "banco:new THREE.BoxGeometry(1.8*U,.05*U,.45*U),resp:new THREE.BoxGeometry(1.8*U,.36*U,.04*U),pata:new THREE.BoxGeometry(.07*U,.42*U,.45*U),")
    i=s.index("mesa:new THREE.CylinderGeometry(.0045,.0045,.0007,10)");j=s.index("toldo:new THREE.ConeGeometry(.017,.006,8),",i)+len("toldo:new THREE.ConeGeometry(.017,.006,8),")
    assert j-i<260,(f,j-i)
    s=s[:i]+("mesa:mg_(new THREE.CylinderGeometry(.35*U,.35*U,.03*U,14).translate(0,.735*U,0),new THREE.CylinderGeometry(.025*U,.025*U,.72*U,5).translate(0,.36*U,0),new THREE.CylinderGeometry(.2*U,.22*U,.02*U,8).translate(0,.01*U,0)),\n"
      "  silla:mg_(new THREE.BoxGeometry(.42*U,.03*U,.42*U).translate(0,.425*U,0),new THREE.BoxGeometry(.03*U,.42*U,.4*U).translate(-.195*U,.66*U,0),...[[-1,-1],[-1,1],[1,-1],[1,1]].map(([a,b])=>new THREE.BoxGeometry(.025*U,.41*U,.025*U).translate(a*.18*U,.205*U,b*.18*U))),   // mira a +x, respaldo detrás\n"
      "  palo:new THREE.CylinderGeometry(.02*U,.02*U,2.3*U,5),toldo:new THREE.ConeGeometry(1.3*U,.35*U,8),")+s[j:]
    # bancos: asiento, respaldo hacia la fachada, dos patas; y una o dos personas sentadas
    r("if(bz!=null&&w_>.04&&libre(bx_,by_)){add(GEO.banco,MAD,bx_,bz+.0045,by_,ang);add(GEO.resp,MAD,bx_+nx*sd*.003,bz+.007,by_+ny*sd*.003,ang);\n      for(const s_ of[-.009,.009])add(GEO.pata,FUN,bx_+tx*s_,bz+.002,by_+ty*s_,ang);nB++}}",
      "if(bz!=null&&w_>.04&&libre(bx_,by_)){add(GEO.banco,MAD,bx_,bz+.42*U,by_,ang);add(GEO.resp,MAD,bx_+nx*sd*.205*U,bz+.66*U,by_+ny*sd*.205*U,ang);\n"
      "      for(const s_ of[-.75*U,.75*U])add(GEO.pata,FUN,bx_+tx*s_,bz+.21*U,by_+ty*s_,ang);\n"
      "      for(const o of[-.45*U,.45*U]){const px=bx_+tx*o,py=by_+ty*o;VC.asientos.push({x:px,y:py,z:bz,a:Math.atan2(sd*ny,-sd*nx),mesa:0,id:nS++,u:hsh(px,py)})}nB++}}   // gente sentada (edit_vidacentro.py)")
    # terrazas: mesas más separadas y algo más lejos de la fachada; sillas con respaldo mirando a la mesa y gente sentada
    r("if(w_>.045){const n_=LT?1:2+((rn()*2)|0);","if(w_>.056){const n_=LT?1:2+((rn()*2)|0);")
    r("const off=(m-(n_-1)/2)*.022,mx=x+nx*sd*(w_-.022)+tx*off,my=y+ny*sd*(w_-.022)+ty*off,",
      "const off=(m-(n_-1)/2)*.044,mx=x+nx*sd*(w_-.021)+tx*off,my=y+ny*sd*(w_-.021)+ty*off,")
    r("add(GEO.pie,SIL,mx,mz+.0028,my);add(GEO.mesa,MES,mx,mz+.0058,my);","add(GEO.mesa,MES,mx,mz,my);")
    r("for(let c=0;c<4;c++){const a=c*Math.PI/2+.4;add(GEO.silla,SIL,mx+Math.cos(a)*.0068,mz+.0028,my+Math.sin(a)*.0068,a)}",
      "for(let c=0;c<4;c++){const a=c*Math.PI/2+.4,sx=mx+Math.cos(a)*.55*U,sy=my+Math.sin(a)*.55*U;if(!libre(sx,sy))continue;add(GEO.silla,SIL,sx,mz,sy,Math.PI-a);\n"
      "       VC.asientos.push({x:sx,y:sy,z:mz,a:Math.PI-a,mesa:1,id:nS++,u:hsh(sx,sy)})}   // gente sentada (edit_vidacentro.py)\n      ")
    r("add(GEO.palo,MES,mx,mz+.013,my);add(GEO.toldo,TOL[(nT+m)%TOL.length],mx,mz+.0265,my)",
      "add(GEO.palo,MES,mx,mz+1.15*U,my);add(GEO.toldo,TOL[(nT+m)%TOL.length],mx,mz+2.2*U,my)")
    # corrillos de pie en las peatonales anchas
    r("add(mg,VER,cx-tx*.008,cz+.011,cy-ty*.008);nJ++}}",
      "add(mg,VER,cx-tx*.008,cz+.011,cy-ty*.008);nJ++}}\n"
      "    if(k%17===8&&W>.1){const sd=(k%2)?1:-1,w_=sd>0?wa:wb,cx=x+nx*sd*w_*.3,cy=y+ny*sd*w_*.3,n_=2+(((x*53+y*29)|0)%3+3)%3,m_=[];   // corrillo charlando (edit_vidacentro.py)\n"
      "     for(let j=0;j<n_;j++){const f_=j*6.283/n_+hsh(y,x)*3,px=cx+Math.cos(f_)*.55*U,py=cy+Math.sin(f_)*.55*U;if(gy(px,py)!=null&&libre(px,py))m_.push({x:px,y:py,a:Math.PI-f_,ph:j*2.1+x*7})}\n"
      "     if(m_.length>1)VC.corros.push({x:cx,y:cy,m:m_,bus:0,u:hsh(cx,cy)})}")
    open(f,'w',encoding='utf8').write(s);print('ok vida centro',f)
