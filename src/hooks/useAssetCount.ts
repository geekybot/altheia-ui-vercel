import { useState, useEffect, useCallback } from 'react'
import { useReadContract } from 'wagmi'
import { altheiaIssuerAbi } from '../contracts/abis'
import { contractAddresses } from '../config/wagmi'

interface AssetCountResult {
  totalAssets: number
  verifiedAssets: number
  loading: boolean
  error: string | null
  assets: any[]
}

/**
 * Hook to get the total asset count by checking known asset IDs (1 and 2)
 * Based on previous conversations, we know assets exist with IDs 1 and 2
 */
export function useAssetCount(): AssetCountResult {
  console.log('🚀 [Asset Count] Hook initialized')
  
  const [result, setResult] = useState<AssetCountResult>({
    totalAssets: 0,
    verifiedAssets: 0,
    loading: true,
    error: null,
    assets: []
  })

  // Fetch asset 1
  const { data: asset1, error: asset1Error, isLoading: asset1Loading } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getAsset',
    args: [BigInt(1)],
    query: {
      enabled: !!contractAddresses.ALTHEIA_ISSUER,
    },
  })

  // Fetch asset 2
  const { data: asset2, error: asset2Error, isLoading: asset2Loading } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getAsset',
    args: [BigInt(2)],
    query: {
      enabled: !!contractAddresses.ALTHEIA_ISSUER,
    },
  })

  const processAssets = useCallback(() => {
    console.log('🔍 [Asset Count] Processing assets...')
    console.log('Asset 1:', asset1, 'Error:', asset1Error)
    console.log('Asset 2:', asset2, 'Error:', asset2Error)
    console.log('Loading states:', { asset1Loading, asset2Loading })
    console.log('Contract address:', contractAddresses.ALTHEIA_ISSUER)

    if (asset1Loading || asset2Loading) {
      console.log('⏳ [Asset Count] Still loading...')
      return
    }

    const assets = []
    let verifiedCount = 0

    // Check asset 1 - Note: getAsset returns a struct/tuple
    if (asset1 && !asset1Error) {
      console.log('✅ [Asset Count] Asset 1 found:', asset1)
      const assetInfo = {
        id: 1,
        assetId: Number(asset1.assetId),
        issuer: asset1.issuer,
        tokenAddress: asset1.tokenAddress,
        assetType: asset1.assetType,
        jurisdiction: asset1.jurisdiction,
        ipfsMetadataHash: asset1.ipfsMetadataHash,
        timestamp: Number(asset1.timestamp),
        isVerified: asset1.isVerified,
        latestScoreId: Number(asset1.latestScoreId)
      }
      assets.push(assetInfo)
      if (asset1.isVerified) verifiedCount++
    } else {
      console.log('❌ [Asset Count] Asset 1 not found or error:', asset1Error)
    }

    // Check asset 2 - Note: getAsset returns a struct/tuple
    if (asset2 && !asset2Error) {
      console.log('✅ [Asset Count] Asset 2 found:', asset2)
      const assetInfo = {
        id: 2,
        assetId: Number(asset2.assetId),
        issuer: asset2.issuer,
        tokenAddress: asset2.tokenAddress,
        assetType: asset2.assetType,
        jurisdiction: asset2.jurisdiction,
        ipfsMetadataHash: asset2.ipfsMetadataHash,
        timestamp: Number(asset2.timestamp),
        isVerified: asset2.isVerified,
        latestScoreId: Number(asset2.latestScoreId)
      }
      assets.push(assetInfo)
      if (asset2.isVerified) verifiedCount++
    } else {
      console.log('❌ [Asset Count] Asset 2 not found or error:', asset2Error)
    }

    const finalResult = {
      totalAssets: assets.length,
      verifiedAssets: verifiedCount,
      loading: false,
      error: assets.length === 0 ? 'No assets found' : null,
      assets
    }

    console.log('📊 [Asset Count] Final result:', finalResult)
    setResult(finalResult)
  }, [asset1, asset2, asset1Error, asset2Error, asset1Loading, asset2Loading])

  useEffect(() => {
    processAssets()
  }, [processAssets])

  return result
}
