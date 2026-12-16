"use client";

import { ShieldCheckIcon, XIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { ALL_ROLE_KEYS, ROLE_GROUPS, type RoleSelection } from "./data";

type VisibilitySummaryProps = {
  selection: RoleSelection;
  onRoleChange: (key: string, visible: boolean) => void;
};

export default function VisibilitySummary({ selection, onRoleChange }: VisibilitySummaryProps) {
  const t = useTranslations("roleManagement");
  const visible = ALL_ROLE_KEYS.filter((key) => selection[key]).length;
  const total = ALL_ROLE_KEYS.length;
  const percent = total === 0 ? 0 : (visible / total) * 100;

  return (
    <aside className="rounded-md border border-gray-200 bg-white p-5 xl:sticky xl:top-6 xl:self-start">
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
        <ShieldCheckIcon className="size-4 text-gray-500" />
        {t("summary.heading")}
      </div>

      <p className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold text-gray-900">{visible}</span>
        <span className="text-sm text-gray-500">{t("summary.ofTotal", { total })}</span>
      </p>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-brand-500 dark:bg-brand-400 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-5 max-h-[32rem] overflow-y-auto pe-1">
        {visible === 0 ? (
          <p className="text-sm text-gray-500">{t("summary.none")}</p>
        ) : null}
        {ROLE_GROUPS.map((group) => {
          const keys = group.roles.filter((key) => selection[key]);
          if (keys.length === 0) return null;
          return (
            <div key={group.id} className="mt-4 first:mt-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                {t(`groups.${group.id}.title`)}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {keys.map((key) => (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1 rounded-md border border-brand-100 dark:border-brand-500/20 bg-white px-2 py-1 text-xs font-medium text-gray-700"
                  >
                    {t(`roles.${key}.name`)}
                    <button
                      type="button"
                      aria-label={t("summary.remove", { name: t(`roles.${key}.name`) })}
                      onClick={() => onRoleChange(key, false)}
                      className="ms-0.5 text-gray-400 hover:text-gray-700"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
