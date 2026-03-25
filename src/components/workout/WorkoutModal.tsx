"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { displayDate } from "@/lib/date";
import Button from "@/components/ui/Button";
import type { WorkoutPost } from "@/types";

interface WorkoutModalProps {
  date: string;
  post: WorkoutPost | null;
  isAdmin: boolean;
  onClose: () => void;
}

export default function WorkoutModal({ date, post, isAdmin, onClose }: WorkoutModalProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(!post && isAdmin); // 기록 없으면 바로 작성 모드
  const [content, setContent] = useState(post?.content ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!content.trim()) return;
    setLoading(true);

    const method = post ? "PUT" : "POST";
    const url = post ? `/api/workout/${post.id}` : "/api/workout";
    const body = post
      ? { content }
      : { date, content };

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!post || !confirm("정말 삭제할까요?")) return;
    setLoading(true);
    await fetch(`/api/workout/${post.id}`, { method: "DELETE" });
    setLoading(false);
    onClose();
    router.refresh();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-lg border border-[#334155] bg-[#1e293b] p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 날짜 헤더 */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-[#22c55e]">{displayDate(date)} 💪</h2>
          <button onClick={onClose} className="text-[#6b7280] hover:text-[#e5e7eb]">✕</button>
        </div>

        {/* 기록 보기 or 편집 */}
        {editing ? (
          <div className="space-y-3">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="오늘 운동 내용을 입력하세요..."
              rows={4}
              className="w-full rounded border border-[#334155] bg-[#0f172a] p-3 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none resize-none"
            />
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>취소</Button>
              <Button size="sm" onClick={handleSave} disabled={loading}>
                {loading ? "저장 중..." : "저장"}
              </Button>
            </div>
          </div>
        ) : post ? (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-[#e5e7eb] whitespace-pre-wrap">{post.content}</p>
            {isAdmin && (
              <div className="flex gap-2 justify-end">
                <Button variant="danger" size="sm" onClick={handleDelete} disabled={loading}>삭제</Button>
                <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>수정</Button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-sm text-[#6b7280]">아직 기록이 없어요</p>
            {isAdmin && (
              <Button className="mt-3" size="sm" onClick={() => setEditing(true)}>
                기록 추가
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
