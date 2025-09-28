import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { UserRole } from '../../types';

export interface NavigationItem {
  name: string;
  href: string;
  permissionKey?: string;
  roles?: UserRole[];
  icon?: React.ReactNode;
  badge?: string | number;
  external?: boolean;
}

export interface ConditionalNavigationProps {
  items: NavigationItem[];
  className?: string;
  itemClassName?: string;
  activeClassName?: string;
  inactiveClassName?: string;
  onClick?: (item: NavigationItem) => void;
  renderItem?: (item: NavigationItem, isActive: boolean, hasPermission: boolean) => React.ReactNode;
}

/**
 * Navigation component that conditionally renders items based on user permissions
 */
export const ConditionalNavigation: React.FC<ConditionalNavigationProps> = ({
  items,
  className = '',
  itemClassName = '',
  activeClassName = 'border-primary-500 text-primary-600',
  inactiveClassName = 'border-transparent text-dark-500 hover:border-dark-300 hover:text-dark-700',
  onClick,
  renderItem
}) => {
  const location = useLocation();
  const { canAccessNav, role } = usePermissions();

  const filterItemsByPermissions = (items: NavigationItem[]): NavigationItem[] => {
    return items.filter(item => {
      // If no role-based restriction, check permissions
      if (!item.roles || item.roles.length === 0) {
        // If no permission key specified, allow access
        if (!item.permissionKey) return true;
        return canAccessNav(item.permissionKey);
      }

      // Check if user has required role
      if (!role || !item.roles.includes(role)) {
        return false;
      }

      // If role matches, also check permissions if specified
      if (item.permissionKey) {
        return canAccessNav(item.permissionKey);
      }

      return true;
    });
  };

  const visibleItems = filterItemsByPermissions(items);

  const handleItemClick = (item: NavigationItem) => {
    if (onClick) {
      onClick(item);
    }
  };

  const isActive = (item: NavigationItem): boolean => {
    if (item.href.includes('?')) {
      // Handle query parameters
      const basePath = item.href.split('?')[0];
      return location.pathname === basePath;
    }
    return location.pathname === item.href;
  };

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <nav className={className}>
      {visibleItems.map((item) => {
        const active = isActive(item);
        const hasPermission = !item.permissionKey || canAccessNav(item.permissionKey);

        if (renderItem) {
          return renderItem(item, active, hasPermission);
        }

        if (item.external) {
          return (
            <a
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${itemClassName} ${active ? activeClassName : inactiveClassName}`}
              onClick={() => handleItemClick(item)}
            >
              <span className="flex items-center">
                {item.icon && <span className="mr-2">{item.icon}</span>}
                {item.name}
                {item.badge && (
                  <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
                    {item.badge}
                  </span>
                )}
              </span>
            </a>
          );
        }

        return (
          <Link
            key={item.name}
            to={item.href}
            className={`${itemClassName} ${active ? activeClassName : inactiveClassName}`}
            onClick={() => handleItemClick(item)}
          >
            <span className="flex items-center">
              {item.icon && <span className="mr-2">{item.icon}</span>}
              {item.name}
              {item.badge && (
                <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
                  {item.badge}
                </span>
              )}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

/**
 * Hook for building navigation items with permission checking
 */
export const useNavigationItems = () => {
  const { role, canAccessNav } = usePermissions();

  // Base navigation items available to all authenticated users
  const baseNavigation: NavigationItem[] = [
    { 
      name: 'Dashboard', 
      href: '/dashboard', 
      permissionKey: 'dashboard' 
    },
    { 
      name: 'Submit', 
      href: '/submit', 
      permissionKey: 'submit' 
    },
    { 
      name: 'Insights', 
      href: '/insights', 
      permissionKey: 'insights' 
    },
  ];

  // Role-specific navigation items
  const roleSpecificNavigation: NavigationItem[] = [
    // Issuer specific
    { 
      name: 'My Assets', 
      href: '/assets', 
      permissionKey: 'my-assets', 
      roles: ['issuer'] 
    },
    
    // Validator specific
    { 
      name: 'Asset Queue', 
      href: '/assets?filter=pending', 
      permissionKey: 'asset-queue', 
      roles: ['validator'] 
    },
    
    // Investor specific
    { 
      name: 'Explore', 
      href: '/assets?filter=scored', 
      permissionKey: 'explore', 
      roles: ['investor'] 
    },
    { 
      name: 'Portfolio', 
      href: '/portfolio', 
      permissionKey: 'portfolio', 
      roles: ['investor'] 
    },
    
    // Analyst specific
    { 
      name: 'Score Assets', 
      href: '/assets?filter=verified', 
      permissionKey: 'score-assets', 
      roles: ['analyst'] 
    },
    
    // Admin specific
    { 
      name: 'Admin Panel', 
      href: '/admin', 
      permissionKey: 'admin', 
      roles: ['admin'] 
    },
    { 
      name: 'Users', 
      href: '/admin/users', 
      permissionKey: 'admin', 
      roles: ['admin'] 
    },
    { 
      name: 'System', 
      href: '/admin/system', 
      permissionKey: 'admin', 
      roles: ['admin'] 
    },
  ];

  const getAllNavigation = (): NavigationItem[] => {
    return [...baseNavigation, ...roleSpecificNavigation];
  };

  const getFilteredNavigation = (): NavigationItem[] => {
    const allItems = getAllNavigation();
    return allItems.filter(item => {
      // Check role requirement
      if (item.roles && item.roles.length > 0) {
        if (!role || !item.roles.includes(role)) {
          return false;
        }
      }

      // Check permission requirement
      if (item.permissionKey) {
        return canAccessNav(item.permissionKey);
      }

      return true;
    });
  };

  return {
    baseNavigation,
    roleSpecificNavigation,
    getAllNavigation,
    getFilteredNavigation,
    role
  };
};
