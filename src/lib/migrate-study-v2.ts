import { createClient } from "@libsql/client/web";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run() {
  const steps = [
    "ALTER TABLE study_tasks ADD COLUMN priority INTEGER NOT NULL DEFAULT 99",
    "ALTER TABLE study_tasks ADD COLUMN start_date TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE study_tasks ADD COLUMN end_date TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE study_tasks ADD COLUMN color TEXT NOT NULL DEFAULT '#22c55e'",
  ];

  for (const sql of steps) {
    try {
      await db.execute(sql);
      console.log(`✓ ${sql}`);
    } catch (e: unknown) {
      if (e instanceof Error && e.message.includes("duplicate column")) {
        console.log(`⚠ 이미 존재: ${sql}`);
      } else throw e;
    }
  }

  console.log("✅ study v2 migration complete!");
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });
