import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Permissions, ApiPermission, ApiPermissionsResponse } from '@/types/permissions';
import nookies from 'nookies';
import { USER_DATA } from '@/constants/constants';

// Auth state interface
interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any;
  token: string | null;
  role: string | null;
  issuperUser: boolean;
  permissions: Permissions[];
  permissionObjects: ApiPermissionsResponse; // Store full permission objects
}

// Initial state
const initialState: AuthState = {
  isAuthenticated: false,
  isLoading: true,
  user: {},
  token: null,
  role: null,
  issuperUser: false,
  permissions: [],
  permissionObjects: {},
};

// Login payload interface
interface LoginPayload {
  user: any;
  token: string;
  role?: string;
  permissions?: Permissions[];
  permissionObjects?: ApiPermissionsResponse;
  issuperUser?: boolean;
}

// Auth slice
export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Set loading state
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    
    // Login action
    loginSuccess: (state, action: PayloadAction<LoginPayload>) => {
      
      state.isAuthenticated = true;
      state.isLoading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.role = action.payload.role || null;
      state.permissions = action.payload.permissions || [];
      state.permissionObjects = action.payload.permissionObjects || {};
      state.issuperUser = action.payload.issuperUser || false;
     
      
      // Set cookie for middleware
      if (typeof window !== 'undefined') {
        // Store complete user data with permissions and token
        const userData = {
          user: action.payload.user,
          token: action.payload.token,
          role: action.payload.role,
          permissions: action.payload.permissions || [],
          permissionObjects: action.payload.permissionObjects || {},
          issuperUser: action.payload.issuperUser || false
        };
        nookies.set(null, USER_DATA, JSON.stringify(userData), { path: '/', maxAge: 7 * 24 * 60 * 60 });
        
  
      }
    },
    
    // Logout action
    logout: (state) => {
      state.isAuthenticated = false;
      state.isLoading = false;
      state.user = {};
      state.token = null;
      state.role = null;
      state.permissions = [];
      state.permissionObjects = {};
      state.issuperUser = false;
      
      // Clear cookies
      if (typeof window !== 'undefined') {
        nookies.destroy(null, USER_DATA, { path: '/' });
        localStorage.removeItem(USER_DATA);
      }
    },
    
    // Update user info
    updateUser: (state, action: PayloadAction<Partial<AuthState['user']>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        
        // Update userData cookie
        if (typeof window !== 'undefined') {
          const userData = {
            user: state.user,
            token: state.token,
            role: state.role,
            permissions: state.permissions,
            permissionObjects: state.permissionObjects,
          };
          nookies.set(null, USER_DATA, JSON.stringify(userData), { path: '/', maxAge: 7 * 24 * 60 * 60 });
        }
      }
    },
    
    // Update role
    updateRole: (state, action: PayloadAction<string>) => {
      state.role = action.payload;
      
      // Update userData cookie
      if (typeof window !== 'undefined') {
        const userData = {
          user: state.user,
          token: state.token,
          role: action.payload,
          permissions: state.permissions,
          permissionObjects: state.permissionObjects,
        };
        nookies.set(null, USER_DATA, JSON.stringify(userData), { path: '/', maxAge: 7 * 24 * 60 * 60 });
      }
    },
    
    // Update permissions
    updatePermissions: (state, action: PayloadAction<Permissions[]>) => {
      state.permissions = action.payload;
      // Update userData cookie
      if (typeof window !== 'undefined') {
        const userData = {
          user: state.user,
          token: state.token,
          role: state.role,
          issuperUser: state.user.is_superuser,
          permissions: action.payload,
          permissionObjects: state.permissionObjects,
        };
        nookies.set(null, USER_DATA, JSON.stringify(userData), { path: '/', maxAge: 7 * 24 * 60 * 60 });
      }
    },

    
    // Initialize auth state (for app startup)
    initializeAuth: (state, action: PayloadAction<{ isAuthenticated: boolean; user?: AuthState['user']; token?: string; role?: string; permissions?: Permissions[]; permissionObjects?: ApiPermissionsResponse }>) => {
      state.isAuthenticated = action.payload.isAuthenticated;
      state.isLoading = false;
      state.user = action.payload.user || null;
      state.token = action.payload.token || null;
      state.role = action.payload.role || null;
      state.permissions = action.payload.permissions || [];
      state.permissionObjects = action.payload.permissionObjects || {};
      state.issuperUser = action.payload.user?.is_superuser || false;
    },
  },
});

// Export actions
export const {
  setLoading,
  loginSuccess,
  logout,
  updateUser,
  updateRole,
  updatePermissions,
  initializeAuth,
} = authSlice.actions;

// Export reducer
export default authSlice.reducer; 