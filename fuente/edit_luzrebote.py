# Luz rebotada entre calle y fachadas y reflejos de la propia escena en charcos, escaparates, ventanas y coches (lee
# luzrebote.js). Solo index.html y gpu.html (WebGPU). Va al final de todo, después de edit_postatm.py, edit_reflejos.py,
# edit_charcos.py, edit_cubo.py y edit_realistapbr.py; se puede repetir (el módulo se reemplaza y los enganches no se duplican).
# Además, la calidad alta (posprocesado, tecla G) arranca encendida en ordenador si no la has apagado tú; si el equipo
# no llega, primero se apagan la luz rebotada y los reflejos y después la calidad alta.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','gpu.html'] if os.path.exists(f)]
MOD=open(os.path.join(D,'luzrebote.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- luz rebotada y reflejos de la escena (luzrebote.js)';FIN='// ---------- fin de luzrebote.js\n'
ANCLA='function subePaso(){'
R=[
 # calidad alta encendida de serie en ordenador (se respeta lo elegido con G)
 ("if(v!==null)POST.on=v==='1'}catch(e){}POST.on=false;\n",
  "if(v!==null)POST.on=v==='1'}catch(e){}if(window.LITE)POST.on=false;   // encendida de serie en ordenador (edit_luzrebote.py)\n"),
 # posprocesado: luz rebotada antes de la profundidad de campo
 ("POST.ao=A}   // ni pegado a la cámara (suelo rasante)\n",
  "POST.ao=A}   // ni pegado a la cámara (suelo rasante)\n  {const lz=lrbLuz(T,col,dep,vz,U);if(lz)base=lz(base);lrbPrepara(sp,T,vz)}   // luz que rebota y copia para los reflejos (luzrebote.js)\n"),
 (" try{POST.comp.render()}catch(e){postFallo(e);R.render(scene,pcam)}}\n",
  " {const n_=performance.now();lrbAntes((n_-(lrb().tA||n_))/1000,nf,pla);lrb().tA=n_}\n try{POST.comp.render();lrb().on.value=0;lrbGuarda()}catch(e){lrb().on.value=0;postFallo(e);R.render(scene,pcam)}}\n"),
 # distancia de cada punto: three.js 0.187 ya da la vuelta a la profundidad invertida; al hacerlo otra vez salía ~0 en todas partes
 # y la oclusión de los rincones y los rayos de sol no se veían
 ("window.__PROF_VZ=(d,n,f)=>R.reversedDepthBuffer?THREE.TSL.perspectiveDepthToViewZ(THREE.TSL.float(1).sub(d),n,f):",
  "window.__PROF_VZ=(d,n,f)=>R.reversedDepthBuffer?THREE.TSL.perspectiveDepthToViewZ(d,n,f):"),
 ("const cielo=T.step(.99995,dep.sample(p).r),","const cielo=R.reversedDepthBuffer?T.step(dep.sample(p).r,1e-7):T.step(.99995,dep.sample(p).r),"),
 # la profundidad de campo, que con ese fallo no se veía, queda apagada para que la imagen siga nítida (window.__DOF_ON=true antes de conducir la enciende)
 ("if(df&&df.dof){const D=","if(df&&df.dof&&window.__DOF_ON){const D="),
 # charcos y calzada mojada
 ("tope=select(uEnvOn.greaterThan(.5),float(.82),float(.6))}\n",
  "tope=select(uEnvOn.greaterThan(.5),float(.82),float(.6));\n   skyR=lrbMezcla(skyR,W,vec3(0,1,0),rd,wW.greaterThan(.05).and(length(cameraPosition.sub(W)).lessThan(4)))}   // la escena en los charcos (luzrebote.js)\n"),
 # ventanas del centro
 ("m.emissiveNode=GT.ventanaCol(celF).mul(on).mul(gla).add(skyc.mul(kf))}",
  "m.emissiveNode=GT.ventanaCol(celF).mul(on).mul(gla).add(lrbCristal(skyc,W,gla).mul(kf))}"),
 # escaparates de los bajos
 (".add(skyc.mul(.55).mul(vGl).mul(frg).mul(.28))}",
  ".add(lrbCristal(skyc.mul(.45),W,vGl).mul(vGl).mul(clamp(frg,.12,.6)))}"),
 # coches y demás cristales con reflejo
 ("const REFLEJAN=new Set();","const REFLEJAN=new Set();REFLEJAN.add=m=>{lrbCoche(m);return Set.prototype.add.call(REFLEJAN,m)};   // reflejo de la escena (luzrebote.js)"),
]
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN,a)+len(FIN);s=s[:a]+s[b:]
    assert s.count(ANCLA)==1,(f,'ancla');s=s.replace(ANCLA,MOD+ANCLA)
    n=0
    for x,y in R:
        if y in s:continue
        assert s.count(x)==1,(f,s.count(x),x[:70]);s=s.replace(x,y);n+=1
    open(f,'w',encoding='utf8').write(s);print('ok luzrebote',f,'enganches nuevos',n)
