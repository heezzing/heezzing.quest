"use client";

import { useState } from "react";
import { getCalendarGrid, formatDate } from "@/lib/date";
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

  const grid = getCalendarGrid(year, month);

  // 기록된 날짜 Set (빠른 조회용)
  const recordedDates = new Set(posts.map((p) => p.date));

  // 선택된 날짜의 포스트
  const selectedPost = selectedDate
    ? posts.find((p) => p.date === selectedDate) ?? null
    : null;

  function prevMonth() {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
  }

  function nextMonth() {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
  }

  function handleDayClick(date: Date) {
    setSelectedDate(formatDate(date));
  }

  return (
    <>
      {/* 달력 헤더 */}
      <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={prevMonth}
            className="rounded px-3 py-1 text-sm text-[#6b7280] hover:text-[#e5e7eb] transition-colors"
          >
            ← Prev
          </button>
          <span className="font-semibold text-[#e5e7eb]">
            {year}년 {month}월
          </span>
          <button
            onClick={nextMonth}
            className="rounded px-3 py-1 text-sm text-[#6b7280] hover:text-[#e5e7eb] transition-colors"
          >
            Next →
          </button>
        </div>

        {/* 요일 헤더 */}
        <div className="mb-2 grid grid-cols-7 text-center">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-1 text-xs text-[#6b7280]">{d}</div>
          ))}
        </div>

        {/* 날짜 그리드 */}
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
        총 <span className="text-[#22c55e]">{posts.length}</span>회 운동 기록
      </p>

      {/* 선택된 날짜 모달 */}
      {selectedDate && (
        <WorkoutModal
          date={selectedDate}
          post={selectedPost}
          isAdmin={isAdmin}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </>
  );
}
