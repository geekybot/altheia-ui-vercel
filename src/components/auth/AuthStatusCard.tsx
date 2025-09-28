import React from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  RefreshCw, 
  FileText,
  Shield,
  User
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { UserRole } from '../../types';

interface AuthStatusCardProps {
  onStartRegistration?: (role: UserRole) => void;
}

export const AuthStatusCard: React.FC<AuthStatusCardProps> = ({ onStartRegistration }) => {
  const { 
    address, 
    role, 
    isLoading, 
    isRegistered, 
    isVerified,
    needsOnboarding, 
    error, 
    refreshAuth 
  } = useAuth();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAuth();
    } finally {
      setIsRefreshing(false);
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'issuer':
        return <FileText className="h-5 w-5" />;
      case 'validator':
        return <Shield className="h-5 w-5" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <RefreshCw className="h-6 w-6 animate-spin text-primary-600 mr-2" />
          <span className="text-gray-600">Detecting your role...</span>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6 border-red-200 bg-red-50">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-red-500 mr-3 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-medium text-red-900">Authentication Error</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="mt-3 text-red-700 border-red-300 hover:bg-red-100"
            >
              {isRefreshing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  Retrying...
                </>
              ) : (
                'Retry'
              )}
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  if (!address) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Connect Your Wallet</h3>
          <p className="text-gray-600">
            Please connect your wallet to access the Altheia protocol
          </p>
        </div>
      </Card>
    );
  }

  if (role && isRegistered) {
    return (
      <Card className="p-6 border-green-200 bg-green-50">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <div className="bg-green-100 p-2 rounded-lg">
              {getRoleIcon(role)}
            </div>
          </div>
          <div className="ml-4 flex-1">
            <h3 className="text-lg font-semibold text-green-900 capitalize">
              {role} Account Active
            </h3>
            <p className="text-green-700 text-sm mt-1">
              Your account is {isVerified ? 'verified and ready to use all' : 'registered and pending verification for'} {role} features.
            </p>
            <div className="flex items-center mt-3 space-x-3">
              <Badge className={`${isVerified ? 'bg-green-100 text-green-800 border-green-300' : 'bg-orange-100 text-orange-800 border-orange-300'}`}>
                {isVerified ? (
                  <>
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </>
                ) : (
                  <>
                    <Clock className="h-3 w-3 mr-1" />
                    Verification Pending
                  </>
                )}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="text-green-700 border-green-300 hover:bg-green-100"
              >
                {isRefreshing ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (needsOnboarding) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Choose Your Role</h3>
          <p className="text-gray-600 mb-6">
            Select how you want to participate in the Altheia protocol
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="cursor-pointer"
              onClick={() => onStartRegistration?.('issuer')}
            >
              <div className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
                <FileText className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <h4 className="font-medium text-gray-900">Asset Issuer</h4>
                <p className="text-sm text-gray-600">Submit and tokenize assets</p>
              </div>
            </motion.div>
            
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="cursor-pointer"
              onClick={() => onStartRegistration?.('validator')}
            >
              <div className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
                <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h4 className="font-medium text-gray-900">Risk Validator</h4>
                <p className="text-sm text-gray-600">Assess and score assets</p>
              </div>
            </motion.div>
          </div>

          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="mt-4"
          >
            {isRefreshing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                Checking...
              </>
            ) : (
              'Check Status'
            )}
          </Button>
        </div>
      </Card>
    );
  }

  // Default state - connected but no role detected yet
  return (
    <Card className="p-6">
      <div className="text-center">
        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Account Status</h3>
        <p className="text-gray-600 mb-4">
          Wallet connected, checking registration status...
        </p>
        
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="mt-4"
        >
          {isRefreshing ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              Refreshing...
            </>
          ) : (
            'Refresh Status'
          )}
        </Button>
      </div>
    </Card>
  );
};
