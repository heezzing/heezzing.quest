"use client";
// 오픽 화면들이 같이 쓰는 조각
import { ButtonHTMLAttributes, ReactNode, useEffect, useState } from "react";
import { say, loadAudio, type AudioSlot } from "@/lib/opic-voice";
import { OPIC_QUESTIONS, OPIC_TYPES, type OpicQuestion } from "@/lib/opic-questions";
import type { OpicPractice } from "@/types";

export const REVIEW_DAYS = 3;
export const MUTED = "text-[#94a3b8]";
export const questionOf = (qid: string) => OPIC_QUESTIONS.find((q) => q.id === qid);
export const countWords = (t: string) => (t.match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)*/g) ?? []).length;

const STEPS = ["듣기", "생각", "말하기", "예시", "다시", "비교"];

export function Steps({ now }: { now: number }) {
  return (
    <ol className="flex gap-1.5 text-xs">
      {STEPS.map((s, i) => (
        <li
          key={s}
          aria-current={i === now ? "step" : undefined}
          className={`flex-1 border-t-4 pt-1.5 ${i <= now ? "border-[#22c55e]" : "border-[#334155]"} ${i === now ? "font-bold" : MUTED}`}
        >
          {s}
        </li>
      ))}
    </ol>
  );
}

export function Panel({ children }: { children: ReactNode }) {
  return <section className="space-y-3 rounded-xl border border-[#334155] bg-[#1e293b] p-4">{children}</section>;
}

export function Big({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`min-h-14 w-full rounded-xl bg-[#22c55e] px-5 py-3 text-lg font-bold text-[#0f172a] active:bg-[#16a34a] disabled:opacity-40 ${className}`} {...props} />;
}

export function Small({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`min-h-11 rounded-lg border border-[#475569] px-4 py-2 text-base active:border-[#22c55e] disabled:opacity-40 ${className}`} {...props} />;
}

export function QuestionPanel({ q, disabled = false }: { q: OpicQuestion; disabled?: boolean }) {
  return (
    <Panel>
      <p className={`text-sm ${MUTED}`}>{q.topic} · {OPIC_TYPES[q.type].name}</p>
      <p className="text-xl font-bold leading-snug">{q.en}</p>
      <p>{q.ko}</p>
      <div className="flex gap-2">
        <Small className="flex-1" disabled={disabled} onClick={() => say(q.en)}>듣기</Small>
        <Small className="flex-1" disabled={disabled} onClick={() => say(q.en, 0.6)}>천천히 듣기</Small>
      </div>
    </Panel>
  );
}

function AudioPlayer({ id, slot }: { id: number; slot: AudioSlot }) {
  const [url, setUrl] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let made: string | null = null, gone = false;
    loadAudio(id, slot).then((blob) => {
      if (gone) return;
      made = blob ? URL.createObjectURL(blob) : null;
      setUrl(made);
    });
    return () => { gone = true; if (made) URL.revokeObjectURL(made); };
  }, [id, slot]);

  if (url === undefined) return null;
  if (url === null) return <p className={`text-sm ${MUTED}`}>이 기기에는 녹음이 없어요.</p>;
  return <audio controls src={url} className="w-full" />;
}

// 내가 한 말 + 녹음. 글로 안 바뀌었을 때만 직접 적는 칸이 나온다
export function Said({ rec, slot, title, onText }: { rec: OpicPractice; slot: AudioSlot; title: string; onText: (text: string) => void }) {
  const text = slot === "first" ? rec.first_text : rec.second_text;
  const secs = slot === "first" ? rec.first_secs : rec.second_secs;
  const [typing] = useState(!text);
  const [draft, setDraft] = useState("");

  return (
    <Panel>
      <h2 className="text-base font-bold">{title}</h2>
      {typing ? (
        <label className="block space-y-2">
          <span className={`block text-sm ${MUTED}`}>글로 바뀌지 않았어요. 칸을 누르고 키보드의 마이크로 다시 말하거나, 말한 그대로 적어 주세요.</span>
          <textarea
            rows={3}
            lang="en"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => { if (draft.trim() !== text) onText(draft.trim()); }}
            className="w-full rounded-lg border border-[#475569] bg-[#0f172a] p-3 text-base"
          />
        </label>
      ) : (
        <p className="text-lg leading-relaxed">{text}</p>
      )}
      <p className={`text-sm ${MUTED}`}>{text ? `단어 ${countWords(text)}개 · ` : ""}{secs}초</p>
      <AudioPlayer id={rec.id} slot={slot} />
    </Panel>
  );
}

// Claude에 붙여 넣을 글
export function CopyButton({ rec, big = false }: { rec: OpicPractice; big?: boolean }) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  const lines = [
    `[오픽 연습] ${questionOf(rec.qid)?.en ?? rec.qid}`,
    `처음 (${rec.first_secs}초): ${rec.first_text || "(글로 안 바뀜)"}`,
    rec.take && `가져온 표현: ${rec.take}`,
    rec.done && `두 번째 (${rec.second_secs}초): ${rec.second_text || "(글로 안 바뀜)"}`,
    "음성 인식으로 적은 글이라 잘못 적힌 단어가 있을 수 있어. 답, 이유, 자세히, 마무리 중 빠진 것을 알려 주고, 고칠 곳은 한두 개만 쉽게 짚어 줘. 정답 문장은 내가 고쳐 본 다음에 보여 줘.",
  ].filter(Boolean).join("\n");
  const Button = big ? Big : Small;

  return (
    <div className="space-y-2">
      <Button onClick={() => navigator.clipboard.writeText(lines).then(() => setState("ok"), () => setState("fail"))}>
        {state === "ok" ? "복사했어요" : "Claude에게 물어볼 글 복사"}
      </Button>
      {state === "fail" && (
        <>
          <p className={`text-sm ${MUTED}`}>복사가 막혀 있어요. 아래 글을 길게 눌러 복사해 주세요.</p>
          <textarea readOnly rows={6} value={lines} className="w-full rounded-lg border border-[#475569] bg-[#0f172a] p-3 text-base" />
        </>
      )}
    </div>
  );
}
