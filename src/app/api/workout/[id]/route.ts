// ============================================================
// Workout API: GET (단건) / PUT (수정) / DELETE (삭제)
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";

// GET /api/workout/[id]
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await db.execute("SELECT * FROM workout_posts WHERE id = ?", [id]);
  if (!row.rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: row.rows[0] });
}

// PUT /api/workout/[id]
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  const { content, image_url } = await req.json();

  await db.execute(
    "UPDATE workout_posts SET content = ?, image_url = ?, updated_at = datetime('now') WHERE id = ?",
    [content, image_url ?? null, id]
  );

  return NextResponse.json({ success: true });
}

// DELETE /api/workout/[id]
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  await db.execute("DELETE FROM workout_posts WHERE id = ?", [id]);
  return NextResponse.json({ success: true });
}
