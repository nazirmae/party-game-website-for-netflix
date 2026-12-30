# Music and sounds for the short video, made from scratch. python3 shortsound.py out.wav
import numpy as np, wave, sys
R=44100;LEN=[2.9,3,2.7,2.4,3.5,1.9,2.1,2.7];C=np.cumsum([0]+LEN);D=C[-1];N=int(R*D);mus=np.zeros(N+R*3);fx=np.zeros(N+R*3);rng=np.random.default_rng(3)
hz=lambda m:440*2**((m-69)/12)
def put(b,x,t,v=1): i=int(t*R);n=min(len(x),len(b)-i);b[i:i+n]+=x[:n]*v
T=lambda l:np.arange(int(l*R))/R
def env(t,a,d): return np.minimum(1,t/a)*np.exp(-t/d)
def pluck(m,l=.5,d=.13): t=T(l);f=hz(m);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*14)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*25))*env(t,.003,d)
def bass(m,l=.4): t=T(l);f=hz(m);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*env(t,.006,.2)
def noise(l,lo,hi): n=int(l*R);F=np.fft.rfft(rng.normal(size=n));f=np.fft.rfftfreq(n,1/R);F[(f<lo)|(f>hi)]=0;x=np.fft.irfft(F,n);return x/np.abs(x).max()
def kick(): t=T(.3);return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*28))))*env(t,.002,.09)
def clap(): t=T(.2);return noise(.2,900,4500)*env(t,.002,.05)
def hat(): t=T(.06);return noise(.06,7000,15000)*env(t,.001,.014)
def tone(f,l,d): t=T(l);return np.sin(2*np.pi*f*t)*env(t,.003,d)
def saw(f,l): t=T(l);return np.sum([np.sin(2*np.pi*f*k*t)/k for k in range(1,9)],0)*np.minimum(1,t/.01)*np.exp(-t*3.2)
# a sneaky tune at 112 beats a minute; it stops when the magnet hits and comes back
B=60/112;roots=[38,38,34,33];tune=[[62,0,65,0,69,68,0,65],[62,0,65,0,62,0,57,0],[58,0,62,0,65,64,0,62],[61,0,64,0,67,0,64,61]];hit=C[3]+.85;back=C[5]+.0
k=0
while k*B/2<D-.05:
    t=k*B/2;bar=(k//8)%4;q=k%8;quiet=hit<=t<C[4]+.4 or C[5]<=t<C[5]+.55;soft=C[1]<=t<C[2]
    if not quiet:
        n=tune[bar][q]
        if n: put(mus,pluck(n),t,.2);put(mus,pluck(n+12,.4,.08),t,.06)
        if q in(0,3,6): put(mus,bass(roots[bar]),t,.3)
        if not soft:
            if q in(0,5): put(mus,kick(),t,.55)
            if q in(2,6): put(mus,clap(),t,.2)
            put(mus,hat(),t,.09 if q%2 else .05)
        elif q%2==0: put(mus,hat(),t,.05)
    k+=1
def talk(a,n,step=.075):
    for i in range(n):
        f=150*(1+.35*rng.random());t=T(.07);put(fx,(np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.3*np.sin(6*np.pi*f*t))*env(t,.006,.03),a+i*step,.2)
talk(.05,20);talk(C[2]+.05,24)
for i in range(3): put(fx,tone(880 if i<2 else 1175,.25,.06),C[1]+i,.32);put(fx,noise(.03,2000,6000)*env(T(.03),.001,.01),C[1]+i,.12)
w=T(.75);sw=noise(.75,200,1600)*np.minimum(1,w/.5)*np.minimum(1,(.75-w)/.1);put(fx,sw,C[3]+.1,.12)
for f,v in((1420,.3),(2310,.2),(3650,.13),(5120,.07)): put(fx,tone(f,.9,.16),hit,v)
put(fx,noise(.05,800,6000)*env(T(.05),.001,.012),hit,.5);put(fx,kick(),hit,.6)
for i,m in enumerate((69,74,77)): put(fx,tone(hz(m),.5,.14),C[4]+.5+i*.07,.16)
for i,m in enumerate((74,77,81)): put(fx,tone(hz(m),.5,.14),C[4]+2.1+i*.07,.16)
put(fx,kick(),C[5]+.1,1);put(fx,saw(hz(46),.5),C[5]+.1,.17);put(fx,saw(hz(45),.9),C[5]+.42,.17)
for i in range(7): put(fx,noise(.08,120,700)*env(T(.08),.002,.02),C[6]+.1+i*.3,.22)
for i,m in enumerate((62,65,69,74)): put(fx,pluck(m+12,1.4,.5),C[7]+.05+i*.06,.14)
x=(mus*.8+fx)[:N];x*=np.minimum(1,(D-np.arange(N)/R)/.25);x=np.tanh(x*1.5);x=x/np.abs(x).max()*.89
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.repeat(x[:,None],2,1)*32767).astype('<i2').tobytes());w.close();print(D)
