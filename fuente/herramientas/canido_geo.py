# De Canido a Nigrán por la costa: encaje de coordenadas
# Orden: canido_geo.py (encaje mapa real -> juego), canido_preparar.py (cruza todo y deja datos.pkl y W.npz) y canido_hornear.py datos.pkl W.npz orto.jpg <repo>.
# Hacen falta, fuera del repo por tamaño: baiona_t.npz y samil_t.npz (mallas de esas zonas), osm.json (OpenStreetMap, ODbL), ed.geojson (Overture Maps,
# con las huellas del IGN, CC BY 4.0) y orto.jpg (ortofoto PNOA del IGN, solo como referencia de color). No es repetible sobre su propia salida: parte
# siempre de los json y png de antes de esta pasada (commit 3c04c83).
import sys,json,numpy as np,cv2
import os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import panxon_geo as pg
from baiona_geo import en
from shapely.geometry import shape
_O=lambda px,py:(42.195-py*.055/2000,-8.84+px*.05/1350);_G=lambda px,py:(-42+px/28,86+py/28)
pg.X0,pg.X1,pg.Z0,pg.Z1,pg.RES=-40.,8.,86.,144.,50
pg.INI=[(_O(*a),_G(*b)) for a,b in[((680,1250),(762,1142)),((822,450),(945,470)),((915,535),(1035,555)),((1085,165),(1170,200)),((905,690),(1018,690)),((707,1010),(806,950)),((737,1085),(832,1015)),((495,1690),(553,1500)),((590,1835),(665,1640)),((1048,1215),(1130,1170)),((1110,790),(1222,780)),((1165,545),(1275,565)),((75,1600),(190,1410))]]
def carga():
    B=np.load('baiona_t.npz');S=np.load('samil_t.npz');K=lambda T,n:(lambda t:t[(t[:,:,0].max(1)>-41)&(t[:,:,0].min(1)<10)&(t[:,:,2].max(1)>85)&(t[:,:,2].min(1)<146)])(T[n])
    T={n:np.concatenate([K(Q,n) for Q in(B,S) if n in Q.files]) for n in('aceras','agua','calzada','edificios','muro_costa','piezas','playa','roca','tierra','verde','verde_paseo','labio','lineas','puentes')}
    TB={n:K(B,n) for n in('tierra','calzada','edificios')};O=json.load(open('osm.json'));ED=[]
    for f in json.load(open('ed.geojson'))['features']:
        p=f['properties'];g=shape(f['geometry'])
        if g.geom_type!='Polygon':g=max(g.geoms,key=lambda q:q.area)
        d=[s.get('dataset') for s in p.get('sources') or []];ED.append(dict(g=g,f='I' if 'Instituto' in str(d) else 'O' if 'OpenStreetMap' in d else 'M',nf=p.get('num_floors'),h=p.get('height'),cl=p.get('class'),n=(p.get('names') or {}).get('primary') if p.get('names') else None,rs=p.get('roof_shape')))
    V=[np.array(w['p']) for w in O['w'] if w['t'].get('highway') in('primary','secondary','tertiary','residential','unclassified') and len(w['p'])>1]
    W,i=pg.construye(T['calzada'],V,T['edificios'],[np.array(e['g'].exterior.coords)[:,::-1] for e in ED]);print({k:v for k,v in i.items() if k!='afin'})
    wl=lambda p:(lambda p:W(en(p[:,0],p[:,1])))(np.asarray(p,float).reshape(-1,2));return T,TB,O,ED,wl
