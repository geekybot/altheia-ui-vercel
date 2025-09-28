import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle, 
  Users,
  FileText,
  Activity,
  Timer,
  RefreshCw
} from 'lucide-react';

interface VerificationTrackerProps {
  assetId: string;
  className?: string;
}

interface VerificationStage {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  validators: string[];
  requiredValidators: number;
  estimatedTimeRemaining?: number;
  completedAt?: Date;
  issues?: string[];
}

const VerificationTracker: React.FC<VerificationTrackerProps> = ({
  assetId,
  className = '',
}) => {
  const { assets } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  const [verificationStages, setVerificationStages] = useState<VerificationStage[]>([]);

  const asset = assets.find(a => a.id === assetId);

  // Mock verification stages based on asset status
  useEffect(() => {
    const generateVerificationStages = (): VerificationStage[] => {
      const stages: VerificationStage[] = [
        {
          id: 'document-review',
          name: 'Document Review',
          description: 'Initial review of submitted documentation',
          status: 'completed',
          validators: ['validator-1', 'validator-2'],
          requiredValidators: 2,
          completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        },
        {
          id: 'compliance-check',
          name: 'Compliance Verification',
          description: 'Regulatory compliance and legal structure review',
          status: asset?.status === 'pending' ? 'in-progress' : 'completed',
          validators: asset?.status === 'pending' ? ['validator-3'] : ['validator-3', 'validator-4'],
          requiredValidators: 2,
          estimatedTimeRemaining: asset?.status === 'pending' ? 18 : undefined,
          completedAt: asset?.status === 'pending' ? undefined : new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
        {
          id: 'financial-analysis',
          name: 'Financial Analysis',
          description: 'Asset valuation and financial metrics verification',
          status: asset?.status === 'verified' || asset?.status === 'scored' ? 'completed' : 
                   asset?.status === 'pending' ? 'pending' : 'in-progress',
          validators: asset?.status === 'verified' || asset?.status === 'scored' ? ['validator-5', 'validator-6'] : 
                     asset?.status === 'pending' ? [] : ['validator-5'],
          requiredValidators: 2,
          estimatedTimeRemaining: asset?.status === 'pending' ? 72 : asset?.status === 'verified' || asset?.status === 'scored' ? undefined : 24,
          completedAt: asset?.status === 'verified' || asset?.status === 'scored' ? new Date(Date.now() - 12 * 60 * 60 * 1000) : undefined,
        },
        {
          id: 'consensus-validation',
          name: 'Consensus Validation',
          description: 'Final validator consensus and scoring',
          status: asset?.status === 'scored' ? 'completed' : 'pending',
          validators: asset?.status === 'scored' ? ['validator-1', 'validator-3', 'validator-5'] : [],
          requiredValidators: 3,
          estimatedTimeRemaining: asset?.status === 'scored' ? undefined : 96,
          completedAt: asset?.status === 'scored' ? new Date(Date.now() - 6 * 60 * 60 * 1000) : undefined,
        },
      ];

      return stages;
    };

    setVerificationStages(generateVerificationStages());
  }, [asset?.status, assetId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const getStageIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in-progress':
        return <Activity className="w-5 h-5 text-blue-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStageColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-200 bg-green-50';
      case 'in-progress':
        return 'border-blue-200 bg-blue-50';
      case 'failed':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const formatTimeRemaining = (hours: number) => {
    if (hours < 24) {
      return `${hours} hours`;
    }
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours}h`;
  };

  const completedStages = verificationStages.filter(s => s.status === 'completed').length;
  const totalStages = verificationStages.length;
  const progressPercentage = (completedStages / totalStages) * 100;

  if (!asset) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="text-center text-gray-500">Asset not found</div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Verification Progress</h3>
          <p className="text-sm text-gray-600 mt-1">
            Tracking verification for {asset.name}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Progress Overview */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm text-gray-600">{completedStages}/{totalStages} stages completed</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <div className="mt-2 text-xs text-gray-500">
          {progressPercentage === 100 ? 'Verification Complete' : `${Math.round(progressPercentage)}% Complete`}
        </div>
      </div>

      {/* Verification Stages */}
      <div className="space-y-4">
        {verificationStages.map((stage) => (
          <div key={stage.id} className={`border rounded-lg p-4 ${getStageColor(stage.status)}`}>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                {getStageIcon(stage.status)}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-900">{stage.name}</h4>
                  <div className="flex items-center space-x-2">
                    {stage.status === 'in-progress' && stage.estimatedTimeRemaining && (
                      <div className="flex items-center text-xs text-gray-600">
                        <Timer className="w-3 h-3 mr-1" />
                        {formatTimeRemaining(stage.estimatedTimeRemaining)}
                      </div>
                    )}
                    {stage.completedAt && (
                      <div className="text-xs text-gray-500">
                        {stage.completedAt.toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mt-1">{stage.description}</p>
                
                {/* Validator Information */}
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-600">
                      Validators: {stage.validators.length}/{stage.requiredValidators}
                    </span>
                    <div className="flex space-x-1">
                      {Array.from({ length: stage.requiredValidators }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full ${
                            i < stage.validators.length ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  
                  {stage.status === 'in-progress' && (
                    <div className="text-xs text-blue-600 font-medium">
                      In Progress
                    </div>
                  )}
                </div>

                {/* Issues */}
                {stage.issues && stage.issues.length > 0 && (
                  <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded">
                    <div className="flex items-center text-xs text-red-700">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Issues Identified:
                    </div>
                    <ul className="mt-1 text-xs text-red-600 list-disc list-inside">
                      {stage.issues.map((issue, i) => (
                        <li key={i}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-semibold text-gray-900">
            {verificationStages.reduce((sum, s) => sum + s.validators.length, 0)}
          </div>
          <div className="text-xs text-gray-600">Active Validators</div>
        </div>
        
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-semibold text-gray-900">
            {verificationStages.filter(s => s.estimatedTimeRemaining).reduce((min, s) => 
              Math.min(min, s.estimatedTimeRemaining || Infinity), Infinity) === Infinity ? 
              '-' : formatTimeRemaining(verificationStages.filter(s => s.estimatedTimeRemaining)
                .reduce((min, s) => Math.min(min, s.estimatedTimeRemaining || Infinity), Infinity))
            }
          </div>
          <div className="text-xs text-gray-600">Est. Next Milestone</div>
        </div>
        
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-semibold text-gray-900">
            {asset.status === 'scored' ? '100%' : 
             asset.status === 'verified' ? '75%' : 
             asset.status === 'pending' ? '25%' : '50%'}
          </div>
          <div className="text-xs text-gray-600">Consensus Level</div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center">
            <FileText className="w-4 h-4 mr-1" />
            Last updated: {new Date().toLocaleTimeString()}
          </div>
          <div>
            Asset ID: {assetId.substring(0, 8)}...
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationTracker;
