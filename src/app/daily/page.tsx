export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";
import KanbanBoard from "@/components/study/KanbanBoard";
import StudyCalendar from "@/components/study/StudyCalendar";
import { toPlain } from "@/lib/db";
import PrivatePage from "@/components/layout/PrivatePage";
import type { DailyTask } from "@/types";

async function getDailyTasks(): Promise<DailyTask[]> {
  const rows = await db.execute(
    "SELECT * FROM daily_tasks ORDER BY priority ASC, created_at ASC"
  );
  return toPlain<DailyTask>(rows.rows);
}

export default async function DailyPage() {
  const session = await auth();
  const isAdmin = isAdminEmail(session?.user?.email);
  if (!isAdmin) return <PrivatePage path="/daily" />;

  const tasks = await getDailyTasks();

  return (
    <div className="space-y-6 pt-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#6b7280]">Routine</p>
        <h1 className="text-xl font-bold text-[#e5e7eb]">Daily Board</h1>
      </div>
      <KanbanBoard tasks={tasks} isAdmin={isAdmin} apiBase="/api/daily" />
      <StudyCalendar tasks={tasks} />
    </div>
  );
}
