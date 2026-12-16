"use client";

import { appCompactPrimaryButtonClass } from "@/components/common/app-button-classes";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { AccessPrincipal, PrincipalKind } from "../lib/principal-picker-types";

const KINDS: PrincipalKind[] = ["user", "group", "role", "attribute"];

export const MOCK_PRINCIPALS: AccessPrincipal[] = [
  { kind: "user", id: "user-demo-1", label: "DeFiTech DSO Dubai" },
  { kind: "group", id: "grp-ai-ops", label: "AI Operations" },
  { kind: "group", id: "grp-data-science", label: "Data Science" },
  { kind: "role", id: "role-compartment-admin", label: "Compartment Admin" },
  { kind: "role", id: "role-model-consumer", label: "Model Consumer" },
  { kind: "attribute", id: "attr-clearance-l3", label: "clearance=L3" },
  { kind: "attribute", id: "attr-department-finance", label: "department=finance" },
];

interface PrincipalPickerFieldProps {
  value: AccessPrincipal[];
  onChange: (next: AccessPrincipal[]) => void;
  className?: string;
}

export default function PrincipalPickerField({
  value,
  onChange,
  className,
}: PrincipalPickerFieldProps) {
  const t = useTranslations("paasJourneys.principals");
  const [kind, setKind] = useState<PrincipalKind>("user");
  const [pickId, setPickId] = useState("");

  const options = MOCK_PRINCIPALS.filter((p) => p.kind === kind);

  function addPrincipal() {
    const principal = MOCK_PRINCIPALS.find((p) => p.id === pickId);
    if (!principal) return;
    if (value.some((v) => v.id === principal.id && v.kind === principal.kind)) return;
    onChange([...value, principal]);
    setPickId("");
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap gap-2">
        {value.length === 0 ? (
          <p className="text-muted-foreground-xs">{t("empty")}</p>
        ) : (
          value.map((p) => (
            <Badge key={`${p.kind}-${p.id}`} variant="light" color="gray" size="sm">
              {t(`kind.${p.kind}`)}: {p.label}
              <button
                type="button"
                className="ms-1 text-gray-500 hover:text-gray-800"
                onClick={() =>
                  onChange(value.filter((x) => !(x.id === p.id && x.kind === p.kind)))
                }
                aria-label={t("remove")}
              >
                ×
              </button>
            </Badge>
          ))
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Select
          items={KINDS.map((k) => ({ value: k, label: t(`kind.${k}`) }))}
          value={kind}
          onValueChange={(v) => {
            setKind((v ?? "user") as PrincipalKind);
            setPickId("");
          }}
        >
          <SelectTrigger className="h-11 w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">{t("kind.user")}</SelectItem>
            <SelectItem value="group">{t("kind.group")}</SelectItem>
            <SelectItem value="role">{t("kind.role")}</SelectItem>
            <SelectItem value="attribute">{t("kind.attribute")}</SelectItem>
          </SelectContent>
        </Select>
        <Select
          items={options.map((p) => ({ value: p.id, label: p.label }))}
          value={pickId || null}
          onValueChange={(v) => setPickId(v ?? "")}
        >
          <SelectTrigger className="h-11 min-w-48 flex-1">
            <SelectValue placeholder={t("selectPrincipal")} />
          </SelectTrigger>
          <SelectContent>
            {options.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          className={cn(appCompactPrimaryButtonClass, "h-11 min-h-11 shrink-0 px-4")}
          disabled={!pickId}
          onClick={addPrincipal}
        >
          {t("add")}
        </Button>
      </div>
    </div>
  );
}