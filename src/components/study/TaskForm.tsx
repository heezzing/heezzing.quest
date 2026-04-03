"use client";

import { useState } from "react";
import { today } from "@/lib/date";
import Button from "@/components/ui/Button";
import { TASK_COLORS } from "@/types";
import type { StudyTask } from "@/types";

interface TaskFormProps {
  task?: StudyTask;
  onSuccess: (task: StudyTask) => void;
  onClose: () => void;
}

export default function TaskForm({ task, onSuccess, onClose }: TaskFormProps) {
  const [title, setTitle]           = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority]     = useState<string>(task?.priority !== 99 && task?.priority != null ? String(task.priority) : "");
  const [startDate, setStartDate]   = useState(task?.start_date || task?.date || today());
  const [endDate, setEndDate]       = useState(task?.end_date || task?.start_date || task?.date || today());
  const [color, setColor]           = useState(task?.color ?? "#22c55e");
  const [loading, setLoading]       = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);

    const body = {
      title,
      description,
      priority: priority.trim() ? parseInt(priority) : 99,
      start_date: startDate,
      end_date: endDate || startDate,
      color,
    };

    const method = task ? "PUT" : "POST";
    const url    = task ? `/api/study/${task.id}` : "/api/study";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const updated: StudyTask = {
        ...(task ?? { id: Date.now(), status: "TODO", date: startDate, created_at: "", updated_at: "" }),
        ...body,
        date: startDate,
        updated_at: new Date().toISOString(),
      };
      onSuccess(updated);
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg border border-[#334155] bg-[#1e293b] p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-semibold text-[#e5e7eb]">
          {task ? "퀘스트 수정" : "퀘스트 추가"}
        </h2>

        {/* 제목 */}
        <div>
          <label className="mb-1 block text-xs text-[#6b7280]">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="퀘스트 이름"
            className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
          />
        </div>

        {/* 설명 */}
        <div>
          <label className="mb-1 block text-xs text-[#6b7280]">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none resize-none"
          />
        </div>

        {/* 우선순위 */}
        <div>
          <label className="mb-1 block text-xs text-[#6b7280]">우선순위 (숫자가 작을수록 높음)</label>
          <input
            type="number"
            min="1"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            placeholder="1, 2, 3 … (비우면 미지정)"
            className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
          />
        </div>

        {/* 날짜 범위 */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-[#6b7280]">시작일 *</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (e.target.value > endDate) setEndDate(e.target.value);
              }}
              className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] focus:border-[#22c55e] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#6b7280]">종료일</label>
            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] focus:border-[#22c55e] focus:outline-none"
            />
          </div>
        </div>

        {/* 색상 선택 */}
        <div>
          <label className="mb-2 block text-xs text-[#6b7280]">색상</label>
          <div className="flex gap-2 flex-wrap">
            {TASK_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  backgroundColor: c,
                  borderColor: color === c ? "#fff" : "transparent",
                  boxShadow: color === c ? `0 0 0 2px ${c}` : "none",
                }}
              />
            ))}
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-1">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>취소</Button>
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "저장 중..." : "저장"}
          </Button>
        </div>
      </form>
    </div>
  );
}
