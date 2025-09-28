import React from 'react';
import { 
  Clock, 
  AlertCircle, 
  Shield, 
  CheckCircle, 
  RefreshCw,
  Mail,
  FileText,
  Coins
} from 'lucide-react';
import { Card, CardContent } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { useValidatorOperations } from '../../../hooks/contracts/useValidatorOperations';
import { useWeb3 } from '../../../hooks/useWeb3';

export const ValidatorPendingApprovalStage: React.FC = () => {
  const { validatorInfo, refreshData, isLoading } = useValidatorOperations();
  const { address } = useWeb3();

  return (
    <div className="py-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-8">
        <Clock className="h-16 w-16 text-orange-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Validator Registration Under Review
        </h1>
        <p className="text-lg text-gray-600">
          Your validator registration and stake are being processed by our admin team
        </p>
      </div>

      {/* Status Overview */}
      <Card className="mb-8">
        <CardContent className="p-8">
          <div className="space-y-6">
            {/* Main Status Alert */}
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5 mr-3" />
                <div>
                  <h3 className="font-medium text-orange-900">Pending Admin Approval</h3>
                  <p className="text-sm text-orange-700 mt-1">
                    Our compliance team is reviewing your validator registration and credentials. 
                    This typically takes 1-3 business days for KYC verification.
                  </p>
                </div>
              </div>
            </div>

            {/* Registration Details */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Registration Details:</h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Wallet Address</span>
                  <code className="text-sm bg-white px-2 py-1 rounded border">
                    {validatorInfo?.isRegistered ? `${address?.slice(0, 8)}...${address?.slice(-6)}` : 'N/A'}
                  </code>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Jurisdiction</span>
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                    {/* Jurisdiction would come from registration data or contract */}
                    US
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Staked Amount</span>
                  <span className="font-medium flex items-center">
                    <Coins className="h-4 w-4 mr-1 text-green-600" />
                    {validatorInfo?.stakedAmount || '0'} ALT
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Registration Date</span>
                  <span className="font-medium">
                    {validatorInfo?.registrationDate 
                      ? new Date(validatorInfo.registrationDate).toLocaleDateString()
                      : 'N/A'
                    }
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Status</span>
                  <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                    <Clock className="h-3 w-3 mr-1" />
                    Pending Verification
                  </Badge>
                </div>
              </div>
            </div>

            {/* Process Timeline */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Verification Process:</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="h-6 w-6 bg-green-500 rounded-full flex items-center justify-center mr-3">
                    <CheckCircle className="h-3 w-3 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Registration Submitted</p>
                    <p className="text-xs text-gray-500">Validator registration and stake confirmed</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="h-6 w-6 bg-orange-500 rounded-full flex items-center justify-center mr-3">
                    <Clock className="h-3 w-3 text-white animate-pulse" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">KYC & Credential Review</p>
                    <p className="text-xs text-gray-500">Admin team verifying documents and professional credentials</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <div className="h-6 w-6 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                    <Shield className="h-3 w-3 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-500">Validator Activation</p>
                    <p className="text-xs text-gray-400">Access to scoring assignments</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">What happens next:</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center">
                  <FileText className="h-4 w-4 text-blue-500 mr-2" />
                  Admin team reviews your professional credentials and KYC documents
                </li>
                <li className="flex items-center">
                  <Mail className="h-4 w-4 text-green-500 mr-2" />
                  You'll receive an email notification once verification is complete
                </li>
                <li className="flex items-center">
                  <Shield className="h-4 w-4 text-purple-500 mr-2" />
                  Once approved, you can start earning rewards by scoring assets
                </li>
                <li className="flex items-center">
                  <Coins className="h-4 w-4 text-yellow-500 mr-2" />
                  Your staked tokens remain locked during the review process
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <Button 
                onClick={refreshData} 
                variant="outline" 
                disabled={isLoading}
                className="flex-1"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Check Status
              </Button>
              <Button 
                onClick={() => window.open('mailto:support@altheia.io')} 
                variant="outline" 
                className="flex-1"
              >
                <Mail className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requirements Reminder */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-medium text-gray-900 mb-4">Validator Requirements Met:</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
              <span className="text-sm text-gray-600">Minimum stake: 1,000 ALT tokens</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
              <span className="text-sm text-gray-600">Professional credentials submitted</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
              <span className="text-sm text-gray-600">Jurisdiction compliance verified</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
              <span className="text-sm text-gray-600">Smart contract integration ready</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
