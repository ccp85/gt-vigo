# Sonido de la Senda do Lagares (sonsenda.js): río, cascadas, pájaros por tramos y carrizo. En index, indexm, webgl y gpu, al final de la cadena (usa sonidoreal.js,
# lagares.js, sendafotos.js y xunqueira.js). Además, junto a la senda el río deja de sonar a playa (ssdMar), la ciudad baja (ssdRib) y en bici se calla la radio (ssdBici). Repetible. ?sonsenda=0 compara.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'sonsenda.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Sonido de la Senda do Lagares (sonsenda.js) ----------';FIN='// ---------- fin de sonsenda.js\n'
CAMBIOS=[("srAmb('olas',PVI.mar(Math.min(1,mar*1.5))*1.15*f","srAmb('olas',ssdMar()*PVI.mar(Math.min(1,mar*1.5))*1.15*f"),
 ("srAmb('ciudad',SR.urb*","srAmb('ciudad',ssdRib()*SR.urb*"),("srAmb('trafico',(SR.urb*","srAmb('trafico',ssdRib()*(SR.urb*"),
 ("play=RADIO.on&&driving&&MODO!=='pie'","play=RADIO.on&&!ssdBici()&&driving&&MODO!=='pie'"),
 ("SR.ver=Math.max(0,1-SR.urb*1.7-mar*.8)","SR.ver=Math.max(0,1-SR.urb*1.7-mar*ssdMar()*.8)"),
 ("if((mar>.12||cg<3)&&!night&&llu<.6&&!P.tun){","if((mar*ssdMar()>.12||cg<3&&ssdMar()>.5)&&!night&&llu<.6&&!P.tun){")]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    for a,b in CAMBIOS:
        if b in s:continue
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count('function subePaso(){')==1,f;s=s.replace('function subePaso(){',JS+'function subePaso(){')
    open(f,'w',encoding='utf8',newline='').write(s);print('ok sonsenda',f)
