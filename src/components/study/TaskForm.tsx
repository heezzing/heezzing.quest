"use client";

import { useState } from "react";
import { today } from "@/lib/date";
import Button from "@/components/ui/Button";
import type { StudyTask } from "@/types";

interface TaskFormProps {
  task?: StudyTask;
  onSuccess: (task: StudyTask) => void;
  onClose: () => void;
}

export default function TaskForm({ task, onSuccess, onClose }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [date, setDate] = useState(task?.date ?? today());
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);

    const body = { title, description, date };
    const method = task ? "PUT" : "POST";
    const url = task ? `/api/study/${task.id}` : "/api/study";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const updated: StudyTask = {
        ...(task ?? { id: Date.now(), status: "TODO", created_at: "", updated_at: "" }),
        ...body,
        updated_at: new Date().toISOString(),
      };
      onSuccess(updated);
    }
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg border border-[#334155] bg-[#1e293b] p-5 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-semibold text-[#e5e7eb]">
          {task ? "퀘스트 수정" : "퀘스트 추가"}
        </h2>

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

        <div>
          <label className="mb-1 block text-xs text-[#6b7280]">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none resize-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#6b7280]">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] focus:border-[#22c55e] focus:outline-none"
          />
        </div>

        <div className="flex gap-2 justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>취소</Button>
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "저장 중..." : "저장"}
          </Button>
        </div>
      </form>
    </div>
  );
}
