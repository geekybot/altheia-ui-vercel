// Admin-specific contract operations for admin users - Fetch real admin data from API
import { useWriteContract } from 'wagmi'
import { useState, useEffect, useCallback } from 'react'
import { apiService } from '../../services/apiService'
import { useWeb3 } from '../useWeb3'
import { usePermissions } from '../usePermissions'
import { useAltheiaIssuer } from './useAltheiaIssuer'
import { useAltheiaValidator } from './useAltheiaValidator'
import { useAssetListQuick } from '../useAssetListQuick'

interface SystemMetrics {
  totalIssuers: number;
  verifiedIssuers: number;
  totalValidators: number;
  activeValidators: number;
  totalAssets: number;
  verifiedAssets: number;
  pendingVerifications: number;
  oracleRequests: number;
}

interface PendingAction {
  id: string;
  type: 'issuer_kyc' | 'asset_verification' | 'validator_dispute' | 'validator_verification' | 'oracle_config';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  timestamp: string;
  data: any;
  contractAddress?: string;
  functionName?: string;
  args?: any[];
}

interface AdminRecord {
  id: string;
  type: 'issuer' | 'validator';
  name: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string;
  data: any;
}

export function useAdminOperations() {
  const { address } = useWeb3()
  const { isAdmin } = usePermissions()
  const { writeContract: _writeContract, data: hash, isPending, error } = useWriteContract()
  const { verifyIssuer, hash: issuerHash, isPending: issuerPending, error: issuerError } = useAltheiaIssuer()
  const { setValidatorStatus, hash: validatorHash, isPending: validatorPending, error: validatorError } = useAltheiaValidator()
  
  // Get combined asset data from contracts and API
  const { totalAssets, verifiedAssets, loading: assetDataLoading } = useAssetListQuick()
  
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [pendingActions, setPendingActions] = useState<PendingAction[]>([])
  const [allIssuers, setAllIssuers] = useState<AdminRecord[]>([])
  const [allValidators, setAllValidators] = useState<AdminRecord[]>([])
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [pollingEnabled, setPollingEnabled] = useState(false) // Disabled auto polling
  const [adminDemoMode, setAdminDemoMode] = useState(false)
  const [lastFetchTime, setLastFetchTime] = useState<number>(0)
  
  // Track pending operations to pause polling
  const [hasPendingOperations, setHasPendingOperations] = useState(false)
  
  // Track which type of operation is currently active to use the right hash
  const [activeOperation, setActiveOperation] = useState<'issuer' | 'validator' | null>(null)
  
  // Configure API service with wallet address
  useEffect(() => {
    if (address) {
      apiService.setWalletAddress(address)
    }
  }, [address])

  // Check if we should enable admin demo mode
  // Enable demo mode if user clicks admin dashboard or if environment is development
  const enableAdminDemo = useCallback(() => {
    console.log('🔧 [Admin] Enabling admin demo mode for testing')
    apiService.enableAdminDemoMode()
    setAdminDemoMode(true)
    setAuthError(null)
    setPollingEnabled(true)
  }, [])

  const disableAdminDemo = useCallback(() => {
    console.log('🔧 [Admin] Disabling admin demo mode')
    apiService.disableAdminDemoMode()
    setAdminDemoMode(false)
  }, [])

  // Legacy - getAllActiveAssets no longer exists in AltheiaScoreRegistry
  // Commenting out for now and using mock data
  /*
  const { data: allAssetsData } = useReadContract({
    address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
    abi: altheiaScoreRegistryAbi,
    functionName: 'getAllActiveAssets', // This function doesn't exist
    query: {
      enabled: !!contractAddresses.ALTHEIA_REGISTRY,
      refetchInterval: 30000,
      staleTime: 20000,
      retry: 1,
    },
  })
  */
  const allAssetsData = undefined // Using mock data instead

  // Update metrics when data changes
  useEffect(() => {
    const updateMetrics = () => {
      const totalAssets = allAssetsData ? (allAssetsData as bigint[]).length : 0
      
      setMetrics({
        totalIssuers: 15, // Mock data - would come from issuer contract
        verifiedIssuers: 12, // Mock data - would come from issuer contract
        totalValidators: 8, // Mock data - would come from validator contract
        activeValidators: 6, // Mock data - would come from validator contract
        totalAssets,
        verifiedAssets: Math.floor(totalAssets * 0.8), // Mock calculation
        pendingVerifications: Math.floor(totalAssets * 0.2), // Mock calculation
        oracleRequests: 3, // Mock data - would come from oracle contract
      })
    }

    updateMetrics()
  }, [allAssetsData])

  // Fetch real admin data from API
  const fetchAdminData = useCallback(async () => {
    if (!address) {
      console.log('⚠️ [Admin] No wallet address, skipping admin data fetch')
      return
    }
    
    // Note: Removed pollingEnabled check - manual fetching should still work even if auto-polling is disabled

    // Throttle API calls - don't fetch more than once every 10 seconds
    const now = Date.now()
    if (now - lastFetchTime < 10000) {
      console.log('⚠️ [Admin] Throttling: Last fetch was too recent, skipping')
      return
    }
    setLastFetchTime(now)
    
    // Since the API endpoints are working (returning 200), let's proceed regardless of frontend isAdmin check
    // The backend will handle the actual authorization
    console.log('🔄 [Admin] Attempting to fetch admin data (backend handles auth)...')
    
    setIsLoadingMetrics(true)
    setAuthError(null) // Clear any previous auth errors
    
    try {
      console.log('🔄 [Admin] Fetching real admin data...')
      
      // Fetch issuers data
      const issuersResponse = await apiService.getAdminIssuers()
      console.log('📊 [Admin] Issuers data:', issuersResponse)
      
      // Fetch validators data  
      const validatorsResponse = await apiService.getAdminValidators()
      console.log('📊 [Admin] Validators data:', validatorsResponse)
      
      // Fetch assets data from API
      const assetsResponse = await apiService.getAssets()
      console.log('📊 [Admin] Assets data from API:', assetsResponse)
      
      // Calculate metrics from real data
      const issuers = issuersResponse?.data || []
      const validators = validatorsResponse?.data || []
      const apiAssets = assetsResponse?.data || []
      
      const totalIssuers = issuers.length
      const verifiedIssuers = issuers.filter((issuer: any) => issuer.status === 'approved').length
      const totalValidators = validators.length
      const activeValidators = validators.filter((validator: any) => validator.status === 'approved').length
      
      // Combine contract assets and API assets for comprehensive count
      const totalApiAssets = apiAssets.length
      const verifiedApiAssets = apiAssets.filter((asset: any) => asset.status === 'verified' || asset.is_verified).length
      
      // Use the maximum count between contract and API (they should match)
      const finalTotalAssets = Math.max(totalAssets, totalApiAssets)
      const finalVerifiedAssets = Math.max(verifiedAssets, verifiedApiAssets)
      
      console.log('✅ [Admin] Calculated final metrics:', {
        totalIssuers,
        verifiedIssuers, 
        totalValidators,
        activeValidators,
        contractAssets: { totalAssets, verifiedAssets },
        apiAssets: { totalApiAssets, verifiedApiAssets },
        finalAssets: { finalTotalAssets, finalVerifiedAssets },
        assetDataLoading,
        'Expected: Issuers': '2/6 approved',
        'Expected: Validators': '1/3 approved'
      })
      
      setMetrics({
        totalIssuers,
        verifiedIssuers,
        totalValidators,
        activeValidators,
        totalAssets: finalTotalAssets,
        verifiedAssets: finalVerifiedAssets,
        pendingVerifications: finalTotalAssets - finalVerifiedAssets, // Calculate from actual data
        oracleRequests: 0, // TODO: Implement when oracle API is ready
      })
      
      // Generate pending actions from real data
      const pendingActionsFromAPI: PendingAction[] = []
      const allIssuersFromAPI: AdminRecord[] = []
      const allValidatorsFromAPI: AdminRecord[] = []
      
      // Process all issuers
      issuers.forEach((issuer: any) => {
        allIssuersFromAPI.push({
          id: issuer.issuer_id, // Use wallet address directly as ID
          type: 'issuer',
          name: issuer.business_name,
          status: issuer.status,
          timestamp: issuer.created_at,
          data: { 
            ...issuer,
            issuerAddress: issuer.wallet_address,
            businessName: issuer.business_name,
            jurisdiction: issuer.jurisdiction
          },
        })
        
        // Add to pending actions if status is pending
        if (issuer.status === 'pending') {
          pendingActionsFromAPI.push({
            id: issuer.issuer_id, // Use wallet address directly as ID
            type: 'issuer_kyc',
            title: 'Issuer KYC Verification Required',
            description: `${issuer.business_name} requires KYC verification`,
            priority: 'high',
            timestamp: issuer.created_at,
            data: { 
              ...issuer,
              issuerAddress: issuer.wallet_address,
              businessName: issuer.business_name,
              jurisdiction: issuer.jurisdiction
            },
          })
        }
      })
      
      // Process all validators  
      validators.forEach((validator: any) => {
        allValidatorsFromAPI.push({
          id: validator.validator_id, // Use wallet address directly as ID
          type: 'validator',
          name: validator.full_name,
          status: validator.status,
          timestamp: validator.created_at,
          data: { 
            ...validator,
            validatorAddress: validator.wallet_address,
            fullName: validator.full_name,
            organization: validator.organization
          },
        })
        
        // Add to pending actions if status is pending
        if (validator.status === 'pending') {
          pendingActionsFromAPI.push({
            id: validator.validator_id, // Use wallet address directly as ID
            type: 'validator_verification',
            title: 'Validator Verification Required',
            description: `${validator.full_name} requires verification`,
            priority: 'high',
            timestamp: validator.created_at,
            data: { 
              ...validator,
              validatorAddress: validator.wallet_address,
              fullName: validator.full_name,
              organization: validator.organization
            },
          })
        }
      })
      
      setAllIssuers(allIssuersFromAPI)
      setAllValidators(allValidatorsFromAPI)
      setPendingActions(pendingActionsFromAPI)
      
      console.log('✅ [Admin] Real admin data loaded successfully')
      console.log('📊 [Admin] Final metrics:', {
        totalIssuers,
        verifiedIssuers,
        totalValidators,
        activeValidators,
        pendingActions: pendingActionsFromAPI.length
      })
      
    } catch (error) {
      console.error('❌ [Admin] Failed to fetch admin data:', error)
      
      // Check if it's an authentication/authorization error
      if (error instanceof Error) {
        if (error.message.includes('Admin access required') || 
            error.message.includes('Forbidden') ||
            error.message.includes('403')) {
          setAuthError('Admin access required')
          setPollingEnabled(false) // Stop polling on auth errors
          console.log('⚠️ [Admin] Authentication error detected, disabling polling')
        } else if (error.message.includes('ERR_INSUFFICIENT_RESOURCES') ||
                   error.message.includes('Failed to fetch') ||
                   error.message.includes('net::')) {
          setAuthError('Server temporarily unavailable - too many requests')
          setPollingEnabled(false) // Stop polling on server errors
          console.log('⚠️ [Admin] Server overloaded detected, disabling polling to reduce load')
        }
      }
      
      // Fallback to empty data if API fails
      setMetrics({
        totalIssuers: 0,
        verifiedIssuers: 0,
        totalValidators: 0,
        activeValidators: 0,
        totalAssets: 0,
        verifiedAssets: 0,
        pendingVerifications: 0,
        oracleRequests: 0,
      })
      setPendingActions([])
    } finally {
      setIsLoadingMetrics(false)
    }
  }, [address, pollingEnabled, lastFetchTime]) // Added lastFetchTime for throttling

  useEffect(() => {
    if (!address) {
      console.log('⚠️ [Admin] No address, skipping data fetch')
      return
    }

    // Only fetch data on mount, not on every dependency change
    console.log('🚀 [Admin] Component mounted, attempting initial data fetch')
    fetchAdminData()
    
    // Set up polling interval only if polling is enabled
    // DISABLED: Auto polling is turned off to prevent interrupting user operations
    if (!pollingEnabled) {
      console.log('⚠️ [Admin] Auto polling disabled, not setting up interval')
      return
    }

    // Polling is disabled by default - users can manually refresh
    console.log('⚠️ [Admin] Auto polling is disabled to prevent interruptions during operations')
    /*
    console.log('🔄 [Admin] Setting up polling interval (60s)')
    const interval = setInterval(() => {
      // Check if polling is still enabled and no pending operations before each poll
      if (pollingEnabled && !hasPendingOperations) {
        console.log('🔄 [Admin] Polling interval triggered')
        fetchAdminData()
      } else if (hasPendingOperations) {
        console.log('⚠️ [Admin] Skipping poll due to pending operations')
      } else {
        console.log('⚠️ [Admin] Polling disabled during interval, skipping')
      }
    }, 60000) // Increased from 30000 to 60000 (1 minute)
    
    return () => {
      console.log('🛑 [Admin] Cleaning up polling interval')
      clearInterval(interval)
    }
    */
  }, [address, hasPendingOperations]) // Only depend on address and hasPendingOperations to prevent infinite loops

  // Separate effect to handle polling state changes
  useEffect(() => {
    if (authError && pollingEnabled) {
      console.log('⚠️ [Admin] Auth error detected, disabling polling')
      setPollingEnabled(false)
    }
  }, [authError, pollingEnabled])

  // Admin action: Approve asset registration (legacy - no longer supported)
  const approveAssetRegistration = async (_assetId: number, _tokenAddress: string, _metadata: string) => {
    throw new Error('Asset registration is no longer supported in AltheiaScoreRegistry. This function has been deprecated.')
  }

  // Admin action: Resolve dispute (updated to use correct validator function)
  const resolveDispute = async (_assetId: number, _disputeReason: string) => {
    throw new Error('raiseDispute function does not exist in AltheiaValidator. Available functions are limited to score management and slashing.')
  }

  // Admin action: Approve/Reject Issuer (Contract → Wait → API flow)
  const approveIssuer = async (issuerId: string, approve: boolean, _notes?: string) => {
    if (!isAdmin) {
      throw new Error('Admin access required')
    }

    console.log(`🔄 [Admin] Starting ${approve ? 'approval' : 'rejection'} of issuer ${issuerId}`)
    
    try {
      // Set active operation type so we can track the right hash
      setActiveOperation('issuer')
      
      // Step 1: Submit blockchain transaction
      console.log(`⏳ [Admin] Submitting contract transaction for issuer ${issuerId}`)
      await verifyIssuer(issuerId as `0x${string}`, approve)
      console.log(`✅ [Admin] Contract transaction submitted for issuer ${issuerId}`)
      
      // Return success - the hash will be available via issuerHash
      return { success: true }
    } catch (error) {
      console.error(`❌ [Admin] Contract transaction failed for issuer ${issuerId}:`, error)
      setActiveOperation(null) // Clear on error
      throw error
    }
  }

  // API call after blockchain confirmation
  const updateIssuerAfterConfirmation = async (issuerId: string, approve: boolean, txHash: string, notes?: string) => {
    try {
      console.log(`📤 [Admin] Updating API after blockchain confirmation for issuer ${issuerId}`)
      
      const apiResult = await apiService.approveIssuer(issuerId, {
        action: approve ? 'approve' : 'reject',
        blockchain_tx_hash: txHash,
        admin_notes: notes || `Issuer ${approve ? 'approved' : 'rejected'} by admin`
      })
      console.log(`✅ [Admin] API updated successfully for issuer ${issuerId}:`, apiResult)
      
      // Refresh data
      await fetchAdminData()
      
      return apiResult
    } catch (error) {
      console.error(`❌ [Admin] API update failed for issuer ${issuerId}:`, error)
      throw error
    }
  }

  // Admin action: Approve/Reject Validator (Contract → Wait → API flow)
  const approveValidator = async (validatorId: string, approve: boolean, _notes?: string) => {
    if (!isAdmin) {
      throw new Error('Admin access required')
    }

    console.log(`🔄 [Admin] Starting ${approve ? 'approval' : 'rejection'} of validator ${validatorId}`)
    
    try {
      // Set active operation type so we can track the right hash
      setActiveOperation('validator')
      
      // Step 1: Submit blockchain transaction
      console.log(`⏳ [Admin] Submitting contract transaction for validator ${validatorId}`)
      await setValidatorStatus(validatorId as `0x${string}`, approve)
      console.log(`✅ [Admin] Contract transaction submitted for validator ${validatorId}`)
      
      // Return success - the hash will be available via validatorHash
      return { success: true }
    } catch (error) {
      console.error(`❌ [Admin] Contract transaction failed for validator ${validatorId}:`, error)
      setActiveOperation(null) // Clear on error
      throw error
    }
  }

  // API call after blockchain confirmation
  const updateValidatorAfterConfirmation = async (validatorId: string, approve: boolean, txHash: string, notes?: string) => {
    try {
      console.log(`📤 [Admin] Updating API after blockchain confirmation for validator ${validatorId}`)
      
      const apiResult = await apiService.approveValidator(validatorId, {
        action: approve ? 'approve' : 'reject',
        blockchain_tx_hash: txHash,
        admin_notes: notes || `Validator ${approve ? 'approved' : 'rejected'} by admin`
      })
      console.log(`✅ [Admin] API updated successfully for validator ${validatorId}:`, apiResult)
      
      // Refresh data
      await fetchAdminData()
      
      return apiResult
    } catch (error) {
      console.error(`❌ [Admin] API update failed for validator ${validatorId}:`, error)
      throw error
    }
  }

  // Refresh all data - call the real API fetch function
  const refreshMetrics = useCallback(async () => {
    console.log('🔄 [Admin] Manual refresh triggered')
    setAuthError(null) // Clear any auth errors
    // Note: Not re-enabling polling to keep it manual-only
    await fetchAdminData()
  }, [fetchAdminData])

  // Get the current transaction hash based on active operation
  const currentHash = activeOperation === 'issuer' ? issuerHash : 
                     activeOperation === 'validator' ? validatorHash : 
                     hash // fallback to original hash

  // Get current pending state based on active operation  
  const currentPending = activeOperation === 'issuer' ? issuerPending :
                        activeOperation === 'validator' ? validatorPending :
                        isPending

  // Get current error based on active operation
  const currentError = activeOperation === 'issuer' ? issuerError :
                      activeOperation === 'validator' ? validatorError :
                      error

  const retryConnection = useCallback(() => {
    console.log('🔄 [Admin] Retrying connection...')
    setAuthError(null)
    // Note: Not re-enabling polling to keep it manual-only
    fetchAdminData()
  }, [fetchAdminData])

  return {
    // State
    metrics,
    pendingActions,
    allIssuers,
    allValidators,
    isLoadingMetrics: isLoadingMetrics || currentPending || assetDataLoading,
    isPending: currentPending,
    error: currentError,
    hash: currentHash,
    authError,
    pollingEnabled,
    isAdmin,
    adminDemoMode,
    hasPendingOperations,
    activeOperation,

    // Actions
    approveAssetRegistration,
    resolveDispute,
    approveIssuer,
    approveValidator,
    updateIssuerAfterConfirmation,
    updateValidatorAfterConfirmation,
    refreshMetrics,
    retryConnection,
    enableAdminDemo,
    disableAdminDemo,
    setHasPendingOperations, // Allow external control of pending operations
    setActiveOperation, // Allow clearing active operation
  }
}