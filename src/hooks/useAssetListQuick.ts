import { useState, useEffect } from 'react'
import { useComprehensiveAssetData } from './useComprehensiveAssetData'

export interface AssetSummary {
  id: number
  name: string
  type: string
  status: 'verified' | 'unverified' | 'pending'
  riskScore?: number
  yieldScore?: number
  hasAggregatedScore: boolean
  scoreCount: number
}

export function useAssetListQuick() {
  const [assets, setAssets] = useState<AssetSummary[]>([])
  const [loading, setLoading] = useState(true)
  
  // Get data for known assets (1 and 2)
  const asset1 = useComprehensiveAssetData(1)
  const asset2 = useComprehensiveAssetData(2)
  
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
          scoreCount: asset1.individualScores.length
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
          scoreCount: asset2.individualScores.length
        })
      }
      
      setAssets(assetList)
      setLoading(asset1.loading || asset2.loading)
    }
    
    processAssets()
  }, [asset1, asset2])
  
  return {
    assets,
    loading,
    totalAssets: assets.length,
    verifiedAssets: assets.filter(a => a.status === 'verified').length
  }
}
