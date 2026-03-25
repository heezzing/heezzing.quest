// ============================================================
// Turso DB Client
// ============================================================
import { createClient } from "@libsql/client/web";

function createDbClient() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) throw new Error("TURSO_DATABASE_URL is not defined");

  return createClient({ url, authToken });
}

// 싱글톤 패턴: 개발 환경에서 hot reload 시 중복 생성 방지
declare global {
  // eslint-disable-next-line no-var
  var __db: ReturnType<typeof createDbClient> | undefined;
}

export const db = globalThis.__db ?? createDbClient();
if (process.env.NODE_ENV !== "production") globalThis.__db = db;
