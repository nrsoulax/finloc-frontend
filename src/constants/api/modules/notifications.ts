import { Endpoint } from "../config";

export type NotificationsEndpointType =
  | "notifications"
  | "markAsRead"
  | "markAllAsRead"
  | "deleteNotification"
  | "notificationSettings";

export const notificationsEndpoints: Record<NotificationsEndpointType, Endpoint> = {
  notifications: {
    url: "notifications/",
  },
  markAsRead: {
    url: "notifications/:id/read/",
  },
  markAllAsRead: {
    url: "notifications/mark-all-read/",
  },
  deleteNotification: {
    url: "notifications/:id/",
  },
  notificationSettings: {
    url: "notifications/settings/",
  },
};