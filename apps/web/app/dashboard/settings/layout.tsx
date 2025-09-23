import Link from "next/link";
import { ReactNode } from "react";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const items = [
    { href: "/dashboard/settings/funds", label: "Funds" },
    { href: "/dashboard/settings/categories", label: "Categories" },
  ];
  return (
    <div className="mx-auto max-w-6xl py-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Settings</h1>
        <Link href="/dashboard" className="text-sm underline">
          Back to Overview
        </Link>
      </div>
      {children}
    </div>
  );
}
