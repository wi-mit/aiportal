export type DocArticleId =
  | "overview"
  | "compartments"
  | "gpuInstances"
  | "fileSystems"
  | "network"
  | "notebooks"
  | "modelService"
  | "managedAiOverview"
  | "billing"
  | "entraId";

export type DocGroupId =
  | "gettingStarted"
  | "gpuAsService"
  | "modelAsService"
  | "managedAi"
  | "account";

export type DocSectionId = "s1" | "s2" | "s3";

export interface DocNavGroup {
  id: DocGroupId;
  articleIds: readonly DocArticleId[];
}

export interface DocArticle {
  id: DocArticleId;
  groupId: DocGroupId;
  sections: readonly DocSectionId[];
}

export interface DocsNavProps {
  groups: readonly DocNavGroup[];
  articles: readonly DocArticle[];
  selectedId: DocArticleId;
  query: string;
  onQueryChange: (value: string) => void;
  onSelect: (id: DocArticleId) => void;
}

export interface DocArticleViewProps {
  article: DocArticle;
}