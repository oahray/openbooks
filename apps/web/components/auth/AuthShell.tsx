import Link from "next/link";
import type { ReactNode } from "react";
import { Landmark, ShieldCheck, Users } from "lucide-react";

function AuthLogo() {
  return (
    <Link href="/" className="font-heading text-xl font-bold tracking-tight text-foreground">
      OpenBooks
    </Link>
  );
}

export function AuthShell({
  children,
  title = "Welcome back",
  subtitle = "The modern standard for community-led financial management and radical transparency.",
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between border-b border-border px-6">
        <AuthLogo />
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">Need help?</span>
          <a
            className="text-sm font-medium text-secondary hover:text-primary"
            href="https://github.com/oahray/openbooks/security/advisories/new"
            rel="noopener noreferrer"
            target="_blank"
          >
            Support
          </a>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center bg-subtle-surface px-4 py-12">
        <div className="w-full max-w-[440px]">
          <div className="relative mb-8 overflow-hidden rounded-xl border border-border bg-white p-6 shadow-sm">
            <div className="relative z-10">
              <h1 className="font-heading text-2xl font-semibold tracking-[-0.01em] text-foreground">
                {title}
              </h1>
              <p className="mt-2 max-w-[300px] text-sm leading-5 text-muted-foreground">
                {subtitle}
              </p>
            </div>
            <div className="absolute -bottom-4 -right-4 text-foreground/5">
              <Landmark className="size-32" strokeWidth={1.8} aria-hidden />
            </div>
          </div>

          {children}

          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-border bg-white p-4">
              <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                <ShieldCheck className="size-5" aria-hidden />
              </div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-[0.05em] text-foreground">
                Audit-ready
              </h4>
              <p className="text-[13px] leading-[18px] text-muted-foreground">
                Trace every transaction and approval.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-white p-4">
              <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                <Users className="size-5" aria-hidden />
              </div>
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-[0.05em] text-foreground">
                Community driven
              </h4>
              <p className="text-[13px] leading-[18px] text-muted-foreground">
                Built for shared oversight and responsibility.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-white py-8 text-center">
        <div className="mx-auto max-w-7xl px-6">
          <p className="mb-2 text-[13px] leading-[18px] text-muted-foreground">
            © {new Date().getFullYear()} OpenBooks. All rights reserved.
          </p>
          <div className="flex justify-center gap-6">
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
              Back to site
            </Link>
            <a
              className="text-sm text-muted-foreground hover:text-foreground"
              href="https://github.com/oahray/openbooks"
              rel="noopener noreferrer"
              target="_blank"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-[5%] -top-[10%] h-[40%] w-[40%] rounded-full bg-brand/10 blur-[120px]" />
        <div className="absolute -bottom-[10%] -left-[5%] h-[30%] w-[30%] rounded-full bg-secondary/60 blur-[100px]" />
      </div>
    </div>
  );
}
