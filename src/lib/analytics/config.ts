export interface AnalyticsConfig {
  gtmId: string | null;
  gaId: string | null;
}

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

function readEnv(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) {
      return value;
    }
  }
  return "";
}

export function getAnalyticsConfig(): AnalyticsConfig {
  const rawGtm = readEnv("GTM_CONTAINER_ID", "NEXT_PUBLIC_GTM_ID");
  const rawGa = readEnv("GA_MEASUREMENT_ID", "NEXT_PUBLIC_GA_MEASUREMENT_ID");

  const gtmId = GTM_ID_PATTERN.test(rawGtm) ? rawGtm.toUpperCase() : null;
  const gaId = GA_ID_PATTERN.test(rawGa) ? rawGa.toUpperCase() : null;

  return { gtmId, gaId };
}
