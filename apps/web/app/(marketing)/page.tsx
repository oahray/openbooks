import React from "react";
import Link from "next/link";
import {
  AiOutlineShareAlt,
  AiOutlineEye,
  AiOutlineTeam,
  AiOutlineSafety,
} from "react-icons/ai";
import { OBLogo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";

export const dynamic = "force-static";
export const revalidate = false;

function Container({
  children,
  className = "",
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </div>
  );
}

function PrimaryButton({ children }: React.PropsWithChildren) {
  return (
    <Link
      href="#how-it-works"
      className="inline-flex w-auto shrink-0 self-start items-center gap-2 rounded-2xl px-5 py-2 text-sm font-semibold ring-1 ring-emerald-700/20 bg-emerald-700 text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition whitespace-nowrap"
    >
      {children}
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
        <path
          d="M5 12h14M13 5l7 7-7 7"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </Link>
  );
}

function SectionHeading({
  kicker,
  title,
  subtitle,
  id,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  id?: string;
}) {
  return (
    <div id={id} className="mb-10 text-center">
      {kicker && (
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700/70">
          {kicker}
        </p>
      )}
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">{subtitle}</p>
      )}
    </div>
  );
}

function FeatureCard({
  title,
  children,
  icon,
}: {
  title: string;
  children: React.ReactNode;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-800 ring-1 ring-emerald-600/20">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-slate-600 text-sm leading-relaxed">{children}</p>
    </div>
  );
}

function HeroArt() {
  return (
    <div aria-hidden className="pointer-events-none ob-fade-in">
      <svg
        viewBox="0 0 400 400"
        className="mx-auto h-[30rem] w-[30rem] opacity-90 ob-animate-float"
      >
        <defs>
          <radialGradient id="ob-grad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
            <stop offset="60%" stopColor="#10b981" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ob-line" x1="0" x2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Soft background blob */}
        <circle cx="190" cy="170" r="145" fill="url(#ob-grad)" />

        {/* Open book motif (OpenBooks) */}
        <g transform="translate(70,100)">
          <g
            className="ob-sway"
            style={{ animationDelay: "0.5s", animationDuration: "15s" }}
          >
            {/* left page */}
            <path
              d="M10 15c18-8 44-8 60 0v88c-16-8-42-8-60 0z"
              fill="#10b9810f"
              stroke="#059669"
              strokeWidth="1.5"
            />
            {/* ledger lines (left) */}
            {Array.from({ length: 6 }).map((_, i) => (
              <line
                key={i}
                x1={18}
                y1={30 + i * 12}
                x2={58}
                y2={30 + i * 12}
                stroke="url(#ob-line)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
          <g
            className="ob-sway"
            style={{ animationDelay: "0.5s", animationDuration: "15s" }}
          >
            {/* right page */}
            <path
              d="M70 15c18-8 44-8 60 0v88c-16-8-42-8-60 0z"
              fill="#10b9810f"
              stroke="#059669"
              strokeWidth="1.5"
            />
            {/* ledger lines (right) */}
            {Array.from({ length: 6 }).map((_, i) => (
              <line
                key={`r-${i}`}
                x1={82}
                y1={30 + i * 12}
                x2={122}
                y2={30 + i * 12}
                stroke="url(#ob-line)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>

        {/* Magnifying glass (search/clarity) */}
        <g
          transform="translate(140,120) scale(1.05)"
          className=""
          style={{ animationDelay: "0.8s", animationDuration: "12s" }}
        >
          {/* lens */}
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="#ecfdf5"
            stroke="#059669"
            strokeWidth="2"
          />
          <circle
            cx="40"
            cy="40"
            r="26"
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            opacity="0.5"
          />
          <path
            d="M26 36c8-8 20-8 28 0"
            stroke="#10b981"
            strokeWidth="1.4"
            fill="none"
            opacity="0.35"
          />
          {/*  highlight */}
          <path
            d="M49 22c-6-3-14-1-18 4"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/*  handle */}
          <g transform="translate(67,67) rotate(55)">
            <rect
              x="0"
              y="0"
              width="36"
              height="12"
              rx="4"
              fill="#10b981"
              opacity="0.85"
            />
          </g>
        </g>

        {/* dotted field for depth */}
        {Array.from({ length: 36 }).map((_, i) => {
          const x = 40 + (i % 12) * 24;
          const y = 24 + Math.floor(i / 12) * 24;
          const o = 0.15 + (i % 6) * 0.07;
          return (
            <circle key={i} cx={x} cy={y} r="2" fill="#10b981" opacity={o} />
          );
        })}
      </svg>
    </div>
  );
}

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Top Nav */}
      <header className="sticky top-0 z-40 w-full bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <Container className="flex h-16 items-center justify-between">
          <OBLogo href="/" />
          <nav
            aria-label="primary"
            className="hidden sm:flex items-center gap-6 text-sm"
          >
            <Link
              href="#how-it-works"
              className="hover:text-slate-900 text-slate-600"
            >
              How it works
            </Link>
            <Link
              href="#why-openbooks"
              className="hover:text-slate-900 text-slate-600"
            >
              Why OpenBooks
            </Link>
            <Link href="#join" className="hover:text-slate-900 text-slate-600">
              Join
            </Link>
            <Link
              href="/auth"
              prefetch
              className="text-emerald-800 hover:text-emerald-900 font-medium"
            >
              Log in
            </Link>
          </nav>
        </Container>
      </header>

      {/* Hero */}
      <section className="relative overflow-visible">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(80%_50%_at_50%_-10%,#10b9810f,transparent)]" />
        <Container className="py-20 sm:py-28">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div className="order-2 md:order-1">
              <div className="max-w-3xl">
                <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
                  Finances made open, for the communities that care.
                </h1>
                <p className="mt-4 max-w-2xl text-lg text-slate-600">
                  OpenBooks helps groups, estates, and cooperatives stay
                  transparent — together. Track funds, share updates, and build
                  trust with everyone who contributes.
                </p>
                <div className="mt-8 flex items-center gap-3 flex-wrap">
                  <PrimaryButton>See how it works</PrimaryButton>
                  <Link href="#join">
                    <Button variant={"outline"} className="rounded-2xl">
                      Join early access
                    </Button>
                  </Link>
                </div>
                <p className="mt-8 text-sm text-slate-500">
                  Already on early access?{" "}
                  <Link
                    href="/auth"
                    prefetch
                    className="font-medium text-emerald-800 hover:text-emerald-900 underline-offset-4 hover:underline"
                  >
                    Log in.
                  </Link>
                </p>
              </div>
            </div>
            <div className="order-1 md:order-2 hidden md:block">
              <HeroArt />
            </div>
          </div>
        </Container>
      </section>

      {/* See How It Works */}
      <section
        id="how-it-works"
        className="relative border-t border-slate-200/70 bg-gradient-to-b from-emerald-50/40 to-transparent"
      >
        <Container className="py-16 sm:py-24">
          <SectionHeading title="See how it works" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Collect */}
            <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-800 ring-1 ring-emerald-600/20">
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                  <path
                    d="M12 3v18m9-9H3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold">Collect together</h3>
              <p className="mt-2 text-sm text-slate-600">
                Members add funds or record contributions.
              </p>
              <div className="mt-5 rounded-xl border border-slate-200 p-4">
                <div className="mb-2 h-3 w-24 rounded bg-slate-200" />
                <div className="h-10 rounded-lg bg-slate-100" />
              </div>
            </div>

            {/* Track */}
            <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-800 ring-1 ring-emerald-600/20">
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                  <path
                    d="M4 6h16M4 12h16M4 18h16"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold">Track simply</h3>
              <p className="mt-2 text-sm text-slate-600">
                Each expense, receipt, and update is visible to those who need
                it.
              </p>
              <div className="mt-5 space-y-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
                  >
                    <span className="inline-block h-6 w-6 rounded bg-slate-100" />
                    <div className="h-3 w-40 rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            </div>

            {/* Share */}
            <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-800 ring-1 ring-emerald-600/20">
                <AiOutlineShareAlt />
              </div>
              <h3 className="text-base font-semibold">Share openly</h3>
              <p className="mt-2 text-sm text-slate-600">
                Create a public link that lets anyone see summarized reports.
              </p>
              <div className="mt-5 rounded-xl border border-slate-200 p-4">
                <div className="mb-3 flex items-end gap-2">
                  <div className="h-12 w-12 rounded bg-slate-100" />
                  <div className="h-6 w-20 rounded bg-slate-200" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-24 rounded bg-slate-200" />
                  <div className="h-2 w-10 rounded bg-slate-200" />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Why OpenBooks */}
      <section
        id="why-openbooks"
        className="relative border-t border-slate-200/70 bg-gradient-to-b from-white to-emerald-50/40"
      >
        <Container className="py-16 sm:py-24">
          <SectionHeading
            title="Why OpenBooks"
            subtitle="Because every community deserves financial clarity."
          />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <FeatureCard title="Built for trust" icon={<AiOutlineSafety />}>
              Everything stays open and verifiable.
            </FeatureCard>

            <FeatureCard title="Roles that make sense" icon={<AiOutlineTeam />}>
              Owners, Treasurers, Auditors, and Members each have the right
              view.
            </FeatureCard>

            <FeatureCard
              title="Audit‑ready"
              icon={
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
                  <path
                    d="M5 5h14v14H5z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M8 9h8M8 13h5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M16 16l3 3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              }
            >
              Every action is logged and traceable.
            </FeatureCard>

            <FeatureCard title="Transparency by design" icon={<AiOutlineEye />}>
              Public links and clear records encourage accountability.
            </FeatureCard>
          </div>
        </Container>
      </section>

      {/* Join Early Access + Footer */}
      <section
        id="join"
        className="relative border-t border-slate-200/70 bg-gradient-to-b from-emerald-50/60 to-white"
      >
        <Container className="py-16 sm:py-24 text-center">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Start your community’s open ledger today.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Join the early access list and be among the first to bring
            transparency to your group’s finances.
          </p>
          <div className="mt-8">
            <a
              href="#"
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white ring-1 ring-emerald-700/20 hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Join early access
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                <path
                  d="M5 12h14M13 5l7 7-7 7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </a>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            No spam. We’ll only email you when OpenBooks is ready for you.
          </p>
          <hr className="mx-auto my-10 w-full border-slate-200" />
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} OpenBooks</p>
        </Container>
      </section>
    </main>
  );
}
