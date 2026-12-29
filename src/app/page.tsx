// ============================================================
// 메인 Dashboard 페이지
// ============================================================
export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import {
  calcLevel,
  calcStats,
  calcWorkoutExp,
  calcStudyExp,
  calcPortfolioExp,
  calcOpicExp,
  calcConsistencyStreak,
} from "@/lib/exp";
import { today, todayInKorea } from "@/lib/date";
import LevelCard from "@/components/dashboard/LevelCard";
import StatsCard from "@/components/dashboard/StatsCard";
import TodayQuest from "@/components/dashboard/TodayQuest";

async function getDashboardData() {
  const [workoutRows, studyRows, portfolioRows, todayWorkout, studyIngRows, opicRows] =
    await Promise.all([
      db.execute("SELECT date FROM workout_posts"),
      db.execute("SELECT status FROM study_tasks"),
      db.execute("SELECT id FROM portfolio_posts"),
      db.execute("SELECT id FROM workout_posts WHERE date = ?", [today()]),
      db.execute("SELECT id FROM study_tasks WHERE status = 'ING'"),
      db.execute("SELECT practiced_on FROM opic_practices WHERE done = 1"),
    ]);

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

  return {
    level: calcLevel(totalExp),
    stats: calcStats({ workoutCount, studyFinishCount, studyTodoCount, portfolioCount, streakDays }),
    todayWorkoutDone: todayWorkout.rows.length > 0,
    hasStudyIng: studyIngRows.rows.length > 0,
    todayOpicDone: opicRows.rows.some((r) => r.practiced_on === todayInKorea()),
  };
}

export default async function HomePage() {
  const { level, stats, todayWorkoutDone, hasStudyIng, todayOpicDone } = await getDashboardData();

  const quests = [
    { label: "Workout", href: "/workout", done: todayWorkoutDone, icon: "💪" },
    { label: "Study",   href: "/study",   done: hasStudyIng,      icon: "📚" },
    { label: "OPIc",    href: "/opic",    done: todayOpicDone,    icon: "🎤" },
  ];

  return (
    <div className="space-y-6">
      {/* 슬로건 */}
      <div className="pt-4">
        <p className="text-xs uppercase tracking-[0.3em] text-[#6b7280]">
          Character in progress
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#22c55e]" style={{ textShadow: "0 0 10px rgba(34,197,94,0.6)" }}>
          heezzing.quest
        </h1>
      </div>

      {/* 레벨 + Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <LevelCard level={level} />
        <StatsCard stats={stats} />
      </div>

      {/* Today's Quest */}
      <TodayQuest quests={quests} />
    </div>
  );
}
