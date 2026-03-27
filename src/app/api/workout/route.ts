import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";

export async function GET() {
  const rows = await db.execute("SELECT * FROM workout_posts ORDER BY date DESC");
  return NextResponse.json({ success: true, data: rows.rows });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { date, muscles, exercises, content } = await req.json();
  if (!date) return NextResponse.json({ error: "date required" }, { status: 400 });

  const musclesJson  = JSON.stringify(muscles  ?? []);
  const exercisesJson = JSON.stringify(exercises ?? []);

  await db.execute(
    "INSERT INTO workout_posts (date, muscles, exercises, content) VALUES (?, ?, ?, ?)",
    [date, musclesJson, exercisesJson, content ?? ""]
  );

  return NextResponse.json({ success: true }, { status: 201 });
}
