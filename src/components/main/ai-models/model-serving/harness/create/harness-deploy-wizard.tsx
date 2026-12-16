"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
  appWizardFooterOutlineActionClass,
  appWizardFooterPrimaryActionClass,
} from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import WizardPageMobileFooter from "@/components/common/wizard-page-mobile-footer";
import WizardSummaryAside from "@/components/common/wizard-summary-aside";
import LaunchTermsRequiredDialog from "@/components/common/launch-terms-required-dialog";
import KeyValueRow from "@/components/common/key-value-row";
import WizardLaunchPaceFooter from "@/components/common/provisioning/wizard-launch-pace-footer";
import { deploymentWizardNestedSectionCardClassName } from "@/components/main/ai-models/deployments/create/deployment-wizard-section";
import NetworkAccessMethodCard from "@/components/main/infrastructure/gpu-instances/shared/network-access-method-card";
import PaasNetworkingFields from "@/components/main/paas-journeys/components/paas-networking-fields";
import TagsField from "@/components/main/paas-journeys/components/tags-field";
import { buildHarnessConfigJson } from "@/components/main/paas-journeys/lib/build-harness-config-json";
import type { AccessPrincipal } from "@/components/main/paas-journeys/lib/principal-picker-types";
import {
  HARNESS_CATALOG,
  type CodingStrategy,
  type HarnessId,
} from "@/components/main/paas-journeys/mock/harness-catalog";
import { useProjectsStore } from "@/components/main/ai-models/projects/hooks/use-projects-store";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChatIcon, CodeIcon, GearTwoIcon, MicrophoneIcon, PlayIcon } from "@/icons";
import { getSubnetsForVpc } from "@/components/main/infrastructure/gpu-instances/lib/network-configuration";
import { useNetworkStore } from "@/components/main/infrastructure/network/hooks/use-network-store";
import { DEMO_REGION_ID, DEMO_SUBNET_ID, DEMO_VCN_ID } from "@/lib/demo-tenancy";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { useHarnessDeploymentsStore } from "../hooks/use-harness-deployments-store";
import {
  ASR_MODEL_ID,
  CODING_STRATEGIES,
  DEFAULT_CODING_STRATEGY,
  TTS_MODEL_ID,
  defaultRowsFor,
  generateAdminPassword,
  hasDuplicateModelIds,
  isSlaBased,
  outputRateFor,
  seedProfileSessions,
  type HarnessModelRow,
  type HarnessProfileSession,
  type ProfilingScheduleMode,
} from "../lib/harness-models";
import type { HarnessAuthMode, HarnessDeploymentModel } from "../mock/types";
import HarnessAuthSection from "./harness-auth-section";
import HarnessDeployStepper, { type HarnessWizardStepId } from "./harness-deploy-stepper";
import HarnessDeploySummary from "./harness-deploy-summary";
import HarnessModelRows from "./harness-model-rows";
import HarnessProfileSection from "./harness-profile-section";
import HarnessDeployReviewStep from "./harness-deploy-review-step";

const stepOrder: HarnessWizardStepId[] = ["harness", "profile", "deploy", "review"];

const NAME_PATTERN = /^[a-z0-9]([a-z0-9-]{1,61}[a-z0-9])$/;

const SCHEDULE_MODES: ProfilingScheduleMode[] = ["now", "queue", "schedule"];

const harnessIcons: Record<HarnessId, ReactNode> = {
  "chat-internet": <ChatIcon className="size-5" aria-hidden />,
  "voice-internet": <MicrophoneIcon className="size-5" aria-hidden />,
  "ai-coding": <CodeIcon className="size-5" aria-hidden />,
  "personal-agent": <GearTwoIcon className="size-5" aria-hidden />,
};

function toDeploymentModels(
  harnessId: HarnessId,
  rows: HarnessModelRow[],
): HarnessDeploymentModel[] {
  const chat = rows.map((row) => ({
    modelId: row.modelId,
    sla: row.sla,
    role: row.role,
    judge: row.judge,
    quotaPrincipals: row.quotaPrincipals,
    quotaOutputTokens: row.quotaOutputTokens,
    outputRatePerMillion: outputRateFor(row.modelId, harnessId, row.sla),
  }));
  if (harnessId !== "voice-internet") return chat;
  const fixed = [ASR_MODEL_ID, TTS_MODEL_ID].map((modelId) => ({
    modelId,
    sla: "best-effort" as const,
    quotaPrincipals: [],
    quotaOutputTokens: 0,
    outputRatePerMillion: 0,
  }));
  return [...fixed, ...chat];
}

export default function HarnessDeployWizard() {
  const t = useTranslations("aiModels.modelServing.harness.wizard");
  const tCommonWizard = useTranslations("common.wizard");
  const tList = useTranslations("aiModels.modelServing.harness.listing");
  const tPage = useTranslations("aiModels.comingSoon.modelServing");
  const tSidebar = useTranslations("sidebar.items");
  const router = useRouter();
  const { projects } = useProjectsStore();
  const { createDeployment } = useHarnessDeploymentsStore();
  const { vcns } = useNetworkStore();
  const activeProjects = projects.filter((project) => project.status === "active");
  const [step, setStep] = useState<HarnessWizardStepId>("harness");
  const [furthestStepIndex, setFurthestStepIndex] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [termsNoticeOpen, setTermsNoticeOpen] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsError, setTermsError] = useState<string | undefined>();
  const [launching, setLaunching] = useState(false);
  const [fastDemoMode, setFastDemoMode] = useState(false);
  const [name, setName] = useState("chat-harness-prod");
  const [workspaceId, setWorkspaceId] = useState(activeProjects[0]?.id ?? "");
  const [harnessId, setHarnessId] = useState<HarnessId>("chat-internet");
  const [strategy, setStrategy] = useState<CodingStrategy>(DEFAULT_CODING_STRATEGY);
  const [rows, setRows] = useState<HarnessModelRow[]>(() => defaultRowsFor("chat-internet"));
  const [sessions, setSessions] = useState<HarnessProfileSession[]>(() =>
    seedProfileSessions("chat-internet"),
  );
  const [authMode, setAuthMode] = useState<HarnessAuthMode>("api-key");
  const [fqdn, setFqdn] = useState("chat-harness-prod.aiportal.local");
  const [port, setPort] = useState(443);
  const [securityGroupId, setSecurityGroupId] = useState("");
  const [vcnId, setVcnId] = useState(DEMO_VCN_ID);
  const [subnetId, setSubnetId] = useState(DEMO_SUBNET_ID);
  const [apiKeyPrincipals, setApiKeyPrincipals] = useState<AccessPrincipal[]>([]);
  const [tags, setTags] = useState<string[]>(["env=production"]);
  const [localAdminPassword, setLocalAdminPassword] = useState(generateAdminPassword);
  const [scheduleMode, setScheduleMode] = useState<ProfilingScheduleMode>("queue");
  const [scheduledAt, setScheduledAt] = useState("");

  const workspace = projects.find((project) => project.id === workspaceId);
  const stepIndex = stepOrder.indexOf(step);
  const slaBased = isSlaBased(rows);
  const deploymentModels = useMemo(() => toDeploymentModels(harnessId, rows), [harnessId, rows]);

  const compartmentItems = activeProjects.map((project) => ({
    value: project.id,
    label: project.workspaceName,
  }));
  const strategyItems = CODING_STRATEGIES.map((s) => ({
    value: s,
    label: t(`strategies.${s}`),
  }));
  const scheduleItems = SCHEDULE_MODES.map((mode) => ({
    value: mode,
    label: t(`schedule.modes.${mode}`),
  }));

  const configPreview = buildHarnessConfigJson({
    endpointName: name,
    compartmentId: workspaceId,
    harnessId,
    modelIds: deploymentModels.map((m) => m.modelId),
    models: deploymentModels,
    strategy: harnessId === "ai-coding" ? strategy : undefined,
    authMode,
    fqdn,
    port,
    securityGroupId,
    vcnId,
    subnetId,
    tags,
    apiKeyPrincipals,
    profileSessionCount: sessions.length,
    profiling: slaBased
      ? { mode: scheduleMode, scheduledAt: scheduleMode === "schedule" ? scheduledAt : undefined }
      : undefined,
  });

  const steps = stepOrder.map((id, index) => ({
    id,
    number: index + 1,
    label: t(`steps.${id}`),
  }));

  function selectHarness(id: HarnessId) {
    if (id === harnessId) return;
    setHarnessId(id);
    setRows(defaultRowsFor(id));
    setSessions(seedProfileSessions(id));
    setStrategy(DEFAULT_CODING_STRATEGY);
    if (/^(chat|voice|ai)-harness-prod$/.test(name)) {
      const nextName = `${id.split("-")[0]}-harness-prod`;
      setName(nextName);
      if (
        !fqdn.trim() ||
        /\.nhai\.local$/i.test(fqdn) ||
        /\.aiportal\.local$/i.test(fqdn)
      ) {
        setFqdn(`${nextName}.aiportal.local`);
      }
    }
  }

  function validate(target: HarnessWizardStepId): Record<string, string> {
    const next: Record<string, string> = {};
    if (target === "harness") {
      if (!NAME_PATTERN.test(name.trim())) next.name = t("errors.name");
      if (!workspace) next.workspace = t("errors.workspace");
      if (rows.length === 0) next.models = t("errors.models");
      if (hasDuplicateModelIds(rows)) next.models = t("errors.duplicateModel");
      if (
        !next.models &&
        harnessId === "ai-coding" &&
        rows.filter((r) => r.judge).length !== 1
      ) {
        next.models = t("errors.judge");
      }
    }
    if (target === "profile" && sessions.length === 0) {
      next.profile = t("errors.profile");
    }
    if (target === "deploy") {
      if (!subnetId.trim()) {
        next.subnet = t("errors.subnet");
      }
      if (slaBased && scheduleMode === "schedule") {
        if (!scheduledAt || new Date(scheduledAt).getTime() <= Date.now()) {
          next.schedule = t("errors.schedule");
        }
      }
    }
    return next;
  }

  function goToStep(target: HarnessWizardStepId) {
    const targetIndex = stepOrder.indexOf(target);
    if (targetIndex > furthestStepIndex) return;
    setErrors({});
    setStep(target);
  }

  function onContinue() {
    const found = validate(step);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const nextIndex = Math.min(stepIndex + 1, stepOrder.length - 1);
    setFurthestStepIndex((current) => Math.max(current, nextIndex));
    setStep(stepOrder[nextIndex]);
  }

  function onBack() {
    if (stepIndex === 0) return;
    setErrors({});
    setStep(stepOrder[stepIndex - 1]);
  }

  function onLaunch() {
    const found = { ...validate("harness"), ...validate("profile"), ...validate("deploy") };
    setErrors(found);
    if (found.name || found.workspace || found.models) {
      setStep("harness");
      return;
    }
    if (found.profile) {
      setStep("profile");
      return;
    }
    if (found.schedule || found.subnet) {
      setStep("deploy");
      return;
    }
    if (!termsAccepted) {
      setTermsError(t("review.termsRequired"));
      setTermsNoticeOpen(true);
      return;
    }
    setTermsError(undefined);
    setConfirmOpen(true);
  }

  function confirmDeploy() {
    if (!workspace || launching) return;
    if (!termsAccepted) {
      setConfirmOpen(false);
      setTermsNoticeOpen(true);
      return;
    }
    setLaunching(true);
    const record = createDeployment({
      name: name.trim(),
      workspaceId,
      compartmentLabel: workspace.workspaceName,
      harnessId,
      models: deploymentModels,
      strategy: harnessId === "ai-coding" ? strategy : undefined,
      authMode,
      fqdn,
      port,
      securityGroupId,
      vcnId,
      subnetId,
      tags,
      apiKeyPrincipals: authMode === "api-key" ? apiKeyPrincipals : [],
      profileSessionCount: sessions.length,
      profilingMode: slaBased ? scheduleMode : undefined,
      profilingScheduledAt:
        slaBased && scheduleMode === "schedule" ? new Date(scheduledAt).toISOString() : undefined,
      provisioningPace: fastDemoMode ? "fast" : "standard",
    });
    setConfirmOpen(false);
    setFastDemoMode(false);
    setLaunching(false);
    if (record.status === "provisioning") {
      router.push(`/ai-models/agentic-harness/${record.id}/provisioning`);
    } else {
      router.push("/ai-models/agentic-harness");
    }
  }

  function onEditFromReview(target: HarnessWizardStepId) {
    setErrors({});
    setStep(target);
  }

  const nextStep = stepOrder[stepIndex + 1];
  const nextStepLabel =
    nextStep != null ? t("nextStep", { step: t(`steps.${nextStep}`) }) : undefined;

  const sectionClass = deploymentWizardNestedSectionCardClassName;

  const vcnLabel =
    vcns.find((v) => v.id === vcnId)?.displayName ??
    vcns.find((v) => v.id === vcnId)?.name ??
    vcnId;
  const subnetLabel =
    getSubnetsForVpc(vcnId, DEMO_REGION_ID).find((s) => s.id === subnetId)?.displayName ??
    getSubnetsForVpc(vcnId, DEMO_REGION_ID).find((s) => s.id === subnetId)?.name ??
    subnetId;

  const stepContent: Record<HarnessWizardStepId, ReactNode> = {
    harness: (
      <div className="space-y-4">
        <SectionCard title={t("sections.basics")} compact className={sectionClass}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="min-w-0">
              <FieldLabel>{t("endpointName")}</FieldLabel>
              <Input
                value={name}
                aria-invalid={Boolean(errors.name)}
                onChange={(event) => setName(event.target.value)}
              />
              {errors.name ? <FieldError>{errors.name}</FieldError> : null}
            </Field>
            <Field className="min-w-0">
              <FieldLabel>{t("compartment")}</FieldLabel>
              <Select
                items={compartmentItems}
                value={workspaceId || null}
                onValueChange={(value) => {
                  if (value) setWorkspaceId(value);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t("compartmentPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {compartmentItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.workspace ? <FieldError>{errors.workspace}</FieldError> : null}
            </Field>
          </div>
        </SectionCard>

        <SectionCard title={t("sections.harness")} compact className={sectionClass}>
          <div className="grid gap-2 sm:grid-cols-2">
            {HARNESS_CATALOG.map((harness) => (
              <NetworkAccessMethodCard
                key={harness.id}
                selected={harnessId === harness.id}
                disabled={harness.disabled}
                title={t(`harness.${harness.nameKey}`)}
                description={t(`harness.${harness.descriptionKey}`)}
                icon={harnessIcons[harness.id]}
                onSelect={() => {
                  if (!harness.disabled) selectHarness(harness.id);
                }}
              />
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title={t("modelsTitle")}
          description={t(`modelsHint.${harnessId}`)}
          compact
          className={sectionClass}
        >
          <div className="space-y-4">
            {harnessId === "ai-coding" ? (
              <Field className="min-w-0 sm:max-w-sm">
                <FieldLabel>{t("strategy")}</FieldLabel>
                <Select
                  items={strategyItems}
                  value={strategy}
                  onValueChange={(value) => {
                    if (value) setStrategy(value as CodingStrategy);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {strategyItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : null}
            {harnessId === "ai-coding" &&
            rows.filter((r) => r.judge).length !== 1 &&
            !errors.models ? (
              <p className="text-muted-foreground-sm">{t("models.judgeHint")}</p>
            ) : null}
            <HarnessModelRows harnessId={harnessId} rows={rows} onChange={setRows} />
            {errors.models ? <FieldError>{errors.models}</FieldError> : null}
          </div>
        </SectionCard>
      </div>
    ),
    profile: (
      <SectionCard title={t("sections.profile")} compact className={sectionClass}>
        <HarnessProfileSection harnessId={harnessId} sessions={sessions} onChange={setSessions} />
        {errors.profile ? <FieldError className="mt-2">{errors.profile}</FieldError> : null}
      </SectionCard>
    ),
    deploy: (
      <div className="space-y-4">
        <PaasNetworkingFields
          includeVirtualNetwork
          fqdn={fqdn}
          port={port}
          securityGroupId={securityGroupId}
          vcnId={vcnId}
          subnetId={subnetId}
          onFqdnChange={setFqdn}
          onPortChange={setPort}
          onSecurityGroupChange={setSecurityGroupId}
          onVcnChange={setVcnId}
          onSubnetChange={setSubnetId}
          subnetError={errors.subnet}
        />
        <SectionCard title={t("sections.auth")} compact className={sectionClass}>
          <HarnessAuthSection
            authMode={authMode}
            onAuthModeChange={setAuthMode}
            apiKeyPrincipals={apiKeyPrincipals}
            onApiKeyPrincipalsChange={setApiKeyPrincipals}
            localPassword={localAdminPassword}
            onResetLocalPassword={() => setLocalAdminPassword(generateAdminPassword())}
          />
        </SectionCard>
        <SectionCard title={t("sections.tags")} compact className={sectionClass}>
          <TagsField id="harness-tags" value={tags} onChange={setTags} />
        </SectionCard>
        {slaBased ? (
          <SectionCard title={t("schedule.title")} compact className={sectionClass}>
            <div className="space-y-3">
              <Alert variant="warning">
                <AlertTitle>{t("schedule.warningTitle")}</AlertTitle>
                <AlertDescription>{t("schedule.warningBody")}</AlertDescription>
              </Alert>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field className="min-w-0">
                  <FieldLabel>{t("schedule.mode")}</FieldLabel>
                  <Select
                    items={scheduleItems}
                    value={scheduleMode}
                    onValueChange={(value) => {
                      if (value) setScheduleMode(value as ProfilingScheduleMode);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {scheduleItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                {scheduleMode === "schedule" ? (
                  <Field className="min-w-0">
                    <FieldLabel>{t("schedule.at")}</FieldLabel>
                    <Input
                      type="datetime-local"
                      value={scheduledAt}
                      aria-invalid={Boolean(errors.schedule)}
                      onChange={(event) => setScheduledAt(event.target.value)}
                    />
                    {errors.schedule ? <FieldError>{errors.schedule}</FieldError> : null}
                  </Field>
                ) : null}
              </div>
              <p className="text-muted-foreground-xs">{t(`schedule.help.${scheduleMode}`)}</p>
            </div>
          </SectionCard>
        ) : null}
        <SectionCard
          title={t("configPreviewTitle")}
          description={t("configPreviewHint")}
          compact
          className={sectionClass}
        >
          <pre className="custom-scrollbar max-h-80 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3 font-mono text-xs text-gray-800 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200">
            {configPreview}
          </pre>
        </SectionCard>
      </div>
    ),
    review: (
      <HarnessDeployReviewStep
        harnessId={harnessId}
        strategy={harnessId === "ai-coding" ? strategy : undefined}
        models={deploymentModels}
        endpointName={name}
        compartmentLabel={workspace?.workspaceName ?? ""}
        authMode={authMode}
        profileSessionCount={sessions.length}
        fqdn={fqdn}
        port={port}
        securityGroupId={securityGroupId}
        vcnLabel={vcnLabel}
        subnetLabel={subnetLabel}
        tags={tags}
        slaBased={slaBased}
        scheduleMode={scheduleMode}
        scheduledAt={scheduledAt}
        termsAccepted={termsAccepted}
        onTermsAcceptedChange={(value) => {
          setTermsAccepted(value);
          if (value) setTermsError(undefined);
        }}
        termsError={termsError}
        onEdit={onEditFromReview}
      />
    ),
  };

  return (
    <div className="wizard-page-scrollpad pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: tList("crumbs.home"), href: "/" },
          { label: tSidebar("aiModels") },
          { label: tPage("pageTitle"), href: "/ai-models/agentic-harness" },
          { label: t("crumbs.create") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-start xl:gap-5">
        <div className="min-w-0 xl:col-span-8">
          <HarnessDeployStepper
            steps={steps}
            currentStep={step}
            furthestStepIndex={furthestStepIndex}
            onStepClick={goToStep}
            ariaLabel={t("stepperLabel")}
            stepContent={stepContent}
          />
        </div>
        <WizardSummaryAside>
          <HarnessDeploySummary
            harnessId={harnessId}
            strategy={harnessId === "ai-coding" ? strategy : undefined}
            models={deploymentModels}
            endpointName={name}
            compartmentLabel={workspace?.workspaceName ?? ""}
            authMode={authMode}
            profileSessionCount={sessions.length}
            stepIndex={stepIndex}
            stepTotal={stepOrder.length}
            currentStepId={step}
            onContinue={onContinue}
            onDeploy={onLaunch}
            onBack={onBack}
            continueDisabled={launching}
            nextStepLabel={nextStepLabel}
          />
        </WizardSummaryAside>
      </div>

      <WizardPageMobileFooter
        outlineActionClass={appWizardFooterOutlineActionClass}
        primaryActionClass={appWizardFooterPrimaryActionClass}
        backLabel={t("back")}
        saveDraftLabel={t("back")}
        cancelLabel={t("cancel")}
        showBack={stepIndex > 0}
        onBack={onBack}
        cancelHref="/ai-models/agentic-harness"
        showPrimary
        onPrimaryClick={step === "review" ? onLaunch : onContinue}
        primaryDisabled={launching}
        primaryLabel={step === "review" ? t("deploy") : (nextStepLabel ?? t("continue"))}
        primaryMode={step === "review" ? "launch" : "continue"}
      />

      <LaunchTermsRequiredDialog
        open={termsNoticeOpen}
        onOpenChange={setTermsNoticeOpen}
        title={tCommonWizard("termsDialogTitle")}
        description={tCommonWizard("termsDialogBody")}
        ackLabel={tCommonWizard("termsDialogAck")}
      />

      <Dialog
        open={confirmOpen}
        onOpenChange={(next) => {
          setConfirmOpen(next);
          if (!next) setFastDemoMode(false);
        }}
      >
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
          <div className="max-h-[min(70dvh,28rem)] overflow-y-auto px-6 pt-6">
            <DialogHeader>
              <DialogTitle>{t("launchDialog.title")}</DialogTitle>
              <DialogDescription>{t("launchDialog.description")}</DialogDescription>
            </DialogHeader>
            <dl className="mt-4 space-y-2 text-sm">
              <KeyValueRow label={t("endpointName")} value={name.trim()} />
              <KeyValueRow label={t("compartment")} value={workspace?.workspaceName ?? "—"} />
              <KeyValueRow
                label={t("summary.harness")}
                value={
                  (() => {
                    const entry = HARNESS_CATALOG.find((h) => h.id === harnessId);
                    return entry ? t(`harness.${entry.nameKey}`) : harnessId;
                  })()
                }
              />
              <KeyValueRow label={t("summary.auth")} value={t(`auth.modes.${authMode}.title`)} />
              <KeyValueRow label={t("summary.profile")} value={String(sessions.length)} />
            </dl>
            <p className="mt-3 pb-2 text-muted-foreground-xs">
              {slaBased ? t(`launchDialog.warningSla.${scheduleMode}`) : t("launchDialog.warning")}
            </p>
          </div>
          <WizardLaunchPaceFooter
            flushFooter
            switchId="harness-launch-fast-demo-mode"
            fastDemoMode={fastDemoMode}
            onFastDemoModeChange={setFastDemoMode}
            launching={launching}
            onCancel={() => setConfirmOpen(false)}
            onConfirm={confirmDeploy}
            cancelLabel={t("launchDialog.backToReview")}
            confirmLabel={
              <>
                <PlayIcon className="size-4 shrink-0" />
                {t("launchDialog.confirm")}
              </>
            }
            cancelClassName={appBrandOutlineButtonClass}
            confirmClassName={appPrimaryButtonClass}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
