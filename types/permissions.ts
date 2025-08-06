// Permission enums for role-based access control
export enum Permissions {

  // Lien Process Module
  LIEN_PROCESS_VIEW = 'view_vin',
  LIEN_PROCESS_CREATE = 'add_vin',
  LIEN_PROCESS_EDIT = 'change_vin',
  LIEN_PROCESS_DELETE = 'delete_vin',
  
  // Lien Summary & History
  LIEN_SUMMARY_VIEW = 'lien_summary_view',
  LIEN_SUMMARY_EDIT = 'lien_summary_edit',
  LIEN_SUMMARY_AUDIT_LOGS = 'lien_summary_audit_logs',
  LIEN_SUMMARY_GENERATE_WAIVER = 'lien_summary_generate_waiver',
  LIEN_SUMMARY_EDIT_WAIVER = 'lien_summary_edit_waiver',
  LIEN_SUMMARY_PREVIEW_PDF = 'lien_summary_preview_pdf',
  
  // Staff Members Module
  STAFF_MEMBERS_VIEW = 'view_systemuser',
  STAFF_MEMBERS_CREATE = 'add_systemuser',
  STAFF_MEMBERS_EDIT = 'change_systemuser',
  STAFF_MEMBERS_DELETE = 'delete_systemuser',
  
  // Roles & Permissions Module
  ROLES_VIEW = 'view_group',
  ROLES_CREATE = 'add_group',
  ROLES_EDIT = 'change_group',
  ROLES_DELETE = 'delete_group',
  PERMISSIONS_MANAGE = 'permissions_manage',
  
  // Notifications Settings
  NOTIFICATIONS_VIEW = 'notifications_view',
  NOTIFICATIONS_EDIT = 'notifications_edit',
  CONFIGURATION_MANAGE = 'configuration_manage',
  
  // Profile Module
  // PROFILE_VIEW = 'profile_view',
  // PROFILE_EDIT = 'profile_edit',
  
  // System Administration
  SYSTEM_ADMIN = 'administrator',
  USER_MANAGEMENT = 'user_management',
}

// Permission labels for display purposes
export const PermissionLabels: Record<Permissions, string> = {

  [Permissions.LIEN_PROCESS_VIEW]: 'View Lien Process',
  [Permissions.LIEN_PROCESS_CREATE]: 'Create Lien Process',
  [Permissions.LIEN_PROCESS_EDIT]: 'Edit Lien Process',
  [Permissions.LIEN_PROCESS_DELETE]: 'Delete Lien Process',
  
  [Permissions.LIEN_SUMMARY_VIEW]: 'View Lien Summary',
  [Permissions.LIEN_SUMMARY_EDIT]: 'Edit Lien Summary',
  [Permissions.LIEN_SUMMARY_AUDIT_LOGS]: 'View Audit Logs',
  [Permissions.LIEN_SUMMARY_GENERATE_WAIVER]: 'Generate Waiver',
  [Permissions.LIEN_SUMMARY_EDIT_WAIVER]: 'Edit Waiver',
  [Permissions.LIEN_SUMMARY_PREVIEW_PDF]: 'Preview PDF',
  
  [Permissions.STAFF_MEMBERS_VIEW]: 'View Staff Members',
  [Permissions.STAFF_MEMBERS_CREATE]: 'Create Staff Members',
  [Permissions.STAFF_MEMBERS_EDIT]: 'Edit Staff Members',
  [Permissions.STAFF_MEMBERS_DELETE]: 'Delete Staff Members',
  
  [Permissions.ROLES_VIEW]: 'View Roles',
  [Permissions.ROLES_CREATE]: 'Create Roles',
  [Permissions.ROLES_EDIT]: 'Edit Roles',
  [Permissions.ROLES_DELETE]: 'Delete Roles',
  [Permissions.PERMISSIONS_MANAGE]: 'Manage Permissions',
  
  [Permissions.NOTIFICATIONS_VIEW]: 'View Notifications Settings',
  [Permissions.NOTIFICATIONS_EDIT]: 'Edit Notifications Settings',
  [Permissions.CONFIGURATION_MANAGE]: 'Manage System Configuration',
  
  // [Permissions.PROFILE_VIEW]: 'View Profile',
  // [Permissions.PROFILE_EDIT]: 'Edit Profile',
  
  [Permissions.SYSTEM_ADMIN]: 'System Administrator',
  [Permissions.USER_MANAGEMENT]: 'User Management',
};

// Route to permission mapping
export const RoutePermissions: Record<string, Permissions[]> = {
  '/dashboard': [],
  '/user-management': [Permissions.STAFF_MEMBERS_VIEW, Permissions.ROLES_VIEW, Permissions.ROLES_CREATE, Permissions.ROLES_EDIT, Permissions.ROLES_DELETE, Permissions.STAFF_MEMBERS_CREATE, Permissions.STAFF_MEMBERS_EDIT, Permissions.STAFF_MEMBERS_DELETE],
  '/lien-process': [Permissions.LIEN_PROCESS_VIEW],
  '/lien-summary-history': [Permissions.LIEN_SUMMARY_VIEW],
  '/staff-members': [Permissions.STAFF_MEMBERS_VIEW],
  '/roles-permissions': [Permissions.ROLES_VIEW],
  '/roles/add': [Permissions.ROLES_CREATE],
  '/notifications-settings': [Permissions.NOTIFICATIONS_VIEW],
  '/set-new-configuration': [Permissions.CONFIGURATION_MANAGE],
  '/preview-pdf': [Permissions.LIEN_SUMMARY_PREVIEW_PDF],
};

// API Permission interface to match the new response structure
export interface ApiPermission {
  id: number;
  name: string;
  code: string;
}

// API Permissions response structure
export interface ApiPermissionsResponse {
  systemuser?: ApiPermission[];
  group?: ApiPermission[];
  [key: string]: ApiPermission[] | undefined;
}

// User permission interface
export interface UserPermissions {
  permissions: Permissions[];
} 