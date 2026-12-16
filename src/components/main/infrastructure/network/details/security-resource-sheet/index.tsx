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
import { PlusIcon, TrashBinIcon } from "@/icons";
import { useNetworkStore } from "../../hooks/use-network-store";
import type { SecurityListRule } from "../../mock/types";
import {
  networkDetailFormGridClass,
  networkDetailWideSheetClass,
  networkEditorActionTdClass,
  networkEditorBodyTrClass,
  networkEditorTableClass,
  networkEditorTableWrapClass,
  networkEditorTdClass,
  networkEditorThClass,
} from "../../shared/network-detail-sheet-classes";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

type ResourceKind = "securityList" | "nsg";

function newRule(): SecurityListRule {
  return {
    id: `rule-${Date.now().toString(36)}`,
    direction: "ingress",
    protocol: "TCP",
    sourceCidr: "0.0.0.0/0",
    fromPort: 443,
    toPort: 443,
  };
}

export default function SecurityResourceSheet({
  open,
  onOpenChange,
  vcnId,
  kind,
  resourceId,
  initialName,
  initialDisplayName,
  initialRules,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vcnId: string;
  kind: ResourceKind;
  resourceId: string | null;
  initialName?: string;
  initialDisplayName?: string;
  initialRules?: SecurityListRule[];
}) {
  const t = useTranslations("network.details.securityEdit");
  const { upsertSecurityList, upsertNetworkSecurityGroup } = useNetworkStore();
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [rules, setRules] = useState<SecurityListRule[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(initialName ?? "");
      setDisplayName(initialDisplayName ?? "");
      setRules(initialRules?.length ? initialRules.map((r) => ({ ...r })) : []);
      setError(null);
    }
  }, [open, initialDisplayName, initialName, initialRules]);

  const directionItems = [
    { value: "ingress", label: t("directionIngress") },
    { value: "egress", label: t("directionEgress") },
  ];
  const protocolItems = [
    { value: "TCP", label: "TCP" },
    { value: "UDP", label: "UDP" },
    { value: "ICMP", label: "ICMP" },
    { value: "ALL", label: t("protocolAll") },
  ];

  const updateRule = (index: number, patch: Partial<SecurityListRule>) => {
    setRules((prev) =>
      prev.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)),
    );
  };

  const onSubmit = () => {
    setError(null);
    if (!name.trim() || !displayName.trim()) {
      setError(t("errors.required"));
      return;
    }
    const patch = { name: name.trim(), displayName: displayName.trim(), rules };
    const result =
      kind === "securityList"
        ? upsertSecurityList(vcnId, resourceId, patch)
        : upsertNetworkSecurityGroup(vcnId, resourceId, patch);
    if (!result.ok) {
      setError(t(`errors.${result.error}`));
      return;
    }
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className={networkDetailWideSheetClass}>
        <SheetHeader>
          <SheetTitle>{resourceId ? t("editTitle") : t("createTitle")}</SheetTitle>
          <SheetDescription>{t("subtitle")}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 py-4">
          <div className={networkDetailFormGridClass}>
            <Field>
              <FieldLabel>{t("displayName")}</FieldLabel>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>{t("technicalName")}</FieldLabel>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-medium">{t("rules")}</p>
            {rules.length === 0 ? (
              <p className="text-muted-foreground-xs">{t("defaultDenyEmpty")}</p>
            ) : null}
            {rules.length > 0 ? (
              <div className={networkEditorTableWrapClass}>
                <table className={networkEditorTableClass}>
                  <colgroup>
                    <col className="w-11" />
                    <col className="w-[14%]" />
                    <col className="w-[12%]" />
                    <col className="w-[34%]" />
                    <col className="w-[20%]" />
                    <col className="w-[20%]" />
                  </colgroup>
                  <thead>
                    <tr>
                      <th scope="col" className="sr-only">
                        {t("removeRule")}
                      </th>
                      <th scope="col" className={networkEditorThClass}>
                        {t("direction")}
                      </th>
                      <th scope="col" className={networkEditorThClass}>
                        {t("protocol")}
                      </th>
                      <th scope="col" className={networkEditorThClass}>
                        {t("sourceCidr")}
                      </th>
                      <th scope="col" className={networkEditorThClass}>
                        {t("fromPort")}
                      </th>
                      <th scope="col" className={networkEditorThClass}>
                        {t("toPort")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rules.map((rule, index) => (
                      <tr key={rule.id} className={networkEditorBodyTrClass}>
                        <td className={networkEditorActionTdClass}>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={t("removeRule")}
                            onClick={() => setRules((prev) => prev.filter((_, i) => i !== index))}
                          >
                            <TrashBinIcon className="size-4" aria-hidden />
                          </Button>
                        </td>
                        <td className={networkEditorTdClass}>
                          <Select
                            items={directionItems}
                            value={rule.direction}
                            onValueChange={(v) =>
                              v &&
                              updateRule(index, { direction: v as SecurityListRule["direction"] })
                            }
                          >
                            <SelectTrigger className="w-full min-w-0" aria-label={t("direction")}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {directionItems.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className={networkEditorTdClass}>
                          <Select
                            items={protocolItems}
                            value={rule.protocol}
                            onValueChange={(v) =>
                              v && updateRule(index, { protocol: v as SecurityListRule["protocol"] })
                            }
                          >
                            <SelectTrigger className="w-full min-w-0" aria-label={t("protocol")}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {protocolItems.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className={networkEditorTdClass}>
                          <Input
                            className="w-full min-w-0"
                            aria-label={t("sourceCidr")}
                            value={rule.sourceCidr ?? ""}
                            onChange={(e) => updateRule(index, { sourceCidr: e.target.value })}
                          />
                        </td>
                        <td className={networkEditorTdClass}>
                          <Input
                            className="w-full min-w-0"
                            type="number"
                            aria-label={t("fromPort")}
                            value={rule.fromPort ?? ""}
                            onChange={(e) =>
                              updateRule(index, { fromPort: Number(e.target.value) || undefined })
                            }
                          />
                        </td>
                        <td className={networkEditorTdClass}>
                          <Input
                            className="w-full min-w-0"
                            type="number"
                            aria-label={t("toPort")}
                            value={rule.toPort ?? ""}
                            onChange={(e) =>
                              updateRule(index, { toPort: Number(e.target.value) || undefined })
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            <Button
              type="button"
              variant="brandOutline"
              className={appBrandOutlineButtonClass}
              onClick={() => setRules((prev) => [...prev, newRule()])}
            >
              <PlusIcon className="size-4" aria-hidden />
              {t("addRule")}
            </Button>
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