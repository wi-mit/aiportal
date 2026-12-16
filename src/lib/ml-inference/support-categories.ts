export const CUSTOMER_SUPPORT_CATEGORIES = [
  "Billing Issue",
  "Delivery Issue",
  "Account Access",
  "Returns & Damages",
  "General Inquiry",
] as const;

export type CustomerSupportCategory = (typeof CUSTOMER_SUPPORT_CATEGORIES)[number];

export function isCustomerSupportCategory(value: string): value is CustomerSupportCategory {
  return (CUSTOMER_SUPPORT_CATEGORIES as readonly string[]).includes(value);
}