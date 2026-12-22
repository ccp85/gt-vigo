#!/usr/bin/env python3
"""Imagen final (imagenfinal.js): TAA, nubes con volumen y color menos saturado. Solo páginas WebGPU. Repetible: si ya está, solo
cambia el bloque del módulo. Va después de edit_cielofis.py, edit_postatm.py, edit_toon.py y edit_realistapbr.py.
uso: python3 fuente/edit_imagenfinal.py [index.html gpu.html]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/imagenfinal.js',encoding='utf8').read()
INI,FIN='// ---------- Imagen final (imagenfinal.js)','// ---------- fin de imagenfinal.js\n'
PV='window.__PROF_VZ=(d,n,f)=>R.reversedDepthBuffer?THREE.TSL.perspectiveDepthToViewZ(THREE.TSL.float(1).sub(d),n,f)'
for f in sys.argv[1:] or ['index.html','gpu.html']:
    s=open(f,encoding='utf8').read()
    if INI in s:
        i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+JS+s[j:];open(f,'w',encoding='utf8').write(s);print('actualizado',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    # cielo: las nubes planas de antes solo con ?nubes=0 (o si las nuevas fallan al montarse)
    i=s.index("function gpuCieloFis(){");j=s.index("// ---------- fin de gpu_cielofis.js",i);c=s[i:j]
    a=c.index(" const cp=d.xz");b=c.index(" const m=new THREE.MeshBasicNodeMaterial",a)
    c=c[:a]+" if(IMF.nub)try{col=nvbCielo(d,col,cs,{uSun,uZen,uHor,uNight,uDusk,uCov,uSunC})}catch(e){IMF.nub=false;console.warn('nubes con volumen',e)}\n if(!IMF.nub){"+c[a:b].strip('\n')+"}\n"+c[b:]
    s=s[:i]+JS+c+s[j:]
    # la profundidad se invertía dos veces (three ya lo hace): oclusión y rayos de sol no se veían con la profundidad invertida
    r(PV,PV.replace('THREE.TSL.float(1).sub(d)','d'))
    r("const cielo=T.step(.99995,dep.sample(p).r)","const cielo=R.reversedDepthBuffer?T.step(dep.sample(p).r,.0000005):T.step(.99995,dep.sample(p).r)")
    # el desenfoque del fondo (que por lo mismo ya no se veía) queda quitado: imagen nítida; ?dof=1 lo pone
    r("if(df&&df.dof){const D=","if(df&&df.dof&&/[?&]dof=1/.test(location.search)){const D=")
    # posprocesado: escena sin multimuestreo → oclusión → TAA → desenfoque de fondo, bloom...
    r("const sp=T.pass(scene,pcam,{samples:4});","const sp=T.pass(scene,pcam,{samples:IMF.taa?0:4});")
    r("  const b=bloom(col,.32,.55,.92);\n","")
    r("  // 2) profundidad de campo solo en el fondo","  let lim=col;if(IMF.taa){const A=imfTAA(T.convertToTexture(T.vec4(base,col.a)),dep,vz);POST.taa=A;lim=A.tex;base=imfNitida(A.tex)}   // TAA (imagenfinal.js)\n  const b=bloom(lim,.32,.55,.92);\n  // 2) profundidad de campo solo en el fondo")
    r("pp.outputNode=sm&&sm.smaa?sm.smaa(gr):gr;","pp.outputNode=sm&&sm.smaa&&!IMF.taa?sm.smaa(gr):gr;")
    r(" try{POST.comp.render()}catch(e){postFallo(e);R.render(scene,pcam)}}"," if(IMF.col)U.uSat.value*=.95;\n try{if(POST.taa)POST.taa.antes(POST.foc);POST.comp.render();if(POST.taa)POST.taa.despues()}catch(e){pcam.clearViewOffset();postFallo(e);R.render(scene,pcam)}}")
    r("if(v!==null)POST.on=v==='1'}catch(e){}POST.on=false;","if(v!==null){POST.on=v==='1';POST.fijo=v==='1'}}catch(e){}if(window.LITE||/[?&]post=0/.test(location.search))POST.on=false;")
    r("n.m.visible=zf>.02&&!(RL.on&&driving);" if "n.m.visible=zf>.02&&!(RL.on&&driving);" in s else "n.m.visible=zf>.02;","n.m.visible=zf>.02&&!(driving&&("+("RL.on||" if "const RL=" in s else "")+"IMF.nub));")
    r("try{aguaReflejo()}catch(e)","try{nubesVolTick(dt)}catch(e){IMF.nub=false;NVB.uOn&&(NVB.uOn.value=0);if(!IMF.err++)console.warn('nubes con volumen',e)}imfVigila(dt);try{aguaReflejo()}catch(e)")
    open(f,'w',encoding='utf8').write(s);print('ok imagen final',f)
