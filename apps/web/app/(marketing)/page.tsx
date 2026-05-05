import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Container,
  MarketingFooter,
  MarketingHeader,
} from "@/components/marketing/MarketingChrome";
import { isPublicAuthEnabled } from "@/lib/public-auth";
import { EarlyAccessForm } from "@/components/landing/EarlyAccessForm";
import {
  DashboardPreview,
  ReportingOverviewMock,
  TransparencyFeatureSection,
} from "@/components/marketing/mockups";

export const dynamic = "force-static";
export const revalidate = false;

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

export default function Page() {
  const authOpen = isPublicAuthEnabled();

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-white text-foreground">
      <MarketingHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-[1200px] px-8 py-16 md:px-20 md:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="flex flex-col gap-8">
              <div className="space-y-4">
                <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-5xl lg:text-6xl">
                  Community budget tracking for transparent organizations
                </h1>
                <p className="max-w-xl text-lg font-normal leading-relaxed text-muted-foreground md:text-xl">
                  OpenBooks helps clubs, fundraisers, and co-ops manage funds with role-based
                  access, receipt tracking, and full audit trails.
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                {authOpen ? (
                  <Button
                    asChild
                    className="h-12 min-w-[140px] rounded-lg px-6 text-base font-bold transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <Link href="/auth" prefetch>
                      Get started
                    </Link>
                  </Button>
                ) : null}
                <Button
                  asChild
                  variant={authOpen ? "outline" : "default"}
                  className="h-12 min-w-[140px] rounded-lg px-6 text-base font-bold"
                >
                  <Link href="/tour">Product tour</Link>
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
                Sign up and name your community. Invite founding members and set your local
                currency.
              </StepCard>
              <StepCard number={2} title="Setup funds">
                Define where money flows. Create categories like Events, Maintenance, or Grants.
              </StepCard>
              <StepCard number={3} title="Record transactions">
                Log every income and expense. Link entries to funds and categories for clear
                reporting.
              </StepCard>
              <StepCard number={4} title="Attach receipts">
                Upload proof for line items. Keep PDF, PNG, and JPG attachments near the
                transaction.
              </StepCard>
              <StepCard number={5} title="Review/approve">
                Admins and treasurers verify entries before they become approved records.
              </StepCard>
              <StepCard number={6} title="Reports/export">
                Generate summaries and CSV exports for meetings, reviews, and bookkeeping.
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
                    [
                      "Owner",
                      "Full account visibility",
                      "Manage org settings, members, and all admin actions",
                    ],
                    [
                      "Admin",
                      "Full financial visibility",
                      "Manage users, approve entries, edit settings",
                    ],
                    [
                      "Treasurer",
                      "Financial details + receipts",
                      "Record transactions, upload receipts, export CSV",
                    ],
                    [
                      "Auditor",
                      "Read-only financial history",
                      "View receipts and export audit logs",
                    ],
                    [
                      "Member",
                      "High-level balance summaries",
                      "View permitted summaries and transaction lists",
                    ],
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
            <TransparencyFeatureSection />
          </Container>
        </section>

        <section className="bg-white py-20">
          <Container className="text-center">
            <h2 className="mb-4 font-heading text-3xl font-bold text-foreground">
              Deep Reporting, Zero Friction
            </h2>
            <p className="mx-auto mb-12 max-w-2xl text-sm text-muted-foreground">
              Understand your organization&apos;s health with balances, trends, and exports.
            </p>
            <ReportingOverviewMock />
          </Container>
        </section>

        <section id="cta" className="px-8 pb-24 pt-12">
          <div className="mx-auto max-w-[1000px] rounded-2xl border border-border bg-subtle-surface p-12 text-center">
            <h2 className="mb-6 font-heading text-4xl font-extrabold text-foreground">
              Ready to bring transparency to your community?
            </h2>
            <p className="mb-8 text-lg text-muted-foreground">
              {authOpen
                ? "Start with a simple, auditable record for your organization."
                : "We’re not onboarding new organizations yet. Join early access to get notified when sign-ups open."}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {authOpen ? (
                <>
                  <Button asChild className="h-auto rounded-lg px-8 py-4 text-lg font-bold">
                    <Link href="/auth" prefetch>
                      Start
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant={authOpen ? "outline" : "default"}
                    className={
                      authOpen
                        ? "h-auto rounded-lg bg-white px-8 py-4 text-lg font-bold"
                        : "h-auto rounded-lg px-8 py-4 text-lg font-bold"
                    }
                  >
                    <Link href="/tour">Product tour</Link>
                  </Button>
                </>
              ) : null}

            </div>
            {!authOpen ? (
              <div className="mt-10">
                <EarlyAccessForm />
              </div>
            ) : null}
            <p className="mt-4 text-xs text-muted-foreground">
              The product tour is a self-guided walkthrough—no account required.
            </p>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
