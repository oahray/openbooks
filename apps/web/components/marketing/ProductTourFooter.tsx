import Link from "next/link";
import { MarketingLogo } from "./MarketingLogo";
import { LICENSE_HREF, REPO_HREF, SECURITY_HREF } from "./constants";
import { isPublicAuthEnabled } from "@/lib/public-auth";

export function ProductTourFooter() {
  const year = new Date().getFullYear();
  const authOpen = isPublicAuthEnabled();
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-14 md:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <MarketingLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Building the future of community-led financial management. Accountability for
              everyone.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Product
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link className="text-foreground/90 hover:text-primary" href="/#features">
                  Features
                </Link>
              </li>
              <li>
                <a
                  className="text-foreground/90 hover:text-primary"
                  href={SECURITY_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Security
                </a>
              </li>
              {authOpen ? (
                <li>
                  <Link className="text-foreground/90 hover:text-primary" href="/#cta">
                    Get started
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Open source
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a
                  className="text-foreground/90 hover:text-primary"
                  href={REPO_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  className="text-foreground/90 hover:text-primary"
                  href={LICENSE_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  License
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted-foreground md:flex-row">
          <p>© {year} OpenBooks. Open-source software.</p>
          <div className="flex gap-6">
            <a
              className="hover:text-primary"
              href={SECURITY_HREF}
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy & security
            </a>
            <a
              className="hover:text-primary"
              href={LICENSE_HREF}
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms (MIT)
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
