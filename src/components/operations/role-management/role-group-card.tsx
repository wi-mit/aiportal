"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  BoxIcon,
  BrainIcon,
  BuildingsIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ComputeCpuIcon,
  FolderIcon,
  LayerIcon,
  ServerStackIcon,
  type IconProps,
} from "@/icons";
import { useTranslations } from "next-intl";
import type { ComponentType } from "react";
import type { RoleGroupId, RoleSelection } from "./data";

const GROUP_ICONS: Record<RoleGroupId, ComponentType<IconProps>> = {
  organization: BuildingsIcon,
  project: FolderIcon,
  infrastructure: ServerStackIcon,
  namespace: BoxIcon,
  platform: LayerIcon,
  dataAi: BrainIcon,
  paas: ComputeCpuIcon,
};

type RoleGroupCardProps = {
  groupId: RoleGroupId;
  roleKeys: string[];
  activeCount: number;
  totalCount: number;
  open: boolean;
  onToggle: () => void;
  selection: RoleSelection;
  onRoleChange: (key: string, visible: boolean) => void;
};

export default function RoleGroupCard({
  groupId,
  roleKeys,
  activeCount,
  totalCount,
  open,
  onToggle,
  selection,
  onRoleChange,
}: RoleGroupCardProps) {
  const t = useTranslations("roleManagement");
  const GroupIcon = GROUP_ICONS[groupId];

  return (
    <section className="overflow-hidden rounded-md border border-gray-200 bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-5 py-4 text-start transition-colors hover:bg-gray-50/60"
      >
        {open ? (
          <ChevronDownIcon className="size-4 shrink-0 text-gray-500" />
        ) : (
          <ChevronRightIcon className="size-4 shrink-0 text-gray-500" />
        )}
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-50 dark:bg-brand-500/10 text-brand-emphasis">
          <GroupIcon className="size-4" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-semibold text-gray-900">
            {t(`groups.${groupId}.title`)}
          </span>
          <span className="text-xs text-gray-500">{t(`groups.${groupId}.description`)}</span>
        </span>
        <span className="shrink-0 text-xs text-gray-500">
          {t("activeCount", { active: activeCount, total: totalCount })}
        </span>
      </button>

      {open
        ? roleKeys.map((key) => (
            <div key={key} className="border-t border-gray-100 px-5 py-4">
              <Field orientation="horizontal" className="items-start gap-3">
                <Checkbox
                  checked={selection[key]}
                  onCheckedChange={(value) => onRoleChange(key, value === true)}
                  className="mt-0.5 size-[18px] rounded data-checked:border-brand-500 data-checked:bg-brand-500"
                />
                <div>
                  <FieldLabel className="cursor-pointer text-sm font-semibold text-gray-900">
                    {t(`roles.${key}.name`)}
                  </FieldLabel>
                  <FieldDescription className="mt-0.5 text-xs text-gray-500">
                    {t(`roles.${key}.description`)}
                  </FieldDescription>
                </div>
              </Field>
            </div>
          ))
        : null}
    </section>
  );
}
