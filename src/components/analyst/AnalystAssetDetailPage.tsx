import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { UnifiedAssetDetail } from '../shared/UnifiedAssetDetail';

export const AnalystAssetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assetId = parseInt(id || '1', 10);

  const handleAction = (action: string, data?: any) => {
    console.log(`Analyst action: ${action}`, data);
    switch (action) {
      case 'analyze':
        console.log('Analyzing asset', assetId);
        break;
      case 'create_model':
        navigate(`/analyst/models/new?assetId=${assetId}`);
        break;
      default:
        console.log('Unhandled action:', action);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/analyst')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Analyst Dashboard
          </Button>
        </div>

        <UnifiedAssetDetail
          assetId={assetId}
          persona="analyst"
          onAction={handleAction}
        />
      </div>
    </div>
  );
};
