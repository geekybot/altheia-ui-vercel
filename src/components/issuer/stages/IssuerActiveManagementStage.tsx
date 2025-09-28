import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  CheckCircle,
  AlertCircle,
  Building,
  Wallet,
  Activity,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Eye
} from 'lucide-react';
import { Layout } from '../../layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';

interface AssetMetrics {
  totalValue: string;
  tokenPrice: string;
  totalTokens: string;
  circulatingTokens: string;
  marketCap: string;
  volume24h: string;
  priceChange24h: number;
  holders: number;
  avgValidatorScore: number;
  lastUpdated: Date;
}

interface ValidatorInsight {
  validatorId: string;
  validatorName: string;
  score: number;
  confidence: number;
  lastUpdate: Date;
  trend: 'up' | 'down' | 'stable';
  insights: string[];
  riskFactors: string[];
}

interface AssetAlert {
  id: string;
  type: 'price_change' | 'validator_update' | 'compliance' | 'market_alert';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: Date;
  actionRequired: boolean;
}

interface AssetPortfolio {
  assetId: string;
  assetName: string;
  tokenSymbol: string;
  status: 'active' | 'pending' | 'paused';
  metrics: AssetMetrics;
  validatorInsights: ValidatorInsight[];
  alerts: AssetAlert[];
}

/**
 * Stage 6: Active Asset Management
 * Comprehensive dashboard for managing verified assets with validator insights and market analytics
 */
export const IssuerActiveManagementStage: React.FC = () => {
  const navigate = useNavigate();
  
  const [portfolio, setPortfolio] = useState<AssetPortfolio[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<AssetPortfolio | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '1y'>('7d');

  useEffect(() => {
    loadAssetPortfolio();
    
    // Set up real-time updates
    const updateInterval = setInterval(() => {
      refreshMetrics();
    }, 60000); // Update every minute

    return () => clearInterval(updateInterval);
  }, []);

  const loadAssetPortfolio = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual contract/API calls
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockPortfolio: AssetPortfolio[] = [
        {
          assetId: 'asset_001',
          assetName: 'Downtown Commercial Building',
          tokenSymbol: 'DCOB',
          status: 'active',
          metrics: {
            totalValue: '$2,380,000',
            tokenPrice: '$2.38',
            totalTokens: '1,000,000',
            circulatingTokens: '750,000',
            marketCap: '$1,785,000',
            volume24h: '$45,000',
            priceChange24h: 2.4,
            holders: 142,
            avgValidatorScore: 8.7,
            lastUpdated: new Date()
          },
          validatorInsights: [
            {
              validatorId: 'val_001',
              validatorName: 'PropertyVault Validator',
              score: 9.1,
              confidence: 94,
              lastUpdate: new Date(Date.now() - 2 * 60 * 60 * 1000),
              trend: 'up',
              insights: [
                'Rental income increased 5% this quarter',
                'Building occupancy rate at 95%',
                'Market demand in area remains strong'
              ],
              riskFactors: [
                'Minor maintenance required on HVAC system'
              ]
            },
            {
              validatorId: 'val_002',
              validatorName: 'RealEstate Analytics',
              score: 8.3,
              confidence: 89,
              lastUpdate: new Date(Date.now() - 4 * 60 * 60 * 1000),
              trend: 'stable',
              insights: [
                'Property value stable within market range',
                'Comparable sales support current valuation'
              ],
              riskFactors: [
                'Local market showing signs of cooling'
              ]
            }
          ],
          alerts: [
            {
              id: 'alert_001',
              type: 'validator_update',
              severity: 'info',
              title: 'Validator Score Updated',
              message: 'PropertyVault Validator increased score to 9.1 (+0.3)',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
              actionRequired: false
            },
            {
              id: 'alert_002',
              type: 'market_alert',
              severity: 'warning',
              title: 'High Trading Volume',
              message: '24h volume 3x higher than average - monitor for unusual activity',
              timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
              actionRequired: true
            }
          ]
        },
        {
          assetId: 'asset_002',
          assetName: 'Industrial Warehouse Complex',
          tokenSymbol: 'IWCX',
          status: 'active',
          metrics: {
            totalValue: '$3,200,000',
            tokenPrice: '$3.20',
            totalTokens: '1,000,000',
            circulatingTokens: '600,000',
            marketCap: '$1,920,000',
            volume24h: '$28,000',
            priceChange24h: -1.2,
            holders: 89,
            avgValidatorScore: 8.9,
            lastUpdated: new Date()
          },
          validatorInsights: [
            {
              validatorId: 'val_003',
              validatorName: 'Industrial Asset Pros',
              score: 9.2,
              confidence: 96,
              lastUpdate: new Date(Date.now() - 1 * 60 * 60 * 1000),
              trend: 'up',
              insights: [
                'New logistics hub development nearby',
                'Demand for warehouse space increasing',
                'Recent infrastructure improvements'
              ],
              riskFactors: []
            }
          ],
          alerts: [
            {
              id: 'alert_003',
              type: 'compliance',
              severity: 'warning',
              title: 'Annual Compliance Review Due',
              message: 'Annual compliance documentation due in 30 days',
              timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
              actionRequired: true
            }
          ]
        }
      ];
      
      setPortfolio(mockPortfolio);
      setSelectedAsset(mockPortfolio[0]);
    } catch (error) {
      console.error('Failed to load asset portfolio:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshMetrics = async () => {
    setIsRefreshing(true);
    try {
      // Simulate metrics refresh
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setPortfolio(prev => prev.map(asset => ({
        ...asset,
        metrics: {
          ...asset.metrics,
          lastUpdated: new Date()
        }
      })));
    } catch (error) {
      console.error('Failed to refresh metrics:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const getAlertIcon = (type: AssetAlert['type']) => {
    switch (type) {
      case 'price_change':
        return <TrendingUp className="h-4 w-4" />;
      case 'validator_update':
        return <Star className="h-4 w-4" />;
      case 'compliance':
        return <AlertCircle className="h-4 w-4" />;
      case 'market_alert':
        return <Activity className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getAlertColor = (severity: AssetAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'warning':
        return 'text-amber-600 bg-amber-100 border-amber-200';
      case 'info':
        return 'text-blue-600 bg-blue-100 border-blue-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const formatPercentage = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;

  if (isLoading) {
    return (
      <Layout>
        <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-48 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
                <Building className="h-8 w-8 text-blue-600" />
                <span>Asset Management</span>
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                Monitor and manage your tokenized assets with real-time validator insights
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={refreshMetrics}
                disabled={isRefreshing}
                className="flex items-center space-x-2"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </Button>
              <Button
                onClick={() => navigate('/issuer/submit-asset')}
                className="flex items-center space-x-2"
              >
                <Building className="h-4 w-4" />
                <span>Add Asset</span>
              </Button>
            </div>
          </div>

          {/* Portfolio Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Portfolio Value</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ${(portfolio.reduce((sum, asset) => 
                        sum + parseFloat(asset.metrics.marketCap.replace(/[$,]/g, '')), 0
                      ) / 1000000).toFixed(2)}M
                    </p>
                  </div>
                  <Wallet className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Assets</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {portfolio.filter(a => a.status === 'active').length}
                    </p>
                  </div>
                  <Building className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Holders</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {portfolio.reduce((sum, asset) => sum + asset.metrics.holders, 0)}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Validator Score</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {(portfolio.reduce((sum, asset) => sum + asset.metrics.avgValidatorScore, 0) / portfolio.length).toFixed(1)}
                    </p>
                  </div>
                  <Star className="h-8 w-8 text-amber-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Asset List */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Your Assets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {portfolio.map((asset) => (
                      <div
                        key={asset.assetId}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedAsset?.assetId === asset.assetId
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedAsset(asset)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{asset.assetName}</h3>
                            <p className="text-sm text-gray-600">{asset.tokenSymbol}</p>
                            <div className="flex items-center space-x-4 mt-2">
                              <span className="text-sm font-medium text-gray-900">
                                {asset.metrics.tokenPrice}
                              </span>
                              <span className={`text-sm flex items-center space-x-1 ${
                                asset.metrics.priceChange24h >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {asset.metrics.priceChange24h >= 0 ? (
                                  <ArrowUpRight className="h-3 w-3" />
                                ) : (
                                  <ArrowDownRight className="h-3 w-3" />
                                )}
                                <span>{formatPercentage(asset.metrics.priceChange24h)}</span>
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1">
                              <Star className="h-4 w-4 text-amber-500" />
                              <span className="text-sm font-medium">{asset.metrics.avgValidatorScore}</span>
                            </div>
                            {asset.alerts.filter(a => a.actionRequired).length > 0 && (
                              <AlertCircle className="h-4 w-4 text-amber-500" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Selected Asset Details */}
            <div className="lg:col-span-2">
              {selectedAsset && (
                <div className="space-y-6">
                  {/* Asset Metrics */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{selectedAsset.assetName} ({selectedAsset.tokenSymbol})</span>
                        <div className="flex items-center space-x-2">
                          <select
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value as any)}
                            className="text-sm border border-gray-300 rounded px-2 py-1"
                          >
                            <option value="24h">24h</option>
                            <option value="7d">7d</option>
                            <option value="30d">30d</option>
                            <option value="1y">1y</option>
                          </select>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div>
                          <p className="text-sm text-gray-600">Token Price</p>
                          <div className="flex items-center space-x-2">
                            <p className="text-xl font-bold text-gray-900">
                              {selectedAsset.metrics.tokenPrice}
                            </p>
                            <span className={`text-sm flex items-center space-x-1 ${
                              selectedAsset.metrics.priceChange24h >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {selectedAsset.metrics.priceChange24h >= 0 ? (
                                <TrendingUp className="h-3 w-3" />
                              ) : (
                                <TrendingDown className="h-3 w-3" />
                              )}
                              <span>{formatPercentage(selectedAsset.metrics.priceChange24h)}</span>
                            </span>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600">Market Cap</p>
                          <p className="text-xl font-bold text-gray-900">
                            {selectedAsset.metrics.marketCap}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600">24h Volume</p>
                          <p className="text-xl font-bold text-gray-900">
                            {selectedAsset.metrics.volume24h}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm text-gray-600">Holders</p>
                          <p className="text-xl font-bold text-gray-900">
                            {selectedAsset.metrics.holders}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Validator Insights */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Eye className="h-5 w-5 text-blue-600" />
                        <span>Validator Insights</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        {selectedAsset.validatorInsights.map((insight) => (
                          <div key={insight.validatorId} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2">
                                  <Star className="h-5 w-5 text-amber-500" />
                                  <span className="font-semibold text-gray-900">
                                    {insight.validatorName}
                                  </span>
                                </div>
                                <span className="text-lg font-bold text-gray-900">
                                  {insight.score}/10
                                </span>
                                <span className="text-sm text-gray-600">
                                  ({insight.confidence}% confidence)
                                </span>
                              </div>
                              <div className={`flex items-center space-x-1 ${
                                insight.trend === 'up' ? 'text-green-600' : 
                                insight.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                              }`}>
                                {insight.trend === 'up' ? (
                                  <TrendingUp className="h-4 w-4" />
                                ) : insight.trend === 'down' ? (
                                  <TrendingDown className="h-4 w-4" />
                                ) : (
                                  <Activity className="h-4 w-4" />
                                )}
                                <span className="text-sm capitalize">{insight.trend}</span>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium text-green-800 mb-2">Positive Insights</h4>
                                <ul className="space-y-1">
                                  {insight.insights.map((item, index) => (
                                    <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                                      <CheckCircle className="h-3 w-3 text-green-600 mt-1 flex-shrink-0" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              
                              {insight.riskFactors.length > 0 && (
                                <div>
                                  <h4 className="font-medium text-amber-800 mb-2">Risk Factors</h4>
                                  <ul className="space-y-1">
                                    {insight.riskFactors.map((item, index) => (
                                      <li key={index} className="text-sm text-gray-700 flex items-start space-x-2">
                                        <AlertCircle className="h-3 w-3 text-amber-600 mt-1 flex-shrink-0" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                            
                            <div className="mt-3 text-xs text-gray-500">
                              Last updated: {insight.lastUpdate.toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Active Alerts */}
                  {selectedAsset.alerts.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <AlertCircle className="h-5 w-5 text-amber-600" />
                          <span>Active Alerts</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {selectedAsset.alerts.map((alert) => (
                            <div
                              key={alert.id}
                              className={`p-4 rounded-lg border-2 ${getAlertColor(alert.severity)}`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-start space-x-3">
                                  {getAlertIcon(alert.type)}
                                  <div>
                                    <h3 className="font-semibold">{alert.title}</h3>
                                    <p className="text-sm mt-1">{alert.message}</p>
                                    <p className="text-xs mt-2 opacity-75">
                                      {alert.timestamp.toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                {alert.actionRequired && (
                                  <Button size="sm" variant="outline">
                                    Take Action
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};
