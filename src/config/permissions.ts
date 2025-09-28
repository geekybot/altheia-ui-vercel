import { UserRole } from '../types';

export interface Permission {
  action: string;
  resource: string;
}

export interface RolePermissions {
  [key: string]: Permission[];
}

// Define all possible permissions for each role
export const ROLE_PERMISSIONS: RolePermissions = {
  admin: [
    // Admin has all permissions
    { action: 'read', resource: 'all' },
    { action: 'write', resource: 'all' },
    { action: 'manage', resource: 'all' },
    { action: 'approve', resource: 'all' },
    { action: 'reject', resource: 'all' },
    { action: 'configure', resource: 'all' }
  ],
  issuer: [
    // Asset management
    { action: 'submit', resource: 'assets' },
    { action: 'read', resource: 'own_assets' },
    { action: 'update', resource: 'own_assets' },
    { action: 'read', resource: 'verification_status' },
    
    // Profile management
    { action: 'read', resource: 'own_profile' },
    { action: 'update', resource: 'own_profile' },
    
    // Documentation
    { action: 'upload', resource: 'documents' },
    { action: 'read', resource: 'own_documents' },
    
    // Dashboard access
    { action: 'access', resource: 'dashboard' },
    { action: 'access', resource: 'issuer_dashboard' },
    { action: 'read', resource: 'portfolio_metrics' }
  ],
  validator: [
    // Asset validation
    { action: 'read', resource: 'pending_assets' },
    { action: 'score', resource: 'assets' },
    { action: 'validate', resource: 'assets' },
    { action: 'submit', resource: 'validation_reports' },
    
    // Dispute management
    { action: 'create', resource: 'disputes' },
    { action: 'read', resource: 'disputes' },
    
    // Staking and rewards
    { action: 'stake', resource: 'tokens' },
    { action: 'unstake', resource: 'tokens' },
    { action: 'claim', resource: 'rewards' },
    
    // Profile management
    { action: 'read', resource: 'own_profile' },
    { action: 'update', resource: 'validator_profile' },
    
    // Dashboard access
    { action: 'access', resource: 'dashboard' },
    { action: 'access', resource: 'validator_dashboard' },
    { action: 'read', resource: 'validation_metrics' }
  ],
  analyst: [
    // Model development
    { action: 'submit', resource: 'scoring_models' },
    { action: 'read', resource: 'own_models' },
    { action: 'update', resource: 'own_models' },
    
    // Asset scoring
    { action: 'read', resource: 'verified_assets' },
    { action: 'score', resource: 'verified_assets' },
    { action: 'submit', resource: 'risk_assessments' },
    
    // Analytics access
    { action: 'read', resource: 'market_data' },
    { action: 'read', resource: 'historical_scores' },
    
    // Dashboard access
    { action: 'access', resource: 'dashboard' },
    { action: 'access', resource: 'analyst_dashboard' },
    { action: 'read', resource: 'model_performance' }
  ],
  investor: [
    // Asset exploration
    { action: 'read', resource: 'verified_assets' },
    { action: 'read', resource: 'scored_assets' },
    { action: 'read', resource: 'asset_details' },
    { action: 'read', resource: 'risk_scores' },
    
    // Investment management
    { action: 'invest', resource: 'assets' },
    { action: 'read', resource: 'own_portfolio' },
    { action: 'read', resource: 'investment_history' },
    
    // Market data
    { action: 'read', resource: 'market_metrics' },
    { action: 'read', resource: 'asset_performance' },
    
    // Dashboard access
    { action: 'access', resource: 'dashboard' },
    { action: 'access', resource: 'investor_dashboard' },
    { action: 'read', resource: 'portfolio_analytics' }
  ]
};

// Navigation permissions - which menu items should be visible
export const NAVIGATION_PERMISSIONS = {
  dashboard: { action: 'access', resource: 'dashboard' },
  submit: { action: 'submit', resource: 'assets' },
  insights: { action: 'read', resource: 'market_data' },
  portfolio: { action: 'read', resource: 'own_portfolio' },
  admin: { action: 'manage', resource: 'all' },
  'my-assets': { action: 'read', resource: 'own_assets' },
  'asset-queue': { action: 'read', resource: 'pending_assets' },
  explore: { action: 'read', resource: 'scored_assets' },
  'score-assets': { action: 'score', resource: 'verified_assets' }
};

/**
 * Check if a role has a specific permission
 */
export function hasPermission(
  role: UserRole | null, 
  action: string, 
  resource: string
): boolean {
  if (!role) return false;
  
  const permissions = ROLE_PERMISSIONS[role] || [];
  
  return permissions.some(permission => {
    // Check for exact match
    if (permission.action === action && permission.resource === resource) {
      return true;
    }
    
    // Check for wildcard permissions (admin has all permissions)
    if (permission.action === action && permission.resource === 'all') {
      return true;
    }
    
    if (permission.action === 'all' && permission.resource === resource) {
      return true;
    }
    
    if (permission.action === 'all' && permission.resource === 'all') {
      return true;
    }
    
    return false;
  });
}

/**
 * Check if a role can access a specific navigation item
 */
export function canAccessNavigation(
  role: UserRole | null, 
  navigationKey: string
): boolean {
  if (!role) return false;
  
  const permission = NAVIGATION_PERMISSIONS[navigationKey as keyof typeof NAVIGATION_PERMISSIONS];
  if (!permission) return false;
  
  // Special handling for my-assets - allow if user can read any type of assets
  if (navigationKey === 'my-assets') {
    return hasPermission(role, 'read', 'own_assets') ||
           hasPermission(role, 'read', 'verified_assets') ||
           hasPermission(role, 'read', 'scored_assets') ||
           hasPermission(role, 'read', 'pending_assets') ||
           hasPermission(role, 'read', 'all');
  }
  
  return hasPermission(role, permission.action, permission.resource);
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Check if role can perform any action on a resource
 */
export function canAccessResource(
  role: UserRole | null, 
  resource: string
): boolean {
  if (!role) return false;
  
  const permissions = ROLE_PERMISSIONS[role] || [];
  
  return permissions.some(permission => 
    permission.resource === resource || permission.resource === 'all'
  );
}

/**
 * Get available actions for a role on a specific resource
 */
export function getAvailableActions(
  role: UserRole | null, 
  resource: string
): string[] {
  if (!role) return [];
  
  const permissions = ROLE_PERMISSIONS[role] || [];
  
  return permissions
    .filter(permission => 
      permission.resource === resource || permission.resource === 'all'
    )
    .map(permission => permission.action);
}
