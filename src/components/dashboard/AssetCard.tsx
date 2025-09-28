import React from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Asset } from '../../types';
import { formatPercentage, getRiskGradeColor, getStatusColor } from '../../utils/mockData';
import { useNavigate } from 'react-router-dom';

interface AssetCardProps {
  asset: Asset;
  showActions?: boolean;
}

export const AssetCard: React.FC<AssetCardProps> = ({ asset, showActions = true }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/assets/${asset.id}`);
  };

  return (
    <Card 
      variant="default" 
      className="h-full flex flex-col"
      hoverEffect
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <Badge 
              variant="neutral"
              className={getStatusColor(asset.status)}
            >
              {asset.status.charAt(0).toUpperCase() + asset.status.slice(1)}
            </Badge>
            <CardTitle className="mt-2 line-clamp-1">{asset.name}</CardTitle>
          </div>
          {asset.riskScore && (
            <Badge 
              variant="success" 
              size="lg"
              className={`text-lg font-bold ${getRiskGradeColor(asset.riskScore.grade)}`}
            >
              {asset.riskScore.grade}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-sm text-dark-500">Asset Type</p>
            <p className="font-medium">
              {asset.assetType.split('-').map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
              ).join(' ')}
            </p>
          </div>
          <div>
            <p className="text-sm text-dark-500">Jurisdiction</p>
            <p className="font-medium">{asset.jurisdiction}</p>
          </div>
          <div>
            <p className="text-sm text-dark-500">Yield Rate</p>
            <p className="font-medium text-accent-600">
              {formatPercentage(asset.yieldRate)}
            </p>
          </div>
          <div>
            <p className="text-sm text-dark-500">Maturity</p>
            <p className="font-medium">{asset.maturity}</p>
          </div>
        </div>
        
        <div className="flex items-center text-sm">
          <FileText className="h-4 w-4 text-dark-400 mr-1" />
          <span className="text-dark-500">
            {asset.documents.length} document{asset.documents.length !== 1 ? 's' : ''}
          </span>
        </div>
      </CardContent>
      
      {showActions && (
        <CardFooter>
          <Button 
            variant="secondary" 
            fullWidth
            rightIcon={<ArrowUpRight className="h-4 w-4" />}
            onClick={handleViewDetails}
          >
            View Details
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};