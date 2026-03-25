// ============================================================
// Study API: GET / POST
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";
import type { StudyTaskInput } from "@/types";

export async function GET() {
  const rows = await db.execute(
    "SELECT * FROM study_tasks ORDER BY date ASC, created_at ASC"
  );
  return NextResponse.json({ success: true, data: rows.rows });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const body: StudyTaskInput = await req.json();
  const { title, description, status, date } = body;

  if (!title || !date) {
    return NextResponse.json({ error: "title, date required" }, { status: 400 });
  }

  await db.execute(
    "INSERT INTO study_tasks (title, description, status, date) VALUES (?, ?, ?, ?)",
    [title, description ?? "", status ?? "TODO", date]
  );

  return NextResponse.json({ success: true }, { status: 201 });
}
