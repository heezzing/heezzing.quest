// ============================================================
// Auth.js 설정 + 관리자 권한 검사
// ============================================================
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import type { UserRole } from "@/types";

// 관리자 이메일 확인 함수
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email === process.env.ADMIN_EMAIL;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    // JWT에 role 추가
    async jwt({ token, profile }) {
      if (profile?.email) {
        token.role = isAdminEmail(profile.email) ? "admin" : "guest";
      }
      return token;
    },

    // Session에 role 노출
    async session({ session, token }) {
      if (session.user) {
        (session.user as unknown as { role: UserRole }).role = (token.role as UserRole) ?? "guest";
      }
      return session;
    },
  },

  pages: {
    signIn: "/", // 로그인 페이지 없이 메인으로
  },
});
