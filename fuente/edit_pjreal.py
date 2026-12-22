# Personas reales (pjreal.js + pjmenu.html) en las siete páginas. Re-ejecutable. Va al final de todo (después de edit_realista.py,
# edit_vidacentro.py, edit_vidabarrios.py, edit_surf.py, edit_basket.py y edit_motoagua.py). Se quita con ?pj=0.
# Los modelos (carpeta gente/) salen de fuente/herramientas/gente/ (Microsoft Rocketbox, licencia MIT).
import sys,os
D=os.path.dirname(os.path.abspath(__file__));rd=lambda n:open(os.path.join(D,n),encoding='utf8').read().strip('\n')+'\n'
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
INI='// ---------- Personas reales (pjreal.js)\n';FIN='// ---------- fin de pjreal.js\n'
JS=rd('pjreal.js').replace('/*IND*/{}/*FIN*/',rd('herramientas/gente/indice.json').strip());MENU=rd('pjmenu.html')
assert JS.startswith(INI) and JS.endswith(FIN)
R=[ # (ancla, nuevo, obligatorio en todas)
 ("function mkPersona(){return mkPersonaR({})}","function mkPersona(k){return mkPersonaR({pj:k||'hero'})}",1),
 ("g.traverse(q=>{if(q.isMesh)q.castShadow=true});return g}\n// animación al andar","g.traverse(q=>{if(q.isMesh)q.castShadow=true});try{pjViste(g,pjCual(o))}catch(e){console.warn('pjreal',e)}return g}\n// animación al andar",1),
 (" const res=Math.sin(t*2.2);\n if(ud.tronco){"," if(ud.pjM)pjPaso(ud,s,c,.5*amp,.42*amp);\n const res=Math.sin(t*2.2);\n if(ud.tronco){",1),
 ("G.count=n=>{for(const m of G.all)m.count=n};\n return G}","G.count=n=>{for(const m of G.all)m.count=n};\n return pjGente(G)}",1),
 (" G.vis=on=>{for(const m of G.all)m.visible=on};\n return G}"," G.vis=on=>{for(const m of G.all)m.visible=on};\n return pjGente(G,'sent')}",0),
 ("function trajeBano(G,sem=0){","function trajeBano(G,sem=0){G.bano=1;G.sem=sem;",1),
 ("L.forEach(([m,col],i)=>{im.setMatrixAt(i,m);if(col)im.setColorAt(i,col)});im.computeBoundingSphere();root.add(im);TROZOS.push(","L.forEach(([m,col],i)=>{im.setMatrixAt(i,m);if(col)im.setColorAt(i,col)});if(/^pj_/.test(im.material.name))pjClaro(im,new THREE.Color());im.computeBoundingSphere();root.add(im);TROZOS.push(",1),
 (" const MAT=matPlaya();\n for(const ch of CH.values())"," const MAT=matPlaya();pjBanistas(GPL,MAT);\n for(const ch of CH.values())",1),
 ("VB_VER=on;const G=PEA_G,","VB_VER=on;if(!on&&PEA_G.pjCol){PEA_G.pjCol();return}const G=PEA_G,",0),
 ("function txPersona(){const p=mkPersona(),","function txPersona(){const p=mkPersona(pjAzar()),",0),
 ("p.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material&&!o.material.map","p.traverse(o=>{if(o.isMesh&&!o.userData.pj){o.geometry.dispose();if(o.material&&!o.material.map",0),
 (" const p=mkPersona();p.scale.setScalar(.8);g.add(p);const mats"," const p=mkPersona('neo');p.scale.setScalar(.8);g.add(p);const mats",0),
 ("else if(h===0x2a2c33)c.set(0xe2a47c)}}","else if(h===0x2a2c33)c.set(0xe2a47c)}if(S.p.userData.pjTinte)S.p.userData.pjTinte(1,T.traje)}",0),
 ("function bkJugador(eq,i){const p=mkPersona(),","function bkJugador(eq,i){const p=mkPersona('bas'),",0),
 (" for(const L of p.userData.piernas.children){const rod=L.userData.rod;if(rod){rod.children[0].material=MP;"," if(p.userData.pjTinte){const c0=new THREE.Color(0xf0bf94),c1=new THREE.Color(piel);p.userData.pjTinte(0,new THREE.Color(Math.min(1,c1.r/c0.r),Math.min(1,c1.g/c0.g),Math.min(1,c1.b/c0.b)));p.userData.pjTinte(1,E.cam);p.userData.pjTinte(2,E.pant)}\n for(const L of p.userData.piernas.children){const rod=L.userData.rod;if(rod){rod.children[0].material=MP;",0),
 ("i<(window.LITE?3:6);i++){const p=mkPersona();","i<(window.LITE?3:6);i++){const p=mkPersona(pjAzar());",0),
]
RIV=("p=mkPersonaR({mangas:true,c:{ROPA:0x17191f","p=mkPersonaR({pj:({0x2f8cff:'neo_h',0x35c46a:'neo_h',0xff4fa3:'neo_m',0xffb020:'neo_m',0x9b59d0:'neo_m'})[col]||'neo',mangas:true,c:{ROPA:0x17191f")   # rivales de la carrera de motos de agua
MOTO=("CORDON:0x2a2d34}});\n p.scale.setScalar(.95);","CORDON:0x2a2d34}});if(p.userData.pjTinte)p.userData.pjTinte(1,0x24272f);\n p.scale.setScalar(.95);")
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN,a)+len(FIN);s=s[:a]+JS+s[b:]
        a=s.index('<script id="pjMenu">');b=s.index('</script>\n',a)+10;s=s[:a]+MENU+s[b:];print('actualizado',f)
    else:
        n=0
        for x,y,ob in R+[MOTO+(0,),RIV+(0,)]:
            c=s.count(x);assert c==1 or (c==0 and not ob),(f,c,x[:70])
            if c:s=s.replace(x,y);n+=1
            else:print('  sin',f,x[:60].strip())
        a='function mkPersona(k){';assert s.count(a)==1;s=s.replace(a,JS+a)
        s=s.rstrip('\n')+'\n'+MENU;print('ok pjreal',f,n)
    open(f,'w',encoding='utf8').write(s)
