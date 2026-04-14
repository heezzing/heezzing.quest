"use client";

import { useState } from "react";
import { today } from "@/lib/date";
import Button from "@/components/ui/Button";
import { TASK_COLORS } from "@/types";
import type { StudyTask, ChecklistItem } from "@/types";

function randomColor() {
  return TASK_COLORS[Math.floor(Math.random() * TASK_COLORS.length)];
}

function parseChecklist(raw: string): ChecklistItem[] {
  try { return JSON.parse(raw); }
  catch { return []; }
}

interface TaskFormProps {
  task?: StudyTask;
  onSuccess: (task: StudyTask) => void;
  onClose: () => void;
  apiBase?: string;
}

export default function TaskForm({ task, onSuccess, onClose, apiBase = "/api/study" }: TaskFormProps) {
  const [title, setTitle]           = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [checklist, setChecklist]   = useState<ChecklistItem[]>(
    task ? parseChecklist(task.checklist ?? "[]") : []
  );
  const priority = task?.priority ?? 99;
  const [startDate, setStartDate]   = useState(task?.start_date || task?.date || today());
  const [endDate, setEndDate]       = useState(task?.end_date || task?.start_date || task?.date || today());
  const [color]                     = useState(task?.color ?? randomColor());
  const [loading, setLoading]       = useState(false);

  function addCheckItem() {
    setChecklist((prev) => [...prev, { text: "", checked: false }]);
  }

  function updateCheckItem(idx: number, text: string) {
    setChecklist((prev) => prev.map((item, i) => i === idx ? { ...item, text } : item));
  }

  function removeCheckItem(idx: number) {
    setChecklist((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);

    const body = {
      title,
      description,
      checklist: checklist.filter((c) => c.text.trim()),
      priority,
      start_date: startDate,
      end_date: endDate || startDate,
      color,
    };

    const method = task ? "PUT" : "POST";
    const url    = task ? `${apiBase}/${task.id}` : apiBase;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const updated: StudyTask = {
        ...(task ?? { id: Date.now(), status: "TODO", date: startDate, created_at: "", updated_at: "" }),
        ...body,
        checklist: JSON.stringify(body.checklist),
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
        className="w-full max-w-md rounded-lg border border-[#334155] bg-[#1e293b] p-5 space-y-4 max-h-[90vh] overflow-y-auto"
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

        {/* 체크리스트 */}
        <div>
          <label className="mb-2 block text-xs text-[#6b7280]">Checklist</label>
          <div className="space-y-1.5">
            {checklist.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 shrink-0 rounded-sm border border-[#334155] bg-[#0f172a]" />
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => updateCheckItem(idx, e.target.value)}
                  placeholder="항목 입력"
                  className="flex-1 rounded border border-[#334155] bg-[#0f172a] px-2 py-1 text-xs text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeCheckItem(idx)}
                  className="text-[#6b7280] hover:text-red-400 text-sm shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addCheckItem}
            className="mt-2 flex items-center gap-1 text-xs text-[#22c55e] hover:opacity-80"
          >
            + 항목 추가
          </button>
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
