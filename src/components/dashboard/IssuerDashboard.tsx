import React, { useEffect } from 'react';
import { 
  Building, 
  Plus, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  FileText, 
  Eye, 
  UserCheck,
  Upload,
  ArrowRight,
  TrendingUp,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useWeb3 } from '../../hooks/useWeb3';
import { useIssuerOperations } from '../../hooks/contracts/useIssuerOperations';
import { UnifiedAssetList } from '../shared/UnifiedAssetList';

export const IssuerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useWeb3();
  
  const {
    issuerStatus,
    myAssets,
    isLoading,
    isPending,
    refreshData,
    pendingAssets,
    verifiedAssets,
    scoredAssets,
  } = useIssuerOperations();

  // Call all hooks first
  useEffect(() => {
    if (isConnected && address) {
      refreshData();
    }
  }, [isConnected, address, refreshData]);

  const handleSubmitAsset = () => {
    navigate('/submit');
  };

  // Determine which view to render based on issuer status
  const renderContent = () => {
    // If user is not registered, show registration workflow
    if (issuerStatus && !issuerStatus.isRegistered) {
      return <IssuerRegistrationFlow />;
    }

    // If user is registered but not verified, show verification pending
    if (issuerStatus && issuerStatus.isRegistered && !issuerStatus.isVerified) {
      return <IssuerVerificationPending issuerStatus={issuerStatus} onRefresh={refreshData} />;
    }

    // Default verified issuer dashboard
    return renderMainDashboard();
  };

  const renderMainDashboard = () => (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Issuer Dashboard</h1>
          <p className="mt-1 text-gray-500">
            Manage your submitted assets and track their verification status
          </p>
          {issuerStatus && (
            <div className="mt-2 flex items-center space-x-4">
              <Badge className="bg-green-50 text-green-700 border-green-200">
                <UserCheck className="h-3 w-3 mr-1" />
                Verified Issuer
              </Badge>
              <span className="text-sm text-gray-500">
                {issuerStatus.businessName} • {issuerStatus.jurisdiction}
              </span>
            </div>
          )}
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button variant="outline" onClick={refreshData} disabled={isLoading || isPending}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleSubmitAsset}>
            <Plus className="h-4 w-4 mr-2" />
            Submit New Asset
          </Button>
        </div>
      </div>

      {/* Asset Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Assets</p>
                <p className="text-2xl font-bold text-gray-900">{myAssets.length}</p>
                <p className="text-xs text-gray-500">Submitted</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Building className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Scored Assets</p>
                <p className="text-2xl font-bold text-blue-900">{scoredAssets.length}</p>
                <p className="text-xs text-gray-500">Investment ready</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Verified</p>
                <p className="text-2xl font-bold text-green-900">{verifiedAssets.length}</p>
                <p className="text-xs text-gray-500">Ready for scoring</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-orange-900">{pendingAssets.length}</p>
                <p className="text-xs text-gray-500">Under review</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Submissions */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Recent Submissions</h2>
          <Button 
            variant="outline" 
            onClick={() => navigate('/assets')}
            className="flex items-center space-x-2"
          >
            <span>View All Assets</span>
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
        
        {/* Asset Management Section */}
        <UnifiedAssetList 
          persona="issuer" 
          maxItems={6} 
          showHeader={false}
        />
      </div>
    </div>
  );

  // Render the appropriate content
  return renderContent();
};

// Component for individual asset cards
const AssetCard: React.FC<{ asset: any }> = ({ asset }) => {
  const navigate = useNavigate();
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800 border-green-200';
      case 'scored': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'pending_verification': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle className="h-4 w-4" />;
      case 'scored': return <TrendingUp className="h-4 w-4" />;
      case 'pending_verification': return <Clock className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 mb-1">{asset.name}</h3>
            <p className="text-sm text-gray-500">{asset.assetType}</p>
          </div>
          <Badge className={`text-xs ${getStatusColor(asset.status)}`}>
            {getStatusIcon(asset.status)}
            <span className="ml-1 capitalize">{asset.status.replace('_', ' ')}</span>
          </Badge>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Estimated Value</span>
            <span className="font-medium">{asset.estimatedValue}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Submitted</span>
            <span>{new Date(asset.submissionDate).toLocaleDateString()}</span>
          </div>
          
          {asset.status === 'pending_verification' && (
            <div className="mt-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Verification Progress</span>
                <span>{asset.verificationProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${asset.verificationProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-4 flex space-x-2">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => navigate(`/assets/${asset.id}`)}
            className="flex-1"
          >
            <Eye className="h-4 w-4 mr-1" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Component for issuer registration flow
const IssuerRegistrationFlow: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="py-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <Building className="h-16 w-16 text-blue-600 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Altheia Protocol</h1>
        <p className="text-lg text-gray-600">
          Register as an issuer to start submitting real estate assets for verification
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Issuer Registration Process</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-sm font-semibold text-blue-600">1</span>
                  </div>
                  <p className="text-sm text-gray-600">Submit Registration</p>
                </div>
                <div className="text-center">
                  <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-sm font-semibold text-gray-600">2</span>
                  </div>
                  <p className="text-sm text-gray-600">KYC Verification</p>
                </div>
                <div className="text-center">
                  <div className="h-8 w-8 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-sm font-semibold text-gray-600">3</span>
                  </div>
                  <p className="text-sm text-gray-600">Start Submitting Assets</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Requirements for Registration:</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Valid business registration documents
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Real estate license or professional credentials
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  KYC/AML compliance documentation
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Ethereum wallet with AVAX for transaction fees
                </li>
              </ul>
            </div>

            <div className="flex space-x-4">
              <Button onClick={() => navigate('/onboarding')} className="flex-1">
                <Upload className="h-4 w-4 mr-2" />
                Start Registration
              </Button>
              <Button variant="outline" onClick={() => navigate('/')} className="flex-1">
                Learn More
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Component for verification pending state
const IssuerVerificationPending: React.FC<{ issuerStatus: any; onRefresh: () => void }> = ({ 
  issuerStatus, 
  onRefresh 
}) => {
  return (
    <div className="py-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <Clock className="h-16 w-16 text-orange-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Verification in Progress</h1>
        <p className="text-lg text-gray-600">
          Your issuer registration is under review by our admin team
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <div className="space-y-6">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5 mr-3" />
                <div>
                  <h3 className="font-medium text-orange-900">KYC Verification Pending</h3>
                  <p className="text-sm text-orange-700 mt-1">
                    Our compliance team is reviewing your submitted documents. This typically takes 1-3 business days.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Registration Details:</h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Business Name</span>
                  <span className="font-medium">{issuerStatus.businessName || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Jurisdiction</span>
                  <span className="font-medium">{issuerStatus.jurisdiction}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Registration Date</span>
                  <span className="font-medium">
                    {issuerStatus.registrationDate 
                      ? new Date(issuerStatus.registrationDate).toLocaleDateString()
                      : 'N/A'
                    }
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Status</span>
                  <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                    {issuerStatus.kycStatus === 'pending' ? 'Pending Verification' : 'Under Review'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Next Steps:</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center">
                  <Clock className="h-4 w-4 text-orange-500 mr-2" />
                  Wait for admin verification (1-3 business days)
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Once verified, you can start submitting assets
                </li>
                <li className="flex items-center">
                  <FileText className="h-4 w-4 text-blue-500 mr-2" />
                  Prepare your asset documentation while waiting
                </li>
              </ul>
            </div>

            <div className="flex space-x-4">
              <Button onClick={onRefresh} variant="outline" className="flex-1">
                <RefreshCw className="h-4 w-4 mr-2" />
                Check Status
              </Button>
              <Button onClick={() => window.open('mailto:support@altheia.io')} variant="outline" className="flex-1">
                Contact Support
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};