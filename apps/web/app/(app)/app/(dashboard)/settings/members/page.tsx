import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { MembersList } from "@/components/members/MembersList";

export default async function MembersSettingsPage() {
  const { selected } = await getSelectedOrg();

  if (!selected) {
    return (
      <main className="py-10">
        <p className="text-sm text-muted-foreground">
          Select or create an organization first.
        </p>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <Breadcrumbs
        items={[
          { href: "/app", label: selected.name },
          { href: "/app/settings", label: "Settings" },
          { label: "Members" },
        ]}
      />

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Members</h1>
        <p className="text-sm text-muted-foreground">
          People in <span className="font-medium">{selected.name}</span>. Only
          Owners can invite, change roles, or remove members. Emails are not
          shown here.
        </p>
      </header>

      <MembersList orgId={selected.id as string} />
    </main>
  );
}
