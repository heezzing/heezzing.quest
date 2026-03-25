// Portfolio API: GET / PUT / DELETE
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await db.execute("SELECT * FROM portfolio_posts WHERE id = ?", [id]);
  if (!row.rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: row.rows[0] });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  const { title, description, image_url, tech_stack, github_url, demo_url } = await req.json();
  const techJson = typeof tech_stack === "string" ? tech_stack : JSON.stringify(tech_stack);

  await db.execute(
    `UPDATE portfolio_posts
     SET title=?, description=?, image_url=?, tech_stack=?, github_url=?, demo_url=?, updated_at=datetime('now')
     WHERE id=?`,
    [title, description, image_url ?? null, techJson, github_url ?? null, demo_url ?? null, id]
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  await db.execute("DELETE FROM portfolio_posts WHERE id = ?", [id]);
  return NextResponse.json({ success: true });
}
