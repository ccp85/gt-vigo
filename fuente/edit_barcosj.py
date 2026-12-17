# Coger y llevar cualquier barco del juego (barcosj.js), en las siete páginas; va al final de la cadena (necesita
# barcas.js, barcos2.js, crucero.js, pesquero.js, el puerto, el Náutico, Baiona y O Morrazo).
# Además de meter el módulo, cambia el manejo del modo 'moto' para que la física, el choque con la costa (en toda la
# eslora), el cabeceo, la espuma y la cámara dependan del barco que llevas (window.__BCJ), y engancha coger y dejar
# barcos en buscarObjetivo / accion / cambiarModo / vestirMoto, el timón del ferry y el arranque en modo moto.
# Volver a ejecutarlo actualiza el bloque ya puesto y no repite los cambios.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'indexm.html', 'webgl.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'barcosj.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- coger y llevar cualquier barco (barcosj.js)'
FIN = '// ---------- fin de barcosj.js\n'
B = "window.__BCJ"
CAMBIOS = [
 # física: velocidad, aceleración y giro según el barco
 ("const vmax=PIE?.24:MOTO?.95:", "const vmax=PIE?.24:MOTO?(window.__BCJ?__BCJ.vmax:.95):"),
 ("(MOTO?1.1:1)*dt", "(MOTO?(window.__BCJ?__BCJ.acc:1.1):1)*dt"),
 ("P.a+=steer*(MOTO?2.9:2.6)*dt", "P.a+=steer*(MOTO?(window.__BCJ?__BCJ.giro:2.9):2.6)*dt"),
 # choque: círculos a lo largo de toda la eslora, del ancho de la manga
 ("const R=PIE?.012:MOTO?.026:.022,OFF=PIE?0:MOTO?.018:.02,N=12;",
  "const R=PIE?.012:MOTO?(window.__BCJ?__BCJ.r:.026):.022,OFF=PIE?0:MOTO?.018:.02,N=MOTO&&window.__BCJ&&__BCJ.r>.05?20:12;"),
 ("for(const o of[OFF,-OFF]){const cx=x+fx*o", "for(const o of(MOTO&&window.__BCJ?__BCJ.offs:[OFF,-OFF])){const cx=x+fx*o"),
 # cabeceo y balanceo: los grandes apenas se mueven
 ("if(MOTO){veh.rotation.z=Math.min(.12,P.v*.1)+Math.sin(tnow*5)*.01*Math.min(1,P.v*2);veh.rotation.x=-(keys.left?1:keys.right?-1:0)*.15*Math.min(1,P.v*2)}",
  "if(MOTO){const bal_=window.__BCJ?__BCJ.bal:1;veh.rotation.z=(Math.min(.12,P.v*.1)+Math.sin(tnow*5)*.01*Math.min(1,P.v*2))*bal_;veh.rotation.x=-(keys.left?1:keys.right?-1:0)*.15*Math.min(1,P.v*2)*bal_}"),
 # espuma en la popa del barco
 ("espuma(dt,MOTO&&P.v>.08,P.x-Math.cos(P.a)*.06,P.y+Math.sin(P.a)*.06,P.a,P.v)",
  "espuma(dt,MOTO&&P.v>.08,P.x-Math.cos(P.a)*(MOTO&&window.__BCJ?__BCJ.L*.48:.06),P.y+Math.sin(P.a)*(MOTO&&window.__BCJ?__BCJ.L*.48:.06),P.a,P.v)"),
 # cámara: más lejos y más alta cuanto más grande el barco
 ("let wd=PIE?.2:(MOTOC?.3:.4)+.06*sp,", "let wd=(PIE?.2:(MOTOC?.3:.4)+.06*sp)*(MOTO&&window.__BCJ?__BCJ.cam:1),"),
 ("let dist=CD;hgt=PIE?", "let dist=CD;hgt=MOTO&&window.__BCJ&&__BCJ.cam>1.05?.28*__BCJ.cam*.85:PIE?"),
 # vestir la moto de agua: quita el barco que llevabas
 ("function vestirMoto(l){", "function vestirMoto(l){if(typeof bcjQuitaVestido==='function')bcjQuitaVestido();"),
 # si cambias de modo por otro camino, el barco se queda donde ibas
 ("function cambiarModo(m){", "function cambiarModo(m){try{if(m!=='moto'&&window.__BCJ&&typeof bcjSuelta==='function')bcjSuelta()}catch(_){}"),
 # nadando: subir al barco que tocas
 ("if(BUC.on){const t_=buceoObjetivo();", "if(MODO==='nado'&&BUC.libre&&typeof bcjBusca==='function'){const o_=bcjBusca();if(o_){objetivo=o_;return o_.txt}}if(BUC.on){const t_=buceoObjetivo();"),
 # a pie: el barco más cercano compite con coches y motos aparcados
 ("  return objetivo?objetivo.txt:null}", "  {const o_=typeof bcjBusca==='function'?bcjBusca():null;if(o_&&(!objetivo||o_.d<bd))objetivo=o_}\n  return objetivo?objetivo.txt:null}"),
 # en la moto de agua (o en otro barco) parada junto a un barco: cambiar
 ("if(MODO==='moto'){const t=tierraCerca();if(t){objetivo={k:'bajar',t};return 'Bajar a tierra'}objetivo=null;return null}",
  "if(MODO==='moto'){const t=tierraCerca();if(t){objetivo={k:'bajar',t};return 'Bajar a tierra'}{const o_=Math.abs(P.v)<.3&&typeof bcjBusca==='function'?bcjBusca():null;if(o_){objetivo=o_;return o_.txt}}objetivo=null;return null}"),
 # bajar a tierra desde un barco grande: se busca la orilla más lejos
 ("for(let r=.05;r<=.3;r+=.025)", "for(let r=.05;r<=(window.__BCJ?Math.max(.3,__BCJ.r+.14):.3);r+=.025)"),
 ("function accion(){if(!driving)return;", "function accion(){if(!driving)return;if((MODO==='nado'||MODO==='moto')&&objetivo&&objetivo.k==='barco'&&typeof bcjSube==='function'){bcjSube(objetivo);return}"),
 ("if(P.ferry){mostrar('Vas a bordo: bajarás al llegar al puerto');return}", "if(P.ferry){if(typeof bcjTimon==='function'&&bcjTimon())return;mostrar('Vas a bordo: bajarás al llegar al puerto');return}"),
 (" if(objetivo.k==='ferry'){", " if(objetivo.k==='barco'){if(typeof bcjSube==='function')bcjSube(objetivo);return}\n if(objetivo.k==='ferry'){"),
 ("  const ln=!!P.lancha;const g=ln?mkLanchaM(false,false):mkMoto(false);scene.add(g);g.position.copy(moto.position)",
  "  if(window.__BCJ&&typeof bcjBaja==='function'&&bcjBaja(t))return;\n  const ln=!!P.lancha;const g=ln?mkLanchaM(false,false):mkMoto(false);scene.add(g);g.position.copy(moto.position)"),
 # los barcos que dejas se cogen con bcjBusca (por la distancia al casco), no por el centro
 ("v.tipo==='moto'?.22:", "v.tipo==='moto'?(v.barco?0:.22):"),
 # arrancar en modo moto junto a un barco que dejaste
 ("if(v){APARC.splice(APARC.indexOf(v),1);scene.remove(v.g);vestirMoto(v.lancha);",
  "if(v){APARC.splice(APARC.indexOf(v),1);scene.remove(v.g);if(v.barco&&typeof bcjViste==='function')bcjViste(v.g,v.barco,-.03);else vestirMoto(v.lancha);"),
 # el aviso de coger barco también sale nadando o en la moto de agua
 ("if(MODO==='pie'&&txt&&!PAL.on){", "if((MODO==='pie'||(objetivo&&objetivo.k==='barco'))&&txt&&!PAL.on){"),
 # ferry: aviso de que puedes coger el timón
 ("a.textContent=P.ferryZarpa?'⛴ Rumbo a '", "a.textContent=(P.ferryZarpa?'⛴ Rumbo a '"),
 ("' · zarpa en '+Math.ceil(b.espera)+' s'}", "' · zarpa en '+Math.ceil(b.espera)+' s')+' · E: coge el timón'}"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    hechos = 0
    for a, b in CAMBIOS:
        if b in s:
            continue
        n = s.count(a)
        if n != 1:
            print('  ¡ojo! ', f, 'no encuentro una vez:', a[:70], '(', n, ')'); continue
        s = s.replace(a, b); hechos += 1
    if INI in s:
        i = s.index(INI); j = s.index(FIN) + len(FIN)
        s = s[:i] + JS + s[j:]
        print('actualizado barcosj', f, hechos, 'cambios')
    else:
        assert s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
        print('ok barcosj', f, hechos, 'cambios')
    open(f, 'w', encoding='utf8').write(s)
