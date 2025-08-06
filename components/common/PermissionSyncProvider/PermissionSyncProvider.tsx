"use client";

import { useEffect, useCallback } from 'react';
import { useAppSelector } from '@/store/hooks';
import { selectIsAuthenticated, selectUser } from '@/store/selectors';
import { syncUserPermissions } from '@/utils/permissionSync';

interface PermissionSyncProviderProps {
  children: React.ReactNode;
}

const PermissionSyncProvider: React.FC<PermissionSyncProviderProps> = ({ children }) => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  const syncPermissions = useCallback(async () => {
    if (!isAuthenticated || !user) {
      return;
    }
    
    await syncUserPermissions();
  }, [isAuthenticated, user]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      syncPermissions();
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, [syncPermissions]);

  // Sync permissions when authentication state changes
  useEffect(() => {
    if (isAuthenticated && user) {
      syncPermissions();
    }
  }, [isAuthenticated, user, syncPermissions]);

  return <>{children}</>;
};

export default PermissionSyncProvider; 