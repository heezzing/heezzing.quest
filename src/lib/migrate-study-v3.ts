import { createClient } from "@libsql/client/web";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run() {
  try {
    await db.execute("ALTER TABLE study_tasks ADD COLUMN checklist TEXT NOT NULL DEFAULT '[]'");
    console.log("✅ checklist 컬럼 추가 완료");
  } catch (e: unknown) {
    if (e instanceof Error && e.message.includes("duplicate column")) {
      console.log("⚠ 이미 존재");
    } else throw e;
  }
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });
