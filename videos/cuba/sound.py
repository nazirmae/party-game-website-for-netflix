# Music (Cuban-style piano, bass, clave, maracas) and effects under the voice. python3 sound.py voice.wav out.wav
import numpy as np,wave,sys,json,os
R=48000;T=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/timing.json'));D=T['total'];N=int(R*D);m=np.zeros((N+R*3,2));fx=np.zeros_like(m);g=np.random.default_rng(3)
def put(b,x,t,v=1,pan=0):
    i=int(t*R);n=min(len(x),len(b)-i)
    if n>0 and i>=0: b[i:i+n,0]+=x[:n]*v*(1-pan)**.5;b[i:i+n,1]+=x[:n]*v*(1+pan)**.5
tt=lambda l:np.arange(int(l*R))/R
hz=lambda k:440*2**((k-69)/12)
def noise(l,lo,hi):
    n=int(l*R);F=np.fft.rfft(g.normal(size=n));f=np.fft.rfftfreq(n,1/R);F[(f<lo)|(f>hi)]=0;x=np.fft.irfft(F,n);return x/np.abs(x).max()
def key(k,l=.5): t=tt(l);f=hz(k);return (np.sin(2*np.pi*f*t+1.6*np.exp(-t*9)*np.sin(4*np.pi*f*t))+.3*np.sin(4*np.pi*f*t)*np.exp(-t*8))*np.exp(-t*5.5)*np.minimum(1,t/.004)*np.minimum(1,(l-t)/.04)
def bass(k,l=.5): t=tt(l);f=hz(k);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-t*3.2)*np.minimum(1,t/.006)*np.minimum(1,(l-t)/.05)
clave=np.sin(2*np.pi*2450*tt(.09))*np.exp(-tt(.09)*70);mar=noise(.06,5000,11000)*np.exp(-tt(.06)*60)
sc={s['id']:s for s in T['scenes']};B=lambda i,k:sc[i]['say'][k]['t']
e=60/104/2;ch=[[45,57,60,64],[50,57,62,65],[52,56,59,62],[45,57,60,64]];sad=[(sc['prison']['start'],sc['store']['start']),(B('fall',1),sc['fall']['say'][-1]['end']),(sc['chair']['start'],sc['now']['say'][-1]['end'])];i=0
while i*e<D-1.5:
    t=i*e;c=ch[(i//8)%4];q=i%16;dull=any(a<=t<b for a,b in sad);dark=B('hook',2)+.5<t<sc['batista']['start']
    if dark: i+=1;continue
    if dull:
        if q%8==0: put(m,bass(c[0]-12,1.6),t,.5)
        if q%4==0: put(m,key(c[1+(q//4)%3]+12,1.2),t,.2,.2)
    else:
        if q%8 in(0,3,6): put(m,bass(c[0]-12 if q%8!=6 else c[0]-5,.45),t,.6)
        if q in(0,3,6,10,12): put(m,clave,t,.16,.4)
        put(m,mar,t,.09 if q%2 else .05,-.4)
        for n in ([c[1],c[1]+12] if q%8 in(0,5) else [c[2],c[3]] if q%8 in(1,3,6) else [c[2]+12] if q%8 in(4,7) else []): put(m,key(n+12),t,.17,.15)
    i+=1
def thump(t,v=.8): x=tt(.35);put(fx,np.sin(2*np.pi*(60*x+22*np.exp(-x*18)))*np.exp(-x*11),t,v);put(fx,noise(.09,200,3000)*np.exp(-tt(.09)*50),t,v*.5)
def popx(t,v=.3): x=tt(.12);put(fx,np.sin(2*np.pi*(420*x+1900*x*x))*np.exp(-x*28),t,v)
def whoosh(t,l=.35,v=.22): x=tt(l);put(fx,noise(l,400,5000)*np.sin(np.pi*x/l)**2,t,v)
def tick(t,v=.1): put(fx,clave[:2000],t,v)
for s in T['scenes'][1:]: whoosh(s['start']-.14)
for a in range(5): put(fx,noise(.05,1500,9000)*np.exp(-tt(.05)*60),B('hook',2)+a*.11,.25)
thump(B('hook',2)+.55,.9);popx(B('hook',1));popx(B('hook',3));popx(B('batista',0))
x=tt(3.2);put(fx,noise(3.2,70,700)*np.sin(np.pi*x/3.2)*(.7+.3*np.sin(2*np.pi*31*x)),B('batista',2)+.1,.3);whoosh(B('batista',3)-.05,.4,.3);popx(B('batista',4))
x=tt(2.2);put(fx,noise(2.2,500,3500)*np.minimum(1,x*4)*np.minimum(1,(2.2-x)*1.2)*(.75+.25*g.random(len(x)//4800+1).repeat(4800)[:len(x)]),B('batista',5)-.1,.17)
for a in range(3): popx(B('take',1)+.12+a*.5,.35);thump(B('take',1)+.2+a*.5,.35)
for a in range(14): tick(B('embargo',1)+a*.03+.02,.25)
thump(B('embargo',2)+.2);popx(B('embargo',3))
x=tt(1.3);put(fx,(np.sin(2*np.pi*98*x)+.6*np.sin(2*np.pi*147*x)+.3*np.sin(2*np.pi*196*x))*np.minimum(1,x*9)*np.minimum(1,(1.3-x)*4),sc['soviet']['start']+.1,.16)
for a in range(3): thump(B('soviet',2)+.62+a*.42,.45)
for a in range(10): put(fx,noise(.05,2500,6000)*np.exp(-tt(.05)*40),sc['school']['start']+.25+a*.14,.07)
popx(B('school',1));popx(B('prison',1));popx(B('prison',2));thump(B('prison',2)+.55,.5);thump(B('prison',4)+.1,1)
x=tt(1.4);put(fx,sum(np.sin(2*np.pi*f*x)*np.exp(-x*d) for f,d in((310,4),(523,5),(811,6),(1290,8))),B('prison',4)+.1,.16)
thump(B('store',1)+.7,.6);whoosh(B('fall',1)+.2,1.1,.3);thump(B('fall',1)+1.1,.7);x=tt(1.4);put(fx,np.sin(2*np.pi*(620*x-190*x*x))*np.minimum(1,x*20)*np.minimum(1,(1.4-x)*6),B('fall',3)+.05,.12);thump(B('fall',3)+1.3,.8)
popx(B('chair',1))
for a in range(20): tick(B('leave',1)+a*.06,.14)
popx(B('leave',1)+1.25,.4);x=tt(1.6);put(fx,(np.sin(2*np.pi*82*x)+.6*np.sin(2*np.pi*123*x))*np.minimum(1,x*6)*np.minimum(1,(1.6-x)*3),sc['now']['start']+.1,.16);thump(B('now',1),.7);thump(B('now',2)+.02,.6);thump(B('now',2)+1.2,.8)
popx(B('end',0));popx(B('end',1));popx(B('end',2));thump(B('end',3),.7)
w=wave.open(sys.argv[1]);vr=w.getframerate();v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;v=np.interp(np.arange(N)/R,np.arange(len(v))/vr,v);k=int(.12*R);en=np.convolve(np.abs(v),np.ones(k)/k,'same');duck=1-.45*np.minimum(1,en/.05)
out=v[:,None]*.95+m[:N]*(.34*duck)[:,None]+fx[:N]*.42;out*=np.minimum(1,(D-np.arange(N)/R)/.8)[:,None];out=np.tanh(out*1.25);out*=.89/np.abs(out).max();print('voice/music rms',np.sqrt((v**2).mean())*.95,np.sqrt(((m[:N,0]*.34*duck)**2).mean()))
w=wave.open(sys.argv[2],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((out*32767).astype('<i2').tobytes())
