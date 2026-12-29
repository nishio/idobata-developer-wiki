import json,subprocess,glob,os,random,csv
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../data'); O=D+'/pcm'; os.makedirs(O,exist_ok=True)
import numpy as np
def load(p,extra=[]):
    r=subprocess.run(['ffmpeg','-v','error',*extra,'-i',p,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True,check=True);return np.frombuffer(r.stdout,dtype='<f4').copy()
def lev(x,db): return x*10**(db/20)/max(1e-9,np.sqrt((x**2).mean()))
def save(x,n):
    m=np.abs(x).max(); x=x/m*.99 if m>.99 else x
    (x*32767).astype('<i2').tofile(f'{O}/{n}.s16')
ref={r[1]:(r[2],r[6]) for r in csv.reader(open(D+'/test.tsv'),delimiter='\t',quoting=csv.QUOTE_NONE)}
fs=sorted(glob.glob(D+'/fleurs/**/*.wav',recursive=True)); random.Random(1).shuffle(fs)
A=[]
for f in fs:
    b=os.path.basename(f)
    if b in ref:
        x=load(f)
        if len(x)<=19*16000: A.append((b[:-4],x,*ref[b]))
A=A[:70]; M={'clean':[], 'babble10':[], 'babble5':[], 'quiet':[]}
rng=np.random.default_rng(1)
for i,(n,x,r,g) in enumerate(A):
    x=lev(x,-24); save(x,'clean_'+n); M['clean'].append(dict(f='clean_'+n,ref=r,sec=len(x)/16000,sex=g))
    if i<40:
        # 会場のざわめき: ほかの 6 人の声を重ねる
        nb=np.zeros(len(x))
        for j in rng.choice([k for k in range(len(A)) if k!=i],6,replace=False):
            y=lev(A[j][1],-24); y=np.resize(np.roll(y,int(rng.integers(len(y)))),len(x)); nb+=y
        for k in (10,5): save(x+lev(nb,-24-k),f'b{k}_'+n); M[f'babble{k}'].append(dict(f=f'b{k}_'+n,ref=r,sec=len(x)/16000))
        save(lev(x,-45),'q_'+n); M['quiet'].append(dict(f='q_'+n,ref=r,sec=len(x)/16000))
M['idobata_tts']=[]
for m in json.load(open(D+'/tts/m.json')):
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(m['sampleRate']),'-ac','1','-i',f"{D}/tts/{m['f']}",'-f','f32le','-ar','16000','-'],capture_output=True,check=True)
    x=lev(np.frombuffer(r.stdout,dtype='<f4').copy(),-24); n='t_'+m['f'][:-4]; save(x,n); M['idobata_tts'].append(dict(f=n,ref=m['ref'],sec=len(x)/16000))
json.dump(M,open(D+'/manifest.json','w'),ensure_ascii=False); print({k:(len(v),round(sum(i['sec'] for i in v)/60,1)) for k,v in M.items()})
