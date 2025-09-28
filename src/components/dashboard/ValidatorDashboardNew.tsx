import React from 'react';
import { ClipboardCheck, Clock, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store';
import { Asset } from '../../types';
import { useProfile } from '../../hooks/api/useProfile';
import { UnifiedAssetList } from '../shared/UnifiedAssetList';

export const ValidatorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { assets } = useAppStore();
  const { profile, refreshProfile } = useProfile();
  
  // Check if validator verification is pending
  const isVerificationPending = profile && !profile.is_verified && profile.verification_status === 'pending';
  
  // If verification is pending, show the verification pending component
  if (isVerificationPending) {
    return (
      <ValidatorVerificationPending 
        validatorStatus={profile} 
        onRefresh={refreshProfile}
      />
    );
  }
  
  // Filter assets that need validation (pending)
  const pendingAssets = assets.filter(asset => asset.status === 'pending');
  
  const handleValidateAsset = (asset: Asset) => {
    navigate(`/validator/validate/${asset.id}`);
  };

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Validator Dashboard</h1>
          <p className="mt-1 text-dark-500">
            Review and validate submitted assets for the protocol
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-500 text-sm">Pending Validation</p>
                <p className="text-3xl font-bold text-dark-900">{pendingAssets.length}</p>
              </div>
              <Clock className="h-10 w-10 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-500 text-sm">Validated This Week</p>
                <p className="text-3xl font-bold text-dark-900">12</p>
              </div>
              <ClipboardCheck className="h-10 w-10 text-success-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-500 text-sm">Success Rate</p>
                <p className="text-3xl font-bold text-dark-900">94%</p>
              </div>
              <ClipboardCheck className="h-10 w-10 text-primary-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assets to Validate */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-dark-900">Assets Pending Validation</h2>
          <Button
            variant="link"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/validator/assets')}
          >
            View All
          </Button>
        </div>
        
        {/* Assets to Validate */}
        <UnifiedAssetList 
          persona="validator" 
          maxItems={8} 
          showHeader={false}
        />
      </div>
      
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-dark-900">Recently Validated</h2>
          <Button
            variant="link"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/assets?filter=verified')}
          >
            View All
          </Button>
        </div>
        
        {/* Recently Validated Assets */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Recently validated assets will be shown here</p>
        </div>
      </div>
    </div>
  );
};

// Component for validator verification pending state
interface ValidatorVerificationPendingProps {
  validatorStatus: any;
  onRefresh: () => Promise<void>;
}

const ValidatorVerificationPending: React.FC<ValidatorVerificationPendingProps> = ({ 
  validatorStatus, 
  onRefresh 
}) => {
  return (
    <div className="py-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <Clock className="h-16 w-16 text-orange-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Validator Account Active</h1>
        <p className="text-lg text-gray-600">
          Your account is registered and pending verification for validator features.
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <div className="space-y-6">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5 mr-3" />
                <div>
                  <h3 className="font-medium text-orange-900">Verification Pending</h3>
                  <p className="text-sm text-orange-700 mt-1">
                    Our compliance team is reviewing your credentials and stake. This typically takes 1-3 business days.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Registration Details:</h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Professional Title</span>
                  <span className="font-medium">{validatorStatus?.registration_data?.professional_title || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Organization</span>
                  <span className="font-medium">{validatorStatus?.registration_data?.organization || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Registration Date</span>
                  <span className="font-medium">
                    {validatorStatus?.registration_data?.created_at 
                      ? new Date(validatorStatus.registration_data.created_at).toLocaleDateString()
                      : 'N/A'
                    }
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Status</span>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                    Pending Verification
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Next Steps:</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <div className="h-2 w-2 bg-orange-500 rounded-full mr-3"></div>
                  <span>Admin team will review your professional credentials</span>
                </div>
                <div className="flex items-center">
                  <div className="h-2 w-2 bg-orange-500 rounded-full mr-3"></div>
                  <span>Stake verification will be confirmed on-chain</span>
                </div>
                <div className="flex items-center">
                  <div className="h-2 w-2 bg-gray-300 rounded-full mr-3"></div>
                  <span>You'll receive access to validation tasks</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <Button 
                onClick={onRefresh}
                variant="outline"
                className="w-full"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Status
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
