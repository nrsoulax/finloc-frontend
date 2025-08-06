"use client";

import { useState, useEffect } from 'react';
import { useAppSelector } from '@/store/hooks';
import { selectUser, selectUserPermissions, selectUserRole, selectIsAuthenticated } from '@/store/selectors';
import { getAuth } from '@/services/auth';
import { syncUserPermissions } from '@/utils/permissionSync';

const PermissionDebugger: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [cookieData, setCookieData] = useState<any>(null);
  const [syncing, setSyncing] = useState(false);
  
  const user = useAppSelector(selectUser);
  const permissions = useAppSelector(selectUserPermissions);
  const userRole = useAppSelector(selectUserRole);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const refreshCookieData = () => {
    if (typeof window !== 'undefined') {
      const userData = getAuth();
      setCookieData(userData);
    }
  };

  const handleSyncPermissions = async () => {
    setSyncing(true);
    try {
      await syncUserPermissions();
      refreshCookieData();
    } catch (error) {
      console.error('Error syncing permissions:', error);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    refreshCookieData();
  }, []);

  // Show debugger only in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm shadow-lg hover:bg-blue-600"
      >
        Debug Permissions
      </button>
      
      {isVisible && (
        <div className="absolute bottom-12 right-0 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-sm w-96 max-h-96 overflow-auto">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-gray-800">Permission Debug</h3>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-3 text-xs">
            <div>
              <strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}
            </div>
            
            <div>
              <strong>User:</strong> {user?.email || 'None'}
            </div>
            
            <div>
              <strong>Role:</strong> {userRole || 'None'}
            </div>
            
            <div>
              <strong>Redux Permissions:</strong>
              <pre className="bg-gray-100 p-2 rounded text-xs mt-1 max-h-20 overflow-auto">
                {JSON.stringify(permissions, null, 2)}
              </pre>
            </div>
            
            <div>
              <strong>Cookie Data:</strong>
              <pre className="bg-gray-100 p-2 rounded text-xs mt-1 max-h-20 overflow-auto">
                {JSON.stringify(cookieData, null, 2)}
              </pre>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={refreshCookieData}
                className="bg-gray-500 text-white px-2 py-1 rounded text-xs hover:bg-gray-600"
              >
                Refresh
              </button>
              <button
                onClick={handleSyncPermissions}
                disabled={syncing}
                className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 disabled:opacity-50"
              >
                {syncing ? 'Syncing...' : 'Sync Permissions'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionDebugger; 