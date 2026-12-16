export type NotificationKind = "approval" | "promotional";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  /** i18n key under header.notifications.items */
  messageKey: string;
  messageValues?: Record<string, string>;
  metaKey: "metaApprovals" | "metaPlatform" | "metaInfrastructure";
  timeKey: "minAgo" | "hrAgo" | "dayAgo";
  timeCount: number;
  status: "online" | "offline" | "busy";
  avatar?: string;
  href?: string;
}