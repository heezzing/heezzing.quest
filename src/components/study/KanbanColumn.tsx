"use client";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { displayDate } from "@/lib/date";
import type { StudyTask, StudyStatus, ChecklistItem } from "@/types";

interface KanbanColumnProps {
  status: StudyStatus;
  label: string;
  icon: string;
  tasks: StudyTask[];
  isAdmin: boolean;
  onMove: (task: StudyTask, direction: "forward" | "back") => void;
  onPriority: (task: StudyTask, priority: number) => void;
  onCheckToggle: (task: StudyTask, idx: number) => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (id: number) => void;
}

const BADGE_VARIANT: Record<StudyStatus, "todo" | "ing" | "finish"> = {
  TODO:   "todo",
  ING:    "ing",
  FINISH: "finish",
};

// 드롭다운 선택지: 1~5 + 미지정
const PRIORITY_OPTIONS = [
  { value: 1, label: "1순위" },
  { value: 2, label: "2순위" },
  { value: 3, label: "3순위" },
  { value: 4, label: "4순위" },
  { value: 5, label: "5순위" },
  { value: 99, label: "미지정" },
];

function parseChecklist(raw: string): ChecklistItem[] {
  try { return JSON.parse(raw ?? "[]"); }
  catch { return []; }
}

export default function KanbanColumn({
  status, label, icon, tasks, isAdmin, onMove, onPriority, onCheckToggle, onEdit, onDelete,
}: KanbanColumnProps) {
  const sorted = [...tasks].sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));

  return (
    <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-3">
      {/* 컬럼 헤더 */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-[#e5e7eb]">
          <span>{icon}</span>
          <span>{label}</span>
        </div>
        <span className="rounded-full bg-[#334155] px-2 py-0.5 text-xs text-[#6b7280]">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-2">
        {sorted.length === 0 && (
          <p className="py-4 text-center text-xs text-[#6b7280]">퀘스트 없음</p>
        )}

        {sorted.map((task) => {
          const hasPriority = task.priority && task.priority !== 99;
          const hasRange = task.end_date && task.end_date !== task.start_date;

          return (
            <div
              key={task.id}
              className="rounded border bg-[#0f172a] p-3 space-y-2"
              style={{ borderColor: task.color ? `${task.color}40` : "#334155" }}
            >
              {/* 우선순위 드롭다운 + 제목 + 뱃지 */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  {/* 우선순위: 동그라미+숫자, 관리자는 클릭 시 드롭다운 */}
                  {(hasPriority || isAdmin) && (
                    <div className="relative shrink-0">
                      <span
                        className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold select-none"
                        style={{
                          backgroundColor: hasPriority ? (task.color ?? "#22c55e") : "#334155",
                          color: hasPriority ? "#0f172a" : "#6b7280",
                        }}
                      >
                        {hasPriority ? task.priority : "·"}
                      </span>
                      {isAdmin && (
                        <select
                          value={hasPriority ? task.priority : 99}
                          onChange={(e) => onPriority(task, Number(e.target.value))}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        >
                          {PRIORITY_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <p className="text-sm font-medium text-[#e5e7eb] truncate">{task.title}</p>
                </div>
                <Badge label={status} variant={BADGE_VARIANT[status]} />
              </div>

              {/* 설명 */}
              {task.description && (
                <p className="text-xs text-[#6b7280] line-clamp-2">{task.description}</p>
              )}

              {/* 체크리스트 */}
              {(() => {
                const items = parseChecklist(task.checklist);
                if (items.length === 0) return null;
                const doneCount = items.filter((c) => c.checked).length;
                return (
                  <div className="space-y-1">
                    <p className="text-[10px] text-[#6b7280]">
                      {doneCount}/{items.length} 완료
                    </p>
                    {items.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onCheckToggle(task, idx)}
                        className="flex w-full items-center gap-2 text-left group"
                      >
                        <span
                          className="shrink-0 flex h-3.5 w-3.5 items-center justify-center rounded-sm border transition-colors"
                          style={{
                            borderColor: item.checked ? (task.color ?? "#22c55e") : "#334155",
                            backgroundColor: item.checked ? (task.color ?? "#22c55e") : "transparent",
                          }}
                        >
                          {item.checked && <span className="text-[8px] text-[#0f172a] font-bold">✓</span>}
                        </span>
                        <span className={`text-xs transition-colors ${item.checked ? "line-through text-[#6b7280]" : "text-[#e5e7eb] group-hover:text-white"}`}>
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>
                );
              })()}

              {/* 날짜 */}
              <p className="text-xs text-[#6b7280]">
                📅 {displayDate(task.start_date || task.date)}
                {hasRange && ` → ${displayDate(task.end_date)}`}
              </p>

              {/* 관리자 버튼 */}
              {isAdmin && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {status !== "TODO" && (
                    <Button variant="ghost" size="sm" onClick={() => onMove(task, "back")}>← Back</Button>
                  )}
                  {status !== "FINISH" && (
                    <Button size="sm" onClick={() => onMove(task, "forward")}>Next →</Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => onEdit(task)}>수정</Button>
                  <Button variant="danger" size="sm" onClick={() => onDelete(task.id)}>삭제</Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
