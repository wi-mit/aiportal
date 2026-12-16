import { cn } from "@/utils";

/** Wide side sheet (~75% viewport) for tabular rule/route editors. */
export const networkDetailWideSheetClass = cn(
  "flex w-full flex-col overflow-y-auto",
  "data-[side=right]:w-full data-[side=right]:max-w-none data-[side=right]:sm:w-3/4 data-[side=right]:sm:max-w-none",
);

/** Two-column form grid inside wide network sheets. */
export const networkDetailFormGridClass = "grid gap-4 sm:grid-cols-2";

export const networkEditorTableWrapClass =
  "app-surface-table custom-scrollbar overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800";

export const networkEditorTableClass = "w-full min-w-[44rem] border-collapse text-sm";

export const networkEditorThClass =
  "px-3 pb-2 pt-3 text-start text-xs font-medium text-muted-foreground whitespace-nowrap";

export const networkEditorTdClass = "min-w-0 px-3 py-2 align-middle";

export const networkEditorActionTdClass = "w-11 px-1 py-2 text-center align-middle";

export const networkEditorBodyTrClass =
  "border-t border-gray-200 dark:border-gray-800 [&:first-child]:border-t-0";