// ============================================================
// workout_posts 컬럼 추가 마이그레이션
// 실행: npx tsx src/lib/migrate-workout-v2.ts
// ============================================================
import { createClient } from "@libsql/client/web";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function migrate() {
  console.log("🗄️  Running workout v2 migration...");

  // ALTER TABLE은 하나씩 실행 (SQLite 제한)
  const steps = [
    "ALTER TABLE workout_posts ADD COLUMN muscles TEXT NOT NULL DEFAULT '[]'",
    "ALTER TABLE workout_posts ADD COLUMN exercises TEXT NOT NULL DEFAULT '[]'",
    // content를 선택 항목으로 변경 (기존 데이터 호환용 DEFAULT 추가)
    // SQLite는 기존 컬럼 변경 불가 → 그냥 둠 (빈 문자열 허용)
  ];

  for (const sql of steps) {
    try {
      await db.execute(sql);
      console.log(`✓ ${sql}`);
    } catch (e: unknown) {
      // 이미 컬럼이 있으면 무시
      if (e instanceof Error && e.message.includes("duplicate column")) {
        console.log(`⚠ 이미 존재: ${sql}`);
      } else {
        throw e;
      }
    }
  }

  console.log("✅ Migration v2 complete!");
  process.exit(0);
}

migrate().catch((err) => {
  console.error("❌ Migration failed:", err);
  process.exit(1);
});
