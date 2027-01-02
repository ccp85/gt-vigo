# Senda do Lagares: el final de verdad y el salto grande. Va después de lagares_hornear.py (se puede repetir).
# Uso, desde la raíz del repo:  python3 fuente/herramientas/lagares_final.py
# El paseo acaba en la esquina de la Ponte da Estrada Nova con la Avenida de Samil (OpenStreetMap, relación 12788091 «Corredor Verde do Lagares», y
# ortofoto del IGN): antes de cruzar la carretera, no en la playa. Se corta ahí lagares.json y se quita de sendafotos.json lo que quedaba al otro lado.
# El salto grande va en la recta de la xunqueira, al pie de la cuesta y con el río al lado. ra: [s, alto, ancho, nombre, largo, grande].
import json
D=json.load(open('lagares.json'));p=D['p'];N=round(152.75/p)+1;FIN=152.3;S,H,W,L=146.4,.16,.13,.42
assert len(D['x'])>=N
for k in('x','z','y','yl','yr','k'):D[k]=D[k][:N]
D['fin']=FIN;D['tr'][-1][4]=FIN;D['tr'][-1][2]='3 km · de Balaídos a la Avenida de Samil'
D['ra']=[r for r in D['ra'] if len(r)<5]+[[S,H,W,'Salto da Xunqueira',L,1]]
lib=lambda s:not S-.5<s<S+L+2.3                       # carrerilla, vuelo y caída, sin troncos ni barro
D['to']=[q for q in D['to'] if q[0]<FIN-.1 and lib(q[0])];D['ch']=[q for q in D['ch'] if q[0]<FIN-.3 and lib(q[0])]
D['mo']=[q for q in D['mo'] if q[0]<FIN and not S-.1<q[0]<S+L+1.3];D['ge']=[q for q in D['ge'] if q[0]<FIN and lib(q[0])]
D['va']=[[a,min(b,FIN),s] for a,b,s in D['va'] if a<FIN-.2];D['hi']=[q for q in D['hi'] if q[0]<FIN]
PAS=145.60                                                # el hueco de la pasarela de la xunqueira en la valla del río
D['va']=[t for a,b,l in D['va'] for t in ([[a,PAS-.06,l],[PAS+.06,b,l]] if l==1 and a<PAS-.1 and b>PAS+.1 else [[a,b,l]])]
zf=D['z'][-1]-.12;xf=D['x'][-1];fuera=lambda x,z:z<zf and abs(x-xf)<2.5
# en la marisma (xunqueira.js) no hay árboles ni setos: solo el río a un lado y los juncos al otro
marisma=lambda x,z:25.9<x<32.3 and z>78.47
D['ar']=[q for q in D['ar'] if not fuera(q[0],q[1]) and not marisma(q[0],q[1])]
json.dump(D,open('lagares.json','w'),ensure_ascii=False,separators=(',',':'))
F=json.load(open('sendafotos.json'));n=0
for k,m in(('ar',6),('ma',5)):
    for t in range(23,len(F[k])):
        A=F[k][t];B=[v for i in range(0,len(A),m) if not fuera(A[i]/1000,A[i+1]/1000) and not marisma(A[i]/1000,A[i+1]/1000) for v in A[i:i+m]];n+=(len(A)-len(B))//m;F[k][t]=B
json.dump(F,open('sendafotos.json','w'),ensure_ascii=False,separators=(',',':'))
print('senda hasta',round((N-1)*p,2),'meta',FIN,'· plantas fuera',n)
