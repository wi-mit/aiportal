import type { InvoicePaymentStatus } from "../mock/types";

export function invoicePaymentStatusColor(
  status: InvoicePaymentStatus,
): "success" | "warning" | "error" | "gray" {
  if (status === "paid") return "success";
  if (status === "overdue" || status === "void") return "error";
  if (status === "partially_paid" || status === "issued") return "warning";
  return "gray";
}
