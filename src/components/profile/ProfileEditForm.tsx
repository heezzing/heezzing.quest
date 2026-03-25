"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import type { Profile } from "@/types";

interface ProfileEditFormProps {
  profile: Profile;
}

const FIELDS: { key: keyof Profile; label: string; placeholder: string; multiline?: boolean }[] = [
  { key: "name",       label: "Name",       placeholder: "heezzing" },
  { key: "intro",      label: "Intro",      placeholder: "Character in progress" },
  { key: "email",      label: "Email",      placeholder: "your@email.com" },
  { key: "github",     label: "GitHub",     placeholder: "username (not full URL)" },
  { key: "avatar_url", label: "Avatar URL", placeholder: "https://..." },
  { key: "about",      label: "About",      placeholder: "자기소개를 입력하세요...", multiline: true },
];

export default function ProfileEditForm({ profile }: ProfileEditFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<Partial<Profile>>({ ...profile });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleChange(key: keyof Profile, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setLoading(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      {FIELDS.map(({ key, label, placeholder, multiline }) => (
        <div key={key}>
          <label className="mb-1 block text-xs text-[#6b7280]">{label}</label>
          {multiline ? (
            <textarea
              value={(form[key] as string) ?? ""}
              onChange={(e) => handleChange(key, e.target.value)}
              placeholder={placeholder}
              rows={5}
              className="w-full rounded border border-[#334155] bg-[#1e293b] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none resize-none"
            />
          ) : (
            <input
              type="text"
              value={(form[key] as string) ?? ""}
              onChange={(e) => handleChange(key, e.target.value)}
              placeholder={placeholder}
              className="w-full rounded border border-[#334155] bg-[#1e293b] px-3 py-2 text-sm text-[#e5e7eb] placeholder-[#6b7280] focus:border-[#22c55e] focus:outline-none"
            />
          )}
        </div>
      ))}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "저장 중..." : "Save"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/profile")}>
          Cancel
        </Button>
        {saved && (
          <span className="text-xs text-[#22c55e]">✓ 저장됐어요</span>
        )}
      </div>
    </form>
  );
}
