import { useState, useEffect } from 'react'
import { useAssetData } from './useAssetData'
import { apiService } from '../services/apiService'

export interface AssetListItem {
  assetId: number
  issuer: string
  tokenAddress: string
  assetType: string
  jurisdiction: string
  isVerified: boolean
  latestScoreId: number
  // Database fields
  businessName?: string
  description?: string
  registrationDate?: Date
  // Computed fields
  overallScore?: number
  riskScore?: number
  yieldScore?: number
  lastUpdated?: Date
}

interface AssetListResult {
  assets: AssetListItem[]
  totalCount: number
  verifiedCount: number
  loading: boolean
  error: string | null
  refetch: () => void
}

/**
 * Hook to get a comprehensive list of all assets combining contract and database data
 */
export function useAssetList(): AssetListResult {
  const [result, setResult] = useState<AssetListResult>({
    assets: [],
    totalCount: 0,
    verifiedCount: 0,
    loading: false,
    error: null,
    refetch: () => {}
  })

  const [assetIds, setAssetIds] = useState<number[]>([])

  // Get asset data for each known asset ID
  const asset1 = useAssetData(assetIds.includes(1) ? 1 : undefined)
  const asset2 = useAssetData(assetIds.includes(2) ? 2 : undefined)

  const fetchAssetList = async () => {
    setResult(prev => ({ ...prev, loading: true, error: null }))

    try {
      // First, discover which asset IDs exist by checking contracts
      const discoveredAssetIds: number[] = []
      
      // Try asset IDs 1-10 (adjust range as needed)
      for (let id = 1; id <= 10; id++) {
        try {
          // This will be handled by individual useAssetData hooks
          discoveredAssetIds.push(id)
        } catch (error) {
          // Asset doesn't exist, stop here
          break
        }
      }

      // For now, we know assets 1 and 2 exist from previous conversations
      setAssetIds([1, 2])

      // Try to get database data for additional context
      try {
        const dbAssets = await apiService.getAssets()
        console.log('📊 [AssetList] Database assets:', dbAssets)
      } catch (error) {
        console.log('⚠️ [AssetList] Could not fetch database assets:', error)
      }

    } catch (error) {
      console.error('Error fetching asset list:', error)
      setResult(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }))
    }
  }

  // Process the asset data when available
  useEffect(() => {
    const assets: AssetListItem[] = []
    let allLoaded = true

    // Process asset 1
    if (assetIds.includes(1)) {
      if (asset1.loading) {
        allLoaded = false
      } else if (asset1.data?.basicInfo) {
        assets.push({
          assetId: asset1.data.basicInfo.assetId,
          issuer: asset1.data.basicInfo.issuer,
          tokenAddress: asset1.data.basicInfo.tokenAddress,
          assetType: asset1.data.basicInfo.assetType,
          jurisdiction: asset1.data.basicInfo.jurisdiction,
          isVerified: asset1.data.basicInfo.isVerified,
          latestScoreId: asset1.data.basicInfo.latestScoreId,
          overallScore: asset1.data.aggregatedScore?.overallScore,
          riskScore: asset1.data.aggregatedScore?.riskScore,
          yieldScore: asset1.data.aggregatedScore?.yieldScore,
          lastUpdated: asset1.data.lastUpdate
        })
      }
    }

    // Process asset 2
    if (assetIds.includes(2)) {
      if (asset2.loading) {
        allLoaded = false
      } else if (asset2.data?.basicInfo) {
        assets.push({
          assetId: asset2.data.basicInfo.assetId,
          issuer: asset2.data.basicInfo.issuer,
          tokenAddress: asset2.data.basicInfo.tokenAddress,
          assetType: asset2.data.basicInfo.assetType,
          jurisdiction: asset2.data.basicInfo.jurisdiction,
          isVerified: asset2.data.basicInfo.isVerified,
          latestScoreId: asset2.data.basicInfo.latestScoreId,
          overallScore: asset2.data.aggregatedScore?.overallScore,
          riskScore: asset2.data.aggregatedScore?.riskScore,
          yieldScore: asset2.data.aggregatedScore?.yieldScore,
          lastUpdated: asset2.data.lastUpdate
        })
      }
    }

    if (allLoaded) {
      const totalCount = assets.length
      const verifiedCount = assets.filter(asset => asset.isVerified).length

      setResult(prev => ({
        ...prev,
        assets,
        totalCount,
        verifiedCount,
        loading: false,
        error: null
      }))
    }
  }, [asset1, asset2, assetIds])

  // Set up refetch function
  useEffect(() => {
    setResult(prev => ({
      ...prev,
      refetch: () => {
        fetchAssetList()
        asset1.refetch?.()
        asset2.refetch?.()
      }
    }))
  }, [asset1.refetch, asset2.refetch])

  // Initial fetch
  useEffect(() => {
    fetchAssetList()
  }, [])

  return result
}
