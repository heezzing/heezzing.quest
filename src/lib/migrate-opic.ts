// ============================================================
// 오픽 연습 테이블 생성 (한 번만 실행, 기존 테이블은 건드리지 않음)
// 실행: npx tsx --env-file=.env.local src/lib/migrate-opic.ts
// ============================================================
import { createClient } from "@libsql/client/web";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS opic_practices (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      qid          TEXT NOT NULL,              -- lib/opic-questions.ts의 질문 id
      first_text   TEXT NOT NULL DEFAULT '',
      first_secs   INTEGER NOT NULL DEFAULT 0,
      take         TEXT NOT NULL DEFAULT '',   -- 예시에서 가져온 표현
      second_text  TEXT NOT NULL DEFAULT '',
      second_secs  INTEGER NOT NULL DEFAULT 0,
      done         INTEGER NOT NULL DEFAULT 0, -- 두 번째까지 말했으면 1
      practiced_on TEXT NOT NULL,              -- YYYY-MM-DD (한국 기준)
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  console.log("✅ opic_practices 테이블 생성 완료!");
  process.exit(0);
}

run().catch((e) => { console.error("❌", e); process.exit(1); });
