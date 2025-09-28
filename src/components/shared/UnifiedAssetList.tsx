import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Eye, TrendingUp, Shield, CheckCircle, AlertTriangle, Building, DollarSign } from 'lucide-react';
import { useComprehensiveAssetData } from '../../hooks/useComprehensiveAssetData';
import { usePersonaAssetViews } from '../../hooks/usePersonaAssetViews';
import { useNavigate } from 'react-router-dom';

interface UnifiedAssetListProps {
  persona: 'admin' | 'issuer' | 'investor' | 'validator' | 'analyst';
  maxItems?: number;
  showHeader?: boolean;
  className?: string;
}

export const UnifiedAssetList: React.FC<UnifiedAssetListProps> = ({
  persona,
  maxItems = 10,
  showHeader = true,
  className = ''
}) => {
  const navigate = useNavigate();
  const { getPersonaView } = usePersonaAssetViews();
  
  // Get comprehensive data for both assets
  const asset1Data = useComprehensiveAssetData(1);
  const asset2Data = useComprehensiveAssetData(2);
  
  const loading = asset1Data.loading || asset2Data.loading;
  const error = null; // Error handling can be added later

  // Transform assets for the specific persona
  const personaAssets = React.useMemo(() => {
    const assets = [];
    
    if (asset1Data.basicInfo) {
      assets.push({
        id: 1,
        blockchain: asset1Data.basicInfo,
        ipfs: asset1Data.ipfsMetadata?.data,
        api: asset1Data.apiData,
        individualScores: asset1Data.individualScores,
        aggregatedScore: asset1Data.aggregatedScore
      });
    }
    
    if (asset2Data.basicInfo) {
      assets.push({
        id: 2,
        blockchain: asset2Data.basicInfo,
        ipfs: asset2Data.ipfsMetadata?.data,
        api: asset2Data.apiData,
        individualScores: asset2Data.individualScores,
        aggregatedScore: asset2Data.aggregatedScore
      });
    }
    
    return assets.slice(0, maxItems).map(asset => getPersonaView(asset, persona));
  }, [asset1Data, asset2Data, persona, maxItems, getPersonaView]);

  const getPersonaIcon = (persona: string) => {
    switch (persona) {
      case 'admin': return <Shield className="h-4 w-4" />;
      case 'issuer': return <Building className="h-4 w-4" />;
      case 'investor': return <DollarSign className="h-4 w-4" />;
      case 'validator': return <CheckCircle className="h-4 w-4" />;
      case 'analyst': return <TrendingUp className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  const getPersonaTitle = (persona: string) => {
    switch (persona) {
      case 'admin': return 'Asset Management';
      case 'issuer': return 'My Assets';
      case 'investor': return 'Investment Opportunities';
      case 'validator': return 'Assets to Validate';
      case 'analyst': return 'Asset Analytics';
      default: return 'Assets';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewAsset = (assetId: number) => {
    // Navigate to persona-specific asset detail page
    switch (persona) {
      case 'admin':
        navigate(`/admin/assets/${assetId}`);
        break;
      case 'issuer':
        navigate(`/issuer/assets/${assetId}`);
        break;
      case 'investor':
        navigate(`/investor/assets/${assetId}`);
        break;
      case 'validator':
        navigate(`/validator/assets/${assetId}`);
        break;
      case 'analyst':
        navigate(`/analyst/assets/${assetId}`);
        break;
      default:
        navigate(`/assets/${assetId}`);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getPersonaIcon(persona)}
              {getPersonaTitle(persona)}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        {showHeader && (
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getPersonaIcon(persona)}
              {getPersonaTitle(persona)}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-4 w-4" />
            <span>Failed to load assets</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      {showHeader && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getPersonaIcon(persona)}
            {getPersonaTitle(persona)}
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>
        {personaAssets.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            No assets available
          </div>
        ) : (
          <div className="space-y-3">
            {personaAssets.map((asset) => (
              <div
                key={asset.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-medium text-gray-900">
                        {asset.display.title}
                      </h3>
                      <Badge className={getStatusColor(asset.display.status)}>
                        {asset.display.status}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3">
                      {asset.display.description}
                    </p>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {asset.display.metrics.map((metric, index) => (
                        <div key={index}>
                          <span className="text-gray-500">{metric.label}:</span>
                          <span className="ml-1 font-medium">{metric.value}</span>
                        </div>
                      ))}
                    </div>

                    {asset.display.actions && asset.display.actions.length > 0 && (
                      <div className="flex gap-2 mt-3">
                        {asset.display.actions.map((action, index) => (
                          <Button
                            key={index}
                            size="sm"
                            variant={action.primary ? "primary" : "outline"}
                            onClick={() => {
                              if (action.action === 'view') {
                                handleViewAsset(asset.id);
                              } else {
                                // Handle other actions
                                console.log(`${action.action} for asset ${asset.id}`);
                              }
                            }}
                          >
                            {action.label}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleViewAsset(asset.id)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
