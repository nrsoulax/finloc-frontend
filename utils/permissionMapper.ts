import { Permissions } from '@/types/permissions';

// API Permission interface
interface ApiPermission {
  id: number;
  name: string;
}

// API Response interface
interface ApiPermissionsResponse {
  systemuser: ApiPermission[];
  group: ApiPermission[];
}

// Dynamic ID to name mapping that gets populated from API response
let permissionIdToNameMapping: Record<number, string> = {};

// Mapping from API permission names to enum values
const permissionNameMapping: Record<string, Permissions> = {
  // System User (Staff) permissions
  'Can add system user': Permissions.STAFF_MEMBERS_CREATE,
  'Can change system user': Permissions.STAFF_MEMBERS_EDIT,
  'Can delete system user': Permissions.STAFF_MEMBERS_DELETE,
  'Can view system user': Permissions.STAFF_MEMBERS_VIEW,
  
  // Group (Roles) permissions
  'Can add group': Permissions.ROLES_CREATE,
  'Can change group': Permissions.ROLES_EDIT,
  'Can delete group': Permissions.ROLES_DELETE,
  'Can view group': Permissions.ROLES_VIEW,
};

// Reverse mapping from enum values to API permission names
const reversePermissionMapping: Record<Permissions, string> = {
  [Permissions.STAFF_MEMBERS_CREATE]: 'Can add system user',
  [Permissions.STAFF_MEMBERS_EDIT]: 'Can change system user',
  [Permissions.STAFF_MEMBERS_DELETE]: 'Can delete system user',
  [Permissions.STAFF_MEMBERS_VIEW]: 'Can view system user',
  [Permissions.ROLES_CREATE]: 'Can add group',
  [Permissions.ROLES_EDIT]: 'Can change group',
  [Permissions.ROLES_DELETE]: 'Can delete group',
  [Permissions.ROLES_VIEW]: 'Can view group',
  // Add other permissions with default values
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
  [Permissions.PERMISSIONS_MANAGE]: 'Manage Permissions',
  [Permissions.NOTIFICATIONS_VIEW]: 'View Notifications Settings',
  [Permissions.NOTIFICATIONS_EDIT]: 'Edit Notifications Settings',
  [Permissions.CONFIGURATION_MANAGE]: 'Manage System Configuration',
  [Permissions.SYSTEM_ADMIN]: 'System Administrator',
  [Permissions.USER_MANAGEMENT]: 'User Management',
};

/**
 * Populates the permission ID to name mapping from API response
 * @param apiResponse - The response from the permissions API
 */
export const populatePermissionMapping = (apiResponse: ApiPermissionsResponse): void => {
  permissionIdToNameMapping = {};
  
  // Process systemuser permissions
  if (apiResponse.systemuser) {
    apiResponse.systemuser.forEach(permission => {
      permissionIdToNameMapping[permission.id] = permission.name;
    });
  }
  
  // Process group permissions
  if (apiResponse.group) {
    apiResponse.group.forEach(permission => {
      permissionIdToNameMapping[permission.id] = permission.name;
    });
  }
};

/**
 * Maps API permissions response to application permission enums
 * @param apiResponse - The response from the permissions API
 * @returns Array of permission enums
 */
export const mapApiPermissionsToEnums = (apiResponse: ApiPermissionsResponse): Permissions[] => {
  const permissions: Permissions[] = [];
  
  // Process systemuser permissions
  if (apiResponse.systemuser) {
    apiResponse.systemuser.forEach(permission => {
      const mappedPermission = permissionNameMapping[permission.name];
      if (mappedPermission) {
        permissions.push(mappedPermission);
      }
    });
  }
  
  // Process group permissions
  if (apiResponse.group) {
    apiResponse.group.forEach(permission => {
      const mappedPermission = permissionNameMapping[permission.name];
      if (mappedPermission) {
        permissions.push(mappedPermission);
      }
    });
  }
  
  return permissions;
};

/**
 * Gets permission name by enum value
 * @param permission - The permission enum
 * @returns The permission name for display
 */
export const getPermissionName = (permission: Permissions): string => {
  return reversePermissionMapping[permission] || permission;
};

/**
 * Gets permission name by ID using the dynamic mapping
 * @param permissionId - The permission ID
 * @returns The permission name for display
 */
export const getPermissionNameById = (permissionId: number): string => {
  return permissionIdToNameMapping[permissionId] || `Permission ${permissionId}`;
};

/**
 * Gets permission name by ID from API response (legacy function)
 * @param permissionId - The permission ID
 * @param apiResponse - The API response with permission details
 * @returns The permission name for display
 */
export const getPermissionNameByIdFromApi = (permissionId: number, apiResponse?: ApiPermissionsResponse): string => {
  if (!apiResponse) {
    return getPermissionNameById(permissionId);
  }
  
  // Check systemuser permissions
  if (apiResponse.systemuser) {
    const systemUserPermission = apiResponse.systemuser.find(p => p.id === permissionId);
    if (systemUserPermission) {
      return systemUserPermission.name;
    }
  }
  
  // Check group permissions
  if (apiResponse.group) {
    const groupPermission = apiResponse.group.find(p => p.id === permissionId);
    if (groupPermission) {
      return groupPermission.name;
    }
  }
  
  return getPermissionNameById(permissionId);
};

/**
 * Gets all available permissions from the API response
 * @param apiResponse - The response from the permissions API
 * @returns Object with systemuser and group permissions
 */
export const getAllAvailablePermissions = (apiResponse: ApiPermissionsResponse) => {
  return {
    systemuser: apiResponse.systemuser || [],
    group: apiResponse.group || []
  };
}; 