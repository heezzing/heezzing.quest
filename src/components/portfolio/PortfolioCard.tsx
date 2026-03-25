"use client";

import Image from "next/image";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type { PortfolioPost } from "@/types";

interface PortfolioCardProps {
  post: PortfolioPost;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: (id: number) => void;
}

export default function PortfolioCard({ post, isAdmin, onEdit, onDelete }: PortfolioCardProps) {
  // tech_stack: JSON string → 배열 파싱
  const techList: string[] = (() => {
    try { return JSON.parse(post.tech_stack); }
    catch { return []; }
  })();

  async function handleDelete() {
    if (!confirm("정말 삭제할까요?")) return;
    await fetch(`/api/portfolio/${post.id}`, { method: "DELETE" });
    onDelete(post.id);
  }

  return (
    <div className="rounded-lg border border-[#334155] bg-[#1e293b] overflow-hidden transition-all hover:border-[#22c55e]/50">
      {/* 썸네일 */}
      {post.image_url && (
        <div className="relative h-40 w-full bg-[#0f172a]">
          <Image src={post.image_url} alt={post.title} fill className="object-cover" />
        </div>
      )}

      <div className="p-4 space-y-2">
        {/* 제목 */}
        <h3 className="font-semibold text-[#e5e7eb]">{post.title}</h3>

        {/* 설명 */}
        <p className="text-sm text-[#6b7280] line-clamp-2">{post.description}</p>

        {/* 기술 스택 뱃지 */}
        {techList.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {techList.map((tech) => (
              <Badge key={tech} label={tech} variant="muted" />
            ))}
          </div>
        )}

        {/* 링크 + 관리자 버튼 */}
        <div className="flex items-center gap-2 pt-1">
          {post.github_url && (
            <a
              href={post.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#22c55e] hover:underline"
            >
              GitHub ↗
            </a>
          )}
          {post.demo_url && (
            <a
              href={post.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#6b7280] hover:underline"
            >
              Demo ↗
            </a>
          )}

          {isAdmin && (
            <div className="ml-auto flex gap-1">
              <Button variant="ghost" size="sm" onClick={onEdit}>수정</Button>
              <Button variant="danger" size="sm" onClick={handleDelete}>삭제</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
