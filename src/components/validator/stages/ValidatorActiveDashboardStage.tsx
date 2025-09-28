import React from 'react';
import { 
  Shield, 
  Plus,
  RefreshCw,
  ArrowRight,
  Coins,
  Star,
  Activity,
  Target
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { UnifiedAssetList } from '../../shared/UnifiedAssetList';
import { useValidatorOperations } from '../../../hooks/contracts/useValidatorOperations';

export const ValidatorActiveDashboardStage: React.FC = () => {
  const navigate = useNavigate();
  const {
    validatorInfo,
    isLoading,
    refreshData,
  } = useValidatorOperations();

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Validator Dashboard</h1>
          <p className="mt-1 text-gray-500">
            Score assets and earn rewards while maintaining network integrity
          </p>
          {validatorInfo && (
            <div className="mt-2 flex items-center space-x-4">
              <Badge className="bg-green-50 text-green-700 border-green-200">
                <Shield className="h-3 w-3 mr-1" />
                Active Validator
              </Badge>
              <span className="text-sm text-gray-500">
                Reputation Score: {validatorInfo.reputationScore || 95}/100
              </span>
            </div>
          )}
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button variant="outline" onClick={refreshData} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => navigate('/validator/stake')}>
            <Plus className="h-4 w-4 mr-2" />
            Manage Stake
          </Button>
        </div>
      </div>

      {/* Validator Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Staked Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  {validatorInfo ? `${validatorInfo.stakedAmount || 0} ALT` : '--'}
                </p>
                <p className="text-xs text-gray-500">Current stake</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Coins className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tasks Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {validatorInfo ? '12' : '--'}
                </p>
                <p className="text-xs text-gray-500">This month</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <Target className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rewards Earned</p>
                <p className="text-2xl font-bold text-gray-900">
                  {validatorInfo ? '2,340 ALT' : '--'}
                </p>
                <p className="text-xs text-gray-500">Total rewards</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <Activity className="h-4 w-4 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Reputation</p>
                <p className="text-2xl font-bold text-orange-900">
                  {validatorInfo ? (validatorInfo.reputationScore || 95) : '--'}
                </p>
                <p className="text-xs text-gray-500">Out of 100</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Star className="h-4 w-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Available Assets to Validate */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Assets Available for Validation</h2>
          <Button
            variant="outline"
            onClick={() => navigate('/validator/analysis')}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            View All Assets
          </Button>
        </div>
        
        <UnifiedAssetList 
          persona="validator" 
          maxItems={8} 
          showHeader={false}
        />
      </div>
    </div>
  );
};
