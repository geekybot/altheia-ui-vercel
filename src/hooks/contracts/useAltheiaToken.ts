import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { altheiaTokenAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'

export function useAltheiaToken() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  // Read functions
  const useTokenBalance = (address?: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_TOKEN as `0x${string}`,
      abi: altheiaTokenAbi,
      functionName: 'balanceOf',
      args: address ? [address] : undefined,
      query: {
        enabled: !!address && !!contractAddresses.ALTHEIA_TOKEN,
        refetchInterval: 30000, // Only refetch every 30 seconds
        staleTime: 20000, // Consider data fresh for 20 seconds
        retry: 1, // Only retry once on failure
      },
    })

  const useTotalSupply = () =>
    useReadContract({
      address: contractAddresses.ALTHEIA_TOKEN as `0x${string}`,
      abi: altheiaTokenAbi,
      functionName: 'totalSupply',
      query: {
        enabled: !!contractAddresses.ALTHEIA_TOKEN,
      },
    })

  // Removed getStakingBalance - function doesn't exist in contract

  // Write functions
  const transfer = (to: `0x${string}`, amount: string) => {
    if (!contractAddresses.ALTHEIA_TOKEN) {
      throw new Error('Token contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_TOKEN as `0x${string}`,
      abi: altheiaTokenAbi,
      functionName: 'transfer',
      args: [to, parseEther(amount)],
    })
  }

  const approve = (spender: `0x${string}`, amount: string) => {
    if (!contractAddresses.ALTHEIA_TOKEN) {
      throw new Error('Token contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_TOKEN as `0x${string}`,
      abi: altheiaTokenAbi,
      functionName: 'approve',
      args: [spender, parseEther(amount)],
    })
  }

  // Removed mint, burn, stake, unstake - functions don't exist in contract

  const faucetClaim = () => {
    if (!contractAddresses.ALTHEIA_TOKEN) {
      throw new Error('Token contract address not configured')
    }
    
    console.log('🚰 Claiming 2,000 ALTH tokens from faucet...')
    return writeContract({
      address: contractAddresses.ALTHEIA_TOKEN as `0x${string}`,
      abi: altheiaTokenAbi,
      functionName: 'claimFromFaucet',
      args: [],
    })
  }

  // Transaction receipt
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({ hash })

  return {
    // Read hooks
    useTokenBalance,
    useTotalSupply,
    
    // Write functions
    transfer,
    approve,
    faucetClaim,
    
    // Transaction state
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
    
    // Utilities
    formatEther,
    parseEther,
  }
}
