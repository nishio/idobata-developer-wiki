import re,json,os,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
src=open(sys.argv[1]).read()
sysmsg=re.search(r'content: `(あなたはAI.*?)`,\n',src,re.S)[1]
user="""Generate a report for the following question:
Question: 散歩中の高齢者がひと休みできず立ち寄りにくい現状から、誰もが安心して休める公園にするにはどうすればよいだろうか。

Related Problems (sorted by relevance - higher items are more relevant to the question):
- 高齢者は、公園にベンチが少なく休めないため、散歩の途中で立ち寄りにくい。
- 子育て世帯は、ボール遊びが禁止されていて子どもの遊び場に困っている。
- 近隣の住民は、夜の公園の騒音で眠れないことがある。

Related Solutions (sorted by relevance - higher items are more relevant to the question):
- 木陰にベンチを増やし、維持費は地域の寄付で補う。
- ボール遊びができる時間帯を決めて、幼児の利用と分ける。

Please provide the output as a JSON object with "title" and "content" keys. When considering the problems and solutions, prioritize those listed at the top as they are more relevant to the question.

Please respond ONLY in JSON format."""
def run(m):
    t=time.time()
    try:
        r=urllib.request.Request("https://openrouter.ai/api/v1/chat/completions",json.dumps({"model":m,"messages":[{"role":"system","content":sysmsg},{"role":"user","content":user}],"response_format":{"type":"json_object"},"usage":{"include":True}}).encode(),{"Authorization":"Bearer "+os.environ["OPENROUTER_API_KEY"],"Content-Type":"application/json"})
        d=json.load(urllib.request.urlopen(r,timeout=150)); c=d["choices"][0]; s=c["message"]["content"] or ""
        x=re.search(r"```json\s*([\s\S]*?)\s*```",s) or re.search(r"```\s*([\s\S]*?)\s*```",s); j=x[1] if x else s
        try: o=json.loads(j,strict=True); v="ok" if o.get("title") and o.get("content") else "keys"
        except Exception as e: v="BAD "+str(e)[:70]+" tail="+repr(j[-8:])
        return m,v,c["finish_reason"],len(s),d.get("provider"),d["usage"].get("cost"),round(time.time()-t)
    except Exception as e: return m,"ERR "+str(e)[:90],round(time.time()-t)
jobs=["google/gemini-3.8-flash"]*8+["google/gemini-3.1-pro-preview"]*5+["google/gemini-4-hydrogen"]*5
with ThreadPoolExecutor(18) as ex:
    for r in ex.map(run,jobs): print(*r,sep=" | ",flush=True)
