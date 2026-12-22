#!/usr/bin/env python3
"""Prepara las grabaciones de sonidos/ (las usa sonidoreal.js). Fuentes y licencias en sonidos/CREDITOS.md.
uso: python3 fuente/herramientas/sonido_hornear.py CARPETA_FUENTES   (con src/ y oga/ dentro)
Los bucles salen con el final fundido con el principio y 0,3 s de más: en el juego se repite de 0,1 a 0,1+duración,
así el hueco que mete el mp3 al empezar no se oye."""
import sys,os,subprocess,json,numpy as np
S=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sonidos');os.makedirs(O,exist_ok=True);SR=44100
def rd(f,ch=1):
    r=subprocess.run(['ffmpeg','-v','error','-i',S+'/'+f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).copy().reshape(-1,ch).astype(np.float64)
def nivel(x,rms,tope=.89):
    x=x-x.mean(0);x=x*rms/np.sqrt((x**2).mean());p=np.abs(x).max();return x if p<=tope else np.tanh(x/tope)*tope
def wr(n,x,kb):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-c:a','libmp3lame','-b:a',f'{kb}k',f'{O}/{n}.mp3'],input=x.astype(np.float32).tobytes(),check=True)
D={}
def bucle(n,x,L,fx,rms,kb,ini=0):
    a=int(ini*SR);l=int(L*SR);f=int(fx*SR);x=x[a:a+l+f];assert len(x)==l+f,(n,len(x)/SR)
    y=x[:l].copy();k=np.linspace(0,1,f)[:,None];y[:f]=y[:f]*np.sqrt(k)+x[l:l+f]*np.sqrt(1-k)   # el final sigue en el principio
    y=nivel(y,rms);wr(n,np.vstack([y,y[:int(.3*SR)]]),kb);D[n]=round(l/SR,5)
def tono(x,f0):      # duración con un número entero de vueltas del motor, buscando el corte que mejor encaja
    T=SR/f0;b=(9e9,0);f=2000
    for k in range(int(len(x)*.6/T),int((len(x)-f)/T)):
        for d in range(-40,41):
            l=int(round(k*T))+d
            if l+f>len(x):continue
            e=((x[:f]-x[l:l+f])**2).mean()
            if e<b[0]:b=(e,l)
    return b[1]/SR
x=rd('oga/eng/engine-loop/engine-loop-1-normalized.wav');bucle('motor_bajo',x,tono(x,21.8),.045,.2,112)
x=rd('src/engine.wav')[int(.03*SR):];bucle('motor_alto',x,tono(x,25.5),.045,.2,112)
bucle('ruedas_chirrian',rd('oga/squeal.wav'),2.6,.35,.16,96)
bucle('ciudad',rd('src/city.ogg',2),22,2,.09,96)
bucle('trafico',rd('oga/road.ogg'),52,4,.09,64,1)
bucle('olas',rd('src/waves.ogg',2),40,4,.11,96,10)
bucle('pajaros',rd('src/birds.ogg',2),40,3,.07,96,10)
bucle('viento',rd('src/wind.ogg',2),12.5,2,.1,80)
bucle('lluvia',rd('src/rain.ogg',2),18,2,.09,96,30)
bucle('grillos',rd('src/summer-night.ogg'),20,2,.05,64,5)
bucle('murmullo',rd('src/coffee-shop.ogg',2),14,2,.09,96)
def corta(x,u=.006,cola=.05,mx=9):
    e=np.abs(x).max(1);i=np.nonzero(e>u*e.max()/.9*3)[0];x=x[max(0,i[0]-200):min(len(x),i[-1]+4000)][:int(mx*SR)].copy();n=min(len(x),int(cola*SR));x[-n:]*=np.linspace(1,0,n)[:,None];return x
def suelto(n,x,pico,kb=80):x=x-x.mean(0);wr(n,x*pico/np.abs(x).max(),kb)
for i in range(1,8):suelto(f'gaviota{i}',corta(rd(f'oga/gull{i}.wav')),.6,72)
suelto('claxon',corta(rd('oga/car/Car_Horn.ogg'),mx=1.4),.6);suelto('arranque',corta(rd('oga/car/Car_Engine_Start_Up.ogg'),cola=.5),.6);suelto('puerta',corta(rd('oga/doorc.wav')),.6)
for a,b in(('paso_piedra','stone01'),('paso_grava','gravel'),('paso_hojas','leaves01')):suelto(a,corta(rd(f'oga/steps/{b}.ogg'),mx=.6),.6)
def capas(n,L):
    A=[(corta(rd(f)),g,int(t*SR)) for f,g,t in L];m=max(len(x)+t for x,g,t in A);y=np.zeros((m,1))
    for x,g,t in A:y[t:t+len(x)]+=x*g/np.abs(x).max()
    y=np.tanh(y*1.3);suelto(n,y,.85,96)
B='oga/bfh/bfh1_'
capas('choque_flojo',[('src/impact_4.wav',.9,0),(B+'metal_hit_01.ogg',.22,.01)])
capas('choque_medio',[('src/impact_1.wav',1,0),('src/impact_3.wav',.6,.02),(B+'metal_hit_03.ogg',.35,.01),(B+'metal_falling_01.ogg',.18,.16)])
capas('choque_fuerte',[('src/impact_2.wav',1.1,0),('src/impact_3.wav',.8,.015),(B+'metal_hit_05.ogg',.4,.01),(B+'glass_breaking_02.ogg',.4,.05),(B+'glass_falling_01.ogg',.25,.28),(B+'metal_falling_03.ogg',.25,.3)])
print(json.dumps(D))
