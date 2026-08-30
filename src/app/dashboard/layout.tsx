import Link from "next/link";
import { requireManager } from "@/lib/auth/guard";
import { logoutManager } from "@/app/actions/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireManager();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <nav className="flex items-center gap-6 text-sm font-medium text-neutral-600">
            <Link href="/dashboard/employees" className="hover:text-neutral-900">
              Xodimlar
            </Link>
            <Link href="/dashboard/payroll" className="hover:text-neutral-900">
              Oylik hisob-kitob
            </Link>
          </nav>
          <div className="flex items-center gap-4 text-sm text-neutral-600">
            <span>{session.email}</span>
            <form action={logoutManager}>
              <button
                type="submit"
                className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
              >
                Chiqish
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {children}
      </main>
    </div>
  );
}
