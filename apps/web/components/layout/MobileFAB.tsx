"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog";
import { Org, Fund, Category } from "@/lib/types";

export function MobileFAB({
  org,
  funds,
  categories,
}: {
  org: Org | null;
  funds: Fund[];
  categories: Category[];
}) {
  const [open, setOpen] = React.useState(false);

  if (!org) return null;

  return (
    <div className="fixed bottom-24 right-4 z-40 md:hidden safe-area-inset-bottom">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            size="lg"
            className="h-14 w-14 rounded-full shadow-lg"
            aria-label="Quick actions"
          >
            {open ? (
              <X className="h-6 w-6" />
            ) : (
              <Plus className="h-6 w-6" />
            )}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">Quick actions</h3>
              <p className="text-xs text-muted-foreground">
                Create a new transaction
              </p>
            </div>
            <div>
              <AddTransactionDialog
                org={org}
                funds={funds}
                categories={categories}
                triggerType="default"
                triggerLabel="New transaction"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
