"use client";

import { useState } from "react";
import KanbanColumn from "@/components/study/KanbanColumn";
import TaskForm from "@/components/study/TaskForm";
import Button from "@/components/ui/Button";
import type { StudyTask, StudyStatus, ChecklistItem } from "@/types";

interface KanbanBoardProps {
  tasks: StudyTask[];
  isAdmin: boolean;
  apiBase?: string;
}

const COLUMNS: { status: StudyStatus; label: string; icon: string }[] = [
  { status: "TODO",   label: "To Do",      icon: "📋" },
  { status: "ING",    label: "In Progress", icon: "⚡" },
  { status: "FINISH", label: "Completed",   icon: "✅" },
];

export default function KanbanBoard({ tasks: initialTasks, isAdmin, apiBase = "/api/study" }: KanbanBoardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<StudyTask | null>(null);

  // 상태 이동 (TODO→ING→FINISH or 역방향)
  async function handleMoveStatus(task: StudyTask, direction: "forward" | "back") {
    const order: StudyStatus[] = ["TODO", "ING", "FINISH"];
    const idx = order.indexOf(task.status);
    const newStatus: StudyStatus | undefined =
      direction === "forward" ? order[idx + 1] : order[idx - 1];

    if (!newStatus) return;

    await fetch(`${apiBase}/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
    );
  }

  async function handlePriority(task: StudyTask, priority: number) {
    await fetch(`${apiBase}/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: task.title, description: task.description,
        priority, start_date: task.start_date || task.date,
        end_date: task.end_date || task.start_date || task.date,
        color: task.color,
      }),
    });
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, priority } : t)));
  }

  async function handleCheckToggle(task: StudyTask, idx: number) {
    const items: ChecklistItem[] = (() => {
      try { return JSON.parse(task.checklist ?? "[]"); }
      catch { return []; }
    })();
    const updated = items.map((item, i) =>
      i === idx ? { ...item, checked: !item.checked } : item
    );
    const body = {
      title: task.title, description: task.description,
      checklist: updated,
      priority: task.priority,
      start_date: task.start_date || task.date,
      end_date: task.end_date || task.start_date || task.date,
      color: task.color,
    };
    await fetch(`${apiBase}/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setTasks((prev) => prev.map((t) =>
      t.id === task.id ? { ...t, checklist: JSON.stringify(updated) } : t
    ));
  }

  async function handleDelete(id: number) {
    if (!confirm("정말 삭제할까요?")) return;
    await fetch(`/api/study/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function handleCreated(task: StudyTask) {
    setTasks([...tasks, task]);
    setShowForm(false);
  }

  function handleUpdated(task: StudyTask) {
    setTasks(tasks.map((t) => (t.id === task.id ? task : t)));
    setEditTarget(null);
  }

  return (
    <>
      {/* 관리자 추가 버튼 */}
      {isAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => setShowForm(true)}>+ Add Quest</Button>
        </div>
      )}

      {/* Task 폼 (생성/수정) */}
      {(showForm || editTarget) && (
        <TaskForm
          task={editTarget ?? undefined}
          onSuccess={editTarget ? handleUpdated : handleCreated}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          apiBase={apiBase}
        />
      )}

      {/* Kanban 컬럼 3개 */}
      <div className="grid gap-4 md:grid-cols-3">
        {COLUMNS.map(({ status, label, icon }) => (
          <KanbanColumn
            key={status}
            status={status}
            label={label}
            icon={icon}
            tasks={tasks.filter((t) => t.status === status)}
            isAdmin={isAdmin}
            onMove={handleMoveStatus}
            onPriority={handlePriority}
            onCheckToggle={handleCheckToggle}
            onEdit={(task) => setEditTarget(task)}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </>
  );
}
