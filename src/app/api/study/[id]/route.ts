// Study API: PUT (수정 + 상태이동) / DELETE
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";
import type { StudyStatus } from "@/types";

// Kanban 상태 이동 순서 검증
const STATUS_ORDER: StudyStatus[] = ["TODO", "ING", "FINISH"];

function isValidStatusMove(from: StudyStatus, to: StudyStatus): boolean {
  const fromIdx = STATUS_ORDER.indexOf(from);
  const toIdx = STATUS_ORDER.indexOf(to);
  // 앞뒤 1칸 이동만 허용 (TODO→ING, ING→FINISH, 역방향도 허용)
  return Math.abs(fromIdx - toIdx) === 1;
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  const body = await req.json();

  // 상태만 변경하는 경우 (Kanban 이동)
  if (body.status && Object.keys(body).length === 1) {
    const current = await db.execute("SELECT status FROM study_tasks WHERE id = ?", [id]);
    if (!current.rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const currentStatus = current.rows[0].status as StudyStatus;
    const newStatus = body.status as StudyStatus;

    if (!STATUS_ORDER.includes(newStatus)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    if (!isValidStatusMove(currentStatus, newStatus)) {
      return NextResponse.json({ error: "Invalid status transition" }, { status: 400 });
    }

    await db.execute(
      "UPDATE study_tasks SET status = ?, updated_at = datetime('now') WHERE id = ?",
      [newStatus, id]
    );
    return NextResponse.json({ success: true });
  }

  // 전체 수정
  const { title, description, checklist, priority, start_date, end_date, color } = body;
  await db.execute(
    `UPDATE study_tasks
     SET title=?, description=?, checklist=?, priority=?, start_date=?, end_date=?, color=?, date=?, updated_at=datetime('now')
     WHERE id=?`,
    [title, description ?? "", JSON.stringify(checklist ?? []), priority ?? 99,
     start_date, end_date ?? start_date, color ?? "#22c55e", start_date, id]
  );

  return NextResponse.json({ success: true });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { id } = await params;
  await db.execute("DELETE FROM study_tasks WHERE id = ?", [id]);
  return NextResponse.json({ success: true });
}
