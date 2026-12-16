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
import type { GatewayRecord, RouteRule } from "../../mock/types";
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

function newRoute(gateways: GatewayRecord[]): RouteRule {
  const nat = gateways.find((g) => g.kind === "nat");
  return {
    id: `route-${Date.now().toString(36)}`,
    destinationCidr: "0.0.0.0/0",
    targetType: nat ? "gateway" : "local",
    gatewayId: nat?.id,
    description: "",
  };
}

export default function RouteTableSheet({
  open,
  onOpenChange,
  vcnId,
  routeTableId,
  gateways,
  initialName,
  initialDisplayName,
  initialRoutes,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vcnId: string;
  routeTableId: string | null;
  gateways: GatewayRecord[];
  initialName?: string;
  initialDisplayName?: string;
  initialRoutes?: RouteRule[];
}) {
  const t = useTranslations("network.details.routeTableEdit");
  const { upsertRouteTable } = useNetworkStore();
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [routes, setRoutes] = useState<RouteRule[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(initialName ?? "");
      setDisplayName(initialDisplayName ?? "");
      setRoutes(initialRoutes?.map((r) => ({ ...r })) ?? []);
      setError(null);
    }
  }, [open, initialDisplayName, initialName, initialRoutes]);

  const targetItems = [
    { value: "local", label: t("targetLocal") },
    { value: "gateway", label: t("targetGateway") },
  ];
  const gatewayItems = gateways.map((g) => ({
    value: g.id,
    label: g.displayName,
  }));

  const updateRoute = (index: number, patch: Partial<RouteRule>) => {
    setRoutes((prev) =>
      prev.map((route, i) => (i === index ? { ...route, ...patch } : route)),
    );
  };

  const onSubmit = () => {
    setError(null);
    if (!name.trim() || !displayName.trim()) {
      setError(t("errors.required"));
      return;
    }
    const result = upsertRouteTable(vcnId, routeTableId, {
      name: name.trim(),
      displayName: displayName.trim(),
      routes,
    });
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
          <SheetTitle>{routeTableId ? t("editTitle") : t("createTitle")}</SheetTitle>
          <SheetDescription>{t("serviceNote")}</SheetDescription>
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
            <p className="text-sm font-medium">{t("routes")}</p>
            <div className={networkEditorTableWrapClass}>
              <table className={networkEditorTableClass}>
                <colgroup>
                  <col className="w-11" />
                  <col className="w-[34%]" />
                  <col className="w-[26%]" />
                  <col className="w-[40%]" />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col" className="sr-only">
                      {t("removeRoute")}
                    </th>
                    <th scope="col" className={networkEditorThClass}>
                      {t("destination")}
                    </th>
                    <th scope="col" className={networkEditorThClass}>
                      {t("targetType")}
                    </th>
                    <th scope="col" className={networkEditorThClass}>
                      {t("gateway")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {routes.map((route, index) => (
                    <tr key={route.id} className={networkEditorBodyTrClass}>
                      <td className={networkEditorActionTdClass}>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={t("removeRoute")}
                          onClick={() => setRoutes((prev) => prev.filter((_, i) => i !== index))}
                        >
                          <TrashBinIcon className="size-4" aria-hidden />
                        </Button>
                      </td>
                      <td className={networkEditorTdClass}>
                        <Input
                          className="w-full min-w-0"
                          aria-label={t("destination")}
                          value={route.destinationCidr}
                          onChange={(e) => updateRoute(index, { destinationCidr: e.target.value })}
                        />
                      </td>
                      <td className={networkEditorTdClass}>
                        <Select
                          items={targetItems}
                          value={route.targetType === "dynamic" ? "gateway" : route.targetType}
                          onValueChange={(v) =>
                            v &&
                            updateRoute(index, {
                              targetType: v as RouteRule["targetType"],
                              gatewayId: v === "gateway" ? gateways[0]?.id : undefined,
                            })
                          }
                        >
                          <SelectTrigger className="w-full min-w-0" aria-label={t("targetType")}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {targetItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className={networkEditorTdClass}>
                        {route.targetType === "gateway" ? (
                          <Select
                            items={gatewayItems}
                            value={route.gatewayId ?? ""}
                            onValueChange={(v) => v && updateRoute(index, { gatewayId: v })}
                          >
                            <SelectTrigger className="w-full min-w-0" aria-label={t("gateway")}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {gatewayItems.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <p className="flex h-9 items-center text-sm text-muted-foreground-sm">
                            —
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button
              type="button"
              variant="brandOutline"
              className={appBrandOutlineButtonClass}
              onClick={() => setRoutes((prev) => [...prev, newRoute(gateways)])}
            >
              <PlusIcon className="size-4" aria-hidden />
              {t("addRoute")}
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