import type { DocArticle, DocArticleId, DocNavGroup } from "./types";

export const DOC_NAV_GROUPS: readonly DocNavGroup[] = [
  { id: "gettingStarted", articleIds: ["overview", "compartments"] },
  {
    id: "gpuAsService",
    articleIds: ["gpuInstances", "fileSystems", "network"],
  },
  { id: "modelAsService", articleIds: ["notebooks", "modelService"] },
  { id: "managedAi", articleIds: ["managedAiOverview"] },
  { id: "account", articleIds: ["billing", "entraId"] },
];

export const DOC_ARTICLES: readonly DocArticle[] = [
  {
    id: "overview",
    groupId: "gettingStarted",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "compartments",
    groupId: "gettingStarted",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "gpuInstances",
    groupId: "gpuAsService",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "fileSystems",
    groupId: "gpuAsService",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "network",
    groupId: "gpuAsService",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "notebooks",
    groupId: "modelAsService",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "modelService",
    groupId: "modelAsService",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "managedAiOverview",
    groupId: "managedAi",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "billing",
    groupId: "account",
    sections: ["s1", "s2", "s3"],
  },
  {
    id: "entraId",
    groupId: "account",
    sections: ["s1", "s2", "s3"],
  },
];

export const DEFAULT_DOC_ARTICLE_ID: DocArticleId = "overview";

export function getDocArticle(id: DocArticleId): DocArticle {
  return DOC_ARTICLES.find((article) => article.id === id) ?? DOC_ARTICLES[0];
}