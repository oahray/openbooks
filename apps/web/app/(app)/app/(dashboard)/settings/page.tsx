import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { requireOrgRoleAccess } from "@/lib/require-page-access";
import {
  navShowsSettings,
  settingsShowsFundsCategoriesLinks,
  settingsShowsMembersLink,
  settingsShowsOrgLink,
} from "@/lib/nav-access";
import { DataError } from "@/components/common/DataError";

export default async function SettingsIndex() {
  const { selected, orgsLoadError } = await getSelectedOrg();
  const role = await requireOrgRoleAccess(selected?.id ?? null, navShowsSettings);

  const items: { href: string; label: string; description: string }[] = [];
  if (settingsShowsOrgLink(role)) {
    items.push({
      href: "/app/settings/org",
      label: "Organization & access model",
      description: "Roles, guarantees, and public transparency link.",
    });
  }
  if (settingsShowsMembersLink(role)) {
    items.push({
      href: "/app/settings/members",
      label: "Members",
      description: "Invites, roles, and pending invitations.",
    });
  }
  if (settingsShowsFundsCategoriesLinks(role)) {
    items.push(
      {
        href: "/app/settings/funds",
        label: "Funds",
        description: "Named buckets for balances and reporting.",
      },
      {
        href: "/app/settings/categories",
        label: "Categories",
        description: "Income vs expense labels for transactions.",
      }
    );
  }

  if (orgsLoadError) {
    return (
      <main className="py-6">
        <DataError
          title="We couldn't load your organization."
          message="Settings are unavailable until the organization query succeeds."
        />
      </main>
    );
  }

  return (
    <main className="space-y-6">
      {!selected ? (
        <p className="text-sm text-muted-foreground">
          Select or create an organization first.
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
          You don&apos;t have access to organization settings for this account.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-foreground">{it.label}</div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {it.description}
                  </p>
                </div>
                <ChevronRight
                  className="size-5 shrink-0 text-muted-foreground"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
