// ============================================================
// Workout 페이지 - 달력 기반 운동 기록
// ============================================================
export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";
import WorkoutCalendar from "@/components/workout/WorkoutCalendar";
import { toPlain } from "@/lib/db";
import PrivatePage from "@/components/layout/PrivatePage";
import type { WorkoutPost } from "@/types";

async function getWorkoutPosts(): Promise<WorkoutPost[]> {
  const rows = await db.execute("SELECT * FROM workout_posts ORDER BY date DESC");
  return toPlain<WorkoutPost>(rows.rows);
}

export default async function WorkoutPage() {
  const session = await auth();
  const isAdmin = isAdminEmail(session?.user?.email);
  if (!isAdmin) return <PrivatePage path="/workout" />;

  const posts = await getWorkoutPosts();

  return (
    <div className="space-y-6 pt-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#6b7280]">Strength</p>
        <h1 className="text-xl font-bold text-[#e5e7eb]">Workout Log</h1>
      </div>
      <WorkoutCalendar posts={posts} isAdmin={isAdmin} />
    </div>
  );
}
