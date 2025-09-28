import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import { altheiaValidatorAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'

export function useAltheiaValidator() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  // Read functions
  const useValidationDetails = (scoreId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'getScore',
      args: scoreId !== undefined ? [BigInt(scoreId)] : undefined,
      query: {
        enabled: scoreId !== undefined && !!contractAddresses.ALTHEIA_VALIDATOR,
      },
    })

  const useValidationsByValidator = (validator?: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'getScoresByValidator',
      args: validator ? [validator] : undefined,
      query: {
        enabled: !!validator && !!contractAddresses.ALTHEIA_VALIDATOR,
      },
    })

  const useValidationsByAsset = (assetId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'getScoresByAsset',
      args: assetId !== undefined ? [BigInt(assetId)] : undefined,
      query: {
        enabled: assetId !== undefined && !!contractAddresses.ALTHEIA_VALIDATOR,
      },
    })

  const useValidatorStatus = (validator?: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'getValidator',
      args: validator ? [validator] : undefined,
      query: {
        enabled: !!validator && !!contractAddresses.ALTHEIA_VALIDATOR,
      },
    })

  const useSlashingRecord = (slashingId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'getSlashingRecord',
      args: slashingId !== undefined ? [BigInt(slashingId)] : undefined,
      query: {
        enabled: slashingId !== undefined && !!contractAddresses.ALTHEIA_VALIDATOR,
      },
    })

  // Write functions - using only functions that actually exist in the ABI
  const registerAsValidator = (
    jurisdiction: string,
    stakeAmount: string
  ) => {
    if (!contractAddresses.ALTHEIA_VALIDATOR) {
      throw new Error('Validator contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'registerAsValidator',
      args: [jurisdiction, parseEther(stakeAmount)],
    })
  }

  const submitScore = (
    assetId: number,
    riskScore: number,
    yieldScore: number,
    justificationHash: string
  ) => {
    if (!contractAddresses.ALTHEIA_VALIDATOR) {
      throw new Error('Validator contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'submitScore',
      args: [BigInt(assetId), riskScore, yieldScore, justificationHash],
    })
  }

  const increaseStake = (amount: string) => {
    if (!contractAddresses.ALTHEIA_VALIDATOR) {
      throw new Error('Validator contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'increaseStake',
      args: [parseEther(amount)],
    })
  }

  const decreaseStake = (amount: string) => {
    if (!contractAddresses.ALTHEIA_VALIDATOR) {
      throw new Error('Validator contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'decreaseStake',
      args: [parseEther(amount)],
    })
  }

  // Admin functions
  const setValidatorStatus = (validatorAddress: `0x${string}`, isActive: boolean) => {
    if (!contractAddresses.ALTHEIA_VALIDATOR) {
      throw new Error('Validator contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
      abi: altheiaValidatorAbi,
      functionName: 'setValidatorStatus',
      args: [validatorAddress, isActive],
    })
  }

  // Transaction receipt
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({ hash })

  return {
    // Read hooks
    useValidationDetails,
    useValidationsByValidator,
    useValidationsByAsset,
    useValidatorStatus,
    useSlashingRecord,
    
    // Write functions
    registerAsValidator,
    submitScore,
    increaseStake,
    decreaseStake,
    setValidatorStatus,
    
    // Transaction state
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  }
}
