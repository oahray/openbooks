import { ReactNode } from "react";
import { OBLogo } from "@/components/common/Logo";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-white text-slate-900">
      <header className="sticky top-0 z-40 w-full bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-slate-200/70">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <OBLogo />
          <nav className="hidden sm:flex items-center gap-4 text-sm">
            <Link href="/" className="text-slate-600 hover:text-slate-900">
              Home
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mx-auto grid max-w-xl gap-8">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Welcome to OpenBooks
            </h1>
            <p className="mt-2 text-slate-600">
              Transparency-first finance for communities.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
            {children}
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 absolute w-full border-t border-slate-200/70">
        <div className="mx-auto  max-w-6xl px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 flex items-center justify-between">
          <p>© {new Date().getFullYear()} OpenBooks</p>
          <Link href="/" className="hover:text-slate-700">
            Back to site
          </Link>
        </div>
      </footer>
    </div>
  );
}
