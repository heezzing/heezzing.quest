// OPIc API: PUT (보낸 항목만 수정) / DELETE
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  const body = await req.json();

  const sets: string[] = [];
  const values: (string | number)[] = [];
  for (const key of ["first_text", "take", "second_text"]) {
    if (typeof body[key] === "string") { sets.push(`${key} = ?`); values.push(body[key]); }
  }
  // 두 번째 말하기 시간이 오면 끝까지 연습한 것으로 본다
  if (typeof body.second_secs === "number") {
    sets.push("second_secs = ?", "done = 1");
    values.push(Math.round(body.second_secs));
  }
  if (!sets.length) return NextResponse.json({ error: "Nothing to update" }, { status: 400 });

  const result = await db.execute(`UPDATE opic_practices SET ${sets.join(", ")} WHERE id = ?`, [...values, id]);
  if (!result.rowsAffected) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  await db.execute("DELETE FROM opic_practices WHERE id = ?", [id]);
  return NextResponse.json({ success: true });
}
