"use client";

import { useState } from "react";
import { formatDate } from "@/lib/date";
import type { StudyTask } from "@/types";

interface StudyCalendarProps {
  tasks: StudyTask[];
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// YYYY-MM-DD 비교용 숫자 변환
function toNum(d: string) { return parseInt(d.replace(/-/g, ""), 10); }

interface TaskBar {
  task: StudyTask;
  startCol: number; // 0~6
  span: number;
  isStart: boolean; // 해당 주에서 실제 시작인지
  isEnd: boolean;   // 해당 주에서 실제 끝인지
}

export default function StudyCalendar({ tasks }: StudyCalendarProps) {
  const now = new Date();
  const [year, setYear]   = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  function prevMonth() {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
  }

  // 이번 달 첫날 ~ 마지막날
  const firstDay  = new Date(year, month - 1, 1);
  const lastDay   = new Date(year, month, 0);
  const firstStr  = formatDate(firstDay);
  const lastStr   = formatDate(lastDay);

  // 달력 그리드 주(week) 배열 생성
  const startWeekday = firstDay.getDay(); // 0=Sun
  const totalDays    = lastDay.getDate();

  // 6주 x 7일 그리드
  const grid: (Date | null)[] = Array(startWeekday).fill(null);
  for (let d = 1; d <= totalDays; d++) {
    grid.push(new Date(year, month - 1, d));
  }
  while (grid.length % 7 !== 0) grid.push(null);

  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < grid.length; i += 7) {
    weeks.push(grid.slice(i, i + 7));
  }

  // 이번 달에 걸치는 태스크 필터
  const visibleTasks = tasks.filter((t) => {
    const s = t.start_date || t.date;
    const e = t.end_date   || s;
    return toNum(e) >= toNum(firstStr) && toNum(s) <= toNum(lastStr);
  });

  // 주별 bar 계산
  function getBarsForWeek(week: (Date | null)[]): TaskBar[] {
    const bars: TaskBar[] = [];
    const weekDates = week.map(d => d ? formatDate(d) : null);
    const weekStart = weekDates.find(Boolean)!;
    const weekEnd   = [...weekDates].reverse().find(Boolean)!;

    for (const task of visibleTasks) {
      const taskStart = task.start_date || task.date;
      const taskEnd   = task.end_date   || taskStart;

      // 이 주와 겹치는지
      if (toNum(taskEnd) < toNum(weekStart) || toNum(taskStart) > toNum(weekEnd)) continue;

      // 이 주 안에서의 실제 시작/끝
      const clampedStart = toNum(taskStart) >= toNum(weekStart) ? taskStart : weekStart;
      const clampedEnd   = toNum(taskEnd)   <= toNum(weekEnd)   ? taskEnd   : weekEnd;

      // 열 인덱스 계산
      const startCol = weekDates.indexOf(clampedStart);
      const endCol   = weekDates.indexOf(clampedEnd);
      if (startCol === -1 || endCol === -1) continue;

      bars.push({
        task,
        startCol,
        span: endCol - startCol + 1,
        isStart: toNum(taskStart) >= toNum(weekStart),
        isEnd:   toNum(taskEnd)   <= toNum(weekEnd),
      });
    }

    // 여러 태스크 겹침 방지: row 배정
    return bars;
  }

  return (
    <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
      {/* 헤더 */}
      <div className="mb-4 flex items-center justify-between">
        <button onClick={prevMonth} className="rounded px-3 py-1 text-sm text-[#6b7280] hover:text-[#e5e7eb] transition-colors">
          ← Prev
        </button>
        <span className="font-semibold text-[#e5e7eb]">{year}년 {month}월 일정</span>
        <button onClick={nextMonth} className="rounded px-3 py-1 text-sm text-[#6b7280] hover:text-[#e5e7eb] transition-colors">
          Next →
        </button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map(d => (
          <div key={d} className="py-1 text-center text-xs text-[#6b7280]">{d}</div>
        ))}
      </div>

      {/* 주별 렌더링 */}
      <div className="space-y-1">
        {weeks.map((week, wi) => {
          const bars = getBarsForWeek(week);
          // row 배정: 겹치지 않도록
          const rowMap: TaskBar[][] = [];
          for (const bar of bars) {
            let placed = false;
            for (const row of rowMap) {
              const conflict = row.some(b =>
                b.startCol < bar.startCol + bar.span && b.startCol + b.span > bar.startCol
              );
              if (!conflict) { row.push(bar); placed = true; break; }
            }
            if (!placed) rowMap.push([bar]);
          }

          const today = formatDate(now);

          return (
            <div key={wi} className="relative">
              {/* 날짜 행 */}
              <div className="grid grid-cols-7">
                {week.map((date, di) => {
                  const dateStr = date ? formatDate(date) : null;
                  const isToday = dateStr === today;
                  return (
                    <div
                      key={di}
                      className="h-7 flex items-start justify-center pt-0.5"
                    >
                      {date && (
                        <span className={`text-xs w-5 h-5 flex items-center justify-center rounded-full
                          ${isToday ? "bg-[#22c55e] text-[#0f172a] font-bold" : "text-[#6b7280]"}`}
                        >
                          {date.getDate()}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* 바 행들 */}
              {rowMap.map((row, rowIdx) => (
                <div key={rowIdx} className="grid grid-cols-7 mb-0.5">
                  {/* 각 열 채우기 */}
                  {Array.from({ length: 7 }, (_, colIdx) => {
                    const bar = row.find(b => b.startCol === colIdx);
                    if (bar) {
                      return (
                        <div
                          key={colIdx}
                          title={bar.task.title}
                          className="h-5 flex items-center overflow-hidden text-[10px] font-medium px-1.5 truncate"
                          style={{
                            gridColumn: `${colIdx + 1} / span ${bar.span}`,
                            backgroundColor: `${bar.task.color ?? "#22c55e"}cc`,
                            color: "#0f172a",
                            borderRadius: `${bar.isStart ? "6px" : "0"} ${bar.isEnd ? "6px" : "0"} ${bar.isEnd ? "6px" : "0"} ${bar.isStart ? "6px" : "0"}`,
                            marginLeft: bar.isStart ? "2px" : "0",
                            marginRight: bar.isEnd   ? "2px" : "0",
                          }}
                        >
                          {bar.isStart && bar.task.title}
                        </div>
                      );
                    }
                    // 이 칸이 이미 span으로 채워졌는지 확인
                    const covered = row.some(b => b.startCol < colIdx && b.startCol + b.span > colIdx);
                    if (covered) return null;
                    return <div key={colIdx} className="h-5" />;
                  })}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* 범례 */}
      {visibleTasks.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[#334155] flex flex-wrap gap-2">
          {visibleTasks.map(t => (
            <div key={t.id} className="flex items-center gap-1">
              <span className="h-2 w-3 rounded-sm" style={{ backgroundColor: t.color ?? "#22c55e" }} />
              <span className="text-[10px] text-[#6b7280] truncate max-w-[80px]">{t.title}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
