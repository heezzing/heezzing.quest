"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { displayDate } from "@/lib/date";
import Button from "@/components/ui/Button";
import { MUSCLE_GROUPS, MUSCLE_COLORS } from "@/types";
import type { WorkoutPost, MuscleGroup, Exercise } from "@/types";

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

function emptyExercise(): Exercise {
  return { name: "", weight: "", reps: "", sets: "" };
}

export default function WorkoutModal({ date, post, isAdmin, onClose }: WorkoutModalProps) {
  const router = useRouter();

  const [muscles, setMuscles] = useState<MuscleGroup[]>(
    post ? parseJson<MuscleGroup[]>(post.muscles, []) : []
  );
  const [exercises, setExercises] = useState<Exercise[]>(
    post ? parseJson<Exercise[]>(post.exercises, []) : [emptyExercise()]
  );
  const [content, setContent] = useState(post?.content ?? "");
  const [editing, setEditing] = useState(!post && isAdmin);
  const [loading, setLoading] = useState(false);

  // 부위 토글
  function toggleMuscle(m: MuscleGroup) {
    setMuscles((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
    );
  }

  // 종목 필드 수정
  function updateExercise(idx: number, field: keyof Exercise, value: string) {
    setExercises((prev) =>
      prev.map((ex, i) => (i === idx ? { ...ex, [field]: value } : ex))
    );
  }

  function addExercise() {
    setExercises((prev) => [...prev, emptyExercise()]);
  }

  function removeExercise(idx: number) {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    setLoading(true);
    const body = { muscles, exercises: exercises.filter((e) => e.name.trim()), content };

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

  const parsedMuscles: MuscleGroup[] = post
    ? parseJson<MuscleGroup[]>(post.muscles, [])
    : muscles;
  const parsedExercises: Exercise[] = post
    ? parseJson<Exercise[]>(post.exercises, [])
    : exercises;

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
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#334155]">
          <h2 className="font-semibold text-[#22c55e]">💪 {displayDate(date)}</h2>
          <button onClick={onClose} className="text-[#6b7280] hover:text-[#e5e7eb]">✕</button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">

          {/* ── 부위 체크박스 ── */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">오늘의 루틴</p>
            <div className="flex flex-wrap gap-2">
              {MUSCLE_GROUPS.map((m) => {
                const checked = editing ? muscles.includes(m) : parsedMuscles.includes(m);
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

          {/* ── 운동 종목 목록 ── */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">운동 기록</p>

            {editing ? (
              <div className="space-y-2">
                {/* 컬럼 헤더 */}
                <div className="grid grid-cols-[1fr_70px_60px_60px_24px] gap-1.5 text-xs text-[#6b7280] px-1">
                  <span>운동명</span><span>무게</span><span>횟수</span><span>세트</span><span />
                </div>

                {exercises.map((ex, idx) => (
                  <div key={idx} className="grid grid-cols-[1fr_70px_60px_60px_24px] gap-1.5 items-center">
                    <input
                      type="text"
                      placeholder="스쿼트"
                      value={ex.name}
                      onChange={(e) => updateExercise(idx, "name", e.target.value)}
                      className="rounded border border-[#334155] bg-[#0f172a] px-2 py-1.5 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="60kg"
                      value={ex.weight}
                      onChange={(e) => updateExercise(idx, "weight", e.target.value)}
                      className="rounded border border-[#334155] bg-[#0f172a] px-2 py-1.5 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="10회"
                      value={ex.reps}
                      onChange={(e) => updateExercise(idx, "reps", e.target.value)}
                      className="rounded border border-[#334155] bg-[#0f172a] px-2 py-1.5 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="5세트"
                      value={ex.sets}
                      onChange={(e) => updateExercise(idx, "sets", e.target.value)}
                      className="rounded border border-[#334155] bg-[#0f172a] px-2 py-1.5 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeExercise(idx)}
                      className="text-[#6b7280] hover:text-red-400 text-sm leading-none"
                    >
                      ✕
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addExercise}
                  className="mt-1 flex items-center gap-1 text-xs text-[#22c55e] hover:opacity-80 transition-opacity"
                >
                  + 종목 추가
                </button>
              </div>
            ) : (
              /* 보기 모드 */
              parsedExercises.length === 0 ? (
                <p className="text-sm text-[#6b7280]">기록 없음</p>
              ) : (
                <div className="space-y-1">
                  <div className="grid grid-cols-[1fr_70px_60px_60px] gap-1.5 text-xs text-[#6b7280] px-1 mb-1">
                    <span>운동명</span><span>무게</span><span>횟수</span><span>세트</span>
                  </div>
                  {parsedExercises.map((ex, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_70px_60px_60px] gap-1.5 rounded bg-[#0f172a] px-3 py-2 text-xs text-[#e5e7eb]">
                      <span className="font-medium">{ex.name}</span>
                      <span className="text-[#6b7280]">{ex.weight || "—"}</span>
                      <span className="text-[#6b7280]">{ex.reps || "—"}</span>
                      <span className="text-[#6b7280]">{ex.sets || "—"}</span>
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

          {/* 보기 모드 메모 */}
          {!editing && post?.content && (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">메모</p>
              <p className="text-sm text-[#e5e7eb] whitespace-pre-wrap">{post.content}</p>
            </div>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="px-5 py-4 border-t border-[#334155] flex justify-between items-center">
          {!editing && isAdmin && post && (
            <Button variant="danger" size="sm" onClick={handleDelete} disabled={loading}>삭제</Button>
          )}
          {!editing && !post && isAdmin && (
            <span />
          )}
          {!editing && post && !isAdmin && <span />}

          <div className="flex gap-2 ml-auto">
            {editing ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => { setEditing(false); if (!post) onClose(); }}>
                  취소
                </Button>
                <Button size="sm" onClick={handleSave} disabled={loading}>
                  {loading ? "저장 중..." : "저장"}
                </Button>
              </>
            ) : (
              isAdmin && (
                <Button size="sm" onClick={() => setEditing(true)}>수정</Button>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
