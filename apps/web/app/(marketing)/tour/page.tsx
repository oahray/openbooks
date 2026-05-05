import type { Metadata } from "next";
import { MarketingHeader } from "@/components/marketing/MarketingChrome";
import { ProductTourFooter } from "@/components/marketing/ProductTourFooter";
import { ProductTourView } from "@/components/marketing/ProductTourView";

export const dynamic = "force-static";
export const revalidate = false;

export const metadata: Metadata = {
  title: "Product tour",
  description:
    "Interactive product tour: organization setup, categories, receipts, approvals, reporting, and archival.",
};

export default function ProductTourPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-white text-foreground">
      <MarketingHeader navVariant="tour" tourActive />
      <ProductTourView />
      <ProductTourFooter />
    </div>
  );
}
