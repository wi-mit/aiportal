/** GiB → mebibytes (1024-based). */
export function gibToMib(gib: number): number {
  return Math.round(gib * 1024);
}

export function mibToGib(mib: number): number {
  return mib / 1024;
}

export function formatMemoryCustomer(mib: number): string {
  const gib = mibToGib(mib);
  const rounded = Math.abs(gib - Math.round(gib)) < 0.01 ? Math.round(gib) : Number(gib.toFixed(1));
  return `${rounded} GiB`;
}

export function formatMemoryTooltip(mib: number): string {
  return `${formatMemoryCustomer(mib)} (${mib} MiB)`;
}