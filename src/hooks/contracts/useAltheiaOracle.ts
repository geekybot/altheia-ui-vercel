import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { altheiaOracleBridgeMinimalAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'

export function useAltheiaOracle() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  // Read functions - Price feeds
  const useLatestPrice = (assetType?: string) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'getLatestPrice',
      args: assetType ? [assetType] : undefined,
      query: {
        enabled: !!assetType && !!contractAddresses.ALTHEIA_ORACLE,
      },
    })

  const useVerificationRequest = (requestId?: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'verificationRequests',
      args: requestId ? [requestId] : undefined,
      query: {
        enabled: !!requestId && !!contractAddresses.ALTHEIA_ORACLE,
      },
    })

  // Write functions - Oracle requests
  const requestAssetVerification = (assetId: number) => {
    if (!contractAddresses.ALTHEIA_ORACLE) {
      throw new Error('Oracle contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'requestAssetVerification',
      args: [BigInt(assetId)],
    })
  }

  const updatePrice = (assetType: string) => {
    if (!contractAddresses.ALTHEIA_ORACLE) {
      throw new Error('Oracle contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'updatePrice',
      args: [assetType],
    })
  }

  const setPriceFeed = (assetType: string, feed: `0x${string}`) => {
    if (!contractAddresses.ALTHEIA_ORACLE) {
      throw new Error('Oracle contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'setPriceFeed',
      args: [assetType, feed],
    })
  }

  const setAssetVerificationSource = (source: string) => {
    if (!contractAddresses.ALTHEIA_ORACLE) {
      throw new Error('Oracle contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'setAssetVerificationSource',
      args: [source],
    })
  }

  const setGasLimit = (gasLimit: number) => {
    if (!contractAddresses.ALTHEIA_ORACLE) {
      throw new Error('Oracle contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'setGasLimit',
      args: [gasLimit],
    })
  }

  const emergencyWithdraw = () => {
    if (!contractAddresses.ALTHEIA_ORACLE) {
      throw new Error('Oracle contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ORACLE as `0x${string}`,
      abi: altheiaOracleBridgeMinimalAbi,
      functionName: 'emergencyWithdraw',
      args: [],
    })
  }

  // Transaction receipt
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({ hash })

  return {
    // Read hooks
    useLatestPrice,
    useVerificationRequest,
    
    // Write functions
    requestAssetVerification,
    updatePrice,
    setPriceFeed,
    setAssetVerificationSource,
    setGasLimit,
    emergencyWithdraw,
    
    // Transaction state
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  }
}
