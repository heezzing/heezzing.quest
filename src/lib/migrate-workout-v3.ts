import { createClient } from "@libsql/client/web";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run() {
  try {
    await db.execute("ALTER TABLE workout_posts ADD COLUMN workout_type TEXT NOT NULL DEFAULT 'personal'");
    console.log("✅ workout_type 컬럼 추가 완료");
  } catch (e: unknown) {
    if (e instanceof Error && e.message.includes("duplicate column")) {
      console.log("⚠ 이미 존재하는 컬럼");
    } else throw e;
  }
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });
