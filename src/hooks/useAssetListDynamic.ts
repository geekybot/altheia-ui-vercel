import { useState, useEffect } from 'react'
import { useComprehensiveAssetDataNew } from './useComprehensiveAssetDataNew'

export interface AssetSummary {
  id: number
  name: string
  type: string
  status: 'verified' | 'unverified' | 'pending'
  riskScore?: number
  yieldScore?: number
  hasAggregatedScore: boolean
  scoreCount: number
  issuer: string
  tokenAddress: string
  jurisdiction: string
}

export function useAssetListDynamic() {
  const [assets, setAssets] = useState<AssetSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Get comprehensive data for known assets (1 and 2)
  const asset1 = useComprehensiveAssetDataNew(1)
  const asset2 = useComprehensiveAssetDataNew(2)

  useEffect(() => {
    const processAssets = () => {
      const assetList: AssetSummary[] = []
      
      // Process Asset 1
      if (asset1.basicInfo) {
        assetList.push({
          id: 1,
          name: asset1.ipfsMetadata?.data?.name || 'Asset 1',
          type: asset1.basicInfo.assetType,
          status: asset1.basicInfo.isVerified ? 'verified' : 'unverified',
          riskScore: asset1.aggregatedScore?.riskScore,
          yieldScore: asset1.aggregatedScore?.yieldScore,
          hasAggregatedScore: !!asset1.aggregatedScore,
          scoreCount: asset1.individualScores.length,
          issuer: asset1.basicInfo.issuer,
          tokenAddress: asset1.basicInfo.tokenAddress,
          jurisdiction: asset1.basicInfo.jurisdiction
        })
      }
      
      // Process Asset 2
      if (asset2.basicInfo) {
        assetList.push({
          id: 2,
          name: asset2.ipfsMetadata?.data?.name || 'Asset 2',
          type: asset2.basicInfo.assetType,
          status: asset2.basicInfo.isVerified ? 'verified' : 'unverified',
          riskScore: asset2.aggregatedScore?.riskScore,
          yieldScore: asset2.aggregatedScore?.yieldScore,
          hasAggregatedScore: !!asset2.aggregatedScore,
          scoreCount: asset2.individualScores.length,
          issuer: asset2.basicInfo.issuer,
          tokenAddress: asset2.basicInfo.tokenAddress,
          jurisdiction: asset2.basicInfo.jurisdiction
        })
      }
      
      setAssets(assetList)
      setLoading(asset1.loading || asset2.loading)
      
      // Set error if any
      if (asset1.error || asset2.error) {
        setError(asset1.error || asset2.error)
      } else {
        setError(null)
      }
    }
    
    processAssets()
  }, [asset1, asset2])

  return {
    assets,
    loading,
    error,
    totalAssets: assets.length,
    verifiedAssets: assets.filter(a => a.status === 'verified').length
  }
}
