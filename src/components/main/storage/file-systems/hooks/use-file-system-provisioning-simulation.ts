"use client";

import { useCallback, useEffect, useRef } from "react";
import { FILE_SYSTEM_PROVISIONING_STAGES } from "../mock/types";
import {
  FILE_SYSTEM_STORAGE_KEYS,
  readJsonStorage,
  writeJsonStorage,
} from "../lib/persistence";
import { useFileSystemStore } from "./use-file-system-store";
import {
  PROVISIONING_FINAL_PAUSE_MS,
  pickPersistedProvisioningMeta,
  resolveProvisioningStageMs,
} from "@/lib/provisioning-demo-timing";

const FINAL_PAUSE_MS = PROVISIONING_FINAL_PAUSE_MS;
const STAGE_COUNT = FILE_SYSTEM_PROVISIONING_STAGES.length;

export function useFileSystemProvisioningSimulation({
  fileSystemId,
  stageMs: stageMsOverride,
}: {
  fileSystemId: string;
  stageMs?: number;
}) {
  const {
    hydrated,
    setProvisioningState,
    updateFileSystemRecord,
    updateExportStatus,
    updateMountTargetStatus,
    getFileSystem,
    GITEXport,
    getMountTarget,
  } = useFileSystemStore();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef<string | null>(null);
  const getFileSystemRef = useRef(getFileSystem);
  getFileSystemRef.current = getFileSystem;
  const stageMsRef = useRef(
    stageMsOverride ??
      resolveProvisioningStageMs("standard", STAGE_COUNT),
  );
  stageMsRef.current =
    stageMsOverride ??
    getFileSystemRef.current(fileSystemId)?.provisioning?.stageMs ??
    stageMsRef.current;

  const storageKey = `${FILE_SYSTEM_STORAGE_KEYS.provisioningPrefix}${fileSystemId}`;

  const persist = useCallback(
    (stageIndex: number, failed: boolean, failureMessage?: string) => {
      const existing = getFileSystemRef.current(fileSystemId)?.provisioning;
      const state = {
        stageIndex,
        failed,
        ...(failureMessage ? { failureMessage } : {}),
        ...pickPersistedProvisioningMeta(existing),
        startedAt: existing?.startedAt ?? new Date().toISOString(),
      };
      setProvisioningState(fileSystemId, state);
      writeJsonStorage(storageKey, state);
    },
    [fileSystemId, setProvisioningState, storageKey],
  );

  const persistRef = useRef(persist);
  persistRef.current = persist;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const completeRef = useRef(() => {});
  completeRef.current = () => {
    clearTimer();
    sequenceRef.current = null;
    const row = getFileSystemRef.current(fileSystemId);
    if (!row || row.lifecycleStatus === "ACTIVE") {
      return;
    }
    const completedAt = new Date().toISOString();
    const prov = {
      stageIndex: STAGE_COUNT,
      failed: false,
      completedAt,
      ...pickPersistedProvisioningMeta(row.provisioning),
      startedAt: row.provisioning?.startedAt ?? completedAt,
    };
    setProvisioningState(fileSystemId, prov);
    writeJsonStorage(storageKey, prov);

    const exportRow = row.exportIds[0] ? GITEXport(row.exportIds[0]) : undefined;
    if (exportRow) {
      updateExportStatus(exportRow.id, "ACTIVE");
    }
    const mt = row.primaryMountTargetId
      ? getMountTarget(row.primaryMountTargetId)
      : undefined;
    if (row.primaryMountTargetId && mt?.lifecycleStatus === "PROVISIONING") {
      updateMountTargetStatus(row.primaryMountTargetId, "ACTIVE");
    }

    updateFileSystemRecord(fileSystemId, {
      lifecycleStatus: "ACTIVE",
      provisioning: prov,
      nfsEndpoint: mt?.privateIpv4 ?? row.nfsEndpoint ?? "10.24.2.20",
      activity: [
        {
          id: `evt-${row.id}-ready`,
          timestamp: completedAt,
          summary: "File system ready",
        },
        ...row.activity,
      ],
    });
  };

  const runSequence = useCallback(
    (fromIndex: number) => {
      clearTimer();

      const advance = (index: number) => {
        const row = getFileSystemRef.current(fileSystemId);
        if (!row || row.lifecycleStatus === "ACTIVE" || row.lifecycleStatus === "FAILED") {
          sequenceRef.current = null;
          return;
        }

        if (index >= STAGE_COUNT) {
          timerRef.current = setTimeout(() => {
            completeRef.current();
          }, FINAL_PAUSE_MS);
          return;
        }

        persistRef.current(index, false);
        timerRef.current = setTimeout(() => {
          advance(index + 1);
        }, stageMsRef.current);
      };

      advance(fromIndex);
    },
    [clearTimer, fileSystemId],
  );

  const runSequenceRef = useRef(runSequence);
  runSequenceRef.current = runSequence;

  const retry = useCallback(() => {
    clearTimer();
    sequenceRef.current = null;
    const existing = getFileSystemRef.current(fileSystemId)?.provisioning;
    const reset = {
      stageIndex: 0,
      failed: false,
      ...pickPersistedProvisioningMeta(existing),
      startedAt: existing?.startedAt ?? new Date().toISOString(),
    };
    writeJsonStorage(storageKey, reset);
    updateFileSystemRecord(fileSystemId, {
      lifecycleStatus: "PROVISIONING",
      provisioning: reset,
    });
    sequenceRef.current = fileSystemId;
    runSequence(0);
  }, [clearTimer, fileSystemId, runSequence, storageKey, updateFileSystemRecord]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    const row = getFileSystemRef.current(fileSystemId);
    if (!row?.provisioning) {
      return;
    }

    if (row.lifecycleStatus === "ACTIVE" || row.lifecycleStatus === "FAILED") {
      return;
    }

    if (sequenceRef.current === fileSystemId && timerRef.current !== null) {
      return;
    }

    const saved = readJsonStorage<{ stageIndex: number; failed: boolean } | null>(
      storageKey,
      null,
    );

    if (saved?.failed || row.provisioning.failed) {
      return;
    }

    let startIndex = saved?.stageIndex ?? row.provisioning.stageIndex ?? 0;

    if (startIndex >= STAGE_COUNT) {
      sequenceRef.current = fileSystemId;
      completeRef.current();
      return;
    }

    startIndex = Math.min(startIndex, STAGE_COUNT - 1);

    if (row.lifecycleStatus === "PROVISIONING") {
      sequenceRef.current = fileSystemId;
      runSequenceRef.current(startIndex);
    }

    return () => {
      clearTimer();
      if (sequenceRef.current === fileSystemId) {
        sequenceRef.current = null;
      }
    };
  }, [clearTimer, fileSystemId, hydrated, storageKey]);

  return { retry };
}