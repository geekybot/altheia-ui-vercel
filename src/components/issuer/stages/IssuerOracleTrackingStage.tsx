import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  FileText, 
  Calendar,
  DollarSign,
  MessageSquare,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { Layout } from '../../layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';

interface OracleValidation {
  oracleId: string;
  oracleName: string;
  status: 'pending' | 'in_progress' | 'completed' | 'rejected';
  assignedDate: Date;
  expectedCompletion: Date;
  actualCompletion?: Date;
  valuation?: string;
  confidence: number;
  notes?: string;
  documents: {
    id: string;
    name: string;
    type: string;
    uploadDate: Date;
  }[];
}

interface AssetValidationOverview {
  assetId: string;
  assetName: string;
  submissionDate: Date;
  estimatedValue: string;
  status: 'submitted' | 'oracle_assignment' | 'validation_in_progress' | 'validation_complete' | 'approved' | 'rejected';
  oracles: OracleValidation[];
  consensusRequired: number;
  consensusAchieved: number;
  finalValuation?: string;
  varianceThreshold: number;
}

/**
 * Stage 5: Oracle Verification Tracking
 * Real-time tracking of oracle validations with detailed progress and updates
 */
export const IssuerOracleTrackingStage: React.FC = () => {
  const { assetId } = useParams();
  const navigate = useNavigate();
  
  const [assetData, setAssetData] = useState<AssetValidationOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadAssetValidationData();
    
    // Set up polling for real-time updates
    const pollInterval = setInterval(() => {
      refreshValidationStatus();
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(pollInterval);
  }, [assetId]);

  const loadAssetValidationData = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual contract/API calls
      // Simulate loading data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAssetData({
        assetId: assetId || 'asset_001',
        assetName: 'Downtown Commercial Building',
        submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        estimatedValue: '$2,450,000',
        status: 'validation_in_progress',
        consensusRequired: 3,
        consensusAchieved: 1,
        varianceThreshold: 10, // 10% variance allowed
        oracles: [
          {
            oracleId: 'oracle_001',
            oracleName: 'PropertyVault Oracle',
            status: 'completed',
            assignedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            expectedCompletion: new Date(Date.now() - 12 * 60 * 60 * 1000),
            actualCompletion: new Date(Date.now() - 6 * 60 * 60 * 1000),
            valuation: '$2,380,000',
            confidence: 92,
            notes: 'Property is in excellent condition with strong rental income. Located in prime commercial district.',
            documents: [
              { id: '1', name: 'Property Inspection Report', type: 'PDF', uploadDate: new Date() },
              { id: '2', name: 'Market Comparables Analysis', type: 'PDF', uploadDate: new Date() }
            ]
          },
          {
            oracleId: 'oracle_002',
            oracleName: 'RealEstate Analytics Pro',
            status: 'in_progress',
            assignedDate: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000),
            expectedCompletion: new Date(Date.now() + 6 * 60 * 60 * 1000),
            confidence: 0,
            documents: [
              { id: '3', name: 'Initial Assessment', type: 'PDF', uploadDate: new Date() }
            ]
          },
          {
            oracleId: 'oracle_003',
            oracleName: 'AssetWise Valuation',
            status: 'pending',
            assignedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            expectedCompletion: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
            confidence: 0,
            documents: []
          }
        ]
      });
    } catch (error) {
      console.error('Failed to load asset validation data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshValidationStatus = async () => {
    setIsRefreshing(true);
    try {
      // Simulate status refresh
      await new Promise(resolve => setTimeout(resolve, 500));
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to refresh status:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const getStatusColor = (status: OracleValidation['status']) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'in_progress':
        return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'pending':
        return 'text-amber-600 bg-amber-100 border-amber-200';
      case 'rejected':
        return 'text-red-600 bg-red-100 border-red-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status: OracleValidation['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5" />;
      case 'in_progress':
        return <Clock className="h-5 w-5" />;
      case 'pending':
        return <Calendar className="h-5 w-5" />;
      case 'rejected':
        return <AlertTriangle className="h-5 w-5" />;
      default:
        return <Clock className="h-5 w-5" />;
    }
  };

  const formatTimeRemaining = (date: Date) => {
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMs < 0) return 'Overdue';
    if (diffDays > 0) return `${diffDays} days remaining`;
    if (diffHours > 0) return `${diffHours} hours remaining`;
    return 'Due soon';
  };

  const calculateProgress = () => {
    if (!assetData) return 0;
    const completedOracles = assetData.oracles.filter(o => o.status === 'completed').length;
    return (completedOracles / assetData.consensusRequired) * 100;
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="py-6 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-64 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!assetData) {
    return (
      <Layout>
        <div className="py-6 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Asset not found</h1>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="py-6 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center space-x-4">
                <Button
                  variant="outline"
                  onClick={() => navigate('/issuer/assets')}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Assets</span>
                </Button>
                <h1 className="text-3xl font-bold text-gray-900">
                  {assetData.assetName}
                </h1>
              </div>
              <p className="text-lg text-gray-600 mt-1">
                Oracle Verification Progress - {assetData.consensusAchieved} of {assetData.consensusRequired} completed
              </p>
            </div>
            <Button
              variant="outline"
              onClick={refreshValidationStatus}
              disabled={isRefreshing}
              className="flex items-center space-x-2"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>

          {/* Progress Overview */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span>Validation Progress</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Overall Progress
                    </span>
                    <span className="text-sm text-gray-500">
                      {Math.round(calculateProgress())}% Complete
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${calculateProgress()}%` }}
                    ></div>
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{assetData.estimatedValue}</p>
                    <p className="text-sm text-gray-600">Estimated Value</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{assetData.consensusAchieved}/{assetData.consensusRequired}</p>
                    <p className="text-sm text-gray-600">Consensus Progress</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{assetData.varianceThreshold}%</p>
                    <p className="text-sm text-gray-600">Variance Threshold</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">
                      {assetData.oracles.filter(o => o.status === 'in_progress').length}
                    </p>
                    <p className="text-sm text-gray-600">Active Validations</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Oracle Validations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {assetData.oracles.map((oracle) => (
              <Card key={oracle.oracleId} className={`border-2 ${getStatusColor(oracle.status)}`}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(oracle.status)}
                      <span className="text-lg">{oracle.oracleName}</span>
                    </div>
                    {oracle.confidence > 0 && (
                      <span className="text-sm font-medium">{oracle.confidence}% confidence</span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Status and Timeline */}
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-700">Status:</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(oracle.status)}`}>
                          {oracle.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm mt-2">
                        <span className="font-medium text-gray-700">Assigned:</span>
                        <span className="text-gray-600">
                          {oracle.assignedDate.toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm mt-2">
                        <span className="font-medium text-gray-700">
                          {oracle.status === 'completed' ? 'Completed:' : 'Expected:'}
                        </span>
                        <span className={`text-gray-600 ${
                          oracle.status !== 'completed' && oracle.expectedCompletion < new Date() 
                            ? 'text-red-600' : ''
                        }`}>
                          {oracle.status === 'completed' && oracle.actualCompletion
                            ? oracle.actualCompletion.toLocaleDateString()
                            : formatTimeRemaining(oracle.expectedCompletion)
                          }
                        </span>
                      </div>
                    </div>

                    {/* Valuation (if completed) */}
                    {oracle.valuation && (
                      <div className="bg-green-50 p-3 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="font-semibold text-green-800">
                            Valuation: {oracle.valuation}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    {oracle.notes && (
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-start space-x-2">
                          <MessageSquare className="h-4 w-4 text-gray-600 mt-0.5" />
                          <p className="text-sm text-gray-700">{oracle.notes}</p>
                        </div>
                      </div>
                    )}

                    {/* Documents */}
                    {oracle.documents.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2 flex items-center space-x-1">
                          <FileText className="h-4 w-4" />
                          <span>Documents ({oracle.documents.length})</span>
                        </h4>
                        <div className="space-y-1">
                          {oracle.documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between text-sm">
                              <span className="text-gray-600 truncate">{doc.name}</span>
                              <Button variant="outline" size="sm">View</Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <span>Validation Timeline</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Asset Submitted */}
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">Asset Submitted</h3>
                    <p className="text-sm text-gray-600">
                      Asset submitted for oracle verification on {assetData.submissionDate.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">Complete</div>
                </div>

                {/* Oracle Assignments */}
                {assetData.oracles.map((oracle) => (
                  <div key={oracle.oracleId} className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      {getStatusIcon(oracle.status)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {oracle.oracleName} {oracle.status === 'completed' ? 'Completed' : 'Assigned'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {oracle.status === 'completed' && oracle.valuation
                          ? `Valuation: ${oracle.valuation} (${oracle.confidence}% confidence)`
                          : `Expected completion: ${oracle.expectedCompletion.toLocaleDateString()}`
                        }
                      </p>
                    </div>
                    <div className={`text-sm ${getStatusColor(oracle.status).split(' ')[0]}`}>
                      {oracle.status.replace('_', ' ').charAt(0).toUpperCase() + oracle.status.replace('_', ' ').slice(1)}
                    </div>
                  </div>
                ))}

                {/* Final Consensus */}
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-6 w-6 rounded-full border-2 border-gray-300 flex items-center justify-center">
                      <div className="h-2 w-2 bg-gray-300 rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-400">Consensus Achievement</h3>
                    <p className="text-sm text-gray-400">
                      Final valuation and asset approval pending
                    </p>
                  </div>
                  <div className="text-sm text-gray-400">Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Last Updated */}
          <div className="mt-4 text-center text-sm text-gray-500">
            Last updated: {lastUpdate.toLocaleString()}
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};
