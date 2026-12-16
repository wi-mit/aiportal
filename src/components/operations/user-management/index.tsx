"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShieldCheckIcon, UsersIcon } from "@/icons";
import OperationsFormFooter from "@/components/operations/operations-form-footer";
import OperationsPageHero from "@/components/operations/operations-page-hero";
import OperationsPageShell from "@/components/operations/operations-page-shell";
import { configurationPageCrumbs } from "@/components/operations/operations-crumbs";
import { useTranslations } from "next-intl";
import { useState } from "react";
import AuthenticationTab from "./authentication-tab";
import CreateUserDialog from "./create-user-dialog";
import { INITIAL_USERS, type UserRecord } from "./data";
import UsersTab from "./users-tab";

type TabValue = "users" | "authentication";

export default function UserManagementScreen() {
  const t = useTranslations("userManagement");
  const tCommon = useTranslations("operations.common");
  const [tab, setTab] = useState<TabValue>("users");
  const [users, setUsers] = useState<UserRecord[]>(INITIAL_USERS);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const [savedMfa, setSavedMfa] = useState(false);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const dirty = mfaEnabled !== savedMfa;

  return (
    <OperationsPageShell>
      <OperationsPageHero
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={configurationPageCrumbs(
          tCommon("crumbs.home"),
          tCommon("crumbs.configuration"),
          t("title"),
        )}
      />

      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as TabValue)}
        className="gap-6"
      >
        <TabsList>
          <TabsTrigger value="users">
            <UsersIcon />
            {t("tabs.users")}
          </TabsTrigger>
          <TabsTrigger value="authentication">
            <ShieldCheckIcon />
            {t("tabs.authentication")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="text-gray-900 dark:text-gray-100">
          <UsersTab
            users={users}
            onNewUser={() => {
              setEditingUser(null);
              setCreateOpen(true);
            }}
            onEditUser={(user) => {
              setEditingUser(user);
              setCreateOpen(true);
            }}
            onDeleteUser={(user) =>
              setUsers((current) => current.filter((item) => item.id !== user.id))
            }
          />
        </TabsContent>
        <TabsContent
          value="authentication"
          className="text-gray-900 dark:text-gray-100"
        >
          <AuthenticationTab mfaEnabled={mfaEnabled} onMfaChange={setMfaEnabled} />
        </TabsContent>
      </Tabs>

      {tab === "authentication" ? (
        <OperationsFormFooter
          dirty={dirty}
          onDiscard={() => setMfaEnabled(savedMfa)}
          onSave={() => setSavedMfa(mfaEnabled)}
        />
      ) : null}

      <CreateUserDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setEditingUser(null);
        }}
        initialUser={editingUser}
        onCreate={(user) => setUsers((current) => [...current, user])}
        onUpdate={(user) =>
          setUsers((current) =>
            current.map((item) => (item.id === user.id ? user : item)),
          )
        }
      />
    </OperationsPageShell>
  );
}
