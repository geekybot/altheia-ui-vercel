import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { UnifiedAssetDetail } from '../shared/UnifiedAssetDetail';

export const AdminAssetDetailPageQuick: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assetId = parseInt(id || '1', 10);

  const handleAction = (action: string, data?: any) => {
    console.log(`Admin action: ${action}`, data);
    // Handle admin-specific actions here
    switch (action) {
      case 'approve':
        console.log('Approving asset', assetId);
        break;
      case 'reject':
        console.log('Rejecting asset', assetId);
        break;
      case 'edit_asset':
        navigate(`/admin/assets/${assetId}/edit`);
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
            onClick={() => navigate('/admin')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Admin Dashboard
          </Button>
        </div>

        <UnifiedAssetDetail
          assetId={assetId}
          persona="admin"
          onAction={handleAction}
        />
      </div>
    </div>
  );
};
