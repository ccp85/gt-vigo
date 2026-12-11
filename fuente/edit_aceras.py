import sys,os
# ================= PEATONES SOLO POR ACERAS Y PASOS DE CEBRA =================
# - Un peatón solo puede estar en la acera, en zona peatonal o en un paso de cebra (peaPisa). Antes, mientras "cruzaba",
#   cualquier celda de calzada valía, así que acababan andando por la carretera. Ahora, si el siguiente paso cae en la
#   calzada sin paso de cebra, vuelve a donde estaba y se da la vuelta (si se atasca, se recoloca en otra acera).
# - Al cruzar por el paso de cebra va justo por la línea del paso (sin el desvío lateral que lo sacaba de las rayas).
# - Altura: de las superficies que hay bajo el peatón coge la más alta que no sea un puente (antes podía coger una
#   capa de debajo y quedaba hundido bajo el asfalto o la acera), y siempre un pelo por encima de la del mapa.
# Va al final de la cadena, en las siete páginas.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
MARCA='/*edit_aceras*/'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if MARCA in s: print('ya estaba',f); continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    # altura: la superficie más alta bajo el peatón que no sea un puente (nunca por debajo de la calzada)
    r("if(h.length<2)return groundY(x,y);const m=groundMap(x,y);let b=null,bd=1e9;for(const k of h){const z=oriSuelo(k,x,y),d=Math.abs(z-m);if(d<bd){bd=d;b=z}}return b}",
      "if(!h.length)return groundY(x,y);const m=groundMap(x,y);let b=null,bd=1e9,alto=-1e9;for(const k of h){const z=oriSuelo(k,x,y),d=Math.abs(z-m);if(d<bd){bd=d;b=z}if(z<=m+.06&&z>alto)alto=z}"+MARCA+"return alto>-1e9?Math.max(alto,b):b}")
    # cruzando: justo por la línea del paso de cebra
    r("q.oxs=(q.oxs??ox)+(ox-(q.oxs??ox))*Math.min(1,dt*4);q.ox=ox;",
      "if(q.cruza){ox=0;q.oxs=0}q.oxs=(q.oxs??ox)+(ox-(q.oxs??ox))*Math.min(1,dt*4);q.ox=ox;")
    # nunca en la calzada fuera del paso de cebra: vuelve atrás y se da la vuelta
    r("if(!peaPisa(q.x,q.y)&&!(q.cruza&&cell(q.x,q.y).t===2)){q.r=null;q.x=1e5;PEA_G.hide(i);continue}}",
      "if(!peaPisa(q.x,q.y)){if(q.vx!=null&&!q.nuevo&&(q.mal||0)<1.5){q.x=q.vx;q.y=q.vy;q.dir=-q.dir;q.s+=q.dir*.02;q.mal=(q.mal||0)+.25;q.cruza=false;ang=q.va}"
      "else{q.r=null;q.x=1e5;q.vx=null;PEA_G.hide(i);continue}}}q.vx=q.x;q.vy=q.y;q.va=ang;")
    r("q.ex=q.ey=0;q.caido=0;q.esq=0;q.tilt=0;q.nuevo=true}",
      "q.ex=q.ey=0;q.caido=0;q.esq=0;q.tilt=0;q.nuevo=true;q.vx=null}")
    open(f,'w',encoding='utf8').write(s); print('ok',f)
