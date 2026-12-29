import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  const row = await db.execute("SELECT * FROM workout_posts WHERE id = ?", [id]);
  if (!row.rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: row.rows[0] });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  const { workout_type, muscles, exercises, content } = await req.json();

  await db.execute(
    "UPDATE workout_posts SET workout_type=?, muscles=?, exercises=?, content=?, updated_at=datetime('now') WHERE id=?",
    [workout_type ?? "personal", JSON.stringify(muscles ?? []), JSON.stringify(exercises ?? []), content ?? "", id]
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  await db.execute("DELETE FROM workout_posts WHERE id = ?", [id]);
  return NextResponse.json({ success: true });
}
