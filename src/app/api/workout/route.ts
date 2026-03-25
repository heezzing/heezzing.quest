// ============================================================
// Workout API: GET (전체) / POST (생성)
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";
import type { WorkoutPostInput } from "@/types";

// GET /api/workout
export async function GET() {
  const rows = await db.execute(
    "SELECT * FROM workout_posts ORDER BY date DESC"
  );
  return NextResponse.json({ success: true, data: rows.rows });
}

// POST /api/workout
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const body: WorkoutPostInput = await req.json();
  const { date, content, image_url } = body;

  if (!date || !content) {
    return NextResponse.json({ error: "date, content required" }, { status: 400 });
  }

  await db.execute(
    "INSERT INTO workout_posts (date, content, image_url) VALUES (?, ?, ?)",
    [date, content, image_url ?? null]
  );

  return NextResponse.json({ success: true }, { status: 201 });
}
