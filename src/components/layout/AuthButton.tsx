// Server Component: session 읽어서 로그인/로그아웃 버튼 렌더
import { auth, signIn, signOut } from "@/lib/auth";
import { isAdminEmail } from "@/lib/auth";

export default async function AuthButton() {
  const session = await auth();

  if (!session) {
    return (
      <form
        action={async () => {
          "use server";
          await signIn("google");
        }}
      >
        <button
          type="submit"
          className="rounded border border-[#334155] px-3 py-1.5 text-xs text-[#6b7280] hover:border-[#22c55e] hover:text-[#e5e7eb] transition-colors"
        >
          Login
        </button>
      </form>
    );
  }

  const isAdmin = isAdminEmail(session.user?.email);

  return (
    <div className="flex items-center gap-2">
      {isAdmin && (
        <span className="rounded border border-[#22c55e]/40 px-2 py-0.5 text-xs text-[#22c55e]">
          Admin
        </span>
      )}
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button
          type="submit"
          className="rounded border border-[#334155] px-3 py-1.5 text-xs text-[#6b7280] hover:border-red-500/50 hover:text-red-400 transition-colors"
        >
          Logout
        </button>
      </form>
    </div>
  );
}
