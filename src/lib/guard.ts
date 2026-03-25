// ============================================================
// API Route 관리자 권한 가드
// 모든 CUD API에서 이 함수를 먼저 호출
// ============================================================
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";

/**
 * 관리자 인증 확인
 * @returns null이면 인증됨, NextResponse면 에러 응답 반환
 */
export async function requireAdmin(): Promise<{ error: string } | null> {
  const session = await auth();

  if (!session?.user?.email) {
    return { error: "Unauthorized: Not logged in" };
  }

  if (!isAdminEmail(session.user.email)) {
    return { error: "Forbidden: Admin only" };
  }

  return null; // 통과
}
