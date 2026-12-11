import sys,os
# ================= LUZ DE LOS FAROS SUAVE (YA NO PARECE UN PAPEL RECORTADO) =================
# De noche, la luz que los faros echan en la calzada era un trapecio dibujado con bordes duros y un solo degradado a lo
# largo: parecía un papel recortado pegado delante del coche. Ahora la mancha de luz se calcula punto a punto:
#  - dos haces, uno por faro, que nacen estrechos bajo el paragolpes y se abren y se funden en uno al alejarse;
#  - caída suave hacia los lados (campana, sin borde) y a lo largo (más fuerte cerca, se apaga poco a poco al fondo);
#  - un corte de cruce algo más largo por el lado derecho (el de la acera), como las luces de cruce de verdad;
#  - el centro un poco más blanco y los bordes más cálidos, y un grano finísimo para que no se vean escalones.
# El plano de la luz es algo más ancho y largo para que la campana tenga sitio de apagarse antes del borde.
# Sirve igual con WebGL y con WebGPU (es la textura del mismo material). Va al final de la cadena, en las siete páginas,
# después de edit_farosuelo.py.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
MARCA='// ---------- luz de los faros suave (edit_farosuaves.py)'
VIEJA_TEX=("const HAZC_TEX=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');\n"
 " const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(255,240,200,.95)');gr.addColorStop(.55,'rgba(255,235,190,.45)');gr.addColorStop(1,'rgba(255,230,180,0)');\n"
 " g.fillStyle=gr;g.beginPath();g.moveTo(0,26);g.lineTo(128,0);g.lineTo(128,64);g.lineTo(0,38);g.closePath();g.fill();\n"
 " const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();")
NUEVA_TEX=MARCA+''' ----------
const HAZC_TEX=(()=>{const W=256,H=160,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),img=g.createImageData(W,H),d=img.data;
 const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 // u: de los faros (0) al fondo (1); v: a lo ancho, 0 izquierda, .5 centro, 1 derecha (fila de abajo del lienzo = lado derecho del coche)
 for(let j=0;j<H;j++){const v=(j+.5)/H;for(let i=0;i<W;i++){const u=(i+.5)/W;
  const ab=.035+.26*Math.pow(u,.85);                       // apertura del haz
  const sep=.2*(1-ss(0,.75,u));                            // los dos haces se juntan al alejarse
  const a=Math.exp(-Math.pow((v-(.5-sep))/ab,2)*1.6),b=Math.exp(-Math.pow((v-(.5+sep))/ab,2)*1.6);
  let lat=Math.min(1,(a+b)*.78);
  const lado=v-.5,fin=.8+.16*ss(-.1,.25,lado);             // corte de cruce: llega algo más lejos por la derecha
  const nace=ss(.0,.14,u),largo=1/(1+Math.pow(u*2.6,2))*.75+.25,corte=1-ss(fin-.32,fin,u);
  const borde=ss(0,.14,v)*ss(0,.14,1-v);
  let I=lat*nace*largo*corte*borde;
  I=Math.pow(Math.max(0,I),1.12);
  const k=(j*W+i)*4,cal=Math.min(1,Math.abs(lado)*2.2+u*.5);  // centro blanco, bordes y fondo más cálidos
  d[k]=255;d[k+1]=Math.round(246-22*cal);d[k+2]=Math.round(228-60*cal);
  d[k+3]=Math.max(0,Math.min(255,Math.round(I*250+(Math.random()-.5)*2.2*(I>.004))))}}
 g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();'''
for f in FILES:
    s=open(f,encoding='utf8').read()
    if MARCA in s: print('ya estaba',f); continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:80]); s=s.replace(a,b)
    r(VIEJA_TEX,NUEVA_TEX)
    # un plano algo más ancho y que empieza justo bajo el paragolpes, para que la luz se apague antes del borde
    r("const HAZ_GEO_C=(()=>{const g=new THREE.PlaneGeometry(.26,.15);g.rotateX(-Math.PI/2);g.translate(.13,0,0);return g})();",
      "const HAZ_GEO_C=(()=>{const g=new THREE.PlaneGeometry(.3,.2);g.rotateX(-Math.PI/2);g.translate(.14,0,0);return g})();")
    if "function hazGeoSuelo(){const g=new THREE.PlaneGeometry(.26,.15,HAZS.N-1,1);g.rotateX(-Math.PI/2);g.translate(.13,0,0);return g}" in s:
        r("function hazGeoSuelo(){const g=new THREE.PlaneGeometry(.26,.15,HAZS.N-1,1);g.rotateX(-Math.PI/2);g.translate(.13,0,0);return g}",
          "function hazGeoSuelo(){const g=new THREE.PlaneGeometry(.3,.2,HAZS.N-1,1);g.rotateX(-Math.PI/2);g.translate(.14,0,0);return g}")
    # algo más de fuerza: la mancha nueva reparte la luz en vez de rellenar el trapecio entero
    r("HAZC_MAT.opacity=nf*.75;","HAZC_MAT.opacity=nf*.9;")
    open(f,'w',encoding='utf8').write(s); print('ok farosuaves',f)
