import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { altheiaIssuerAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'

export function useAltheiaIssuer() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  // Read functions
  const useAsset = (assetId?: number) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'getAsset',
      args: assetId !== undefined ? [BigInt(assetId)] : undefined,
      query: {
        enabled: assetId !== undefined && !!contractAddresses.ALTHEIA_ISSUER,
      },
    })

  const useAssetsByIssuer = (issuer?: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'getAssetsByIssuer',
      args: issuer ? [issuer] : undefined,
      query: {
        enabled: !!issuer && !!contractAddresses.ALTHEIA_ISSUER,
      },
    })

  const useIssuer = (issuerAddress?: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'getIssuer',
      args: issuerAddress ? [issuerAddress] : undefined,
      query: {
        enabled: !!issuerAddress && !!contractAddresses.ALTHEIA_ISSUER,
      },
    })

  const useAssetsByType = (assetType?: string) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'getAssetsByType',
      args: assetType ? [assetType] : undefined,
      query: {
        enabled: !!assetType && !!contractAddresses.ALTHEIA_ISSUER,
      },
    })

  const useAssetsByJurisdiction = (jurisdiction?: string) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'getAssetsByJurisdiction',
      args: jurisdiction ? [jurisdiction] : undefined,
      query: {
        enabled: !!jurisdiction && !!contractAddresses.ALTHEIA_ISSUER,
      },
    })

  // Write functions
  const registerAsIssuer = (jurisdiction: string) => {
    if (!contractAddresses.ALTHEIA_ISSUER) {
      throw new Error('Issuer contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'registerAsIssuer',
      args: [jurisdiction],
    })
  }

  const submitAsset = (
    tokenAddress: `0x${string}`,
    assetType: string,
    jurisdiction: string,
    ipfsMetadataHash: string
  ) => {
    if (!contractAddresses.ALTHEIA_ISSUER) {
      throw new Error('Issuer contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'submitAsset',
      args: [tokenAddress, assetType, jurisdiction, ipfsMetadataHash],
    })
  }

  // Admin functions
  const verifyIssuer = (issuerAddress: `0x${string}`, isVerified: boolean) => {
    if (!contractAddresses.ALTHEIA_ISSUER) {
      throw new Error('Issuer contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
      abi: altheiaIssuerAbi,
      functionName: 'verifyIssuer',
      args: [issuerAddress, isVerified],
    })
  }

  // Transaction receipt
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({ hash })

  return {
    // Read hooks
    useAsset,
    useAssetsByIssuer,
    useIssuer,
    useAssetsByType,
    useAssetsByJurisdiction,
    
    // Write functions
    registerAsIssuer,
    submitAsset,
    verifyIssuer,
    
    // Transaction state
    isPending,
    isConfirming,
    isConfirmed,
    error,
    hash,
  }
}
