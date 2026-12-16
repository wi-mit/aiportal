import { getInstanceDisplayName } from "@/components/main/infrastructure/gpu-instances/lib/instance-record";
import { SEED_GPU_INSTANCES } from "@/components/main/infrastructure/gpu-instances/mock/seed-instances";

export type HeaderSearchGroup = "pages" | "resources";

export type HeaderSearchHit = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  group: HeaderSearchGroup;
};

const HEADER_SEARCH_PAGES: { id: string; href: string; titleKey: string }[] = [
  { id: "overview", href: "/", titleKey: "infrastructureOverview" },
  { id: "gpu-instances", href: "/infrastructure/gpu-instances", titleKey: "gpuInstances" },
  { id: "create-instance", href: "/compute/instances/create", titleKey: "createInstance" },
  { id: "notebooks", href: "/ai-models/notebooks", titleKey: "notebooks" },
  { id: "billing", href: "/billing", titleKey: "consoleBilling" },
  { id: "billing-cost", href: "/billing/cost-usage", titleKey: "billingCostUsage" },
  { id: "support", href: "/support", titleKey: "supportMenu" },
  { id: "chat", href: "/support/chat", titleKey: "chat" },
  { id: "docs", href: "/docs", titleKey: "docs" },
  { id: "faq", href: "/faq", titleKey: "faq" },
];

const NAMED_RESOURCES: {
  id: string;
  href: string;
  title: string;
  kind: "gpuInstance" | "workload";
  keywords: string[];
}[] = [
  {
    id: "named-gpu-training-01",
    href: "/infrastructure/gpu-instances?q=gpu-training-01",
    title: "gpu-training-01",
    kind: "gpuInstance",
    keywords: ["gpu-training-01", "training", "gpu"],
  },
  {
    id: "named-ai-train-worker-01",
    href: "/",
    title: "ai-train-worker-01",
    kind: "workload",
    keywords: ["ai-train-worker-01", "workload", "train"],
  },
];

function matches(haystack: string, query: string) {
  return haystack.toLowerCase().includes(query);
}

export function buildHeaderSearchHits(
  rawQuery: string,
  pageTitle: (key: string) => string,
  resourceKind: (kind: "gpuInstance" | "workload") => string,
  searchInstancesLabel: (query: string) => string,
): HeaderSearchHit[] {
  const query = rawQuery.trim().toLowerCase();
  const hits: HeaderSearchHit[] = [];

  for (const page of HEADER_SEARCH_PAGES) {
    const title = pageTitle(page.titleKey);
    if (!query || matches(title, query) || matches(page.titleKey, query) || matches(page.href, query)) {
      hits.push({
        id: page.id,
        href: page.href,
        title,
        group: "pages",
      });
    }
  }

  for (const resource of NAMED_RESOURCES) {
    if (
      !query ||
      matches(resource.title, query) ||
      resource.keywords.some((keyword) => matches(keyword, query))
    ) {
      hits.push({
        id: resource.id,
        href: resource.href,
        title: resource.title,
        subtitle: resourceKind(resource.kind),
        group: "resources",
      });
    }
  }

  for (const instance of SEED_GPU_INSTANCES) {
    const display = getInstanceDisplayName(instance);
    const technical = instance.form.instanceName;
    if (
      !query ||
      matches(display, query) ||
      matches(technical, query) ||
      matches(instance.id, query)
    ) {
      hits.push({
        id: instance.id,
        href: `/infrastructure/gpu-instances/${instance.id}`,
        title: display,
        subtitle: resourceKind("gpuInstance"),
        group: "resources",
      });
    }
  }

  if (query) {
    const alreadyListsQuery = hits.some((hit) => hit.href.includes(`q=${encodeURIComponent(rawQuery.trim())}`));
    if (!alreadyListsQuery) {
      hits.push({
        id: `listing-q-${query}`,
        href: `/infrastructure/gpu-instances?q=${encodeURIComponent(rawQuery.trim())}`,
        title: searchInstancesLabel(rawQuery.trim()),
        group: "resources",
      });
    }
  }

  const limit = query ? 8 : 6;
  return hits.slice(0, limit);
}
