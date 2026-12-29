// OPIc API: POST (첫 번째 말하기 저장)
import { NextRequest, NextResponse } from "next/server";
import { db, toPlain } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";
import { todayInKorea } from "@/lib/date";
import { OPIC_QUESTIONS } from "@/lib/opic-questions";
import type { OpicPractice } from "@/types";

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { qid, first_text, first_secs } = await req.json();
  if (!OPIC_QUESTIONS.some((q) => q.id === qid)) {
    return NextResponse.json({ error: "Unknown question" }, { status: 400 });
  }

  const rows = await db.execute(
    "INSERT INTO opic_practices (qid, first_text, first_secs, practiced_on) VALUES (?, ?, ?, ?) RETURNING *",
    [qid, String(first_text ?? ""), Math.round(Number(first_secs) || 0), todayInKorea()]
  );
  return NextResponse.json({ success: true, data: toPlain<OpicPractice>(rows.rows)[0] }, { status: 201 });
}
