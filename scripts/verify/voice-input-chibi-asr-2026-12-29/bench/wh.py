import json,time,numpy as np
from faster_whisper import WhisperModel
D='../data'; M=json.load(open(D+'/manifest.json')); m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3)
for c,n in (('clean',25),('idobata_tts',20)):
    o=[];t=time.time()
    for x in M[c][:n]:
        a=np.fromfile(f"{D}/pcm/{x['f']}.s16",'<i2').astype('f4')/32768; s,_=m.transcribe(a,language='ja',beam_size=1); o.append({**x,'hyp':''.join(i.text for i in s)})
    json.dump(o,open(f'out_whisper-small_{c}.json','w'),ensure_ascii=False); print(c,len(o),round(sum(x['sec'] for x in o)/(time.time()-t),1),'倍速',flush=True)
