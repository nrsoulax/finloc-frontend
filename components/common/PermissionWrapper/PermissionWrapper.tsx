import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Permissions } from '@/types/permissions';

interface PermissionWrapperProps {
  children: React.ReactNode;
  requiredPermission?: Permissions;
  requiredPermissions?: Permissions[];
  requireAll?: boolean; // If true, user must have ALL permissions. If false, user needs ANY permission
  fallback?: React.ReactNode;
  module?: string;
  action?: 'create' | 'edit' | 'delete' | 'view';
}

const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  children,
  requiredPermission,
  requiredPermissions,
  requireAll = false,
  fallback = null,
  module,
  action,
}) => {
  const { hasPermission } = useAuth();

  // Handle single permission check
  if (requiredPermission) {
    if (!hasPermission(requiredPermission)) {
      return <>{fallback}</>;
    }
    return <>{children}</>;
  }

  // Handle multiple permissions check
  if (requiredPermissions && requiredPermissions.length > 0) {
    const hasAccess = requireAll
      ? requiredPermissions.every(permission => hasPermission(permission))
      : requiredPermissions.some(permission => hasPermission(permission));

    if (!hasAccess) {
      return <>{fallback}</>;
    }
    return <>{children}</>;
  }

  // Handle module-action based permission check
  if (module && action) {
    const permissionMap: Record<string, Record<string, Permissions>> = {
      'lien-process': {
        view: Permissions.LIEN_PROCESS_VIEW,
        create: Permissions.LIEN_PROCESS_CREATE,
        edit: Permissions.LIEN_PROCESS_EDIT,
        delete: Permissions.LIEN_PROCESS_DELETE,
      },
      'lien-summary': {
        view: Permissions.LIEN_SUMMARY_VIEW,
        edit: Permissions.LIEN_SUMMARY_EDIT,
      },
      'staff-members': {
        view: Permissions.STAFF_MEMBERS_VIEW,
        create: Permissions.STAFF_MEMBERS_CREATE,
        edit: Permissions.STAFF_MEMBERS_EDIT,
        delete: Permissions.STAFF_MEMBERS_DELETE,
      },
      'roles': {
        view: Permissions.ROLES_VIEW,
        create: Permissions.ROLES_CREATE,
        edit: Permissions.ROLES_EDIT,
        delete: Permissions.ROLES_DELETE,
      },
      'notifications': {
        view: Permissions.NOTIFICATIONS_VIEW,
        edit: Permissions.NOTIFICATIONS_EDIT,
      },
      // 'profile': {
      //   view: Permissions.PROFILE_VIEW,
      //   edit: Permissions.PROFILE_EDIT,
      // },
    };

    const permission = permissionMap[module]?.[action];
    
    // Special case: Profile is always accessible
    if (module === 'profile') {
      return <>{children}</>;
    }
    
    if (permission && !hasPermission(permission)) {
      return <>{fallback}</>;
    }
    return <>{children}</>;
  }

  // If no permission requirements specified, render children
  return <>{children}</>;
};

export default PermissionWrapper; 