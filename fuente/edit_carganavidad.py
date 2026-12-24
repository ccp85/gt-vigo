# Pantalla de carga del minijuego de Navidad (las siete páginas; va después de edit_pantallacarga.py y edit_nochenavidad.py; se puede repetir).
# La primera partida abre la pantalla de pantallacarga.js con todo tapado y parado; el trineo no sale hasta que la ciudad está montada.
# Además, durante la llegada en trineo se cargan las zonas de Porta do Sol y no las del otro lado de la ría (Moaña entera, que no se usa).
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if 'REP.pcaHecha||!pcaAbre(true)' in s: print('ya estaba',f);continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:90]);s=s.replace(a,b)
    r("let esperas=0;const rp=document.getElementById('rPrep');rp.hidden=false;\n while(listas()<ZP.length&&esperas<1800){await new Promise(r=>setTimeout(r,100));esperas++;const pc=Math.round(100*listas()/Math.max(1,ZP.length));rp.querySelector('i').style.width=pc+'%';rp.querySelector('b').textContent=pc+'%'}\n rp.hidden=true;\n REP.prevCielo",
      "let esperas=0;const rp=document.getElementById('rPrep');if(REP.pcaHecha||!pcaAbre(true))rp.hidden=false;\n while(listas()<ZP.length&&esperas<1800){await new Promise(r=>setTimeout(r,100));esperas++;const pc=Math.round(100*listas()/Math.max(1,ZP.length));rp.querySelector('i').style.width=pc+'%';rp.querySelector('b').textContent=pc+'%'}\n rp.hidden=true;\n REP.prevCielo")
    r("},300)}else introInicio()}else{repSiguiente();","},300)}else if(PCA.on&&PCA.rep)PCA.intro=true;else introInicio()}else{repSiguiente();")
    r("const d0=Math.min(dt,.05);if(RACE.on){","const d0=PCA.on&&PCA.rep?1e-4:Math.min(dt,.05);if(RACE.on){")
    r("if(REP.on)repTick(d0)}","if(REP.on&&!(PCA.on&&PCA.intro))repTick(d0)}")
    r(" const x=driving?P.x:ctl.target.x,y=driving?P.y:ctl.target.z;"," const lleg=driving&&INTRO.on,x=lleg?88:driving?P.x:ctl.target.x,y=lleg?18:driving?P.y:ctl.target.z;")
    r("cerca=driving?(MODO==='heli'?(","cerca=lleg?(window.LITE&&window.GAMA_BAJA?4:9):driving?(MODO==='heli'?(")
    r("precargar('centro').catch(()=>{});if(!window.LITE","precargar('centro').catch(()=>{});if(window.SOLO_NAVIDAD)precargar('puerto').catch(()=>{delete PRE.puerto});if(!window.LITE")
    open(f,'w',encoding='utf8',newline='').write(s);print('ok carganavidad',f)
