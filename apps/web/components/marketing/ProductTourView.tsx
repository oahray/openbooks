"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PRODUCT_TOUR_STEPS } from "./product-tour-data";
import { ProductTourStepPreview } from "./ProductTourPreviews";
import { ProductTourBento } from "./ProductTourBento";
import { cn } from "@/lib/utils";
import { isPublicAuthEnabled } from "@/lib/public-auth";

const authOpen = isPublicAuthEnabled();

export function ProductTourView() {
  const [activeStep, setActiveStep] = React.useState(1);
  const step = PRODUCT_TOUR_STEPS.find((s) => s.id === activeStep) ?? PRODUCT_TOUR_STEPS[0];

  return (
    <>
      <section className="border-b border-border bg-white px-6 py-14 md:py-20">
        <div className="mx-auto max-w-[920px] text-center">
          <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-5xl lg:text-[3.25rem]">
            Financial transparency, built for communities.
          </h1>
          <p className="mx-auto mt-5 max-w-[640px] text-lg leading-relaxed text-muted-foreground md:text-xl">
            Take a tour of OpenBooks and see how we help organizations manage funds with radical
            accountability and effortless simplicity.
          </p>
        </div>
      </section>

      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:px-12">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Interactive tour
            </p>
            <ol className="space-y-3">
              {PRODUCT_TOUR_STEPS.map((s) => {
                const isActive = s.id === activeStep;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setActiveStep(s.id)}
                      className={cn(
                        "w-full rounded-xl border px-4 py-4 text-left transition-colors",
                        isActive
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-transparent bg-muted/30 hover:border-border hover:bg-muted/50"
                      )}
                    >
                      <span className="flex gap-3">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {s.id}
                        </span>
                        <span>
                          <span
                            className={cn(
                              "block font-heading text-base font-bold",
                              isActive ? "text-foreground" : "text-foreground/80"
                            )}
                          >
                            {s.title}
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                            {s.body}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="min-w-0 lg:pt-8">
            <ProductTourStepPreview step={step} />
          </div>
        </div>
      </section>

      <ProductTourBento />

      <section className="bg-slate-900 px-6 py-20 text-slate-50">
        <div className="mx-auto max-w-[720px] text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
            Ready to lead with transparency?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-300">
            {authOpen
              ? "Start an organization in minutes, invite your team, and keep every dollar accountable, without losing the human touch."
              : "We’re not onboarding new organizations at this time. Join early access to get notified when sign-ups open."}
          </p>
          {!authOpen ? (
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button
                asChild
                className="h-12 rounded-lg bg-white px-8 text-base font-bold text-slate-900 hover:bg-slate-100"
              >
                <Link href="/#cta">Join early access</Link>
              </Button>
            </div>
          ) : null}
          {authOpen ? (
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Button
                asChild
                className="h-12 rounded-lg bg-white px-8 text-base font-bold text-slate-900 hover:bg-slate-100"
              >
                <Link href="/auth" prefetch>
                  Create an org
                </Link>
              </Button>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
