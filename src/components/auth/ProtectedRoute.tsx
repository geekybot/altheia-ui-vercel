import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../../store';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
  fallbackPath?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  fallbackPath = '/login'
}) => {
  const { isAuthenticated, user } = useAppStore();
  const location = useLocation();

  // Check if user is authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // Check if specific role is required
  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    
    // If user doesn't have a role yet, redirect to role selection
    if (!user.role) {
      return <Navigate to="/connect-wallet" replace />;
    }
    
    if (!allowedRoles.includes(user.role)) {
      // Redirect to appropriate dashboard based on user's actual role
      const roleDashboards: Record<UserRole, string> = {
        issuer: '/issuer',
        validator: '/validator', 
        investor: '/investor',
        analyst: '/analyst',
        admin: '/admin/dashboard'
      };
      
      const redirectPath = roleDashboards[user.role] || '/';
      return <Navigate to={redirectPath} replace />;
    }
  }

  return <>{children}</>;
};

// Higher-order component for role-based protection
export const withRoleProtection = (
  Component: React.ComponentType<any>,
  requiredRole?: UserRole | UserRole[]
) => {
  return (props: any) => (
    <ProtectedRoute requiredRole={requiredRole}>
      <Component {...props} />
    </ProtectedRoute>
  );
};

// Hook for checking role permissions
export const useRoleAccess = (requiredRole?: UserRole | UserRole[]) => {
  const { user, isAuthenticated } = useAppStore();

  const hasAccess = React.useMemo(() => {
    if (!isAuthenticated || !user) return false;
    
    if (!requiredRole) return true;
    
    // If user doesn't have a role yet, they don't have access to role-restricted routes
    if (!user.role) return false;
    
    const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    return allowedRoles.includes(user.role);
  }, [isAuthenticated, user, requiredRole]);

  return {
    hasAccess,
    userRole: user?.role,
    isAuthenticated
  };
};
