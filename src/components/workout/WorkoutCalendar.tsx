"use client";

import { useState, useRef } from "react";
import { getCalendarGrid, formatDate, displayDate } from "@/lib/date";
import WorkoutModal from "@/components/workout/WorkoutModal";
import type { WorkoutPost } from "@/types";

interface WorkoutCalendarProps {
  posts: WorkoutPost[];
  isAdmin: boolean;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function WorkoutCalendar({ posts, isAdmin }: WorkoutCalendarProps) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalDate, setModalDate] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const grid = getCalendarGrid(year, month);
  const recordedDates = new Set(posts.map((p) => p.date));

  // 이번 달 기록만 필터
  const monthStr = `${year}-${String(month).padStart(2, "0")}`;
  const monthPosts = posts.filter((p) => p.date.startsWith(monthStr));

  const modalPost = modalDate ? posts.find((p) => p.date === modalDate) ?? null : null;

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

    // 기록 없는 날 + 관리자 → 모달 열기
    if (!recordedDates.has(dateStr) && isAdmin) {
      setModalDate(dateStr);
      return;
    }

    // 기록 있는 날 → 목록으로 스크롤 + 하이라이트
    if (recordedDates.has(dateStr)) {
      setSelectedDate(dateStr);
      setTimeout(() => {
        itemRefs.current[dateStr]?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
    }
  }

  function handleRecordClick(dateStr: string) {
    setModalDate(dateStr);
  }

  return (
    <>
      {/* 달력 */}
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

        <div className="mb-2 grid grid-cols-7 text-center">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1 text-xs text-[#6b7280]">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {grid.map((date, i) => {
            if (!date) return <div key={i} />;

            const dateStr = formatDate(date);
            const hasRecord = recordedDates.has(dateStr);
            const isToday = dateStr === new Date().toISOString().split("T")[0];
            const isSelected = dateStr === selectedDate;

            return (
              <button
                key={dateStr}
                onClick={() => handleDayClick(date)}
                className={`
                  relative aspect-square rounded p-1 text-xs transition-all
                  ${isSelected ? "bg-[#22c55e] text-[#0f172a] font-bold" : ""}
                  ${!isSelected && hasRecord ? "bg-[#22c55e]/20 text-[#22c55e]" : ""}
                  ${!isSelected && !hasRecord ? "text-[#6b7280] hover:bg-[#334155] hover:text-[#e5e7eb]" : ""}
                  ${isToday && !isSelected ? "ring-1 ring-[#22c55e]" : ""}
                `}
              >
                {date.getDate()}
                {hasRecord && !isSelected && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[#22c55e]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 기록 개수 */}
      <p className="text-xs text-[#6b7280]">
        총 <span className="text-[#22c55e]">{posts.length}</span>회 운동 기록 · 이번 달{" "}
        <span className="text-[#22c55e]">{monthPosts.length}</span>회
      </p>

      {/* 이번 달 기록 목록 */}
      <div ref={listRef} className="space-y-3">
        {monthPosts.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#6b7280]">이번 달 운동 기록이 없어요 💪</p>
        ) : (
          monthPosts
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((post) => {
              const isHighlighted = post.date === selectedDate;
              return (
                <div
                  key={post.id}
                  ref={(el) => { itemRefs.current[post.date] = el; }}
                  className={`
                    rounded-lg border p-4 transition-all
                    ${isHighlighted
                      ? "border-[#22c55e] bg-[#22c55e]/10"
                      : "border-[#334155] bg-[#1e293b] hover:border-[#334155]/80"
                    }
                  `}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`text-sm font-semibold ${isHighlighted ? "text-[#22c55e]" : "text-[#e5e7eb]"}`}>
                      💪 {displayDate(post.date)}
                    </span>
                    {isAdmin && (
                      <button
                        onClick={() => handleRecordClick(post.date)}
                        className="text-xs text-[#6b7280] hover:text-[#e5e7eb] transition-colors"
                      >
                        수정
                      </button>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-[#e5e7eb] whitespace-pre-wrap">
                    {post.content}
                  </p>
                </div>
              );
            })
        )}
      </div>

      {/* 모달 (작성/수정) */}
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
