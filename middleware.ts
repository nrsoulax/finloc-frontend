import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { Permissions, RoutePermissions } from '@/types/permissions'
import { BASE_API_URL } from '@/src/constants/api/config'
import { ADMIN_ROLE, USER_DATA } from '@/constants/constants'
import { logout } from './store/slices/authSlice'
// import { mapApiPermissionsToEnums } from '@/utils/permissionMapper'

// Define auth routes that don't require authentication
const authRoutes = ['/login', '/forgot-password', '/otp-verification', '/reset-password', '/create-password']

// Define public routes that don't require permission checking
const publicRoutes = ['/unauthorized', '/api']

// API endpoint for permissions
const PERMISSIONS_API = `${BASE_API_URL}get-permission/`

// Helper function to fetch user permissions from API
async function fetchUserPermissions(token: string): Promise<string[]> {
  try {
    const response = await fetch(PERMISSIONS_API, {
      method: 'GET',
      headers: {
        'Authorization': `Token ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      // Map API response to permission enums
      return data;
      // return mapApiPermissionsToEnums(data);
    }else{
      logout();
    }

    return [];
  } catch (error) {
    console.error('Error fetching permissions in middleware:', error);
    return [];
  }
}

// Helper function to get user permissions from request
async function getUserPermissions(request: NextRequest): Promise<string[]> {
  return new Promise(async (resolve, reject) => {
    try {
      // Get user data from cookies
      const userDataCookie = request.cookies.get(USER_DATA)?.value;

      if (userDataCookie) {
        const userData = JSON.parse(userDataCookie);

        // If we have a token, fetch fresh permissions from API
        if (userData.token) {
          const permissions = await fetchUserPermissions(userData.token);
          // let permissions = [Permissions.LIEN_PROCESS_VIEW, Permissions.ROLES_VIEW, Permissions.STAFF_MEMBERS_VIEW];
          resolve(permissions);
        }

        // Otherwise return cached permissions
        if (userData.permissions && Array.isArray(userData.permissions)) {
          // If permissions are objects with code property, extract the codes
          if (userData.permissions.length > 0 && userData.permissions[0].code) {
            resolve(userData.permissions.map((p: any) => p.code || ''));
          } else {
            resolve(userData.permissions || []);
          }
        } else {
          resolve([]);
        }
      }

      resolve([]);
    } catch (error) {
      resolve([]);
    }
  });
}

// Helper function to check if user has permission for a route
function hasRoutePermission(pathname: string, userPermissions: string[]): boolean {
  // // Check if user is system admin
  // if (userPermissions.includes('add_systemuser')) {
  //   return true;
  // }

  // Special case for dashboard - always allow access
  if (pathname === '/dashboard') {
    return true;
  }
  
  // Find the best matching route permission
  const matchingRoute = Object.keys(RoutePermissions).find(route => {
    if (route === pathname) return true;
    if (pathname.startsWith(route + '/')) return true;
    return false;
  });

  if (!matchingRoute) {
    return true; // No specific permissions required
  }

  const requiredPermissions = RoutePermissions[matchingRoute];
  return requiredPermissions.some(permission => userPermissions.includes(permission));
  

  // if (!matchingRoute) {
  //   return false;
  // }

  // const requiredPermissions = RoutePermissions[matchingRoute];
  
  // // If the route has an empty permissions array, allow access by default
  // if (requiredPermissions.length === 0) {
  //   return true;
  // }
  
  // // Convert enum values to their string representations
  // const requiredPermissionCodes = requiredPermissions.map(permission => permission.toString());
  
  // // Check if user has at least one of the required permissions
  // return requiredPermissionCodes.some(permissionCode => userPermissions.includes(permissionCode));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the path is an auth route
  const isAuthRoute = authRoutes.some(route => pathname.startsWith(route))

  // Check if the path is a public route
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

  // Get authentication status by checking if token exists in userData
  const userDataCookie = request.cookies.get(USER_DATA)?.value;
  let isAuthenticated = false;
  let userRole = '';
  let issuperUser = false;

  if (userDataCookie) {
    try {
      const userData = JSON.parse(userDataCookie);
      isAuthenticated = !!(userData && userData.token);
      userRole = userData.role || '';
      issuperUser = userData.user.is_superuser || false;
    } catch (error) {
      isAuthenticated = false;
    }
  }

  // If user is not authenticated and trying to access protected route (including root)
  if (!isAuthenticated && !isAuthRoute && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // If user is authenticated and trying to access auth routes
  if (isAuthenticated && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // If user is authenticated and trying to access protected routes, check permissions
  if (isAuthenticated && !isAuthRoute && !isPublicRoute) {
    // Check if user is admin first (bypass permission check)
    if (userRole === ADMIN_ROLE || issuperUser) {
      return NextResponse.next();
    }
    // Fetch user permissions from API
    const userPermissions = await getUserPermissions(request);

    if (!hasRoutePermission(pathname, userPermissions)) {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
} 