import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  loginSuccess,
  logout as logoutAction,
  setLoading,
  updateUser,
  updateRole,
  updatePermissions,
} from '@/store/slices/authSlice';
import {
  selectIsAuthenticated,
  selectIsLoading,
  selectUser,
  selectUserRole,
  selectUserPermissions,
  selectUserPermissionObjects,
  selectIsSystemAdmin,
  selectIssuperUser,
} from '@/store/selectors';
import { Permissions, ApiPermissionsResponse } from '@/types/permissions';
import { setAuth, clearAuth } from '@/services/auth';
import { AppThunkDispatch } from '@/store';
import { useDispatch } from 'react-redux';
import actionsHandler from '@/store/actions/actionHandler';
import { ADMIN_ROLE } from '@/constants/constants';
import { setLanguage } from '@/store/slices/languageSlice';

// Interface for login data
interface LoginData {
  token: string;
  user: any;
  role?: string;
  permissions?: Permissions[];
}

// Custom hook for Redux-based authentication
export const useAuth = () => {
  const dispatch = useDispatch<AppThunkDispatch>();
  const { authenticatedCall: fetchPermissions } = actionsHandler("getUserPermissions");
  // Selectors
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectIsLoading);
  const user = useAppSelector(selectUser);
  const userRole = useAppSelector(selectUserRole);
  const permissions = useAppSelector(selectUserPermissions);
  const permissionObjects = useAppSelector(selectUserPermissionObjects);
  const isSystemAdmin = useAppSelector(selectIsSystemAdmin);
  const issuperUser = useAppSelector(selectIssuperUser);

  // Helper function to extract permission codes from API response
  const extractPermissionCodes = (apiResponse: ApiPermissionsResponse): Permissions[] => {
    const permissionCodes: Permissions[] = [];

    // Iterate through all modules in the response
    Object.values(apiResponse).forEach(modulePermissions => {
      if (Array.isArray(modulePermissions)) {
        modulePermissions.forEach(permission => {
          // Convert the code to a Permissions enum value if it exists
          const permissionCode = permission.code as Permissions;
          if (Object.values(Permissions).includes(permissionCode)) {
            permissionCodes.push(permissionCode);
          }
        });
      }
    });

    return permissionCodes;
  };

  // Login function - now returns a promise
  const login = useCallback(async (authData: LoginData): Promise<void> => {
    try {
      // Set initial auth data
      setAuth(authData);

      // Fetch permissions

      const permissionsRes = await dispatch(fetchPermissions({
        method: "get"
      }));


      // Extract permission codes from the new API response structure
      const apiPermissions = permissionsRes?.data || {};
      // Complete auth data with permissions
      const completeAuthData = {
        ...authData,
        permissions: apiPermissions,
        // permissionObjects: apiPermissions
        permissionObjects: {},
        issuperUser: authData.user.is_superuser
      };

      // Set auth data in services (localStorage/cookies) with permissions
      setAuth(completeAuthData);

      // Dispatch login success with permissions and permission objects
      dispatch(loginSuccess({
        user: authData.user,
        token: authData.token,
        role: authData.role,
        permissions: apiPermissions,
        // permissionObjects: apiPermissions
        permissionObjects: {},
        issuperUser: authData.user.is_superuser
      }));
      dispatch(setLanguage(authData.user.language));

    } catch (error) {
      console.error('❌ LOGIN PROCESS - Error during login:', error);
      throw error;
    }
  }, [dispatch]);

  // Logout function
  const logout = useCallback(() => {
    // Clear auth data from services
    clearAuth();

    // Dispatch logout action
    dispatch(logoutAction());
  }, [dispatch]);

  // Check if user has a specific permission
  const hasPermission = useCallback((permission: Permissions): boolean => {
    const hasAccess = permissions.includes(permission) || (userRole === ADMIN_ROLE) || issuperUser;
    return hasAccess;
  }, [permissions, userRole, issuperUser]);

  return {
    // State
    isAuthenticated,
    isLoading,
    user,
    userRole,
    permissions,
    permissionObjects,
    isSystemAdmin,
    issuperUser,
    // Actions
    login,
    logout,
    // Permission checks
    hasPermission,
  };
}; 