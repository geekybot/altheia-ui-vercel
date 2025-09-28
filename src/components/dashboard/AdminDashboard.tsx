import React, { useEffect } from 'react';
import { 
  Shield, 
  Users, 
  Building, 
  Settings, 
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  Eye,
  Gavel
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useWeb3 } from '../../hooks/useWeb3';
import { useAdminOperations } from '../../hooks/contracts/useAdminOperations';
import { UnifiedAssetList } from '../shared/UnifiedAssetList';

export const AdminDashboard: React.FC = () => {
  const { address, isConnected } = useWeb3();
  const {
    metrics,
    pendingActions,
    isLoadingMetrics,
    isPending,
    error,
    authError,
    pollingEnabled,
    isAdmin,
    adminDemoMode,
    approveAssetRegistration,
    refreshMetrics,
    retryConnection,
    enableAdminDemo,
    disableAdminDemo,
  } = useAdminOperations();

  useEffect(() => {
    // Only call refreshMetrics once when the component mounts and user is connected as admin
    if (isConnected && address && isAdmin) {
      refreshMetrics();
    }
  }, [isConnected, address, isAdmin]); // Removed refreshMetrics dependency to prevent infinite loop

  const handleVerifyIssuer = async (issuerAddress: string, approve: boolean) => {
    // For now, log the action - in real implementation would call contract
    console.log(`${approve ? 'Approving' : 'Rejecting'} issuer:`, issuerAddress);
    // Refresh metrics after action
    await refreshMetrics();
  };

  const handleAssetVerification = async (assetId: number, verified: boolean) => {
    if (verified) {
      // Use the actual contract function for asset approval
      try {
        await approveAssetRegistration(assetId, '0x0000000000000000000000000000000000000000', 'metadata');
        await refreshMetrics();
      } catch (error) {
        console.error('Failed to approve asset:', error);
      }
    } else {
      // For rejection, log the action - in real implementation would call contract
      console.log('Rejecting asset:', assetId);
      await refreshMetrics();
    }
  };

  const handleOracleUpdate = async (feedType: string) => {
    // For now, log the action - in real implementation would call oracle contract
    console.log('Updating oracle config for:', feedType);
    await refreshMetrics();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'issuer_kyc': return <Users className="h-4 w-4" />;
      case 'asset_verification': return <Building className="h-4 w-4" />;
      case 'validator_dispute': return <Gavel className="h-4 w-4" />;
      case 'oracle_config': return <Settings className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Admin Access Required</h3>
          <p className="text-gray-500">Please connect your admin wallet to access the control panel.</p>
        </div>
      </div>
    );
  }

  // Handle auth errors (non-admin user or API access issues)
  if (authError && isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
          <p className="text-gray-500 mb-4">{authError}</p>
          {!isAdmin && !adminDemoMode && (
            <>
              <p className="text-sm text-gray-400 mb-4">
                Current wallet: {address?.slice(0, 6)}...{address?.slice(-4)}
              </p>
              <div className="space-y-2">
                <Button 
                  onClick={enableAdminDemo}
                  variant="primary"
                  className="inline-flex items-center gap-2 mr-2"
                >
                  <Shield className="h-4 w-4" />
                  Enable Admin Demo
                </Button>
                <Button 
                  onClick={retryConnection}
                  variant="outline"
                  className="inline-flex items-center gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry Connection
                </Button>
              </div>
              <p className="text-xs text-gray-400 mt-4">
                Demo mode uses admin wallet: 0x742d...c5b for testing
              </p>
            </>
          )}
          {adminDemoMode && (
            <div className="space-y-2">
              <p className="text-sm text-green-600 mb-2">
                🔧 Admin Demo Mode Active
              </p>
              <Button 
                onClick={disableAdminDemo}
                variant="outline"
                className="inline-flex items-center gap-2 mr-2"
              >
                Disable Demo Mode
              </Button>
              <Button 
                onClick={retryConnection}
                variant="primary"
                className="inline-flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Connection
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Admin Control Panel</h1>
            {adminDemoMode && (
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                🔧 Demo Mode
              </Badge>
            )}
          </div>
          <p className="text-gray-500">
            System management and protocol administration
            {adminDemoMode && ' (Using demo admin wallet)'}
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={refreshMetrics} disabled={isLoadingMetrics || isPending}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingMetrics ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {pollingEnabled && (
            <Badge className="bg-green-100 text-green-800 border-green-200">
              Live Updates
            </Badge>
          )}
          {!pollingEnabled && isAdmin && (
            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
              Manual Refresh Only
            </Badge>
          )}
          {error && (
            <Badge className="bg-red-100 text-red-800 border-red-200">
              Contract Error
            </Badge>
          )}
        </div>
      </div>

      {/* System Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Issuers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics ? `${metrics.verifiedIssuers}/${metrics.totalIssuers}` : '--/--'}
                </p>
                <p className="text-xs text-gray-500">Verified/Total</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Validators</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics ? `${metrics.activeValidators}/${metrics.totalValidators}` : '--/--'}
                </p>
                <p className="text-xs text-gray-500">Active/Total</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <Shield className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Assets</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics ? `${metrics.verifiedAssets}/${metrics.totalAssets}` : '--/--'}
                </p>
                <p className="text-xs text-gray-500">Verified/Total</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Building className="h-4 w-4 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Actions</p>
                <p className="text-2xl font-bold text-gray-900">{pendingActions.length}</p>
                <p className="text-xs text-gray-500">Require attention</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
            Pending Administrative Actions
            <Badge variant="secondary" className="ml-2">{pendingActions.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingActions.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h3>
              <p className="text-gray-500">No pending administrative actions at this time.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingActions.map((action) => (
                <div key={action.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center">
                        {getActionIcon(action.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium text-gray-900">{action.title}</h4>
                          <Badge className={`text-xs ${getPriorityColor(action.priority)}`}>
                            {action.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{action.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(action.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {action.type === 'issuer_kyc' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleVerifyIssuer(action.data.issuerAddress, false)}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleVerifyIssuer(action.data.issuerAddress, true)}
                          >
                            Verify
                          </Button>
                        </>
                      )}
                      {action.type === 'asset_verification' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAssetVerification(action.data.assetId, false)}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleAssetVerification(action.data.assetId, true)}
                          >
                            Verify
                          </Button>
                        </>
                      )}
                      {action.type === 'oracle_config' && (
                        <Button
                          size="sm"
                          onClick={() => handleOracleUpdate(action.data.feedType)}
                        >
                          Update
                        </Button>
                      )}
                      <Button size="sm" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Asset Management Section */}
      <UnifiedAssetList 
        persona="admin" 
        maxItems={5} 
        className="col-span-full"
      />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 text-blue-600 mx-auto mb-3" />
            <h3 className="font-medium text-gray-900 mb-2">Issuer Management</h3>
            <p className="text-sm text-gray-600 mb-4">Review and verify issuer registrations</p>
            <Button variant="outline" size="sm">Manage Issuers</Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <Shield className="h-8 w-8 text-green-600 mx-auto mb-3" />
            <h3 className="font-medium text-gray-900 mb-2">Validator Oversight</h3>
            <p className="text-sm text-gray-600 mb-4">Monitor validator performance and disputes</p>
            <Button variant="outline" size="sm">Manage Validators</Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardContent className="p-6 text-center">
            <Settings className="h-8 w-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-medium text-gray-900 mb-2">Oracle Configuration</h3>
            <p className="text-sm text-gray-600 mb-4">Configure price feeds and external data</p>
            <Button variant="outline" size="sm">Configure Oracle</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
