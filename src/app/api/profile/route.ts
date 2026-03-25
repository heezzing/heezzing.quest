// Profile API: GET / PUT (단일 row)
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guard";

export async function GET() {
  const row = await db.execute("SELECT * FROM profile WHERE id = 1");
  return NextResponse.json({ success: true, data: row.rows[0] ?? null });
}

export async function PUT(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return NextResponse.json(denied, { status: 403 });

  const { name, intro, email, github, about, avatar_url } = await req.json();

  await db.execute(
    `UPDATE profile
     SET name=?, intro=?, email=?, github=?, about=?, avatar_url=?, updated_at=datetime('now')
     WHERE id=1`,
    [name ?? "", intro ?? "", email ?? "", github ?? "", about ?? "", avatar_url ?? ""]
  );

  return NextResponse.json({ success: true });
}
