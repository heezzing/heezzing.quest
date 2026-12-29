import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const rows = await db.execute(
    "SELECT * FROM daily_tasks ORDER BY priority ASC, created_at ASC"
  );
  return NextResponse.json({ success: true, data: rows.rows });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { title, description, checklist, status, priority, start_date, end_date, color } = await req.json();

  if (!title || !start_date) {
    return NextResponse.json({ error: "title, start_date required" }, { status: 400 });
  }

  await db.execute(
    `INSERT INTO daily_tasks (title, description, checklist, status, priority, start_date, end_date, color, date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, description ?? "", JSON.stringify(checklist ?? []), status ?? "TODO", priority ?? 99,
     start_date, end_date ?? start_date, color ?? "#22c55e", start_date]
  );

  return NextResponse.json({ success: true }, { status: 201 });
}
