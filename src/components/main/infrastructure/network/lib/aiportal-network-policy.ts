/**
 * AiPortal §4.4 networking UX modes (demo vs showcase). Logic-only flags for forms and stores.
 */
export type NetworkUxTier = "demo-grade" | "showcase-grade";

function resolveNetworkUxTier(): NetworkUxTier {
  const env =
    process.env.NEXT_PUBLIC_AIPORTAL_NETWORK_UX_TIER ??
    process.env.NEXT_PUBLIC_AIPORTAL_NETWORK_UX_TIER;
  if (env === "demo-grade" || env === "showcase-grade") {
    return env;
  }
  return "showcase-grade";
}

/** Showcase allows local edit of VCN children; demo-grade provisions read-only networking. */
export const AIPORTAL_NETWORK_UX_TIER: NetworkUxTier = resolveNetworkUxTier();

export const AIPORTAL_NETWORKING_TYPE = "virtual-cloud-networking" as const;

/** Early-access: only VCN; fixed at create; not user-selectable. */
export const AIPORTAL_ALLOWED_NETWORKING_TYPES = [AIPORTAL_NETWORKING_TYPE] as const;

export const AIPORTAL_EARLY_ACCESS = true;

/** §4.4 — demo-grade VCN networking fields are populated at provision time and not editable. */
export function isVcnNetworkingReadOnly(): boolean {
  return AIPORTAL_NETWORK_UX_TIER === "demo-grade";
}

/** §4.4.2 — Custom Resolver greyed during early access. */
export function isCustomDnsResolverEnabled(): boolean {
  return !AIPORTAL_EARLY_ACCESS && AIPORTAL_NETWORK_UX_TIER === "showcase-grade";
}

/** §4.4.3 — Public subnet option visible but disabled in early access. */
export function isPublicSubnetOptionEnabled(): boolean {
  return !AIPORTAL_EARLY_ACCESS;
}

/** §4.4 — Showcase can create/edit security lists and NSGs locally. */
export function canEditSecurityLists(): boolean {
  return AIPORTAL_NETWORK_UX_TIER === "showcase-grade";
}

export function canEditNetworkSecurityGroups(): boolean {
  return AIPORTAL_NETWORK_UX_TIER === "showcase-grade";
}

export function canEditRouteTables(): boolean {
  return AIPORTAL_NETWORK_UX_TIER === "showcase-grade";
}

export function canEditSubnets(): boolean {
  return AIPORTAL_NETWORK_UX_TIER === "showcase-grade";
}