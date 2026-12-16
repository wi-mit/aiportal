import InvoiceDetailsPage from "@/components/main/billing/invoices/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invoice Details | Billing",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <InvoiceDetailsPage invoiceId={id} />;
}