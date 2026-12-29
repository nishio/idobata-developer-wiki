"""1 つの会を、準備 → 参加 → 論点づくり → 結果を見る、の順に通す。usage: session.py <場の番号 1-4>
場の定義は personas-use/<番号>.json。結果は $OUT/<番号>/ に置く（$OUT は repo の外）"""
import json, os, re, subprocess, sys, pathlib
from concurrent.futures import ThreadPoolExecutor
H = pathlib.Path(__file__).resolve().parent; n = sys.argv[1]; s = json.loads((H / f'personas-use/{n}.json').read_text())
out = pathlib.Path(os.environ['OUT']) / n; out.mkdir(parents=True, exist_ok=True); W = pathlib.Path(os.environ['WORK'])
F, A = f'http://localhost:186{n}0', f'http://localhost:186{n}1'; pw = (W / f'data/admin-password{n}').read_text().strip()
TOOL = 'ページは `./ui`（本物のブラウザ。`./ui help` で使い方）で操作する。1 回の Bash で 1 つずつ、パイプなどと組み合わせずに使う。画面の文字は `look`、見た目が大事なときは `shot` して Read で画像を見る。画面を通してだけ行動し、API を直接呼んだり、コードを調べたりしない。'
RULE = '人物の知識・語彙・忍耐・文章の癖で行動する。あなた（AI）が知っていることで補わない。見ていないことを報告に書かない。困らなかったのに困ったと書かない。良かったことも同じように書く。'
def run(name, prompt, rep, model, env={}):
    p = out / f'{name}.{rep}.prompt'; p.write_text(prompt)
    print(subprocess.run([str(H / 'run-persona.sh'), str(out), name, str(p), model, rep], capture_output=True, text=True, env={**os.environ, 'TOOLS': 'Bash,Read', **env}).stdout.strip(), flush=True)
    return (out / name / f'{rep}.md').read_text()
OM, PM = 'claude-opus-5-6', 'claude-sonnet-5-6'
org = run('organizer', f'''これは、意見を集める Web サービスを使って会を開く人の利用者調査です。あなたは下の人物になりきって行動します。
{RULE}\n{TOOL}\n
--- 人物と場 ---\n{s["organizer"]}\n
サーバーを用意してくれた知り合いから、次のメモをもらった:
  参加者用の画面 {F} ／ 管理画面 {A} ／ ログイン admin@example.org ／ パスワード {pw}
  「AI の設定は済ませてあります。使い方の手引きは https://github.com/digitaldemocracy2030/idobata/blob/main/docs/hosting-a-session.md です。システム設定の AI の接続先だけは触らないで」
やること: 今日は**準備だけ**。参加者が来られる状態にする（サイトの名前や説明など、直すべきと気づいたものは直す）。参加者としての見え方も確かめる。参加者に配る案内文を自分の言葉で書く。論点づくりはまだしない。
最後に次の形で報告する:
## 案内文
（参加者にそのまま配る文。URL を含める。前後に説明を付けない）
## 準備でしたこと
## 迷ったこと・困ったこと
（画面の場所、画面の文字の引用、どう思ったか。重い順）
## 良かったこと''', '1-prepare', OM)
m = re.search(r'## 案内文\s*(.*?)\n## 準備', org, re.S); invite = m.group(1).strip() if m else sys.exit('案内文が無い')
print('案内文:', len(invite), '字', flush=True)
def talk(x, ctx):
    return run(x['id'], f'''これは、意見を集める Web サービスの利用者調査です。あなたは下の人物になりきって、参加者として使います。
{RULE}\n{TOOL}
チャットは、この人物が実際に打つ長さと文体で書く（短い、誤字、敬語でない、なども人物どおり）。やめたくなったらやめてよい。AI の返事は待つ（出なければ `./ui wait 10`）。\n
--- 人物 ---\n{x["who"]}\n\n--- 状況 ---\n{ctx}\n届いた案内:\n<案内>\n{invite}\n</案内>\n
終わったら 700 字ほどで報告する:
## したこと（送った発言をそのまま全部書く）
## 迷ったこと・困ったこと（画面の場所と文字の引用つき。重い順。無ければ「無し」）
## AI との会話の感想（言いたいことを言えたか、聞き方は合っていたか）
## 自分の意見がどう扱われると思ったか（画面を見て理解したこと。誰に見えると思うか）
## やめた理由・また使うか''', '2-talk', PM, {'UI_MOBILE': '1' if x.get('mobile') else '0', 'UI_LANG': x.get('lang', 'ja-JP'), 'UI_LOCAL_ONLY': '1'})
def wave(xs, ctx):
    with ThreadPoolExecutor(5) as ex: return list(ex.map(lambda x: talk(x, ctx), xs))
one = [x for x in s['people'] if x.get('wave', 1) == 1]; two = [x for x in s['people'] if x.get('wave') == 2]
wave(one, s['when'])
STEP = '''同じ人物として続ける。{do}\n手引きを見直してもよい。終わったら報告する:
## したこと\n## 出てきた論点とまとめ（画面の文字のまま、全部）\n## 読んで思ったこと（役に立つか、参加者の声が入っているか、変な所や、元の意見に無いことが無いか。元の意見の一覧と見比べる）\n## 迷ったこと・困ったこと（画面の文字の引用つき。重い順。待った時間も）\n## 次に自分がすること'''
if two:
    run('organizer', STEP.format(do=s['midway']), '3-midway', OM); wave(two, s['when2'])
run('organizer', STEP.format(do=s['finish']), '4-finish', OM)
with ThreadPoolExecutor(5) as ex:
    list(ex.map(lambda x: run(x['id'], f'''同じ人物として続ける。{s["after"]}\n前と同じブラウザで、もう一度サイトを開いて結果を見る（案内の URL から）。この人物が普通に見る範囲でよい。600 字ほどで報告する:
## 見たもの\n## 自分の言ったことは入っていたか（どこに、どんな文で。違う意味になっていないか。見つけられたか）\n## 結果を読んで思ったこと\n## 迷ったこと・困ったこと（引用つき。無ければ「無し」）\n## また参加するか、人に勧めるか''', '5-result', PM), [x for x in s['people'] if x.get('back')]))
print('END', n, flush=True)
