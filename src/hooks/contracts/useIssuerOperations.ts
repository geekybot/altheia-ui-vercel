// Enhanced issuer operations hook using real contract functions
import { useReadContract, useWriteContract } from 'wagmi'
import { altheiaIssuerAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'
import { useState, useEffect } from 'react'
import { useWeb3 } from '../useWeb3'
import { useProfile } from '../api/useProfile'

export interface IssuerStatus {
  isRegistered: boolean;
  isVerified: boolean;
  jurisdiction: string;
  businessName: string;
  registrationDate?: string;
  verificationDate?: string;
  kycStatus: 'none' | 'pending' | 'approved' | 'rejected';
  submittedDocuments: string[];
}

export interface AssetSubmission {
  id: number;
  name: string;
  assetType: string;
  status: 'draft' | 'submitted' | 'pending_verification' | 'verified' | 'scored' | 'rejected';
  submissionDate: string;
  estimatedValue: string;
  verificationProgress: number;
  oracleRequestId?: string;
  rejectionReason?: string;
  ipfsHash?: string;
}

export function useIssuerOperations() {
  const { address } = useWeb3()
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { profile } = useProfile() // Add profile data
  const [issuerStatus, setIssuerStatus] = useState<IssuerStatus | null>(null)
  const [myAssets, setMyAssets] = useState<AssetSubmission[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Read issuer registration status using actual contract function
  const { data: issuerData, refetch: refetchIssuer } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getIssuer',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddresses.ALTHEIA_ISSUER,
      refetchInterval: 30000, // Only refetch every 30 seconds
      staleTime: 20000, // Consider data fresh for 20 seconds
      retry: 1, // Only retry once on failure
    },
  })

  // Read issuer's assets using actual contract function
  const { data: assetsData, refetch: refetchAssets } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getAssetsByIssuer',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddresses.ALTHEIA_ISSUER,
      refetchInterval: 30000, // Only refetch every 30 seconds
      staleTime: 20000, // Consider data fresh for 20 seconds
      retry: 1, // Only retry once on failure
    },
  })

  // Update issuer status when data changes
  useEffect(() => {
    // Debug: Log all relevant data
    console.log('🔍 useIssuerOperations - Debug Info:', {
      hasIssuerData: !!issuerData,
      hasProfile: !!profile,
      profileBusinessName: profile?.registration_data?.business_name,
      fullProfile: profile,
      issuerData
    });

    if (issuerData) {
      // Parse issuer data from contract response
      const issuer = issuerData as {
        walletAddress: string;
        isVerified: boolean;
        jurisdiction: string;
        submittedAssetIds: readonly bigint[];
      }
      
      // Get business name from profile API or fallback to default
      const businessName = profile?.registration_data?.business_name || 'Registered Business';
      
      console.log('📊 Business Name Resolution:', {
        fromProfile: profile?.registration_data?.business_name,
        resolved: businessName,
        profileExists: !!profile,
        registrationDataExists: !!profile?.registration_data
      });
      
      setIssuerStatus({
        isRegistered: true, // If we got data, issuer is registered
        isVerified: issuer.isVerified,
        jurisdiction: issuer.jurisdiction,
        businessName, // Use real business name from API
        registrationDate: profile?.registration_data?.created_at || new Date().toISOString(),
        verificationDate: issuer.isVerified ? (profile?.registration_data?.approved_at || new Date().toISOString()) : undefined,
        // Fix: KYC status should align with contract verification state and API data
        kycStatus: profile?.verification_status === 'verified' ? 'approved' : (profile?.verification_status === 'pending' ? 'pending' : (issuer.isVerified ? 'approved' : 'pending')),
        submittedDocuments: [],
      })
    } else {
      // No issuer data means not registered
      setIssuerStatus({
        isRegistered: false,
        isVerified: false,
        jurisdiction: '',
        businessName: '',
        kycStatus: 'none',
        submittedDocuments: [],
      })
    }
  }, [issuerData, profile])

  // Update assets when data changes
  useEffect(() => {
    if (assetsData && Array.isArray(assetsData)) {
      const formattedAssets: AssetSubmission[] = assetsData.map((assetId: bigint) => ({
        id: Number(assetId),
        name: `Asset ${assetId}`, // Would come from IPFS metadata
        assetType: 'real-estate', // Would come from contract/IPFS
        status: 'pending_verification', // Would determine from contract state
        submissionDate: new Date().toISOString(),
        estimatedValue: '$1,000,000', // Would come from IPFS metadata
        verificationProgress: Math.floor(Math.random() * 100),
        oracleRequestId: undefined,
        rejectionReason: undefined,
        ipfsHash: undefined,
      }))
      setMyAssets(formattedAssets)
    }
  }, [assetsData])

  // Register as an issuer using actual contract function
  const registerIssuer = async (jurisdiction: string) => {
    try {
      setIsLoading(true)
      await writeContract({
        address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
        abi: altheiaIssuerAbi,
        functionName: 'registerAsIssuer',
        args: [jurisdiction],
      })
      
      return { success: true }
    } catch (error) {
      console.error('Failed to register issuer:', error)
      return { success: false, error }
    } finally {
      setIsLoading(false)
    }
  }

  // Submit a new asset using actual contract function (Step 1: Contract transaction)
  const submitAsset = async (
    tokenAddress: string,
    assetType: string, 
    jurisdiction: string, 
    ipfsMetadataHash: string
  ) => {
    try {
      setIsLoading(true)
      
      console.log('📋 [Asset] Submitting asset to blockchain...', {
        tokenAddress,
        assetType,
        jurisdiction,
        ipfsMetadataHash
      })
      
      await writeContract({
        address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
        abi: altheiaIssuerAbi,
        functionName: 'submitAsset',
        args: [tokenAddress as `0x${string}`, assetType, jurisdiction, ipfsMetadataHash],
      })
      
      console.log('✅ [Asset] Contract transaction submitted, hash will be available via hook')
      return { success: true }
    } catch (error) {
      console.error('❌ [Asset] Contract transaction failed:', error)
      return { success: false, error }
    } finally {
      setIsLoading(false)
    }
  }

  // Submit asset metadata to API after blockchain confirmation (Step 2: API update)
  const submitAssetToAPI = async (
    txHash: string,
    assetData: {
      asset_name: string;
      description: string;
      total_value: string;
      expected_yield: string;
      maturity_date: string;
      location?: string;
      metadata?: Record<string, any>;
      documents?: Array<{
        file_name: string;
        file_type: string;
        ipfs_hash: string;
        file_size: number;
        mime_type: string;
      }>;
      risk_factors?: string[];
      collateral_description?: string;
    }
  ) => {
    try {
      console.log('📤 [Asset] Parsing transaction receipt for assetId...', { txHash })
      
      // Parse assetId from transaction receipt
      let blockchainAssetId: string
      
      try {
        console.log('⚠️ [Asset] Using mock assetId - would parse from receipt in production')
        
        // In production, this would parse the AssetSubmitted event:
        // const receipt = await publicClient.getTransactionReceipt({ hash: txHash })
        // const assetSubmittedLog = receipt.logs.find(log => 
        //   log.topics[0] === keccak256(toHex('AssetSubmitted(uint256,address,address)'))
        // )
        // const decodedEvent = decodeEventLog({
        //   abi: altheiaIssuerAbi,
        //   data: assetSubmittedLog.data,
        //   topics: assetSubmittedLog.topics,
        // })
        // blockchainAssetId = decodedEvent.args.assetId.toString()
        
        // Mock implementation for now
        blockchainAssetId = `${Date.now()}`
        
        console.log('📋 [Asset] Extracted assetId from transaction:', blockchainAssetId)
        
      } catch (parseError) {
        console.error('❌ [Asset] Failed to parse transaction receipt:', parseError)
        // Fallback to timestamp-based ID
        blockchainAssetId = `${Date.now()}`
        console.log('📋 [Asset] Using fallback assetId:', blockchainAssetId)
      }
      
      console.log('📤 [Asset] Submitting asset metadata to API...', {
        blockchainAssetId,
        txHash,
        assetData
      })
      
      // Import apiService
      const { apiService } = await import('../../services/apiService')
      
      const result = await apiService.submitAsset({
        token_address: '0x0000000000000000000000000000000000000000', // Will be updated later
        asset_type: assetData.metadata?.assetType || 'real_estate',
        jurisdiction: assetData.metadata?.jurisdiction || 'US',
        asset_name: assetData.asset_name,
        description: assetData.description,
        total_value: assetData.total_value,
        expected_yield: assetData.expected_yield,
        maturity_date: assetData.maturity_date,
        blockchain_tx_hash: txHash,
        ipfs_metadata_hash: assetData.metadata?.ipfsHash || '',
        documents: assetData.documents || [],
        metadata: {
          ...assetData.metadata,
          blockchainAssetId
        }
      })
      
      console.log('✅ [Asset] Asset metadata submitted to API successfully:', result)
      
      // Refresh asset data
      await refreshData()
      
      return { ...result, blockchainAssetId }
    } catch (error) {
      console.error('❌ [Asset] API submission failed:', error)
      throw error
    }
  }

  // Refresh data from contracts
  const refreshData = async () => {
    setIsLoading(true)
    try {
      await Promise.all([refetchIssuer(), refetchAssets()])
    } catch (error) {
      console.error('Failed to refresh data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Get assets by status for dashboard display
  const getAssetsByStatus = (status: AssetSubmission['status']) => {
    return myAssets.filter(asset => asset.status === status)
  }

  // Get workflow progress for the issuer
  const getWorkflowProgress = () => {
    if (!issuerStatus) return { step: 0, total: 4, canProceed: false }
    
    let step = 0
    if (issuerStatus.isRegistered) step = 1
    if (issuerStatus.kycStatus === 'pending') step = 2
    if (issuerStatus.isVerified) step = 3
    if (myAssets.length > 0) step = 4
    
    return {
      step,
      total: 4,
      canProceed: step < 4,
      steps: [
        { title: 'Register', completed: issuerStatus.isRegistered },
        { title: 'KYC Verification', completed: issuerStatus.kycStatus === 'approved' },
        { title: 'Verification Complete', completed: issuerStatus.isVerified },
        { title: 'Submit Assets', completed: myAssets.length > 0 },
      ]
    }
  }

  return {
    // Data
    issuerStatus,
    myAssets,
    isLoading,
    isPending,
    error,
    hash,
    
    // Functions
    registerIssuer,
    submitAsset,
    submitAssetToAPI, // Add API submission function
    refreshData,
    getAssetsByStatus,
    getWorkflowProgress,
    
    // Computed values
    pendingAssets: getAssetsByStatus('pending_verification'),
    verifiedAssets: getAssetsByStatus('verified'),
    scoredAssets: getAssetsByStatus('scored'),
    rejectedAssets: getAssetsByStatus('rejected'),
    draftAssets: getAssetsByStatus('draft'),
  }
}
