"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  EMPTY_NETWORK_RESOURCES,
  MOCK_ORGANIZATION,
  SEED_DHCP_OPTIONS,
  SEED_GATEWAYS,
  SEED_NETWORK_SECURITY_GROUPS,
  SEED_ROUTE_TABLES,
  SEED_SECURITY_LISTS,
  SEED_SUBNETS,
  SEED_VCNS,
} from "../mock/seed";
import { VCN_PROVISIONING_STAGES } from "../mock/types";
import type {
  DhcpOptionsRecord,
  GatewayRecord,
  NetworkSecurityGroupRecord,
  ProvisioningDemoPace,
  RouteTableRecord,
  SecurityListRecord,
  SecurityListRule,
  SubnetRecord,
  VcnProvisioningState,
  VcnRecord,
} from "../mock/types";
import { resolveProvisioningStageMs } from "@/lib/provisioning-demo-timing";
import {
  NETWORK_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/persistence";
import type { VcnCreateFormValues } from "../lib/schema";
import {
  canEditNetworkSecurityGroups,
  canEditRouteTables,
  canEditSecurityLists,
  isPublicSubnetOptionEnabled,
} from "../lib/aiportal-network-policy";
import {
  isCidrWithinVcnSpace,
  normalizeVcnRecord,
} from "../lib/vcn-cidr";
import { migrateLegacyDnsDomain } from "../lib/validate-cidr";
import { buildProvisionedVcnBundle } from "../lib/provision-vcn-resources";
import {
  buildDemoDnsDomain,
  cidrOverlapsExisting,
  isValidIpv4Cidr,
  suggestDnsLabelFromName,
} from "../lib/validate-cidr";
import { setNetworkRegistrySnapshot } from "../lib/vcn-registry";

type PersistedNetwork = {
  vcns: VcnRecord[];
  subnets: SubnetRecord[];
  dhcpOptions: DhcpOptionsRecord[];
  routeTables: RouteTableRecord[];
  securityLists: SecurityListRecord[];
  networkSecurityGroups: NetworkSecurityGroupRecord[];
  gateways: GatewayRecord[];
};

function normalizeRegionId(regionId: string): string {
  return regionId === "du-dso-dubai" ? "aiportal-dso-dubai" : regionId;
}

function migrateVcnBranding(v: VcnRecord): VcnRecord {
  const regionIds = v.regionIds.map(normalizeRegionId);
  const dnsDomainName = migrateLegacyDnsDomain(v.dnsDomainName);
  let next = v;
  if (regionIds.some((id, i) => id !== v.regionIds[i])) {
    next = { ...next, regionIds };
  }
  if (dnsDomainName !== v.dnsDomainName) {
    next = { ...next, dnsDomainName };
  }
  return next;
}

function loadPersisted(): PersistedNetwork {
  const vcnsRaw = readJsonStorage<VcnRecord[]>(NETWORK_STORAGE_KEYS.vcns, SEED_VCNS);
  const vcns = vcnsRaw
    .map((v) => normalizeVcnRecord(v as VcnRecord & { cidr?: string }))
    .map(migrateVcnBranding);
  const subnetsRaw = readJsonStorage<SubnetRecord[]>(NETWORK_STORAGE_KEYS.subnets, SEED_SUBNETS);
  const subnets = subnetsRaw.map((s) => ({
    ...s,
    regionId: normalizeRegionId(s.regionId),
    securityListId: s.securityListId ?? `seclist-${s.vcnId}-deny`,
    routeTableId: s.routeTableId ?? `rt-${s.vcnId}-default`,
    isPublic: s.isPublic ?? false,
    dnsResolutionEnabled: s.dnsResolutionEnabled ?? true,
  }));
  const result = {
    vcns: vcns.map((v) => ({
      ...v,
      networkingType: v.networkingType ?? "virtual-cloud-networking",
      dhcpOptionsId: v.dhcpOptionsId ?? `dhcp-${v.id}`,
    })),
    subnets,
    dhcpOptions: readJsonStorage(NETWORK_STORAGE_KEYS.dhcpOptions, SEED_DHCP_OPTIONS),
    routeTables: readJsonStorage(NETWORK_STORAGE_KEYS.routeTables, SEED_ROUTE_TABLES),
    securityLists: readJsonStorage(NETWORK_STORAGE_KEYS.securityLists, SEED_SECURITY_LISTS),
    networkSecurityGroups: readJsonStorage(
      NETWORK_STORAGE_KEYS.networkSecurityGroups,
      SEED_NETWORK_SECURITY_GROUPS,
    ),
    gateways: readJsonStorage(NETWORK_STORAGE_KEYS.gateways, SEED_GATEWAYS),
  };

  return result;
}

function persistAll(data: PersistedNetwork) {
  writeJsonStorage(NETWORK_STORAGE_KEYS.vcns, data.vcns);
  writeJsonStorage(NETWORK_STORAGE_KEYS.subnets, data.subnets);
  writeJsonStorage(NETWORK_STORAGE_KEYS.dhcpOptions, data.dhcpOptions);
  writeJsonStorage(NETWORK_STORAGE_KEYS.routeTables, data.routeTables);
  writeJsonStorage(NETWORK_STORAGE_KEYS.securityLists, data.securityLists);
  writeJsonStorage(NETWORK_STORAGE_KEYS.networkSecurityGroups, data.networkSecurityGroups);
  writeJsonStorage(NETWORK_STORAGE_KEYS.gateways, data.gateways);
  setNetworkRegistrySnapshot(data);
}

export type CreateVcnResult =
  | { ok: true; record: VcnRecord }
  | { ok: false; error: "nameTaken" | "invalidCidr" | "cidrOverlap" };

export type CreateSubnetInput = {
  vcnId: string;
  name: string;
  displayName: string;
  regionId: string;
  cidr: string;
  securityListId: string;
  routeTableId: string;
  isPublic?: boolean;
  dnsResolutionEnabled?: boolean;
};

export type CreateSubnetResult =
  | { ok: true; record: SubnetRecord }
  | {
      ok: false;
      error: "invalidCidr" | "cidrNotInVcn" | "cidrOverlap" | "publicNotAllowed" | "missingSecurityList";
    };

export type MutateSecurityResourceResult =
  | { ok: true }
  | { ok: false; error: "readOnly" | "notFound" };

interface NetworkStoreValue {
  hydrated: boolean;
  vcns: VcnRecord[];
  subnets: SubnetRecord[];
  dhcpOptions: DhcpOptionsRecord[];
  routeTables: RouteTableRecord[];
  securityLists: SecurityListRecord[];
  networkSecurityGroups: NetworkSecurityGroupRecord[];
  gateways: GatewayRecord[];
  getVcn: (id: string) => VcnRecord | undefined;
  getDhcpForVcn: (vcnId: string) => DhcpOptionsRecord | undefined;
  listSubnetsForVcn: (vcnId: string, regionId: string) => SubnetRecord[];
  listRouteTablesForVcn: (vcnId: string) => RouteTableRecord[];
  listSecurityListsForVcn: (vcnId: string) => SecurityListRecord[];
  listNsgsForVcn: (vcnId: string) => NetworkSecurityGroupRecord[];
  listGatewaysForVcn: (vcnId: string) => GatewayRecord[];
  createVcn: (
    form: VcnCreateFormValues,
    options?: { provisioningPace?: ProvisioningDemoPace },
  ) => CreateVcnResult;
  setVcnProvisioningState: (vcnId: string, state: VcnProvisioningState) => void;
  updateVcnRecord: (
    vcnId: string,
    patch: Partial<Pick<VcnRecord, "lifecycleStatus" | "provisioning">>,
  ) => void;
  createSubnet: (input: CreateSubnetInput) => CreateSubnetResult;
  upsertSecurityList: (
    vcnId: string,
    listId: string | null,
    patch: Pick<SecurityListRecord, "name" | "displayName" | "rules">,
  ) => MutateSecurityResourceResult & { record?: SecurityListRecord };
  upsertNetworkSecurityGroup: (
    vcnId: string,
    nsgId: string | null,
    patch: Pick<NetworkSecurityGroupRecord, "name" | "displayName" | "rules">,
  ) => MutateSecurityResourceResult & { record?: NetworkSecurityGroupRecord };
  upsertRouteTable: (
    vcnId: string,
    routeTableId: string | null,
    patch: Pick<RouteTableRecord, "name" | "displayName" | "routes">,
  ) => MutateSecurityResourceResult & { record?: RouteTableRecord };
  updateDhcpOptions: (
    vcnId: string,
    patch: Pick<DhcpOptionsRecord, "searchDomainType" | "customSearchDomain">,
  ) => MutateSecurityResourceResult;
  refreshFromStorage: () => void;
}

const Ctx = createContext<NetworkStoreValue | null>(null);

const initial = EMPTY_NETWORK_RESOURCES;

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedNetwork>(initial);
  const [hydrated, setHydrated] = useState(false);

  const apply = useCallback((data: PersistedNetwork) => {
    setState(data);
    setNetworkRegistrySnapshot(data);
  }, []);

  useEffect(() => {
    apply(loadPersisted());
    setHydrated(true);
    const onReset = () => {
      apply(loadPersisted());
    };
    window.addEventListener("portal-demo-storage-reset", onReset);
    return () => window.removeEventListener("portal-demo-storage-reset", onReset);
  }, [apply]);

  const refreshFromStorage = useCallback(() => {
    apply(loadPersisted());
  }, [apply]);

  const save = useCallback(
    (next: PersistedNetwork) => {
      apply(next);
      persistAll(next);
    },
    [apply],
  );

  const getVcn = useCallback((id: string) => state.vcns.find((v) => v.id === id), [state.vcns]);

  const getDhcpForVcn = useCallback(
    (vcnId: string) => state.dhcpOptions.find((d) => d.vcnId === vcnId),
    [state.dhcpOptions],
  );

  const listSubnetsForVcn = useCallback(
    (targetVcnId: string, regionId: string) =>
      state.subnets.filter(
        (s) => s.vcnId === targetVcnId && s.regionId === regionId && s.status === "AVAILABLE",
      ),
    [state.subnets],
  );

  const listRouteTablesForVcn = useCallback(
    (vcnId: string) => state.routeTables.filter((r) => r.vcnId === vcnId),
    [state.routeTables],
  );

  const listSecurityListsForVcn = useCallback(
    (vcnId: string) => state.securityLists.filter((s) => s.vcnId === vcnId),
    [state.securityLists],
  );

  const listNsgsForVcn = useCallback(
    (vcnId: string) => state.networkSecurityGroups.filter((n) => n.vcnId === vcnId),
    [state.networkSecurityGroups],
  );

  const listGatewaysForVcn = useCallback(
    (vcnId: string) => state.gateways.filter((g) => g.vcnId === vcnId),
    [state.gateways],
  );

  const updateVcnRecord = useCallback(
    (
      vcnId: string,
      patch: Partial<Pick<VcnRecord, "lifecycleStatus" | "provisioning">>,
    ) => {
      const nextVcns = state.vcns.map((v) => (v.id === vcnId ? { ...v, ...patch } : v));
      save({ ...state, vcns: nextVcns });
    },
    [save, state],
  );

  const setVcnProvisioningState = useCallback(
    (vcnId: string, provisioning: VcnProvisioningState) => {
      updateVcnRecord(vcnId, { provisioning });
    },
    [updateVcnRecord],
  );

  const createVcn = useCallback(
    (
      form: VcnCreateFormValues,
      options?: { provisioningPace?: ProvisioningDemoPace },
    ): CreateVcnResult => {
      const trimmedName = form.name.trim();
      const cidrBlocks = form.ipv4CidrBlocks.map((b) => b.trim()).filter(Boolean);
      if (cidrBlocks.length === 0 || cidrBlocks.some((b) => !isValidIpv4Cidr(b))) {
        return { ok: false, error: "invalidCidr" };
      }
      for (let i = 0; i < cidrBlocks.length; i += 1) {
        const others = cidrBlocks.filter((_, j) => j !== i);
        if (cidrOverlapsExisting(cidrBlocks[i], others)) {
          return { ok: false, error: "invalidCidr" };
        }
      }
      if (
        state.vcns.some((v) => v.name === trimmedName && v.compartmentId === form.compartmentId)
      ) {
        return { ok: false, error: "nameTaken" };
      }

      const label =
        form.dnsLabel?.trim() || suggestDnsLabelFromName(form.displayName || trimmedName);
      const dnsDomain = form.dnsHostnamesEnabled
        ? buildDemoDnsDomain(label, form.regionId)
        : undefined;

      const vcnId = `vcn-${Date.now().toString(36)}`;
      const bundle = buildProvisionedVcnBundle(form, {
        organizationId: MOCK_ORGANIZATION.id,
        vcnId,
        dnsDomain,
        dnsLabel: form.dnsHostnamesEnabled ? label : undefined,
        cidrBlocks,
      });

      const pace = options?.provisioningPace ?? "standard";
      const startedAt = new Date().toISOString();
      const provisioning: VcnProvisioningState = {
        stageIndex: 0,
        failed: false,
        startedAt,
        stageMs: resolveProvisioningStageMs(pace, VCN_PROVISIONING_STAGES.length),
        demoPace: pace,
      };
      const vcnRecord: VcnRecord = {
        ...bundle.vcn,
        lifecycleStatus: "PROVISIONING",
        provisioning,
      };

      writeJsonStorage(
        `${NETWORK_STORAGE_KEYS.provisioningPrefix}${vcnId}`,
        provisioning,
      );

      save({
        vcns: [...state.vcns, vcnRecord],
        subnets: [...state.subnets, ...bundle.subnets],
        dhcpOptions: [...state.dhcpOptions, bundle.dhcpOptions],
        routeTables: [...state.routeTables, ...bundle.routeTables],
        securityLists: [...state.securityLists, ...bundle.securityLists],
        networkSecurityGroups: [
          ...state.networkSecurityGroups,
          ...bundle.networkSecurityGroups,
        ],
        gateways: [...state.gateways, ...bundle.gateways],
      });
      return { ok: true, record: vcnRecord };
    },
    [save, state],
  );

  const createSubnet = useCallback(
    (input: CreateSubnetInput): CreateSubnetResult => {
      const vcn = state.vcns.find((v) => v.id === input.vcnId);
      if (!vcn) {
        return { ok: false, error: "invalidCidr" };
      }
      if (input.isPublic && !isPublicSubnetOptionEnabled()) {
        return { ok: false, error: "publicNotAllowed" };
      }
      const cidr = input.cidr.trim();
      if (!isValidIpv4Cidr(cidr) || !isCidrWithinVcnSpace(cidr, vcn.cidrBlocks)) {
        return { ok: false, error: "cidrNotInVcn" };
      }
      const siblingCidrs = state.subnets
        .filter((s) => s.vcnId === input.vcnId)
        .map((s) => s.cidr);
      if (cidrOverlapsExisting(cidr, siblingCidrs)) {
        return { ok: false, error: "cidrOverlap" };
      }
      if (!state.securityLists.some((sl) => sl.id === input.securityListId && sl.vcnId === vcn.id)) {
        return { ok: false, error: "missingSecurityList" };
      }

      const prefix = Number(cidr.split("/")[1] ?? 24);
      const record: SubnetRecord = {
        id: `subnet-${Date.now().toString(36)}`,
        vcnId: input.vcnId,
        name: input.name.trim(),
        displayName: input.displayName.trim() || input.name.trim(),
        regionId: input.regionId,
        cidr,
        availabilityZone: `${input.regionId}-a`,
        availableAddressCount: Math.max(0, 2 ** (32 - prefix) - 5),
        status: "AVAILABLE",
        securityListId: input.securityListId,
        routeTableId: input.routeTableId,
        isPublic: Boolean(input.isPublic),
        dnsResolutionEnabled: input.dnsResolutionEnabled ?? true,
      };
      save({ ...state, subnets: [...state.subnets, record] });
      return { ok: true, record };
    },
    [save, state],
  );

  const upsertSecurityList = useCallback(
    (
      vcnId: string,
      listId: string | null,
      patch: Pick<SecurityListRecord, "name" | "displayName" | "rules">,
    ) => {
      if (!canEditSecurityLists()) {
        return { ok: false as const, error: "readOnly" as const };
      }
      const now = new Date().toISOString();
      if (listId) {
        const existing = state.securityLists.find((s) => s.id === listId && s.vcnId === vcnId);
        if (!existing) {
          return { ok: false as const, error: "notFound" as const };
        }
        const next = state.securityLists.map((s) =>
          s.id === listId
            ? {
                ...s,
                ...patch,
                rules: patch.rules as SecurityListRule[],
                updatedAt: now,
              }
            : s,
        );
        const record = next.find((s) => s.id === listId)!;
        save({ ...state, securityLists: next });
        return { ok: true as const, record };
      }
      const record: SecurityListRecord = {
        id: `seclist-${Date.now().toString(36)}`,
        vcnId,
        name: patch.name,
        displayName: patch.displayName,
        rules: patch.rules,
        createdAt: now,
        updatedAt: now,
      };
      save({ ...state, securityLists: [...state.securityLists, record] });
      return { ok: true as const, record };
    },
    [save, state],
  );

  const upsertNetworkSecurityGroup = useCallback(
    (
      vcnId: string,
      nsgId: string | null,
      patch: Pick<NetworkSecurityGroupRecord, "name" | "displayName" | "rules">,
    ) => {
      if (!canEditNetworkSecurityGroups()) {
        return { ok: false as const, error: "readOnly" as const };
      }
      const now = new Date().toISOString();
      if (nsgId) {
        const existing = state.networkSecurityGroups.find((n) => n.id === nsgId && n.vcnId === vcnId);
        if (!existing) {
          return { ok: false as const, error: "notFound" as const };
        }
        const next = state.networkSecurityGroups.map((n) =>
          n.id === nsgId ? { ...n, ...patch, updatedAt: now } : n,
        );
        const record = next.find((n) => n.id === nsgId)!;
        save({ ...state, networkSecurityGroups: next });
        return { ok: true as const, record };
      }
      const record: NetworkSecurityGroupRecord = {
        id: `nsg-${Date.now().toString(36)}`,
        vcnId,
        name: patch.name,
        displayName: patch.displayName,
        rules: patch.rules,
        createdAt: now,
        updatedAt: now,
      };
      save({ ...state, networkSecurityGroups: [...state.networkSecurityGroups, record] });
      return { ok: true as const, record };
    },
    [save, state],
  );

  const upsertRouteTable = useCallback(
    (
      vcnId: string,
      routeTableId: string | null,
      patch: Pick<RouteTableRecord, "name" | "displayName" | "routes">,
    ) => {
      if (!canEditRouteTables()) {
        return { ok: false as const, error: "readOnly" as const };
      }
      const sanitizedRoutes = patch.routes.map((route) => ({
        ...route,
        targetType:
          route.targetType === "dynamic" ? ("gateway" as const) : route.targetType,
      }));
      const now = new Date().toISOString();
      if (routeTableId) {
        const existing = state.routeTables.find(
          (r) => r.id === routeTableId && r.vcnId === vcnId,
        );
        if (!existing) {
          return { ok: false as const, error: "notFound" as const };
        }
        const next = state.routeTables.map((r) =>
          r.id === routeTableId
            ? {
                ...r,
                ...patch,
                routes: sanitizedRoutes,
                updatedAt: now,
              }
            : r,
        );
        const record = next.find((r) => r.id === routeTableId)!;
        save({ ...state, routeTables: next });
        return { ok: true as const, record };
      }
      const record: RouteTableRecord = {
        id: `rt-${Date.now().toString(36)}`,
        vcnId,
        name: patch.name,
        displayName: patch.displayName,
        routes: sanitizedRoutes,
        createdAt: now,
        updatedAt: now,
      };
      save({ ...state, routeTables: [...state.routeTables, record] });
      return { ok: true as const, record };
    },
    [save, state],
  );

  const updateDhcpOptions = useCallback(
    (
      vcnId: string,
      patch: Pick<DhcpOptionsRecord, "searchDomainType" | "customSearchDomain">,
    ) => {
      const dhcp = state.dhcpOptions.find((d) => d.vcnId === vcnId);
      if (!dhcp) {
        return { ok: false as const, error: "notFound" as const };
      }
      if (dhcp.readOnly) {
        return { ok: false as const, error: "readOnly" as const };
      }
      const next = state.dhcpOptions.map((d) =>
        d.vcnId === vcnId ? { ...d, ...patch } : d,
      );
      save({ ...state, dhcpOptions: next });
      return { ok: true as const };
    },
    [save, state],
  );

  const value = useMemo(
    () => ({
      hydrated,
      ...state,
      getVcn,
      getDhcpForVcn,
      listSubnetsForVcn,
      listRouteTablesForVcn,
      listSecurityListsForVcn,
      listNsgsForVcn,
      listGatewaysForVcn,
      createVcn,
      setVcnProvisioningState,
      updateVcnRecord,
      createSubnet,
      upsertSecurityList,
      upsertNetworkSecurityGroup,
      upsertRouteTable,
      updateDhcpOptions,
      refreshFromStorage,
    }),
    [
      createSubnet,
      createVcn,
      setVcnProvisioningState,
      updateVcnRecord,
      getDhcpForVcn,
      getVcn,
      hydrated,
      listGatewaysForVcn,
      listNsgsForVcn,
      listRouteTablesForVcn,
      listSecurityListsForVcn,
      listSubnetsForVcn,
      refreshFromStorage,
      state,
      updateDhcpOptions,
      upsertNetworkSecurityGroup,
      upsertRouteTable,
      upsertSecurityList,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNetworkStore() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    throw new Error("useNetworkStore must be used within NetworkProvider");
  }
  return ctx;
}