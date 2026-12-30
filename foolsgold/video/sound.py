# Music and effects for the trailer, made from scratch. python3 sound.py out.wav
import numpy as np, wave, sys
R=44100;D=53;N=R*D;mix=np.zeros((N+R*4,2));rng=np.random.default_rng(7)
hz=lambda m:440*2**((m-69)/12)
def put(x,t,v=1,pan=0):
    i=int(t*R);n=min(len(x),len(mix)-i)
    if n>0: mix[i:i+n,0]+=x[:n]*v*(1-pan)**.5;mix[i:i+n,1]+=x[:n]*v*(1+pan)**.5
def env(n,a,d): t=np.arange(n)/R;return np.minimum(1,t/a)*np.exp(-t/d)
def key(m,l=3,d=1.1):
    n=int(l*R);t=np.arange(n)/R;f=hz(m);return (np.sin(2*np.pi*f*t+1.1*np.exp(-t*3)*np.sin(2*np.pi*f*2*t))+.15*np.sin(4*np.pi*f*t))*env(n,.006,d)*np.minimum(1,(l-t)/.1)
def pad(ms,l):
    n=int(l*R);t=np.arange(n)/R;x=sum(np.sin(2*np.pi*hz(m)*(1+e)*t+rng.random()*6) for m in ms for e in(-.002,.002));return x/len(ms)/2*np.minimum(1,t/1.2)*np.minimum(1,(l-t)/1.2)
def noise(l,lo,hi):
    n=int(l*R);F=np.fft.rfft(rng.normal(size=n));f=np.fft.rfftfreq(n,1/R);F[(f<lo)|(f>hi)]=0;x=np.fft.irfft(F,n);return x/np.abs(x).max()
def tone(f,l,d): n=int(l*R);t=np.arange(n)/R;return np.sin(2*np.pi*f*t)*env(n,.004,d)
cut=np.cumsum([0,5.5,5.5,6,6.5,5.5,5.5,6,6.5,6])
warm=[[50,57,60,65,69],[43,53,59,62,69],[48,55,59,64,67],[45,55,60,64,69]];dark=[[38,50,57,60,65],[34,46,53,58,62],[43,50,58,62,67],[45,52,57,61,67]]
def chords(a,b,seq,v,step=2.75):
    t=a;i=0
    while t<b-.4:
        c=seq[i%len(seq)];l=min(step,b-t);put(pad([m for m in c],l+1),t,.13*v);put(key(c[0]-12 if c[0]>42 else c[0],3),t,.24*v)
        for k,m in enumerate(c[1:]): put(key(m),t+.03*k,.12*v,.2*(k-1.5)/1.5)
        for k,m in enumerate([c[4]+12,c[3]+12,c[2]+12]):
            if t+1.1+k*.42<b: put(key(m,2,.7),t+1.1+k*.42,.07*v,.35)
        t+=step;i+=1
chords(0,cut[2],warm,1);chords(cut[2],cut[2]+3,[dark[0]],.8,3);chords(cut[3],cut[5],dark,.9,3);chords(cut[6],cut[7],[dark[2],dark[3]],.8,3);chords(cut[7],cut[8],[dark[1],dark[3]],1,3.25);chords(cut[8],53,[[38,50,57,62,65],[38,50,57,62,66]],1.35,3)
# street, bell, lights out, footsteps, siren, phone, star
put(noise(5.5,150,900),0,.02);
for f,o in((1760,0),(2637,.02),(1397,.16)): put(tone(f,1.4,.35),cut[1]+.25+o,.09)
put(noise(.5,60,900)*env(int(.5*R),.002,.08),cut[2]+3,.5);put(tone(55,2.5,.9),cut[2]+3,.45);put(noise(2.4,60,300),cut[2]+3.4,.03)
n=int(6.3*R);t=np.arange(n)/R;f=np.where(t*1.2%1<.5,620,470);put(np.sin(2*np.pi*np.cumsum(f)/R)*np.minimum(1,t)*np.minimum(1,(6.3-t)/1.5),cut[3],.022,-.4)
for k in range(11): put(noise(.12,90,500)*env(int(.12*R),.002,.03),cut[3]+.5+k*.53,.13,.2*(-1)**k)
for a in(.5,2.2,4.4):
    for k in range(26 if a<4 else 22):
        if a+k*.042<5.45: put(np.sign(tone(950 if k%2 else 1150,.045,.05))*env(int(.045*R),.002,.03),cut[5]+a+k*.042,.05,.3)
for k in range(8): put(noise(.12,80,420)*env(int(.12*R),.002,.035),cut[6]+.3+k*.62,.12,.2*(-1)**k)
for k,m in enumerate((63,70,75,78)): put(tone(hz(m),2.6,.9),cut[7]+4+k*.13,.12)
put(tone(49,3,1.2),cut[8]+.5,.45)
x=mix[:N];d=int(.19*R)
for g in(.28,.16,.09): y=np.zeros_like(x);y[d:]=x[:-d,::-1]*g;x=x+y;d=int(d*1.7)
x*=np.minimum(1,(D-np.arange(N)/R)/1.5)[:,None];x=np.tanh(x/np.abs(x).max()*1.5)*.82
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
