import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { altheiaScoreRegistryAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'

export function useAltheiaScoreRegistry() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  // Read functions for score registry
  const useAggregatedScore = (scoreId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
      abi: altheiaScoreRegistryAbi,
      functionName: 'getAggregatedScore',
      args: scoreId !== undefined ? [BigInt(scoreId)] : undefined,
      query: {
        enabled: scoreId !== undefined && !!contractAddresses.ALTHEIA_REGISTRY,
      },
    })

  const useLatestAggregatedScore = (assetId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
      abi: altheiaScoreRegistryAbi,
      functionName: 'getLatestAggregatedScore',
      args: assetId !== undefined ? [BigInt(assetId)] : undefined,
      query: {
        enabled: assetId !== undefined && !!contractAddresses.ALTHEIA_REGISTRY,
      },
    })

  const useAggregatedScoreHistory = (assetId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
      abi: altheiaScoreRegistryAbi,
      functionName: 'getAggregatedScoreHistory',
      args: assetId !== undefined ? [BigInt(assetId)] : undefined,
      query: {
        enabled: assetId !== undefined && !!contractAddresses.ALTHEIA_REGISTRY,
      },
    })

  const useIsReadyForAggregation = (assetId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
      abi: altheiaScoreRegistryAbi,
      functionName: 'isReadyForAggregation',
      args: assetId !== undefined ? [BigInt(assetId)] : undefined,
      query: {
        enabled: assetId !== undefined && !!contractAddresses.ALTHEIA_REGISTRY,
      },
    })

  // Legacy functions - these were removed in the new ABI schema
  // Keeping as placeholders that return undefined for compatibility
  const useAssetRegistry = (assetId?: number) => ({ data: undefined, isLoading: false, error: null })
  const useAllActiveAssets = () => ({ data: undefined, isLoading: false, error: null })
  const useMarketData = (assetId?: number) => ({ data: undefined, isLoading: false, error: null })
  const useOrderBook = (assetId?: number) => ({ data: undefined, isLoading: false, error: null })
  const usePortfolio = (investor?: `0x${string}`) => ({ data: undefined, isLoading: false, error: null })

  // Write functions - these were removed in the new ABI schema
  // Commenting out since they no longer exist in AltheiaScoreRegistry
  const registerAsset = (_assetId: number, _tokenAddress: `0x${string}`, _metadata: `0x${string}`) => {
    throw new Error('registerAsset function no longer exists in AltheiaScoreRegistry')
  }

  const createSellOrder = (_assetId: number, _amount: string, _pricePerToken: string) => {
    throw new Error('createSellOrder function no longer exists in AltheiaScoreRegistry')
  }

  const createBuyOrder = (_assetId: number, _amount: string, _maxPricePerToken: string) => {
    throw new Error('createBuyOrder function no longer exists in AltheiaScoreRegistry')
  }

  const executeOrder = (_orderId: number) => {
    throw new Error('executeOrder function no longer exists in AltheiaScoreRegistry')
  }

  const createProposal = (
    _proposalType: number,
    _target: `0x${string}`,
    _data: `0x${string}`,
    _description: string
  ) => {
    throw new Error('createProposal function no longer exists in AltheiaScoreRegistry')
  }

  const vote = (_proposalId: number, _support: boolean) => {
    throw new Error('vote function no longer exists in AltheiaScoreRegistry')
  }

  // Available write functions in AltheiaScoreRegistry
  const aggregateScores = (assetId: number) => {
    if (!contractAddresses.ALTHEIA_REGISTRY) {
      throw new Error('Score Registry contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
      abi: altheiaScoreRegistryAbi,
      functionName: 'aggregateScores',
      args: [BigInt(assetId)],
    })
  }

  // Additional read function for outlier detection
  const useDetectOutliers = (assetId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
      abi: altheiaScoreRegistryAbi,
      functionName: 'detectOutliers',
      args: assetId !== undefined ? [BigInt(assetId)] : undefined,
      query: {
        enabled: assetId !== undefined && !!contractAddresses.ALTHEIA_REGISTRY,
      },
    })

  // Transaction receipt
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({ hash })

  return {
    // Score-related read hooks
    useAggregatedScore,
    useLatestAggregatedScore,
    useAggregatedScoreHistory,
    useIsReadyForAggregation,
    useDetectOutliers,
    
    // Legacy read hooks (now return undefined for compatibility)
    useAssetRegistry,
    useAllActiveAssets,
    useMarketData,
    useOrderBook,
    usePortfolio,
    
    // Available write functions
    aggregateScores,
    
    // Legacy write functions (now throw errors)
    registerAsset,
    createSellOrder,
    createBuyOrder,
    executeOrder,
    createProposal,
    vote,
    
    // Transaction state
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  }
}
