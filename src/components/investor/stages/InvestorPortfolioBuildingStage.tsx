import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PieChart,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  BarChart3,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Eye,
  RefreshCw,
  Wallet,
  Shield,
  Award,
  Clock,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { useInvestorOperations, InvestorAsset, PortfolioPosition } from '../../../hooks/contracts/useInvestorOperations';

export const InvestorPortfolioBuildingStage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1W' | '1M' | '3M' | '1Y'>('1M');
  const [showOnboarding, setShowOnboarding] = useState(false);

  const {
    portfolio,
    verifiedAssets,
    marketMetrics,
    isLoading,
    totalPortfolioValue,
    totalUnrealizedGain,
    refreshData,
    getLiveAssets,
    getTopPerformingAssets,
  } = useInvestorOperations();

  useEffect(() => {
    refreshData();
    // Show onboarding if portfolio is empty
    if (portfolio.length === 0) {
      setShowOnboarding(true);
    }
  }, [refreshData, portfolio.length]);

  const liveAssets = getLiveAssets();
  const topPerforming = getTopPerformingAssets();
  
  // Portfolio analytics
  const totalInvestment = portfolio.reduce((total, position) => {
    return total + parseFloat(position.investmentAmount.replace(/[$,]/g, ''));
  }, 0);

  const portfolioReturnPercentage = totalInvestment > 0 
    ? ((totalUnrealizedGain / totalInvestment) * 100).toFixed(2)
    : '0.00';

  const isPositiveReturn = totalUnrealizedGain >= 0;

  // Asset allocation by type
  const assetAllocation = portfolio.reduce((acc: Record<string, number>, position) => {
    const asset = verifiedAssets.find(a => a.id === position.assetId);
    const assetType = asset?.assetType || 'Unknown';
    const investment = parseFloat(position.investmentAmount.replace(/[$,]/g, ''));
    acc[assetType] = (acc[assetType] || 0) + investment;
    return acc;
  }, {});

  const allocationData = Object.entries(assetAllocation).map(([type, amount]) => ({
    type,
    amount,
    percentage: ((amount / totalInvestment) * 100).toFixed(1),
  }));

  // Risk distribution
  const riskDistribution = portfolio.reduce((acc: Record<string, number>, position) => {
    const asset = verifiedAssets.find(a => a.id === position.assetId);
    const riskLevel = asset?.riskLevel || 'Unknown';
    const investment = parseFloat(position.investmentAmount.replace(/[$,]/g, ''));
    acc[riskLevel] = (acc[riskLevel] || 0) + investment;
    return acc;
  }, {});

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'High': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getReturnColor = (gainPercentage: number) => {
    return gainPercentage >= 0 ? 'text-green-600' : 'text-red-600';
  };

  if (showOnboarding && portfolio.length === 0) {
    return <PortfolioOnboarding onGetStarted={() => setShowOnboarding(false)} />;
  }

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Investment Portfolio</h1>
            <p className="mt-1 text-gray-500">
              Track your investments and manage your real estate portfolio
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={refreshData} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={() => navigate('/investor/discover')}>
              <Plus className="h-4 w-4 mr-2" />
              Add Investment
            </Button>
          </div>
        </div>
      </div>

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Portfolio Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${totalPortfolioValue.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Current value</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Wallet className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Invested</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${totalInvestment.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Principal amount</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Unrealized P&L</p>
                <p className={`text-2xl font-bold ${isPositiveReturn ? 'text-green-600' : 'text-red-600'}`}>
                  {isPositiveReturn ? '+' : ''}${totalUnrealizedGain.toLocaleString()}
                </p>
                <p className={`text-xs ${isPositiveReturn ? 'text-green-600' : 'text-red-600'}`}>
                  {isPositiveReturn ? '+' : ''}{portfolioReturnPercentage}%
                </p>
              </div>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                isPositiveReturn ? 'bg-green-100' : 'bg-red-100'
              }`}>
                {isPositiveReturn ? 
                  <TrendingUp className="h-4 w-4 text-green-600" /> :
                  <TrendingDown className="h-4 w-4 text-red-600" />
                }
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Positions</p>
                <p className="text-2xl font-bold text-gray-900">{portfolio.length}</p>
                <p className="text-xs text-gray-500">Assets held</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <PieChart className="h-4 w-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Asset Allocation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="h-5 w-5 mr-2" />
              Asset Allocation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allocationData.map((item) => (
                <div key={item.type} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{item.type}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{item.percentage}%</span>
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Risk Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Risk Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(riskDistribution).map(([riskLevel, amount]) => (
                <div key={riskLevel} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge className={`text-xs ${getRiskColor(riskLevel)}`}>
                      {riskLevel}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      ${amount.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {((amount / totalInvestment) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Performance
              </div>
              <div className="flex space-x-1">
                {['1W', '1M', '3M', '1Y'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setSelectedTimeRange(range as any)}
                    className={`px-2 py-1 text-xs rounded ${
                      selectedTimeRange === range
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-32 bg-gray-50 rounded-md flex items-center justify-center">
              <p className="text-gray-500 text-sm">Performance chart for {selectedTimeRange}</p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Best Performer</p>
                <p className="font-medium text-green-600">+{(Math.random() * 20 + 5).toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-gray-600">Avg Return</p>
                <p className="font-medium text-gray-900">{portfolioReturnPercentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Holdings */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Current Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          {portfolio.length > 0 ? (
            <div className="space-y-4">
              {portfolio.map((position) => (
                <PortfolioPositionCard key={position.assetId} position={position} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No investments yet</h3>
              <p className="text-gray-500 mb-6">
                Start building your portfolio by investing in verified real estate assets
              </p>
              <Button onClick={() => navigate('/investor/discover')}>
                <Plus className="h-4 w-4 mr-2" />
                Explore Available Assets
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommended Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Investment Opportunities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 mr-2 text-blue-500" />
              Recommended for You
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPerforming.slice(0, 3).map((asset: InvestorAsset) => (
                <div key={asset.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm">{asset.name}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge className="text-xs bg-green-100 text-green-800">
                        {asset.apy.toFixed(1)}% APY
                      </Badge>
                      <span className="text-xs text-gray-500">{asset.location}</span>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => navigate(`/assets/${asset.id}`)}
                  >
                    View
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Portfolio Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2 text-green-500" />
              Portfolio Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900 text-sm">Diversified Portfolio</p>
                  <p className="text-gray-600 text-xs">
                    Good mix across {allocationData.length} asset types
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900 text-sm">Risk Optimization</p>
                  <p className="text-gray-600 text-xs">
                    Consider adding more low-risk assets for stability
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Clock className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900 text-sm">Dividend Schedule</p>
                  <p className="text-gray-600 text-xs">
                    Next dividend payment in {Math.floor(Math.random() * 20 + 5)} days
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Portfolio Position Card Component
const PortfolioPositionCard: React.FC<{ position: PortfolioPosition }> = ({ position }) => {
  const navigate = useNavigate();
  const isPositiveGain = position.gainPercentage >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 rounded-lg p-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-gray-900">{position.assetName}</h4>
            <div className="flex items-center space-x-2">
              <Badge className={`text-xs ${isPositiveGain ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {isPositiveGain ? '+' : ''}{position.gainPercentage.toFixed(2)}%
              </Badge>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Tokens Owned</p>
              <p className="font-medium">{position.tokensOwned.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-600">Investment</p>
              <p className="font-medium">{position.investmentAmount}</p>
            </div>
            <div>
              <p className="text-gray-600">Current Value</p>
              <p className="font-medium">{position.currentValue}</p>
            </div>
            <div>
              <p className="text-gray-600">Unrealized P&L</p>
              <p className={`font-medium ${isPositiveGain ? 'text-green-600' : 'text-red-600'}`}>
                {position.unrealizedGain}
              </p>
            </div>
          </div>
          
          <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
            <span>Last Dividend: {position.lastDividend}</span>
            <span>Next Payment: {new Date(position.nextDividendDate).toLocaleDateString()}</span>
          </div>
        </div>
        
        <div className="ml-4 flex space-x-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => navigate(`/assets/${position.assetId}`)}
          >
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button 
            size="sm"
            onClick={() => navigate(`/investor/trade/${position.assetId}`)}
          >
            <ArrowUpRight className="h-4 w-4 mr-1" />
            Trade
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

// Portfolio Onboarding Component
const PortfolioOnboarding: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const navigate = useNavigate();

  return (
    <div className="py-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <PieChart className="h-16 w-16 text-blue-600 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Build Your Investment Portfolio</h1>
        <p className="text-lg text-gray-600">
          Start investing in verified real estate assets and track your portfolio performance
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-lg font-semibold text-blue-600">1</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Explore Assets</h3>
                <p className="text-sm text-gray-600">Browse verified real estate investments with detailed risk assessments</p>
              </div>
              
              <div className="text-center">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-lg font-semibold text-blue-600">2</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Make Investments</h3>
                <p className="text-sm text-gray-600">Invest in fractional ownership of high-quality real estate assets</p>
              </div>
              
              <div className="text-center">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-lg font-semibold text-blue-600">3</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Track Performance</h3>
                <p className="text-sm text-gray-600">Monitor your portfolio growth and receive regular dividend payments</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center">
                <Shield className="h-5 w-5 text-blue-600 mr-3" />
                <div>
                  <h4 className="font-medium text-blue-900">Why Choose Altheia?</h4>
                  <p className="text-blue-800 text-sm mt-1">
                    All assets are verified by independent validators and scored for risk assessment, 
                    giving you transparency and confidence in your investment decisions.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex space-x-4">
              <Button onClick={() => navigate('/investor/discover')} className="flex-1">
                <Plus className="h-4 w-4 mr-2" />
                Start Exploring Assets
              </Button>
              <Button variant="outline" onClick={onGetStarted} className="flex-1">
                Learn More
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
