"use client";

import SectionCard from "@/components/common/section-card";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { AIPORTAL_DEMO_MODELS } from "@/components/main/paas-journeys/mock/aiportal-models";
import { useTranslations } from "next-intl";
import { isHarnessBundledVoiceModel } from "../lib/harness-models";
import type { HarnessDeploymentRecord } from "../mock/types";

export default function HarnessModelsTab({ record }: { record: HarnessDeploymentRecord }) {
  const t = useTranslations("aiModels.modelServing.harness.details");
  const tWizard = useTranslations("aiModels.modelServing.harness.wizard");
  const models = record.models ?? [];

  return (
    <SectionCard title={t("models.title")} description={t("models.subtitle")}>
      <ListingTableShell>
        <Table>
          <ListingTableHeaderRow>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("models.colModel")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("models.colSla")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("models.colRole")}
            </TableCell>
            <TableCell isHeader className={listingTableHeaderCellClass}>
              {t("models.colRate")}
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {models.map((model) => (
              <TableRow key={model.modelId}>
                <TableCell className={listingTableBodyCellClass}>
                  {AIPORTAL_DEMO_MODELS.find((m) => m.id === model.modelId)?.name ?? model.modelId}
                  {model.judge ? ` · ${tWizard("models.judge")}` : ""}
                </TableCell>
                <TableCell className={listingTableBodyCellClass}>
                  {tWizard(`sla.${model.sla}`)}
                </TableCell>
                <TableCell className={listingTableBodyCellClass}>
                  {model.role ? tWizard(`models.roles.${model.role}`) : "—"}
                </TableCell>
                <TableCell className={listingTableBodyCellClass}>
                  {isHarnessBundledVoiceModel(model.modelId)
                    ? tWizard("models.noCharge")
                    : model.outputRatePerMillion > 0
                      ? tWizard("models.rateValue", {
                          rate: model.outputRatePerMillion.toFixed(2),
                        })
                      : t("models.pricingNotConfigured")}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListingTableShell>
    </SectionCard>
  );
}