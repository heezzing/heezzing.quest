"use client";
// 말하기 / 다시 말하기
import { useEffect, useRef, useState } from "react";
import { startVoice, type VoiceMode, type VoiceResult, type VoiceSession } from "@/lib/opic-voice";
import { OPIC_ORDER, type OpicQuestion } from "@/lib/opic-questions";
import { Big, MUTED, QuestionPanel, Steps } from "./parts";

interface SpeakStepProps {
  q: OpicQuestion;
  again: boolean;
  mode: VoiceMode;
  onDone: (result: VoiceResult) => Promise<void>; // 저장까지 끝나면 다음 화면으로
}

type Phase = "ready" | "starting" | "on" | "saving" | "unsaved";

const micError = (e: unknown) => {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError") return "마이크가 막혀 있어요. 주소창 왼쪽 버튼 → 웹사이트 설정에서 마이크를 허용하고 다시 눌러 주세요.";
  if (name === "NotFoundError") return "마이크를 찾지 못했어요.";
  return "녹음을 시작하지 못했어요. 사파리로 열었는지 확인하고 다시 눌러 주세요.";
};

export default function SpeakStep({ q, again, mode, onDone }: SpeakStepProps) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [secs, setSecs] = useState(0);
  const [error, setError] = useState("");
  const session = useRef<VoiceSession | null>(null);
  const result = useRef<VoiceResult | null>(null);
  const gone = useRef(false);

  // 화면을 떠나면 마이크를 끈다
  useEffect(() => {
    gone.current = false;
    return () => { gone.current = true; session.current?.stop(); session.current = null; };
  }, []);

  useEffect(() => {
    if (phase !== "on") return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  async function save() {
    setPhase("saving");
    setError("");
    try {
      await onDone(result.current!);
    } catch {
      setPhase("unsaved");
      setError("저장하지 못했어요. 말한 내용은 남아 있으니, 인터넷을 확인하고 다시 저장해 주세요.");
    }
  }

  async function press() {
    if (phase === "on") {
      const s = session.current!;
      session.current = null;
      setPhase("saving");
      result.current = await s.stop();
      return save();
    }
    setPhase("starting");
    setError("");
    try {
      const s = await startVoice(mode);
      if (gone.current) { s.stop(); return; }
      session.current = s;
      setSecs(0);
      setPhase("on");
    } catch (e) {
      setPhase("ready");
      setError(micError(e));
    }
  }

  return (
    <>
      <Steps now={again ? 4 : 2} />
      <QuestionPanel q={q} disabled={phase !== "ready"} />
      {again ? (
        <p className="text-center">예시는 가렸어요. 내 이야기로 한 번 더 말해요.</p>
      ) : (
        <div className="text-center">
          <p className="text-lg font-bold">{OPIC_ORDER.join(" → ")}</p>
          <p className={MUTED}>두 문장이면 충분해요. 틀려도 계속 말해요.</p>
        </div>
      )}
      {phase === "unsaved" ? (
        <Big onClick={save}>다시 저장</Big>
      ) : (
        <button
          onClick={press}
          disabled={phase === "starting" || phase === "saving"}
          className={`mx-auto block size-36 rounded-full text-xl font-bold text-white disabled:opacity-60 ${phase === "on" ? "bg-[#b91c1c] ring-8 ring-[#ef4444]/40" : "bg-[#dc2626]"}`}
        >
          {phase === "on" ? "다 했어요" : phase === "saving" ? "저장 중" : "말하기"}
        </button>
      )}
      <p className={`text-center ${MUTED}`}>{phase === "on" ? `듣고 있어요 · ${secs}초` : phase === "ready" ? "누르고 말해요" : ""}</p>
      {error && <p role="alert" className="rounded-lg border border-[#ef4444] p-3">{error}</p>}
    </>
  );
}
