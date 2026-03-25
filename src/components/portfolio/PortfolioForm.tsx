"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import type { PortfolioPost } from "@/types";

interface PortfolioFormProps {
  post?: PortfolioPost;           // 있으면 수정, 없으면 생성
  onSuccess: (post: PortfolioPost) => void;
  onClose: () => void;
}

export default function PortfolioForm({ post, onSuccess, onClose }: PortfolioFormProps) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [description, setDescription] = useState(post?.description ?? "");
  const [techInput, setTechInput] = useState(() => {
    try { return JSON.parse(post?.tech_stack ?? "[]").join(", "); }
    catch { return ""; }
  });
  const [githubUrl, setGithubUrl] = useState(post?.github_url ?? "");
  const [demoUrl, setDemoUrl] = useState(post?.demo_url ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);

    // "Next.js, TypeScript" → ["Next.js", "TypeScript"]
    const tech_stack = JSON.stringify(
      techInput.split(",").map((t: string) => t.trim()).filter(Boolean)
    );

    const body = { title, description, tech_stack, github_url: githubUrl, demo_url: demoUrl };
    const method = post ? "PUT" : "POST";
    const url = post ? `/api/portfolio/${post.id}` : "/api/portfolio";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      // 수정 시 기존 데이터 merge, 생성 시 임시 id
      const updated: PortfolioPost = {
        ...(post ?? { id: Date.now(), image_url: "", created_at: "", updated_at: "" }),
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
        className="w-full max-w-lg rounded-lg border border-[#334155] bg-[#1e293b] p-5 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-semibold text-[#e5e7eb]">
          {post ? "프로젝트 수정" : "프로젝트 추가"}
        </h2>

        {[
          { label: "Title *", value: title, onChange: setTitle, placeholder: "프로젝트 이름" },
          { label: "GitHub URL", value: githubUrl, onChange: setGithubUrl, placeholder: "https://github.com/..." },
          { label: "Demo URL", value: demoUrl, onChange: setDemoUrl, placeholder: "https://..." },
          { label: "Tech Stack", value: techInput, onChange: setTechInput, placeholder: "Next.js, TypeScript, Tailwind" },
        ].map(({ label, value, onChange, placeholder }) => (
          <div key={label}>
            <label className="mb-1 block text-xs text-[#6b7280]">{label}</label>
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
            />
          </div>
        ))}

        <div>
          <label className="mb-1 block text-xs text-[#6b7280]">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded border border-[#334155] bg-[#0f172a] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none resize-none"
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
