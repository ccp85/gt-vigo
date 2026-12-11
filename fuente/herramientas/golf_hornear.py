# Campo de golf del Real Aero Club (peinador.js, peiGolf): quita de peinador_inst.json los árboles que caen en las calles,
# greens, salidas, lago, cancha de prácticas, casa club y aparcamiento. Entre hoyo y hoyo se quedan (campo estrecho, de
# parque). Lee herramientas/golf_datos.json y herramientas/peinador_datos.json (marco t, s del aeropuerto).
# Uso, desde la carpeta del juego: python3 fuente/herramientas/golf_hornear.py   (se puede repetir: solo quita)
import json,math,os
D=os.path.dirname(os.path.abspath(__file__));R=os.path.join(D,'..','..')
G=json.load(open(os.path.join(D,'golf_datos.json'),encoding='utf8'));PD=json.load(open(os.path.join(D,'peinador_datos.json'),encoding='utf8'))
RC,DD,E=PD['RC'],PD['D'],PD['E']
ts=lambda x,y:((x-RC[0])*DD[0]+(y-RC[1])*DD[1],(x-RC[0])*E[0]+(y-RC[1])*E[1])
def dseg(p,a,b):
    ax,ay=b[0]-a[0],b[1]-a[1];L=ax*ax+ay*ay;f=0 if L==0 else max(0,min(1,((p[0]-a[0])*ax+(p[1]-a[1])*ay)/L))
    return math.hypot(p[0]-a[0]-f*ax,p[1]-a[1]-f*ay)
def fuera(p):
    for h in G['hoyos']:
        q=h['p']
        if min(dseg(p,q[i],q[i+1]) for i in range(len(q)-1))<(.3 if h['par']==3 else .36):return False   # calle y salidas
        if math.dist(p,q[-1])<h['g']+.22:return False                                                    # green y búnkeres
    for l in G['lago']:
        if ((p[0]-l[0])/(l[2]+.08))**2+((p[1]-l[1])/(l[3]+.08))**2<1:return False
    r=G['campo_practicas']
    if min(r['t'])-.12<p[0]<max(r['t'])+.12 and min(r['s'])-.12<p[1]<max(r['s'])+.12:return False
    for c in (G['casa_club'],G['aparcamiento']):
        if c[1]-.15<p[0]<c[0]+.15 and c[3]-.15<p[1]<c[2]+.15:return False
    q=G.get('carretera')or[]
    if q and min(dseg(p,q[i],q[i+1]) for i in range(len(q)-1))<.12:return False                       # carretera de acceso
    for b in G.get('bunker_calle',[]):
        if math.dist(p,b[:2])<b[2]+.06:return False
    if G.get('piscina') and abs(p[0]-G['piscina'][0])<G['piscina'][2]+.15 and abs(p[1]-G['piscina'][1])<G['piscina'][3]+.15:return False
    pu=G['putting']
    if math.dist(p,pu[:2])<pu[2]+.12:return False
    return True
f=os.path.join(R,'peinador_inst.json');J=json.load(open(f,encoding='utf8'))
antes=len(J['arboles']);J['arboles']=[a for a in J['arboles'] if fuera(ts(a[0],a[1]))]
json.dump(J,open(f,'w',encoding='utf8'),separators=(',',':'))
print('árboles quitados:',antes-len(J['arboles']),'quedan',len(J['arboles']))
