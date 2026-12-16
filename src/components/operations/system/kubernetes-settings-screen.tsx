"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BoxIcon,
  CloudIcon,
  PencilIcon,
  PlusIcon,
  RegenerateIcon,
  SearchIcon,
} from "@/icons";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import { configurationNestedCrumbs } from "@/components/operations/operations-crumbs";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { formatTimestamp } from "@/components/operations/user-management/data";
import {
  K8S_VERSIONS,
  PROVIDER_CREDENTIALS,
  type K8sVersion,
  type ProviderCredential,
} from "./data";
import K8sVersionDialog from "./k8s-version-dialog";
import ProviderCredentialDialog from "./provider-credential-dialog";
import {
  SortButton,
  TablePagination,
  nextSort,
  pageCountFor,
  paginate,
  sortRows,
  type SortState,
} from "./table-controls";

type TabValue = "versions" | "providers";
type VersionSortKey = "name" | "modifiedAt" | "status" | "clusterType";
type ProviderSortKey = "name" | "provider" | "credentialType" | "createdAt";

function compareVersions(a: K8sVersion, b: K8sVersion, key: VersionSortKey): number {
  switch (key) {
    case "name":
      return a.name.localeCompare(b.name, undefined, { numeric: true });
    case "modifiedAt":
      return a.modifiedAt.localeCompare(b.modifiedAt);
    case "status":
      return a.status.localeCompare(b.status);
    case "clusterType":
      return a.clusterType.localeCompare(b.clusterType);
  }
}

function compareProviders(a: ProviderCredential, b: ProviderCredential, key: ProviderSortKey): number {
  switch (key) {
    case "name":
      return a.name.localeCompare(b.name);
    case "provider":
      return a.provider.localeCompare(b.provider);
    case "credentialType":
      return a.credentialType.localeCompare(b.credentialType);
    case "createdAt":
      return a.createdAt.getTime() - b.createdAt.getTime();
  }
}

export default function KubernetesSettingsScreen() {
  const t = useTranslations("system.kubernetes");
  const tCommon = useTranslations("operations.common");
  const [tab, setTab] = useState<TabValue>("versions");
  const [refreshKey, setRefreshKey] = useState(0);
  const [versions, setVersions] = useState<K8sVersion[]>(K8S_VERSIONS);
  const [credentials, setCredentials] = useState<ProviderCredential[]>(PROVIDER_CREDENTIALS);
  const [versionOpen, setVersionOpen] = useState(false);
  const [editingVersion, setEditingVersion] = useState<K8sVersion | null>(null);
  const [credentialOpen, setCredentialOpen] = useState(false);
  const [editingCredential, setEditingCredential] = useState<ProviderCredential | null>(null);

  const openNewVersion = () => {
    setEditingVersion(null);
    setVersionOpen(true);
  };
  const openEditVersion = (version: K8sVersion) => {
    setEditingVersion(version);
    setVersionOpen(true);
  };
  const openNewCredential = () => {
    setEditingCredential(null);
    setCredentialOpen(true);
  };
  const openEditCredential = (credential: ProviderCredential) => {
    setEditingCredential(credential);
    setCredentialOpen(true);
  };

  const saveVersion = (version: K8sVersion) => {
    setVersions((current) => {
      const exists = current.some((item) => item.id === version.id);
      return exists
        ? current.map((item) => (item.id === version.id ? version : item))
        : [version, ...current];
    });
  };
  const saveCredential = (credential: ProviderCredential) => {
    setCredentials((current) => {
      const exists = current.some((item) => item.id === credential.id);
      return exists
        ? current.map((item) => (item.id === credential.id ? credential : item))
        : [credential, ...current];
    });
  };

  return (
    <OperationsPageShell>
        <OperationsPageHero
          title={t("title")}
          subtitle={tab === "versions" ? t("subtitleVersions") : t("subtitleProviders")}
          crumbs={configurationNestedCrumbs(
            tCommon("crumbs.home"),
            tCommon("crumbs.configuration"),
            tCommon("crumbs.system"),
            t("title"),
          )}
          action={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className={appCompactOutlineButtonClass}
                aria-label={t("refresh")}
                onClick={() => setRefreshKey((current) => current + 1)}
              >
                <RegenerateIcon className="size-4" />
              </Button>
              <Button
                type="button"
                className="gap-2"
                onClick={tab === "versions" ? openNewVersion : openNewCredential}
              >
                <PlusIcon className="size-4" />
                {tab === "versions" ? t("newVersion") : t("newCredential")}
              </Button>
            </div>
          }
        />

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as TabValue)}
          className="gap-6"
        >
          <TabsList variant="line" className="w-full justify-start">
            <TabsTrigger value="versions">
              <BoxIcon />
              {t("tabs.versions")}
            </TabsTrigger>
            <TabsTrigger value="providers">
              <CloudIcon />
              {t("tabs.providers")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="versions" className="text-gray-900">
            <VersionsTable
              key={`versions-${refreshKey}`}
              versions={versions}
              onEdit={openEditVersion}
            />
          </TabsContent>
          <TabsContent value="providers" className="text-gray-900">
            <ProvidersTable
              key={`providers-${refreshKey}`}
              credentials={credentials}
              onEdit={openEditCredential}
            />
          </TabsContent>
        </Tabs>

        <K8sVersionDialog
          open={versionOpen}
          onOpenChange={(open) => {
            setVersionOpen(open);
            if (!open) setEditingVersion(null);
          }}
          initial={editingVersion}
          onSave={saveVersion}
        />
        <ProviderCredentialDialog
          open={credentialOpen}
          onOpenChange={(open) => {
            setCredentialOpen(open);
            if (!open) setEditingCredential(null);
          }}
          initial={editingCredential}
          onSave={saveCredential}
        />
    </OperationsPageShell>
  );
}

function VersionsTable({
  versions,
  onEdit,
}: {
  versions: K8sVersion[];
  onEdit: (version: K8sVersion) => void;
}) {
  const t = useTranslations("system.kubernetes");
  const [sort, setSort] = useState<SortState<VersionSortKey>>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const rows = useMemo(() => sortRows(versions, sort, compareVersions), [versions, sort]);
  const pageCount = pageCountFor(rows.length, pageSize);
  const safePage = Math.min(page, pageCount);
  const visible = paginate(rows, safePage, pageSize);

  const columns: { key: VersionSortKey; label: string }[] = [
    { key: "name", label: t("columns.name") },
    { key: "modifiedAt", label: t("columns.modifiedAt") },
    { key: "status", label: t("columns.status") },
    { key: "clusterType", label: t("columns.clusterType") },
  ];

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
      <Table>
        <TableHeader className="bg-gray-50">
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column.key} isHeader className="border-b border-gray-200 px-5 py-3 text-start">
                <SortButton
                  label={column.label}
                  direction={sort?.key === column.key ? sort.direction : null}
                  onClick={() => {
                    setSort((current) => nextSort(current, column.key));
                    setPage(1);
                  }}
                />
              </TableCell>
            ))}
            <TableCell isHeader className="w-16 border-b border-gray-200 px-5 py-3" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((version) => (
            <TableRow key={version.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/60">
              <TableCell className="px-5 py-4 text-sm font-medium text-gray-800">{version.name}</TableCell>
              <TableCell className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">{version.modifiedAt}</TableCell>
              <TableCell className="px-5 py-4 text-sm font-medium text-brand-emphasis">
                {t(`status.${version.status}`)}
              </TableCell>
              <TableCell className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">{version.clusterType}</TableCell>
              <TableCell className="px-5 py-4 text-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("edit", { name: version.name })}
                  className="text-gray-500 hover:text-gray-800"
                  onClick={() => onEdit(version)}
                >
                  <PencilIcon className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination
        total={rows.length}
        page={safePage}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
}

function ProvidersTable({
  credentials,
  onEdit,
}: {
  credentials: ProviderCredential[];
  onEdit: (credential: ProviderCredential) => void;
}) {
  const t = useTranslations("system.kubernetes");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState<ProviderSortKey>>({ key: "name", direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = credentials.filter((credential) =>
      term ? credential.name.toLowerCase().includes(term) : true,
    );
    return sortRows(filtered, sort, compareProviders);
  }, [credentials, query, sort]);
  const pageCount = pageCountFor(rows.length, pageSize);
  const safePage = Math.min(page, pageCount);
  const visible = paginate(rows, safePage, pageSize);

  const columns: { key: ProviderSortKey; label: string }[] = [
    { key: "name", label: t("columns.name") },
    { key: "provider", label: t("columns.provider") },
    { key: "credentialType", label: t("columns.credentialType") },
    { key: "createdAt", label: t("columns.createdAt") },
  ];

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
      <div className="px-5 py-4">
        <div className="relative w-full max-w-xs">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={query}
            placeholder={t("search")}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            className="h-9 rounded-md border-gray-200 bg-white ps-9 text-sm text-gray-700 shadow-none"
          />
        </div>
      </div>
      <Table>
        <TableHeader className="bg-gray-50">
          <TableRow>
            {columns.map((column) => (
              <TableCell key={column.key} isHeader className="border-y border-gray-200 px-5 py-3 text-start">
                <SortButton
                  label={column.label}
                  direction={sort?.key === column.key ? sort.direction : null}
                  onClick={() => {
                    setSort((current) => nextSort(current, column.key));
                    setPage(1);
                  }}
                />
              </TableCell>
            ))}
            <TableCell isHeader className="border-y border-gray-200 px-5 py-3 text-start text-xs font-semibold text-gray-500">
              {t("columns.actions")}
            </TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((credential) => (
            <TableRow key={credential.id} className="border-b border-gray-100 last:border-0">
              <TableCell className="px-5 py-4 text-sm font-medium text-gray-800">{credential.name}</TableCell>
              <TableCell className="px-5 py-4 text-sm text-gray-600">{credential.provider}</TableCell>
              <TableCell className="px-5 py-4 text-sm text-gray-600">{credential.credentialType}</TableCell>
              <TableCell className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                {formatTimestamp(credential.createdAt, "")}
              </TableCell>
              <TableCell className="px-5 py-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("edit", { name: credential.name })}
                  className="text-gray-500 hover:text-gray-800"
                  onClick={() => onEdit(credential)}
                >
                  <PencilIcon className="size-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination
        total={rows.length}
        page={safePage}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
}
