/** Demo tenant billing identity (localStorage seed + migration). */
export const DEMO_BILLING_ORGANIZATION_PROFILE = {
  legalBusinessName: "Customer LLC",
  billingEmail: "billing@defitech.ae",
  contactPhone: "+971 4 000 0000",
  country: "United Arab Emirates",
  addressLine1: "Dubai Investment Park 1",
  addressLine2: "",
  city: "Dubai",
  stateEmirate: "Dubai",
  postalCode: "",
  /** UAE-style dummy TRN (13 digits). */
  taxRegistrationNumber: "1002345678901",
} as const;

export function formatBillingAddress(profile: {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateEmirate: string;
  postalCode?: string;
  country: string;
}): string {
  return [
    profile.addressLine1,
    profile.addressLine2?.trim(),
    [profile.city, profile.stateEmirate].filter(Boolean).join(", "),
    profile.postalCode?.trim(),
    profile.country,
  ]
    .filter((part) => part && part.length > 0)
    .join("\n");
}

/** Historical billing seeds — pattern match only (no legacy brand strings in source). */
const LEGACY_BILLING_EMAIL_PATTERN = /^billing@defitech\.(example|net)$/i;

function isLegacyLegalBusinessName(name: string): boolean {
  return /defi/i.test(name);
}

export function shouldRefreshDemoBillingProfile(profile: {
  billingEmail: string;
  legalBusinessName: string;
}): boolean {
  return (
    LEGACY_BILLING_EMAIL_PATTERN.test(profile.billingEmail.trim()) ||
    isLegacyLegalBusinessName(profile.legalBusinessName.trim())
  );
}