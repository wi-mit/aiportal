"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyIcon, ExternalLinkIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { cn } from "@/utils";
import { useCallback, useEffect, useState } from "react";
import { fetchJupyterDemoAccessToken } from "../lib/jupyter-demo-access";
import { copyNotebookWorkspaceUrl } from "../lib/open-notebook-workspace";

interface NotebookWorkspaceAccessCardProps {
  notebookId: string;
  openUrl: string | null;
  canOpen: boolean;
  canShowUrl: boolean;
  linked: boolean;
  accessTokenConfigured: boolean;
  onOpen: () => void;
  className?: string;
}

export default function NotebookWorkspaceAccessCard({
  notebookId,
  openUrl,
  canOpen,
  canShowUrl,
  linked,
  accessTokenConfigured,
  onOpen,
  className,
}: NotebookWorkspaceAccessCardProps) {
  const t = useTranslations("aiModels.notebooks.details.workspaceAccess");
  const [urlCopied, setUrlCopied] = useState(false);
  const [tokenCopied, setTokenCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [loadingToken, setLoadingToken] = useState(false);
  const [tokenLoadFailed, setTokenLoadFailed] = useState(false);

  const showTokenControls = linked && accessTokenConfigured;

  useEffect(() => {
    setToken(null);
    setRevealed(false);
    setTokenLoadFailed(false);
  }, [notebookId]);

  const ensureToken = useCallback(async (): Promise<string | null> => {
    if (token) {
      return token;
    }
    setLoadingToken(true);
    setTokenLoadFailed(false);
    try {
      const value = await fetchJupyterDemoAccessToken(notebookId);
      if (value) {
        setToken(value);
        return value;
      }
      setTokenLoadFailed(true);
      return null;
    } finally {
      setLoadingToken(false);
    }
  }, [notebookId, token]);

  const handleCopyUrl = async () => {
    if (!openUrl) {
      return;
    }
    const ok = await copyNotebookWorkspaceUrl(openUrl);
    if (ok) {
      setUrlCopied(true);
      window.setTimeout(() => setUrlCopied(false), 2000);
    }
  };

  const handleToggleReveal = async () => {
    if (revealed) {
      setRevealed(false);
      return;
    }
    const value = await ensureToken();
    if (value) {
      setRevealed(true);
    }
  };

  const handleCopyToken = async () => {
    const value = revealed && token ? token : await ensureToken();
    if (!value) {
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setTokenCopied(true);
      window.setTimeout(() => setTokenCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const urlDisplay = canShowUrl && openUrl ? openUrl : t("urlUnavailable");
  const maskedToken = "••••••••••••••";
  const tokenDisplay = revealed && token ? token : maskedToken;

  return (
    <section
      className={cn(
        "flex h-full min-h-0 flex-col rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <h2 className="text-sm font-semibold text-brand-emphasis">{t("title")}</h2>
        <p className="mt-1 text-muted-foreground-xs text-xs">{t("subtitle")}</p>
      </div>
      <div className="space-y-4 px-4 py-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground-xs">{t("urlLabel")}</p>
          <div className="mt-1.5 flex gap-2">
            <Input
              readOnly
              value={urlDisplay}
              className="min-w-0 flex-1 font-mono text-xs"
              aria-label={t("urlLabel")}
            />
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              disabled={!canShowUrl || !openUrl}
              onClick={() => void handleCopyUrl()}
              aria-label={t("copyUrl")}
            >
              <CopyIcon className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              disabled={!canOpen || !openUrl}
              onClick={() => {
                if (openUrl && canOpen) {
                  onOpen();
                }
              }}
              aria-label={t("openUrl")}
            >
              <ExternalLinkIcon className="size-4" />
            </Button>
          </div>
          {urlCopied ? (
            <p className="mt-1 text-xs text-brand-cyan-600 dark:text-brand-cyan-400">{t("urlCopied")}</p>
          ) : null}
          {canShowUrl && openUrl && !canOpen ? (
            <p className="mt-1 text-muted-foreground-xs text-xs">{t("urlStartNotebookHint")}</p>
          ) : null}
        </div>

        <div>
          <p className="text-xs font-medium text-muted-foreground-xs">{t("tokenLabel")}</p>
          {showTokenControls ? (
            <>
              <div className="mt-1.5 flex gap-2">
                <Input
                  readOnly
                  type={revealed ? "text" : "password"}
                  value={tokenDisplay}
                  className="min-w-0 flex-1 font-mono text-xs"
                  aria-label={t("tokenLabel")}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon-lg"
                  disabled={loadingToken}
                  onClick={() => void handleToggleReveal()}
                  aria-label={revealed ? t("tokenHide") : t("tokenReveal")}
                >
                  {revealed ? <EyeCloseIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-lg"
                  disabled={loadingToken}
                  onClick={() => void handleCopyToken()}
                  aria-label={t("tokenCopy")}
                >
                  <CopyIcon className="size-4" />
                </Button>
              </div>
              {tokenCopied ? (
                <p className="mt-1 text-xs text-brand-cyan-600 dark:text-brand-cyan-400">
                  {t("tokenCopied")}
                </p>
              ) : null}
              {tokenLoadFailed ? (
                <p className="mt-1 text-xs text-brand-magenta-600 dark:text-brand-magenta-400">
                  {t("tokenLoadFailed")}
                </p>
              ) : null}
              <p className="mt-1.5 text-muted-foreground-xs text-xs">{t("tokenAuthRequired")}</p>
            </>
          ) : (
            <>
              <p className="mt-1.5 text-sm font-medium text-gray-900 dark:text-white/90">
                {linked ? t("tokenManagedByJupyter") : t("tokenUnavailable")}
              </p>
              <p className="mt-1.5 text-muted-foreground-xs text-xs">
                {linked ? t("tokenManagedByJupyterHelp") : t("tokenUnavailableHelp")}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
