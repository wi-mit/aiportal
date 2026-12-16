import InvoicesPage from "@/components/main/billing/invoices";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invoices & Payments | Billing",
};

export default function Page() {
  return <InvoicesPage />;
}