"use client";

import {
  appCompactOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import {
  listingTableBodyCellClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import type { HarnessId } from "@/components/main/paas-journeys/mock/harness-catalog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { networkDetailWideSheetClass } from "@/components/main/infrastructure/network/shared/network-detail-sheet-classes";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import {
  parseProfileSessions,
  seedProfileSessions,
  type HarnessProfileSession,
} from "../lib/harness-models";

interface HarnessProfileSectionProps {
  harnessId: HarnessId;
  sessions: HarnessProfileSession[];
  onChange: (sessions: HarnessProfileSession[]) => void;
}

const headerCell = listingTableHeaderCellClass;
const cell = listingTableBodyCellClass;

export default function HarnessProfileSection({
  harnessId,
  sessions,
  onChange,
}: HarnessProfileSectionProps) {
  const t = useTranslations("aiModels.modelServing.harness.wizard.profile");
  const fileRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<HarnessProfileSession | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "destructive"; text: string } | null>(
    null,
  );

  function download() {
    const blob = new Blob([JSON.stringify({ harness: harnessId, sessions }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${harnessId}-profile.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function upload(file: File) {
    const parsed = parseProfileSessions(await file.text());
    if (!parsed) {
      setNotice({ kind: "destructive", text: t("uploadInvalid") });
      return;
    }
    onChange(parsed);
    setNotice({ kind: "success", text: t("uploadSuccess", { count: parsed.length }) });
  }

  function saveEditing() {
    if (!editing) return;
    onChange(sessions.map((s) => (s.id === editing.id ? editing : s)));
    setEditing(null);
    setNotice({ kind: "success", text: t("saved") });
  }

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground-xs">{t("hint")}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" className={appCompactOutlineButtonClass} onClick={download}>
          {t("download")}
        </Button>
        <Button
          type="button"
          className={appCompactOutlineButtonClass}
          onClick={() => fileRef.current?.click()}
        >
          {t("upload")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            onChange(seedProfileSessions(harnessId));
            setNotice(null);
          }}
        >
          {t("reset")}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
        />
      </div>

      {notice ? (
        <Alert variant={notice.kind}>
          <AlertDescription>{notice.text}</AlertDescription>
        </Alert>
      ) : null}

      <ListingTableShell>
        <Table>
          <ListingTableHeaderRow>
            <TableCell isHeader className={headerCell}>
              {t("session")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("turns")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              {t("firstPrompt")}
            </TableCell>
            <TableCell isHeader className={headerCell}>
              <span className="sr-only">{t("actions")}</span>
            </TableCell>
          </ListingTableHeaderRow>
          <TableBody>
            {sessions.length === 0 ? (
              <TableRow>
                <TableCell className={cell} colSpan={4}>
                  <span className="text-muted-foreground-xs">{t("empty")}</span>
                </TableCell>
              </TableRow>
            ) : (
              sessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell className={cell}>{session.title}</TableCell>
                  <TableCell className={cell}>
                    <Badge variant="light" color="gray" size="sm">
                      {session.turns.length}
                    </Badge>
                  </TableCell>
                  <TableCell className={`${cell} max-w-64 truncate`}>
                    {session.turns[0]?.content ?? "—"}
                  </TableCell>
                  <TableCell className={`${cell} text-end`}>
                    <Button
                      type="button"
                      className={appCompactPrimaryButtonClass}
                      onClick={() => setEditing(structuredClone(session))}
                    >
                      {t("inspect")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </ListingTableShell>

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" className={networkDetailWideSheetClass}>
          <SheetHeader>
            <SheetTitle>{editing?.title}</SheetTitle>
            <SheetDescription>{t("editHint")}</SheetDescription>
          </SheetHeader>
          <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-4 pe-1">
            {editing?.turns.map((turn, index) => (
              <div key={index} className="space-y-1">
                <Badge variant="light" color={turn.role === "user" ? "info" : "primary"} size="sm">
                  {t(`roles.${turn.role}`)}
                </Badge>
                <Textarea
                  rows={2}
                  value={turn.content}
                  onChange={(event) =>
                    setEditing((current) =>
                      current
                        ? {
                            ...current,
                            turns: current.turns.map((t2, i) =>
                              i === index ? { ...t2, content: event.target.value } : t2,
                            ),
                          }
                        : current,
                    )
                  }
                />
              </div>
            ))}
          </div>
          <SheetFooter className="border-t border-gray-200 pt-4 dark:border-gray-800">
            <Button
              type="button"
              className={appCompactOutlineButtonClass}
              onClick={() => setEditing(null)}
            >
              {t("cancel")}
            </Button>
            <Button type="button" className={appCompactPrimaryButtonClass} onClick={saveEditing}>
              {t("save")}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
