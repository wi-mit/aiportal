"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import ComponentCard from "@/components/common/component-card";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";
import { paceFromFastDemoToggle } from "@/lib/provisioning-demo-timing";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { isValidRepositoryUrl } from "../lib/scan";
import { MANAGED_AI_SCAN_DEMO_DEFAULTS } from "./scan-demo-defaults";
import ScanLaunchConfirmDialog from "./scan-launch-confirm-dialog";
import {
  createScanSessionId,
  savePendingScan,
} from "./scan-pending-storage";

export default function ScanForm() {
  const t = useTranslations("aiModels.managedAi.scan");
  const router = useRouter();
  const compartments = useMemo(() => listComputeCompartments(), []);
  const compartmentItems = useMemo(
    () => compartments.map((c) => ({ value: c.id, label: c.label })),
    [compartments],
  );

  const [repositoryUrl, setRepositoryUrl] = useState<string>(
    MANAGED_AI_SCAN_DEMO_DEFAULTS.repositoryUrl,
  );
  const [branch, setBranch] = useState<string>(MANAGED_AI_SCAN_DEMO_DEFAULTS.branch);
  const [path, setPath] = useState<string>(MANAGED_AI_SCAN_DEMO_DEFAULTS.path);
  const [token, setToken] = useState<string>(MANAGED_AI_SCAN_DEMO_DEFAULTS.token);
  const [compartmentId, setCompartmentId] = useState(compartments[0]?.id ?? "");
  const [touched, setTouched] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(true);
  const [launching, setLaunching] = useState(false);

  const urlInvalid = touched && !isValidRepositoryUrl(repositoryUrl);

  function openConfirm() {
    setTouched(true);
    if (!isValidRepositoryUrl(repositoryUrl)) {
      return;
    }
    setConfirmOpen(true);
  }

  function confirmScan() {
    setLaunching(true);
    const sessionId = createScanSessionId();
    savePendingScan(sessionId, {
      repositoryUrl,
      branch,
      path,
      token,
      compartmentId,
      demoPace: paceFromFastDemoToggle(fastDemoMode),
      createdAt: new Date().toISOString(),
    });
    setConfirmOpen(false);
    router.push(`/ai-models/managed-ai/scan/provisioning?session=${sessionId}`);
  }

  return (
    <>
      <ComponentCard title={t("title")} desc={t("desc")}>
        <form
          className="grid gap-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            openConfirm();
          }}
        >
          <Field className="md:col-span-2">
            <FieldLabel htmlFor="mai-repo-url">{t("repositoryUrl")}</FieldLabel>
            <Input
              id="mai-repo-url"
              value={repositoryUrl}
              placeholder="https://github.com/org/repository"
              aria-invalid={urlInvalid}
              onChange={(event) => setRepositoryUrl(event.target.value)}
            />
            {urlInvalid ? (
              <FieldDescription className="text-brand-magenta-500">{t("invalidUrl")}</FieldDescription>
            ) : (
              <FieldDescription>{t("repositoryUrlHint")}</FieldDescription>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="mai-branch">{t("branch")}</FieldLabel>
            <Input
              id="mai-branch"
              value={branch}
              placeholder="main"
              onChange={(event) => setBranch(event.target.value)}
            />
            <FieldDescription>{t("optional")}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="mai-path">{t("path")}</FieldLabel>
            <Input
              id="mai-path"
              name="mai-repository-path"
              autoComplete="off"
              value={path}
              placeholder="python/agents/"
              onChange={(event) => setPath(event.target.value)}
            />
            <FieldDescription>{t("optional")}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="mai-token">{t("token")}</FieldLabel>
            <Input
              id="mai-token"
              name="mai-repo-token"
              type="password"
              autoComplete="new-password"
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
            <FieldDescription>{t("tokenHint")}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="mai-compartment">{t("compartment")}</FieldLabel>
            <Select
              items={compartmentItems}
              value={compartmentId}
              onValueChange={(value) => {
                if (value) {
                  setCompartmentId(value);
                }
              }}
            >
              <SelectTrigger id="mai-compartment" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {compartmentItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="md:col-span-2">
            <Button type="submit" className={appPrimaryButtonClass}>
              {t("submit")}
            </Button>
          </div>
        </form>
      </ComponentCard>

      <ScanLaunchConfirmDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);
          if (!open) {
            setLaunching(false);
          }
        }}
        values={{ repositoryUrl, branch, path, compartmentId }}
        launching={launching}
        fastDemoMode={fastDemoMode}
        onFastDemoModeChange={setFastDemoMode}
        onConfirm={confirmScan}
      />
    </>
  );
}