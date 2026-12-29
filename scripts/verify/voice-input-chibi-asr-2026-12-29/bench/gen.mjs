// 参考用: いどばたで出そうな発言（架空）を合成音声にする
import {load} from "chibi-runtime/tts"; import fs from "fs";
const T=`駅前の歩道に自転車が止まっていて、ベビーカーで通れないんです。
商店街を歩行者専用にすると、荷物の搬入ができなくなって困ります。
図書館の開館時間を、平日だけでも夜八時まで延ばしてほしいです。
えっと、うちの子が通ってる小学校の、学童保育の定員が足りなくて。
私は賛成ですけど、お年寄りの買い物の足をどうするかは考えないといけないと思います。
ゴミの分別が細かすぎて、外国から来た人には分かりにくいんじゃないかな。
防災無線が聞こえにくいので、スマホにも通知が来るようにしてほしい。
バスの本数が減って、病院に行くのに一時間以上かかるようになりました。
公園でボール遊びが禁止されていて、子どもの遊ぶ場所がありません。
市民の意見を聞くと言いながら、結局もう決まってるんじゃないですか。
その意見には反対です。費用がどれくらいかかるのか、先に示すべきです。
空き家を若い人に安く貸し出せば、移住する人も増えると思うんですよね。
あの、なんていうか、会議の時間が平日の昼間だと、働いてる人は参加できないですよね。
補助金の申請書類が多すぎて、小さい団体では手が回りません。
AIがまとめた意見は、本当に少数の声も拾えているんでしょうか。
マイナンバーカードがなくても、窓口で手続きできるようにしてください。
障害のある人が使えるトイレが、駅の反対側にしかないんです。
給食費の無償化は嬉しいけど、財源はどうするんですか。
夜道が暗くて怖いので、街灯を増やしてほしいです。
太陽光パネルの設置に補助を出すより、断熱改修を優先した方がいいと思う。`.split("\n");
const s=await load("chibi-tts"); console.log(s.voices); fs.mkdirSync("../data/tts",{recursive:true}); const m=[];
T.forEach((t,i)=>{const v=s.voices[i%s.voices.length];const {audio,sampleRate}=s.speak(t,{voice:v});const f=`../data/tts/${i}.f32`;fs.writeFileSync(f,Buffer.from(audio.buffer,audio.byteOffset,audio.byteLength));m.push({f:`${i}.f32`,sampleRate,ref:t})});
fs.writeFileSync("../data/tts/m.json",JSON.stringify(m)); const r=s.reader.read(T[0]); console.log(typeof r==="string"?r.slice(0,400):r);
