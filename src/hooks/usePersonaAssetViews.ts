import { useMemo } from 'react'
import { useComprehensiveAssetData, ComprehensiveAssetData } from '../hooks/useComprehensiveAssetData'

// Fast persona transformations for demo
export function useAdminAssetView(assetId?: number) {
  const data = useComprehensiveAssetData(assetId)
  
  return useMemo(() => {
    if (!data.basicInfo) return null
    
    return {
      ...data,
      adminMetrics: {
        verificationStatus: data.basicInfo.isVerified ? 'verified' : 'pending',
        hasAggregatedScore: !!data.aggregatedScore,
        scoreCount: data.individualScores.length,
        readyForVerification: data.individualScores.length >= 3 && !!data.aggregatedScore,
        ipfsStatus: data.ipfsMetadata?.success ? 'available' : 'missing'
      }
    }
  }, [data])
}

export function useIssuerAssetView(assetId?: number) {
  const data = useComprehensiveAssetData(assetId)
  
  return useMemo(() => {
    if (!data.basicInfo) return null
    
    return {
      ...data,
      performance: {
        overallRating: data.aggregatedScore ? 
          ((data.aggregatedScore.riskScore + data.aggregatedScore.yieldScore) / 2) : null,
        validationProgress: {
          completed: data.individualScores.length,
          total: 4 // Expected validators
        },
        marketPosition: data.aggregatedScore ? 'Medium Risk' : 'Under Review'
      }
    }
  }, [data])
}

export function useInvestorAssetView(assetId?: number) {
  const data = useComprehensiveAssetData(assetId)
  
  return useMemo(() => {
    if (!data.basicInfo) return null
    
    const riskLevel = data.aggregatedScore ? 
      (data.aggregatedScore.riskScore > 70 ? 'High' : 
       data.aggregatedScore.riskScore > 40 ? 'Medium' : 'Low') : 'Unknown'
    
    return {
      ...data,
      investment: {
        riskLevel,
        expectedYield: data.aggregatedScore?.yieldScore || 0,
        confidenceLevel: data.aggregatedScore?.confidenceScore || 0,
        investmentGrade: data.basicInfo.isVerified ? 'Verified' : 'Unverified',
        suitabilityScore: data.aggregatedScore ? 
          Math.round((100 - data.aggregatedScore.riskScore + data.aggregatedScore.yieldScore) / 2) : 0
      }
    }
  }, [data])
}

export function useValidatorAssetView(assetId?: number) {
  const data = useComprehensiveAssetData(assetId)
  
  return useMemo(() => {
    if (!data.basicInfo) return null
    
    return {
      ...data,
      validation: {
        hasSubmittedScore: false, // Would check against validator address
        consensusLevel: data.individualScores.length >= 3 ? 'Strong' : 'Weak',
        averageRisk: data.individualScores.length > 0 ? 
          data.individualScores.reduce((sum, s) => sum + s.riskScore, 0) / data.individualScores.length : 0,
        averageYield: data.individualScores.length > 0 ?
          data.individualScores.reduce((sum, s) => sum + s.yieldScore, 0) / data.individualScores.length : 0
      }
    }
  }, [data])
}

export function useAnalystAssetView(assetId?: number) {
  const data = useComprehensiveAssetData(assetId)
  
  return useMemo(() => {
    if (!data.basicInfo) return null
    
    return {
      ...data,
      analytics: {
        scoreDistribution: data.individualScores.map(s => ({
          validator: s.validator.slice(0, 10) + '...',
          risk: s.riskScore,
          yield: s.yieldScore
        })),
        consensusStrength: data.individualScores.length >= 4 ? 'High' : 'Medium',
        dataCompleteness: {
          basicInfo: 100,
          scores: (data.individualScores.length / 4) * 100,
          metadata: data.ipfsMetadata?.success ? 100 : 0
        }
      }
    }
  }, [data])
}

// Generic persona view hook for UnifiedAssetList
export function usePersonaAssetViews() {
  const getPersonaView = (asset: any, persona: 'admin' | 'issuer' | 'investor' | 'validator' | 'analyst') => {
    const baseTitle = asset.ipfs?.name || asset.api?.title || `Asset #${asset.blockchain?.tokenId || asset.id}`;
    const baseDescription = asset.ipfs?.description || asset.api?.description || 'Real estate asset for verification and management.';
    
    switch (persona) {
      case 'admin':
        return {
          id: asset.id || asset.blockchain?.tokenId,
          display: {
            title: baseTitle,
            description: baseDescription,
            status: asset.api?.status || (asset.blockchain?.isVerified ? 'verified' : 'pending'),
            metrics: [
              { label: 'Valuation', value: asset.blockchain?.valuation ? `$${asset.blockchain.valuation.toLocaleString()}` : 'N/A' },
              { label: 'Yield Rate', value: asset.blockchain?.yieldRate ? `${asset.blockchain.yieldRate}%` : 'N/A' },
              { label: 'Score Count', value: asset.individualScores?.length || 0 },
              { label: 'Jurisdiction', value: asset.blockchain?.jurisdiction || 'N/A' }
            ],
            actions: [
              { label: 'Approve', action: 'approve', primary: true },
              { label: 'Reject', action: 'reject', primary: false },
              { label: 'View Details', action: 'view', primary: false }
            ]
          }
        };
        
      case 'issuer':
        return {
          id: asset.id || asset.blockchain?.tokenId,
          display: {
            title: baseTitle,
            description: baseDescription,
            status: asset.api?.status || (asset.blockchain?.isVerified ? 'verified' : 'pending'),
            metrics: [
              { label: 'Valuation', value: asset.blockchain?.valuation ? `$${asset.blockchain.valuation.toLocaleString()}` : 'N/A' },
              { label: 'Yield Rate', value: asset.blockchain?.yieldRate ? `${asset.blockchain.yieldRate}%` : 'N/A' },
              { label: 'Progress', value: `${asset.individualScores?.length || 0}/4 Validated` },
              { label: 'Property Type', value: asset.ipfs?.property_type || 'N/A' }
            ],
            actions: [
              { label: 'Edit Asset', action: 'edit', primary: true },
              { label: 'View Details', action: 'view', primary: false }
            ]
          }
        };
        
      case 'investor':
        const riskScore = asset.aggregatedScore?.riskScore || 0;
        const riskLevel = riskScore > 70 ? 'Low Risk' : riskScore > 40 ? 'Medium Risk' : 'High Risk';
        return {
          id: asset.id || asset.blockchain?.tokenId,
          display: {
            title: baseTitle,
            description: baseDescription,
            status: asset.api?.status || (asset.blockchain?.isVerified ? 'verified' : 'pending'),
            metrics: [
              { label: 'Expected Yield', value: asset.blockchain?.yieldRate ? `${asset.blockchain.yieldRate}%` : 'N/A' },
              { label: 'Risk Level', value: riskLevel },
              { label: 'Min Investment', value: '$10,000' },
              { label: 'Property Type', value: asset.ipfs?.property_type || 'N/A' }
            ],
            actions: [
              { label: 'Invest Now', action: 'invest', primary: true },
              { label: 'Add to Watchlist', action: 'favorite', primary: false },
              { label: 'View Details', action: 'view', primary: false }
            ]
          }
        };
        
      case 'validator':
        return {
          id: asset.id || asset.blockchain?.tokenId,
          display: {
            title: baseTitle,
            description: baseDescription,
            status: asset.api?.status || (asset.blockchain?.isVerified ? 'verified' : 'pending'),
            metrics: [
              { label: 'Valuation', value: asset.blockchain?.valuation ? `$${asset.blockchain.valuation.toLocaleString()}` : 'N/A' },
              { label: 'Square Footage', value: asset.ipfs?.square_footage ? `${asset.ipfs.square_footage} sq ft` : 'N/A' },
              { label: 'Year Built', value: asset.ipfs?.year_built || 'N/A' },
              { label: 'Location', value: asset.ipfs?.address || 'N/A' }
            ],
            actions: [
              { label: 'Validate Asset', action: 'validate', primary: true },
              { label: 'Request Info', action: 'request_info', primary: false },
              { label: 'View Details', action: 'view', primary: false }
            ]
          }
        };
        
      case 'analyst':
        return {
          id: asset.id || asset.blockchain?.tokenId,
          display: {
            title: baseTitle,
            description: baseDescription,
            status: asset.api?.status || (asset.blockchain?.isVerified ? 'verified' : 'pending'),
            metrics: [
              { label: 'Risk Score', value: asset.aggregatedScore?.riskScore || 'Pending' },
              { label: 'Yield Score', value: asset.aggregatedScore?.yieldScore || 'Pending' },
              { label: 'Confidence', value: asset.aggregatedScore?.confidenceScore || 'N/A' },
              { label: 'Data Quality', value: asset.individualScores?.length >= 3 ? 'Good' : 'Insufficient' }
            ],
            actions: [
              { label: 'Analyze Asset', action: 'analyze', primary: true },
              { label: 'Create Model', action: 'create_model', primary: false },
              { label: 'View Details', action: 'view', primary: false }
            ]
          }
        };
        
      default:
        return {
          id: asset.id || asset.blockchain?.tokenId,
          display: {
            title: baseTitle,
            description: baseDescription,
            status: 'unknown',
            metrics: [],
            actions: [{ label: 'View Details', action: 'view', primary: true }]
          }
        };
    }
  };
  
  return { getPersonaView };
}
