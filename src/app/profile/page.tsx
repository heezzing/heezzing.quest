// ============================================================
// Profile 페이지 - RPG 캐릭터 프로필
// ============================================================
export const dynamic = "force-dynamic";
import Image from "next/image";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";
import {
  calcLevel, calcStats, calcWorkoutExp, calcStudyExp,
  calcPortfolioExp, calcOpicExp, calcConsistencyStreak,
} from "@/lib/exp";
import ProgressBar from "@/components/ui/ProgressBar";
import Card from "@/components/ui/Card";
import type { Profile, CharacterStats } from "@/types";

async function getProfileData(): Promise<{ profile: Profile; stats: CharacterStats; level: number }> {
  const [profileRow, workoutRows, studyRows, portfolioRows, opicRows] = await Promise.all([
    db.execute("SELECT * FROM profile WHERE id = 1"),
    db.execute("SELECT date FROM workout_posts"),
    db.execute("SELECT status FROM study_tasks"),
    db.execute("SELECT id FROM portfolio_posts"),
    db.execute("SELECT id FROM opic_practices WHERE done = 1"),
  ]);

  const profile = profileRow.rows[0] as unknown as Profile;
  const workoutDates = workoutRows.rows.map((r) => r.date as string);
  const studyStatuses = studyRows.rows.map((r) => r.status as string);

  const workoutCount = workoutDates.length;
  const studyFinishCount = studyStatuses.filter((s) => s === "FINISH").length;
  const studyTodoCount = studyStatuses.length;
  const portfolioCount = portfolioRows.rows.length;
  const streakDays = calcConsistencyStreak(workoutDates);

  const totalExp =
    calcWorkoutExp(workoutCount) +
    calcStudyExp(studyFinishCount, studyTodoCount) +
    calcPortfolioExp(portfolioCount) +
    calcOpicExp(opicRows.rows.length);

  const levelData = calcLevel(totalExp);
  const stats = calcStats({ workoutCount, studyFinishCount, studyTodoCount, portfolioCount, streakDays });

  return { profile, stats, level: levelData.level };
}

const STAT_LIST = [
  { key: "strength" as const,     label: "Strength",     icon: "⚔️",  color: "#ef4444" },
  { key: "intelligence" as const, label: "Intelligence", icon: "🧠",  color: "#3b82f6" },
  { key: "skills" as const,       label: "Skills",       icon: "🛠️",  color: "#a855f7" },
  { key: "consistency" as const,  label: "Consistency",  icon: "🔥",  color: "#f97316" },
];

export default async function ProfilePage() {
  const session = await auth();
  const isAdmin = isAdminEmail(session?.user?.email);
  const { profile, stats, level } = await getProfileData();

  return (
    <div className="space-y-6 pt-4">
      {/* 헤더 */}
      <div className="flex items-center gap-4">
        {/* 아바타 */}
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#22c55e]" style={{ boxShadow: "0 0 12px rgba(34,197,94,0.35)" }}>
          {profile?.avatar_url ? (
            <Image src={profile.avatar_url} alt="avatar" fill className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#1e293b] text-3xl">
              👤
            </div>
          )}
        </div>

        {/* 이름 + 인트로 */}
        <div>
          <div className="flex items-baseline gap-2">
            <h1 className="text-xl font-bold text-[#e5e7eb]">{profile?.name || "heezzing"}</h1>
            <span className="text-xs text-[#22c55e]">Lv.{level}</span>
          </div>
          <p className="text-sm text-[#6b7280]">{profile?.intro || "Character in progress"}</p>
          {profile?.github && (
            <a
              href={`https://github.com/${profile.github}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-xs text-[#22c55e] hover:underline"
            >
              github.com/{profile.github}
            </a>
          )}
        </div>

        {/* 관리자 수정 버튼 */}
        {isAdmin && (
          <a
            href="/profile/edit"
            className="ml-auto rounded border border-[#334155] px-3 py-1.5 text-xs text-[#6b7280] hover:border-[#22c55e] hover:text-[#e5e7eb] transition-colors"
          >
            Edit
          </a>
        )}
      </div>

      {/* About */}
      {profile?.about && (
        <Card>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">About</h2>
          <p className="text-sm leading-relaxed text-[#e5e7eb] whitespace-pre-wrap">{profile.about}</p>
        </Card>
      )}

      {/* Stats */}
      <Card>
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#6b7280]">Character Stats</h2>
        <div className="space-y-3">
          {STAT_LIST.map(({ key, label, icon, color }) => (
            <div key={key}>
              <div className="mb-1 flex items-center gap-1.5 text-xs text-[#e5e7eb]">
                <span>{icon}</span>
                <span>{label}</span>
              </div>
              <ProgressBar value={stats[key]} color={color} size="sm" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
