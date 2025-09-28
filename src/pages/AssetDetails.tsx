import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Shield, 
  BarChart4, 
  Calendar, 
  Map, 
  DollarSign,
  ChevronLeft,
  ExternalLink,
  Clock,
  History,
  ChevronDown,
  ChevronUp,
  Building,
  Link2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ValidatorScoringModal } from '../components/validator/ValidatorScoringModal';
import { TransactionConfirmation, useTransactionState, TransactionToastContainer } from '../components/shared/TransactionConfirmation';
import { useAppStore } from '../store';
import { Asset } from '../types';
import { RiskYieldChart } from '../components/charts/RiskYieldChart';
import { useComprehensiveAssetData } from '../hooks/useComprehensiveAssetData';
import { useAltheiaValidatorScoring } from '../hooks/contracts/useAltheiaValidatorScoring';
import { getValidatorInfo } from '../constants/aiValidators';
import { formatTokenAmountWithSymbol } from '../utils/formatters';
import { log } from 'console';

export const AssetDetails: React.FC = () => {
  const { assetId } = useParams<{ assetId: string }>();
  const navigate = useNavigate();
  const { assets, user } = useAppStore();
  const [asset, setAsset] = useState<Asset | undefined>();
  const [showFullRiskBreakdown, setShowFullRiskBreakdown] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'validators' | 'metrics' | 'documents' | 'transactions'>('overview');
  const [isValidatorModalOpen, setIsValidatorModalOpen] = useState(false);
  
  // Transaction state for toast notifications
  const txState = useTransactionState();
  
  // Get live blockchain data for assets 1 and 2
  const assetIdNum = assetId ? parseInt(assetId) : undefined;
  const liveAssetData = useComprehensiveAssetData(assetIdNum === 1 || assetIdNum === 2 ? assetIdNum : undefined);
  
  // Validator scoring functionality
  const {
    useHasSubmitted,
    submitScore,
    submitScoreToAPI,
    generateJustificationHash,
    isSubmitting,
    submitError,
    hash,
    isPending
  } = useAltheiaValidatorScoring();
  
  const hasSubmittedQuery = useHasSubmitted(assetIdNum || 0);
  console.log("==================>>>>>>>>");
  console.log("==================>>>>>>>>, hasSubmittedQuery", hasSubmittedQuery);
  const hasAlreadySubmitted = hasSubmittedQuery.data || false;
  
  // Debug logs
  console.log('🔍 [AssetDetails] Debug Info:', {
    assetId,
    assetIdNum,
    userRole: user?.role,
    userAddress: user?.address,
    hasSubmittedQuery: {
      data: hasSubmittedQuery.data,
      isLoading: hasSubmittedQuery.isLoading,
      error: hasSubmittedQuery.error
    },
    hasAlreadySubmitted,
    liveAssetDataLoading: liveAssetData.loading,
    individualScoresCount: liveAssetData.individualScores?.length || 0
  });
  
  // VALIDATOR BUTTON STATE DEBUG
  console.log('🎯 [AssetDetails] VALIDATOR BUTTON STATE DEBUG:', {
    '=== BUTTON LOGIC ===': '---',
    userIsValidator: user?.role === 'validator',
    assetIdExists: !!assetIdNum,
    hasSubmittedQueryData: hasSubmittedQuery.data,
    hasSubmittedQueryLoading: hasSubmittedQuery.isLoading,
    hasAlreadySubmitted: hasAlreadySubmitted,
    
    '=== BUTTON APPEARANCE ===': '---',
    buttonVariant: hasAlreadySubmitted ? "secondary" : "primary",
    buttonDisabled: hasAlreadySubmitted || hasSubmittedQuery.isLoading,
    buttonClickable: !hasAlreadySubmitted && !hasSubmittedQuery.isLoading,
    buttonText: hasSubmittedQuery.isLoading 
      ? 'Checking...'
      : hasAlreadySubmitted 
        ? 'Score Submitted' 
        : 'Validate Asset',
        
    '=== EXPECTED BEHAVIOR ===': '---',
    shouldShowButton: user?.role === 'validator' && !!assetIdNum,
    shouldBeClickable: !hasAlreadySubmitted && !hasSubmittedQuery.isLoading,
    shouldOpenModal: !hasAlreadySubmitted
  });
  
  useEffect(() => {
    if (assetId) {
      // For assets 1 and 2, create asset from live blockchain data
      if ((assetId === '1' || assetId === '2') && !liveAssetData.loading && liveAssetData.basicInfo) {
        const blockchainAsset: Asset = {
          id: assetId,
          name: liveAssetData.ipfsMetadata?.data?.name || `Asset ${assetId}`,
          tokenAddress: liveAssetData.basicInfo.tokenAddress,
          assetType: liveAssetData.basicInfo.assetType as any,
          jurisdiction: liveAssetData.basicInfo.jurisdiction,
          maturity: assetId === '1' ? '2025-12-31' : '2026-06-30',
          yieldRate: liveAssetData.aggregatedScore?.yieldScore || 0,
          backing: liveAssetData.ipfsMetadata?.data?.description?.substring(0, 200) + '...' || 'Real Estate Investment Trust',
          documents: [],
          status: liveAssetData.basicInfo.isVerified ? 'verified' : 'pending' as any,
          issuerId: liveAssetData.basicInfo.issuer,
          createdAt: liveAssetData.basicInfo.timestamp,
          updatedAt: liveAssetData.basicInfo.timestamp,
          riskScore: liveAssetData.aggregatedScore ? {
            id: `risk-${assetId}`,
            assetId: assetId,
            modelId: 'blockchain-model',
            grade: liveAssetData.aggregatedScore.riskScore > 80 ? 'A' : 
                   liveAssetData.aggregatedScore.riskScore > 60 ? 'B' : 'C' as any,
            score: liveAssetData.aggregatedScore.riskScore,
            breakdown: {
              yieldScore: liveAssetData.aggregatedScore.yieldScore,
              volatilityScore: Math.max(0, 100 - liveAssetData.aggregatedScore.riskScore),
              jurisdictionScore: 90, // High for US jurisdiction
              backingScore: 85 // High for real estate backing
            },
            createdAt: liveAssetData.aggregatedScore.timestamp,
            analystId: 'blockchain-system'
          } : undefined
        };
        setAsset(blockchainAsset);
      } else {
        // Fallback to dummy data for other asset IDs (though we're removing them)
        const foundAsset = assets.find(a => a.id === assetId);
        setAsset(foundAsset);
      }
    }
  }, [assetId, assets, liveAssetData]);
  
  // Console log comprehensive asset data
  useEffect(() => {
    if (!liveAssetData.loading && liveAssetData.basicInfo && (assetId === '1' || assetId === '2')) {
      console.log(`🔍 COMPREHENSIVE ASSET ${assetId} DETAIL PAGE DATA:`);
      console.log('==========================================');
      console.log('Basic Info:', liveAssetData.basicInfo);
      console.log('Issuer Info:', liveAssetData.issuerInfo);
      console.log('Token Info:', liveAssetData.tokenInfo);
      console.log('Individual Validator Scores:', liveAssetData.individualScores);
      console.log('Aggregated Score:', liveAssetData.aggregatedScore);
      console.log('IPFS Metadata:', liveAssetData.ipfsMetadata);
      console.log('Aggregation Status:', liveAssetData.aggregationStatus);
      console.log('API Data:', liveAssetData.apiData);
      console.log('==========================================');
    }
  }, [liveAssetData, assetId]);
  
  // Handler for validator score submission
  const handleValidatorScoreSubmit = async (scores: {
    riskScore: number;
    yieldScore: number;
  }) => {
    console.log('🎯 [Score Submit] Starting submission:', { assetIdNum, scores });
    
    if (!assetIdNum) {
      throw new Error('Invalid asset ID');
    }

    try {
      // Show pending state
      txState.setPending();
      
      // Generate justification hash
      const justificationHash = generateJustificationHash();
      console.log('🔗 [Score Submit] Generated justification hash:', justificationHash);
      
      // Submit to blockchain first - this will trigger MetaMask
      console.log('🎯 [Score Submit] Initiating blockchain submission...');
      const result = await submitScore(assetIdNum, scores);
      console.log('⛓️ [Score Submit] Blockchain submission initiated:', result);
      
      // At this point, MetaMask should open for user to confirm
      // We need to wait for the transaction hash to be available
      console.log('⏳ [Score Submit] Waiting for transaction confirmation...');
      
      // We'll show a pending state and let the user know to confirm in MetaMask
      txState.setPending('Transaction initiated - please confirm in MetaMask');
      
      // The transaction hash will be available in the 'hash' state from the hook
      // For now, we'll set up a simple timeout to check for the hash
      const checkForHash = () => {
        if (hash) {
          console.log('✅ [Score Submit] Transaction hash received:', hash);
          
          // Now submit to API
          submitScoreToAPI(assetIdNum, {
            ...scores,
            justificationHash
          }, hash)
            .then(() => {
              console.log('✅ [Score Submit] API submission successful');
              txState.setSuccess(hash);
              setIsValidatorModalOpen(false);
              
              // Auto-reset and refresh after success
              setTimeout(() => {
                hasSubmittedQuery.refetch();
                window.location.reload();
              }, 2000);
            })
            .catch((apiError) => {
              console.error('❌ [Score Submit] API submission failed:', apiError);
              txState.setError(`Blockchain succeeded but API failed: ${apiError.message}`);
            });
        } else if (isPending) {
          // Still pending, check again soon
          setTimeout(checkForHash, 1000);
        } else {
          // Not pending anymore but no hash - might be an error
          if (submitError) {
            throw new Error(submitError);
          }
        }
      };
      
      // Start checking for hash
      setTimeout(checkForHash, 1000);
      
    } catch (error: any) {
      console.error('❌ [Score Submit] Error:', error);
      txState.setError(error.message || 'Failed to submit score');
      
      // Auto-reset error state after some time
      setTimeout(() => {
        txState.reset();
      }, 5000);
    }
  };
  
  if (!asset) {
    if (liveAssetData.loading && (assetId === '1' || assetId === '2')) {
      return (
        <Layout>
          <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl font-bold text-dark-900 mb-4">Loading Asset Data...</h1>
            <p className="text-gray-600">Fetching live data from blockchain and IPFS...</p>
          </div>
        </Layout>
      );
    }
    
    return (
      <Layout>
        <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-dark-900 mb-4">Asset Not Found</h1>
          <p className="text-gray-600 mb-4">
            {(assetId === '1' || assetId === '2') 
              ? 'Unable to load blockchain data for this asset.'
              : 'This asset does not exist. Only assets 1 and 2 are available.'
            }
          </p>
          <Button onClick={() => navigate('/assets')}>Return to Assets</Button>
        </div>
      </Layout>
    );
  }
  
  // Find similar assets based on asset type and jurisdiction
  const similarAssets = assets.filter(a => 
    a.id !== asset.id && 
    (a.assetType === asset.assetType || a.jurisdiction === asset.jurisdiction) &&
    a.status === 'scored'
  ).slice(0, 3);
  
  const getRiskGradeColor = (grade: string) => {
    const firstChar = grade.charAt(0);
    switch (firstChar) {
      case 'A': return 'text-success-600 bg-success-100';
      case 'B': return 'text-warning-600 bg-warning-100';
      case 'C': return 'text-error-600 bg-error-100';
      case 'D': return 'text-error-700 bg-error-200';
      default: return 'text-dark-600 bg-dark-100';
    }
  };
  
  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            leftIcon={<ChevronLeft className="h-4 w-4" />}
            onClick={() => navigate(-1)}
          >
            Back
          </Button>
        </div>
        
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h1 className="text-2xl font-bold text-dark-900">{asset.name}</h1>
                {asset.riskScore && (
                  <Badge 
                    className={`${getRiskGradeColor(asset.riskScore.grade)}`}
                  >
                    {asset.riskScore.grade}
                  </Badge>
                )}
                <Badge variant="neutral" className="text-dark-500">
                  {asset.assetType.split('-').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1)
                  ).join(' ')}
                </Badge>
              </div>
              <p className="mt-1 text-dark-500 flex items-center gap-1">
                <FileText className="h-4 w-4" />
                Token ID: <span className="font-mono text-xs bg-dark-100 px-2 py-1 rounded">{asset.tokenAddress.substring(0, 10)}...{asset.tokenAddress.substring(asset.tokenAddress.length - 8)}</span>
              </p>
            </div>
            
            <div className="flex gap-2">
              {user?.role === 'validator' && assetIdNum && (
                <>
                  <Button
                    variant={hasAlreadySubmitted ? "secondary" : "primary"}
                    onClick={() => hasAlreadySubmitted ? undefined : setIsValidatorModalOpen(true)}
                    disabled={hasAlreadySubmitted || hasSubmittedQuery.isLoading}
                    leftIcon={<Shield className="h-4 w-4" />}
                  >
                    {hasSubmittedQuery.isLoading 
                      ? 'Checking...'
                      : hasAlreadySubmitted 
                        ? 'Score Submitted' 
                        : 'Validate Asset'
                    }
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      console.log('🔄 Manual refresh triggered');
                      hasSubmittedQuery.refetch();
                      window.location.reload();
                    }}
                    leftIcon={<RefreshCw className="h-4 w-4" />}
                  >
                    Refresh
                  </Button>
                </>
              )}
              {user?.role === 'analyst' && asset.status === 'verified' && !asset.riskScore && (
                <Button
                  variant="primary"
                  onClick={() => navigate('/submit')}
                >
                  Score Asset
                </Button>
              )}
              <Button
                variant="secondary"
                leftIcon={<ExternalLink className="h-4 w-4" />}
                onClick={() => window.open(`https://etherscan.io/address/${asset.tokenAddress}`, '_blank')}
              >
                View on Explorer
              </Button>
            </div>
          </div>
          
          <div className="mt-4 flex items-center gap-6 text-sm">
            <div className="flex items-center gap-1 text-dark-500">
              <Clock className="h-4 w-4" />
              Created: {new Date(asset.createdAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1 text-dark-500">
              <Map className="h-4 w-4" />
              {asset.jurisdiction}
            </div>
            <div className="flex items-center gap-1 text-dark-500">
              <Shield className="h-4 w-4" />
              Status: <Badge className="ml-1" variant={asset.status === 'scored' ? 'success' : asset.status === 'verified' ? 'primary' : 'neutral'}>
                {asset.status.charAt(0).toUpperCase() + asset.status.slice(1)}
              </Badge>
            </div>
          </div>
        </div>
        
        <div className="mb-6">
          <div className="flex border-b border-dark-200">
            <button 
              className={`px-4 py-2 font-medium text-sm border-b-2 ${activeTab === 'overview' ? 'border-primary-500 text-primary-600' : 'border-transparent text-dark-500'}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`px-4 py-2 font-medium text-sm border-b-2 ${activeTab === 'validators' ? 'border-primary-500 text-primary-600' : 'border-transparent text-dark-500'}`}
              onClick={() => setActiveTab('validators')}
            >
              Validators
            </button>
            <button 
              className={`px-4 py-2 font-medium text-sm border-b-2 ${activeTab === 'metrics' ? 'border-primary-500 text-primary-600' : 'border-transparent text-dark-500'}`}
              onClick={() => setActiveTab('metrics')}
            >
              Metrics & Performance
            </button>
            <button 
              className={`px-4 py-2 font-medium text-sm border-b-2 ${activeTab === 'documents' ? 'border-primary-500 text-primary-600' : 'border-transparent text-dark-500'}`}
              onClick={() => setActiveTab('documents')}
            >
              Documents
            </button>
            <button 
              className={`px-4 py-2 font-medium text-sm border-b-2 ${activeTab === 'transactions' ? 'border-primary-500 text-primary-600' : 'border-transparent text-dark-500'}`}
              onClick={() => setActiveTab('transactions')}
            >
              Transactions
            </button>
          </div>
        </div>
        
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Risk Score Summary</CardTitle>
              </CardHeader>
              <CardContent>
                {asset.riskScore ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-dark-500">Risk Grade</p>
                        <p className="text-xl font-semibold">{asset.riskScore.grade}</p>
                      </div>
                      <div>
                        <p className="text-dark-500">Overall Score</p>
                        <p className="text-xl font-semibold">{asset.riskScore.score.toFixed(1)}/100</p>
                      </div>
                      <div>
                        <p className="text-dark-500">Model Used</p>
                        <p className="text-xl font-semibold">RiskModel-v1</p>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-semibold">Risk Factor Breakdown</h4>
                        <button 
                          className="text-primary-600 text-sm flex items-center gap-1"
                          onClick={() => setShowFullRiskBreakdown(prev => !prev)}
                        >
                          {showFullRiskBreakdown ? (
                            <>
                              <span>Collapse</span>
                              <ChevronUp className="h-4 w-4" />
                            </>
                          ) : (
                            <>
                              <span>Expand</span>
                              <ChevronDown className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-dark-500">Yield</p>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{asset.riskScore.breakdown.yieldScore.toFixed(1)}/10</p>
                            <div className="w-full h-2 bg-dark-100 rounded-full overflow-hidden">
                              <div 
                                className="bg-success-500 h-full" 
                                style={{ width: `${asset.riskScore.breakdown.yieldScore * 10}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <p className="text-dark-500">Volatility</p>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{asset.riskScore.breakdown.volatilityScore.toFixed(1)}/10</p>
                            <div className="w-full h-2 bg-dark-100 rounded-full overflow-hidden">
                              <div 
                                className="bg-warning-500 h-full" 
                                style={{ width: `${asset.riskScore.breakdown.volatilityScore * 10}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <p className="text-dark-500">Jurisdiction</p>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{asset.riskScore.breakdown.jurisdictionScore.toFixed(1)}/10</p>
                            <div className="w-full h-2 bg-dark-100 rounded-full overflow-hidden">
                              <div 
                                className="bg-primary-500 h-full" 
                                style={{ width: `${asset.riskScore.breakdown.jurisdictionScore * 10}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        <div>
                          <p className="text-dark-500">Backing</p>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{asset.riskScore.breakdown.backingScore.toFixed(1)}/10</p>
                            <div className="w-full h-2 bg-dark-100 rounded-full overflow-hidden">
                              <div 
                                className="bg-accent-500 h-full" 
                                style={{ width: `${asset.riskScore.breakdown.backingScore * 10}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {showFullRiskBreakdown && (
                        <div className="mt-4 p-4 bg-dark-50 rounded-md">
                          <h4 className="font-semibold mb-3">Detailed Risk Analysis</h4>
                          <div className="space-y-4">
                            <div>
                              <h5 className="font-medium">Yield Analysis</h5>
                              <p className="text-dark-600 text-sm">
                                This asset provides a {asset.yieldRate.toFixed(2)}% yield rate which is 
                                {asset.yieldRate > 5 ? ' above' : ' below'} average for its risk category. 
                                The expected yield stability is {asset.riskScore.breakdown.yieldScore > 7 ? 'high' : 'moderate'}.
                              </p>
                            </div>
                            
                            <div>
                              <h5 className="font-medium">Volatility Assessment</h5>
                              <p className="text-dark-600 text-sm">
                                Historical volatility measurements indicate 
                                {asset.riskScore.breakdown.volatilityScore > 7 ? ' low' : ' moderate'} risk of price fluctuation.
                                Market correlation factors have been incorporated into this score.
                              </p>
                            </div>
                            
                            <div>
                              <h5 className="font-medium">Jurisdiction Evaluation</h5>
                              <p className="text-dark-600 text-sm">
                                {asset.jurisdiction} has a 
                                {asset.riskScore.breakdown.jurisdictionScore > 7 ? ' strong' : ' moderate'} regulatory framework 
                                for this asset class. Legal enforceability and compliance requirements have been assessed.
                              </p>
                            </div>
                            
                            <div>
                              <h5 className="font-medium">Backing Security</h5>
                              <p className="text-dark-600 text-sm">
                                The asset is backed by {asset.backing}, which provides 
                                {asset.riskScore.breakdown.backingScore > 7 ? ' strong' : ' adequate'} security. 
                                Collateralization ratio and quality factors were considered in this evaluation.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-dark-500">This asset has not been scored yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Live Blockchain Data Cards - Only for assets 1 and 2 */}
            {(assetId === '1' || assetId === '2') && !liveAssetData.loading && liveAssetData.basicInfo && (
              <>
                {/* Blockchain & IPFS Data Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Link2 className="h-5 w-5 text-accent-500 mr-2" />
                      Blockchain & IPFS Data
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Basic Asset Info */}
                      <div>
                        <h4 className="font-semibold mb-3 flex items-center">
                          <Building className="h-4 w-4 mr-2" />
                          Asset Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-dark-500 text-sm">Asset ID</p>
                            <p className="font-mono text-sm">{liveAssetData.basicInfo.assetId}</p>
                          </div>
                          <div>
                            <p className="text-dark-500 text-sm">Asset Type</p>
                            <p className="font-semibold">{liveAssetData.basicInfo.assetType}</p>
                          </div>
                          <div>
                            <p className="text-dark-500 text-sm">Jurisdiction</p>
                            <p className="font-semibold">{liveAssetData.basicInfo.jurisdiction}</p>
                          </div>
                          <div>
                            <p className="text-dark-500 text-sm">Verification Status</p>
                            <Badge variant={liveAssetData.basicInfo.isVerified ? 'success' : 'warning'}>
                              {liveAssetData.basicInfo.isVerified ? 'Verified' : 'Pending'}
                            </Badge>
                          </div>
                          <div>
                            <p className="text-dark-500 text-sm">Created</p>
                            <p className="text-sm">{new Date(liveAssetData.basicInfo.timestamp).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-dark-500 text-sm">Latest Score ID</p>
                            <p className="font-mono text-sm">{liveAssetData.basicInfo.latestScoreId}</p>
                          </div>
                        </div>
                      </div>

                      {/* Token Information */}
                      {liveAssetData.tokenInfo && (
                        <div className="border-t border-dark-200 pt-4">
                          <h4 className="font-semibold mb-3">Token Contract Details</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2">
                              <p className="text-dark-500 text-sm">Contract Address</p>
                              <div className="flex items-center gap-2">
                                <p className="font-mono text-sm bg-dark-100 px-2 py-1 rounded">{liveAssetData.tokenInfo.address}</p>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  rightIcon={<ExternalLink className="h-3 w-3" />}
                                  onClick={() => liveAssetData.tokenInfo && window.open(`https://etherscan.io/address/${liveAssetData.tokenInfo.address}`, '_blank')}
                                >
                                  View on Etherscan
                                </Button>
                              </div>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Token Name</p>
                              <p className="font-semibold">{liveAssetData.tokenInfo.name}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Symbol</p>
                              <p className="font-semibold">{liveAssetData.tokenInfo.symbol}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Decimals</p>
                              <p className="font-mono">{liveAssetData.tokenInfo.decimals}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Total Supply</p>
                              <p className="font-mono text-xs">{liveAssetData.tokenInfo.totalSupply}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* IPFS Metadata */}
                      {liveAssetData.ipfsMetadata && (
                        <div className="border-t border-dark-200 pt-4">
                          <h4 className="font-semibold mb-3">IPFS Metadata</h4>
                          {liveAssetData.ipfsMetadata.success && liveAssetData.ipfsMetadata.data ? (
                            <div className="space-y-3">
                              <div>
                                <p className="text-dark-500 text-sm">Company Name</p>
                                <p className="font-semibold">{liveAssetData.ipfsMetadata.data.name}</p>
                              </div>
                              <div>
                                <p className="text-dark-500 text-sm">Description</p>
                                <p className="text-sm text-dark-600">{liveAssetData.ipfsMetadata.data.description}</p>
                              </div>
                              {liveAssetData.ipfsMetadata.data.sector && (
                                <div>
                                  <p className="text-dark-500 text-sm">Sector</p>
                                  <Badge variant="neutral">{liveAssetData.ipfsMetadata.data.sector}</Badge>
                                </div>
                              )}
                              {liveAssetData.ipfsMetadata.data.marketCap && (
                                <div>
                                  <p className="text-dark-500 text-sm">Market Cap</p>
                                  <p className="font-semibold">${(liveAssetData.ipfsMetadata.data.marketCap / 1000000000).toFixed(1)}B</p>
                                </div>
                              )}
                              <div>
                                <p className="text-dark-500 text-sm">IPFS Hash</p>
                                <div className="flex items-center gap-2">
                                  <p className="font-mono text-xs bg-dark-100 px-2 py-1 rounded">{liveAssetData.basicInfo.ipfsMetadataHash}</p>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    rightIcon={<ExternalLink className="h-3 w-3" />}
                                    onClick={() => liveAssetData.basicInfo && window.open(`https://gateway.pinata.cloud/ipfs/${liveAssetData.basicInfo.ipfsMetadataHash}`, '_blank')}
                                  >
                                    View on IPFS
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-error-50 border border-error-200 rounded-lg p-3">
                              <p className="text-error-700 text-sm">Failed to load IPFS metadata: {liveAssetData.ipfsMetadata.error}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Issuer Information */}
                      {liveAssetData.issuerInfo && (
                        <div className="border-t border-dark-200 pt-4">
                          <h4 className="font-semibold mb-3">Issuer Information</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="col-span-2">
                              <p className="text-dark-500 text-sm">Wallet Address</p>
                              <p className="font-mono text-sm bg-dark-100 px-2 py-1 rounded">{liveAssetData.issuerInfo.walletAddress}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Company Name</p>
                              <p className="font-semibold">{liveAssetData.issuerInfo.companyName}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Jurisdiction</p>
                              <p className="font-semibold">{liveAssetData.issuerInfo.jurisdiction}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Verification Status</p>
                              <Badge variant={liveAssetData.issuerInfo.isVerified ? 'success' : 'warning'}>
                                {liveAssetData.issuerInfo.isVerified ? 'Verified' : 'Pending'}
                              </Badge>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Registration Date</p>
                              <p className="text-sm">{new Date(liveAssetData.issuerInfo.registrationTime).toLocaleDateString()}</p>
                            </div>
                            {liveAssetData.issuerInfo.website && (
                              <div className="col-span-2">
                                <p className="text-dark-500 text-sm">Website</p>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  rightIcon={<ExternalLink className="h-3 w-3" />}
                                  onClick={() => liveAssetData.issuerInfo?.website && window.open(liveAssetData.issuerInfo.website, '_blank')}
                                >
                                  {liveAssetData.issuerInfo.website}
                                </Button>
                              </div>
                            )}
                            <div>
                              <p className="text-dark-500 text-sm">Submitted Assets</p>
                              <p className="font-semibold">{liveAssetData.issuerInfo.submittedAssets.length} assets</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
            
            {asset.metrics && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart4 className="h-5 w-5 text-primary-500 mr-2" />
                    Validator Data Feed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-dark-500">Annualized Yield</p>
                        <p className="text-xl font-semibold text-success-600">{asset.metrics.annualizedYield.toFixed(2)}%</p>
                        <p className="text-dark-400 text-xs mt-1">vs Expected: {asset.yieldRate.toFixed(2)}%</p>
                      </div>
                      <div>
                        <p className="text-dark-500">Drawdown %</p>
                        <p className="text-xl font-semibold text-warning-600">{asset.metrics.drawdownPercentage.toFixed(2)}%</p>
                        <p className="text-dark-400 text-xs mt-1">Last 30 days</p>
                      </div>
                      <div>
                        <p className="text-dark-500">Volatility</p>
                        <p className="text-xl font-semibold text-error-600">{asset.metrics.volatility.toFixed(2)}</p>
                        <p className="text-dark-400 text-xs mt-1">Standard deviation</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center justify-between border-t border-dark-200 pt-4 gap-3">
                      <div className="flex items-center">
                        <Shield className="h-4 w-4 text-success-500 mr-2" />
                        <span className="text-dark-500">Validated by:</span>
                        <span className="font-medium ml-1">Validator #{asset.validatorId?.substring(0, 8)}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 text-dark-400 mr-2" />
                        <span className="text-dark-500">
                          {new Date(asset.metrics.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="bg-dark-50 p-3 rounded-md mt-2">
                      <h4 className="font-medium mb-2">Data Quality Assessment</h4>
                      <div className="grid grid-cols-2 gap-2 mb-2">
                        <div>
                          <p className="text-dark-500 text-sm">Data Points</p>
                          <p className="font-medium">365</p>
                        </div>
                        <div>
                          <p className="text-dark-500 text-sm">Collection Period</p>
                          <p className="font-medium">12 months</p>
                        </div>
                        <div>
                          <p className="text-dark-500 text-sm">Last Update</p>
                          <p className="font-medium">{new Date(asset.metrics.updatedAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-dark-500 text-sm">Confidence Level</p>
                          <p className="font-medium text-success-600">High</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <Card>
              <CardHeader>
                <CardTitle>Asset Yield Performance</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <RiskYieldChart assets={[asset]} />
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Asset Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Enhanced details using API data */}
                  {(assetId === '1' || assetId === '2') && liveAssetData.apiData ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-start">
                          <Building className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                          <div>
                            <p className="text-dark-500">Company Name</p>
                            <p className="font-medium">{liveAssetData.apiData.name}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <FileText className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                          <div>
                            <p className="text-dark-500">Asset Type</p>
                            <p className="font-medium">{liveAssetData.apiData.asset_type}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <Map className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                          <div>
                            <p className="text-dark-500">Jurisdiction</p>
                            <p className="font-medium">{liveAssetData.apiData.jurisdiction}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <DollarSign className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                          <div>
                            <p className="text-dark-500">Price per Token</p>
                            <p className="font-medium">${liveAssetData.apiData.price_per_token}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <Shield className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                          <div>
                            <p className="text-dark-500">Regulatory Status</p>
                            <Badge variant={liveAssetData.apiData.regulatory_status === 'compliant' ? 'success' : 'warning'}>
                              {liveAssetData.apiData.regulatory_status}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <BarChart4 className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                          <div>
                            <p className="text-dark-500">Total Value</p>
                            <p className="font-medium">${parseInt(liveAssetData.apiData.total_value).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-6 pt-4 border-t border-dark-200">
                        <h4 className="font-medium mb-3">Description</h4>
                        <p className="text-dark-600 text-sm leading-relaxed">{liveAssetData.apiData.description}</p>
                      </div>
                      
                      {/* Issuer Information */}
                      {liveAssetData.apiData.issuer && (
                        <div className="mt-6 pt-4 border-t border-dark-200">
                          <h4 className="font-medium mb-3">Issuer Information</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-dark-500 text-sm">Business Name</p>
                              <p className="font-medium">{liveAssetData.apiData.issuer.business_name}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Business Type</p>
                              <p className="font-medium">{liveAssetData.apiData.issuer.business_type}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Issuer Address</p>
                              <p className="font-mono text-xs bg-dark-100 px-2 py-1 rounded">{liveAssetData.apiData.issuer.id}</p>
                            </div>
                            <div>
                              <p className="text-dark-500 text-sm">Jurisdiction</p>
                              <p className="font-medium">{liveAssetData.apiData.issuer.jurisdiction}</p>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Blockchain Information */}
                      <div className="mt-6 pt-4 border-t border-dark-200">
                        <h4 className="font-medium mb-3">Blockchain Information</h4>
                        <div className="grid grid-cols-1 gap-4">
                          <div>
                            <p className="text-dark-500 text-sm">Token Address</p>
                            <div className="flex items-center gap-2">
                              <p className="font-mono text-xs bg-dark-100 px-2 py-1 rounded">{asset.tokenAddress}</p>
                              <Button
                                variant="ghost"
                                size="sm"
                                rightIcon={<ExternalLink className="h-3 w-3" />}
                                onClick={() => window.open(`https://etherscan.io/address/${asset.tokenAddress}`, '_blank')}
                              >
                                View on Etherscan
                              </Button>
                            </div>
                          </div>
                          {liveAssetData.apiData.blockchain_tx_hash && (
                            <div>
                              <p className="text-dark-500 text-sm">Creation Transaction</p>
                              <div className="flex items-center gap-2">
                                <p className="font-mono text-xs bg-dark-100 px-2 py-1 rounded">{liveAssetData.apiData.blockchain_tx_hash}</p>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  rightIcon={<ExternalLink className="h-3 w-3" />}
                                  onClick={() => window.open(`https://etherscan.io/tx/${liveAssetData.apiData.blockchain_tx_hash}`, '_blank')}
                                >
                                  View Transaction
                                </Button>
                              </div>
                            </div>
                          )}
                          <div>
                            <p className="text-dark-500 text-sm">Total Supply</p>
                            <p className="font-mono text-xs">{liveAssetData.apiData.total_supply} tokens</p>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Fallback to basic asset details */
                    <>
                      <div className="flex items-start">
                        <FileText className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                        <div>
                          <p className="text-dark-500">Token Address</p>
                          <p className="font-medium break-all">{asset.tokenAddress}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start">
                        <Map className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                        <div>
                          <p className="text-dark-500">Jurisdiction</p>
                          <p className="font-medium">{asset.jurisdiction}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start">
                        <Calendar className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                        <div>
                          <p className="text-dark-500">Maturity</p>
                          <p className="font-medium">{asset.maturity}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start">
                        <DollarSign className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                        <div>
                          <p className="text-dark-500">Expected Yield Rate</p>
                          <p className="font-medium">{asset.yieldRate.toFixed(2)}%</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start">
                        <Shield className="h-5 w-5 text-dark-400 mr-3 mt-0.5" />
                        <div>
                          <p className="text-dark-500">Backing</p>
                          <p className="font-medium">{asset.backing}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Documents</span>
                  <Badge variant="neutral">
                    {(assetId === '1' || assetId === '2') && liveAssetData.apiData?.documents 
                      ? liveAssetData.apiData.documents.length 
                      : asset.documents.length
                    } Document{((assetId === '1' || assetId === '2') && liveAssetData.apiData?.documents 
                      ? liveAssetData.apiData.documents.length 
                      : asset.documents.length) !== 1 ? 's' : ''}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Enhanced documents from API */}
                {(assetId === '1' || assetId === '2') && liveAssetData.apiData?.documents ? (
                  <div className="grid grid-cols-1 gap-4">
                    {liveAssetData.apiData.documents.map((doc: any, index: number) => (
                      <div 
                        key={doc.ipfs_hash || index} 
                        className="border rounded-md p-4 hover:border-primary-300 transition-colors"
                      >
                        <div className="flex items-start">
                          <div className="p-2 bg-dark-100 rounded-md mr-3">
                            <FileText className="h-6 w-6 text-primary-500" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="font-medium text-dark-800">{doc.file_name}</p>
                              <Badge className="text-xs">
                                {doc.file_type}
                              </Badge>
                            </div>
                            <p className="text-xs text-dark-500 mt-1">
                              Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                            </p>
                            <div className="mt-3 flex items-center gap-3">
                              <Button
                                variant="ghost"
                                size="sm"
                                rightIcon={<ExternalLink className="h-3 w-3" />}
                                onClick={() => window.open(`https://gateway.pinata.cloud/ipfs/${doc.ipfs_hash}`, '_blank')}
                              >
                                View on IPFS
                              </Button>
                              <span className="text-xs text-dark-400 font-mono">{doc.ipfs_hash.substring(0, 12)}...</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : asset.documents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {asset.documents.map(doc => (
                      <div 
                        key={doc.id} 
                        className="border rounded-md p-4 hover:border-primary-300 transition-colors"
                      >
                        <div className="flex items-start">
                          <div className="p-2 bg-dark-100 rounded-md mr-3">
                            <FileText className="h-6 w-6 text-primary-500" />
                          </div>
                          <div>
                            <div className="flex items-center">
                              <p className="font-medium text-dark-800">{doc.name}</p>
                            </div>
                            <div className="flex items-center mt-1">
                              <Badge className="mr-2 text-xs">
                                {doc.type}
                              </Badge>
                              <p className="text-xs text-dark-500">
                                {new Date(doc.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="mt-2">
                              <a 
                                href={doc.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary-500 hover:text-primary-600 text-sm flex items-center"
                              >
                                View document
                                <ExternalLink className="h-3 w-3 ml-1" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-dark-500">No documents available.</p>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Link2 className="h-5 w-5 text-primary-500 mr-2" />
                  Related Assets
                </CardTitle>
              </CardHeader>
              <CardContent>
                {similarAssets.length > 0 ? (
                  <ul className="space-y-3">
                    {similarAssets.map(similarAsset => (
                      <li 
                        key={similarAsset.id}
                        className="p-3 bg-dark-50 hover:bg-dark-100 rounded-md cursor-pointer"
                        onClick={() => navigate(`/assets/${similarAsset.id}`)}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{similarAsset.name}</p>
                            <p className="text-dark-500 text-sm">
                              {similarAsset.assetType.split('-').map(word => 
                                word.charAt(0).toUpperCase() + word.slice(1)
                              ).join(' ')}
                            </p>
                          </div>
                          {similarAsset.riskScore && (
                            <Badge className={getRiskGradeColor(similarAsset.riskScore.grade)}>
                              {similarAsset.riskScore.grade}
                            </Badge>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-dark-500">No related assets found.</p>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building className="h-5 w-5 text-primary-500 mr-2" />
                  Issuer Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-dark-500">Issuer ID</p>
                    <p className="font-medium">{asset.issuerId.substring(0, 8)}...{asset.issuerId.substring(asset.issuerId.length - 4)}</p>
                  </div>
                  <div>
                    <p className="text-dark-500">Reputation Score</p>
                    <div className="flex items-center">
                      <span className="font-semibold mr-2">4.8/5.0</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map(star => (
                          <svg key={star} xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ${star <= 4 ? 'text-yellow-500' : 'text-dark-200'}`} viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-dark-500">Previous Issuances</p>
                    <p className="font-medium">12 assets</p>
                  </div>
                  <div className="pt-2">
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      fullWidth
                      className="text-sm"
                    >
                      View Issuer Profile
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        )}
        
        {activeTab === 'validators' && (
          <div className="grid grid-cols-1 gap-6">
            {/* Blockchain Validator Scores */}
            {(assetId === '1' || assetId === '2') && !liveAssetData.loading && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Shield className="h-5 w-5 text-primary-500 mr-2" />
                      Blockchain Validator Scores ({liveAssetData.individualScores?.length || 0} Scores)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {liveAssetData.individualScores && liveAssetData.individualScores.length > 0 ? (
                        liveAssetData.individualScores.map((score) => {
                          const validatorInfo = getValidatorInfo(score.validator || '');
                          return (
                          <div key={`score-${score.scoreId}-${score.validator || 'unknown'}`} className="border border-dark-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant={validatorInfo.type === 'AI' ? 'accent' : 'secondary'} 
                                  className={`text-xs ${validatorInfo.type === 'AI' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' : ''}`}
                                >
                                  {validatorInfo.type === 'AI' ? validatorInfo.displayName : (score.validatorInfo?.agentSpecialty || 'STANDARD').replace(/_/g, ' ')}
                                </Badge>
                                <Badge variant="neutral" className="text-xs">
                                  {validatorInfo.type}
                                </Badge>
                                <span className="text-sm text-dark-500">
                                  Score #{score.scoreId || 'N/A'}
                                </span>
                              </div>
                              <div className="text-xs text-dark-500">
                                {score.timestamp ? new Date(score.timestamp).toLocaleDateString() : 'Unknown date'}
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 mb-3">
                              <div>
                                <p className="text-dark-500 text-sm">Risk Score</p>
                                <div className="flex items-center gap-2">
                                  <span className="text-lg font-semibold">{score.riskScore || 0}/100</span>
                                  <div className="flex-1 h-2 bg-dark-100 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full ${
                                        (score.riskScore || 0) > 80 ? 'bg-success-500' : 
                                        (score.riskScore || 0) > 60 ? 'bg-warning-500' : 'bg-error-500'
                                      }`}
                                      style={{ width: `${Math.min(score.riskScore || 0, 100)}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </div>
                              <div>
                                <p className="text-dark-500 text-sm">Yield Score</p>
                                <div className="flex items-center gap-2">
                                  <span className="text-lg font-semibold">{score.yieldScore || 0}/10</span>
                                  <div className="flex-1 h-2 bg-dark-100 rounded-full overflow-hidden">
                                    <div 
                                      className="bg-blue-500 h-full"
                                      style={{ width: `${Math.min((score.yieldScore || 0) * 10, 100)}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="mt-3 text-xs text-dark-500">
                              <div className="flex items-center gap-4 flex-wrap">
                                <span>
                                  Validator: {validatorInfo.type === 'AI' 
                                    ? validatorInfo.displayName 
                                    : score.validator ? `${score.validator.substring(0, 8)}...${score.validator.substring(score.validator.length - 6)}` : 'Unknown'
                                  }
                                </span>
                                <span>Stake: {formatTokenAmountWithSymbol(score.validatorInfo?.stakeAmount || '0', 'ALT', 18, 2)}</span>
                                <span className={`px-2 py-1 rounded text-xs ${
                                  score.validatorInfo?.isActive ? 'bg-success-100 text-success-600' : 'bg-error-100 text-error-600'
                                }`}>
                                  {score.validatorInfo?.isActive ? 'Active' : 'Inactive'}
                                </span>
                                <span className={`px-2 py-1 rounded text-xs ${
                                  validatorInfo.type === 'AI' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
                                }`}>
                                  {validatorInfo.type === 'AI' ? 'AI Agent' : 'Standard Validator'}
                                </span>
                              </div>
                              {score.justificationHash && (
                                <div className="mt-2">
                                  <span>Justification: {score.justificationHash.substring(0, 20)}...</span>
                                </div>
                              )}
                              {validatorInfo.type === 'AI' && (
                                <div className="mt-2">
                                  <span className="text-purple-600">Full Address: {score.validator}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                        })
                      ) : (
                        <div className="text-center py-8">
                          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No Blockchain Scores Available</h3>
                          <p className="text-gray-500">
                            {liveAssetData.loading ? 'Loading validator scores from blockchain...' : 'No validator scores found from blockchain contracts.'}
                          </p>
                        </div>
                      )}
                      
                      {/* Aggregated Score Section */}
                      {liveAssetData.aggregatedScore && (
                        <div className="border-t border-dark-200 pt-4">
                          <div className="bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-200 rounded-lg p-6">
                            <h4 className="font-semibold text-primary-900 mb-4 flex items-center">
                              <BarChart4 className="h-5 w-5 mr-2" />
                              Final Aggregated Score
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                              <div className="text-center">
                                <p className="text-primary-700 text-sm mb-1">Risk Score</p>
                                <p className="text-3xl font-bold text-primary-900">{liveAssetData.aggregatedScore.riskScore}</p>
                                <p className="text-xs text-primary-600">out of 100</p>
                              </div>
                              <div className="text-center">
                                <p className="text-primary-700 text-sm mb-1">Yield Score</p>
                                <p className="text-3xl font-bold text-primary-900">{liveAssetData.aggregatedScore.yieldScore}</p>
                                <p className="text-xs text-primary-600">out of 10</p>
                              </div>
                              <div className="text-center">
                                <p className="text-primary-700 text-sm mb-1">Confidence</p>
                                <p className="text-3xl font-bold text-primary-900">{liveAssetData.aggregatedScore.confidenceScore}</p>
                                <p className="text-xs text-primary-600">consensus score</p>
                              </div>
                              <div className="text-center">
                                <p className="text-primary-700 text-sm mb-1">Validators</p>
                                <p className="text-3xl font-bold text-primary-900">{liveAssetData.aggregatedScore.scoreCount}</p>
                                <p className="text-xs text-primary-600">participated</p>
                              </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-primary-200">
                              <p className="text-primary-600 text-sm">
                                Final aggregation completed on {new Date(liveAssetData.aggregatedScore.timestamp).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Aggregation Status */}
                      {!liveAssetData.aggregatedScore && liveAssetData.aggregationStatus && (
                        <div className="border-t border-dark-200 pt-4">
                          <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
                            <h4 className="font-semibold text-warning-900 mb-2 flex items-center">
                              <Clock className="h-5 w-5 mr-2" />
                              Aggregation Status
                            </h4>
                            <p className="text-warning-700 mb-3">
                              {liveAssetData.aggregationStatus.isReady 
                                ? `Ready for aggregation (${liveAssetData.individualScores?.length || 0}/${liveAssetData.aggregationStatus.minimumScoresRequired} scores collected)`
                                : `Collecting scores (${liveAssetData.individualScores?.length || 0}/${liveAssetData.aggregationStatus.minimumScoresRequired} required)`
                              }
                            </p>
                            <div className="w-full bg-warning-200 rounded-full h-2">
                              <div 
                                className="bg-warning-500 h-2 rounded-full transition-all duration-300"
                                style={{ 
                                  width: `${Math.min(((liveAssetData.individualScores?.length || 0) / liveAssetData.aggregationStatus.minimumScoresRequired) * 100, 100)}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}
        
        {activeTab === 'metrics' && (
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                {asset.metrics ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="bg-dark-50 p-4 rounded-md">
                        <p className="text-dark-500 text-sm">Annualized Yield</p>
                        <p className="text-2xl font-semibold text-success-600">{asset.metrics.annualizedYield.toFixed(2)}%</p>
                        <p className="text-dark-500 text-sm mt-1">vs Expected: {asset.yieldRate.toFixed(2)}%</p>
                      </div>
                      <div className="bg-dark-50 p-4 rounded-md">
                        <p className="text-dark-500 text-sm">Maximum Drawdown</p>
                        <p className="text-2xl font-semibold text-warning-600">{asset.metrics.drawdownPercentage.toFixed(2)}%</p>
                        <p className="text-dark-500 text-sm mt-1">Last 30 days</p>
                      </div>
                      <div className="bg-dark-50 p-4 rounded-md">
                        <p className="text-dark-500 text-sm">Volatility</p>
                        <p className="text-2xl font-semibold text-error-600">{asset.metrics.volatility.toFixed(2)}</p>
                        <p className="text-dark-500 text-sm mt-1">Standard deviation</p>
                      </div>
                      <div className="bg-dark-50 p-4 rounded-md">
                        <p className="text-dark-500 text-sm">Sharpe Ratio</p>
                        <p className="text-2xl font-semibold text-primary-600">1.85</p>
                        <p className="text-dark-500 text-sm mt-1">Risk-adjusted return</p>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-dark-700 mb-3">Historical Performance</h3>
                      <div className="h-80 bg-dark-50 rounded-md flex items-center justify-center">
                        <p className="text-dark-500">Historical performance chart will be displayed here.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <AlertCircle className="h-10 w-10 text-warning-500 mx-auto mb-2" />
                    <p className="text-dark-500">No metrics available for this asset yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
        
        {activeTab === 'documents' && (
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Asset Documents</span>
                  <Badge variant="neutral">{asset.documents.length} Document{asset.documents.length !== 1 ? 's' : ''}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {asset.documents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {asset.documents.map(doc => (
                      <div 
                        key={doc.id} 
                        className="border rounded-md p-4 hover:border-primary-300 transition-colors"
                      >
                        <div className="flex items-start">
                          <div className="p-2 bg-dark-100 rounded-md mr-3">
                            <FileText className="h-6 w-6 text-primary-500" />
                          </div>
                          <div>
                            <div className="flex items-center">
                              <p className="font-medium text-dark-800">{doc.name}</p>
                            </div>
                            <div className="flex items-center mt-1">
                              <Badge className="mr-2 text-xs">
                                {doc.type}
                              </Badge>
                              <p className="text-xs text-dark-500">
                                {new Date(doc.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="mt-2">
                              <a 
                                href={doc.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-primary-500 hover:text-primary-600 text-sm flex items-center"
                              >
                                View document
                                <ExternalLink className="h-3 w-3 ml-1" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-dark-500">No documents available for this asset.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
        
        {activeTab === 'transactions' && (
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <History className="h-5 w-5 text-primary-500 mr-2" />
                  Transaction History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-dark-200">
                    <thead>
                      <tr>
                        <th className="px-3 py-3 text-left text-xs font-medium text-dark-500 uppercase">Date</th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-dark-500 uppercase">Type</th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-dark-500 uppercase">From</th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-dark-500 uppercase">To</th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-dark-500 uppercase">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-200">
                      {[
                        { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), type: 'Transfer', amount: 1000, from: '0x3a2...8f9c', to: '0x9b1...4d2e' },
                        { date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), type: 'Issuance', amount: 5000, from: 'Issuer', to: '0x3a2...8f9c' },
                        { date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), type: 'Validation', amount: 0, from: 'System', to: 'Validator' }
                      ].map((tx, index) => (
                        <tr key={index}>
                          <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-dark-900">
                            {tx.date.toLocaleDateString()}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm">
                            <Badge variant={
                              tx.type === 'Transfer' ? 'primary' : 
                              tx.type === 'Issuance' ? 'success' : 
                              'neutral'
                            }>
                              {tx.type}
                            </Badge>
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-dark-700">{tx.from}</td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-dark-700">{tx.to}</td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-dark-700">
                            {tx.amount > 0 ? tx.amount.toLocaleString() : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      
      {/* Validator Scoring Modal */}
      {user?.role === 'validator' && asset && assetIdNum && (
        <ValidatorScoringModal
          isOpen={isValidatorModalOpen}
          onClose={() => setIsValidatorModalOpen(false)}
          assetId={assetIdNum}
          assetName={asset.name}
          onSubmitScore={handleValidatorScoreSubmit}
          isSubmitting={isSubmitting}
          submitError={submitError}
          justificationHash={generateJustificationHash()}
        />
      )}

      {/* Transaction Toast Container */}
      <TransactionToastContainer>
        {!txState.isIdle && (
          <TransactionConfirmation
            txHash={txState.txHash}
            status={txState.status as 'pending' | 'success' | 'error'}
            title={
              txState.isPending ? 'Submitting Validator Score...' :
              txState.isSuccess ? 'Score Submitted Successfully!' :
              'Score Submission Failed'
            }
            description={
              txState.isPending ? 'Your validator score is being recorded on the blockchain' :
              txState.isSuccess ? 'Your score has been recorded and will contribute to the final asset assessment' :
              'There was an error submitting your validator score'
            }
            errorMessage={txState.error}
            onClose={txState.reset}
            onRetry={() => {
              txState.reset();
              setIsValidatorModalOpen(true);
            }}
            autoClose={txState.isSuccess}
            autoCloseDelay={3000}
          />
        )}
      </TransactionToastContainer>
    </Layout>
  );
};
