/** `TN-{6-digit}-{DDMMYYYY}` from issue date and a stable id (deterministic, not per render). */
export function buildGitexInvoiceNumber(
  issuedAt: string | Date,
  stableKey: string,
): string {
  const date = typeof issuedAt === "string" ? new Date(issuedAt) : issuedAt;
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = String(date.getFullYear());
  const suffix = `${dd}${mm}${yyyy}`;

  let hash = 0;
  for (let i = 0; i < stableKey.length; i++) {
    hash = (hash * 31 + stableKey.charCodeAt(i)) >>> 0;
  }
  const num = String((hash % 900_000) + 100_000);

  return `TN-${num}-${suffix}`;
}

export function isLegacyPreviewInvoiceNumber(invoiceNumber: string): boolean {
  return invoiceNumber === "TN-PREVIEW";
}