"use client";

import SectionCard from "@/components/common/section-card";
import { idsToSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { DEFAULT_SECURITY_GROUPS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { getSubnetsForVpc } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import {
  getRegistryNetworkSecurityGroups,
  getRegistryVcns,
} from "@/components/main/infrastructure/network/lib/vcn-registry";
import { MOCK_ORGANIZATION } from "@/components/main/infrastructure/network/mock/seed";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { deploymentWizardNestedSectionCardClassName } from "@/components/main/ai-models/deployments/create/deployment-wizard-section";
import { DEMO_REGION_ID, DEMO_VCN_ID } from "@/lib/demo-tenancy";
import { ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState, type ReactNode } from "react";

export interface PaasNetworkingValues {
  fqdn: string;
  port: number;
  securityGroupId: string;
  vcnId?: string;
  subnetId?: string;
}

interface PaasSecurityGroup {
  id: string;
  name: string;
  inboundRules: { fromPort?: number; toPort?: number }[];
}

/** NSGs from the IaaS catalog plus any created under Networking in this session. */
export function listPaasSecurityGroups(): PaasSecurityGroup[] {
  const vcnNames = new Map(getRegistryVcns().map((v) => [v.id, v.displayName]));
  const fromVcn = getRegistryNetworkSecurityGroups().map((n) => ({
    id: n.id,
    name: vcnNames.has(n.vcnId) ? `${n.displayName} · ${vcnNames.get(n.vcnId)}` : n.displayName,
    inboundRules: n.rules
      .filter((r) => r.direction === "ingress")
      .map((r) => ({ fromPort: r.fromPort, toPort: r.toPort })),
  }));
  const ids = new Set(DEFAULT_SECURITY_GROUPS.map((c) => c.id));
  return [...DEFAULT_SECURITY_GROUPS, ...fromVcn.filter((n) => !ids.has(n.id))];
}

interface PaasNetworkingFieldsProps {
  fqdn: string;
  port: number;
  securityGroupId: string;
  onFqdnChange: (value: string) => void;
  onPortChange: (value: number) => void;
  onSecurityGroupChange: (value: string) => void;
  sectionTitle?: string;
  id?: string;
  /** When true, show VCN + subnet selectors (IaaS-style) between endpoint fields and advanced NSG. */
  includeVirtualNetwork?: boolean;
  vcnId?: string;
  subnetId?: string;
  onVcnChange?: (value: string) => void;
  onSubnetChange?: (value: string) => void;
  subnetError?: string;
}

function NetworkSubsection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-brand-emphasis">{title}</h3>
        {description ? (
          <p className="mt-1 text-xs text-muted-foreground-sm">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export default function PaasNetworkingFields({
  fqdn,
  port,
  securityGroupId,
  onFqdnChange,
  onPortChange,
  onSecurityGroupChange,
  sectionTitle,
  id,
  includeVirtualNetwork,
  vcnId = "",
  subnetId = "",
  onVcnChange,
  onSubnetChange,
  subnetError,
}: PaasNetworkingFieldsProps) {
  const t = useTranslations("paasJourneys.networking");
  const { vcns } = useNetworkStore();
  const securityGroups = useMemo(() => listPaasSecurityGroups(), []);
  const [advancedOpen, setAdvancedOpen] = useState(Boolean(securityGroupId));

  const regionId = DEMO_REGION_ID;

  const vcnItems = useMemo(
    () =>
      idsToSelectItems(
        vcns
          .filter(
            (v) =>
              v.id === DEMO_VCN_ID &&
              v.organizationId === MOCK_ORGANIZATION.id &&
              v.regionIds.includes(regionId) &&
              v.status === "ACTIVE" &&
              v.lifecycleStatus === "AVAILABLE",
          )
          .map((vpc) => ({ id: vpc.id, label: vpc.displayName ?? vpc.name })),
      ),
    [regionId, vcns],
  );

  const subnetItems = useMemo(() => {
    if (!vcnId) {
      return [];
    }
    return idsToSelectItems(
      getSubnetsForVpc(vcnId, regionId).map((s) => ({
        id: s.id,
        label: s.displayName ?? s.name,
      })),
    );
  }, [regionId, vcnId]);

  useEffect(() => {
    if (!includeVirtualNetwork || !onVcnChange) {
      return;
    }
    if (!vcnId && vcnItems.length > 0) {
      onVcnChange(vcnItems[0].value);
    }
  }, [includeVirtualNetwork, onVcnChange, vcnId, vcnItems]);

  useEffect(() => {
    if (!includeVirtualNetwork || !onSubnetChange || !vcnId) {
      return;
    }
    if (!subnetId && subnetItems.length > 0) {
      onSubnetChange(subnetItems[0].value);
    }
  }, [includeVirtualNetwork, onSubnetChange, subnetId, subnetItems, vcnId]);

  const nsgBlocksPort = useMemo(() => {
    if (!securityGroupId || !port) return false;
    const sg = securityGroups.find((g) => g.id === securityGroupId);
    if (!sg) return false;
    const allows = sg.inboundRules.some((rule) => {
      const from = rule.fromPort ?? 0;
      const to = rule.toPort ?? 65535;
      return port >= from && port <= to;
    });
    return sg.inboundRules.length > 0 && !allows;
  }, [port, securityGroupId, securityGroups]);

  const nsgItems = [
    { value: "none", label: t("none") },
    ...securityGroups.map((g) => ({ value: g.id, label: g.name })),
  ];

  return (
    <div id={id}>
      <SectionCard
        title={sectionTitle ?? t("title")}
        compact
        className={deploymentWizardNestedSectionCardClassName}
      >
        <div className="space-y-6">
          <NetworkSubsection
            title={t("endpointSectionTitle")}
            description={t("endpointSectionDescription")}
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Field className="min-w-0 sm:col-span-2">
                <FieldLabel htmlFor="paas-fqdn">{t("fqdn")}</FieldLabel>
                <Input
                  id="paas-fqdn"
                  value={fqdn}
                  onChange={(e) => onFqdnChange(e.target.value)}
                  placeholder={t("fqdnPlaceholder")}
                />
              </Field>
              <Field className="min-w-0">
                <FieldLabel htmlFor="paas-port">{t("port")}</FieldLabel>
                <Input
                  id="paas-port"
                  type="number"
                  min={1}
                  max={65535}
                  value={port}
                  onChange={(e) => {
                    const next = Math.floor(Number(e.target.value));
                    onPortChange(next >= 1 && next <= 65535 ? next : 443);
                  }}
                />
              </Field>
            </div>
          </NetworkSubsection>

          {includeVirtualNetwork && onVcnChange && onSubnetChange ? (
            <NetworkSubsection
              title={t("virtualNetworkTitle")}
              description={t("virtualNetworkDescription")}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field className="min-w-0">
                  <FieldLabel htmlFor="paas-vcn">{t("vcn")}</FieldLabel>
                  <Select
                    items={vcnItems}
                    value={vcnId || null}
                    onValueChange={(v) => {
                      if (v) {
                        onVcnChange(v);
                        onSubnetChange("");
                      }
                    }}
                  >
                    <SelectTrigger id="paas-vcn" className="w-full">
                      <SelectValue placeholder={t("vcnPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {vcnItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field className="min-w-0">
                  <FieldLabel htmlFor="paas-subnet">{t("subnet")}</FieldLabel>
                  <Select
                    items={subnetItems}
                    value={subnetId || null}
                    onValueChange={(v) => onSubnetChange(v ?? "")}
                    disabled={!vcnId}
                  >
                    <SelectTrigger id="paas-subnet" className="w-full">
                      <SelectValue placeholder={t("subnetPlaceholder")} />
                    </SelectTrigger>
                    <SelectContent>
                      {subnetItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {subnetError ? <FieldError>{subnetError}</FieldError> : null}
                </Field>
              </div>
            </NetworkSubsection>
          ) : null}

          <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
            <CollapsibleTrigger
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-md border border-gray-200 bg-white px-4 py-3 text-start text-sm font-semibold text-gray-800 transition-colors duration-200 hover:border-brand-300 motion-reduce:transition-none dark:border-gray-800 dark:bg-transparent dark:text-white/90 dark:hover:border-brand-500/40",
              )}
            >
              <span>{t("advancedSummary")}</span>
              <ChevronDownIcon
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                  advancedOpen && "rotate-180",
                )}
                aria-hidden
              />
            </CollapsibleTrigger>
            <CollapsibleContent
              panelAnimation="content-stable"
              className="mt-3 space-y-4 rounded-md border border-gray-200 px-4 py-4 dark:border-gray-800"
            >
              <Field className="min-w-0">
                <FieldLabel htmlFor="paas-nsg">{t("securityGroup")}</FieldLabel>
                <Select
                  items={nsgItems}
                  value={securityGroupId || "none"}
                  onValueChange={(v) => onSecurityGroupChange(v === "none" ? "" : (v ?? ""))}
                >
                  <SelectTrigger id="paas-nsg" className="w-full">
                    <SelectValue placeholder={t("securityGroupPlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    {nsgItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </CollapsibleContent>
          </Collapsible>

          {nsgBlocksPort ? (
            <Alert variant="warning">
              <AlertDescription>{t("nsgPortWarning", { port })}</AlertDescription>
            </Alert>
          ) : null}
        </div>
      </SectionCard>
    </div>
  );
}