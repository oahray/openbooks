import { ReactNode } from "react";
import { OBLogo } from "@/components/common/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <OBLogo href="/" />
          <nav className="flex items-center gap-3 text-sm">
            <ThemeToggle />
            <Link href="/" className="hidden text-muted-foreground hover:text-foreground sm:inline">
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
            <p className="mt-2 text-muted-foreground">
              Transparency-first finance for communities.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-6 sm:p-8 shadow-sm">
            {children}
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 w-full border-t bg-background/95">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-4 text-xs text-muted-foreground flex items-center justify-between">
          <p>© {new Date().getFullYear()} OpenBooks</p>
          <Link href="/" className="hover:text-foreground">
            Back to site
          </Link>
        </div>
      </footer>
    </div>
  );
}
