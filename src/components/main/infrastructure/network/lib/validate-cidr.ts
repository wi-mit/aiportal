const IPV4_CIDR =
  /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\/(?:[0-9]|[1-2]\d|3[0-2])$/;

export function isValidIpv4Cidr(value: string): boolean {
  return IPV4_CIDR.test(value.trim());
}

function parseCidr(cidr: string): { base: number[]; prefix: number } | null {
  const trimmed = cidr.trim();
  if (!isValidIpv4Cidr(trimmed)) {
    return null;
  }
  const [ip, prefixStr] = trimmed.split("/");
  const prefix = Number(prefixStr);
  const base = ip.split(".").map((o) => Number(o));
  return { base, prefix };
}

function cidrOverlaps(a: string, b: string): boolean {
  const pa = parseCidr(a);
  const pb = parseCidr(b);
  if (!pa || !pb) {
    return false;
  }
  const minPrefix = Math.min(pa.prefix, pb.prefix);
  const shift = 32 - minPrefix;
  const toInt = (octets: number[]) =>
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  const na = toInt(pa.base) >>> shift;
  const nb = toInt(pb.base) >>> shift;
  return na === nb;
}

export function cidrOverlapsExisting(cidr: string, existing: readonly string[]): boolean {
  return existing.some((other) => cidrOverlaps(cidr, other));
}

export function suggestDefaultSubnetCidr(vcnCidr: string): string | null {
  const parsed = parseCidr(vcnCidr);
  if (!parsed || parsed.prefix > 24) {
    return null;
  }
  const [a, b, c, d] = parsed.base;
  if (parsed.prefix <= 16) {
    return `${a}.${b}.1.0/24`;
  }
  if (parsed.prefix <= 24) {
    return `${a}.${b}.${c}.0/24`;
  }
  return `${a}.${b}.${c}.${d}/28`;
}

export function suggestDnsLabelFromName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 15);
  return slug || "vcn";
}

const REGION_DNS_SLUG: Record<string, string> = {
  "aiportal-dso-dubai": "aiportaldso",
  "du-dso-dubai": "aiportaldso",
  "uae-north-1": "aiportaldso",
  "uae-central-1": "aiportaldso",
  "uae-south-1": "aiportaldso",
};

export function regionIdToDnsSlug(regionId: string): string {
  const normalized =
    regionId === "du-dso-dubai" ? "aiportal-dso-dubai" : regionId.trim();
  if (REGION_DNS_SLUG[normalized]) {
    return REGION_DNS_SLUG[normalized];
  }
  return normalized.replace(/[^a-z0-9]/gi, "").slice(0, 12) || "region";
}

export function buildDemoDnsDomain(dnsLabel: string, regionId: string): string {
  const regionSlug = regionIdToDnsSlug(regionId);
  return `${dnsLabel}.${regionSlug}.oraclevcn.com`;
}

/** Rewrite legacy du-era DNS domains in persisted VCN rows. */
export function migrateLegacyDnsDomain(domain: string | undefined): string | undefined {
  if (!domain) {
    return domain;
  }
  return domain
    .replace(/\.dudsodubai\./gi, ".aiportaldso.")
    .replace(/\.dudso\./gi, ".aiportaldso.");
}

/** True when `child` is the same as or a subset of `parent` VCN CIDR (§4.4.1 / §4.4.3). */
export function isCidrWithinParent(child: string, parent: string): boolean {
  const pc = parseCidr(parent);
  const cc = parseCidr(child);
  if (!pc || !cc) {
    return false;
  }
  if (cc.prefix < pc.prefix) {
    return false;
  }
  const shift = 32 - pc.prefix;
  const toInt = (octets: number[]) =>
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
  return (toInt(cc.base) >>> shift) === (toInt(pc.base) >>> shift);
}

export function estimateAvailableIps(subnetPrefix: number): number {
  if (subnetPrefix < 0 || subnetPrefix > 32) {
    return 0;
  }
  const total = 2 ** (32 - subnetPrefix);
  return Math.max(0, total - 5);
}