"use client";

import { useState } from "react";
import PortfolioCard from "@/components/portfolio/PortfolioCard";
import PortfolioForm from "@/components/portfolio/PortfolioForm";
import Button from "@/components/ui/Button";
import type { PortfolioPost } from "@/types";

interface PortfolioGridProps {
  posts: PortfolioPost[];
  isAdmin: boolean;
}

export default function PortfolioGrid({ posts: initialPosts, isAdmin }: PortfolioGridProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<PortfolioPost | null>(null);

  function handleCreated(post: PortfolioPost) {
    setPosts([post, ...posts]);
    setShowForm(false);
  }

  function handleUpdated(post: PortfolioPost) {
    setPosts(posts.map((p) => (p.id === post.id ? post : p)));
    setEditTarget(null);
  }

  function handleDeleted(id: number) {
    setPosts(posts.filter((p) => p.id !== id));
  }

  return (
    <>
      {/* 관리자 추가 버튼 */}
      {isAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => setShowForm(true)}>+ Add Project</Button>
        </div>
      )}

      {/* 추가 폼 */}
      {showForm && (
        <PortfolioForm
          onSuccess={handleCreated}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* 수정 폼 */}
      {editTarget && (
        <PortfolioForm
          post={editTarget}
          onSuccess={handleUpdated}
          onClose={() => setEditTarget(null)}
        />
      )}

      {/* 카드 그리드 */}
      {posts.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#6b7280]">아직 프로젝트가 없어요</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {posts.map((post) => (
            <PortfolioCard
              key={post.id}
              post={post}
              isAdmin={isAdmin}
              onEdit={() => setEditTarget(post)}
              onDelete={handleDeleted}
            />
          ))}
        </div>
      )}
    </>
  );
}
