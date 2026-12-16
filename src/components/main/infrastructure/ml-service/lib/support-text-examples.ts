import type { CustomerSupportCategory } from "@/lib/ml-inference/support-categories";

export const CUSTOMER_SUPPORT_TEXT_DATASET_ID = "ds-support-text";

export interface SupportTextExampleInput {
  id: string;
  label: string;
  text: string;
  expectedCategory: CustomerSupportCategory;
}

export const SUPPORT_TEXT_EXAMPLE_INPUTS: SupportTextExampleInput[] = [
  {
    id: "support-billing-001",
    label: "Payment Issue",
    text: "Hello, I completed a payment of AED 249 yesterday, but my order still shows Payment Pending. Could you please check whether the payment was received?",
    expectedCategory: "Billing Issue",
  },
  {
    id: "support-delivery-002",
    label: "Delivery Issue",
    text: "My order was scheduled for delivery yesterday, but the tracking status has not changed for three days. Can you confirm when it will arrive?",
    expectedCategory: "Delivery Issue",
  },
  {
    id: "support-account-003",
    label: "Account Access",
    text: "I tried resetting my account password several times, but the reset link says it has expired. I still cannot sign in.",
    expectedCategory: "Account Access",
  },
  {
    id: "support-return-004",
    label: "Product Return",
    text: "The package I received had a broken seal and the product inside was damaged. I would like to request a replacement.",
    expectedCategory: "Returns & Damages",
  },
  {
    id: "support-general-005",
    label: "General Inquiry",
    text: "Can I change the shipping address of my order before it is dispatched? Please let me know whether this is possible.",
    expectedCategory: "General Inquiry",
  },
];

export function getSupportTextExampleById(id: string): SupportTextExampleInput | undefined {
  return SUPPORT_TEXT_EXAMPLE_INPUTS.find((row) => row.id === id);
}