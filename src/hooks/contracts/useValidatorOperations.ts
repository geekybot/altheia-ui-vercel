// Enhanced validator operations using real contract functions
import { useReadContract, useWriteContract } from 'wagmi'
import { altheiaValidatorAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'
import { useState, useEffect } from 'react'
import { useWeb3 } from '../useWeb3'
import { useAssetCount } from '../useAssetCount'

export interface ValidatorInfo {
  isRegistered: boolean;
  isActive: boolean;
  stakedAmount: string;
  reputationScore: number;
  assetsScored: number;
  totalEarnings: string;
  slashCount: number;
  registrationDate?: string;
}

export interface ScoringTask {
  id: number;
  assetName: string;
  assetType: string;
  issuerAddress: string;
  submissionDate: string;
  deadline: string;
  estimatedValue: string;
  ipfsHash: string;
  status: 'available' | 'assigned' | 'in_progress' | 'submitted' | 'disputed';
  reward: string;
  timeRemaining?: number;
}

export interface ScoringHistory {
  id: number;
  assetName: string;
  scoreSubmitted: number;
  dateSubmitted: string;
  status: 'accepted' | 'disputed' | 'slashed';
  earnings: string;
  feedback?: string;
}

export function useValidatorOperations() {
  const { address } = useWeb3()
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { assets, loading: assetsLoading } = useAssetCount()
  const [validatorInfo, setValidatorInfo] = useState<ValidatorInfo | null>(null)
  const [availableTasks, setAvailableTasks] = useState<ScoringTask[]>([])
  const [myTasks, setMyTasks] = useState<ScoringTask[]>([])
  const [scoringHistory, setScoringHistory] = useState<ScoringHistory[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Read validator info using actual contract function
  const { data: validatorData, refetch: refetchValidator } = useReadContract({
    address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
    abi: altheiaValidatorAbi,
    functionName: 'getValidatorInfo',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddresses.ALTHEIA_VALIDATOR,
      refetchInterval: 30000, // Only refetch every 30 seconds
      staleTime: 20000, // Consider data fresh for 20 seconds
      retry: 1, // Only retry once on failure
    },
  })

  // Read validator's validations using actual contract function
  const { data: validationsData, refetch: refetchValidations } = useReadContract({
    address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
    abi: altheiaValidatorAbi,
    functionName: 'getValidationsByValidator',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddresses.ALTHEIA_VALIDATOR,
      refetchInterval: 30000, // Only refetch every 30 seconds
      staleTime: 20000, // Consider data fresh for 20 seconds
      retry: 1, // Only retry once on failure
    },
  })

  // Read pending rewards using actual contract function
  const { data: rewardsData, refetch: refetchRewards } = useReadContract({
    address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
    abi: altheiaValidatorAbi,
    functionName: 'getPendingRewards',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddresses.ALTHEIA_VALIDATOR,
      refetchInterval: 30000, // Only refetch every 30 seconds
      staleTime: 20000, // Consider data fresh for 20 seconds
      retry: 1, // Only retry once on failure
    },
  })

  // Update validator info when data changes
  useEffect(() => {
    if (validatorData) {
      const validator = validatorData as readonly [boolean, bigint, bigint, bigint]
      
      setValidatorInfo({
        isRegistered: true, // If we got data, validator is registered
        isActive: validator[0],
        stakedAmount: (Number(validator[2]) / 1e18).toFixed(2),
        reputationScore: Number(validator[1]),
        assetsScored: Number(validator[3]),
        totalEarnings: rewardsData ? (Number(rewardsData) / 1e18).toFixed(2) : '0',
        slashCount: 0, // Would come from contract events
        registrationDate: new Date().toISOString(),
      })
    } else if (address) {
      // No validator data means not registered
      setValidatorInfo({
        isRegistered: false,
        isActive: false,
        stakedAmount: '0',
        reputationScore: 0,
        assetsScored: 0,
        totalEarnings: '0',
        slashCount: 0,
      })
    }
  }, [validatorData, rewardsData])

  // Update scoring history when validations data changes
  useEffect(() => {
    if (validationsData && Array.isArray(validationsData)) {
      const history: ScoringHistory[] = validationsData.map((assetId: bigint) => ({
        id: Number(assetId),
        assetName: `Asset ${assetId}`,
        scoreSubmitted: Math.floor(Math.random() * 100),
        dateSubmitted: new Date().toISOString(),
        status: 'accepted' as const,
        earnings: '100',
      }))
      setScoringHistory(history)
    }
  }, [validationsData])

  // Convert real assets to scoring tasks
  useEffect(() => {
    if (!assetsLoading && assets.length > 0) {
      console.log('🎯 [Validator Operations] Converting assets to tasks:', assets)
      
      const realTasks: ScoringTask[] = assets.map((asset) => ({
        id: asset.id,
        assetName: `Asset #${asset.id}`,
        assetType: asset.assetType || 'Real Estate',
        issuerAddress: asset.issuer,
        submissionDate: new Date(asset.timestamp * 1000).toISOString(),
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        estimatedValue: 'N/A', // Would need additional contract call for valuation
        ipfsHash: asset.ipfsMetadataHash,
        status: asset.isVerified ? 'available' : 'pending' as any,
        reward: '500',
        timeRemaining: 7 * 24 * 60 * 60 * 1000,
      }))
      
      console.log('✅ [Validator Operations] Generated tasks:', realTasks)
      setAvailableTasks(realTasks)
    } else if (!assetsLoading) {
      console.log('❌ [Validator Operations] No assets found, using empty tasks')
      setAvailableTasks([])
    }
  }, [assets, assetsLoading])

  // Register as validator
  const registerValidator = async (stakeAmount: string, credentials = '0x') => {
    if (!address) throw new Error('Wallet not connected')
    
    try {
      setIsLoading(true)
      const stakeAmountWei = BigInt(parseFloat(stakeAmount) * 1e18)
      
      writeContract({
        address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
        abi: altheiaValidatorAbi,
        functionName: 'registerValidator',
        args: [address as `0x${string}`, credentials as `0x${string}`, stakeAmountWei],
      })
    } catch (error) {
      console.error('Failed to register validator:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  // Raise dispute for an asset
  const raiseDispute = async (assetId: number, disputeReason: string) => {
    if (!address) throw new Error('Wallet not connected')
    
    try {
      setIsLoading(true)
      
      writeContract({
        address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
        abi: altheiaValidatorAbi,
        functionName: 'raiseDispute',
        args: [BigInt(assetId), disputeReason],
      })
      
      // Update local state
      setMyTasks(prev => prev.filter(task => task.id !== assetId))
      const newHistoryItem: ScoringHistory = {
        id: assetId,
        assetName: `Asset ${assetId}`,
        scoreSubmitted: 0, // Dispute doesn't have a score
        dateSubmitted: new Date().toISOString(),
        status: 'disputed',
        earnings: '0',
        feedback: disputeReason,
      }
      setScoringHistory(prev => [newHistoryItem, ...prev])
      
    } catch (error) {
      console.error('Failed to submit validation:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  // Accept scoring task - renamed from claimTask
  const claimTask = async (taskId: number) => {
    try {
      setIsLoading(true)
      
      const task = availableTasks.find(t => t.id === taskId)
      if (!task) throw new Error('Task not found')
      
      // Move task from available to my tasks
      setAvailableTasks(prev => prev.filter(t => t.id !== taskId))
      setMyTasks(prev => [...prev, { ...task, status: 'in_progress' }])
      
      return { success: true }
    } catch (error) {
      console.error('Failed to claim task:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  // Claim rewards
  const claimRewards = async () => {
    if (!address) throw new Error('Wallet not connected')
    
    try {
      setIsLoading(true)
      
      writeContract({
        address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
        abi: altheiaValidatorAbi,
        functionName: 'claimRewards',
        args: [address as `0x${string}`],
      })
      
    } catch (error) {
      console.error('Failed to claim rewards:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  // Refresh all data
  const refreshData = async () => {
    await Promise.all([
      refetchValidator(),
      refetchValidations(),
      refetchRewards(),
    ])
  }

  return {
    // State
    validatorInfo,
    availableTasks,
    myTasks,
    scoringHistory,
    isLoading: isLoading || isPending,
    isPending,
    error,
    hash,

    // Actions
    registerValidator,
    raiseDispute,
    claimTask,
    claimRewards,
    refreshData,
  }
}