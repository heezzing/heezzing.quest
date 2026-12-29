// 본인이 아닐 때 개인 기록 대신 보여 주는 화면
import { auth, signIn } from "@/lib/auth";

export default async function PrivatePage({ path }: { path: string }) {
  const session = await auth();

  return (
    <div className="mx-auto max-w-sm space-y-4 pt-16 text-center">
      <p className="text-3xl">🔒</p>
      <h1 className="text-lg font-bold">나만 보는 기록이에요</h1>
      {session ? (
        <p className="text-sm text-[#94a3b8]">이 계정으로는 볼 수 없어요. 로그아웃하고 주인 계정으로 다시 로그인해 주세요.</p>
      ) : (
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: path });
          }}
        >
          <button type="submit" className="rounded-lg bg-[#22c55e] px-6 py-3 text-base font-bold text-[#0f172a]">
            구글로 로그인
          </button>
        </form>
      )}
    </div>
  );
}
