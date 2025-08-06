import { Endpoint } from "../config";

export type SettingsEndpointType =
  | "settings"
  | "updateSettings"
  | "notificationSettings"
  | "updateNotificationSettings"
  | "systemConfig"
  | "updateSystemConfig";

export const settingsEndpoints: Record<SettingsEndpointType, Endpoint> = {
  settings: {
    url: "settings/",
  },
  updateSettings: {
    url: "settings/update/",
  },
  notificationSettings: {
    url: "settings/notifications/",
  },
  updateNotificationSettings: {
    url: "settings/notifications/update/",
  },
  systemConfig: {
    url: "settings/system-config/",
  },
  updateSystemConfig: {
    url: "settings/system-config/update/",
  },
}