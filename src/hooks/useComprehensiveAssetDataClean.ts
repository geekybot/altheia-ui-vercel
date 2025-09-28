import { useState, useEffect } from 'react'
import { useReadContract } from 'wagmi'
import { altheiaIssuerAbi, altheiaValidatorAbi, altheiaScoreRegistryAbi } from '../contracts/abis'
import { contractAddresses } from '../config/wagmi'
import { apiService } from '../services/apiService'

// Comprehensive data structure matching the Node.js script
export interface ComprehensiveAssetData {
  // Contract data
  basicInfo: {
    assetId: number
    issuer: string
    tokenAddress: string
    assetType: string
    jurisdiction: string
    ipfsMetadataHash: string
    timestamp: Date
    isVerified: boolean
    latestScoreId: number
  } | null
  
  issuerInfo: {
    walletAddress: string
    companyName: string
    jurisdiction: string
    website: string
    isVerified: boolean
    registrationTime: Date
    submittedAssets: number[]
  } | null
  
  tokenInfo: {
    address: string
    name: string
    symbol: string
    decimals: number
    totalSupply: string
  } | null
  
  individualScores: Array<{
    scoreId: number
    assetId: number
    validator: string
    validatorInfo: {
      address: string
      jurisdiction: string
      stakeAmount: string
      isActive: boolean
      validatorType: string
      agentSpecialty: string
    }
    riskScore: number
    yieldScore: number
    justificationHash: string
    timestamp: Date
  }>
  
  aggregatedScore: {
    scoreId: number
    assetId: number
    riskScore: number
    yieldScore: number
    confidenceScore: number
    scoreCount: number
    timestamp: Date
  } | null
  
  aggregationHistory: Array<{
    scoreId: number
    assetId: number
    riskScore: number
    yieldScore: number
    confidenceScore: number
    scoreCount: number
    timestamp: Date
  }>
  
  ipfsMetadata: {
    success: boolean
    data?: {
      name: string
      description: string
      sector?: string
      marketCap?: number
    }
    gateway?: string
    error?: string
  } | null
  
  aggregationStatus: {
    isReady: boolean
    minimumScoresRequired: number
  }
  
  // API data
  apiData: any | null
  
  // Combined status
  loading: boolean
  error: string | null
}

export function useComprehensiveAssetData(assetId?: number) {
  const [data, setData] = useState<ComprehensiveAssetData>({
    basicInfo: null,
    issuerInfo: null,
    tokenInfo: null,
    individualScores: [],
    aggregatedScore: null,
    aggregationHistory: [],
    ipfsMetadata: null,
    aggregationStatus: { isReady: false, minimumScoresRequired: 3 },
    apiData: null,
    loading: true,
    error: null
  })

  // Contract calls
  const { data: assetData } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getAsset',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: { enabled: !!assetId }
  })

  const { data: aggregatedScore } = useReadContract({
    address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
    abi: altheiaScoreRegistryAbi,
    functionName: 'getLatestAggregatedScore',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: { enabled: !!assetId }
  })

  const { data: assetScores } = useReadContract({
    address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
    abi: altheiaValidatorAbi,
    functionName: 'getScoresByAsset',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: { enabled: !!assetId }
  })

  // Get issuer info when we have asset data
  const { data: issuerData } = useReadContract({
    address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
    abi: altheiaIssuerAbi,
    functionName: 'getIssuer',
    args: assetData ? [assetData.issuer] : undefined,
    query: { enabled: !!assetData?.issuer }
  })

  // Get aggregation history
  const { data: aggregationHistory } = useReadContract({
    address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
    abi: altheiaScoreRegistryAbi,
    functionName: 'getAggregatedScoreHistory',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: { enabled: !!assetId }
  })

  // Process and combine data
  useEffect(() => {
    const processData = async () => {
      if (!assetId) return

      setData(prev => ({ ...prev, loading: true, error: null }))

      try {
        // Process contract data
        const processedData: Partial<ComprehensiveAssetData> = {}

        // Process basic asset info from contract
        if (assetData) {
          processedData.basicInfo = {
            assetId: Number(assetData.assetId),
            issuer: assetData.issuer,
            tokenAddress: assetData.tokenAddress,
            assetType: assetData.assetType,
            jurisdiction: assetData.jurisdiction,
            ipfsMetadataHash: assetData.ipfsMetadataHash,
            timestamp: new Date(Number(assetData.timestamp) * 1000),
            isVerified: assetData.isVerified,
            latestScoreId: Number(assetData.latestScoreId)
          }

          // Fetch IPFS metadata
          try {
            const ipfsResponse = await fetch(`https://gateway.pinata.cloud/ipfs/${assetData.ipfsMetadataHash}`)
            if (ipfsResponse.ok) {
              const metadata = await ipfsResponse.json()
              processedData.ipfsMetadata = { 
                success: true, 
                data: metadata,
                gateway: 'https://gateway.pinata.cloud/ipfs/'
              }
            } else {
              processedData.ipfsMetadata = { 
                success: false,
                error: 'Could not fetch from IPFS gateway'
              }
            }
          } catch {
            processedData.ipfsMetadata = { 
              success: false,
              error: 'Could not fetch from IPFS gateway'
            }
          }

          // Process issuer info
          if (issuerData) {
            processedData.issuerInfo = {
              walletAddress: issuerData.walletAddress || assetData.issuer,
              companyName: processedData.ipfsMetadata?.data?.name || 'Unknown Company',
              jurisdiction: issuerData.jurisdiction || assetData.jurisdiction,
              website: '',
              isVerified: issuerData.isVerified || false,
              registrationTime: new Date(Number(assetData.timestamp) * 1000),
              submittedAssets: issuerData.submittedAssetIds ? 
                Array.from(issuerData.submittedAssetIds).map((id: bigint) => Number(id)) : [assetId]
            }
          } else {
            // Fallback issuer info if no contract data
            processedData.issuerInfo = {
              walletAddress: assetData.issuer,
              companyName: processedData.ipfsMetadata?.data?.name || 'Unknown Company',
              jurisdiction: assetData.jurisdiction,
              website: '',
              isVerified: false,
              registrationTime: new Date(Number(assetData.timestamp) * 1000),
              submittedAssets: [assetId]
            }
          }

          // Process token info (simplified - would need actual token contract call)
          processedData.tokenInfo = {
            address: assetData.tokenAddress,
            name: processedData.ipfsMetadata?.data?.name || `Asset ${assetId} Token`,
            symbol: `ALT${assetId}`,
            decimals: 18,
            totalSupply: '1000000'
          }
        }

        // Process aggregated score
        if (aggregatedScore && Number(aggregatedScore.scoreId) > 0) {
          processedData.aggregatedScore = {
            scoreId: Number(aggregatedScore.scoreId),
            assetId: assetId,
            riskScore: Number(aggregatedScore.riskScore),
            yieldScore: Number(aggregatedScore.yieldScore),
            confidenceScore: Number(aggregatedScore.confidenceScore),
            scoreCount: Number(aggregatedScore.scoreCount),
            timestamp: new Date(Number(aggregatedScore.timestamp) * 1000)
          }
        }

        // Process individual scores from contract
        if (assetScores && Array.isArray(assetScores)) {
          processedData.individualScores = assetScores.map((score: any) => ({
            scoreId: Number(score.scoreId),
            assetId: assetId,
            validator: score.validator || '',
            riskScore: Number(score.riskScore),
            yieldScore: Number(score.yieldScore),
            justificationHash: score.justificationHash || 'QmHash...',
            timestamp: new Date(Number(score.timestamp) * 1000),
            validatorInfo: {
              address: score.validator || '',
              jurisdiction: 'Unknown',
              stakeAmount: '1000.0',
              isActive: true,
              validatorType: 'AI_AGENT',
              agentSpecialty: 'GENERAL'
            }
          }))
        }

        // Process aggregation history
        if (aggregationHistory && Array.isArray(aggregationHistory)) {
          processedData.aggregationHistory = Array.from(aggregationHistory as readonly bigint[])
            .map((scoreId: bigint) => ({
              scoreId: Number(scoreId),
              assetId: assetId,
              riskScore: 0, // Would need individual calls to get full data
              yieldScore: 0,
              confidenceScore: 0,
              scoreCount: 0,
              timestamp: new Date()
            }))
        }

        // Set aggregation status
        processedData.aggregationStatus = {
          isReady: (processedData.individualScores?.length || 0) >= 3,
          minimumScoresRequired: 3
        }

        // Fetch API data
        try {
          const apiResponse = await apiService.getAssetDetails(assetId.toString())
          processedData.apiData = apiResponse.data
        } catch {
          processedData.apiData = null
        }

        setData({
          ...processedData,
          individualScores: processedData.individualScores || [],
          aggregationHistory: processedData.aggregationHistory || [],
          loading: false,
          error: null
        } as ComprehensiveAssetData)

      } catch (error) {
        setData(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        }))
      }
    }

    processData()
  }, [assetId, assetData, aggregatedScore, assetScores, issuerData, aggregationHistory])

  return data
}
