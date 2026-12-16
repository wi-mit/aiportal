import { useTranslations } from "next-intl";

export default function SidebarEnvironmentCard() {
  const t = useTranslations("sidebar.environment");

  return (
    <div className="rounded-md border border-gray-200 bg-white px-4 py-3 text-start shadow-theme-xs">
      <div className="flex items-center gap-2">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-cyan-400 opacity-40" />
          <span className="relative inline-flex size-2 rounded-full bg-brand-cyan-500" />
        </span>
        <p className="text-sm font-semibold text-gray-800">{t("title")}</p>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
        {t("description")}
      </p>
    </div>
  );
}
