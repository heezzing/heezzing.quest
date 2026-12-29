// ============================================================
// OPIc 페이지 - 말하기 연습 (본인만)
// ============================================================
export const dynamic = "force-dynamic";
import { db, toPlain } from "@/lib/db";
import { auth, isAdminEmail } from "@/lib/auth";
import { todayInKorea } from "@/lib/date";
import PrivatePage from "@/components/layout/PrivatePage";
import OpicApp from "@/components/opic/OpicApp";
import type { OpicPractice } from "@/types";

export default async function OpicPage() {
  const session = await auth();
  if (!isAdminEmail(session?.user?.email)) return <PrivatePage path="/opic" />;

  const rows = await db.execute("SELECT * FROM opic_practices ORDER BY id DESC");
  return <OpicApp initial={toPlain<OpicPractice>(rows.rows)} today={todayInKorea()} />;
}
