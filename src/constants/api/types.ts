import { AuthEndpointType } from "./modules/auth";
import { StaffEndpointType } from "./modules/staff";
import { RolesEndpointType } from "./modules/roles";
import { LienEndpointType } from "./modules/lien";
import { DashboardEndpointType } from "./modules/dashboard";
import { SettingsEndpointType } from "./modules/settings";
import { FilesEndpointType } from "./modules/files";
import { NotificationsEndpointType } from "./modules/notifications";
import { AuditEndpointType } from "./modules/audit";
import { SystemEndpointType } from "./modules/system";
import { ProfileEndpointType } from "./modules/profile";

export type EndpointType = AuthEndpointType | StaffEndpointType | RolesEndpointType | LienEndpointType | DashboardEndpointType | SettingsEndpointType | FilesEndpointType | NotificationsEndpointType | AuditEndpointType | SystemEndpointType | ProfileEndpointType;
