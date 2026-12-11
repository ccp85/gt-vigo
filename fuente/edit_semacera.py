import sys,os
# ================= SEMÁFOROS SIEMPRE EN LA ACERA (también en el juego) =================
# herramientas/semaforos_hornear.py ya los pone en la acera según vigo_mapa, pero algunas zonas (Gran Vía, centro...)
# cambian celdas del mapa al cargarse y unos pocos semáforos quedaban en la calzada o pegados a un edificio.
# Ahora, cada vez que se cargan o descargan zonas, el semáforo que no esté en acera o zona peatonal se mueve a la
# acera más cercana (hasta ~12 m) y se recalcula su altura. Va al final de la cadena, en las siete páginas.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
MARCA='/*semacera*/'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if MARCA in s: print('ya estaba',f); continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    r("function semPostesPon(vis){",
      "function semAcera(vis){"+MARCA+"const anda=(x,y)=>{const t=cell(x,y).t;return t===1||t===5};\n"
      " SEMA.list.forEach((e,i)=>{if(vis&&!vis[i])return;const s=e.s;if(anda(s[0],s[1])){e.fijo=1;return}\n"
      "  let b=null,bd=1e9;for(let a=-30;a<=30;a++)for(let c=-30;c<=30;c++){const d=a*a+c*c;if(d>900||d>=bd)continue;const x=s[0]+a*.01,y=s[1]+c*.01;if(anda(x,y)){bd=d;b=[x,y]}}\n"
      "  if(b){s[0]=b[0];s[1]=b[1];s[2]=groundMap(b[0],b[1])+.065;e.fijo=1}})}\n"
      "function semPostesPon(vis){try{semAcera(vis)}catch(e){}")
    open(f,'w',encoding='utf8').write(s); print('ok',f)
