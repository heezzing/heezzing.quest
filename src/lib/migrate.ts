// ============================================================
// DB 초기화 스크립트 (한 번만 실행)
// 실행: npx tsx src/lib/migrate.ts
// ============================================================
import { createClient } from "@libsql/client/web";
const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function migrate() {
  console.log("🗄️  Running migrations...");

  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS profile (
      id          INTEGER PRIMARY KEY DEFAULT 1,
      name        TEXT NOT NULL DEFAULT '',
      intro       TEXT NOT NULL DEFAULT '',
      email       TEXT NOT NULL DEFAULT '',
      github      TEXT NOT NULL DEFAULT '',
      about       TEXT NOT NULL DEFAULT '',
      avatar_url  TEXT NOT NULL DEFAULT '',
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    INSERT OR IGNORE INTO profile (id) VALUES (1);

    CREATE TABLE IF NOT EXISTS workout_posts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      date        TEXT NOT NULL UNIQUE,
      content     TEXT NOT NULL,
      image_url   TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS portfolio_posts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url   TEXT,
      tech_stack  TEXT NOT NULL DEFAULT '[]',
      github_url  TEXT,
      demo_url    TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS study_tasks (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status      TEXT NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'ING', 'FINISH')),
      date        TEXT NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  console.log("✅ Migration complete!");
  process.exit(0);
}

migrate().catch((err) => {
  console.error("❌ Migration failed:", err);
  process.exit(1);
});
