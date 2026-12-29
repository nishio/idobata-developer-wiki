/-
抽出の直列化（PR 641）のモデル

対象: 本家 main の 20b7e15、vision/idea-discussion/backend の
  workers/extractionWorker.ts（processExtraction・runExtraction・takeUntilMessage）と
  controllers/chatController.ts の 306-320 行・711-735 行。
1 つの会話（スレッド）と、1 つのサーバーのプロセスを扱う。
発言の数・抽出の数・LLM が返す意見の数に上限は無い。
-/

namespace Idobata.Extraction

/-- 関数の 1 点だけを書き換える -/
def upd {α : Type} (f : Nat → α) (i : Nat) (v : α) : Nat → α :=
  fun k => if k = i then v else f k

/-- 抽出 1 回の進み具合 -/
inductive Phase where
  /-- `previous.then(...)` で、前の抽出が終わるのを待っている（extractionWorker.ts:332） -/
  | waiting
  /-- 会話を読み終え、LLM の返事を待っている（377-486） -/
  | llm
  /-- LLM が返した追加を 1 件ずつ保存している（517-550） -/
  | saving
  /-- 終わった。成功・早い return・例外のどれでも同じ（334 の `settled`） -/
  | settled
  deriving DecidableEq, Repr

/-- 抽出 1 回（processExtraction の呼び出し 1 回） -/
structure Job where
  /-- 担当する発言の送信時刻（chatController.ts:306・723 の `messageSentAt`） -/
  sentAt : Nat
  /-- この抽出を起こした発言の位置。コードは持たない（証明のための記録） -/
  origin : Nat
  /-- `previous`。待つ相手の抽出。none は `Promise.resolve()`（extractionWorker.ts:331） -/
  pred : Option Nat
  phase : Phase
  /-- 読んだ会話のうち「最新の発言」として LLM に渡した発言の位置（353-361、105-115） -/
  target : Option Nat
  /-- 会話を読めずに終わった（378-383、または 377 の例外） -/
  readFailed : Bool
  /-- 読んだ時点で会話に記録されていた「抽出済み」の意見（389-390） -/
  known : List Nat
  /-- LLM が返した追加のうち、まだ保存していない数（501・517） -/
  todo : Nat
  /-- この抽出が保存した意見（532・541） -/
  added : List Nat
  /-- 336-339 行（`lastChatExtractions` の後始末）を通ったか -/
  cleaned : Bool

/-- 1 つの会話と、その抽出の待ち行列 -/
structure State where
  /-- 会話に保存された参加者の発言の数 -/
  m : Nat
  /-- 発言の位置（DB の並び順）から、送信時刻（ミリ秒）へ -/
  ts : Nat → Nat
  /-- 発言の位置から、その発言の `setTimeout` が起こした抽出へ。none は、まだ起こしていない（chatController.ts:715） -/
  jobOf : Nat → Option Nat
  /-- processExtraction が呼ばれた回数 -/
  n : Nat
  jobs : Nat → Job
  /-- `lastChatExtractions.get(threadId)`（extractionWorker.ts:313） -/
  tail : Option Nat
  /-- 会話の `extractedProblemIds`・`extractedSolutionIds` -/
  recorded : List Nat
  /-- 次に保存する意見の ID -/
  nextOpinion : Nat
  /-- 保存した意見を会話に記録する前に、例外で終わった抽出がある。証明のための記録 -/
  partialFailure : Bool

/-- 始めの状態。発言も抽出も無い -/
def init : State where
  m := 0
  ts := fun _ => 0
  jobOf := fun _ => none
  n := 0
  jobs := fun _ =>
    { sentAt := 0, origin := 0, pred := none, phase := .waiting, target := none,
      readFailed := false, known := [], todo := 0, added := [], cleaned := false }
  tail := none
  recorded := []
  nextOpinion := 0
  partialFailure := false

/-- 抽出の側の 1 手 -/
inductive WStep : State → State → Prop where
  /-- 前の抽出が終わり、runExtraction が始まって会話を読む（extractionWorker.ts:332・365-390）。
      `q` は、担当の送信時刻を持つ最初の発言（takeUntilMessage の `findIndex`、353-356） -/
  | start (s : State) (j q : Nat) (hj : j < s.n)
      (hw : (s.jobs j).phase = .waiting)
      (hpred : ∀ p, (s.jobs j).pred = some p → (s.jobs p).phase = .settled)
      (hq : q < s.m) (hts : s.ts q = (s.jobs j).sentAt)
      (hfirst : ∀ r, r < q → s.ts r ≠ (s.jobs j).sentAt) :
      WStep s { s with
        jobs := upd s.jobs j
          { s.jobs j with phase := .llm, target := some q, known := s.recorded } }
  /-- 会話が無い・読めない（378-383、758） -/
  | startFail (s : State) (j : Nat) (hj : j < s.n)
      (hw : (s.jobs j).phase = .waiting)
      (hpred : ∀ p, (s.jobs j).pred = some p → (s.jobs p).phase = .settled) :
      WStep s { s with
        jobs := upd s.jobs j { s.jobs j with phase := .settled, readFailed := true } }
  /-- LLM が追加を `k` 件返した（481-515）。0 件でもよい -/
  | llmOk (s : State) (j k : Nat) (hj : j < s.n) (h : (s.jobs j).phase = .llm) :
      WStep s { s with jobs := upd s.jobs j { s.jobs j with phase := .saving, todo := k } }
  /-- LLM の呼び出しが例外・返事の形が違う（463-499、758） -/
  | llmFail (s : State) (j : Nat) (hj : j < s.n) (h : (s.jobs j).phase = .llm) :
      WStep s { s with jobs := upd s.jobs j { s.jobs j with phase := .settled } }
  /-- 追加を 1 件保存する（522-549） -/
  | save (s : State) (j : Nat) (hj : j < s.n) (h : (s.jobs j).phase = .saving)
      (ht : 0 < (s.jobs j).todo) :
      WStep s { s with
        jobs := upd s.jobs j
          { s.jobs j with todo := (s.jobs j).todo - 1, added := (s.jobs j).added ++ [s.nextOpinion] },
        nextOpinion := s.nextOpinion + 1 }
  /-- 追加と更新を終え、保存した意見を会話に記録して終わる（623-636） -/
  | record (s : State) (j : Nat) (hj : j < s.n) (h : (s.jobs j).phase = .saving)
      (ht : (s.jobs j).todo = 0) :
      WStep s { s with
        jobs := upd s.jobs j { s.jobs j with phase := .settled },
        recorded := s.recorded ++ (s.jobs j).added }
  /-- 保存・更新の途中で例外（517-632 のどの await でも。758）。会話には記録しない -/
  | throwMid (s : State) (j : Nat) (hj : j < s.n) (h : (s.jobs j).phase = .saving) :
      WStep s { s with
        jobs := upd s.jobs j { s.jobs j with phase := .settled },
        partialFailure := s.partialFailure || !(s.jobs j).added.isEmpty }
  /-- `await settled` の続き。自分が最後なら `lastChatExtractions` から消す（336-339） -/
  | cleanup (s : State) (j : Nat) (hj : j < s.n) (h : (s.jobs j).phase = .settled)
      (hc : (s.jobs j).cleaned = false) :
      WStep s { s with
        jobs := upd s.jobs j { s.jobs j with cleaned := true },
        tail := if s.tail = some j then none else s.tail }

/-- 1 手 -/
inductive Step : State → State → Prop where
  /-- 発言を会話に保存する（chatController.ts:306-320・711）。時刻 `t` に制約は無い（同じミリ秒もありうる） -/
  | send (s : State) (t : Nat) :
      Step s { s with m := s.m + 1, ts := upd s.ts s.m t, jobOf := upd s.jobOf s.m none }
  /-- `setTimeout` の中で processExtraction を呼ぶ。待ち行列の最後につなぐ（chatController.ts:715-727、
      extractionWorker.ts:330-335。同期の区間なので 1 手） -/
  | enqueue (s : State) (p : Nat) (hp : p < s.m) (hnone : s.jobOf p = none) :
      Step s { s with
        n := s.n + 1,
        jobOf := upd s.jobOf p (some s.n),
        jobs := upd s.jobs s.n
          { sentAt := s.ts p, origin := p, pred := s.tail, phase := .waiting, target := none,
            readFailed := false, known := [], todo := 0, added := [], cleaned := false },
        tail := some s.n }
  | work {s s' : State} (h : WStep s s') : Step s s'

/-- 始めの状態から、何手かで着ける状態 -/
inductive Reachable : State → Prop where
  | init : Reachable init
  | step {s s' : State} (h : Reachable s) (hs : Step s s') : Reachable s'

/-- 待ち行列の不変条件 -/
structure QInv (s : State) : Prop where
  /-- 表にあるのは、いちばん新しい抽出 -/
  tailLast : ∀ t, s.tail = some t → t + 1 = s.n
  /-- 待つ相手は、1 つ前の抽出 -/
  predPrev : ∀ j, j < s.n → ∀ p, (s.jobs j).pred = some p → p + 1 = j
  /-- 待つ相手が無いなら、前の抽出はすべて終わっている -/
  predNone : ∀ j, j < s.n → (s.jobs j).pred = none → ∀ i, i < j → (s.jobs i).phase = .settled
  /-- 表が空なら、すべての抽出が終わっている -/
  tailNone : s.tail = none → ∀ i, i < s.n → (s.jobs i).phase = .settled
  /-- 始まった抽出より前の抽出は、すべて終わっている -/
  fifo : ∀ j, j < s.n → (s.jobs j).phase ≠ .waiting → ∀ i, i < j → (s.jobs i).phase = .settled
  /-- 後始末を終えた抽出は、終わっていて、表に残っていない -/
  cleanedDone : ∀ j, j < s.n → (s.jobs j).cleaned = true →
    (s.jobs j).phase = .settled ∧ s.tail ≠ some j

theorem qinv_init : QInv init := by
  constructor <;> simp [init]

/-- 発言の保存は、待ち行列の不変条件を保つ -/
theorem qinv_send {s : State} (hi : QInv s) (t : Nat) :
    QInv { s with m := s.m + 1, ts := upd s.ts s.m t, jobOf := upd s.jobOf s.m none } := by
  obtain ⟨h0, h1, h2, h3, h4, h5⟩ := hi
  constructor <;> grind

/-- 抽出を待ち行列につなぐ手は、待ち行列の不変条件を保つ -/
theorem qinv_enqueue {s : State} (hi : QInv s) (p : Nat) :
    QInv { s with
      n := s.n + 1,
      jobOf := upd s.jobOf p (some s.n),
      jobs := upd s.jobs s.n
        { sentAt := s.ts p, origin := p, pred := s.tail, phase := .waiting, target := none,
          readFailed := false, known := [], todo := 0, added := [], cleaned := false },
      tail := some s.n } := by
  obtain ⟨h0, h1, h2, h3, h4, h5⟩ := hi
  constructor <;> simp only [upd] <;> grind

/-- 待つ相手が終わっている抽出より前の抽出は、すべて終わっている。
    `predPrev`（待つ相手は 1 つ前）と `fifo`（1 つ前より前はすべて終わっている）を組み合わせる -/
theorem before_settled {s : State} (hi : QInv s) (j : Nat) (hj : j < s.n)
    (hpred : ∀ p, (s.jobs j).pred = some p → (s.jobs p).phase = .settled) :
    ∀ i, i < j → (s.jobs i).phase = .settled := by
  intro i hij
  cases hp : (s.jobs j).pred with
  | none => exact hi.predNone j hj hp i hij
  | some p =>
    have hp1 : p + 1 = j := hi.predPrev j hj p hp
    have hps : (s.jobs p).phase = .settled := hpred p hp
    by_cases hip : i = p
    · rw [hip]; exact hps
    · exact hi.fifo p (by omega) (by rw [hps]; decide) i (by omega)

/-- 表にある抽出が終わっていれば、すべての抽出が終わっている。
    `tailLast`（表にあるのは最後の抽出）と `fifo` を組み合わせる -/
theorem all_settled_of_tail {s : State} (hi : QInv s) (j : Nat) (hj : j < s.n)
    (h : (s.jobs j).phase = .settled) (ht : s.tail = some j) :
    ∀ i, i < s.n → (s.jobs i).phase = .settled := by
  intro i hin
  have hn : j + 1 = s.n := hi.tailLast j ht
  by_cases hij : i = j
  · rw [hij]; exact h
  · exact hi.fifo j hj (by rw [h]; decide) i (by omega)

/-- 抽出の側のどの手も、待ち行列の不変条件を保つ -/
theorem qinv_wstep {s s' : State} (hi : QInv s) (h : WStep s s') : QInv s' := by
  have hq := hi
  obtain ⟨h0, h1, h2, h3, h4, h5⟩ := hi
  cases h
  case start j q hj hw hpred hq' hts hfirst =>
    have key := before_settled hq j hj hpred
    constructor
    case tailLast => grind
    all_goals (simp only [upd]; grind)
  case startFail j hj hw hpred =>
    have key := before_settled hq j hj hpred
    constructor
    case tailLast => grind
    all_goals (simp only [upd]; grind)
  case cleanup j hj h hc =>
    have key := all_settled_of_tail hq j hj h
    constructor
    case tailLast => grind
    all_goals (simp only [upd]; grind)
  all_goals
    constructor
    case tailLast => grind
    all_goals (simp only [upd]; grind)

theorem qinv_step {s s' : State} (hi : QInv s) (h : Step s s') : QInv s' := by
  cases h with
  | work hw => exact qinv_wstep hi hw
  | send => exact qinv_send hi _
  | enqueue => exact qinv_enqueue hi _

/-- 到達できるどの状態でも、待ち行列の不変条件が成り立つ -/
theorem qinv_reachable {s : State} (h : Reachable s) : QInv s := by
  induction h with
  | init => exact qinv_init
  | step _ hs ih => exact qinv_step ih hs

/-- 抽出が走っている（会話を読んでから、終わるまで） -/
def Job.running (job : Job) : Prop := job.phase = .llm ∨ job.phase = .saving

/-- **同じ会話の抽出は重ならない。** 到達できるどの状態でも、走っている抽出は高々 1 つ -/
theorem mutex {s : State} (h : Reachable s) (i j : Nat) (hi : i < s.n) (hj : j < s.n)
    (ri : (s.jobs i).running) (rj : (s.jobs j).running) : i = j := by
  have f := (qinv_reachable h).fifo
  unfold Job.running at ri rj
  rcases Nat.lt_trichotomy i j with hlt | heq | hgt
  · have hs := f j hj (by rcases rj with r | r <;> rw [r] <;> decide) i hlt
    rcases ri with r | r <;> rw [r] at hs <;> cases hs
  · exact heq
  · have hs := f i hi (by rcases ri with r | r <;> rw [r] <;> decide) j hgt
    rcases rj with r | r <;> rw [r] at hs <;> cases hs

end Idobata.Extraction
