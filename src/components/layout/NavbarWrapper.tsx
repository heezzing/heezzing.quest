// Server Component: Navbar(client) + AuthButton(server) 조합
import Navbar from "@/components/layout/Navbar";
import AuthButton from "@/components/layout/AuthButton";

export default function NavbarWrapper() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#334155] bg-[#0f172a]/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-y-2 px-4 py-3">
        <Navbar />
        <AuthButton />
      </div>
    </nav>
  );
}
