export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";
import KanbanBoard from "@/components/study/KanbanBoard";
import StudyCalendar from "@/components/study/StudyCalendar";
import { toPlain } from "@/lib/db";
import PrivatePage from "@/components/layout/PrivatePage";
import type { StudyTask } from "@/types";

async function getStudyTasks(): Promise<StudyTask[]> {
  const rows = await db.execute(
    "SELECT * FROM study_tasks ORDER BY priority ASC, created_at ASC"
  );
  return toPlain<StudyTask>(rows.rows);
}

export default async function StudyPage() {
  const session = await auth();
  const isAdmin = isAdminEmail(session?.user?.email);
  if (!isAdmin) return <PrivatePage path="/study" />;

  const tasks = await getStudyTasks();

  return (
    <div className="space-y-6 pt-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#6b7280]">Intelligence</p>
        <h1 className="text-xl font-bold text-[#e5e7eb]">Quest Board</h1>
      </div>
      <KanbanBoard tasks={tasks} isAdmin={isAdmin} />
      <StudyCalendar tasks={tasks} />
    </div>
  );
}
