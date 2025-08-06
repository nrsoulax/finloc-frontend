import { store } from '@/store';
import { updatePermissions } from '@/store/slices/authSlice';
import { selectIsAuthenticated, selectUser } from '@/store/selectors';
import { setAuth, getAuth } from '@/services/auth';
import actionsHandler from '@/store/actions/actionHandler';
import { Permissions } from '@/types/permissions';

/**
 * Global function to sync permissions for the authenticated user
 * This function can be called from anywhere in the application
 */
export const syncUserPermissions = async (): Promise<Permissions[] | null> => {
  try {
    const state = store.getState();
    const isAuthenticated = selectIsAuthenticated(state);
    const user = selectUser(state);

    if (!isAuthenticated || !user) {
      console.log('User not authenticated, skipping permission sync');
      return null;
    }

    console.log('Syncing permissions...');
    
    // Get the permission fetching action
    const { authenticatedCall: fetchUserPermissions } = actionsHandler("getUserPermissions");
    
    // Fetch latest permissions from API
    const permissionsRes = await store.dispatch(fetchUserPermissions({
      method: "get"
    }));
    
    const permissions = permissionsRes?.data || [];
    
    // Get current user data
    const currentUserData = getAuth();
    
    if (currentUserData) {
      // Update user data with latest permissions
      const updatedAuthData = {
        ...currentUserData,
        permissions: permissions
      };
      
      // Update localStorage and cookies
      setAuth(updatedAuthData);
      
      // Update Redux store
      store.dispatch(updatePermissions(permissions));
      
      console.log('Permissions synced successfully:', permissions);
      return permissions;
    }
    
    return null;
  } catch (error) {
    console.error('Error syncing permissions:', error);
    return null;
  }
};

/**
 * Set up automatic permission sync on page reload
 * This function is called by the PermissionSyncProvider
 */
export const setupPermissionSync = () => {
  // Sync permissions when the page loads
  if (typeof window !== 'undefined') {
    const handlePageLoad = () => {
      syncUserPermissions();
    };
    
    // If the page is already loaded, sync immediately
    if (document.readyState === 'complete') {
      handlePageLoad();
    } else {
      // Otherwise, wait for the page to load
      window.addEventListener('load', handlePageLoad);
    }
  }
}; 