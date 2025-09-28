import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Star,
  TrendingUp,
  Target,
  BarChart3,
  MapPin,
  Eye,
  BookOpen,
  ArrowRight,
  DollarSign,
  Shield,
  Clock,
  Award,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { useInvestorOperations, InvestorAsset } from '../../../hooks/contracts/useInvestorOperations';

export const InvestorDiscoveryStage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'trending' | 'new' | 'high-yield'>('all');
  const [showEducationalContent, setShowEducationalContent] = useState(true);

  const {
    marketMetrics,
    filters,
    isLoading,
    getFilteredAssets,
    getLiveAssets,
    getTopPerformingAssets,
    getHighYieldAssets,
    updateFilters,
    resetFilters,
    refreshData,
  } = useInvestorOperations();

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const filteredAssets = getFilteredAssets().filter((asset: InvestorAsset) =>
    asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    asset.issuerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const trendingAssets = getTopPerformingAssets();
  const highYieldAssets = getHighYieldAssets();
  const newAssets = getLiveAssets().slice(0, 3);

  const getCategoryAssets = () => {
    switch (selectedCategory) {
      case 'trending':
        return trendingAssets;
      case 'new':
        return newAssets;
      case 'high-yield':
        return highYieldAssets;
      default:
        return filteredAssets;
    }
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-100 text-green-800 border-green-200';
      case 'funding': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'sold_out': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Asset Discovery</h1>
            <p className="mt-1 text-gray-500">
              Explore verified real estate assets and build your investment portfolio
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={refreshData} disabled={isLoading}>
              <BarChart3 className={`h-4 w-4 mr-2 ${isLoading ? 'animate-pulse' : ''}`} />
              Refresh
            </Button>
            <Button onClick={() => navigate('/investor/portfolio')}>
              <Target className="h-4 w-4 mr-2" />
              View Portfolio
            </Button>
          </div>
        </div>
      </div>

      {/* Educational Banner */}
      {showEducationalContent && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex">
                  <BookOpen className="h-6 w-6 text-blue-600 mr-3 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-blue-900 mb-2">New to Real Estate Investing?</h3>
                    <p className="text-blue-800 text-sm mb-3">
                      Learn about risk assessment, diversification strategies, and how to read our verified asset reports.
                    </p>
                    <div className="flex space-x-3">
                      <Button size="sm" variant="outline" className="border-blue-300 text-blue-700">
                        <Shield className="h-4 w-4 mr-1" />
                        Understanding Risk Scores
                      </Button>
                      <Button size="sm" variant="outline" className="border-blue-300 text-blue-700">
                        <Award className="h-4 w-4 mr-1" />
                        Validator Quality Guide
                      </Button>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEducationalContent(false)}
                >
                  ×
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Assets</p>
                <p className="text-2xl font-bold text-gray-900">
                  {marketMetrics ? marketMetrics.totalAssets : '--'}
                </p>
                <p className="text-xs text-gray-500">Available to invest</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Target className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg APY</p>
                <p className="text-2xl font-bold text-gray-900">
                  {marketMetrics ? `${marketMetrics.averageApy}%` : '--%'}
                </p>
                <p className="text-xs text-gray-500">Platform average</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Volume</p>
                <p className="text-2xl font-bold text-gray-900">
                  {marketMetrics ? marketMetrics.monthlyVolume : '--'}
                </p>
                <p className="text-xs text-gray-500">This month</p>
              </div>
              <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                <BarChart3 className="h-4 w-4 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Investors</p>
                <p className="text-2xl font-bold text-gray-900">
                  {marketMetrics ? marketMetrics.totalInvestors.toLocaleString() : '--'}
                </p>
                <p className="text-xs text-gray-500">Platform wide</p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Star className="h-4 w-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Tabs */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'all', label: 'All Assets', count: filteredAssets.length },
            { id: 'trending', label: 'Trending', count: trendingAssets.length },
            { id: 'new', label: 'New Listings', count: newAssets.length },
            { id: 'high-yield', label: 'High Yield', count: highYieldAssets.length }
          ].map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id as any)}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {category.label}
              <span className="ml-1 text-xs text-gray-500">({category.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search assets by name, location, or issuer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {(filters.assetType !== 'all' || filters.riskLevel !== 'all' || filters.minApy > 0) && (
            <Badge className="ml-2 bg-blue-100 text-blue-800">Active</Badge>
          )}
        </Button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-6"
        >
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Asset Type</label>
                  <select
                    value={filters.assetType}
                    onChange={(e) => updateFilters({ assetType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Types</option>
                    <option value="Commercial Real Estate">Commercial</option>
                    <option value="Residential Real Estate">Residential</option>
                    <option value="Industrial Real Estate">Industrial</option>
                    <option value="Land">Land</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Risk Level</label>
                  <select
                    value={filters.riskLevel}
                    onChange={(e) => updateFilters({ riskLevel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Levels</option>
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Min APY (%)</label>
                  <input
                    type="number"
                    value={filters.minApy}
                    onChange={(e) => updateFilters({ minApy: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                    min="0"
                    max="20"
                    step="0.1"
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={resetFilters} variant="outline" className="w-full">
                    Reset Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Asset Grid */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {selectedCategory === 'all' ? 'All Assets' : 
             selectedCategory === 'trending' ? 'Trending Assets' :
             selectedCategory === 'new' ? 'New Listings' : 'High Yield Opportunities'}
          </h2>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>{getCategoryAssets().length} assets found</span>
          </div>
        </div>
        
        {getCategoryAssets().length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {getCategoryAssets().map((asset: InvestorAsset) => (
              <AssetDiscoveryCard key={asset.id} asset={asset} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No assets found</h3>
              <p className="text-gray-500 mb-6">
                Try adjusting your search criteria or filters
              </p>
              <Button onClick={resetFilters}>
                Reset Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Start Guide */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-blue-900 mb-2">Ready to start investing?</h3>
              <p className="text-blue-800 text-sm mb-4">
                Build a diversified portfolio with our curated selection of verified real estate assets.
              </p>
              <div className="flex space-x-3">
                <Button 
                  size="sm" 
                  onClick={() => navigate('/investor/portfolio')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <DollarSign className="h-4 w-4 mr-1" />
                  Start Building Portfolio
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="border-blue-300 text-blue-700"
                >
                  <Clock className="h-4 w-4 mr-1" />
                  Learn About Risk Scores
                </Button>
              </div>
            </div>
            <ArrowRight className="h-8 w-8 text-blue-600" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Asset Discovery Card Component
const AssetDiscoveryCard: React.FC<{ asset: InvestorAsset }> = ({ asset }) => {
  const navigate = useNavigate();

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-green-100 text-green-800 border-green-200';
      case 'funding': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'sold_out': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getAvailabilityPercentage = () => {
    return ((asset.availableTokens / asset.totalTokens) * 100).toFixed(1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="cursor-pointer"
    >
      <Card className="hover:shadow-lg transition-shadow h-full">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900 mb-1">{asset.name}</h3>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <MapPin className="h-3 w-3" />
                <span>{asset.location}</span>
              </div>
            </div>
            <div className="flex space-x-1">
              <Badge className={`text-xs ${getStatusColor(asset.status)}`}>
                {asset.status.replace('_', ' ')}
              </Badge>
              <Badge className={`text-xs ${getRiskLevelColor(asset.riskLevel)}`}>
                {asset.riskLevel}
              </Badge>
            </div>
          </div>
          
          <div className="space-y-3 mb-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Asset Value</span>
              <span className="font-medium">{asset.estimatedValue}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Token Price</span>
              <span className="font-medium">{asset.pricePerToken}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">APY</span>
              <span className="font-medium text-green-600">{asset.apy.toFixed(1)}%</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Quality Score</span>
              <div className="flex items-center">
                <span className="font-medium mr-1">{asset.overallScore}/100</span>
                <Star className="h-3 w-3 text-yellow-500" />
              </div>
            </div>

            {asset.status !== 'sold_out' && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Availability</span>
                  <span>{getAvailabilityPercentage()}% available</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${getAvailabilityPercentage()}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>{asset.availableTokens.toLocaleString()} available</span>
                  <span>{asset.totalTokens.toLocaleString()} total</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between text-xs text-gray-500 mb-3">
              <span>By {asset.issuerName}</span>
              <span>Verified {new Date(asset.verificationDate).toLocaleDateString()}</span>
            </div>
            
            <div className="flex space-x-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => navigate(`/assets/${asset.id}`)}
                className="flex-1"
              >
                <Eye className="h-4 w-4 mr-1" />
                View Details
              </Button>
              {asset.status === 'live' && (
                <Button 
                  size="sm" 
                  onClick={() => navigate(`/investor/invest/${asset.id}`)}
                  className="flex-1"
                >
                  <DollarSign className="h-4 w-4 mr-1" />
                  Invest
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
