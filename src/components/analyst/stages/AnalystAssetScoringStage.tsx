import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Target,
  Calculator,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  FileText,
  Eye,
  Play,
  Pause,
  RefreshCw,
  Filter,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Brain,
  Settings,
  Activity,
  Database,
  Award,
  Star,
  ChevronLeft,
  ChevronRight,
  Download,
  Upload,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { useAppStore } from '../../../store';
import { Asset, RiskGrade } from '../../../types';

interface ScoringQueue {
  id: string;
  asset: Asset;
  priority: 'high' | 'medium' | 'low';
  timeInQueue: string;
  estimatedTime: string;
  modelRecommendation?: string;
  complexityScore: number;
}

interface ScoringResult {
  id: string;
  assetId: string;
  assetName: string;
  modelUsed: string;
  riskScore: number;
  riskGrade: RiskGrade;
  confidence: number;
  scoringTime: string;
  status: 'completed' | 'pending_review' | 'approved';
  accuracy?: number;
}

interface AnalystMetrics {
  totalScored: number;
  avgAccuracy: number;
  avgScoringTime: number;
  modelsUsed: number;
  rankPosition: number;
  specializations: string[];
}

export const AnalystAssetScoringStage: React.FC = () => {
  const navigate = useNavigate();
  const { assets, models } = useAppStore();
  
  const [activeTab, setActiveTab] = useState<'queue' | 'active' | 'history' | 'analytics'>('queue');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [filterPriority, setFilterPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isScoring, setIsScoring] = useState(false);
  const [selectedModel, setSelectedModel] = useState(models[0]?.id || '');

  // Get verified assets waiting for scoring
  const verifiedAssets = assets.filter(asset => asset.status === 'verified');

  // Mock scoring queue with priority and time estimates
  const [scoringQueue] = useState<ScoringQueue[]>(
    verifiedAssets.slice(0, 8).map((asset, index) => {
      const priorities = ['high', 'medium', 'low'] as const;
      const complexity = Math.floor(Math.random() * 100) + 1;
      
      return {
        id: `queue-${asset.id}`,
        asset,
        priority: priorities[Math.floor(Math.random() * 3)],
        timeInQueue: `${Math.floor(Math.random() * 72)}h ${Math.floor(Math.random() * 60)}m`,
        estimatedTime: `${Math.floor(Math.random() * 20 + 5)} min`,
        modelRecommendation: models[Math.floor(Math.random() * models.length)]?.name,
        complexityScore: complexity
      };
    })
  );

  // Mock scoring history
  const [scoringHistory] = useState<ScoringResult[]>([
    {
      id: '1',
      assetId: 'asset-1',
      assetName: 'Premium Office Complex',
      modelUsed: 'RWA Risk Model v5.0',
      riskScore: 73,
      riskGrade: 'BBB',
      confidence: 92,
      scoringTime: '12 min',
      status: 'approved',
      accuracy: 94.2
    },
    {
      id: '2',
      assetId: 'asset-2',
      assetName: 'Industrial Warehouse Facility',
      modelUsed: 'Real Estate Focused Model',
      riskScore: 81,
      riskGrade: 'A',
      confidence: 88,
      scoringTime: '8 min',
      status: 'completed',
      accuracy: 89.7
    },
    {
      id: '3',
      assetId: 'asset-3',
      assetName: 'Residential Development',
      modelUsed: 'RWA Risk Model v4.0',
      riskScore: 65,
      riskGrade: 'BB',
      confidence: 85,
      scoringTime: '15 min',
      status: 'pending_review',
      accuracy: undefined
    }
  ]);

  // Mock analyst performance metrics
  const analystMetrics: AnalystMetrics = {
    totalScored: 127,
    avgAccuracy: 91.3,
    avgScoringTime: 11.5,
    modelsUsed: 5,
    rankPosition: 3,
    specializations: ['Real Estate', 'Corporate Bonds', 'SME Loans']
  };

  const filteredQueue = scoringQueue.filter(item => {
    const matchesPriority = filterPriority === 'all' || item.priority === filterPriority;
    const matchesSearch = item.asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.asset.assetType.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesPriority && matchesSearch;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'pending_review': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskGradeColor = (grade: RiskGrade) => {
    if (['AAA', 'AA', 'A'].includes(grade)) return 'text-green-600';
    if (['BBB', 'BB'].includes(grade)) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleStartScoring = async (queueItem: ScoringQueue) => {
    setSelectedAsset(queueItem.asset);
    setIsScoring(true);
    
    // Simulate scoring process
    setTimeout(() => {
      setIsScoring(false);
      // Navigate to detailed scoring interface
      navigate(`/analyst/score/${queueItem.asset.id}`);
    }, 2000);
  };

  const calculateComplexityLevel = (score: number) => {
    if (score >= 80) return { level: 'High', color: 'text-red-600' };
    if (score >= 60) return { level: 'Medium', color: 'text-yellow-600' };
    return { level: 'Low', color: 'text-green-600' };
  };

  const renderQueueTab = () => (
    <div className="space-y-6">
      {/* Queue Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Scoring Queue ({filteredQueue.length})
            </CardTitle>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Queue
              </Button>
              <Button size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Queue Settings
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            {/* Priority Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Queue List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredQueue.map((queueItem) => {
          const complexity = calculateComplexityLevel(queueItem.complexityScore);
          
          return (
            <motion.div
              key={queueItem.id}
              whileHover={{ scale: 1.01 }}
              className="cursor-pointer"
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="font-medium text-gray-900">{queueItem.asset.name}</h3>
                        <Badge className={getPriorityColor(queueItem.priority)}>
                          {queueItem.priority} priority
                        </Badge>
                        <Badge>
                          {queueItem.asset.assetType.replace('-', ' ')}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Time in Queue:</span>
                          <div className="font-medium flex items-center">
                            <Clock className="h-4 w-4 mr-1 text-gray-400" />
                            {queueItem.timeInQueue}
                          </div>
                        </div>
                        <div>
                          <span className="text-gray-500">Est. Time:</span>
                          <div className="font-medium">{queueItem.estimatedTime}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Complexity:</span>
                          <div className={`font-medium ${complexity.color}`}>
                            {complexity.level} ({queueItem.complexityScore}/100)
                          </div>
                        </div>
                        <div>
                          <span className="text-gray-500">Yield Rate:</span>
                          <div className="font-medium text-blue-600">
                            {queueItem.asset.yieldRate.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                      
                      {queueItem.modelRecommendation && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center">
                            <Brain className="h-4 w-4 text-blue-600 mr-2" />
                            <span className="text-sm text-blue-800">
                              Recommended Model: <strong>{queueItem.modelRecommendation}</strong>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex space-x-2 ml-6">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate(`/assets/${queueItem.asset.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => handleStartScoring(queueItem)}
                        disabled={isScoring}
                      >
                        {isScoring ? (
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4 mr-2" />
                        )}
                        {isScoring ? 'Starting...' : 'Start Scoring'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredQueue.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assets in queue</h3>
            <p className="text-gray-500">
              {searchTerm || filterPriority !== 'all' 
                ? 'No assets match your current filters.' 
                : 'All verified assets have been scored. Check back later for new submissions.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderActiveTab = () => (
    <div className="space-y-6">
      {selectedAsset ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2 text-blue-600" />
              Currently Scoring: {selectedAsset.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Progress Indicator */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-blue-900">Scoring Progress</h4>
                  <span className="text-blue-600 font-medium">Step 2 of 4</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '50%' }}></div>
                </div>
                <p className="text-blue-700 text-sm mt-2">Running risk factor analysis...</p>
              </div>

              {/* Model Selection */}
              <div>
                <h4 className="font-medium mb-3">Selected Model</h4>
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium">{models.find(m => m.id === selectedModel)?.name}</h5>
                      <p className="text-gray-600 text-sm">
                        {models.find(m => m.id === selectedModel)?.description}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4 mr-2" />
                      Configure
                    </Button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button>
                  <Play className="h-4 w-4 mr-2" />
                  Continue Scoring
                </Button>
                <Button variant="outline">
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No active scoring session</h3>
            <p className="text-gray-500 mb-4">
              Start scoring an asset from the queue to see progress here.
            </p>
            <Button onClick={() => setActiveTab('queue')}>
              <Target className="h-4 w-4 mr-2" />
              View Queue
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderHistoryTab = () => (
    <div className="space-y-6">
      {/* History Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Scored</p>
                <p className="text-2xl font-bold text-gray-900">{analystMetrics.totalScored}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Accuracy</p>
                <p className="text-2xl font-bold text-blue-600">{analystMetrics.avgAccuracy}%</p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Time</p>
                <p className="text-2xl font-bold text-purple-600">{analystMetrics.avgScoringTime}m</p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rank</p>
                <p className="text-2xl font-bold text-yellow-600">#{analystMetrics.rankPosition}</p>
              </div>
              <Award className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Scoring History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Scoring History</CardTitle>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Asset</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Model Used</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Risk Score</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Grade</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Confidence</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Time</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {scoringHistory.map((result) => (
                  <tr key={result.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">{result.assetName}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{result.modelUsed}</td>
                    <td className="py-3 px-4">
                      <span className="font-medium">{result.riskScore}/100</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-medium ${getRiskGradeColor(result.riskGrade)}`}>
                        {result.riskGrade}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-blue-600">{result.confidence}%</span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{result.scoringTime}</td>
                    <td className="py-3 px-4">
                      <Badge className={getStatusColor(result.status)}>
                        {result.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      {result.accuracy ? (
                        <span className="font-medium text-green-600">{result.accuracy}%</span>
                      ) : (
                        <span className="text-gray-400">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Performance Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Accuracy Trend */}
            <div>
              <h4 className="font-medium mb-3">Accuracy Trend (30 days)</h4>
              <div className="h-40 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Accuracy trend chart would go here</p>
              </div>
            </div>

            {/* Scoring Speed */}
            <div>
              <h4 className="font-medium mb-3">Scoring Speed (30 days)</h4>
              <div className="h-40 bg-gray-50 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Speed trend chart would go here</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Specializations */}
      <Card>
        <CardHeader>
          <CardTitle>Your Specializations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analystMetrics.specializations.map((specialization, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <span className="font-medium">{specialization}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600">
                    {Math.floor(Math.random() * 50) + 20} assets scored
                  </span>
                  <span className="text-sm font-medium text-green-600">
                    {(Math.random() * 10 + 85).toFixed(1)}% accuracy
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Model Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Model Performance Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {models.slice(0, 3).map((model) => (
              <div key={model.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h5 className="font-medium">{model.name}</h5>
                  <p className="text-gray-600 text-sm">{model.description}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Usage</p>
                    <p className="font-medium">{Math.floor(Math.random() * 50) + 10}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Accuracy</p>
                    <p className="font-medium text-blue-600">
                      {(Math.random() * 15 + 80).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Avg Time</p>
                    <p className="font-medium text-purple-600">
                      {(Math.random() * 10 + 5).toFixed(1)}m
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Asset Scoring Workspace</h1>
            <p className="mt-1 text-gray-500">
              Apply your models to score verified assets and contribute to the ecosystem
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => navigate('/analyst/development')}>
              <Brain className="h-4 w-4 mr-2" />
              Model Development
            </Button>
            <Button onClick={() => navigate('/analyst/performance')}>
              <TrendingUp className="h-4 w-4 mr-2" />
              Performance Analytics
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <BarChart3 className="h-8 w-8 text-green-600" />
              <div>
                <h3 className="font-medium text-green-900">Asset Scoring Journey</h3>
                <p className="text-green-700 text-sm">
                  Apply validated models to score real-world assets
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mb-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <p className="text-xs text-green-600">Models Ready</p>
              </div>
              <div className="w-6 h-0.5 bg-green-200"></div>
              <div className="text-center">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mb-1">
                  <Target className="h-4 w-4 text-green-600" />
                </div>
                <p className="text-xs text-green-600">Queue Active</p>
              </div>
              <div className="w-6 h-0.5 bg-gray-200"></div>
              <div className="text-center">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mb-1">
                  <Calculator className="h-4 w-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400">Scoring</p>
              </div>
              <div className="w-6 h-0.5 bg-gray-200"></div>
              <div className="text-center">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mb-1">
                  <CheckCircle className="h-4 w-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400">Results</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'queue', label: 'Scoring Queue', icon: Target, count: filteredQueue.length },
            { id: 'active', label: 'Active Session', icon: Activity },
            { id: 'history', label: 'History', icon: Clock },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`group inline-flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
              {tab.count !== undefined && (
                <Badge className="ml-2 bg-blue-100 text-blue-800">
                  {tab.count}
                </Badge>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'queue' && renderQueueTab()}
        {activeTab === 'active' && renderActiveTab()}
        {activeTab === 'history' && renderHistoryTab()}
        {activeTab === 'analytics' && renderAnalyticsTab()}
      </motion.div>
    </div>
  );
};
