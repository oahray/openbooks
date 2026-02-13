"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog";
import { Org, Fund, Category } from "@/lib/types";
import { cn } from "@/lib/utils";

const FAB_ACTIONS = [
  { id: "transaction", label: "New transaction", icon: Plus },
] as const;

export function MobileFAB({
  org,
  funds,
  categories,
}: {
  org: Org | null;
  funds: Fund[];
  categories: Category[];
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [addTxOpen, setAddTxOpen] = React.useState(false);

  const openAddTransaction = () => {
    setExpanded(false);
    setAddTxOpen(true);
  };

  if (!org) return null;

  return (
    <>
      <div
        className={cn(
          "fixed bottom-24 right-4 z-40 md:hidden safe-area-inset-bottom flex flex-col items-end gap-3",
          expanded && "pointer-events-auto"
        )}
      >
        {/* Backdrop: tap to collapse speed-dial */}
        {expanded && (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-black/20 md:hidden"
            aria-label="Close menu"
            onClick={() => setExpanded(false)}
          />
        )}

        {/* Secondary FABs (speed-dial) */}
        {FAB_ACTIONS.map((action, i) => (
          <div
            key={action.id}
            className={cn(
              "z-40 flex items-center gap-2 transition-all duration-200 ease-out",
              expanded
                ? "opacity-100 translate-y-0"
                : "opacity-0 pointer-events-none translate-y-2"
            )}
            style={{ transitionDelay: expanded ? `${i * 40}ms` : "0ms" }}
          >
            <span className="rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium shadow-md whitespace-nowrap">
              {action.label}
            </span>
            <Button
              size="lg"
              className="h-12 w-12 rounded-full shadow-lg"
              aria-label={action.label}
              onClick={openAddTransaction}
            >
              <action.icon className="h-5 w-5" />
            </Button>
          </div>
        ))}

        {/* Main FAB */}
        <Button
          size="lg"
          className={cn(
            "h-14 w-14 rounded-full shadow-lg z-40 transition-transform duration-200",
            expanded && "rotate-45"
          )}
          aria-label={expanded ? "Close quick actions" : "Quick actions"}
          aria-expanded={expanded}
          onClick={() => setExpanded((e) => !e)}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>

      <AddTransactionDialog
        org={org}
        funds={funds}
        categories={categories}
        open={addTxOpen}
        onOpenChange={setAddTxOpen}
      />
    </>
  );
}
