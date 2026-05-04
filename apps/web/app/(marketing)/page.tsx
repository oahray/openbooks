import React from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  FileText,
  FileSpreadsheet,
  Landmark,
  Paperclip,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const dynamic = "force-static";
export const revalidate = false;

const REPO_HREF = "https://github.com/oahray/openbooks";
const LICENSE_HREF = `${REPO_HREF}/blob/main/LICENSE`;
const SECURITY_HREF = `${REPO_HREF}/blob/main/SECURITY.md`;

function Container({
  children,
  className = "",
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={`mx-auto w-full max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </div>
  );
}

function MarketingLogo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-foreground">
      <svg
        className="size-5"
        fill="none"
        viewBox="0 0 48 48"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <path
          d="M36.7273 44C33.9891 44 31.6043 39.8386 30.3636 33.69C29.123 39.8386 26.7382 44 24 44C21.2618 44 18.877 39.8386 17.6364 33.69C16.3957 39.8386 14.0109 44 11.2727 44C7.25611 44 4 35.0457 4 24C4 12.9543 7.25611 4 11.2727 4C14.0109 4 16.3957 8.16144 17.6364 14.31C18.877 8.16144 21.2618 4 24 4C26.7382 4 29.123 8.16144 30.3636 14.31C31.6043 8.16144 33.9891 4 36.7273 4C40.7439 4 44 12.9543 44 24C44 35.0457 40.7439 44 36.7273 44Z"
          fill="currentColor"
        />
      </svg>
      <span className="font-heading text-lg font-bold tracking-[-0.015em]">
        OpenBooks
      </span>
    </Link>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-16 text-center">
      <h2 className="font-heading text-3xl font-bold text-foreground">{title}</h2>
      <p className="mx-auto mt-4 max-w-2xl text-sm text-muted-foreground">
        {subtitle}
      </p>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-xl border border-border bg-white p-4 shadow-2xl">
        <div className="rounded-lg border border-border bg-subtle-surface p-5">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Financial Summary
              </p>
              <p className="mt-1 font-heading text-xl font-bold text-foreground">
                Community Fund
              </p>
            </div>
            <div className="rounded-lg bg-white px-3 py-2 text-right shadow-sm">
              <p className="text-xs text-muted-foreground">Balance</p>
              <p className="font-heading text-lg font-bold">$12,450</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Monthly trend
              </p>
              <div className="mt-6 flex h-24 items-end gap-2" aria-hidden>
                {[35, 52, 44, 70, 58, 80, 62].map((height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-t bg-brand/35"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Categories
              </p>
              <div className="mt-5 space-y-3">
                {[
                  ["Events", "70%"],
                  ["Maintenance", "48%"],
                  ["Grants", "62%"],
                ].map(([label, width]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium text-foreground">{width}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-brand/50"
                        style={{ width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-border bg-white">
            <div className="grid grid-cols-[1fr_auto] border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Recent transaction</span>
              <span>Status</span>
            </div>
            {[
              ["Venue deposit", "Approved"],
              ["Catering invoice", "Review"],
            ].map(([name, status]) => (
              <div
                key={name}
                className="grid grid-cols-[1fr_auto] items-center px-4 py-3 text-sm"
              >
                <span className="font-medium text-foreground">{name}</span>
                <span className="rounded-full bg-brand/10 px-2 py-1 text-xs font-semibold text-brand">
                  {status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-6 hidden rounded-lg border border-border bg-white p-4 shadow-xl md:block">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-success/10 p-2 text-success">
            <ClipboardCheck className="size-5" aria-hidden />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Audit trail enabled</p>
            <p className="text-xs text-muted-foreground">
              Changes stay traceable
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepCard({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-white p-6 transition-shadow hover:shadow-md">
      <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
        {number}
      </div>
      <h3 className="font-heading text-xl font-bold text-foreground">{title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

function ReportCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border p-8">
      <div className="mb-4 flex justify-center text-primary">{icon}</div>
      <h4 className="mb-2 font-heading text-lg font-bold">{title}</h4>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

export default function Page() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-white text-foreground">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between whitespace-nowrap border-b border-border px-8 py-4 md:px-20">
        <MarketingLogo />
        <nav className="hidden flex-1 justify-center gap-8 md:flex" aria-label="Primary">
          <Link
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            href="#features"
          >
            Features
          </Link>
          <Link
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            href="#how-it-works"
          >
            How it Works
          </Link>
          <Link
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            href="#roles"
          >
            Roles
          </Link>
          <Link
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            href="#start"
          >
            Pricing
          </Link>
        </nav>
        <div className="flex gap-3">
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
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-[1200px] px-8 py-16 md:px-20 md:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="flex flex-col gap-8">
              <div className="space-y-4">
                <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-5xl lg:text-6xl">
                  Community budget tracking for transparent organizations
                </h1>
                <p className="max-w-xl text-lg font-normal leading-relaxed text-muted-foreground md:text-xl">
                  OpenBooks helps clubs, fundraisers, and co-ops manage funds
                  with role-based access, receipt tracking, and full audit trails.
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <Button asChild className="h-12 min-w-[140px] rounded-lg px-6 text-base font-bold transition-all hover:-translate-y-0.5 hover:shadow-lg">
                  <Link href="/auth" prefetch>
                    Get started
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-12 min-w-[140px] rounded-lg px-6 text-base font-bold"
                >
                  <Link href="#how-it-works">Product Tour</Link>
                </Button>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex -space-x-2" aria-hidden>
                  <div className="size-8 rounded-full border-2 border-white bg-slate-200" />
                  <div className="size-8 rounded-full border-2 border-white bg-slate-300" />
                  <div className="size-8 rounded-full border-2 border-white bg-slate-400" />
                </div>
                <span>Open source, community-run, and built for local groups</span>
              </div>
            </div>

            <DashboardPreview />
          </div>
        </section>

        <section
          id="how-it-works"
          className="border-y border-border bg-subtle-surface py-20"
        >
          <Container>
            <SectionHeading
              title="How it works"
              subtitle="From setup to audit, OpenBooks streamlines every step of your financial journey."
            />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              <StepCard number={1} title="Create org">
                Sign up and name your community. Invite founding members and set
                your local currency.
              </StepCard>
              <StepCard number={2} title="Setup funds">
                Define where money flows. Create categories like Events,
                Maintenance, or Grants.
              </StepCard>
              <StepCard number={3} title="Record transactions">
                Log every income and expense. Link entries to funds and
                categories for clear reporting.
              </StepCard>
              <StepCard number={4} title="Attach receipts">
                Upload proof for line items. Keep PDF, PNG, and JPG attachments
                near the transaction.
              </StepCard>
              <StepCard number={5} title="Review/approve">
                Admins and treasurers verify entries before they become approved
                records.
              </StepCard>
              <StepCard number={6} title="Reports/export">
                Generate summaries and CSV exports for meetings, reviews, and
                bookkeeping.
              </StepCard>
            </div>
          </Container>
        </section>

        <section id="roles" className="py-20">
          <Container>
            <SectionHeading
              title="Roles & Permissions"
              subtitle="Control who sees what with granular role-based access control built for organizational safety."
            />
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full border-collapse bg-white text-left">
                <thead className="border-b border-border bg-secondary">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-foreground">
                      Role
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-foreground">
                      Visibility
                    </th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Owner", "Full account visibility", "Manage org settings, members, and all admin actions"],
                    ["Admin", "Full financial visibility", "Manage users, approve entries, edit settings"],
                    ["Treasurer", "Financial details + receipts", "Record transactions, upload receipts, export CSV"],
                    ["Auditor", "Read-only financial history", "View receipts and export audit logs"],
                    ["Member", "High-level balance summaries", "View permitted summaries and transaction lists"],
                  ].map(([role, visibility, actions]) => (
                    <tr key={role}>
                      <td className="px-6 py-4">
                        <span className="font-bold text-foreground">{role}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {visibility}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {actions}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Container>
        </section>

        <section id="features" className="bg-primary py-20 text-primary-foreground">
          <Container>
            <div className="grid grid-cols-1 items-center gap-16 md:grid-cols-2">
              <div>
                <h2 className="mb-6 font-heading text-3xl font-bold">
                  Built for Radical Transparency
                </h2>
                <div className="space-y-8">
                  <div className="flex gap-4">
                    <div className="mt-1">
                      <Receipt className="size-6" aria-hidden />
                    </div>
                    <div>
                      <h4 className="mb-2 font-heading text-xl font-bold">
                        Receipts + Audit Trail
                      </h4>
                      <p className="text-sm leading-relaxed text-primary-foreground/70">
                        Keep evidence next to transactions. The audit trail shows
                        what changed, who changed it, and when.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="mt-1">
                      <FileText className="size-6" aria-hidden />
                    </div>
                    <div>
                      <h4 className="mb-2 font-heading text-xl font-bold">
                        Public Summary Page
                      </h4>
                      <p className="text-sm leading-relaxed text-primary-foreground/70">
                        Optionally publish a read-only summary of balances and
                        totals while keeping sensitive line-item details private.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <span className="text-sm font-medium">Community Fund</span>
                    <span className="text-lg font-bold">$12,450.00</span>
                  </div>
                  <div className="space-y-4">
                    <div className="rounded border border-white/10 bg-white/5 p-3">
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-bold uppercase tracking-widest opacity-60">
                          Transaction ID #4829
                        </span>
                        <span className="font-bold text-success">Verified</span>
                      </div>
                      <p className="text-sm font-medium">Domain Renewal</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Paperclip className="size-4" aria-hidden />
                        <span className="text-xs opacity-60">invoice_4829.pdf</span>
                      </div>
                    </div>
                    <div className="rounded border border-white/10 bg-white/5 p-3">
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-bold uppercase tracking-widest opacity-60">
                          Transaction ID #4830
                        </span>
                        <span className="font-bold text-warning">Pending</span>
                      </div>
                      <p className="text-sm font-medium">Catering for Annual Meetup</p>
                      <div className="mt-2 flex items-center gap-2">
                        <ClipboardCheck className="size-4" aria-hidden />
                        <span className="text-xs opacity-60">
                          Waiting for treasurer approval
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>

        <section className="bg-white py-20">
          <Container className="text-center">
            <h2 className="mb-4 font-heading text-3xl font-bold text-foreground">
              Deep Reporting, Zero Friction
            </h2>
            <p className="mx-auto mb-12 max-w-2xl text-sm text-muted-foreground">
              Understand your organization&apos;s health with balances, trends,
              and exports.
            </p>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <ReportCard
                icon={<Landmark className="size-10" aria-hidden />}
                title="Real-time Balances"
              >
                Track fund calculations across categories and accounts.
              </ReportCard>
              <ReportCard
                icon={<TrendingUp className="size-10" aria-hidden />}
                title="Spending Trends"
              >
                Visualize monthly activity to help plan for what comes next.
              </ReportCard>
              <ReportCard
                icon={<FileSpreadsheet className="size-10" aria-hidden />}
                title="One-Click Exports"
              >
                Download complete histories as CSV for meetings or review.
              </ReportCard>
            </div>
          </Container>
        </section>

        <section id="start" className="px-8 pb-24 pt-12">
          <div className="mx-auto max-w-[1000px] rounded-2xl border border-border bg-subtle-surface p-12 text-center">
            <h2 className="mb-6 font-heading text-4xl font-extrabold text-foreground">
              Ready to bring transparency to your community?
            </h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Start with a simple, auditable record for your organization.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild className="h-auto rounded-lg px-8 py-4 text-lg font-bold">
                <Link href="/auth" prefetch>
                  Start
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-auto rounded-lg bg-white px-8 py-4 text-lg font-bold"
              >
                <Link href="#how-it-works">Product Tour</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Product Tour is a self-guided visual walkthrough of the platform.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-white py-12">
        <Container>
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="space-y-4">
              <MarketingLogo />
              <p className="max-w-xs text-sm text-muted-foreground">
                Building trust through transparent community financial
                management. Open-source and secure.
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
            <p>
              © {new Date().getFullYear()} OpenBooks. Distributed under MIT
              License.
            </p>
            <div className="flex items-center gap-4">
              <a
                className="hover:text-primary"
                href={REPO_HREF}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
              <a className="hover:text-primary" href="#features">
                Built for builders
              </a>
            </div>
          </div>
        </Container>
      </footer>
    </div>
  );
}
