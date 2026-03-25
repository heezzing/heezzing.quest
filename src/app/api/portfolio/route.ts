// ============================================================
// Portfolio API: GET / POST
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";
import type { PortfolioPostInput } from "@/types";

export async function GET() {
  const rows = await db.execute(
    "SELECT * FROM portfolio_posts ORDER BY created_at DESC"
  );
  return NextResponse.json({ success: true, data: rows.rows });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const body: PortfolioPostInput = await req.json();
  const { title, description, image_url, tech_stack, github_url, demo_url } = body;

  if (!title || !description) {
    return NextResponse.json({ error: "title, description required" }, { status: 400 });
  }

  // tech_stack은 string[]을 JSON으로 저장
  const techJson = typeof tech_stack === "string" ? tech_stack : JSON.stringify(tech_stack);

  await db.execute(
    `INSERT INTO portfolio_posts (title, description, image_url, tech_stack, github_url, demo_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, description, image_url ?? null, techJson, github_url ?? null, demo_url ?? null]
  );

  return NextResponse.json({ success: true }, { status: 201 });
}
