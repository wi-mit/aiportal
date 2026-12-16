"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useNetworkStore } from "../../hooks/use-network-store";
import {
  canEditSubnets,
  isPublicSubnetOptionEnabled,
} from "../../lib/aiportal-network-policy";
import type {
  RouteTableRecord,
  SecurityListRecord,
  VcnRecord,
} from "../../mock/types";
import { isValidIpv4Cidr } from "../../lib/validate-cidr";
import {
  networkDetailFormGridClass,
  networkDetailWideSheetClass,
} from "../../shared/network-detail-sheet-classes";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export default function SubnetCreateSheet({
  open,
  onOpenChange,
  vcn,
  regionId,
  securityLists,
  routeTables,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vcn: VcnRecord;
  regionId: string;
  securityLists: SecurityListRecord[];
  routeTables: RouteTableRecord[];
}) {
  const t = useTranslations("network.details.subnetCreate");
  const { createSubnet } = useNetworkStore();
  const defaultSl =
    securityLists.find((s) => s.isDefault)?.id ?? securityLists[0]?.id ?? "";
  const defaultRt =
    routeTables.find((r) => r.isDefault)?.id ?? routeTables[0]?.id ?? "";

  const [displayName, setDisplayName] = useState("");
  const [name, setName] = useState("");
  const [cidr, setCidr] = useState("");
  const [securityListId, setSecurityListId] = useState(defaultSl);
  const [routeTableId, setRouteTableId] = useState(defaultRt);
  const [isPublic, setIsPublic] = useState(false);
  const [dnsResolution, setDnsResolution] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSecurityListId(defaultSl);
      setRouteTableId(defaultRt);
      setError(null);
    }
  }, [open, defaultRt, defaultSl]);

  if (!canEditSubnets()) {
    return null;
  }

  const slItems = securityLists.map((s) => ({
    value: s.id,
    label: s.displayName,
  }));
  const rtItems = routeTables.map((r) => ({
    value: r.id,
    label: r.displayName,
  }));

  const onSubmit = () => {
    setError(null);
    if (!name.trim() || !displayName.trim()) {
      setError(t("errors.required"));
      return;
    }
    if (!isValidIpv4Cidr(cidr)) {
      setError(t("errors.invalidCidr"));
      return;
    }
    const result = createSubnet({
      vcnId: vcn.id,
      name: name.trim(),
      displayName: displayName.trim(),
      regionId,
      cidr: cidr.trim(),
      securityListId,
      routeTableId,
      isPublic: isPublicSubnetOptionEnabled() ? isPublic : false,
      dnsResolutionEnabled: dnsResolution,
    });
    if (!result.ok) {
      setError(t(`errors.${result.error}`));
      return;
    }
    onOpenChange(false);
    setDisplayName("");
    setName("");
    setCidr("");
    setIsPublic(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className={networkDetailWideSheetClass}>
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>{t("subtitle")}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 py-4">
          <div className={networkDetailFormGridClass}>
            <Field>
              <FieldLabel>{t("displayName")}</FieldLabel>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>{t("technicalName")}</FieldLabel>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel>{t("cidr")}</FieldLabel>
              <Input
                value={cidr}
                onChange={(e) => setCidr(e.target.value)}
                placeholder={t("cidrPlaceholder")}
              />
              <p className="mt-1 text-xs text-muted-foreground-xs">{t("cidrHint")}</p>
            </Field>
          </div>

          <div className="custom-scrollbar overflow-x-auto">
            <div className={`${networkDetailFormGridClass} min-w-[32rem]`}>
              <Field>
                <FieldLabel>{t("securityList")}</FieldLabel>
                <Select
                  items={slItems}
                  value={securityListId}
                  onValueChange={(v) => v && setSecurityListId(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {slItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-1 text-xs text-muted-foreground-xs">{t("defaultDenyHint")}</p>
              </Field>
              <Field>
                <FieldLabel>{t("routeTable")}</FieldLabel>
                <Select
                  items={rtItems}
                  value={routeTableId}
                  onValueChange={(v) => v && setRouteTableId(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rtItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </div>

          <div className={networkDetailFormGridClass}>
            <Field>
              <div className="flex h-full items-center justify-between gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
                <div className="min-w-0">
                  <FieldLabel>{t("dnsResolution")}</FieldLabel>
                  <p className="text-muted-foreground-xs">{t("dnsResolutionHint")}</p>
                </div>
                <Switch checked={dnsResolution} onCheckedChange={setDnsResolution} />
              </div>
            </Field>
            <Field>
              <div className="flex h-full items-start gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-800">
                <Checkbox
                  checked={isPublic}
                  disabled={!isPublicSubnetOptionEnabled()}
                  onCheckedChange={(checked) => setIsPublic(checked === true)}
                />
                <div className="min-w-0">
                  <FieldLabel>{t("publicSubnet")}</FieldLabel>
                  <p className="text-muted-foreground-xs">{t("publicSubnetHint")}</p>
                </div>
              </div>
            </Field>
          </div>

          {error ? <FieldError errors={[{ message: error }]} /> : null}
        </div>
        <SheetFooter className="flex flex-row gap-2">
          <Button
            type="button"
            variant="brandOutline"
            className={appBrandOutlineButtonClass}
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button type="button" variant="brand" className={appPrimaryButtonClass} onClick={onSubmit}>
            {t("submit")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}