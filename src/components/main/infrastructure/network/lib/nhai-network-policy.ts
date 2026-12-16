/**
 * NHAI §4.4 networking UX modes (demo vs showcase). Logic-only flags for forms and stores.
 *
 * | Tier          | VCN create | Subnets / SL / NSG / routes |
 * |---------------|------------|-----------------------------|
 * | showcase-grade| Yes        | Editable locally            |
 * | demo-grade    | Limited    | Read-only after provision   |
 *
 * Early access (`NHAI_EARLY_ACCESS`): Custom DNS resolver and public subnets greyed out.
 */
export type NetworkUxTier = "demo-grade" | "showcase-grade";

function resolveNetworkUxTier(): NetworkUxTier {
  const env = process.env.NEXT_PUBLIC_NHAI_NETWORK_UX_TIER;
  if (env === "demo-grade" || env === "showcase-grade") {
    return env;
  }
  return "showcase-grade";
}

/** Showcase allows local edit of VCN children; demo-grade provisions read-only networking. */
export const NHAI_NETWORK_UX_TIER: NetworkUxTier = resolveNetworkUxTier();

export const NHAI_NETWORKING_TYPE = "virtual-cloud-networking" as const;

/** Early-access: only VCN; fixed at create; not user-selectable. */
export const NHAI_ALLOWED_NETWORKING_TYPES = [NHAI_NETWORKING_TYPE] as const;

export const NHAI_EARLY_ACCESS = true;

/** §4.4 — demo-grade VCN networking fields are populated at provision time and not editable. */
export function isVcnNetworkingReadOnly(): boolean {
  return NHAI_NETWORK_UX_TIER === "demo-grade";
}

/** §4.4.2 — Custom Resolver greyed during early access. */
export function isCustomDnsResolverEnabled(): boolean {
  return !NHAI_EARLY_ACCESS && NHAI_NETWORK_UX_TIER === "showcase-grade";
}

/** §4.4.3 — Public subnet option visible but disabled in early access. */
export function isPublicSubnetOptionEnabled(): boolean {
  return !NHAI_EARLY_ACCESS;
}

/** §4.4 — Showcase can create/edit security lists and NSGs locally. */
export function canEditSecurityLists(): boolean {
  return NHAI_NETWORK_UX_TIER === "showcase-grade";
}

export function canEditNetworkSecurityGroups(): boolean {
  return NHAI_NETWORK_UX_TIER === "showcase-grade";
}

export function canEditRouteTables(): boolean {
  return NHAI_NETWORK_UX_TIER === "showcase-grade";
}

export function canEditSubnets(): boolean {
  return NHAI_NETWORK_UX_TIER === "showcase-grade";
}