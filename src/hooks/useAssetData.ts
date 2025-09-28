import { useState, useEffect } from 'react'
import { useReadContract } from 'wagmi'
import { altheiaIssuerAbi, altheiaScoreRegistryAbi } from '../contracts/abis'
import { contractAddresses } from '../config/wagmi'

export interface AssetBasicInfo {
  assetId: number
  issuer: string
  tokenAddress: string
  assetType: string
  jurisdiction: string
  isVerified: boolean
  latestScoreId: number
  ipfsMetadataHash: string
  timestamp: number
}

export interface IssuerInfo {
  walletAddress: string
  companyName: string
  jurisdiction: string
  website: string
  isVerified: boolean
  registrationTime: Date
  submittedAssets: number[]
}

export interface ValidatorScore {
  scoreId: number
  validator: string
  riskScore: number
  yieldScore: number
  timestamp: Date
}

export interface AggregatedScore {
  scoreId: number
  overallScore: number
  riskScore: number
  yieldScore: number
  confidence: number
  lastUpdated: Date
  scoreCount?: number
}

export interface IPFSMetadata {
  success: boolean
  data?: {
    name?: string
    description?: string
    [key: string]: any
  }
  error?: string
}

export interface AggregationStatus {
  minimumScoresRequired: number
  isReady: boolean
}

export interface ComprehensiveAssetData {
  basicInfo: AssetBasicInfo | null
  issuerInfo: IssuerInfo | null
  tokenInfo: any | null
  scores: ValidatorScore[]
  aggregatedScore: AggregatedScore | null
  aggregationHistory: any[]
  documents: any[]
  ipfsMetadata?: IPFSMetadata
  aggregationStatus: AggregationStatus
  lastUpdate?: Date
}

/**
 * Hook for fetching comprehensive asset data from multiple contracts
 */
export function useAssetData(assetId?: number) {
  const [data, setData] = useState<ComprehensiveAssetData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Get basic asset information from issuer contract
  const { data: basicAssetData } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getAsset',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: {
      enabled: !!assetId && !!contractAddresses.ALTHEIA_ISSUER,
    },
  })

  // Get issuer information
  const { data: issuerData } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getIssuer',
    args: basicAssetData ? [basicAssetData.issuer] : undefined,
    query: {
      enabled: !!basicAssetData?.issuer && !!contractAddresses.ALTHEIA_ISSUER,
    },
  })

  // Get aggregated score from registry
  const { data: aggregatedScore } = useReadContract({
    address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
    abi: altheiaScoreRegistryAbi,
    functionName: 'getLatestAggregatedScore',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: {
      enabled: !!assetId && !!contractAddresses.ALTHEIA_REGISTRY,
    },
  })

  // Get aggregation history from registry
  const { data: aggregationHistory } = useReadContract({
    address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
    abi: altheiaScoreRegistryAbi,
    functionName: 'getAggregatedScoreHistory',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: {
      enabled: !!assetId && !!contractAddresses.ALTHEIA_REGISTRY,
    },
  })

  // Remove the scores query for now since we don't have the right function
  // const { data: assetScores } = useReadContract({
  //   address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
  //   abi: altheiaScoreRegistryAbi,
  //   functionName: 'getAssetScores',
  //   args: assetId ? [BigInt(assetId)] : undefined,
  //   query: {
  //     enabled: !!assetId && !!contractAddresses.ALTHEIA_REGISTRY,
  //   },
  // })

  // Process and combine all data
  useEffect(() => {
    const processData = async () => {
      try {
        if (!basicAssetData || !assetId) return

        setLoading(true)

        // Process basic asset data
        const processedData: ComprehensiveAssetData = {
          basicInfo: basicAssetData ? {
            assetId: Number(basicAssetData.assetId),
            issuer: basicAssetData.issuer,
            tokenAddress: basicAssetData.tokenAddress,
            assetType: basicAssetData.assetType,
            jurisdiction: basicAssetData.jurisdiction,
            isVerified: basicAssetData.isVerified,
            latestScoreId: Number(basicAssetData.latestScoreId),
            ipfsMetadataHash: basicAssetData.ipfsMetadataHash, // Add if available in contract
            timestamp: Number(basicAssetData.timestamp) || Date.now() // Add required timestamp property
          } : null,
          issuerInfo: issuerData ? {
            walletAddress: issuerData.walletAddress,
            companyName: 'Company Name', // issuerData.companyName - not available in contract
            jurisdiction: issuerData.jurisdiction,
            website: 'https://example.com', // issuerData.website - not available in contract
            isVerified: issuerData.isVerified,
            registrationTime: new Date(), // new Date(Number(issuerData.registrationTime) * 1000) - not available
            submittedAssets: issuerData.submittedAssetIds ? issuerData.submittedAssetIds.map((id: bigint) => Number(id)) : []
          } : null,
          tokenInfo: null, // Will be fetched separately
          scores: [], // Will be fetched separately
          aggregatedScore: aggregatedScore && Number(aggregatedScore.scoreId) !== 0 ? {
            scoreId: Number(aggregatedScore.scoreId),
            overallScore: (Number(aggregatedScore.riskScore) + Number(aggregatedScore.yieldScore)) / 2, // Calculate from risk + yield
            riskScore: Number(aggregatedScore.riskScore),
            yieldScore: Number(aggregatedScore.yieldScore),
            confidence: Number(aggregatedScore.confidenceScore),
            lastUpdated: new Date(Number(aggregatedScore.timestamp) * 1000),
            scoreCount: 0 // Will be calculated from scores array
          } : null,
          aggregationHistory: aggregationHistory ? Array.from(aggregationHistory as readonly bigint[]).map((scoreId: bigint) => ({ scoreId: Number(scoreId) })) : [],
          documents: [], // Will be fetched from IPFS
          ipfsMetadata: {
            success: false, // TODO: Implement IPFS metadata fetching
            error: 'IPFS integration not yet implemented'
          },
          aggregationStatus: {
            minimumScoresRequired: 5, // TODO: Get from contract or config
            isReady: false // TODO: Calculate based on actual requirements
          },
          lastUpdate: new Date()
        }

        // Process individual scores if available (commented out for now)
        // if (assetScores && Array.isArray(assetScores)) {
        //   processedData.scores = assetScores.map((score: any) => ({
        //     scoreId: Number(score.scoreId),
        //     validator: score.validator,
        //     riskScore: Number(score.riskScore),
        //     yieldScore: Number(score.yieldScore),
        //     timestamp: new Date(Number(score.timestamp) * 1000)
        //   }))
        // }

        setData(processedData)
        setError(null)
      } catch (err) {
        console.error('Error processing asset data:', err)
        setError(err instanceof Error ? err.message : 'Unknown error occurred')
      } finally {
        setLoading(false)
      }
    }

    processData()
  }, [basicAssetData, issuerData, aggregatedScore, aggregationHistory, assetId])

  const refetch = () => {
    // This would typically refetch all the contract data
    // For now, we'll just reprocess existing data
    setError(null)
    setLoading(true)
    setTimeout(() => setLoading(false), 1000)
  }

  return {
    data,
    loading,
    error,
    refetch
  }
}