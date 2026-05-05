import type { OrgRole } from "./types";

/** Audit / activity log — RLS allows Owner, Admin, Treasurer, Auditor only */
export function navShowsActivity(role: OrgRole | null): boolean {
  return role != null && role !== "Member";
}

export function navShowsReports(role: OrgRole | null): boolean {
  return role != null;
}

/** Settings hub & management UIs — not for Member (read-mostly role) */
export function navShowsSettings(role: OrgRole | null): boolean {
  return role != null && role !== "Member";
}

export function settingsShowsMembersLink(role: OrgRole | null): boolean {
  return role === "Owner";
}

export function settingsShowsFundsCategoriesLinks(role: OrgRole | null): boolean {
  return (
    role === "Owner" ||
    role === "Admin" ||
    role === "Treasurer" ||
    role === "Auditor"
  );
}

export function settingsShowsOrgLink(role: OrgRole | null): boolean {
  return navShowsSettings(role);
}
