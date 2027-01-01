# Aviso de derechos de autor (las siete páginas; se puede repetir; va al final de todo):
# un comentario al principio del .html y una línea pequeña en el menú (en la portada, en las de Navidad).
# Para cambiar el titular o el año, edita QUIEN y AVISO (y el archivo LICENSE) y vuelve a ejecutarlo desde la raíz.
import os,re,sys
ANIO='2026-2027';QUIEN='ccp85, autor de GT Vigo'
AVISO='© 2026–2027 GT Vigo. Todos los derechos reservados'
MAPA='Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores de OpenStreetMap</a>'
PAG=['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html']
COM=f'<!-- GT Vigo © {ANIO} {QUIEN}. Todos los derechos reservados. Prohibido copiar, modificar o publicar sin permiso. Ver LICENSE. -->\n'
CSS='''<style>
.gtvDer{font:500 12px/1.45 system-ui,sans-serif;color:rgba(255,255,255,.72);text-shadow:0 1px 2px rgba(0,0,0,.7);letter-spacing:0;text-transform:none;display:flex;flex-wrap:wrap;justify-content:center;gap:0 14px}
.gtvDer span{white-space:nowrap}.gtvDer a{color:inherit;text-decoration:underline}.gtvDer a:hover{color:#fff}
#selz.v2>.gtvDer{position:absolute;z-index:6;right:calc(24px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));justify-content:flex-end}
#selz.v2.pan>.gtvDer{visibility:hidden}
#portada .gtvDer{margin-top:10px}
@media (orientation:portrait) and (max-width:900px){
 #selz.v2>.gtvDer{left:12px;right:12px;bottom:calc(8px + env(safe-area-inset-bottom,0px));justify-content:center;font-size:11px}
 html body #selz.v2 #iNav{padding-bottom:calc(48px + env(safe-area-inset-bottom,0px))}
}
@media (max-height:520px){.iFoot .gtvDer{display:none}#selz.v2>.gtvDer{font-size:11px;bottom:6px}}
</style>'''
BLQ='<!-- derechos -->'+CSS+f'<div class="gtvDer"><span>{AVISO}</span> <span>{MAPA}</span></div><!-- /derechos -->'
for f in sys.argv[1:] or [p for p in PAG if os.path.exists(p)]:
    s=open(f,encoding='utf8',newline='').read()
    s=re.sub(r'<!-- GT Vigo © [^\n]*? -->\n','',s,count=1)
    s,n=re.subn(r'^(\ufeff?\s*<!doctype html>\s*?\n?)',lambda m:m[1].rstrip('\n')+'\n'+COM,s,count=1,flags=re.I);assert n==1,(f,'doctype')
    s=re.sub(r'<!-- derechos -->.*?<!-- /derechos -->\n?','',s,flags=re.S)
    if '<!-- /menunuevo -->' in s:a='<!-- /menunuevo -->\n';b=a+BLQ+'\n'
    elif '<div id="portada"' in s:a='<div class="est">Encendiendo las luces de Vigo…</div>';b=a+BLQ
    else:a='<div class="iHint">◀ ▶ elegir vehículo · Enter jugar</div>\n';b=a+BLQ+'\n'
    assert s.count(a)==1,(f,s.count(a),a);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok',f)
