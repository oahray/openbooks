import Link from "next/link";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { requireOrgRoleAccess } from "@/lib/require-page-access";
import {
  navShowsSettings,
  settingsShowsFundsCategoriesLinks,
  settingsShowsMembersLink,
  settingsShowsOrgLink,
} from "@/lib/nav-access";

export default async function SettingsIndex() {
  const { selected } = await getSelectedOrg();
  const role = await requireOrgRoleAccess(selected?.id ?? null, navShowsSettings);

  const items: { href: string; label: string }[] = [];
  if (settingsShowsOrgLink(role)) {
    items.push({
      href: "/app/settings/org",
      label: "Organization & access model",
    });
  }
  if (settingsShowsMembersLink(role)) {
    items.push({ href: "/app/settings/members", label: "Members" });
  }
  if (settingsShowsFundsCategoriesLinks(role)) {
    items.push(
      { href: "/app/settings/funds", label: "Manage Funds" },
      { href: "/app/settings/categories", label: "Manage Categories" }
    );
  }

  return (
    <main className="mx-auto max-w-4xl py-10 space-y-4">
      {!selected ? (
        <p className="text-sm text-muted-foreground">
          Select or create an organization first.
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          You don&apos;t have access to organization settings for this account.
        </p>
      ) : (
        <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
          {items.map((it) => (
            <li key={it.href}>
              <Link className="underline" href={it.href}>
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
