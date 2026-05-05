export type ProductTourStep = {
  id: number;
  title: string;
  body: string;
};

export const PRODUCT_TOUR_STEPS: ProductTourStep[] = [
  {
    id: 1,
    title: "Create Organization",
    body: "Define your community fund and base currency. Get started quickly by importing historical data via CSV or starting a fresh ledger manually.",
  },
  {
    id: 2,
    title: "Categorize Activity",
    body: "Tag expenses to specific funds or projects. Our system keeps categories consistent as your org grows.",
  },
  {
    id: 3,
    title: "Attach Proof",
    body: "Upload receipts or invoices directly to transactions. Build an audit trail that stands up to scrutiny.",
  },
  {
    id: 4,
    title: "Review & Approve",
    body: "Route entries through the right approvers. Every change stays traceable in the activity log.",
  },
  {
    id: 5,
    title: "Automate Reporting",
    body: "Generate summaries and exports with one click. Share balances and activity with your community.",
  },
  {
    id: 6,
    title: "Archive & Audit",
    body: "Close the books with confidence. Historical data remains accessible for transitions and review.",
  },
];
