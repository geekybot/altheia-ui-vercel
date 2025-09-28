import { useParams } from 'react-router-dom'
import { useIssuerAssetData } from '../../services/personaAssetDataService'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Progress } from '../ui/Progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs'
import { TrendingUp, FileText, Users, Star, AlertCircle, CheckCircle } from 'lucide-react'

/**
 * Issuer Asset Detail Page
 * Performance-focused view for asset issuers
 */
export function IssuerAssetDetailPage() {
  const { assetId } = useParams<{ assetId: string }>()
  const { data, loading, error, refetch } = useIssuerAssetData(assetId ? parseInt(assetId) : undefined)

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading asset performance data...</div>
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

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{data.ipfsMetadata?.data?.name || `Asset ${data.basicInfo.assetId}`}</h1>
          <p className="text-muted-foreground">{data.ipfsMetadata?.data?.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <FileText className="w-4 h-4 mr-2" />
            Update Documentation
          </Button>
          <Button>
            <TrendingUp className="w-4 h-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </div>

      {/* Performance Overview */}
      {data.performance.overallScore && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              Asset Performance
            </CardTitle>
            <CardDescription>
              Your asset's current market scores and rating
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">
                  {data.performance.overallScore.risk}/100
                </div>
                <div className="text-sm text-muted-foreground">Risk Score</div>
                <div className="text-xs text-muted-foreground mt-1">Lower is better</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">
                  {data.performance.overallScore.yield}/100
                </div>
                <div className="text-sm text-muted-foreground">Yield Score</div>
                <div className="text-xs text-muted-foreground mt-1">Higher is better</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {data.performance.overallScore.confidence}%
                </div>
                <div className="text-sm text-muted-foreground">Confidence</div>
                <div className="text-xs text-muted-foreground mt-1">Based on {data.aggregatedScore?.scoreCount} validators</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">
                  {data.performance.overallScore.rating}
                </div>
                <div className="text-sm text-muted-foreground">Rating</div>
                <div className="text-xs text-muted-foreground mt-1">Investment Grade</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Validation Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Validation Progress
          </CardTitle>
          <CardDescription>
            Track validator scoring progress for your asset
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Validator Scores Received</span>
              <span>{data.performance.validationProgress.completed} of {data.performance.validationProgress.required} required</span>
            </div>
            <Progress value={data.performance.validationProgress.percentage} className="h-2" />
            
            {data.performance.validationProgress.percentage >= 100 ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm">Ready for aggregation</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-yellow-600">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">
                  Awaiting {data.performance.validationProgress.required - data.performance.validationProgress.completed} more validator scores
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Validator Feedback Summary */}
      {data.scores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Validator Feedback Summary</CardTitle>
            <CardDescription>
              Insights from validator assessments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm font-medium">Average Risk Assessment</label>
                <div className="text-2xl font-bold text-red-600">{data.feedback.averageRisk.toFixed(1)}/100</div>
                <div className="text-xs text-muted-foreground">
                  Consensus Level: {data.feedback.consensusLevel.toFixed(1)}%
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Average Yield Assessment</label>
                <div className="text-2xl font-bold text-green-600">{data.feedback.averageYield.toFixed(1)}/100</div>
                <div className="text-xs text-muted-foreground">
                  Based on {data.scores.length} validators
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Improvement Areas</label>
                <div className="space-y-1">
                  {data.feedback.improvementAreas.length > 0 ? (
                    data.feedback.improvementAreas.map((area: string, index: number) => (
                      <Badge key={index} variant="neutral" className="text-xs">
                        {area}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="success" className="text-green-700 border-green-300">
                      No major concerns
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {data.marketInsights.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
            <CardDescription>
              Actions to improve your asset's performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.marketInsights.recommendations.map((recommendation: string, index: number) => (
                <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">{recommendation}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Tabs */}
      <Tabs defaultValue="scores" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="scores">Validator Scores</TabsTrigger>
          <TabsTrigger value="documentation">Documentation</TabsTrigger>
          <TabsTrigger value="market">Market Data</TabsTrigger>
          <TabsTrigger value="history">Performance History</TabsTrigger>
        </TabsList>

        <TabsContent value="scores" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Individual Validator Assessments</CardTitle>
            </CardHeader>
            <CardContent>
              {data.scores.length > 0 ? (
                <div className="space-y-4">
                  {data.scores.map((score: any) => (
                    <div key={score.scoreId} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="font-medium">{score.validatorInfo.agentSpecialty}</div>
                          <div className="text-sm text-muted-foreground">
                            {score.validatorInfo.validatorType} • Stake: {score.validatorInfo.stakeAmount} ALT
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">
                            {score.timestamp.toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-red-600">Risk Assessment</label>
                          <div className="text-xl font-bold">{score.riskScore}/100</div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-green-600">Yield Assessment</label>
                          <div className="text-xl font-bold">{score.yieldScore}/100</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No validator assessments yet. Your asset is pending review.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documentation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Asset Documentation</CardTitle>
              <CardDescription>
                Your submitted documentation and metadata
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">IPFS Metadata</label>
                  <div className="text-sm text-muted-foreground">Hash: {data.basicInfo.ipfsMetadataHash}</div>
                  {data.ipfsMetadata?.success ? (
                    <Badge variant="success" className="text-green-700 border-green-300 mt-1">
                      Accessible
                    </Badge>
                  ) : (
                    <Badge variant="error" className="text-red-700 border-red-300 mt-1">
                      Inaccessible
                    </Badge>
                  )}
                </div>

                {data.ipfsMetadata?.success && data.ipfsMetadata.data && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {Object.entries(data.ipfsMetadata.data).map(([key, value]) => (
                      <div key={key}>
                        <label className="text-sm font-medium capitalize">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </label>
                        <div className="text-sm">{String(value)}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div>
                    <label className="text-sm font-medium">Asset Type</label>
                    <div className="text-lg">{data.basicInfo.assetType}</div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Jurisdiction</label>
                    <div className="text-lg">{data.basicInfo.jurisdiction}</div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Token Contract</label>
                    <div className="text-sm font-mono">{data.basicInfo.tokenAddress}</div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Verification Status</label>
                    <div>
                      <Badge variant={data.basicInfo.isVerified ? "primary" : "secondary"}>
                        {data.basicInfo.isVerified ? "Verified" : "Pending Review"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="market" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Market Position</CardTitle>
              <CardDescription>
                How your asset compares in the market
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center py-8 text-muted-foreground">
                  Market comparison data will be available once more assets are scored
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance History</CardTitle>
              <CardDescription>
                Track changes in your asset's scores over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.aggregationHistory.length > 0 ? (
                <div className="space-y-4">
                  {data.aggregationHistory.map((entry: any) => (
                    <div key={entry.scoreId} className="border rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <label className="text-sm font-medium">Risk</label>
                            <div className="text-lg font-bold text-red-600">{entry.riskScore}/100</div>
                          </div>
                          <div>
                            <label className="text-sm font-medium">Yield</label>
                            <div className="text-lg font-bold text-green-600">{entry.yieldScore}/100</div>
                          </div>
                          <div>
                            <label className="text-sm font-medium">Confidence</label>
                            <div className="text-lg font-bold text-blue-600">{entry.confidenceScore}</div>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {entry.timestamp.toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No performance history available yet
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
