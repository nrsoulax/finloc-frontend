import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Permissions } from '@/types/permissions';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Loading from '../Loading/Loading';
import { ADMIN_ROLE } from '@/constants/constants';

interface WithPermissionOptions {
  requiredPermission?: Permissions;
  requiredPermissions?: Permissions[];
  requireAll?: boolean;
  redirectTo?: string;
  fallbackComponent?: React.ComponentType;
}

// Higher-order component for permission-based route protection
export function withPermission<T extends Record<string, any>>(
  WrappedComponent: React.ComponentType<T>,
  options: WithPermissionOptions = {}
) {
  const {
    requiredPermission,
    requiredPermissions,
    requireAll = false,
    redirectTo = '/unauthorized',
    fallbackComponent: FallbackComponent,
  } = options;

  const PermissionProtectedComponent: React.FC<T> = (props) => {
    const { hasPermission, isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!isLoading && !isAuthenticated) {
        router.push('/login');
        return;
      }

      if (!isLoading && isAuthenticated) {
        let hasAccess = true;

        // Check single permission
        if (requiredPermission) {
          hasAccess = hasPermission(requiredPermission);
        }

        // Check multiple permissions
        if (requiredPermissions && requiredPermissions.length > 0) {
          hasAccess = requireAll
            ? requiredPermissions.every(permission => hasPermission(permission))
            : requiredPermissions.some(permission => hasPermission(permission));
        }

        if (!hasAccess) {
          router.push(redirectTo);
          return;
        }
      }
    }, [isLoading, isAuthenticated, hasPermission, router]);

    // Show loading state
    if (isLoading) {
      return (
        <Loading message="Loading..." />
      );
    }

    // Show fallback component if provided
    if (FallbackComponent) {
      let hasAccess = true;

      if (requiredPermission) {
        hasAccess = hasPermission(requiredPermission);
      }

      if (requiredPermissions && requiredPermissions.length > 0) {
        hasAccess = requireAll
          ? requiredPermissions.every(permission => hasPermission(permission))
          : requiredPermissions.some(permission => hasPermission(permission));
      }

      if (!hasAccess) {
        return <FallbackComponent />;
      }
    }

    // Render the wrapped component
    return <WrappedComponent {...props} />;
  };

  // Set display name for better debugging
  PermissionProtectedComponent.displayName = `withPermission(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

  return PermissionProtectedComponent;
}

// Convenience function for protecting pages
export const protectPage = (
  PageComponent: React.ComponentType<any>,
  requiredPermissions: Permissions | Permissions[],
  requireAll: boolean = false
) => {
  const permissions = Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions];
  
  return withPermission(PageComponent, {
    requiredPermissions: permissions,
    requireAll,
  });
};

// // Convenience function for admin-only pages
// export const adminOnly = (PageComponent: React.ComponentType<any>) => {
//   return withPermission(PageComponent, {
//     requiredPermission: Permissions.STAFF_MEMBERS_CREATE,
//   });
// }; 