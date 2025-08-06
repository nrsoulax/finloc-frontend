import { ADMIN_ROLE, USER_DATA } from '@/constants/constants';
import { Permissions, RoutePermissions, UserPermissions } from '@/types/permissions';
import nookies from 'nookies';
// Get user permissions from localStorage/cookies

export const getUserPermissions = (): Permissions[] => {
  if (typeof window === 'undefined') return [];

  try {
    // Try to get permissions from localStorage
    const userDataStr = localStorage.getItem(USER_DATA);

    // Try to get permissions from cookies
    const cookies = nookies.get(null);
    let cookieDataStr = cookies[USER_DATA];

    const rawData = userDataStr || cookieDataStr;

    if (!rawData) return [];

    const userData = JSON.parse(rawData);
    return userData.permissions || [];
  } catch (error) {
    return [];
  }
};

// Check if user has a specific permission
export const hasPermission = (permission: Permissions, userRole: string, issuperUser: boolean): boolean => {
  const userPermissions = getUserPermissions();
  return userPermissions.includes(permission) || userRole === ADMIN_ROLE || issuperUser;
};

export const isSystemAdmin = (userRole: string, issuperUser: boolean): boolean => {
  return userRole === ADMIN_ROLE || issuperUser;
};