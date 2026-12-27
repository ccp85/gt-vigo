import sys,os
# ================= RADIO EN ORDEN ALEATORIO Y CON MEMORIA =================
# Al acabar una canción (o con M / Ⓨ) la siguiente sale al azar, sin repetir ninguna hasta que hayan sonado todas.
# Elegir una en el panel 📻 sigue igual. La primera vez se empieza por una al azar; luego, por la última que sonaba.
# La última se guarda por su archivo (gtvigo_radio_cancion / gtvigo_nav_radio_cancion), no por su número, así que
# añadir canciones o cambiarlas de sitio no la confunde. La radio apagada también se recuerda siempre.
# Va después de edit_radiosuno.py, edit_radiomundo.py y edit_radiobaja.py. Se puede repetir (si ya está, no toca nada).
AZAR=r"""// ---------- radio al azar y con memoria (edit_radioazar.py)
function radioAzar(){const Q=RADIO,n=CANCIONES.length;if(n<2)return 0;
 let B=(Q.bolsa||[]).filter(k=>k<n&&k!==Q.i);
 if(!B.length){B=[...Array(n).keys()].filter(k=>k!==Q.i);for(let a=B.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[B[a],B[b]]=[B[b],B[a]]}}
 Q.bolsa=B;return B.pop()}
{const K=window.SOLO_NAVIDAD?'gtvigo_nav_':'gtvigo_',on=RADIO.on;let e=0,off=false,f=null;
 try{e=window.SOLO_NAVIDAD?0:(+localStorage.getItem('gtvigo_emisora')||0);off=localStorage.getItem(K+'radio')==='off';f=localStorage.getItem(K+'radio_cancion')}catch(_){}
 const L=EMISORAS[Math.max(0,Math.min(EMISORAS.length-1,e|0))].c,i=f?L.findIndex(c=>(c.f||c.nom)===f):-1;
 emisoraPon(e,i>=0?i:Math.floor(Math.random()*L.length),true);RADIO.on=on;if(off)radioGuarda()}
// ---------- fin de la radio al azar"""
R=[
 # al empezar
 ("{let e=0;try{e=window.SOLO_NAVIDAD?0:(+localStorage.getItem('gtvigo_emisora')||0)}catch(_){}const on=RADIO.on;emisoraPon(e,RADIO.i,true);RADIO.on=on}",AZAR),
 # guardar qué canción suena
 ("function radioGuarda(){try{","function radioGuarda(){try{const S_=CANCIONES[RADIO.i];if(S_)localStorage.setItem(window.SOLO_NAVIDAD?'gtvigo_nav_radio_cancion':'gtvigo_radio_cancion',S_.f||S_.nom);"),
 # al acabar una canción y si una no carga
 ("Q.i=(Q.i+1)%CANCIONES.length;Q.run=false;radioGuarda();radioAviso();radioPanelPinta()});","Q.i=radioAzar();Q.run=false;radioGuarda();radioAviso();radioPanelPinta()});"),
 ("return}Q.i=(Q.i+1)%CANCIONES.length;Q.run=false;radioGuarda()})}","return}Q.i=radioAzar();Q.run=false;radioGuarda()})}"),
 # M / Ⓨ: otra al azar; si estaba apagada, se enciende con la que sonaba
 ("if(RADIO.on&&RADIO.i>=CANCIONES.length-1){emisoraPon(((RADIO.e||0)+1)%EMISORAS.length,0);return}if(!RADIO.on){RADIO.on=true;RADIO.i=0}else if(RADIO.i>=CANCIONES.length-1)RADIO.on=false;else RADIO.i++;RADIO.run=false;",
  "if(!RADIO.on)RADIO.on=true;else RADIO.i=radioAzar();RADIO.run=false;"),
]
for f in (sys.argv[1:] or [x for x in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(x)]):
    s=open(f,encoding='utf-8',newline='').read()
    if 'function radioAzar(' in s: print('ya estaba',f); continue
    for a,b in R:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w',encoding='utf-8',newline='').write(s); print('ok radioazar',f)
