import { useParams } from 'react-router-dom'
import { useInvestorAssetData } from '../../services/personaAssetDataService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs'
import { TrendingUp, Shield, DollarSign, Info, AlertTriangle, CheckCircle, PieChart } from 'lucide-react'

/**
 * Investor Asset Detail Page
 * Investment-focused view for potential and current investors
 */
export function InvestorAssetDetailPage() {
  const { assetId } = useParams<{ assetId: string }>()
  const { data, loading, error, refetch } = useInvestorAssetData(assetId ? parseInt(assetId) : undefined)

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading investment data...</div>
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        Error loading asset: {error}
        <Button onClick={refetch} className="ml-4">Retry</Button>
      </div>
    )
  }

  if (!data?.basicInfo) {
    return <div className="flex items-center justify-center h-64">Asset not found</div>
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-green-600'
      case 'Medium': return 'text-yellow-600'
      case 'High': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{data.ipfsMetadata?.data?.name || `Asset ${data.basicInfo.assetId}`}</h1>
          <p className="text-muted-foreground">{data.ipfsMetadata?.data?.description}</p>
          <div className="flex gap-2 mt-2">
            <Badge variant="neutral">{data.basicInfo.assetType}</Badge>
            <Badge variant="neutral">{data.basicInfo.jurisdiction}</Badge>
            {data.basicInfo.isVerified && (
              <Badge className="bg-green-100 text-green-800 border-green-300">
                <CheckCircle className="w-3 h-3 mr-1" />
                Verified
              </Badge>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Info className="w-4 h-4 mr-2" />
            Due Diligence Report
          </Button>
          <Button>
            <DollarSign className="w-4 h-4 mr-2" />
            Invest Now
          </Button>
        </div>
      </div>

      {/* Investment Summary */}
      <Card className="border-2 border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Investment Summary
          </CardTitle>
          <CardDescription>
            Key metrics for investment decision making
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className={`text-3xl font-bold ${getRiskColor(data.investment.riskLevel)}`}>
                {data.investment.riskLevel}
              </div>
              <div className="text-sm text-muted-foreground">Risk Level</div>
              <div className="text-xs text-muted-foreground mt-1">
                Score: {data.aggregatedScore?.riskScore || 'N/A'}/100
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {data.investment.expectedYield}/100
              </div>
              <div className="text-sm text-muted-foreground">Expected Yield</div>
              <div className="text-xs text-muted-foreground mt-1">Projected returns</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {data.investment.confidenceLevel}%
              </div>
              <div className="text-sm text-muted-foreground">Confidence</div>
              <div className="text-xs text-muted-foreground mt-1">
                {data.aggregatedScore?.scoreCount || 0} validators
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">
                {data.investment.suitabilityScore}/100
              </div>
              <div className="text-sm text-muted-foreground">Suitability</div>
              <div className="text-xs text-muted-foreground mt-1">Based on profile</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Investment Grade */}
      <Card>
        <CardHeader>
          <CardTitle>Investment Grade Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{data.investment.investmentGrade}</div>
              <div className="text-sm text-muted-foreground">
                Meets institutional investment criteria
              </div>
            </div>
            <div className="text-right">
              <Badge variant="success" className="text-green-700 border-green-300 px-4 py-2 text-lg">
                Recommended
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Due Diligence Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Due Diligence Checklist
          </CardTitle>
          <CardDescription>
            Verification status of key investment criteria
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Issuer Verified</span>
              {data.dueDiligence.verificationStatus.issuerVerified ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              )}
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Asset Verified</span>
              {data.dueDiligence.verificationStatus.assetVerified ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              )}
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Documentation Complete</span>
              {data.dueDiligence.verificationStatus.documentationComplete ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              )}
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Regulatory Compliance</span>
              {data.dueDiligence.verificationStatus.regulatoryCompliance ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Red Flags & Strengths */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Red Flags */}
        {data.dueDiligence.redFlags.length > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="w-5 h-5" />
                Investment Concerns
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.dueDiligence.redFlags.map((flag: string, index: number) => (
                  <div key={index} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{flag}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Strengths */}
        {data.dueDiligence.strengths.length > 0 && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <CheckCircle className="w-5 h-5" />
                Investment Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.dueDiligence.strengths.map((strength: string, index: number) => (
                  <div key={index} className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{strength}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Detailed Tabs */}
      <Tabs defaultValue="analysis" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="analysis">Risk Analysis</TabsTrigger>
          <TabsTrigger value="portfolio">Portfolio Fit</TabsTrigger>
          <TabsTrigger value="financials">Financials</TabsTrigger>
          <TabsTrigger value="market">Market Data</TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Validator Risk Analysis</CardTitle>
              <CardDescription>
                Professional assessment breakdown from {data.scores.length} validators
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.scores.length > 0 ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="text-sm font-medium">Risk Assessment Range</label>
                      <div className="text-lg">
                        {Math.min(...data.scores.map((s: any) => s.riskScore))} - {Math.max(...data.scores.map((s: any) => s.riskScore))} / 100
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Yield Assessment Range</label>
                      <div className="text-lg">
                        {Math.min(...data.scores.map((s: any) => s.yieldScore))} - {Math.max(...data.scores.map((s: any) => s.yieldScore))} / 100
                      </div>
                    </div>
                  </div>

                  {data.scores.map((score: any) => (
                    <div key={score.scoreId} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="font-medium">{score.validatorInfo.agentSpecialty}</div>
                          <div className="text-sm text-muted-foreground">
                            {score.validatorInfo.validatorType} Validator
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {score.timestamp.toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">Risk Assessment</label>
                          <div className="flex items-center gap-2">
                            <div className="text-xl font-bold text-red-600">{score.riskScore}/100</div>
                            <div className="h-2 bg-gray-200 rounded-full flex-1">
                              <div 
                                className="h-2 bg-red-600 rounded-full" 
                                style={{ width: `${score.riskScore}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium">Yield Potential</label>
                          <div className="flex items-center gap-2">
                            <div className="text-xl font-bold text-green-600">{score.yieldScore}/100</div>
                            <div className="h-2 bg-gray-200 rounded-full flex-1">
                              <div 
                                className="h-2 bg-green-600 rounded-full" 
                                style={{ width: `${score.yieldScore}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No validator assessments available yet
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="portfolio" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Portfolio Fit Analysis
              </CardTitle>
              <CardDescription>
                How this asset would fit in your investment portfolio
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="text-center py-8 text-muted-foreground">
                  <PieChart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <div>Connect your wallet to see personalized portfolio analysis</div>
                </div>
                
                <div className="border-t pt-6">
                  <h4 className="font-medium mb-4">General Portfolio Considerations</h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div>
                        <div className="font-medium">Asset Type: {data.basicInfo.assetType}</div>
                        <div className="text-sm text-muted-foreground">Real estate investment trust providing exposure to commercial real estate</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                      <div>
                        <div className="font-medium">Geographic Exposure: {data.basicInfo.jurisdiction}</div>
                        <div className="text-sm text-muted-foreground">Provides diversification for portfolios lacking US real estate exposure</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-yellow-600 rounded-full mt-2"></div>
                      <div>
                        <div className="font-medium">Risk Level: {data.investment.riskLevel}</div>
                        <div className="text-sm text-muted-foreground">Suitable for moderate risk tolerance investors</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Financial Information</CardTitle>
              <CardDescription>
                Token and financial details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.tokenInfo && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Token Name</label>
                      <div className="text-lg">{data.tokenInfo.name}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Token Symbol</label>
                      <div className="text-lg">{data.tokenInfo.symbol}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Total Supply</label>
                      <div className="text-lg">{data.tokenInfo.totalSupply}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Contract Address</label>
                      <div className="text-sm font-mono">{data.tokenInfo.address}</div>
                    </div>
                  </div>
                )}

                <div className="border-t pt-4">
                  <h4 className="font-medium mb-4">Asset Metadata</h4>
                  {data.ipfsMetadata?.success && data.ipfsMetadata.data ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(data.ipfsMetadata.data).map(([key, value]) => (
                        <div key={key}>
                          <label className="text-sm font-medium capitalize">
                            {key.replace(/([A-Z])/g, ' $1')}
                          </label>
                          <div className="text-sm">
                            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-muted-foreground">Metadata not available</div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="market" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Market Data</CardTitle>
              <CardDescription>
                Trading and liquidity information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <div>Market data integration coming soon</div>
                <div className="text-sm mt-2">Will include price history, volume, and liquidity metrics</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
