import { useAuth } from './useAuth';
import { 
  hasPermission, 
  canAccessNavigation, 
  canAccessResource,
  getAvailableActions,
  getRolePermissions,
  Permission
} from '../config/permissions';
import { UserRole } from '../types';

export interface PermissionHookReturn {
  // Core permission checks
  hasPermission: (action: string, resource: string) => boolean;
  canAccess: (resource: string) => boolean;
  canAccessNav: (navigationKey: string) => boolean;
  
  // Utility functions
  getAvailableActions: (resource: string) => string[];
  getAllPermissions: () => Permission[];
  
  // Role information
  role: UserRole | null;
  isAdmin: boolean;
  isIssuer: boolean;
  isValidator: boolean;
  isAnalyst: boolean;
  isInvestor: boolean;
}

/**
 * Hook for managing user permissions based on their role
 */
export function usePermissions(): PermissionHookReturn {
  const { role } = useAuth();

  // Core permission check function
  const checkPermission = (action: string, resource: string): boolean => {
    return hasPermission(role, action, resource);
  };

  // Check if user can access a resource (any action)
  const checkCanAccess = (resource: string): boolean => {
    return canAccessResource(role, resource);
  };

  // Check if user can access a navigation item
  const checkCanAccessNav = (navigationKey: string): boolean => {
    return canAccessNavigation(role, navigationKey);
  };

  // Get available actions for a resource
  const getResourceActions = (resource: string): string[] => {
    return getAvailableActions(role, resource);
  };

  // Get all permissions for current role
  const getAllRolePermissions = (): Permission[] => {
    return role ? getRolePermissions(role) : [];
  };

  // Role check utilities
  const isAdmin = role === 'admin';
  const isIssuer = role === 'issuer';
  const isValidator = role === 'validator';
  const isAnalyst = role === 'analyst';
  const isInvestor = role === 'investor';

  return {
    // Core permission checks
    hasPermission: checkPermission,
    canAccess: checkCanAccess,
    canAccessNav: checkCanAccessNav,
    
    // Utility functions
    getAvailableActions: getResourceActions,
    getAllPermissions: getAllRolePermissions,
    
    // Role information
    role,
    isAdmin,
    isIssuer,
    isValidator,
    isAnalyst,
    isInvestor
  };
}

/**
 * Higher-order component for permission-based rendering
 */
export interface PermissionGateProps {
  children: React.ReactNode;
  action?: string;
  resource?: string;
  role?: UserRole | UserRole[];
  fallback?: React.ReactNode;
  navigationKey?: string;
}

export function PermissionGate({ 
  children, 
  action, 
  resource, 
  role: requiredRole, 
  fallback = null,
  navigationKey 
}: PermissionGateProps): React.ReactElement | null {
  const { role, hasPermission, canAccessNav } = usePermissions();

  // Check role-based access
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!role || !allowedRoles.includes(role)) {
      return fallback as React.ReactElement;
    }
  }

  // Check navigation access
  if (navigationKey) {
    if (!canAccessNav(navigationKey)) {
      return fallback as React.ReactElement;
    }
  }

  // Check permission-based access
  if (action && resource) {
    if (!hasPermission(action, resource)) {
      return fallback as React.ReactElement;
    }
  }

  return children as React.ReactElement;
}

/**
 * Hook for conditional UI rendering based on permissions
 */
export function useConditionalRender() {
  const permissions = usePermissions();

  const renderIf = (
    condition: boolean, 
    component: React.ReactNode, 
    fallback?: React.ReactNode
  ) => {
    return condition ? component : (fallback || null);
  };

  const renderForRole = (
    roles: UserRole | UserRole[], 
    component: React.ReactNode, 
    fallback?: React.ReactNode
  ) => {
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    const hasRole = permissions.role && allowedRoles.includes(permissions.role);
    return renderIf(Boolean(hasRole), component, fallback);
  };

  const renderForPermission = (
    action: string, 
    resource: string, 
    component: React.ReactNode, 
    fallback?: React.ReactNode
  ) => {
    const hasAccess = permissions.hasPermission(action, resource);
    return renderIf(hasAccess, component, fallback);
  };

  return {
    renderIf,
    renderForRole,
    renderForPermission,
    ...permissions
  };
}
