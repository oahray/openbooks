// ---- Enums / literals
export type OrgRole = "Owner" | "Admin" | "Treasurer" | "Auditor" | "Member";
export type CategoryType = "income" | "expense";
export type TxStatus = "draft" | "review" | "approved";

// ---- Core entities (shape as queried by the UI)
export interface Org {
  id?: string;
  name: string;
  base_currency: string | null;
}

export interface Fund {
  id?: string;
  org_id?: string;
  name: string;
  archived_at?: string | null;
  created_at?: string;
}

export interface Category {
  id?: string;
  org_id?: string;
  name: string;
  type: CategoryType;
  archived_at?: string | null;
  created_at?: string;
}

export interface Transaction {
  id?: string;
  org_id: string;
  fund_id: string;
  category_id: string;
  amount_txn_cents: number;     // BIGINT
  txn_currency: string;
  fx_rate_to_base: number;      // numeric
  amount_base_cents: number;    // BIGINT
  counterparty?: string | null;
  memo: string | null;
  date: string;
  status: TxStatus;
  created_by: string;
  created_at: string;     // ISO string from Postgres timestamptz
  updated_at?: string;
  review_requested_at?: string | null;
  approved_at?: string | null;
  approved_by: string;
  voided_at?: string | null;
  voided_by: string;
}

export interface ActivityEventSnapshot {
  name?: string | null;
  title?: string |null;
  label?: string | null;
}

// ---- Activity / Audit event
export interface ActivityEvent {
  id?: string;
  org_id: string;
  actor_id: string | null;
  /** Comes from computed column audit_events_actor_email */
  actor_email?: string | null;
  action: "insert" | "update" | "delete" | string; // keep open for custom actions
  entity_type: string;       // e.g., "transactions", "funds"
  entity_id: string;
  before_json: ActivityEventSnapshot | null;    // JSONB → unknown; narrow when needed
  after_json: ActivityEventSnapshot | null;     // JSONB → unknown; narrow when needed
  created_at: string;
}

// ---- Helpers used in UI props
export interface LabeledId { id: string; name: string }
export interface OrgSnapshot { id: string; name: string; base_currency?: string | null }
export type DialogTriggerVariant = "link" | "default" | "destructive" | "outline" | "secondary" | "ghost" | null | undefined

// Narrowers for before/after when you know the entity
export function asTransaction(data: unknown): Transaction | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (typeof d["id"] === "string" && typeof d["amount"] === "number") {
    return d as unknown as Transaction;
  }
  return null;
}
