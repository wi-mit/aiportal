"use client";

import SectionCard from "@/components/common/section-card";
import { appCompactBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import type { SshKeyOption } from "@/components/main/infrastructure/gpu-instances/mock/types";
import { CopyIcon, KeyIcon } from "@/icons";
import { useTranslations } from "next-intl";
import {
  buildComputeSshCommand,
  computeHasSshKey,
  copySshCommandToClipboard,
  deriveComputeSshReachability,
} from "../../lib/instance-access";
import type { ComputeInstanceRecord } from "../../mock/types";
import type { ComputeDetailsTab } from "../types";
import DetailPairGrid from "../shared/detail-pair-grid";
import CopyInline from "../shared/copy-inline";

interface AccessTabProps {
  record: ComputeInstanceRecord;
  sshKey?: SshKeyOption;
  onNavigateTab: (tab: ComputeDetailsTab) => void;
}

export default function AccessTab({ record, sshKey, onNavigateTab }: AccessTabProps) {
  const t = useTranslations("compute.details.access");
  const hasKey = computeHasSshKey(record.form);
  const reachability = deriveComputeSshReachability(record, hasKey);
  const command = buildComputeSshCommand(record, reachability);

  const onCopy = async () => {
    if (!command) {
      return;
    }
    await copySshCommandToClipboard(command);
  };

  return (
    <div className="space-y-6">
      <SectionCard title={t("ssh.title")} description={t("ssh.description")}>
        <DetailPairGrid
          pairs={[
            { label: t("fields.username"), value: "ubuntu" },
            { label: t("fields.key"), value: sshKey?.name ?? t("values.noKey") },
            {
              label: t("fields.fingerprint"),
              value: sshKey?.fingerprint ? (
                <CopyInline value={sshKey.fingerprint} label={t("copyFingerprint")} />
              ) : (
                "—"
              ),
            },
            {
              label: t("fields.reachability"),
              value: t(`reachability.${reachability}`),
            },
          ]}
        />

        {command ? (
          <pre className="mt-4 overflow-x-auto rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-800 dark:bg-gray-900 dark:text-gray-200">
            <code>{command}</code>
          </pre>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground-sm">{t("commandUnavailable")}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {command ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appCompactBrandOutlineButtonClass}
              onClick={onCopy}
            >
              <CopyIcon className="size-4" />
              {t("copyCommand")}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={appCompactBrandOutlineButtonClass}
            onClick={() => onNavigateTab("networking")}
          >
            <KeyIcon className="size-4" />
            {t("openNetworking")}
          </Button>
        </div>
      </SectionCard>

      <SectionCard title={t("notes.title")}>
        <p className="text-sm text-muted-foreground-sm">{t("notes.body")}</p>
      </SectionCard>
    </div>
  );
}