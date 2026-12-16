"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CopyIcon } from "@/icons";
import { gpuOutlineActionClass, gpuPrimaryActionClass } from "../shared/gpu-button-classes";
import type { GpuInstanceRecord } from "../mock/types";
import type { SecurityGroupOption, SshKeyOption } from "../mock/types";
import {
  buildSshCommand,
  deriveSshReachability,
} from "../lib/instance-access";
import { useTranslations } from "next-intl";

interface ConnectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: GpuInstanceRecord;
  sshKey?: SshKeyOption;
  securityGroups: SecurityGroupOption[];
}

export default function ConnectDialog({
  open,
  onOpenChange,
  record,
  sshKey,
  securityGroups,
}: ConnectDialogProps) {
  const t = useTranslations("gpuInstances.details.connect");
  const reachability = deriveSshReachability(record, securityGroups, Boolean(sshKey));
  const command = buildSshCommand(record.form, record, reachability);

  const copyCommand = async () => {
    if (!command) {
      return;
    }
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      /* ignore */
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("username")}</dt>
            <dd className="font-medium text-gray-900 dark:text-white/90">
              {record.form.sshUsername}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("sshKey")}</dt>
            <dd className="font-medium text-gray-900 dark:text-white/90">
              {sshKey?.name ?? "—"}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t("reachability")}</dt>
            <dd className="font-medium text-gray-900 dark:text-white/90">
              {t(`reachabilityState.${reachability}`)}
            </dd>
          </div>
        </dl>
        {command ? (
          <pre className="mt-4 overflow-x-auto rounded-md bg-gray-50 p-3 font-mono text-xs text-gray-800 dark:bg-gray-900 dark:text-gray-200">
            <code>{command}</code>
          </pre>
        ) : (
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">{t("commandUnavailable")}</p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className={gpuOutlineActionClass}
            onClick={() => onOpenChange(false)}
          >
            {t("close")}
          </Button>
          {command ? (
            <Button type="button" className={gpuPrimaryActionClass} onClick={copyCommand}>
              <CopyIcon className="size-4" />
              {t("copyCommand")}
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}