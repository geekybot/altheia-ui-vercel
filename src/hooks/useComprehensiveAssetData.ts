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

  // Helper function to get detailed score using wagmi
  const getDetailedScore = async (scoreId: bigint) => {
    try {
      if (typeof window !== 'undefined' && window.ethereum) {
        // Use wagmi client to read contract
        const { getContract } = await import('viem')
        const { createPublicClient, http } = await import('viem')
        const { avalancheFuji } = await import('viem/chains')
        
        const client = createPublicClient({
          chain: avalancheFuji,
          transport: http()
        })
        
        const contract = getContract({
          address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
          abi: altheiaValidatorAbi,
          client
        })
        
        const score = await contract.read.getScore([scoreId])
        
        return {
          scoreId: Number(score.scoreId),
          assetId: Number(score.assetId),
          validator: score.validator,
          riskScore: Number(score.riskScore),
          yieldScore: Number(score.yieldScore),
          justificationHash: score.justificationHash,
          timestamp: Number(score.timestamp)
        }
      }
      return null
    } catch (error) {
      console.error('Error getting detailed score:', error)
      return null
    }
  }

  // Helper function to get validator info using wagmi
  const getValidatorInfo = async (validatorAddress: string) => {
    try {
      if (typeof window !== 'undefined' && window.ethereum) {
        const { getContract } = await import('viem')
        const { createPublicClient, http } = await import('viem')
        const { avalancheFuji } = await import('viem/chains')
        
        const client = createPublicClient({
          chain: avalancheFuji,
          transport: http()
        })
        
        const contract = getContract({
          address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
          abi: altheiaValidatorAbi,
          client
        })
        
        const validator = await contract.read.getValidator([validatorAddress as `0x${string}`])
        
        return {
          address: validatorAddress,
          jurisdiction: validator.jurisdiction,
          stakeAmount: validator.stakeAmount.toString(),
          isActive: validator.isActive,
          validatorType: 'Standard', // Default since not in the ABI
          agentSpecialty: 'General' // Default since not in the ABI
        }
      }
      return {
        address: validatorAddress,
        jurisdiction: 'Unknown',
        stakeAmount: '0',
        isActive: false,
        validatorType: 'Unknown',
        agentSpecialty: 'Unknown'
      }
    } catch (error) {
      console.error('Error getting validator info:', error)
      return {
        address: validatorAddress,
        jurisdiction: 'Unknown',
        stakeAmount: '0',
        isActive: false,
        validatorType: 'Unknown',
        agentSpecialty: 'Unknown'
      }
    }
  }

  // Basic contract calls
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

  const { data: assetScoreIds } = useReadContract({
    address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
    abi: altheiaValidatorAbi,
    functionName: 'getScoresByAsset',
    args: assetId ? [BigInt(assetId)] : undefined,
    query: { enabled: !!assetId }
  })

  const { data: aggregationHistory } = useReadContract({
    address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
    abi: altheiaScoreRegistryAbi,
    functionName: 'getAggregatedScoreHistory',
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

  // Process and combine data
  useEffect(() => {
    const processData = async () => {
      if (!assetId) return

      setData(prev => ({ ...prev, loading: true, error: null }))

      try {
        // Process contract data
        const processedData: Partial<ComprehensiveAssetData> = {}

        // Fetch API data first to use as fallback
        try {
          const apiResponse = await apiService.getAssetDetails(assetId.toString())
          processedData.apiData = apiResponse.data
        } catch {
          processedData.apiData = null
        }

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

        // Process individual scores from contract with detailed validator info
        // This follows the exact pattern from the Node.js script:
        // 1. Get score IDs from getScoresByAsset
        // 2. For each score ID, call getScore to get details
        // 3. For each score, call getValidator to get validator info
        if (assetScoreIds && Array.isArray(assetScoreIds) && assetScoreIds.length > 0) {
          try {
            console.log('Processing score IDs:', assetScoreIds)
            
            const detailedScores = await Promise.all(
              assetScoreIds.map(async (scoreId: bigint) => {
                try {
                  // Get full score details using score ID
                  const scoreDetails = await getDetailedScore(scoreId)
                  if (!scoreDetails) return null
                  
                  // Get validator info for this score
                  const validatorInfo = await getValidatorInfo(scoreDetails.validator)
                  
                  return {
                    scoreId: scoreDetails.scoreId,
                    assetId: scoreDetails.assetId,
                    validator: scoreDetails.validator,
                    riskScore: scoreDetails.riskScore,
                    yieldScore: scoreDetails.yieldScore,
                    justificationHash: scoreDetails.justificationHash,
                    timestamp: new Date(scoreDetails.timestamp * 1000),
                    validatorInfo
                  }
                } catch (error) {
                  console.error(`Error processing score ID ${scoreId}:`, error)
                  return null
                }
              })
            )
            
            // Filter out null results
            processedData.individualScores = detailedScores.filter((score): score is NonNullable<typeof score> => score !== null)
            console.log('Processed individual scores:', processedData.individualScores)
            
          } catch (error) {
            console.error('Error processing individual scores:', error)
            processedData.individualScores = []
          }
        } else {
          processedData.individualScores = []
        }

        // Process aggregation history - get full details for each aggregated score
        if (aggregationHistory && Array.isArray(aggregationHistory)) {
          try {
            const historyDetails = await Promise.all(
              Array.from(aggregationHistory as readonly bigint[]).map(async (scoreId: bigint) => {
                try {
                  // Use viem client for aggregated score details
                  if (typeof window !== 'undefined' && window.ethereum) {
                    const { getContract } = await import('viem')
                    const { createPublicClient, http } = await import('viem')
                    const { avalancheFuji } = await import('viem/chains')
                    
                    const client = createPublicClient({
                      chain: avalancheFuji,
                      transport: http()
                    })
                    
                    const contract = getContract({
                      address: contractAddresses.ALTHEIA_REGISTRY as `0x${string}`,
                      abi: altheiaScoreRegistryAbi,
                      client
                    })
                    
                    const aggregatedScore = await contract.read.getAggregatedScore([scoreId])
                    return {
                      scoreId: Number(aggregatedScore.scoreId),
                      assetId: Number(aggregatedScore.assetId),
                      riskScore: Number(aggregatedScore.riskScore),
                      yieldScore: Number(aggregatedScore.yieldScore),
                      confidenceScore: Number(aggregatedScore.confidenceScore),
                      scoreCount: Number(aggregatedScore.scoreCount),
                      timestamp: new Date(Number(aggregatedScore.timestamp) * 1000)
                    }
                  }
                  
                  // Fallback to basic structure
                  return {
                    scoreId: Number(scoreId),
                    assetId: assetId,
                    riskScore: 0,
                    yieldScore: 0,
                    confidenceScore: 0,
                    scoreCount: 0,
                    timestamp: new Date()
                  }
                } catch (error) {
                  console.error(`Error getting aggregated score ${scoreId}:`, error)
                  return null
                }
              })
            )
            
            processedData.aggregationHistory = historyDetails
              .filter((score): score is NonNullable<typeof score> => score !== null)
              .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
              
          } catch (error) {
            console.error('Error processing aggregation history:', error)
            processedData.aggregationHistory = []
          }
        } else {
          processedData.aggregationHistory = []
        }

        // Set aggregation status
        processedData.aggregationStatus = {
          isReady: (processedData.individualScores?.length || 0) >= 3,
          minimumScoresRequired: 3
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
  }, [assetId, assetData, aggregatedScore, assetScoreIds, issuerData, aggregationHistory])

  return data
}
