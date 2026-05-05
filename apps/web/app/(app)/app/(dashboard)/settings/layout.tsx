import Link from "next/link";
import { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <Button
          variant="outline"
          size="sm"
          className="w-fit shrink-0 rounded-lg"
          asChild
        >
          <Link href="/app">
            <ChevronLeft className="mr-1 size-4" aria-hidden />
            Overview
          </Link>
        </Button>
      </div>
      {children}
    </div>
  );
}
