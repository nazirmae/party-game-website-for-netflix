# Records the narration. python voice.py <folder with kokoro files> <voice> <out.wav> ; writes timing.json next to this file
import json,sys,re,os,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
d,voice,out=sys.argv[1:4];here=os.path.dirname(os.path.abspath(__file__));k=Kokoro(d+'/kokoro-v1.0.int8.onnx',d+'/voices-v1.0.bin');R=24000;t=.25;buf=[np.zeros(int(t*R))];scenes=[]
def say(s):
    x,_=k.create(s,voice=voice,speed=1.08,lang='en-us');a=np.where(np.abs(x)>.0025)[0];return x[max(0,a[0]-1200):a[-1]+900]
for sc in json.load(open(here+'/script.json')):
    S={'id':sc['id'],'start':round(t-.12,3),'say':[]}
    for p in sc['say']:
        x=say(p);l=len(x)/R;w=p.split();c=[len(re.sub(r'\W','',q))+1.6+(3.5 if q[-1] in ',.?' and q!=w[-1] else 0)+(5 if re.search(r'\d{4}',q) else 0) for q in w];tot=sum(c);u=t;W=[]
        for q,n in zip(w,c): W.append([re.sub(r'[,.](?=$)','',q) if q!='U.S.' else q,round(u,3)]);u+=l*n/tot
        S['say'].append({'t':round(t,3),'end':round(t+l,3),'w':W});gap=.06 if p[-1]==',' else .13;buf+=[x,np.zeros(int(gap*R))];t+=l+gap
    buf.append(np.zeros(int(.12*R)));t+=.12;scenes.append(S)
buf.append(np.zeros(int(1.2*R)));t+=1.2;json.dump({'total':round(t,3),'scenes':scenes},open(here+'/timing.json','w'));x=np.concatenate(buf);sf.write(out,x/np.abs(x).max()*.9,R);print(t,[(s['id'],s['start']) for s in scenes])
