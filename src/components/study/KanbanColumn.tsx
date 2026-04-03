// Kanban 컬럼 (TODO / ING / FINISH)
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { displayDate } from "@/lib/date";
import type { StudyTask, StudyStatus } from "@/types";

interface KanbanColumnProps {
  status: StudyStatus;
  label: string;
  icon: string;
  tasks: StudyTask[];
  isAdmin: boolean;
  onMove: (task: StudyTask, direction: "forward" | "back") => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (id: number) => void;
}

const BADGE_VARIANT: Record<StudyStatus, "todo" | "ing" | "finish"> = {
  TODO:   "todo",
  ING:    "ing",
  FINISH: "finish",
};

export default function KanbanColumn({
  status, label, icon, tasks, isAdmin, onMove, onEdit, onDelete,
}: KanbanColumnProps) {
  // priority 오름차순 (1이 최상단, 99=미지정은 최하단)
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

      {/* Task 카드 목록 */}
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
              {/* 우선순위 + 제목 + 뱃지 */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  {hasPriority && (
                    <span
                      className="shrink-0 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold"
                      style={{ backgroundColor: task.color ?? "#22c55e", color: "#0f172a" }}
                    >
                      {task.priority}
                    </span>
                  )}
                  <p className="text-sm font-medium text-[#e5e7eb] truncate">{task.title}</p>
                </div>
                <Badge label={status} variant={BADGE_VARIANT[status]} />
              </div>

              {/* 설명 */}
              {task.description && (
                <p className="text-xs text-[#6b7280] line-clamp-2">{task.description}</p>
              )}

              {/* 날짜 범위 */}
              <p className="text-xs text-[#6b7280]">
                📅 {displayDate(task.start_date || task.date)}
                {hasRange && ` → ${displayDate(task.end_date)}`}
              </p>

              {/* 관리자 컨트롤 */}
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
