// ============================================================
// Profile 편집 페이지 (관리자 전용)
// ============================================================
export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";
import { db } from "@/lib/db";
import ProfileEditForm from "@/components/profile/ProfileEditForm";
import type { Profile } from "@/types";

export default async function ProfileEditPage() {
  const session = await auth();

  // 관리자가 아니면 profile로 redirect
  if (!isAdminEmail(session?.user?.email)) {
    redirect("/profile");
  }

  const row = await db.execute("SELECT * FROM profile WHERE id = 1");
  const profile = row.rows[0] as unknown as Profile;

  return (
    <div className="space-y-6 pt-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#6b7280]">Admin</p>
        <h1 className="text-xl font-bold text-[#e5e7eb]">Edit Profile</h1>
      </div>
      <ProfileEditForm profile={profile} />
    </div>
  );
}
