import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Users, 
  Building, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  BarChart3,
  Settings,
  RefreshCw,
  Eye,
  Filter,
  Download
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWaitForTransactionReceipt } from 'wagmi';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { TransactionConfirmation } from '../../shared/TransactionConfirmation';
import { useAdminOperations } from '../../../hooks/contracts/useAdminOperations';
import { useWeb3 } from '../../../hooks/useWeb3';

export const AdminDashboardStage: React.FC = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useWeb3();
  const {
    metrics,
    pendingActions,
    allIssuers,
    allValidators,
    isLoadingMetrics,
    error,
    authError,
    pollingEnabled,
    adminDemoMode,
    approveIssuer,
    approveValidator,
    updateIssuerAfterConfirmation,
    updateValidatorAfterConfirmation,
    refreshMetrics,
    retryConnection,
    enableAdminDemo,
    disableAdminDemo,
    hash, // Add hash from useAdminOperations
    hasPendingOperations, // Add pending operations state
    setHasPendingOperations, // Add pending operations control
    setActiveOperation, // Add active operation control
  } = useAdminOperations();
  
  const [activeTab, setActiveTab] = useState<'overview' | 'issuers' | 'validators' | 'pending' | 'disputes' | 'system'>('overview');
  const [pendingFilter, setPendingFilter] = useState<'all' | 'issuers' | 'validators'>('all');
  const [selectedAction, setSelectedAction] = useState<any>(null);
  const [operationLoading, setOperationLoading] = useState<string | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);

  // Transaction state management for admin operations
  const [pendingTx, setPendingTx] = useState<{
    hash?: string; // Hash may not be available immediately
    entityId: string;
    entityType: 'issuer' | 'validator';
    action: 'approve' | 'reject';
    notes?: string;
  } | null>(null);

  // Monitor for transaction hash from useAdminOperations
  useEffect(() => {
    if (hash && pendingTx && !pendingTx.hash) {
      console.log('📝 [Admin] Transaction hash available:', hash);
      console.log('🎯 [Admin] Toast should now show hash and explorer link');
      setPendingTx(prev => prev ? { ...prev, hash } : null);
    }
  }, [hash, pendingTx]);

  // Wait for transaction confirmation (only when hash is available)
  const { isLoading: isConfirming, isSuccess: isConfirmed, error: txError } = 
    useWaitForTransactionReceipt({ 
      hash: pendingTx?.hash as `0x${string}` | undefined 
    });

  // Handle successful blockchain confirmation - call API
  useEffect(() => {
    if (isConfirmed && pendingTx && pendingTx.hash) {
      console.log('✅ [Admin] Transaction confirmed, updating API:', pendingTx);
      
      const updateAPI = async () => {
        try {
          if (pendingTx.entityType === 'issuer') {
            await updateIssuerAfterConfirmation(
              pendingTx.entityId,
              pendingTx.action === 'approve',
              pendingTx.hash!,
              pendingTx.notes
            );
          } else {
            await updateValidatorAfterConfirmation(
              pendingTx.entityId,
              pendingTx.action === 'approve',
              pendingTx.hash!,
              pendingTx.notes
            );
          }
          
          console.log('✅ [Admin] Full approval flow completed successfully');
          
          // Don't clear pendingTx immediately - let the success toast show
          // The TransactionConfirmation component will auto-close with success status
          
          // Clear loading state and resume polling
          setOperationLoading(null);
          setHasPendingOperations(false); // Resume polling after completion
          setActiveOperation(null); // Clear active operation
          
          // The pendingTx will be cleared by the TransactionConfirmation autoClose
        } catch (error) {
          console.error('❌ [Admin] API update failed after blockchain confirmation:', error);
          setOperationError(error instanceof Error ? error.message : 'API update failed');
          // Keep the transaction details for retry
        }
      };
      
      updateAPI();
    }
  }, [isConfirmed, pendingTx, updateIssuerAfterConfirmation, updateValidatorAfterConfirmation]);

  // Handle transaction errors
  useEffect(() => {
    if (txError && pendingTx) {
      console.error('❌ [Admin] Transaction failed:', txError);
      setOperationError(txError.message || 'Transaction failed');
      setPendingTx(null);
      setOperationLoading(null);
      setHasPendingOperations(false); // Resume polling on error
      setActiveOperation(null); // Clear active operation on error
    }
  }, [txError, pendingTx]);

  useEffect(() => {
    // Load admin data when component mounts and user is connected - only once
    if (isConnected && address) {
      console.log('🚀 [AdminDashboard] Component mounted, triggering data fetch')
      refreshMetrics()
    }
  }, [isConnected, address]) // Removed refreshMetrics from dependencies to prevent loops

  // Approval handlers following validator onboarding pattern
  const handleApproveIssuer = async (entityId: string, approve: boolean, notes?: string) => {
    try {
      console.log(`🚀 [Admin] Starting ${approve ? 'approval' : 'rejection'} flow for issuer:`, entityId);
      
      // Set loading state and pause polling
      setOperationLoading(`${entityId}-${approve ? 'approve' : 'reject'}`);
      setOperationError(null);
      setHasPendingOperations(true); // Pause polling during operation
      
      // Step 1: Submit contract transaction
      await approveIssuer(entityId, approve, notes);
      
      console.log('📝 [Admin] Contract transaction submitted, waiting for hash...');
      
      // Step 2: Set pending transaction state (hash will be added automatically via useEffect)
      setPendingTx({
        entityId,
        entityType: 'issuer',
        action: approve ? 'approve' : 'reject',
        notes
      });
      
      console.log('🎯 [Admin] Toast should now appear (waiting for hash)');
      
      // Note: Hash will be available via useEffect monitoring, then API update will be called 
      // automatically after blockchain confirmation via the isConfirmed useEffect hook
      
    } catch (error) {
      console.error('❌ [Admin] Contract transaction failed:', error);
      setOperationError(error instanceof Error ? error.message : 'Transaction failed');
      setOperationLoading(null);
      setHasPendingOperations(false); // Resume polling on error
    }
  };

  const handleApproveValidator = async (entityId: string, approve: boolean, notes?: string) => {
    try {
      console.log(`🚀 [Admin] Starting ${approve ? 'approval' : 'rejection'} flow for validator:`, entityId);
      
      // Set loading state and pause polling
      setOperationLoading(`${entityId}-${approve ? 'approve' : 'reject'}`);
      setOperationError(null);
      setHasPendingOperations(true); // Pause polling during operation
      
      // Step 1: Submit contract transaction
      await approveValidator(entityId, approve, notes);
      
      console.log('📝 [Admin] Contract transaction submitted, waiting for hash...');
      
      // Step 2: Set pending transaction state (hash will be added automatically via useEffect)
      setPendingTx({
        entityId,
        entityType: 'validator',
        action: approve ? 'approve' : 'reject',
        notes
      });
      
      console.log('🎯 [Admin] Toast should now appear (waiting for hash)');
      
      // Note: Hash will be available via useEffect monitoring, then API update will be called 
      // automatically after blockchain confirmation via the isConfirmed useEffect hook
      
    } catch (error) {
      console.error('❌ [Admin] Contract transaction failed:', error);
      setOperationError(error instanceof Error ? error.message : 'Transaction failed');
      setOperationLoading(null);
      setHasPendingOperations(false); // Resume polling on error
    }
  };

  // Use real data from API, fallback to mock data if not available
  const adminData = {
    totalAssets: metrics?.totalAssets || 0,
    verifiedAssets: metrics?.verifiedAssets || 0,
    activeValidators: metrics?.activeValidators || 0,
    totalValidators: metrics?.totalValidators || 0,
    pendingVerifications: pendingActions.length,
    systemTVL: '$0.0M', // TODO: Implement when TVL endpoint is ready
    pendingIssuerApprovals: pendingActions.filter(action => action.type === 'issuer_kyc').length,
    pendingValidatorApprovals: pendingActions.filter(action => action.type === 'validator_verification').length,
    activeDisputes: pendingActions.filter(action => action.type === 'validator_dispute').length,
    systemHealth: error ? 'warning' as const : 'healthy' as const,
    oracleStatus: error ? 'warning' as const : 'operational' as const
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
          {!adminDemoMode && (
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
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="md:flex md:items-center md:justify-between mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              {adminDemoMode && (
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                  🔧 Demo Mode
                </Badge>
              )}
            </div>
            <p className="mt-1 text-gray-500">
              Protocol management and system oversight
              {adminDemoMode && ' (Using demo admin wallet)'}
            </p>
            <div className="mt-2 flex items-center space-x-4">
              <Badge className={adminData.systemHealth === 'healthy' ? "bg-green-50 text-green-700 border-green-200" : "bg-yellow-50 text-yellow-700 border-yellow-200"}>
                <Shield className="h-3 w-3 mr-1" />
                System {adminData.systemHealth === 'healthy' ? 'Healthy' : 'Warning'}
              </Badge>
              {pollingEnabled && (
                <Badge className="bg-green-100 text-green-800 border-green-200">
                  Live Updates
                </Badge>
              )}
              {!pollingEnabled && (
                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                  Manual Refresh Only
                </Badge>
              )}
              <span className="text-sm text-gray-500">
                Last updated: {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-3">
            <div className="text-sm text-gray-500 flex items-center">
              <RefreshCw className="h-4 w-4 mr-1" />
              Manual refresh only
            </div>
            <Button variant="outline" onClick={refreshMetrics} disabled={isLoadingMetrics}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingMetrics ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
            <Button onClick={() => navigate('/admin/settings')}>
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Operation Error Display */}
        {operationError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Operation Failed</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{operationError}</p>
                </div>
                <div className="mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setOperationError(null)}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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

        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'issuers', label: 'Issuers', icon: Users, badge: allIssuers?.length || 0 },
                { id: 'validators', label: 'Validators', icon: Shield, badge: allValidators?.length || 0 },
                { id: 'pending', label: 'Pending Approvals', icon: Clock, badge: pendingActions.length },
                { id: 'disputes', label: 'Disputes', icon: AlertTriangle, badge: adminData.activeDisputes },
                { id: 'system', label: 'System Health', icon: Settings }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap flex items-center py-4 px-1 border-b-2 font-medium text-sm`}
                >
                  <tab.icon className="h-4 w-4 mr-2" />
                  {tab.label}
                  {tab.badge && tab.badge > 0 && (
                    <Badge className="ml-2 bg-red-100 text-red-800 border-red-200">
                      {tab.badge}
                    </Badge>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {pendingActions.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h3>
                    <p className="text-gray-500">No recent administrative actions.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingActions
                      .slice(0, 5)
                      .map((action) => (
                        <div key={action.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex items-center space-x-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                              action.type === 'issuer_kyc' 
                                ? 'bg-blue-100' 
                                : 'bg-green-100'
                            }`}>
                              {action.type === 'issuer_kyc' && <Users className="h-4 w-4 text-blue-600" />}
                              {action.type === 'validator_verification' && <Shield className="h-4 w-4 text-green-600" />}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{action.title}</p>
                              <p className="text-xs text-gray-500">
                                {action.data?.businessName || action.data?.fullName} • {new Date(action.timestamp).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className="text-xs bg-orange-100 text-orange-700 border-orange-200">
                              Pending
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedAction(action)}
                              className="text-xs"
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              Review
                            </Button>
                          </div>
                        </div>
                      ))}
                    
                    {pendingActions.length > 5 && (
                      <div className="text-center pt-4">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setActiveTab('pending')}
                        >
                          View All ({pendingActions.length})
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Oracle Status</span>
                    <Badge className={adminData.oracleStatus === 'operational' ? "bg-green-100 text-green-800 border-green-200" : "bg-yellow-100 text-yellow-800 border-yellow-200"}>
                      {adminData.oracleStatus === 'operational' ? 'Operational' : 'Warning'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Smart Contracts</span>
                    <Badge className={adminData.systemHealth === 'healthy' ? "bg-green-100 text-green-800 border-green-200" : "bg-yellow-100 text-yellow-800 border-yellow-200"}>
                      {adminData.systemHealth === 'healthy' ? 'Healthy' : 'Warning'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">API Endpoints</span>
                    <Badge className={authError ? "bg-red-100 text-red-800 border-red-200" : "bg-green-100 text-green-800 border-green-200"}>
                      {authError ? 'Error' : 'Online'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'pending' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Pending Approvals</CardTitle>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
              
              {/* Filter Tabs */}
              <div className="flex space-x-1 mt-4">
                <button
                  onClick={() => setPendingFilter('all')}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    pendingFilter === 'all' 
                      ? 'bg-gray-100 text-gray-700 border border-gray-200' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  All ({pendingActions.length})
                </button>
                <button
                  onClick={() => setPendingFilter('issuers')}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    pendingFilter === 'issuers' 
                      ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Issuers ({pendingActions.filter(action => action.type === 'issuer_kyc').length})
                </button>
                <button
                  onClick={() => setPendingFilter('validators')}
                  className={`px-3 py-1 text-sm rounded-md transition-colors ${
                    pendingFilter === 'validators' 
                      ? 'bg-green-100 text-green-700 border border-green-200' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Validators ({pendingActions.filter(action => action.type === 'validator_verification').length})
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {pendingActions.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">All Caught Up!</h3>
                  <p className="text-gray-500">No pending approvals at this time.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingActions
                    .filter(action => {
                      if (pendingFilter === 'issuers') return action.type === 'issuer_kyc';
                      if (pendingFilter === 'validators') return action.type === 'validator_verification';
                      return true;
                    })
                    .map((action) => (
                      <div key={action.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge className={action.type === 'issuer_kyc' ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-green-100 text-green-800 border-green-200"}>
                                {action.type === 'issuer_kyc' ? 'Issuer' : 'Validator'}
                              </Badge>
                              <Badge className={`${action.priority === 'high' ? 'bg-red-100 text-red-800 border-red-200' : action.priority === 'medium' ? 'bg-orange-100 text-orange-800 border-orange-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
                                {action.priority}
                              </Badge>
                              <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                                Pending Review
                              </Badge>
                            </div>
                            <h3 className="font-medium text-gray-900">{action.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                            <div className="mt-2 text-sm text-gray-600 space-y-1">
                              {action.data?.businessName && <p><span className="font-medium">Business:</span> {action.data.businessName}</p>}
                              {action.data?.fullName && <p><span className="font-medium">Name:</span> {action.data.fullName}</p>}
                              {action.data?.organization && <p><span className="font-medium">Organization:</span> {action.data.organization}</p>}
                              {action.data?.jurisdiction && <p><span className="font-medium">Jurisdiction:</span> {action.data.jurisdiction}</p>}
                              <p><span className="font-medium">Submitted:</span> {new Date(action.timestamp).toLocaleDateString()}</p>
                              <p className="text-xs text-gray-400 font-mono">
                                <span className="font-medium">Wallet:</span> {action.data?.issuerAddress?.slice(0, 6)}...{action.data?.issuerAddress?.slice(-4) || action.data?.validatorAddress?.slice(0, 6)}...{action.data?.validatorAddress?.slice(-4)}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col space-y-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedAction(action)}
                              className="w-full"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Review
                            </Button>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 flex-1">
                                Reject
                              </Button>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700 flex-1">
                                Approve
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'issuers' && (
          <Card>
            <CardHeader>
              <CardTitle>Issuer Management</CardTitle>
              <p className="text-sm text-gray-600">All issuer registrations with current status</p>
            </CardHeader>
            <CardContent>
              {allIssuers.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Issuers</h3>
                  <p className="text-gray-500">No issuer registrations found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {allIssuers
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((issuer) => (
                      <div key={issuer.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                                Issuer
                              </Badge>
                              <Badge className={`${
                                issuer.status === 'approved' ? 'bg-green-100 text-green-800 border-green-200' :
                                issuer.status === 'rejected' ? 'bg-red-100 text-red-800 border-red-200' :
                                'bg-orange-100 text-orange-800 border-orange-200'
                              }`}>
                                {issuer.status === 'approved' ? 'Approved' :
                                 issuer.status === 'rejected' ? 'Rejected' : 'Pending Review'}
                              </Badge>
                              {issuer.data?.business_type && (
                                <Badge variant="secondary" className="bg-gray-100 text-gray-700 border-gray-200">
                                  {issuer.data.business_type}
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-medium text-gray-900">{issuer.name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{issuer.data?.description}</p>
                            <div className="mt-2 text-sm text-gray-600 space-y-1">
                              {issuer.data?.jurisdiction && <p><span className="font-medium">Jurisdiction:</span> {issuer.data.jurisdiction}</p>}
                              {issuer.data?.regulatory_license && <p><span className="font-medium">License:</span> {issuer.data.regulatory_license}</p>}
                              <p><span className="font-medium">Submitted:</span> {new Date(issuer.timestamp).toLocaleDateString()}</p>
                              {issuer.data?.approved_at && (
                                <p><span className="font-medium">Approved:</span> {new Date(issuer.data.approved_at).toLocaleDateString()}</p>
                              )}
                              <p className="text-xs text-gray-400 font-mono">
                                <span className="font-medium">Wallet:</span> {issuer.data?.wallet_address?.slice(0, 6)}...{issuer.data?.wallet_address?.slice(-4)}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col space-y-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedAction({
                                id: issuer.id,
                                type: 'issuer_kyc',
                                title: `Issuer: ${issuer.name}`,
                                description: issuer.data?.description || 'Business registration',
                                priority: 'high',
                                timestamp: issuer.timestamp,
                                data: issuer.data
                              })}
                              className="w-full"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Review
                            </Button>
                            {issuer.status === 'pending' && (
                              <div className="flex space-x-2">
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  className="text-red-600 border-red-200 hover:bg-red-50 flex-1"
                                  onClick={() => handleApproveIssuer(issuer.id, false)}
                                  disabled={operationLoading?.startsWith(`issuer-${issuer.id}`)}
                                >
                                  {operationLoading === `issuer-${issuer.id}-reject` ? 'Rejecting...' : 'Reject'}
                                </Button>
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-700 flex-1"
                                  onClick={() => handleApproveIssuer(issuer.id, true)}
                                  disabled={operationLoading?.startsWith(`issuer-${issuer.id}`)}
                                >
                                  {operationLoading === `issuer-${issuer.id}-approve` ? 'Approving...' : 'Approve'}
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'validators' && (
          <Card>
            <CardHeader>
              <CardTitle>Validator Management</CardTitle>
              <p className="text-sm text-gray-600">All validator registrations with current status</p>
            </CardHeader>
            <CardContent>
              {allValidators.length === 0 ? (
                <div className="text-center py-8">
                  <Shield className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Validators</h3>
                  <p className="text-gray-500">No validator registrations found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {allValidators
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((validator) => (
                      <div key={validator.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge className="bg-green-100 text-green-800 border-green-200">
                                Validator
                              </Badge>
                              <Badge className={`${
                                validator.status === 'approved' ? 'bg-green-100 text-green-800 border-green-200' :
                                validator.status === 'rejected' ? 'bg-red-100 text-red-800 border-red-200' :
                                'bg-orange-100 text-orange-800 border-orange-200'
                              }`}>
                                {validator.status === 'approved' ? 'Approved' :
                                 validator.status === 'rejected' ? 'Rejected' : 'Pending Review'}
                              </Badge>
                              {validator.data?.professional_title && (
                                <Badge variant="secondary" className="bg-gray-100 text-gray-700 border-gray-200">
                                  {validator.data.professional_title}
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-medium text-gray-900">{validator.name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{validator.data?.bio || `${validator.data?.years_experience} years experience in risk assessment`}</p>
                            <div className="mt-2 text-sm text-gray-600 space-y-1">
                              {validator.data?.organization && <p><span className="font-medium">Organization:</span> {validator.data.organization}</p>}
                              {validator.data?.years_experience && <p><span className="font-medium">Experience:</span> {validator.data.years_experience} years</p>}
                              {validator.data?.specializations && (
                                <div>
                                  <span className="font-medium">Specializations:</span> {validator.data.specializations.join(', ')}
                                </div>
                              )}
                              <p><span className="font-medium">Submitted:</span> {new Date(validator.timestamp).toLocaleDateString()}</p>
                              {validator.data?.approved_at && (
                                <p><span className="font-medium">Approved:</span> {new Date(validator.data.approved_at).toLocaleDateString()}</p>
                              )}
                              <p className="text-xs text-gray-400 font-mono">
                                <span className="font-medium">Wallet:</span> {validator.data?.wallet_address?.slice(0, 6)}...{validator.data?.wallet_address?.slice(-4)}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col space-y-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedAction({
                                id: validator.id,
                                type: 'validator_verification',
                                title: `Validator: ${validator.name}`,
                                description: validator.data?.bio || 'Professional validation',
                                priority: 'high',
                                timestamp: validator.timestamp,
                                data: validator.data
                              })}
                              className="w-full"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Review
                            </Button>
                            {validator.status === 'pending' && (
                              <div className="flex space-x-2">
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  className="text-red-600 border-red-200 hover:bg-red-50 flex-1"
                                  onClick={() => handleApproveValidator(validator.id, false)}
                                  disabled={operationLoading?.startsWith(`validator-${validator.id}`)}
                                >
                                  {operationLoading === `validator-${validator.id}-reject` ? 'Rejecting...' : 'Reject'}
                                </Button>
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-700 flex-1"
                                  onClick={() => handleApproveValidator(validator.id, true)}
                                  disabled={operationLoading?.startsWith(`validator-${validator.id}`)}
                                >
                                  {operationLoading === `validator-${validator.id}-approve` ? 'Approving...' : 'Approve'}
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Other tab content would go here */}
        
        {/* Comprehensive Review Modal */}
        {selectedAction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto m-4">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedAction.type === 'issuer_kyc' ? 'Issuer' : 'Validator'} Registration Review
                  </h2>
                  <p className="text-gray-600 mt-1">
                    {selectedAction.type === 'issuer_kyc' ? 'Business Entity Verification' : 'Professional Validation'}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedAction(null)} className="text-gray-500 hover:text-gray-700">
                  ✕
                </Button>
              </div>
              
              <div className="space-y-6">
                {/* Status and Priority */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <div className="mt-1">
                        <Badge className={`${
                          selectedAction.data?.status === 'pending' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                          selectedAction.data?.status === 'approved' ? 'bg-green-100 text-green-800 border-green-200' :
                          selectedAction.data?.status === 'rejected' ? 'bg-red-100 text-red-800 border-red-200' :
                          'bg-gray-100 text-gray-800 border-gray-200'
                        }`}>
                          {selectedAction.data?.status?.charAt(0).toUpperCase() + selectedAction.data?.status?.slice(1) || 'Pending'}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Priority</label>
                      <div className="mt-1">
                        <Badge className={`${
                          selectedAction.priority === 'high' ? 'bg-red-100 text-red-800 border-red-200' :
                          selectedAction.priority === 'medium' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                          'bg-yellow-100 text-yellow-800 border-yellow-200'
                        }`}>
                          {selectedAction.priority?.charAt(0).toUpperCase() + selectedAction.priority?.slice(1)}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Entity Type</label>
                      <div className="mt-1">
                        <Badge className={selectedAction.type === 'issuer_kyc' ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-green-100 text-green-800 border-green-200"}>
                          {selectedAction.type === 'issuer_kyc' ? 'Issuer' : 'Validator'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Issuer-specific fields */}
                {selectedAction.type === 'issuer_kyc' && (
                  <>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Business Name</label>
                        <p className="text-lg font-semibold text-gray-900 mt-1">{selectedAction.data?.business_name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Business Type</label>
                        <p className="text-gray-900 mt-1">{selectedAction.data?.business_type}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Jurisdiction</label>
                        <p className="text-gray-900 mt-1">{selectedAction.data?.jurisdiction}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Regulatory License</label>
                        <p className="text-gray-900 mt-1 font-mono text-sm">{selectedAction.data?.regulatory_license}</p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">Website</label>
                      <p className="text-blue-600 mt-1">
                        <a href={selectedAction.data?.website} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {selectedAction.data?.website}
                        </a>
                      </p>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">Business Description</label>
                      <p className="text-gray-700 mt-1 leading-relaxed">{selectedAction.data?.description}</p>
                    </div>
                  </>
                )}

                {/* Validator-specific fields */}
                {selectedAction.type === 'validator_verification' && (
                  <>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Full Name</label>
                        <p className="text-lg font-semibold text-gray-900 mt-1">{selectedAction.data?.full_name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Email</label>
                        <p className="text-gray-900 mt-1">{selectedAction.data?.email}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Professional Title</label>
                        <p className="text-gray-900 mt-1">{selectedAction.data?.professional_title}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">Organization</label>
                        <p className="text-gray-900 mt-1">{selectedAction.data?.organization}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Years of Experience</label>
                        <p className="text-gray-900 mt-1">{selectedAction.data?.years_experience} years</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600">LinkedIn Profile</label>
                        <p className="text-blue-600 mt-1">
                          <a href={selectedAction.data?.linkedin_profile} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            {selectedAction.data?.linkedin_profile ? 'View Profile' : 'Not provided'}
                          </a>
                        </p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">Specializations</label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedAction.data?.specializations?.map((spec: string, index: number) => (
                          <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                            {spec}
                          </Badge>
                        )) || <span className="text-gray-500 text-sm">None specified</span>}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">Certifications</label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedAction.data?.certifications?.map((cert: string, index: number) => (
                          <Badge key={index} variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                            {cert}
                          </Badge>
                        )) || <span className="text-gray-500 text-sm">None specified</span>}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-600">Professional Bio</label>
                      <p className="text-gray-700 mt-1 leading-relaxed">{selectedAction.data?.bio || 'No bio provided'}</p>
                    </div>
                    
                    {selectedAction.data?.portfolio_url && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Portfolio</label>
                        <p className="text-blue-600 mt-1">
                          <a href={selectedAction.data?.portfolio_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            {selectedAction.data?.portfolio_url}
                          </a>
                        </p>
                      </div>
                    )}
                  </>
                )}

                {/* Common fields */}
                <div className="border-t pt-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Wallet Address</label>
                      <p className="text-gray-700 text-sm font-mono bg-gray-50 p-3 rounded border mt-1">
                        {selectedAction.data?.wallet_address}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Submission Date</label>
                      <p className="text-gray-900 mt-1">{new Date(selectedAction.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Documents Section */}
                <div className="border-t pt-6">
                  <label className="text-lg font-medium text-gray-900">Supporting Documents</label>
                  <div className="mt-4 space-y-3">
                    {selectedAction.data?.documents?.length > 0 ? (
                      selectedAction.data.documents.map((doc: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                          <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{doc.file_name}</p>
                              <p className="text-xs text-gray-500">
                                Type: {doc.file_type} • Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-gray-400 font-mono">IPFS: {doc.ipfs_hash}</p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline" className="flex items-center space-x-1">
                            <Download className="h-4 w-4" />
                            <span>Download</span>
                          </Button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-gray-500">No documents uploaded</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Admin Notes Section (if any) */}
                {(selectedAction.data?.approved_by || selectedAction.data?.approved_at) && (
                  <div className="border-t pt-6">
                    <label className="text-lg font-medium text-gray-900">Administrative Information</label>
                    <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                      {selectedAction.data?.approved_by && (
                        <div className="mb-2">
                          <span className="text-sm font-medium text-gray-600">Approved by: </span>
                          <span className="text-sm font-mono text-gray-900">{selectedAction.data.approved_by}</span>
                        </div>
                      )}
                      {selectedAction.data?.approved_at && (
                        <div>
                          <span className="text-sm font-medium text-gray-600">Approved at: </span>
                          <span className="text-sm text-gray-900">{new Date(selectedAction.data.approved_at).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Action buttons */}
              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t">
                <Button variant="outline" onClick={() => setSelectedAction(null)}>
                  Close
                </Button>
                {selectedAction.data?.status === 'pending' && (
                  <>
                    <Button 
                      variant="outline" 
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => {
                        const actionType = selectedAction.type === 'issuer_kyc' ? 'issuer' : 'validator';
                        if (actionType === 'issuer') {
                          handleApproveIssuer(selectedAction.id, false);
                        } else {
                          handleApproveValidator(selectedAction.id, false);
                        }
                        setSelectedAction(null);
                      }}
                      disabled={operationLoading?.includes(selectedAction.id)}
                    >
                      {operationLoading?.includes(`${selectedAction.id}-reject`) ? 'Rejecting...' : 'Reject Application'}
                    </Button>
                    <Button 
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => {
                        const actionType = selectedAction.type === 'issuer_kyc' ? 'issuer' : 'validator';
                        if (actionType === 'issuer') {
                          handleApproveIssuer(selectedAction.id, true);
                        } else {
                          handleApproveValidator(selectedAction.id, true);
                        }
                        setSelectedAction(null);
                      }}
                      disabled={operationLoading?.includes(selectedAction.id)}
                    >
                      {operationLoading?.includes(`${selectedAction.id}-approve`) ? 'Approving...' : 'Approve Application'}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Transaction Confirmation Toast */}
        {pendingTx && (
          <TransactionConfirmation
            txHash={pendingTx.hash}
            status={
              txError ? 'error' :
              isConfirmed ? 'success' :
              'pending'
            }
            title={`${pendingTx.action === 'approve' ? 'Approving' : 'Rejecting'} ${pendingTx.entityType === 'issuer' ? 'Issuer' : 'Validator'}`}
            description={
              !pendingTx.hash 
                ? `Submitting ${pendingTx.action} transaction to blockchain...`
                : `${pendingTx.action === 'approve' ? 'Approving' : 'Rejecting'} ${pendingTx.entityType} registration on the blockchain.`
            }
            errorMessage={txError?.message}
            autoClose={isConfirmed} // Auto-close on success
            autoCloseDelay={3000} // Show success for 3 seconds
            onClose={() => {
              // Clear all state when closing (either manual or auto-close)
              setPendingTx(null);
              setOperationLoading(null);
              setHasPendingOperations(false);
              setActiveOperation(null);
            }}
          />
        )}
      </div>
    );
  };
