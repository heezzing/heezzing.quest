// ============================================================
// Portfolio 페이지 - 프로젝트 카드 목록
// ============================================================
export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";
import PortfolioGrid from "@/components/portfolio/PortfolioGrid";
import { toPlain } from "@/lib/db";
import type { PortfolioPost } from "@/types";

async function getPortfolioPosts(): Promise<PortfolioPost[]> {
  const rows = await db.execute(
    "SELECT * FROM portfolio_posts ORDER BY created_at DESC"
  );
  return toPlain<PortfolioPost>(rows.rows);
}

export default async function PortfolioPage() {
  const [session, posts] = await Promise.all([auth(), getPortfolioPosts()]);
  const isAdmin = isAdminEmail(session?.user?.email);

  return (
    <div className="space-y-6 pt-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-[#6b7280]">Skills</p>
        <h1 className="text-xl font-bold text-[#e5e7eb]">Portfolio</h1>
      </div>
      <PortfolioGrid posts={posts} isAdmin={isAdmin} />
    </div>
  );
}
