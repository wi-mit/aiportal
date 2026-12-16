export const GPU_DETAILS_TABS = [
  "overview",
  "monitoring",
  "storage",
  "networking",
  "access",
  "endpoints",
  "activity",
] as const;

export type GpuDetailsTab = (typeof GPU_DETAILS_TABS)[number];

export function parseDetailsTab(value: string | null): GpuDetailsTab {
  if (value && GPU_DETAILS_TABS.includes(value as GpuDetailsTab)) {
    return value as GpuDetailsTab;
  }
  return "overview";
}