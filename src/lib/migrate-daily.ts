// ============================================================
// Daily tasks 테이블 생성 (한 번만 실행)
// 실행: npx tsx src/lib/migrate-daily.ts
// ============================================================
import { createClient } from "@libsql/client/web";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run() {
  console.log("🗄️  Creating daily_tasks table...");

  await db.execute(`
    CREATE TABLE IF NOT EXISTS daily_tasks (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      checklist   TEXT NOT NULL DEFAULT '[]',
      status      TEXT NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'ING', 'FINISH')),
      priority    INTEGER NOT NULL DEFAULT 99,
      start_date  TEXT NOT NULL,
      end_date    TEXT NOT NULL,
      color       TEXT NOT NULL DEFAULT '#22c55e',
      date        TEXT NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  console.log("✅ daily_tasks 테이블 생성 완료!");
  process.exit(0);
}

run().catch((e) => { console.error("❌", e); process.exit(1); });
