import { useParams } from 'react-router-dom'
import { useAdminAssetData } from '../../services/personaAssetDataService'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs'
import { Shield, FileText, Users, TrendingUp } from 'lucide-react'

/**
 * Admin Asset Detail Page
 * Comprehensive view with all contract data and admin controls
 */
export function AdminAssetDetailPage() {
  const { assetId } = useParams<{ assetId: string }>()
  const { data, loading, error, refetch } = useAdminAssetData(assetId ? parseInt(assetId) : undefined)

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading comprehensive asset data...</div>
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        Error loading asset: {error}
        <Button onClick={refetch} className="ml-4">Retry</Button>
      </div>
    )
  }

  if (!data) {
    return <div className="flex items-center justify-center h-64">Asset not found</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Asset #{data.basicInfo?.assetId || 'N/A'}</h1>
            <p className="text-gray-600 mt-2">Admin overview of asset data</p>
          </div>
          <div className="flex space-x-4">
            <Button onClick={() => window.open(`/api/export/asset/${assetId}`, '_blank')}>
              Export Report
            </Button>
            <Button onClick={refetch}>
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-gray-600">Verification</p>
                <Badge variant="neutral">
                  {data.basicInfo?.isVerified ? 'Verified' : 'Pending'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-gray-600">Validators</p>
                <Badge variant="neutral">
                  {data.scores?.length || 0} Active
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm text-gray-600">Avg Score</p>
                <Badge variant="neutral">
                  {data.aggregatedScore && typeof data.aggregatedScore === 'object' ? data.aggregatedScore.riskScore : 'N/A'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-indigo-500" />
              <div>
                <p className="text-sm text-gray-600">Asset Type</p>
                <Badge variant="neutral">
                  {data.basicInfo?.assetType || 'N/A'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="scores">Validation Scores</TabsTrigger>
          <TabsTrigger value="issuer">Issuer Details</TabsTrigger>
          <TabsTrigger value="admin">Admin Actions</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Basic Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Asset ID</p>
                    <p className="text-lg">{data.basicInfo?.assetId || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <Badge variant={data.basicInfo?.isVerified ? "primary" : "secondary"}>
                      {data.basicInfo?.isVerified ? 'Verified' : 'Unverified'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Asset Type</p>
                    <p>{data.basicInfo?.assetType || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Jurisdiction</p>
                    <p>{data.basicInfo?.jurisdiction || 'N/A'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Issuer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Issuer Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Wallet Address</p>
                    <p className="font-mono text-sm bg-gray-100 p-2 rounded">{data.issuerInfo?.walletAddress || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Verification Status</p>
                    <Badge variant={data.issuerInfo?.isVerified ? "primary" : "secondary"}>
                      {data.issuerInfo?.isVerified ? 'Verified Issuer' : 'Unverified Issuer'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Jurisdiction</p>
                    <p>{data.issuerInfo?.jurisdiction || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assets Submitted</p>
                    <p>{data.issuerInfo?.submittedAssets?.length || 0} assets</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Validation Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Validation Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.scores?.map((score: any) => (
                  <div key={score.validator} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Validator</span>
                      <Badge variant="neutral" className="text-xs">
                        {score.validator.slice(0, 8)}...
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Risk Score</span>
                        <span className="font-semibold">{score.riskScore}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Date</span>
                        <span className="text-sm">{new Date(score.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scores Tab */}
        <TabsContent value="scores" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Validation Scores</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {data.scores?.map((score: any) => (
                  <div key={score.validator} className="border-b pb-6 last:border-b-0">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold">Validator: {score.validator.slice(0, 16)}...</h3>
                        <p className="text-sm text-gray-600">Submitted: {new Date(score.timestamp).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{score.riskScore}</div>
                        <div className="text-sm text-gray-600">Risk Score</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-gray-50 rounded">
                        <div className="text-lg font-semibold">{score.riskScore}</div>
                        <div className="text-xs text-gray-600">Risk Score</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded">
                        <div className="text-lg font-semibold">{score.yieldScore || 'N/A'}</div>
                        <div className="text-xs text-gray-600">Yield Score</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Issuer Tab */}
        <TabsContent value="issuer">
          <Card>
            <CardHeader>
              <CardTitle>Complete Issuer Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Wallet Address</p>
                  <p className="font-mono text-sm bg-gray-100 p-2 rounded">{data.issuerInfo?.walletAddress || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Verification Status</p>
                  <Badge variant={data.issuerInfo?.isVerified ? "primary" : "secondary"}>
                    {data.issuerInfo?.isVerified ? 'Verified' : 'Unverified'}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Jurisdiction</p>
                  <p>{data.issuerInfo?.jurisdiction || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Admin Actions Tab */}
        <TabsContent value="admin">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Administrative Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-4">Asset Management</h3>
                  <div className="space-y-3">
                    <Button className="w-full justify-start">
                      Verify Asset
                    </Button>
                    <Button className="w-full justify-start">
                      Flag for Review
                    </Button>
                    <Button className="w-full justify-start">
                      Generate Report
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Data Management</h3>
                  <div className="space-y-3">
                    <Button className="w-full justify-start">
                      Recalculate Scores
                    </Button>
                    <Button className="w-full justify-start">
                      Contact Issuer
                    </Button>
                    <Button className="w-full justify-start">
                      Update Permissions
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AdminAssetDetailPage