import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store';
import { usePermissions } from '../../hooks/usePermissions';
import { UserRole } from '../../types';

export interface PermissionProtectedRouteProps {
  children: React.ReactNode;
  // Permission-based access
  action?: string;
  resource?: string;
  // Role-based access (legacy support)
  requiredRole?: UserRole | UserRole[];
  // Navigation key for navigation permissions
  navigationKey?: string;
  // Custom permission check function
  customPermissionCheck?: (permissions: any) => boolean;
  // Fallback paths
  fallbackPath?: string;
  unauthorizedPath?: string;
}

/**
 * Route protection component that uses the permission system
 */
export const PermissionProtectedRoute: React.FC<PermissionProtectedRouteProps> = ({
  children,
  action,
  resource,
  requiredRole,
  navigationKey,
  customPermissionCheck,
  fallbackPath = '/login',
  unauthorizedPath = '/unauthorized'
}) => {
  const { isAuthenticated, user } = useAppStore();
  const location = useLocation();
  const permissions = usePermissions();

  // Check if user is authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // Role-based check (legacy support)
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    
    console.log('PermissionProtectedRoute: Role check:', {
      requiredRole,
      allowedRoles,
      userRole: user.role,
      isAuthenticated,
      user
    });
    
    // If user doesn't have a role yet, redirect to role selection
    if (!user.role) {
      console.log('PermissionProtectedRoute: No user role, redirecting to connect-wallet');
      return <Navigate to="/connect-wallet" replace />;
    }
    
    if (!allowedRoles.includes(user.role)) {
      console.log('PermissionProtectedRoute: Role not allowed, redirecting to unauthorized');
      return <Navigate to={unauthorizedPath} replace />;
    }
    
    console.log('PermissionProtectedRoute: Role check passed for:', user.role);
  }

  // Permission-based check
  if (action && resource) {
    if (!permissions.hasPermission(action, resource)) {
      return <Navigate to={unauthorizedPath} replace />;
    }
  }

  // Navigation permission check
  if (navigationKey) {
    if (!permissions.canAccessNav(navigationKey)) {
      return <Navigate to={unauthorizedPath} replace />;
    }
  }

  // Custom permission check
  if (customPermissionCheck) {
    if (!customPermissionCheck(permissions)) {
      return <Navigate to={unauthorizedPath} replace />;
    }
  }

  return <>{children}</>;
};

/**
 * Higher-order component for permission-based route protection
 */
export const withPermissionProtection = (
  Component: React.ComponentType<any>,
  protectionConfig: Omit<PermissionProtectedRouteProps, 'children'>
) => {
  return (props: any) => (
    <PermissionProtectedRoute {...protectionConfig}>
      <Component {...props} />
    </PermissionProtectedRoute>
  );
};

/**
 * Component for unauthorized access page
 */
export const UnauthorizedPage: React.FC = () => {
  const { user } = useAppStore();
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Access Denied
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            You don't have permission to access this page.
          </p>
          {user && user.role && (
            <p className="mt-1 text-xs text-gray-500">
              Current role: {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </p>
          )}
          <div className="mt-6">
            <a
              href="/dashboard"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Go to Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Hook for checking permissions in components
 */
export const useRoutePermissions = () => {
  const { isAuthenticated, user } = useAppStore();
  const permissions = usePermissions();

  const checkRouteAccess = (config: Omit<PermissionProtectedRouteProps, 'children'>) => {
    if (!isAuthenticated || !user) return false;

    // Role-based check
    if (config.requiredRole) {
      const allowedRoles = Array.isArray(config.requiredRole) ? config.requiredRole : [config.requiredRole];
      
      // If user doesn't have a role yet, they don't have access
      if (!user.role) return false;
      
      if (!allowedRoles.includes(user.role)) {
        return false;
      }
    }

    // Permission-based check
    if (config.action && config.resource) {
      if (!permissions.hasPermission(config.action, config.resource)) {
        return false;
      }
    }

    // Navigation permission check
    if (config.navigationKey) {
      if (!permissions.canAccessNav(config.navigationKey)) {
        return false;
      }
    }

    // Custom permission check
    if (config.customPermissionCheck) {
      if (!config.customPermissionCheck(permissions)) {
        return false;
      }
    }

    return true;
  };

  return {
    checkRouteAccess,
    permissions,
    user,
    isAuthenticated
  };
};
