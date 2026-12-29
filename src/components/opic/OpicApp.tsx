"use client";
// ============================================================
// 오픽 말하기 연습 (초보용)
// 듣기 → 1분 생각 → 말하기 → 예시 → 다시 말하기 → 비교
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { dropAudio, keepAudio, say, stopSaying, type VoiceMode, type VoiceResult } from "@/lib/opic-voice";
import { OPIC_ORDER, OPIC_QUESTIONS, OPIC_TYPES, type OpicQuestion, type OpicType } from "@/lib/opic-questions";
import type { OpicPractice } from "@/types";
import SpeakStep from "./SpeakStep";
import { Big, CopyButton, MUTED, Panel, QuestionPanel, REVIEW_DAYS, Said, Small, Steps, questionOf } from "./parts";

type View =
  | { name: "home" }
  | { name: "listen" | "think" | "speak"; q: OpicQuestion }
  | { name: "example" | "again" | "compare"; q: OpicQuestion; id: number };

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

async function send(url: string, method: string, body?: object) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

// ---------- 말하기 방식 (이 기기에만 저장) ----------
const MODE_KEY = "opic-voice-mode";
const MODES: Record<VoiceMode, string> = { both: "녹음 + 글로 바꾸기", text: "글로 바꾸기만", audio: "녹음만" };
const watchMode = (f: () => void) => {
  window.addEventListener(MODE_KEY, f);
  return () => window.removeEventListener(MODE_KEY, f);
};
const readMode = (): VoiceMode => {
  const m = localStorage.getItem(MODE_KEY);
  return m === "text" || m === "audio" ? m : "both";
};
function writeMode(m: VoiceMode) {
  localStorage.setItem(MODE_KEY, m);
  window.dispatchEvent(new Event(MODE_KEY));
}

export default function OpicApp({ initial, today }: { initial: OpicPractice[]; today: string }) {
  const router = useRouter();
  const [recs, setRecs] = useState(initial);
  const [view, setView] = useState<View>({ name: "home" });
  const [unsaved, setUnsaved] = useState<{ id: number; fields: Partial<OpicPractice> } | null>(null);
  const mode = useSyncExternalStore(watchMode, readMode, () => "both" as VoiceMode);

  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  useEffect(() => stopSaying, []);

  function go(next: View) {
    stopSaying();
    setView(next);
  }

  const patch = (id: number, fields: Partial<OpicPractice>) =>
    setRecs((all) => all.map((r) => (r.id === id ? { ...r, ...fields } : r)));

  // 글을 직접 적었을 때: 화면에 먼저 반영하고, 저장이 안 되면 다시 저장할 수 있게 둔다
  async function edit(id: number, fields: Partial<OpicPractice>) {
    patch(id, fields);
    const all = { ...(unsaved?.id === id ? unsaved.fields : {}), ...fields };
    try {
      await send(`/api/opic/${id}`, "PUT", all);
      setUnsaved(null);
    } catch {
      setUnsaved({ id, fields: all });
    }
  }

  async function finishFirst(q: OpicQuestion, r: VoiceResult) {
    const { data } = await send("/api/opic", "POST", { qid: q.id, first_text: r.text, first_secs: r.secs });
    await keepAudio(data.id, "first", r.audio);
    setRecs((all) => [data, ...all]);
    go({ name: "example", q, id: data.id });
  }

  async function finishSecond(q: OpicQuestion, rec: OpicPractice, r: VoiceResult) {
    const fields = { take: rec.take, second_text: r.text, second_secs: r.secs };
    await send(`/api/opic/${rec.id}`, "PUT", fields);
    await keepAudio(rec.id, "second", r.audio);
    patch(rec.id, { ...fields, done: 1 });
    router.refresh(); // 홈의 경험치도 새로 계산되게
    go({ name: "compare", q, id: rec.id });
  }

  async function remove(id: number) {
    if (!confirm("이 기록과 녹음을 지울까요? 되돌릴 수 없어요.")) return;
    try {
      await send(`/api/opic/${id}`, "DELETE");
      await dropAudio(id);
      setRecs((all) => all.filter((r) => r.id !== id));
    } catch {
      alert("지우지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.");
    }
  }

  const rec = "id" in view ? recs.find((r) => r.id === view.id) : undefined;

  return (
    <div className="mx-auto max-w-xl space-y-5 pt-4 text-base break-keep">
      {unsaved && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-[#ef4444] p-3">
          <span>적은 글이 아직 저장되지 않았어요.</span>
          <Small onClick={() => edit(unsaved.id, unsaved.fields)}>다시 저장</Small>
        </div>
      )}

      {view.name === "home" && <Home recs={recs} today={today} mode={mode} go={go} edit={edit} remove={remove} />}

      {view.name === "listen" && (
        <>
          <Steps now={0} />
          <QuestionPanel q={view.q} />
          <Big onClick={() => go({ name: "think", q: view.q })}>1분 생각하기</Big>
        </>
      )}

      {view.name === "think" && <Think q={view.q} onNext={() => go({ name: "speak", q: view.q })} />}

      {view.name === "speak" && (
        <SpeakStep key="first" q={view.q} again={false} mode={mode} onDone={(r) => finishFirst(view.q, r)} />
      )}

      {view.name === "example" && rec && (
        <>
          <Steps now={3} />
          <Said rec={rec} slot="first" title="내가 한 말" onText={(t) => edit(rec.id, { first_text: t })} />
          <Panel>
            <h2 className="font-bold">다른 사람의 쉬운 예시</h2>
            <p className={`text-sm ${MUTED}`}>외우지 말고 듣기만 해요. 누르면 한 문장씩 들려요. 안 들리면 무음 모드를 끄고 음량을 올려 주세요.</p>
            {view.q.ex.map(([en, ko]) => (
              <button key={en} onClick={() => say(en)} className="block w-full rounded-lg border border-[#475569] p-3 text-left active:border-[#22c55e]">
                <span className="block font-bold">{en}</span>
                <span className={`block text-sm ${MUTED}`}>{ko}</span>
              </button>
            ))}
            <Small className="w-full" onClick={() => say(view.q.ex.map(([en]) => en).join(" "))}>전체 듣기</Small>
          </Panel>
          <label className="block space-y-2">
            <span className="block font-bold">가져올 표현 하나</span>
            <span className={`block text-sm ${MUTED}`}>내 이야기에 쓰고 싶은 표현만 적어요. 없으면 비워 둬도 돼요.</span>
            <input
              value={rec.take}
              onChange={(e) => patch(rec.id, { take: e.target.value })}
              autoCapitalize="none"
              autoComplete="off"
              lang="en"
              className="min-h-12 w-full rounded-lg border border-[#475569] bg-[#0f172a] px-3 text-base"
            />
          </label>
          <Big onClick={() => go({ name: "again", q: view.q, id: rec.id })}>안 보고 다시 말하기</Big>
        </>
      )}

      {view.name === "again" && rec && (
        <SpeakStep key="second" q={view.q} again mode={mode} onDone={(r) => finishSecond(view.q, rec, r)} />
      )}

      {view.name === "compare" && rec && (
        <>
          <Steps now={5} />
          <h1 className="text-xl font-bold">두 번 말했어요! <span className="text-[#22c55e]">+10 EXP</span></h1>
          <Said rec={rec} slot="first" title="처음" onText={(t) => edit(rec.id, { first_text: t })} />
          <Said rec={rec} slot="second" title="두 번째" onText={(t) => edit(rec.id, { second_text: t })} />
          {rec.take && <p>가져온 표현: <b>{rec.take}</b></p>}
          <CopyButton rec={rec} big />
          <p className={`text-sm ${MUTED}`}>Claude 앱에 붙여 넣으면 같이 고칠 수 있어요. 이 질문은 {REVIEW_DAYS}일 뒤에 다시 나와요.</p>
        </>
      )}

      {view.name !== "home" && (
        <button onClick={() => go({ name: "home" })} className={`min-h-11 underline ${MUTED}`}>처음 화면으로</button>
      )}
    </div>
  );
}

// ---------- 1분 생각 ----------
function Think({ q, onNext }: { q: OpicQuestion; onNext: () => void }) {
  const [left, setLeft] = useState(60);
  const type = OPIC_TYPES[q.type];

  useEffect(() => {
    const end = Date.now() + 60_000;
    const t = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <Steps now={1} />
      <div>
        <h1 className="text-xl font-bold">무슨 말을 할지 한국어로 떠올려요</h1>
        <p className={MUTED}>영작은 하지 않아도 돼요.</p>
      </div>
      <p className="font-bold">{q.ko}</p>
      <p className="text-4xl font-bold tabular-nums text-[#22c55e]">{left || "이제 말해 볼까요?"}</p>
      <Panel>
        <dl className="space-y-3">
          {OPIC_ORDER.map((name, i) => (
            <div key={name} className="flex gap-3">
              <dt className={`w-14 shrink-0 ${MUTED}`}>{name}</dt>
              <dd>
                <span className="font-bold">{type.starts[i]}</span>
                {i === 2 && <span className={`block text-sm ${MUTED}`}>{type.detail}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Panel>
      <p className={`text-sm ${MUTED}`}>말이 막히면 <b>Let me think.</b>라고 해도 돼요.</p>
      <Big onClick={onNext}>말하러 가기</Big>
    </>
  );
}

// ---------- 처음 화면 ----------
interface HomeProps {
  recs: OpicPractice[];
  today: string;
  mode: VoiceMode;
  go: (v: View) => void;
  edit: (id: number, fields: Partial<OpicPractice>) => void;
  remove: (id: number) => void;
}

function Home({ recs, today, mode, go, edit, remove }: HomeProps) {
  const [openId, setOpenId] = useState<number | null>(null);

  const last = new Map<string, string>(); // 질문 id → 마지막으로 끝낸 날
  for (const r of recs) if (r.done && !last.has(r.qid)) last.set(r.qid, r.practiced_on);
  const oldest = OPIC_QUESTIONS.filter((q) => last.has(q.id)).sort((a, b) => last.get(a.id)!.localeCompare(last.get(b.id)!));
  const isDue = (q: OpicQuestion) => last.has(q.id) && daysBetween(last.get(q.id)!, today) >= REVIEW_DAYS;

  const due = oldest.find(isDue);
  const next = due ?? OPIC_QUESTIONS.find((q) => !last.has(q.id)) ?? oldest[0];
  const paused = recs.find((r) => !r.done && r.practiced_on === today && questionOf(r.qid));
  const topics = [...new Set(OPIC_QUESTIONS.map((q) => q.topic))];
  const types = Object.keys(OPIC_TYPES) as OpicType[];

  // 듣기 화면으로 가면서 바로 읽어 준다 (아이폰은 누른 순간에만 소리를 낼 수 있음)
  function begin(q: OpicQuestion) {
    go({ name: "listen", q });
    say(q.en);
  }

  return (
    <>
      <div>
        <p className="text-xs uppercase tracking-widest text-[#94a3b8]">Speaking</p>
        <h1 className="text-xl font-bold">OPIc 말하기</h1>
      </div>

      <Panel>
        <p className={`text-sm ${MUTED}`}>{due ? `${daysBetween(last.get(due.id)!, today)}일 전에 한 질문이에요. 다시 해 볼까요?` : "다음 질문"}</p>
        <p className="text-xl font-bold leading-snug">{next.ko}</p>
        <p className={`text-sm ${MUTED}`}>{next.topic} · {OPIC_TYPES[next.type].name}</p>
        <Big onClick={() => begin(next)}>시작하기</Big>
        {paused && (
          <Small className="w-full" onClick={() => go({ name: "example", q: questionOf(paused.qid)!, id: paused.id })}>하던 질문 이어서 하기</Small>
        )}
      </Panel>

      <section className="space-y-2">
        <h2 className="font-bold">주제별로 채워 가기</h2>
        <p className={`text-sm ${MUTED}`}>눌러서 골라도 돼요. {REVIEW_DAYS}일이 지나면 다시 할 때가 돼요.</p>
        <table className="w-full table-fixed text-sm">
          <thead>
            <tr className={`text-left ${MUTED}`}>
              <th scope="col" className="w-16 py-1 font-normal">주제</th>
              {types.map((t) => <th key={t} scope="col" className="px-1 font-normal">{OPIC_TYPES[t].name}</th>)}
            </tr>
          </thead>
          <tbody>
            {topics.map((topic) => (
              <tr key={topic}>
                <th scope="row" className="text-left">{topic}</th>
                {types.map((t) => {
                  const q = OPIC_QUESTIONS.find((x) => x.topic === topic && x.type === t);
                  return (
                    <td key={t} className="p-1">
                      {q && (
                        <button
                          onClick={() => begin(q)}
                          aria-label={`${q.ko} ${isDue(q) ? "다시 할 때" : last.has(q.id) ? "했어요" : "아직"}`}
                          className={`min-h-11 w-full rounded-lg border ${isDue(q) ? "border-dashed border-[#22c55e]" : last.has(q.id) ? "border-[#22c55e] bg-[#22c55e]/20" : "border-[#475569] text-[#94a3b8]"}`}
                        >
                          {isDue(q) ? "다시" : last.has(q.id) ? "했어요" : "아직"}
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-2">
        <h2 className="font-bold">내 기록</h2>
        {!recs.length && <p className={MUTED}>아직 없어요. 첫 질문을 시작해 보세요.</p>}
        {recs.map((r) => (
          <div key={r.id} className="border-t border-[#334155]">
            <button aria-expanded={openId === r.id} onClick={() => setOpenId(openId === r.id ? null : r.id)} className="min-h-12 w-full py-2 text-left">
              <span className={`text-sm ${MUTED}`}>{r.practiced_on}{r.done ? "" : " · 하다 멈춤"}</span>
              <span className="block">{questionOf(r.qid)?.ko ?? r.qid}</span>
            </button>
            {openId === r.id && (
              <div className="space-y-3 pb-4">
                <Said rec={r} slot="first" title="처음" onText={(t) => edit(r.id, { first_text: t })} />
                {!!r.done && <Said rec={r} slot="second" title="두 번째" onText={(t) => edit(r.id, { second_text: t })} />}
                {r.take && <p>가져온 표현: <b>{r.take}</b></p>}
                <CopyButton rec={r} />
                <button onClick={() => remove(r.id)} className="min-h-11 text-[#f87171] underline">이 기록 지우기</button>
              </div>
            )}
          </div>
        ))}
      </section>

      <details className="border-t border-[#334155] pt-3">
        <summary className="min-h-11 cursor-pointer">말이 글로 안 바뀌거나 녹음이 안 되나요?</summary>
        <div className="space-y-3 pt-2">
          <p className={`text-sm ${MUTED}`}>아이폰에서는 둘을 같이 못 할 수도 있어요. 그럴 때는 하나만 골라 주세요.</p>
          {(Object.keys(MODES) as VoiceMode[]).map((m) => (
            <label key={m} className="flex min-h-11 items-center gap-3">
              <input type="radio" name="voice-mode" checked={mode === m} onChange={() => writeMode(m)} className="size-5 accent-[#22c55e]" />
              {MODES[m]}
            </label>
          ))}
        </div>
      </details>

      <p className={`text-sm ${MUTED}`}>녹음은 이 기기에만 남고, 글은 내 계정에 저장돼요. 말을 글로 바꿀 때 음성이 애플이나 구글로 갈 수 있어요.</p>
    </>
  );
}
