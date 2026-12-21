#!/usr/bin/env python3
"""Mete realista.js en las páginas WebGPU. Repetible: si ya está, solo cambia el bloque del módulo. uso: python3 fuente/edit_realistapbr.py [index.html]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/realista.js',encoding='utf8').read()
INI,FIN='// ---------- Modo realista (realista.js)','// ---------- fin de realista.js\n'
for f in sys.argv[1:] or ['index.html']:
    s=open(f,encoding='utf8').read()
    if INI in s:
        i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+JS+s[j:];open(f,'w',encoding='utf8').write(s);print('actualizado',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    r("function gpuFx(tipo,m,k){try{",JS+"function gpuFx(tipo,m,k){try{")
    r("if(tipo==='fv'){const sm=","if(tipo==='fv'){if(rlFachada(m,uvF,uLuz))return;const sm=")
    # fachadas con atlas: la foto sustituye al ruido
    r("const sill=GT.hF(","const rlF=RL.on?rlFr(m,uvF.x,pl,fcol.a.greaterThan(2.5),gla):null,sill=rlF?rlF.c:GT.hF(")
    r(",liso=GT.hF(floor(W.mul(240))).mul(.05).add(.97);",",liso=rlF?rlF.c:GT.hF(floor(W.mul(240))).mul(.05).add(.97);")
    r("sinF=uCol.mul(smp.rgb);","sinF=rlF?uCol.mul(smp.rgb).mul(rlF.c):uCol.mul(smp.rgb);")
    r("m.roughnessNode=mix(.82,.12,gla);","m.roughnessNode=mix(rlF?rlF.r:.82,rlF?.07:.12,gla);")
    r(" if(tipo==='asf'){"," if(RL.on&&(tipo==='asf'||(tipo==='mo'&&m.name==='tierra')))m.userData.gpuRough=tipo==='asf'?rlSuelo(m,'asfalto',4.2,.9):rlSuelo(m,'losa',3,.9,.55);\n if(RL.on&&tipo==='mo'&&m.name==='tierra'){const pk=m.customProgramCacheKey.bind(m);m.customProgramCacheKey=()=>pk()+'|rl'}\n if(tipo==='asf'){")
    r("new THREE.MeshStandardMaterial({map:psolGranito(),roughness:.85,polygonOffset","RL.on?rlLosas():new THREE.MeshStandardMaterial({map:psolGranito(),roughness:.85,polygonOffset")
    r("try{cieloFisLuz(el,day)}catch(e){}","try{cieloFisLuz(el,day)}catch(e){}rlLuz(el,day,dusk);")
    r(" // rayos de sol: solo con brétema o atardecer dorado, con el sol bajo y por delante de la cámara\n"," rlGrado(U,b,nf,du,oro);\n // rayos de sol: solo con brétema o atardecer dorado, con el sol bajo y por delante de la cámara\n")
    r("U.uBk.value=window.__DOF_OFF||cab?0:","U.uBk.value=window.__DOF_OFF||cab||RL.on?0:")
    r("const LUZE={k:0,i:.5,t:0};","const LUZE={k:0,i:RL.on?.95:.5,t:0};")
    r("n.m.visible=zf>.02;","n.m.visible=zf>.02&&!(RL.on&&driving);")
    r("LONA=new THREE.MeshStandardMaterial({color:0xf4f4f0,roughness:.7}),ROJO=new THREE.MeshStandardMaterial({color:0xb3202a","LONA=new THREE.MeshStandardMaterial({color:RL.on?0xc4c0b6:0xf4f4f0,roughness:.85}),ROJO=new THREE.MeshStandardMaterial({color:RL.on?0x7a1a20:0xb3202a")
    open(f,'w',encoding='utf8').write(s);print('ok realista',f)
