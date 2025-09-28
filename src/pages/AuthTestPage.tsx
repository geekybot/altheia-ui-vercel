import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePermissions, PermissionGate } from '../hooks/usePermissions';
import { useNavigationItems, ConditionalNavigation } from '../components/layout/ConditionalNavigation';
import { Layout } from '../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Shield, User, Key, Navigation, Settings } from 'lucide-react';
import { AuthSystemTest } from '../components/auth/AuthSystemTest';
import { AuthStatusCard } from '../components/auth/AuthStatusCard';

/**
 * Test page for authentication and permission system
 * This page helps developers and administrators verify the system works correctly
 */
export const AuthTestPage: React.FC = () => {
  const auth = useAuth();
  const permissions = usePermissions();
  const { getFilteredNavigation, getAllNavigation } = useNavigationItems();

  const allNav = getAllNavigation();
  const filteredNav = getFilteredNavigation();

  return (
    <Layout>
      <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Authentication & Permission System Test
          </h1>
          <p className="text-gray-600">
            This page tests the contract-based authentication and permission system
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* New: Auth Status Card */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Authentication Status Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AuthStatusCard />
              </CardContent>
            </Card>
          </div>

          {/* New: Comprehensive Test Suite */}
          <div className="lg:col-span-2">
            <AuthSystemTest />
          </div>

          {/* Authentication State */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                Authentication State
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Address</label>
                  <p className="text-sm font-mono bg-gray-50 p-2 rounded">
                    {auth.address || 'Not connected'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Role</label>
                  <div className="mt-1">
                    {auth.role ? (
                      <Badge variant="success">
                        {auth.role.charAt(0).toUpperCase() + auth.role.slice(1)}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">No Role</Badge>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Loading</label>
                  <p className="text-sm">
                    {auth.isLoading ? (
                      <Badge variant="warning">Loading...</Badge>
                    ) : (
                      <Badge variant="success">Ready</Badge>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Registered</label>
                  <p className="text-sm">
                    {auth.isRegistered ? (
                      <Badge variant="success">Yes</Badge>
                    ) : (
                      <Badge variant="error">No</Badge>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Needs Onboarding</label>
                  <p className="text-sm">
                    {auth.needsOnboarding ? (
                      <Badge variant="warning">Yes</Badge>
                    ) : (
                      <Badge variant="success">No</Badge>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Error</label>
                  <p className="text-sm">
                    {auth.error ? (
                      <Badge variant="error">Error</Badge>
                    ) : (
                      <Badge variant="success">None</Badge>
                    )}
                  </p>
                </div>
              </div>
              
              {auth.error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-sm text-red-600">{auth.error}</p>
                </div>
              )}

              <div className="pt-4 space-y-2">
                <Button
                  onClick={() => auth.detectRole()}
                  disabled={auth.isLoading}
                  size="sm"
                  className="w-full"
                >
                  Re-detect Role
                </Button>
                <Button
                  onClick={() => auth.refreshAuth()}
                  disabled={auth.isLoading}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  Refresh Auth
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Permission State */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="h-5 w-5 mr-2" />
                Permission State
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Current Role</label>
                  <p className="text-sm">
                    {permissions.role ? (
                      <Badge variant="primary">
                        {permissions.role.charAt(0).toUpperCase() + permissions.role.slice(1)}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">No Role</Badge>
                    )}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Is Admin</label>
                  <p className="text-sm">
                    <Badge variant={permissions.isAdmin ? "success" : "neutral"}>
                      {permissions.isAdmin ? "Yes" : "No"}
                    </Badge>
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500 block mb-2">Role Checks</label>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>Issuer:</span>
                    <Badge variant={permissions.isIssuer ? "success" : "neutral"} className="text-xs">
                      {permissions.isIssuer ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Validator:</span>
                    <Badge variant={permissions.isValidator ? "success" : "neutral"} className="text-xs">
                      {permissions.isValidator ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Analyst:</span>
                    <Badge variant={permissions.isAnalyst ? "success" : "neutral"} className="text-xs">
                      {permissions.isAnalyst ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Investor:</span>
                    <Badge variant={permissions.isInvestor ? "success" : "neutral"} className="text-xs">
                      {permissions.isInvestor ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500 block mb-2">Permission Tests</label>
                <div className="space-y-1 text-sm">
                  {[
                    { action: 'access', resource: 'dashboard' },
                    { action: 'submit', resource: 'assets' },
                    { action: 'read', resource: 'market_data' },
                    { action: 'manage', resource: 'all' },
                    { action: 'score', resource: 'verified_assets' }
                  ].map(({ action, resource }) => (
                    <div key={`${action}-${resource}`} className="flex justify-between items-center">
                      <span className="font-mono text-xs">{action}:{resource}</span>
                      <Badge 
                        variant={permissions.hasPermission(action, resource) ? "success" : "error"}
                        className="text-xs"
                      >
                        {permissions.hasPermission(action, resource) ? "✓" : "✗"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation Testing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Navigation className="h-5 w-5 mr-2" />
                Navigation Testing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500 block mb-2">
                  All Navigation Items ({allNav.length})
                </label>
                <div className="space-y-1">
                  {allNav.map((item) => (
                    <div key={item.name} className="flex justify-between items-center text-sm">
                      <span>{item.name}</span>
                      <Badge variant="neutral" className="text-xs">
                        {item.permissionKey || 'No Key'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500 block mb-2">
                  Filtered Navigation Items ({filteredNav.length})
                </label>
                <div className="space-y-1">
                  {filteredNav.map((item) => (
                    <div key={item.name} className="flex justify-between items-center text-sm">
                      <span className="text-green-600">{item.name}</span>
                      <Badge variant="success" className="text-xs">
                        Allowed
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Permission Gates Test */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Permission Gates Test
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <PermissionGate action="manage" resource="all">
                  <div className="p-3 bg-red-50 border border-red-200 rounded">
                    <p className="text-sm text-red-600 font-medium">
                      🔒 Admin Only Content
                    </p>
                    <p className="text-xs text-red-500">
                      This content is only visible to administrators
                    </p>
                  </div>
                </PermissionGate>

                <PermissionGate action="submit" resource="assets">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-sm text-blue-600 font-medium">
                      📝 Asset Submission Content
                    </p>
                    <p className="text-xs text-blue-500">
                      This content is visible to users who can submit assets
                    </p>
                  </div>
                </PermissionGate>

                <PermissionGate action="read" resource="market_data">
                  <div className="p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-green-600 font-medium">
                      📊 Market Data Content
                    </p>
                    <p className="text-xs text-green-500">
                      This content is visible to users who can read market data
                    </p>
                  </div>
                </PermissionGate>

                <PermissionGate role="issuer">
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded">
                    <p className="text-sm text-purple-600 font-medium">
                      🏢 Issuer Role Content
                    </p>
                    <p className="text-xs text-purple-500">
                      This content is only visible to issuers
                    </p>
                  </div>
                </PermissionGate>

                <PermissionGate navigationKey="admin">
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded">
                    <p className="text-sm text-orange-600 font-medium">
                      ⚙️ Admin Navigation Content
                    </p>
                    <p className="text-xs text-orange-500">
                      This content is visible to users who can access admin navigation
                    </p>
                  </div>
                </PermissionGate>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Information */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              System Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <label className="font-medium text-gray-500">Admin Wallet</label>
                <p className="font-mono text-xs bg-gray-50 p-2 rounded mt-1">
                  {import.meta.env.VITE_ADMIN_WALLET_ADDRESS || 'Not configured'}
                </p>
              </div>
              <div>
                <label className="font-medium text-gray-500">Debug Mode</label>
                <p className="mt-1">
                  <Badge variant={import.meta.env.VITE_DEBUG_MODE ? "success" : "neutral"}>
                    {import.meta.env.VITE_DEBUG_MODE ? "Enabled" : "Disabled"}
                  </Badge>
                </p>
              </div>
              <div>
                <label className="font-medium text-gray-500">Mock Data</label>
                <p className="mt-1">
                  <Badge variant={import.meta.env.VITE_ENABLE_MOCK_DATA ? "warning" : "success"}>
                    {import.meta.env.VITE_ENABLE_MOCK_DATA ? "Enabled" : "Disabled"}
                  </Badge>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};
