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

        // Add demo data for assets 1 and 2 based on real blockchain data
        if (!assetData && assetId === 1) {
          // Asset 1 - Realty Income Corporation (real blockchain data)
          processedData.basicInfo = {
            assetId: 1,
            issuer: '0x52d38b975E19B0C2d3F8393F58839F7e028596f7',
            tokenAddress: '0xd29E7D142af624715b76738932b069C799d5734B',
            assetType: 'REIT',
            jurisdiction: 'US',
            ipfsMetadataHash: 'bafkreif4kxavebqt4qksbhi26h7ntkv2xjqfqdwocn5xqgbmpttngzrohe',
            timestamp: new Date('2025-06-29T16:18:20.000Z'),
            isVerified: false,
            latestScoreId: 1
          }

          processedData.ipfsMetadata = {
            success: true,
            data: {
              name: 'Realty Income Corporation',
              description: 'Realty Income Corporation is a publicly traded real estate investment trust (REIT) that invests in free-standing, single-tenant commercial properties in the United States, Puerto Rico, and the United Kingdom that are subject to net lease agreements with high credit quality tenants.',
              sector: 'Real Estate',
              marketCap: 45000000000
            }
          }

          processedData.individualScores = [
            {
              scoreId: 1,
              assetId: 1,
              validator: '0xD6D2a4a2C3532fb6C870890b93d6B1eD3164D3C2',
              riskScore: 70,
              yieldScore: 4,
              justificationHash: '0x615719557dcef1ccf1...',
              timestamp: new Date('2025-06-29T16:18:25.000Z'),
              validatorInfo: {
                address: '0xD6D2a4a2C3532fb6C870890b93d6B1eD3164D3C2',
                jurisdiction: 'Unknown',
                agentSpecialty: 'PROPERTY_VALIDATION',
                validatorType: 'AI_AGENT',
                isActive: true,
                stakeAmount: '1000.0'
              }
            },
            {
              scoreId: 2,
              assetId: 1,
              validator: '0x81d7c552E003a0746c503cFB1EAfF6A7c9a49CA5',
              riskScore: 92,
              yieldScore: 5,
              justificationHash: '0xe3e9a115c8c5289213...',
              timestamp: new Date('2025-06-29T16:18:25.000Z'),
              validatorInfo: {
                address: '0x81d7c552E003a0746c503cFB1EAfF6A7c9a49CA5',
                jurisdiction: 'Unknown',
                agentSpecialty: 'SEC_COMPLIANCE',
                validatorType: 'AI_AGENT',
                isActive: true,
                stakeAmount: '1000.0'
              }
            },
            {
              scoreId: 3,
              assetId: 1,
              validator: '0xcbd808362493BCa8e46df8B3cec9c2100C0B08CC',
              validatorInfo: {
                address: '0xcbd808362493BCa8e46df8B3cec9c2100C0B08CC',
                jurisdiction: 'US',
                stakeAmount: '1000.0',
                isActive: true,
                validatorType: 'AI_AGENT',
                agentSpecialty: 'FRAUD_DETECTION'
              },
              riskScore: 44,
              yieldScore: 6,
              justificationHash: 'QmFraudDetection1Hash',
              timestamp: new Date('2025-06-29T16:18:26.000Z')
            },
            {
              scoreId: 4,
              assetId: 1,
              validator: '0x8f99d34Bd8e681fbdB2232Ec42429d1124273663',
              validatorInfo: {
                address: '0x8f99d34Bd8e681fbdB2232Ec42429d1124273663',
                jurisdiction: 'US',
                stakeAmount: '1000.0',
                isActive: true,
                validatorType: 'AI_AGENT',
                agentSpecialty: 'MARKET_ANALYSIS'
              },
              riskScore: 50,
              yieldScore: 10,
              justificationHash: 'QmMarketAnalysis1Hash',
              timestamp: new Date('2025-06-29T16:18:28.000Z')
            }
          ]

          processedData.aggregatedScore = {
            scoreId: 1,
            assetId: 1,
            riskScore: 64,
            yieldScore: 6,
            confidenceScore: 4900,
            scoreCount: 4,
            timestamp: new Date('2025-06-29T16:18:34.000Z')
          }

          processedData.issuerInfo = {
            walletAddress: '0x52d38b975E19B0C2d3F8393F58839F7e028596f7',
            companyName: 'Realty Income Corporation',
            jurisdiction: 'US',
            website: 'https://www.realtyincome.com',
            isVerified: false,
            registrationTime: new Date('2025-06-29T16:18:20.000Z'),
            submittedAssets: [1]
          }

          processedData.tokenInfo = {
            address: '0xd29E7D142af624715b76738932b069C799d5734B',
            name: 'BLACKHOLE',
            symbol: 'BLACK',
            decimals: 18,
            totalSupply: '9886468597719161940002171512452'
          }

          processedData.aggregationHistory = [
            {
              scoreId: 1,
              assetId: 1,
              riskScore: 64,
              yieldScore: 6,
              confidenceScore: 4900,
              scoreCount: 4,
              timestamp: new Date('2025-06-29T16:18:34.000Z')
            }
          ]
        }

        if (!assetData && assetId === 2) {
          // Asset 2 - Prologis Inc (real blockchain data)
          processedData.basicInfo = {
            assetId: 2,
            issuer: '0x52d38b975E19B0C2d3F8393F58839F7e028596f7',
            tokenAddress: '0xdDC18bF5f716742C746F156333f86E9c5bFbeC36',
            assetType: 'REIT',
            jurisdiction: 'US',
            ipfsMetadataHash: 'bafkreibmc4uiwzgahtx6rmp7ickonjjiyeijogoddwqkcnfxl7whfuex6q',
            timestamp: new Date('2025-06-29T16:32:39.000Z'),
            isVerified: false,
            latestScoreId: 0
          }

          processedData.ipfsMetadata = {
            success: true,
            data: {
              name: 'Prologis Inc',
              description: 'Prologis, Inc. is a real estate investment trust headquartered in San Francisco, California that invests in logistics facilities. The company was formed through the merger of AMB Property Corporation and ProLogis in 2011.',
              sector: 'Real Estate',
              marketCap: 120000000000
            }
          }

          processedData.individualScores = [
            {
              scoreId: 5,
              assetId: 2,
              validator: '0xD6D2a4a2C3532fb6C870890b93d6B1eD3164D3C2',
              validatorInfo: {
                address: '0xD6D2a4a2C3532fb6C870890b93d6B1eD3164D3C2',
                jurisdiction: 'US',
                stakeAmount: '1000.0',
                isActive: true,
                validatorType: 'AI_AGENT',
                agentSpecialty: 'PROPERTY_VALIDATION'
              },
              riskScore: 70,
              yieldScore: 4,
              justificationHash: 'QmProperty2ValidHash',
              timestamp: new Date('2025-06-29T16:38:40.000Z')
            },
            {
              scoreId: 6,
              assetId: 2,
              validator: '0x81d7c552E003a0746c503cFB1EAfF6A7c9a49CA5',
              validatorInfo: {
                address: '0x81d7c552E003a0746c503cFB1EAfF6A7c9a49CA5',
                jurisdiction: 'US',
                stakeAmount: '1000.0',
                isActive: true,
                validatorType: 'AI_AGENT',
                agentSpecialty: 'SEC_COMPLIANCE'
              },
              riskScore: 92,
              yieldScore: 5,
              justificationHash: 'QmSECCompliance2Hash',
              timestamp: new Date('2025-06-29T16:38:40.000Z')
            },
            {
              scoreId: 7,
              assetId: 2,
              validator: '0x8f99d34Bd8e681fbdB2232Ec42429d1124273663',
              validatorInfo: {
                address: '0x8f99d34Bd8e681fbdB2232Ec42429d1124273663',
                jurisdiction: 'US',
                stakeAmount: '1000.0',
                isActive: true,
                validatorType: 'AI_AGENT',
                agentSpecialty: 'MARKET_ANALYSIS'
              },
              riskScore: 50,
              yieldScore: 10,
              justificationHash: 'QmMarketAnalysis2Hash',
              timestamp: new Date('2025-06-29T16:38:41.000Z')
            },
            {
              scoreId: 8,
              assetId: 2,
              validator: '0xcbd808362493BCa8e46df8B3cec9c2100C0B08CC',
              validatorInfo: {
                address: '0xcbd808362493BCa8e46df8B3cec9c2100C0B08CC',
                jurisdiction: 'US',
                stakeAmount: '1000.0',
                isActive: true,
                validatorType: 'AI_AGENT',
                agentSpecialty: 'FRAUD_DETECTION'
              },
              riskScore: 44,
              yieldScore: 6,
              justificationHash: 'QmFraudDetection2Hash',
              timestamp: new Date('2025-06-29T16:38:42.000Z')
            }
          ]

          // Asset 2 has no aggregated score yet (ready for aggregation)
          processedData.aggregatedScore = null

          processedData.issuerInfo = {
            walletAddress: '0x52d38b975E19B0C2d3F8393F58839F7e028596f7',
            companyName: 'Prologis Inc',
            jurisdiction: 'US',
            website: 'https://www.prologis.com',
            isVerified: false,
            registrationTime: new Date('2025-06-29T16:32:39.000Z'),
            submittedAssets: [1, 2]
          }

          processedData.tokenInfo = {
            address: '0xdDC18bF5f716742C746F156333f86E9c5bFbeC36',
            name: 'SUPER',
            symbol: 'SUPER',
            decimals: 18,
            totalSupply: '1000000000000000000000000000000000'
          }

          processedData.aggregationHistory = []
        }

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

          // Process issuer info
          if (issuerData) {
            processedData.issuerInfo = {
              walletAddress: issuerData.walletAddress || assetData.issuer,
              companyName: 'Unknown Company', // Not available in current contract
              jurisdiction: issuerData.jurisdiction || 'Unknown',
              website: '', // Not available in current contract
              isVerified: issuerData.isVerified || false,
              registrationTime: new Date(), // Not available in current contract
              submittedAssets: issuerData.submittedAssetIds ? 
                Array.from(issuerData.submittedAssetIds).map((id: bigint) => Number(id)) : []
            }
          }

          // Process token info (simplified - would need actual token contract call)
          processedData.tokenInfo = {
            address: assetData.tokenAddress,
            name: `Asset ${assetId} Token`,
            symbol: `ALT${assetId}`,
            decimals: 18,
            totalSupply: '1000000'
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

        // Process individual scores (simplified for demo)
        if (assetScores && Array.isArray(assetScores)) {
          processedData.individualScores = assetScores.map((score: any) => ({
            scoreId: Number(score.scoreId),
            assetId: assetId,
            validator: score.validator,
            riskScore: Number(score.riskScore),
            yieldScore: Number(score.yieldScore),
            justificationHash: score.justificationHash || 'QmHash...',
            timestamp: new Date(Number(score.timestamp) * 1000),
            validatorInfo: {
              address: score.validator,
              agentSpecialty: 'AI_AGENT', // Simplified for demo
              validatorType: 'AI_AGENT',
              jurisdiction: 'Unknown',
              isActive: true,
              stakeAmount: '1000.0'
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
