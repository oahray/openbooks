import type { PropsWithChildren } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { isPublicAuthEnabled } from "@/lib/public-auth";
import { LICENSE_HREF, REPO_HREF, SECURITY_HREF } from "./constants";
import { MarketingLogo } from "./MarketingLogo";

export function Container({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={`mx-auto w-full max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </div>
  );
}

function navLinkClass(active: boolean) {
  return active
    ? "border-b-2 border-foreground pb-0.5 text-sm font-semibold text-foreground"
    : "text-sm font-medium text-muted-foreground transition-colors hover:text-primary";
}

export function MarketingHeader({
  navVariant = "default",
  tourActive = false,
}: {
  /** Matches product tour mock: Overview + How it works + Product tour (Pricing omitted). */
  navVariant?: "default" | "tour";
  tourActive?: boolean;
}) {
  const tourNav = navVariant === "tour";
  const showAuth = isPublicAuthEnabled();

  return (
    <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between whitespace-nowrap border-b border-border px-8 py-4 md:px-20">
      <MarketingLogo />
      <nav className="hidden flex-1 justify-center gap-8 md:flex" aria-label="Primary">
        {tourNav ? (
          <>
            <Link className={navLinkClass(false)} href="/">
              Overview
            </Link>
            <Link className={navLinkClass(tourActive)} href="/tour">
              Product tour
            </Link>
          </>
        ) : (
          <>
            <Link
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              href="/#features"
            >
              Features
            </Link>
            <Link
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              href="/#how-it-works"
            >
              How it Works
            </Link>
            <Link
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              href="/#roles"
            >
              Roles
            </Link>
            <Link
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              href="/tour"
            >
              Product tour
            </Link>
          </>
        )}
      </nav>
      <div className="flex gap-3">
        {showAuth ? (
          <>
            <Button asChild className="h-10 rounded-lg px-4 font-bold">
              <Link href="/auth" prefetch>
                Get started
              </Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="hidden h-10 rounded-lg px-4 font-bold sm:inline-flex"
            >
              <Link href="/auth" prefetch>
                Sign in
              </Link>
            </Button>
          </>
        ) : (
          <Button asChild className="h-10 rounded-lg px-4 font-bold">
            <Link href="/tour">Product tour</Link>
          </Button>
        )}
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-white py-12">
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-4">
            <MarketingLogo />
            <p className="max-w-xs text-sm text-muted-foreground">
              Building trust through transparent community financial management. Open-source
              and secure.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-12 gap-y-6">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Open Source
              </p>
              <ul className="space-y-1 text-sm">
                <li>
                  <a
                    className="transition-colors hover:text-primary"
                    href={REPO_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <a
                    className="transition-colors hover:text-primary"
                    href={LICENSE_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    MIT License
                  </a>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Legal
              </p>
              <ul className="space-y-1 text-sm">
                <li>
                  <a
                    className="transition-colors hover:text-primary"
                    href={SECURITY_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Security Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} OpenBooks. Distributed under MIT License.</p>
          <div className="flex items-center gap-4">
            <a
              className="hover:text-primary"
              href={REPO_HREF}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <Link className="hover:text-primary" href="/#features">
              Built for builders
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
