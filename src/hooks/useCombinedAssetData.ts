import { useState, useEffect, useCallback } from 'react'
import { useAssetCount } from './useAssetCount'
import { apiService } from '../services/apiService'

interface CombinedAssetData {
  totalAssets: number
  verifiedAssets: number
  contractAssets: any[]
  apiAssets: any[]
  loading: boolean
  error: string | null
}

/**
 * Hook that combines asset data from both contracts and API
 * Provides comprehensive asset metrics for admin dashboard
 */
export function useCombinedAssetData(): CombinedAssetData {
  const [apiAssets, setApiAssets] = useState<any[]>([])
  const [apiLoading, setApiLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  
  // Get contract asset data
  const { 
    totalAssets: contractTotalAssets, 
    verifiedAssets: contractVerifiedAssets, 
    assets: contractAssets,
    loading: contractLoading,
    error: contractError
  } = useAssetCount()

  // Fetch API asset data
  const fetchApiAssets = useCallback(async () => {
    setApiLoading(true)
    setApiError(null)
    
    try {
      console.log('🔄 [Combined Assets] Fetching assets from API...')
      const response = await apiService.getAssets()
      
      if (response?.data) {
        console.log('✅ [Combined Assets] API assets fetched:', response.data)
        setApiAssets(response.data)
      } else {
        console.log('⚠️ [Combined Assets] No API assets found')
        setApiAssets([])
      }
    } catch (error) {
      console.error('❌ [Combined Assets] API fetch failed:', error)
      setApiError(error instanceof Error ? error.message : 'API fetch failed')
      setApiAssets([])
    } finally {
      setApiLoading(false)
    }
  }, [])

  // Fetch API data on mount
  useEffect(() => {
    fetchApiAssets()
  }, [fetchApiAssets])

  // Calculate combined metrics
  const totalApiAssets = apiAssets.length
  const verifiedApiAssets = apiAssets.filter((asset: any) => 
    asset.status === 'verified' || 
    asset.is_verified || 
    asset.verified === true
  ).length

  // Use the maximum count between contract and API (they should ideally match)
  const finalTotalAssets = Math.max(contractTotalAssets, totalApiAssets)
  const finalVerifiedAssets = Math.max(contractVerifiedAssets, verifiedApiAssets)

  const loading = contractLoading || apiLoading
  const error = contractError || apiError

  console.log('📊 [Combined Assets] Final metrics:', {
    contract: { total: contractTotalAssets, verified: contractVerifiedAssets },
    api: { total: totalApiAssets, verified: verifiedApiAssets },
    final: { total: finalTotalAssets, verified: finalVerifiedAssets },
    loading,
    error
  })

  return {
    totalAssets: finalTotalAssets,
    verifiedAssets: finalVerifiedAssets,
    contractAssets,
    apiAssets,
    loading,
    error
  }
}
