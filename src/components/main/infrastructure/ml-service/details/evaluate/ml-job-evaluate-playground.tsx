"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import PlaygroundResponseStats from "@/components/main/ai-models/playground/playground-response-stats";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { GearTwoIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { statsFromEvaluationResult } from "../../lib/evaluation-playground-stats";
import type {
  DemoEvaluationResult,
  DemoEvaluationSample,
  MlEvaluationTask,
} from "../../lib/evaluation-types";
import type { MlJobRecord } from "../../mock/types";
import EvaluationResultPanel from "./evaluation-result-panel";
import MlEvaluationSessionPanel from "./ml-evaluation-session-panel";
import TaskEvalInteractive from "./task-eval-interactive";

interface MlJobEvaluatePlaygroundProps {
  job: MlJobRecord;
  task: MlEvaluationTask;
  samples: DemoEvaluationSample[];
  artifactName: string;
  activeResult: DemoEvaluationResult | null;
  running: boolean;
  validationError: string | null;
  onRun: (sampleId: string) => void;
}

export default function MlJobEvaluatePlayground({
  job,
  task,
  samples,
  artifactName,
  activeResult,
  running,
  validationError,
  onRun,
}: MlJobEvaluatePlaygroundProps) {
  const tPlay = useTranslations("aiModels.playground");
  const tp = useTranslations("mlService.details.evaluate.playground");

  const [mobileSessionOpen, setMobileSessionOpen] = useState(false);
  const stats = useMemo(() => statsFromEvaluationResult(activeResult), [activeResult]);

  const shellHeight =
    "h-[clamp(26rem,calc(100dvh-14.5rem),44rem)] min-h-[26rem] max-h-[44rem]";

  const emptyHint =
    task === "image-classification"
      ? tp("emptyImage")
      : tp("emptyResult");

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1.28fr)_minmax(14rem,0.72fr)] xl:items-stretch",
          shellHeight,
        )}
      >
        <div className="app-surface-card flex min-h-[22rem] min-w-0 flex-col overflow-hidden p-4 shadow-theme-xs xl:min-h-0 xl:h-full">
          <p className="mb-3 shrink-0 text-sm font-semibold text-brand-emphasis">
            {tp("testInputTitle")}
          </p>
          <div className="custom-scrollbar-thin scrollbar-gutter-stable min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <TaskEvalInteractive
              task={task}
              samples={samples}
              activeResult={activeResult}
              running={running}
              validationError={validationError}
              onRun={onRun}
              hideResultPanel
              bareInput
            />
          </div>
        </div>

        <div className="app-surface-card hidden min-h-0 min-w-0 flex-col overflow-hidden p-4 xl:flex">
          <p className="mb-3 shrink-0 text-sm font-semibold text-brand-emphasis">
            {tp("sessionTitle")}
          </p>
          <div className="custom-scrollbar-thin scrollbar-gutter-stable min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <MlEvaluationSessionPanel
              job={job}
              task={task}
              artifactName={artifactName}
              sampleCount={samples.length}
            />
          </div>
        </div>

        <aside className="app-surface-card flex min-h-0 min-w-0 flex-col overflow-hidden p-4 xl:h-full">
          <p className="mb-3 shrink-0 text-sm font-semibold text-brand-emphasis">
            {tp("resultTitle")}
          </p>
          <div className="custom-scrollbar-thin scrollbar-gutter-stable min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain">
            <EvaluationResultPanel
              result={activeResult}
              running={running}
              taskEmptyHint={emptyHint}
            />
            <div>
              <p className="mb-2 text-sm font-semibold text-brand-emphasis">
                {tPlay("sidebar.stats")}
              </p>
              <PlaygroundResponseStats
                stats={stats}
                modelName={artifactName}
                compact
              />
            </div>
          </div>
          <p className="mt-3 shrink-0 text-pretty text-muted-foreground-xs leading-snug">
            {tp("simulatedNote")}
          </p>
        </aside>
      </div>

      <div className="flex flex-wrap gap-2 xl:hidden">
        <Button
          type="button"
          variant="outline"
          className={cn(appOutlineButtonClass, "flex-1")}
          onClick={() => setMobileSessionOpen(true)}
        >
          <GearTwoIcon className="size-4" />
          {tp("mobileSession")}
        </Button>
      </div>

      <Sheet open={mobileSessionOpen} onOpenChange={setMobileSessionOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] gap-0 overflow-y-auto p-0">
          <SheetHeader className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <SheetTitle>{tp("sessionTitle")}</SheetTitle>
          </SheetHeader>
          <div className="px-6 py-5">
            <MlEvaluationSessionPanel
              job={job}
              task={task}
              artifactName={artifactName}
              sampleCount={samples.length}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}