import { z } from "zod";
import type { DnsSearchDomainType } from "../mock/types";
import { cidrOverlapsExisting, isValidIpv4Cidr } from "./validate-cidr";

export const VCN_WIZARD_STEPS = ["basic", "cidr", "dns", "review"] as const;
export type VcnWizardStepId = (typeof VCN_WIZARD_STEPS)[number];

const tagSchema = z.object({
  namespace: z.string().optional(),
  key: z.string().min(1),
  value: z.string(),
});

export const vcnCreateFormSchema = z
  .object({
    displayName: z.string().min(1).max(255),
    name: z
      .string()
      .min(1)
      .max(63)
      .regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/),
    compartmentId: z.string().min(1),
    regionId: z.string().min(1),
    ipv4CidrBlocks: z.array(z.string()).min(1),
    dnsHostnamesEnabled: z.boolean(),
    dnsLabel: z.string().optional(),
    dnsSearchDomainType: z.enum(["subnet", "vcn", "custom"]),
    customDnsSearchDomain: z.string().max(253).optional().or(z.literal("")),
    tags: z.array(tagSchema),
    termsAccepted: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const blocks = data.ipv4CidrBlocks.map((b) => b.trim()).filter(Boolean);
    if (blocks.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "invalidCidr",
        path: ["ipv4CidrBlocks", 0],
      });
      return;
    }
    blocks.forEach((block, index) => {
      if (!isValidIpv4Cidr(block)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "invalidCidr",
          path: ["ipv4CidrBlocks", index],
        });
      }
    });
    for (let i = 0; i < blocks.length; i += 1) {
      const others = blocks.filter((_, j) => j !== i);
      if (cidrOverlapsExisting(blocks[i], others)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "cidrOverlapInternal",
          path: ["ipv4CidrBlocks", i],
        });
      }
    }
  });

export type VcnCreateFormValues = z.infer<typeof vcnCreateFormSchema>;

export function buildDefaultVcnCreateValues(compartmentId: string): VcnCreateFormValues {
  return {
    displayName: "AI Training Network",
    name: "vcn-prod-01",
    compartmentId,
    regionId: "aiportal-dso-dubai",
    ipv4CidrBlocks: ["10.50.0.0/16"],
    dnsHostnamesEnabled: true,
    dnsLabel: "aitraining",
    dnsSearchDomainType: "vcn" satisfies DnsSearchDomainType,
    customDnsSearchDomain: "",
    tags: [
      {
        namespace: "platform",
        key: "environment",
        value: "demo",
      },
    ],
    termsAccepted: false,
  };
}

/** Migrate legacy single-CIDR draft payloads. */
export function coerceVcnCreateFormValues(
  partial: Partial<VcnCreateFormValues> & { ipv4Cidr?: string },
): Partial<VcnCreateFormValues> {
  const withTerms = (values: Partial<VcnCreateFormValues>): Partial<VcnCreateFormValues> => ({
    ...values,
    termsAccepted: values.termsAccepted ?? false,
  });

  if (partial.ipv4CidrBlocks?.length) {
    const { ipv4Cidr: _legacy, ...rest } = partial;
    return withTerms(rest);
  }
  if (partial.ipv4Cidr?.trim()) {
    const { ipv4Cidr, ...rest } = partial;
    return withTerms({ ...rest, ipv4CidrBlocks: [ipv4Cidr.trim()] });
  }
  return withTerms(partial);
}