import type { VcnRecord } from "../mock/types";
import { isCidrWithinParent } from "./validate-cidr";

/** Primary block used for summaries and default subnet sizing. */
export function getPrimaryVcnCidr(vcn: Pick<VcnRecord, "cidrBlocks">): string {
  return vcn.cidrBlocks[0] ?? "";
}

export function formatVcnCidrDisplay(vcn: Pick<VcnRecord, "cidrBlocks">): string {
  return vcn.cidrBlocks.join(", ");
}

export function flattenVcnsCidrBlocks(vcns: readonly Pick<VcnRecord, "cidrBlocks">[]): string[] {
  return vcns.flatMap((v) => v.cidrBlocks);
}

export function isCidrWithinVcnSpace(child: string, vcnBlocks: readonly string[]): boolean {
  return vcnBlocks.some((parent) => isCidrWithinParent(child, parent));
}

type LegacyVcn = VcnRecord & { cidr?: string };

export function normalizeVcnRecord(raw: LegacyVcn): VcnRecord {
  const cidrBlocks =
    raw.cidrBlocks?.length > 0
      ? raw.cidrBlocks
      : raw.cidr
        ? [raw.cidr]
        : ["10.0.0.0/16"];
  const { cidr: _omit, ...rest } = raw;
  return { ...rest, cidrBlocks };
}