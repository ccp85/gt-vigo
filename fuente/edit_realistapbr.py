#!/usr/bin/env python3
"""Mete realista.js y sus enganches en las páginas WebGPU. Repetible: cambia el bloque del módulo y pone solo los enganches que falten.
uso (desde la raíz): python3 fuente/edit_realistapbr.py [index.html gpu.html]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/realista.js',encoding='utf8').read()
INI,FIN='// ---------- Modo realista (realista.js)','// ---------- fin de realista.js\n'
# enganches de la primera versión (solo la plaza) que esta sustituye: (viejo, original)
VIEJOS=[("const rlF=RL.on?rlFr(m,uvF.x,pl,fcol.a.greaterThan(2.5),gla):null,sill=rlF?rlF.c:GT.hF(","const sill=GT.hF("),
 (",liso=rlF?rlF.c:GT.hF(floor(W.mul(240))).mul(.05).add(.97);",",liso=GT.hF(floor(W.mul(240))).mul(.05).add(.97);"),
 ("sinF=rlF?uCol.mul(smp.rgb).mul(rlF.c):uCol.mul(smp.rgb);","sinF=uCol.mul(smp.rgb);"),
 ("m.roughnessNode=mix(rlF?rlF.r:.82,rlF?.07:.12,gla);","m.roughnessNode=mix(.82,.12,gla);"),
 (" if(RL.on&&(tipo==='asf'||(tipo==='mo'&&m.name==='tierra')))m.userData.gpuRough=tipo==='asf'?rlSuelo(m,'asfalto',4.2,.9):rlSuelo(m,'losa',3,.9,.55);\n if(RL.on&&tipo==='mo'&&m.name==='tierra'){const pk=m.customProgramCacheKey.bind(m);m.customProgramCacheKey=()=>pk()+'|rl'}\n","")]
P=[("if(tipo==='fv'){const sm=","if(tipo==='fv'){if(rlFachada(m,uvF,uLuz))return;const sm="),
 ("GT.cadena(m,b=>b.mul(ao));m.emissiveNode=GT.ventanaCol(","GT.cadena(m,b=>b.mul(ao));if(RL.on)rlRev(m,uvF);m.emissiveNode=GT.ventanaCol("),
 (";let smp=texture(map,at).grad(dx,dy);",";if(RL.on){rlVivienda(m,k,{u:uvF.x,pl,fcol,bay,fl,sd,var_,fila,cu,at,dx,dy,uLuz});return}let smp=texture(map,at).grad(dx,dy);"),
 (" if(tipo==='asf'){"," if(RL.on&&tipo==='mo')rlMo(m,k);\n if(RL.on&&tipo==='asf')m.userData.gpuRough=rlSuelo(m,'asfalto',4.2,.9);\n if(tipo==='asf'){"),
 ("  m.roughnessNode=mix(.92,.62,uGWet)}","  if(RL.on)rlCesped(m);m.roughnessNode=mix(.92,.62,uGWet)}"),
 ("const nor=c.mul(mix(1,mix(grava.mul(junta),teja,roj),fine.mul(.9).add(.1)));","const nor=RL.on?rlTeja(c,roj,a,bb):c.mul(mix(1,mix(grava.mul(junta),teja,roj),fine.mul(.9).add(.1)));"),
 ("new THREE.MeshStandardMaterial({map:psolGranito(),roughness:.85,polygonOffset","RL.on?rlLosas():new THREE.MeshStandardMaterial({map:psolGranito(),roughness:.85,polygonOffset"),
 ("try{cieloFisLuz(el,day)}catch(e){}","try{cieloFisLuz(el,day)}catch(e){}rlLuz(el,day,dusk);"),
 (" // rayos de sol: solo con brétema o atardecer dorado, con el sol bajo y por delante de la cámara\n"," rlGrado(U,b,nf,du,oro);\n // rayos de sol: solo con brétema o atardecer dorado, con el sol bajo y por delante de la cámara\n"),
 ("U.uBk.value=window.__DOF_OFF||cab?0:","U.uBk.value=window.__DOF_OFF||cab||RL.on?0:"),
 ("const LUZE={k:0,i:.5,t:0};","const LUZE={k:0,i:RL.on?.95:.5,t:0};"),
 ("n.m.visible=zf>.02;","n.m.visible=zf>.02&&!(RL.on&&driving);"),
 ("LONA=new THREE.MeshStandardMaterial({color:0xf4f4f0,roughness:.7}),ROJO=new THREE.MeshStandardMaterial({color:0xb3202a","LONA=new THREE.MeshStandardMaterial({color:RL.on?0xc4c0b6:0xf4f4f0,roughness:.85}),ROJO=new THREE.MeshStandardMaterial({color:RL.on?0x7a1a20:0xb3202a"),
 # interruptor en el menú 🎨
 ("+'<i>Al cambiarla se recarga el juego</i>';","+(window.__RL&&!window.LITE?'<button data-r=\"1\"'+(__RL.on?' class=\"on\" aria-pressed=\"true\"':' aria-pressed=\"false\"')+'><span>Realista: '+(__RL.on?'sí':'no')+'</span><small>Texturas de foto y luz natural. Pulsa para '+(__RL.on?'quitarlo':'ponerlo')+'</small></button>':'')+'<i>Al cambiarla se recarga el juego</i>';"),
 ("ev.stopPropagation();const c=ev.target.closest('[data-c]');","ev.stopPropagation();if(ev.target.closest('[data-r]')){try{localStorage.setItem('gtvigo_realista',__RL.on?'0':'1');const g=window.__estadoJuego&&window.__estadoJuego();if(g&&g.driving&&isFinite(g.x)&&isFinite(g.y))sessionStorage.setItem('gtvigo_volver',JSON.stringify({x:g.x,y:g.y,a:g.a,t:Date.now()}))}catch(e){}location.replace(location.pathname+location.search.replace(/([?&])realista=[01](?=&|$)/g,'$1').replace(/[?&]{2,}/g,'&').replace(/[?&]+$/,'').replace(/^&/,'?')+location.hash);return}const c=ev.target.closest('[data-c]');")]
for f in sys.argv[1:] or ['index.html','gpu.html']:
    s=open(f,encoding='utf8').read();n=0;ya=INI in s
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+s[j:]
    for v,o in VIEJOS:s=s.replace(v,o)
    for a,b in P:
        if b in s:continue
        if ya and s.count(a)!=1:print('  enganche cambiado por otro script, se deja:',a[:60]);continue
        assert s.count(a)==1,(f,s.count(a),a[:100]);s=s.replace(a,b);n+=1
    a="function gpuFx(tipo,m,k){try{";assert s.count(a)==1;s=s.replace(a,JS+a)
    open(f,'w',encoding='utf8').write(s);print('realista',f,'enganches nuevos:',n)
