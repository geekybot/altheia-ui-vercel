import React from 'react'
import { useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { useAdminAssetView } from '../../hooks/usePersonaAssetViews'
import { Progress } from '../ui/Progress'

export const AdminAssetDetailPageQuick: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const assetId = id ? parseInt(id) : undefined
  const data = useAdminAssetView(assetId)

  if (!data) {
    return <div className="p-6">Loading asset data...</div>
  }

  const { basicInfo, aggregatedScore, individualScores, ipfsMetadata, adminMetrics } = data

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{ipfsMetadata?.data?.name || `Asset ${basicInfo?.assetId}`}</h1>
          <p className="text-muted-foreground">{ipfsMetadata?.data?.description}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={basicInfo?.isVerified ? 'primary' : 'secondary'}>
            {basicInfo?.isVerified ? 'Verified' : 'Unverified'}
          </Badge>
          <Badge variant={adminMetrics?.readyForVerification ? 'primary' : 'neutral'}>
            {adminMetrics?.readyForVerification ? 'Ready for Verification' : 'Pending Validation'}
          </Badge>
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Admin Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button variant={basicInfo?.isVerified ? 'outline' : 'primary'}>
              {basicInfo?.isVerified ? 'Revoke Verification' : 'Verify Asset'}
            </Button>
            <Button variant="outline">Trigger Aggregation</Button>
            <Button variant="outline">Review Details</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span>Validation Progress</span>
                <span>{individualScores.length}/4 validators</span>
              </div>
              <Progress value={(individualScores.length / 4) * 100} className="mt-1" />
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Aggregation Status</div>
                <div className="font-medium">
                  {adminMetrics?.hasAggregatedScore ? 'Completed' : 'Pending'}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">IPFS Metadata</div>
                <div className="font-medium">{adminMetrics?.ipfsStatus === 'available' ? 'Available' : 'Missing'}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scoring Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Scoring Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {aggregatedScore ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Risk Score</span>
                  <span className="font-mono">{aggregatedScore.riskScore}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Yield Score</span>
                  <span className="font-mono">{aggregatedScore.yieldScore}/100</span>
                </div>
                <div className="flex justify-between">
                  <span>Confidence</span>
                  <span className="font-mono">{aggregatedScore.confidenceScore}/10000</span>
                </div>
                <div className="flex justify-between">
                  <span>Validator Count</span>
                  <span className="font-mono">{aggregatedScore.scoreCount}</span>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                No aggregated score available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Individual Scores */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Individual Validator Scores</CardTitle>
          </CardHeader>
          <CardContent>
            {individualScores.length > 0 ? (
              <div className="space-y-3">
                {individualScores.map((score: any, index: number) => (
                  <div key={score.scoreId} className="border rounded p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium">Validator {index + 1}</div>
                        <div className="text-sm text-muted-foreground">
                          {score.validator.slice(0, 10)}...{score.validator.slice(-8)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm">Risk: {score.riskScore}/100</div>
                        <div className="text-sm">Yield: {score.yieldScore}/100</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                No individual scores yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
