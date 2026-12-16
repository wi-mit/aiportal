"use client";

import KeyValueRowList from "@/components/common/key-value-row-list";
import { useTranslations } from "next-intl";
import type { AiModel } from "../mock/types";

interface ModelSpecificationsProps {
  model: AiModel;
}

export default function ModelSpecifications({ model }: ModelSpecificationsProps) {
  const t = useTranslations("aiModels.details.specifications");
  const s = model.specifications;
  const notSpecified = t("notSpecified");

  const rows = [
    { label: t("architecture"), value: s?.architecture ?? notSpecified },
    { label: t("parameterCount"), value: s?.parameterCount ?? notSpecified },
    { label: t("contextWindow"), value: s?.contextWindow ?? notSpecified },
    { label: t("maxOutputTokens"), value: s?.maxOutputTokens ?? notSpecified },
    {
      label: t("inputTypes"),
      value: s?.inputTypes?.join(", ") ?? notSpecified,
    },
    {
      label: t("outputTypes"),
      value: s?.outputTypes?.join(", ") ?? notSpecified,
    },
    {
      label: t("inferenceCapabilities"),
      value: s?.inferenceCapabilities?.join(", ") ?? notSpecified,
    },
    { label: t("revision"), value: s?.revision ?? notSpecified },
    { label: t("license"), value: s?.license ?? notSpecified },
  ];

  return (
    <div className="rounded-md border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
      <KeyValueRowList rows={rows} />
    </div>
  );
}
