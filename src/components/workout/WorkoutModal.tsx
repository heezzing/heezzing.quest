"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { displayDate } from "@/lib/date";
import Button from "@/components/ui/Button";
import { MUSCLE_GROUPS, MUSCLE_COLORS } from "@/types";
import type { WorkoutPost, WorkoutType, MuscleGroup, Exercise, WeightExercise, CardioExercise } from "@/types";

interface WorkoutModalProps {
  date: string;
  post: WorkoutPost | null;
  isAdmin: boolean;
  onClose: () => void;
}

function parseJson<T>(str: string, fallback: T): T {
  try { return JSON.parse(str); }
  catch { return fallback; }
}

function emptyWeight(): WeightExercise {
  return { type: "weight", name: "", weight: "", reps: "", sets: "" };
}

function emptyCardio(): CardioExercise {
  return { type: "cardio", name: "", minutes: "" };
}

// 기존 데이터(type 없는 구버전) 호환 변환
function normalizeExercises(raw: unknown[]): Exercise[] {
  return raw.map((ex) => {
    const e = ex as Record<string, string>;
    if (e.type === "cardio") return e as unknown as CardioExercise;
    return { type: "weight", name: e.name ?? "", weight: e.weight ?? "", reps: e.reps ?? "", sets: e.sets ?? "" } as WeightExercise;
  });
}

export default function WorkoutModal({ date, post, isAdmin, onClose }: WorkoutModalProps) {
  const router = useRouter();

  const initExercises = post
    ? normalizeExercises(parseJson<unknown[]>(post.exercises, []))
    : [];

  const [workoutType, setWorkoutType] = useState<WorkoutType>(post?.workout_type ?? "personal");
  const [muscles, setMuscles] = useState<MuscleGroup[]>(
    post ? parseJson<MuscleGroup[]>(post.muscles, []) : []
  );
  const [exercises, setExercises] = useState<Exercise[]>(initExercises);
  const [content, setContent] = useState(post?.content ?? "");
  const [editing, setEditing] = useState(!post && isAdmin);
  const [loading, setLoading] = useState(false);

  const weights = exercises.filter((e): e is WeightExercise => e.type === "weight");
  const cardios = exercises.filter((e): e is CardioExercise => e.type === "cardio");

  // 부위 토글
  function toggleMuscle(m: MuscleGroup) {
    setMuscles((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  }

  // 웨이트 필드 수정
  function updateWeight(idx: number, field: keyof Omit<WeightExercise, "type">, value: string) {
    const weightIdxs = exercises
      .map((e, i) => e.type === "weight" ? i : -1)
      .filter((i) => i !== -1);
    const realIdx = weightIdxs[idx];
    setExercises((prev) => prev.map((e, i) =>
      i === realIdx ? { ...e, [field]: value } as WeightExercise : e
    ));
  }

  // 유산소 필드 수정
  function updateCardio(idx: number, field: keyof Omit<CardioExercise, "type">, value: string) {
    const cardioIdxs = exercises
      .map((e, i) => e.type === "cardio" ? i : -1)
      .filter((i) => i !== -1);
    const realIdx = cardioIdxs[idx];
    setExercises((prev) => prev.map((e, i) =>
      i === realIdx ? { ...e, [field]: value } as CardioExercise : e
    ));
  }

  function removeExercise(globalIdx: number) {
    setExercises((prev) => prev.filter((_, i) => i !== globalIdx));
  }

  function addWeight() { setExercises((prev) => [...prev, emptyWeight()]); }
  function addCardio() { setExercises((prev) => [...prev, emptyCardio()]); }

  async function handleSave() {
    setLoading(true);
    const filtered = exercises.filter((e) => e.name.trim());
    const body = { workout_type: workoutType, muscles, exercises: filtered, content };

    if (post) {
      await fetch(`/api/workout/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } else {
      await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, ...body }),
      });
    }

    setLoading(false);
    setEditing(false);
    router.refresh();
    onClose();
  }

  async function handleDelete() {
    if (!post || !confirm("정말 삭제할까요?")) return;
    setLoading(true);
    await fetch(`/api/workout/${post.id}`, { method: "DELETE" });
    setLoading(false);
    router.refresh();
    onClose();
  }

  // 보기 모드용 파싱
  const viewMuscles = post ? parseJson<MuscleGroup[]>(post.muscles, []) : muscles;
  const viewExercises = post ? normalizeExercises(parseJson<unknown[]>(post.exercises, [])) : exercises;
  const viewWeights = viewExercises.filter((e): e is WeightExercise => e.type === "weight");
  const viewCardios = viewExercises.filter((e): e is CardioExercise => e.type === "cardio");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#334155] bg-[#1e293b] flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#334155] shrink-0">
          <h2 className="font-semibold text-[#22c55e]">💪 {displayDate(date)}</h2>
          <button onClick={onClose} className="text-[#6b7280] hover:text-[#e5e7eb]">✕</button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">

          {/* ── 개인운동 / PT 토글 ── */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">운동 유형</p>
            <div className="flex gap-2">
              {(["personal", "pt"] as WorkoutType[]).map((t) => {
                const label = t === "personal" ? "개인운동" : "PT";
                const active = editing ? workoutType === t : (post?.workout_type ?? "personal") === t;
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={!editing}
                    onClick={() => editing && setWorkoutType(t)}
                    className="rounded-full border px-4 py-1 text-xs font-semibold transition-all"
                    style={{
                      borderColor: active ? "#22c55e" : "#334155",
                      backgroundColor: active ? "#22c55e22" : "transparent",
                      color: active ? "#22c55e" : "#6b7280",
                      cursor: editing ? "pointer" : "default",
                    }}
                  >
                    {t === "personal" ? "🏋️" : "👨‍🏫"} {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── 부위 체크박스 ── */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">오늘의 루틴</p>
            <div className="flex flex-wrap gap-2">
              {MUSCLE_GROUPS.map((m) => {
                const checked = editing ? muscles.includes(m) : viewMuscles.includes(m);
                const color = MUSCLE_COLORS[m];
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={!editing}
                    onClick={() => editing && toggleMuscle(m)}
                    className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all"
                    style={{
                      borderColor: checked ? color : "#334155",
                      backgroundColor: checked ? `${color}22` : "transparent",
                      color: checked ? color : "#6b7280",
                      cursor: editing ? "pointer" : "default",
                    }}
                  >
                    {checked ? "✓" : "○"} {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── 웨이트 섹션 ── */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">
              🏋️ 웨이트
            </p>
            {editing ? (
              <div className="space-y-2">
                <div className="grid grid-cols-[1fr_68px_58px_58px_20px] gap-1.5 text-xs text-[#6b7280] px-1">
                  <span>운동명</span><span>무게(kg)</span><span>횟수</span><span>세트</span><span />
                </div>
                {weights.map((ex, wIdx) => {
                  const globalIdx = exercises.findIndex(
                    (e, i) => e.type === "weight" && exercises.slice(0, i + 1).filter((x) => x.type === "weight").length === wIdx + 1
                  );
                  return (
                    <div key={wIdx} className="grid grid-cols-[1fr_68px_58px_58px_20px] gap-1.5 items-center">
                      {(["name", "weight", "reps", "sets"] as const).map((field) => (
                        <input
                          key={field}
                          type="text"
                          placeholder={field === "name" ? "스쿼트" : field === "weight" ? "60" : field === "reps" ? "10회" : "5세트"}
                          value={ex[field]}
                          onChange={(e) => updateWeight(wIdx, field, e.target.value)}
                          className="rounded border border-[#334155] bg-[#0f172a] px-2 py-1.5 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                        />
                      ))}
                      <button onClick={() => removeExercise(globalIdx)} className="text-[#6b7280] hover:text-red-400 text-sm">✕</button>
                    </div>
                  );
                })}
                <button onClick={addWeight} className="flex items-center gap-1 text-xs text-[#22c55e] hover:opacity-80 mt-1">
                  + 웨이트 추가
                </button>
              </div>
            ) : (
              viewWeights.length === 0 ? (
                <p className="text-xs text-[#6b7280]">기록 없음</p>
              ) : (
                <div className="space-y-1">
                  <div className="grid grid-cols-[1fr_68px_58px_58px] gap-1.5 text-xs text-[#6b7280] px-1 mb-1">
                    <span>운동명</span><span>무게</span><span>횟수</span><span>세트</span>
                  </div>
                  {viewWeights.map((ex, i) => (
                    <div key={i} className="grid grid-cols-[1fr_68px_58px_58px] gap-1.5 rounded bg-[#0f172a] px-3 py-2 text-xs text-[#e5e7eb]">
                      <span className="font-medium">{ex.name}</span>
                      <span className="text-[#6b7280]">{ex.weight ? `${ex.weight}kg` : "—"}</span>
                      <span className="text-[#6b7280]">{ex.reps || "—"}</span>
                      <span className="text-[#6b7280]">{ex.sets || "—"}</span>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {/* ── 유산소 섹션 ── */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">
              🏃 유산소
            </p>
            {editing ? (
              <div className="space-y-2">
                <div className="grid grid-cols-[1fr_90px_20px] gap-1.5 text-xs text-[#6b7280] px-1">
                  <span>종류</span><span>시간(분)</span><span />
                </div>
                {cardios.map((ex, cIdx) => {
                  const globalIdx = exercises.findIndex(
                    (e, i) => e.type === "cardio" && exercises.slice(0, i + 1).filter((x) => x.type === "cardio").length === cIdx + 1
                  );
                  return (
                    <div key={cIdx} className="grid grid-cols-[1fr_90px_20px] gap-1.5 items-center">
                      <input
                        type="text"
                        placeholder="러닝"
                        value={ex.name}
                        onChange={(e) => updateCardio(cIdx, "name", e.target.value)}
                        className="rounded border border-[#334155] bg-[#0f172a] px-2 py-1.5 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="30"
                        value={ex.minutes}
                        onChange={(e) => updateCardio(cIdx, "minutes", e.target.value)}
                        className="rounded border border-[#334155] bg-[#0f172a] px-2 py-1.5 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                      />
                      <button onClick={() => removeExercise(globalIdx)} className="text-[#6b7280] hover:text-red-400 text-sm">✕</button>
                    </div>
                  );
                })}
                <button onClick={addCardio} className="flex items-center gap-1 text-xs text-[#22c55e] hover:opacity-80 mt-1">
                  + 유산소 추가
                </button>
              </div>
            ) : (
              viewCardios.length === 0 ? (
                <p className="text-xs text-[#6b7280]">기록 없음</p>
              ) : (
                <div className="space-y-1">
                  {viewCardios.map((ex, i) => (
                    <div key={i} className="flex items-center gap-3 rounded bg-[#0f172a] px-3 py-2 text-xs text-[#e5e7eb]">
                      <span className="font-medium">{ex.name}</span>
                      <span className="text-[#22c55e]">{ex.minutes}분</span>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {/* ── 메모 ── */}
          {editing && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">메모 (선택)</p>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="오늘 컨디션, 특이사항..."
                rows={2}
                className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none resize-none"
              />
            </div>
          )}
          {!editing && post?.content && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">메모</p>
              <p className="text-sm text-[#e5e7eb] whitespace-pre-wrap">{post.content}</p>
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="px-5 py-4 border-t border-[#334155] flex items-center shrink-0">
          {!editing && isAdmin && post && (
            <Button variant="danger" size="sm" onClick={handleDelete} disabled={loading}>삭제</Button>
          )}
          <div className="flex gap-2 ml-auto">
            {editing ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => { setEditing(false); if (!post) onClose(); }}>취소</Button>
                <Button size="sm" onClick={handleSave} disabled={loading}>
                  {loading ? "저장 중..." : "저장"}
                </Button>
              </>
            ) : isAdmin && (
              <Button size="sm" onClick={() => setEditing(true)}>수정</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
