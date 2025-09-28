import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  Building, 
  MapPin, 
  Calendar, 
  Shield, 
  CheckCircle,
  AlertTriangle,
  Eye,
  Download,
  Share,
  Edit
} from 'lucide-react';
import { useComprehensiveAssetData } from '../../hooks/useComprehensiveAssetData';
import { usePersonaAssetViews } from '../../hooks/usePersonaAssetViews';

interface UnifiedAssetDetailProps {
  assetId: number;
  persona: 'admin' | 'issuer' | 'investor' | 'validator' | 'analyst';
  onAction?: (action: string, data?: any) => void;
}

export const UnifiedAssetDetail: React.FC<UnifiedAssetDetailProps> = ({
  assetId,
  persona,
  onAction
}) => {
  const { loading, error, ...assetData } = useComprehensiveAssetData(assetId);
  const { getPersonaView } = usePersonaAssetViews();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-40 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !assetData.basicInfo) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load asset</h3>
          <p className="text-gray-500">{error || 'Asset not found'}</p>
        </CardContent>
      </Card>
    );
  }

  const personaView = getPersonaView(assetData, persona);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAction = (actionType: string, data?: any) => {
    if (onAction) {
      onAction(actionType, data);
    } else {
      console.log(`${actionType} action for asset ${assetId}`, data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {personaView.display.title}
          </h1>
          <div className="flex items-center gap-4 mb-4">
            <Badge className={getStatusColor(personaView.display.status)}>
              {personaView.display.status}
            </Badge>
            <div className="flex items-center gap-1 text-gray-500">
              <MapPin className="h-4 w-4" />
              <span>{assetData.basicInfo?.jurisdiction || 'Global'}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-500">
              <Calendar className="h-4 w-4" />
              <span>Created {new Date(assetData.basicInfo?.timestamp || Date.now()).toLocaleDateString()}</span>
            </div>
          </div>
          <p className="text-gray-600 max-w-2xl">
            {personaView.display.description}
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2">
          {personaView.display.actions?.map((action, index) => (
            <Button
              key={index}
              variant={action.primary ? "primary" : "outline"}
              onClick={() => handleAction(action.action, { assetId, action })}
            >
              {action.label}
            </Button>
          ))}
          <Button variant="ghost" size="sm">
            <Share className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Key Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {personaView.display.metrics.map((metric, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {metric.value}
                    </div>
                    <div className="text-sm text-gray-500">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Contract Data */}
          {assetData.basicInfo && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Blockchain Data
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Token ID:</span>
                    <span className="ml-2 font-mono">{assetData.basicInfo.assetId}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Owner:</span>
                    <span className="ml-2 font-mono text-xs">
                      {assetData.basicInfo.issuer?.slice(0, 6)}...{assetData.basicInfo.issuer?.slice(-4)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Valuation:</span>
                    <span className="ml-2 font-medium">
                      ${assetData.ipfsMetadata?.data?.marketCap?.toLocaleString() || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Yield Rate:</span>
                    <span className="ml-2 font-medium">
                      {assetData.aggregatedScore?.yieldScore || 'N/A'}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* IPFS Data */}
          {assetData.ipfsMetadata?.data && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Property Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Sector:</span>
                      <span className="ml-2 font-medium">{assetData.ipfsMetadata.data.sector || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Market Cap:</span>
                      <span className="ml-2 font-medium">${assetData.ipfsMetadata.data.marketCap?.toLocaleString() || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Type:</span>
                      <span className="ml-2 font-medium">N/A</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Asset Type:</span>
                      <span className="ml-2 font-medium">{assetData.basicInfo.assetType}</span>
                    </div>
                  </div>
                  {assetData.ipfsMetadata.data.description && (
                    <div>
                      <span className="text-gray-500 block mb-2">Description:</span>
                      <p className="text-gray-900">{assetData.ipfsMetadata.data.description}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => handleAction('view_documents')}
              >
                <Eye className="h-4 w-4 mr-2" />
                View Documents
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => handleAction('download_report')}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Report
              </Button>
              {persona === 'admin' && (
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => handleAction('edit_asset')}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Asset
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Status Info */}
          <Card>
            <CardHeader>
              <CardTitle>Status Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Status:</span>
                  <Badge className={getStatusColor(personaView.display.status)}>
                    {personaView.display.status}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Last Updated:</span>
                  <span>{new Date(assetData.basicInfo?.timestamp || Date.now()).toLocaleDateString()}</span>
                </div>
                {assetData.basicInfo?.isVerified && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Verified:</span>
                    <span>{new Date(assetData.basicInfo.timestamp).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Data Sources */}
          <Card>
            <CardHeader>
              <CardTitle>Data Sources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Smart Contract</span>
                </div>
                {assetData.ipfsMetadata && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>IPFS Metadata</span>
                  </div>
                )}
                {assetData.apiData && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>API Database</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
