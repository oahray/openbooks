"use client";
import Link from "next/link";
import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

export function SettingsLink({ className = "" }: { className?: string }) {
  const btn = (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className={className}
      aria-label="Open settings"
      title="Open settings"
    >
      <Link href="/dashboard/settings">
        <Settings className="h-15 w-15" />
      </Link>
    </Button>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{btn}</TooltipTrigger>
        <TooltipContent side="bottom" align="end">Organization Settings</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
