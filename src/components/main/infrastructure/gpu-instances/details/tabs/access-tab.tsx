"use client";

import SectionCard from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import { CopyIcon, KeyIcon } from "@/icons";
import { useTranslations } from "next-intl";
import {
  buildSshCommand,
  copySshCommandToClipboard,
  deriveSshReachability,
} from "../../lib/instance-access";
import type { GpuInstanceRecord, SecurityGroupOption, SshKeyOption } from "../../mock/types";
import type { GpuDetailsTab } from "../types";
import DetailPairGrid from "../shared/detail-pair-grid";
import CopyInline from "../shared/copy-inline";
import { gpuCompactOutlineActionClass } from "../../shared/gpu-button-classes";

interface AccessTabProps {
  record: GpuInstanceRecord;
  sshKey?: SshKeyOption;
  securityGroups: SecurityGroupOption[];
  onNavigateTab: (tab: GpuDetailsTab) => void;
}

export default function AccessTab({
  record,
  sshKey,
  securityGroups,
  onNavigateTab,
}: AccessTabProps) {
  const t = useTranslations("gpuInstances.details.access");
  const reachability = deriveSshReachability(record, securityGroups, Boolean(sshKey));
  const command = buildSshCommand(record.form, record, reachability);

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
            { label: t("fields.username"), value: record.form.sshUsername || "ubuntu" },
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
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">{t("commandUnavailable")}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {command ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={gpuCompactOutlineActionClass}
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
            className={gpuCompactOutlineActionClass}
            onClick={() => onNavigateTab("networking")}
          >
            <KeyIcon className="size-4" />
            {t("openNetworking")}
          </Button>
        </div>
      </SectionCard>

      <SectionCard title={t("notes.title")}>
        <p className="text-sm text-gray-600 dark:text-gray-400">{t("notes.body")}</p>
      </SectionCard>
    </div>
  );
}