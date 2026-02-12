import Link from "next/link";

export default function SettingsIndex() {
  return (
    <main className="mx-auto max-w-4xl py-10 space-y-4">
      {/* <h1 className="text-2xl font-semibold">Settings</h1> */}
      <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
        <li>
          <Link className="underline" href="/app/settings/org">
            Organization & access model
          </Link>
        </li>
        <li>
          <Link className="underline" href="/app/settings/members">
            Members
          </Link>
        </li>
        <li>
          <Link className="underline" href="/app/settings/funds">
            Manage Funds
          </Link>
        </li>
        <li>
          <Link className="underline" href="/app/settings/categories">
            Manage Categories
          </Link>
        </li>
      </ul>
    </main>
  );
}
