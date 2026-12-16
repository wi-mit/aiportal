"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { HintTooltip } from "@/components/common/field-label-with-hint";
import {
  EyeIcon,
  PlusIcon,
  ServerStackIcon,
  TrashBinIcon,
} from "@/icons";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import {
  DEFAULT_BASE_URL,
  DEFAULT_CONSOLE_URL,
  DEFAULT_INVENTORY_JSON,
  DEFAULT_SERVER_PORT_JSON,
  PROJECT_OPTIONS,
  isJsonArray,
  isValidHttpUrl,
  type Controller,
} from "./data";

type AddControllerSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (controller: Controller) => void;
};

type FabricMapping = { id: string; controllerFabric: string; dataCenter: string };

const inputClassName =
  "h-11 rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 text-gray-800 shadow-none focus:bg-white";
const addButtonClassName =
  "border-brand-200 dark:border-brand-500/30 bg-white text-brand-emphasis hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300";

export default function AddControllerSheet({
  open,
  onOpenChange,
  onCreate,
}: AddControllerSheetProps) {
  const t = useTranslations("ciscoHyperfabric.sheet");

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 data-[side=right]:w-full data-[side=right]:max-w-none data-[side=right]:sm:max-w-3xl">
        <SheetHeader className="gap-1 border-b border-gray-200 px-6 py-5 pe-12">
          <SheetTitle className="text-base font-semibold text-gray-900">{t("title")}</SheetTitle>
          <SheetDescription className="text-sm text-gray-500">{t("subtitle")}</SheetDescription>
        </SheetHeader>
        {/* The form lives inside the popup so it resets every time the sheet closes. */}
        <ControllerForm
          onCancel={() => onOpenChange(false)}
          onCreate={(controller) => {
            onCreate(controller);
            onOpenChange(false);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}

function ControllerForm({
  onCancel,
  onCreate,
}: {
  onCancel: () => void;
  onCreate: (controller: Controller) => void;
}) {
  const t = useTranslations("ciscoHyperfabric.sheet");
  const [name, setName] = useState("");
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [authToken, setAuthToken] = useState("");
  const [project, setProject] = useState<string | null>(null);
  const [timeoutSeconds, setTimeoutSeconds] = useState("30");
  const [commonTenant, setCommonTenant] = useState("");
  const [tls, setTls] = useState(false);
  const [consoleUrl, setConsoleUrl] = useState(DEFAULT_CONSOLE_URL);
  const [apiKey, setApiKey] = useState("");
  const [fabrics, setFabrics] = useState<FabricMapping[]>([]);
  const [serverPorts, setServerPorts] = useState(DEFAULT_SERVER_PORT_JSON);
  const [inventory, setInventory] = useState(DEFAULT_INVENTORY_JSON);
  const [showToken, setShowToken] = useState(false);

  const baseUrlInvalid = baseUrl.trim() !== "" && !isValidHttpUrl(baseUrl);
  const consoleUrlInvalid = consoleUrl.trim() !== "" && !isValidHttpUrl(consoleUrl);
  const serverPortsInvalid = !isJsonArray(serverPorts);
  const inventoryInvalid = !isJsonArray(inventory);
  const canCreate =
    name.trim() !== "" &&
    isValidHttpUrl(baseUrl) &&
    !consoleUrlInvalid &&
    !serverPortsInvalid &&
    !inventoryInvalid;

  const updateFabric = (id: string, patch: Partial<FabricMapping>) =>
    setFabrics((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-10 overflow-y-auto px-6 py-6">
        <SheetSection title={t("basic.title")} description={t("basic.description")}>
          <FormRow label={t("fields.name")} required hint={t("hints.name")}>
            <Input
              value={name}
              placeholder={t("placeholders.name")}
              onChange={(event) => setName(event.target.value)}
              className={inputClassName}
            />
          </FormRow>

          <FormRow label={t("fields.baseUrl")} required hint={t("hints.baseUrl")} error={baseUrlInvalid ? t("errors.url") : undefined}>
            <Input
              value={baseUrl}
              aria-invalid={baseUrlInvalid || undefined}
              onChange={(event) => setBaseUrl(event.target.value)}
              className={inputClassName}
            />
          </FormRow>

          <FormRow label={t("fields.authToken")} hint={t("hints.authToken")}>
            <div className="relative">
              <Input
                type={showToken ? "text" : "password"}
                value={authToken}
                placeholder={t("placeholders.secret")}
                onChange={(event) => setAuthToken(event.target.value)}
                className={`${inputClassName} pe-10`}
              />
              <button
                type="button"
                aria-label={showToken ? t("hideSecret") : t("showSecret")}
                onClick={() => setShowToken((current) => !current)}
                className="absolute end-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-gray-500 hover:text-gray-800"
              >
                <EyeIcon className="size-4" />
              </button>
            </div>
          </FormRow>

          <FormRow label={t("fields.project")} hint={t("hints.project")}>
            <Select
              items={PROJECT_OPTIONS}
              value={project}
              onValueChange={(value) => setProject(value)}
            >
              <SelectTrigger className="h-11 w-full rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 text-gray-800 shadow-none">
                <SelectValue placeholder={t("placeholders.project")} />
              </SelectTrigger>
              <SelectContent>
                {PROJECT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormRow>

          <FormRow label={t("fields.gateway")} hint={t("hints.gateway")}>
            <Select items={[]} value={null} disabled>
              <SelectTrigger className="h-11 w-full rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 text-gray-400 shadow-none">
                <SelectValue placeholder={t("placeholders.gateway")} />
              </SelectTrigger>
            </Select>
          </FormRow>

          <FormRow label={t("fields.timeout")} hint={t("hints.timeout")}>
            <div className="flex h-11 min-w-0 w-full items-stretch">
              <Input
                inputMode="numeric"
                value={timeoutSeconds}
                onChange={(event) => setTimeoutSeconds(event.target.value.replace(/\D/g, ""))}
                className={`${inputClassName} min-w-0 flex-1 rounded-e-none`}
              />
              <span className="flex shrink-0 items-center rounded-e-md border border-s-0 border-gray-200 bg-gray-50 dark:bg-gray-900 px-3 text-sm text-gray-500">
                {t("seconds")}
              </span>
            </div>
          </FormRow>

          <FormRow label={t("fields.commonTenant")} hint={t("hints.commonTenant")}>
            <Input
              value={commonTenant}
              placeholder={t("placeholders.commonTenant")}
              onChange={(event) => setCommonTenant(event.target.value)}
              className={inputClassName}
            />
          </FormRow>

          <FormRow label={t("fields.tls")} hint={t("hints.tls")}>
            <div className="flex items-center gap-3">
              <Switch checked={tls} onCheckedChange={(checked) => setTls(checked)} aria-label={t("fields.tls")} />
              <span className="text-sm text-gray-600">{tls ? t("tlsEnabled") : t("tlsDisabled")}</span>
            </div>
          </FormRow>
        </SheetSection>

        <SheetSection title={t("console.title")} description={t("console.description")}>
          <FormRow label={t("fields.consoleUrl")} hint={t("hints.consoleUrl")} error={consoleUrlInvalid ? t("errors.url") : undefined}>
            <Input
              value={consoleUrl}
              aria-invalid={consoleUrlInvalid || undefined}
              onChange={(event) => setConsoleUrl(event.target.value)}
              className={inputClassName}
            />
          </FormRow>

          <FormRow label={t("fields.apiKey")} hint={t("hints.apiKey")}>
            <Input
              type="password"
              value={apiKey}
              placeholder={t("placeholders.secret")}
              onChange={(event) => setApiKey(event.target.value)}
              className={inputClassName}
            />
          </FormRow>
        </SheetSection>

        <SheetSection
          title={t("fabrics.title")}
          description={t("fabrics.description")}
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setFabrics((current) => [...current, { id: crypto.randomUUID(), controllerFabric: "", dataCenter: "" }])
              }
              className={cn(appOutlineButtonClass, addButtonClassName, "shrink-0")}
            >
              <PlusIcon className="size-4" />
              {t("fabrics.add")}
            </Button>
          }
        >
          {fabrics.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-md border border-dashed border-gray-300 bg-white px-6 py-8 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                <ServerStackIcon className="size-5" />
              </span>
              <p className="text-sm font-semibold text-gray-900">{t("fabrics.emptyTitle")}</p>
              <p className="max-w-sm text-sm text-gray-500">{t("fabrics.emptyHint")}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {fabrics.map((row) => (
                <div key={row.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-3">
                  <Input
                    value={row.controllerFabric}
                    placeholder={t("fabrics.controllerFabric")}
                    onChange={(event) => updateFabric(row.id, { controllerFabric: event.target.value })}
                    className={inputClassName}
                  />
                  <Input
                    value={row.dataCenter}
                    placeholder={t("fabrics.dataCenter")}
                    onChange={(event) => updateFabric(row.id, { dataCenter: event.target.value })}
                    className={inputClassName}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("fabrics.remove")}
                    onClick={() => setFabrics((current) => current.filter((item) => item.id !== row.id))}
                    className="text-brand-magenta-500 hover:bg-brand-magenta-50 hover:text-brand-magenta-600"
                  >
                    <TrashBinIcon className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </SheetSection>

        <SheetSection title={t("serverPorts.title")} description={t("serverPorts.description")}>
          <JsonField
            hint={t("serverPorts.hint")}
            value={serverPorts}
            invalid={serverPortsInvalid}
            errorText={t("errors.jsonArray")}
            onChange={setServerPorts}
          />
        </SheetSection>

        <SheetSection title={t("inventory.title")} description={t("inventory.description")}>
          <JsonField
            hint={t("inventory.hint")}
            value={inventory}
            invalid={inventoryInvalid}
            errorText={t("errors.jsonArray")}
            onChange={setInventory}
          />
        </SheetSection>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className={cn(appOutlineButtonClass, "min-w-24")}
        >
          {t("cancel")}
        </Button>
        <Button
          type="button"
          disabled={!canCreate}
          onClick={() =>
            onCreate({
              id: crypto.randomUUID(),
              name: name.trim(),
              gateway: "",
              commonTenant: commonTenant.trim(),
              fabrics: fabrics.length,
              status: "pending",
            })
          }
          className="min-w-24"
        >
          {t("create")}
        </Button>
      </div>
    </>
  );
}

function SheetSection({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function FormRow({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center gap-1.5 text-sm font-medium text-gray-600">
        <span>
          {label}
          {required ? <span className="ms-0.5 text-brand-magenta-500">*</span> : null}
        </span>
        <HintTooltip hint={hint} className="size-5" />
      </div>
      <div className="min-w-0 w-full">
        {children}
        {error ? <p className="mt-1 text-xs text-brand-magenta-500">{error}</p> : null}
      </div>
    </div>
  );
}

function JsonField({
  hint,
  value,
  invalid,
  errorText,
  onChange,
}: {
  hint: string;
  value: string;
  invalid: boolean;
  errorText: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-gray-500">{hint}</p>
      <Textarea
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        className="min-h-44 rounded-md border-gray-200 bg-gray-50 dark:bg-gray-900 font-mono text-xs text-gray-800 shadow-none focus:bg-white"
      />
      {invalid ? <p className="text-xs text-brand-magenta-500">{errorText}</p> : null}
    </div>
  );
}

