"use client";

import { useState } from "react";
import { getCalendarGrid, formatDate, displayDate } from "@/lib/date";
import WorkoutModal from "@/components/workout/WorkoutModal";
import { MUSCLE_GROUPS, MUSCLE_COLORS } from "@/types";
import type { WorkoutPost, MuscleGroup, Exercise, WeightExercise, CardioExercise } from "@/types";

interface WorkoutCalendarProps {
  posts: WorkoutPost[];
  isAdmin: boolean;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parseJson<T>(str: string, fallback: T): T {
  try { return JSON.parse(str); }
  catch { return fallback; }
}

export default function WorkoutCalendar({ posts, isAdmin }: WorkoutCalendarProps) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalDate, setModalDate] = useState<string | null>(null);

  const grid = getCalendarGrid(year, month);

  // date → post 맵
  const postMap = new Map(posts.map((p) => [p.date, p]));

  // 이번 달 기록
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  const monthPosts = posts.filter((p) => p.date.startsWith(monthStr));

  // 이번 달 부위별 횟수
  const muscleCount = Object.fromEntries(MUSCLE_GROUPS.map((m) => [m, 0])) as Record<MuscleGroup, number>;
  monthPosts.forEach((p) => {
    parseJson<MuscleGroup[]>(p.muscles, []).forEach((m) => {
      if (muscleCount[m] !== undefined) muscleCount[m]++;
    });
  });

  // 선택된 날짜 post
  const selectedPost = selectedDate ? postMap.get(selectedDate) ?? null : null;
  const modalPost = modalDate ? postMap.get(modalDate) ?? null : null;

  function prevMonth() {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
    setSelectedDate(null);
  }

  function nextMonth() {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
    setSelectedDate(null);
  }

  function handleDayClick(date: Date) {
    const dateStr = formatDate(date);
    if (postMap.has(dateStr)) {
      // 기록 있는 날 → 상세 패널 토글
      setSelectedDate((prev) => (prev === dateStr ? null : dateStr));
    } else if (isAdmin) {
      // 기록 없는 날 + 관리자 → 작성 모달
      setModalDate(dateStr);
    }
  }

  return (
    <>
      {/* ── 통계 카드 ── */}
      <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">
          {month}월 운동 현황
        </p>
        <div className="flex items-center gap-4 flex-wrap">
          {/* 총 운동일 */}
          <div className="text-center">
            <p className="text-2xl font-bold text-[#22c55e]">{monthPosts.length}</p>
            <p className="text-xs text-[#6b7280]">운동일</p>
          </div>
          <div className="h-8 w-px bg-[#334155]" />
          {/* 부위별 */}
          <div className="flex flex-wrap gap-3">
            {MUSCLE_GROUPS.filter((m) => muscleCount[m] > 0).map((m) => (
              <div key={m} className="flex items-center gap-1">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: MUSCLE_COLORS[m] }}
                />
                <span className="text-xs text-[#e5e7eb]">{m}</span>
                <span className="text-xs font-bold" style={{ color: MUSCLE_COLORS[m] }}>
                  {muscleCount[m]}
                </span>
              </div>
            ))}
            {monthPosts.length === 0 && (
              <p className="text-xs text-[#6b7280]">아직 기록이 없어요</p>
            )}
          </div>
        </div>
      </div>

      {/* ── 달력 ── */}
      <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={prevMonth} className="rounded px-3 py-1 text-sm text-[#6b7280] hover:text-[#e5e7eb] transition-colors">
            ← Prev
          </button>
          <span className="font-semibold text-[#e5e7eb]">{year}년 {month}월</span>
          <button onClick={nextMonth} className="rounded px-3 py-1 text-sm text-[#6b7280] hover:text-[#e5e7eb] transition-colors">
            Next →
          </button>
        </div>

        {/* 요일 헤더 */}
        <div className="mb-1 grid grid-cols-7 text-center">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1 text-xs text-[#6b7280]">{d}</div>
          ))}
        </div>

        {/* 날짜 그리드 */}
        <div className="grid grid-cols-7 gap-1">
          {grid.map((date, i) => {
            if (!date) return <div key={i} className="min-h-[52px]" />;

            const dateStr = formatDate(date);
            const post = postMap.get(dateStr);
            const dayMuscles = post ? parseJson<MuscleGroup[]>(post.muscles, []) : [];
            const isToday = dateStr === formatDate(now);
            const isSelected = dateStr === selectedDate;

            return (
              <button
                key={dateStr}
                onClick={() => handleDayClick(date)}
                className={`
                  min-h-[52px] rounded p-1 text-left align-top transition-all
                  ${isSelected ? "bg-[#22c55e]/15 ring-1 ring-[#22c55e]" : ""}
                  ${!isSelected && post ? "hover:bg-[#334155]/50" : ""}
                  ${!isSelected && !post ? "hover:bg-[#334155]/30" : ""}
                `}
              >
                {/* 날짜 숫자 + PT 뱃지 */}
                <div className="flex items-center gap-0.5 mb-1">
                  <span className={`
                    text-xs leading-none
                    ${isToday ? "font-bold text-[#22c55e]" : post ? "text-[#e5e7eb]" : "text-[#6b7280]"}
                  `}>
                    {date.getDate()}
                  </span>
                  {post?.workout_type === "pt" && (
                    <span className="text-[8px] leading-none text-[#a855f7]">PT</span>
                  )}
                </div>

                {/* 부위 태그 */}
                <div className="flex flex-col gap-0.5">
                  {dayMuscles.slice(0, 3).map((m) => (
                    <span
                      key={m}
                      className="block rounded-sm px-1 text-[9px] leading-[14px] font-medium truncate"
                      style={{
                        backgroundColor: `${MUSCLE_COLORS[m]}22`,
                        color: MUSCLE_COLORS[m],
                      }}
                    >
                      {m}
                    </span>
                  ))}
                  {dayMuscles.length > 3 && (
                    <span className="text-[9px] text-[#6b7280]">+{dayMuscles.length - 3}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 선택된 날짜 상세 패널 ── */}
      {selectedDate && selectedPost && (
        <div className="rounded-lg border border-[#22c55e]/30 bg-[#1e293b] p-4 space-y-4">
          {/* 날짜 + 버튼 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-[#22c55e]">💪 {displayDate(selectedDate)}</h3>
              <span className="rounded-full border px-2 py-0.5 text-xs"
                style={{
                  borderColor: selectedPost.workout_type === "pt" ? "#a855f7" : "#334155",
                  color: selectedPost.workout_type === "pt" ? "#a855f7" : "#6b7280",
                  backgroundColor: selectedPost.workout_type === "pt" ? "#a855f722" : "transparent",
                }}>
                {selectedPost.workout_type === "pt" ? "👨‍🏫 PT" : "🏋️ 개인"}
              </span>
            </div>
            <div className="flex gap-2">
              {isAdmin && (
                <button
                  onClick={() => setModalDate(selectedDate)}
                  className="text-xs text-[#6b7280] hover:text-[#e5e7eb] transition-colors"
                >
                  수정
                </button>
              )}
              <button onClick={() => setSelectedDate(null)} className="text-[#6b7280] hover:text-[#e5e7eb]">✕</button>
            </div>
          </div>

          {/* 체크된 부위 */}
          {(() => {
            const ms = parseJson<MuscleGroup[]>(selectedPost.muscles, []);
            return ms.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {ms.map((m) => (
                  <span
                    key={m}
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{ backgroundColor: `${MUSCLE_COLORS[m]}22`, color: MUSCLE_COLORS[m] }}
                  >
                    ✓ {m}
                  </span>
                ))}
              </div>
            ) : null;
          })()}

          {/* 운동 기록 - 웨이트 / 유산소 분리 */}
          {(() => {
            const raw = parseJson<unknown[]>(selectedPost.exercises, []);
            const exs = raw.map((e) => {
              const ex = e as Record<string, string>;
              if (ex.type === "cardio") return ex as unknown as CardioExercise;
              return { type: "weight", name: ex.name ?? "", weight: ex.weight ?? "", reps: ex.reps ?? "", sets: ex.sets ?? "" } as WeightExercise;
            });
            const ws = exs.filter((e): e is WeightExercise => e.type === "weight");
            const cs = exs.filter((e): e is CardioExercise => e.type === "cardio");
            if (exs.length === 0) return null;
            return (
              <div className="space-y-3">
                {ws.length > 0 && (
                  <div>
                    <p className="mb-1 text-xs text-[#6b7280]">🏋️ 웨이트</p>
                    <div className="grid grid-cols-[1fr_68px_58px_58px] gap-1.5 text-xs text-[#6b7280] px-1 mb-1">
                      <span>운동명</span><span>무게</span><span>횟수</span><span>세트</span>
                    </div>
                    <div className="space-y-1">
                      {ws.map((ex, i) => (
                        <div key={i} className="grid grid-cols-[1fr_68px_58px_58px] gap-1.5 rounded bg-[#0f172a] px-3 py-2 text-xs text-[#e5e7eb]">
                          <span className="font-medium">{ex.name}</span>
                          <span className="text-[#6b7280]">{ex.weight ? `${ex.weight}kg` : "—"}</span>
                          <span className="text-[#6b7280]">{ex.reps || "—"}</span>
                          <span className="text-[#6b7280]">{ex.sets || "—"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {cs.length > 0 && (
                  <div>
                    <p className="mb-1 text-xs text-[#6b7280]">🏃 유산소</p>
                    <div className="space-y-1">
                      {cs.map((ex, i) => (
                        <div key={i} className="flex items-center gap-3 rounded bg-[#0f172a] px-3 py-2 text-xs text-[#e5e7eb]">
                          <span className="font-medium">{ex.name}</span>
                          <span className="text-[#22c55e]">{ex.minutes}분</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* 메모 */}
          {selectedPost.content && (
            <p className="text-sm text-[#e5e7eb] whitespace-pre-wrap border-t border-[#334155] pt-3">
              {selectedPost.content}
            </p>
          )}
        </div>
      )}

      {/* 관리자용 빈 날 안내 */}
      {isAdmin && !selectedDate && (
        <p className="text-xs text-[#6b7280] text-center">
          기록 없는 날짜를 클릭하면 바로 작성할 수 있어요
        </p>
      )}

      {/* 모달 (작성 / 수정) */}
      {modalDate && (
        <WorkoutModal
          date={modalDate}
          post={modalPost}
          isAdmin={isAdmin}
          onClose={() => { setModalDate(null); setSelectedDate(null); }}
        />
      )}
    </>
  );
}
