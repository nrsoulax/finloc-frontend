/**
 * Authentication utility functions
 */

import { USER_DATA } from "../constants/constants";
import { Permissions, ApiPermissionsResponse } from "@/types/permissions";
import nookies from 'nookies';

// Types
export interface AuthData {
  token?: string;
  user?: {
    email: string;
    name: string;
    id?: string;
  };
  role?: string;
  permissions?: Permissions[];
  permissionObjects?: ApiPermissionsResponse;
  [key: string]: any;
}

export interface PermissionsData {
  permissions: Permissions[];
  permissionObjects?: ApiPermissionsResponse;
}

/**
 * Get authentication data
 */
export const getAuth = (): AuthData | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    const userDataStr = localStorage.getItem(USER_DATA);
    if (!userDataStr) {
      return null;
    }
    
    const authData = JSON.parse(userDataStr);
    return authData;
  } catch (error) {
    return null;
  }
};

/**
 * Get user permissions from localStorage
 */
export const getUserPermissions = (): Permissions[] => {
  const authData = getAuth();
  return authData?.permissions || [];
};

/**
 * Get user permission objects from localStorage
 */
export const getUserPermissionObjects = (): ApiPermissionsResponse => {
  const authData = getAuth();
  return authData?.permissionObjects || {};
};

/**
 * Set authentication data
 */
export const setAuth = (authData: AuthData): void => {
  if (typeof window === 'undefined') return;
  
  // Store complete user data including permissions and token
  const userDataToStore = {
    ...authData,
    permissions: authData.permissions || [],
    permissionObjects: authData.permissionObjects || {}
  };
  
  
  localStorage.setItem(USER_DATA, JSON.stringify(userDataToStore));
  nookies.set(null, USER_DATA, JSON.stringify(userDataToStore), { path: '/', maxAge: 7 * 24 * 60 * 60 });
  
};

/**
 * Update permissions in existing auth data
 */
export const updateAuthPermissions = (permissions: Permissions[]): void => {
  if (typeof window === 'undefined') return;
  
  const currentUserData = getAuth();
  if (currentUserData) {
    const updatedAuthData = {
      ...currentUserData,
      permissions: permissions
    };
    setAuth(updatedAuthData);
  }
};

/**
 * Clear authentication data
 */
export const clearAuth = (): void => {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem(USER_DATA);
  nookies.destroy(null, USER_DATA, { path: '/' });
};

/**
 * Get authentication token
 */
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  
  const userData = getAuth();
  return userData?.token || null;
}; 