import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Calculator,
  Target,
  Activity,
  Zap,
  Eye,
  ExternalLink,
  Info,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { useInvestorOperations, InvestorAsset } from '../../../hooks/contracts/useInvestorOperations';

interface TradeOrder {
  id: string;
  type: 'buy' | 'sell';
  assetId: number;
  assetName: string;
  amount: number;
  pricePerToken: string;
  totalValue: string;
  status: 'pending' | 'filled' | 'cancelled';
  timestamp: string;
}

export const InvestorActiveTradingStage: React.FC = () => {
  const navigate = useNavigate();
  const { assetId } = useParams<{ assetId: string }>();
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [orderAmount, setOrderAmount] = useState<number>(0);
  const [orderPrice, setOrderPrice] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOrderBook, setShowOrderBook] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1H' | '1D' | '1W' | '1M'>('1D');

  const {
    verifiedAssets,
    portfolio,
    isLoading,
    createBuyOrder,
    createSellOrder,
    refreshData,
    error,
  } = useInvestorOperations();

  const selectedAsset = assetId ? verifiedAssets.find(a => a.id === parseInt(assetId)) : null;
  const userPosition = selectedAsset ? portfolio.find(p => p.assetId === selectedAsset.id) : null;

  // Mock trade orders for demonstration
  const [recentOrders] = useState<TradeOrder[]>([
    {
      id: '1',
      type: 'buy',
      assetId: 1,
      assetName: 'Downtown Commercial Complex',
      amount: 50,
      pricePerToken: '$250.00',
      totalValue: '$12,500',
      status: 'filled',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      type: 'sell',
      assetId: 2,
      assetName: 'Residential Apartment Building',
      amount: 25,
      pricePerToken: '$180.50',
      totalValue: '$4,512.50',
      status: 'pending',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
  ]);

  // Mock market data
  const [marketData] = useState({
    currentPrice: selectedAsset ? parseFloat(selectedAsset.pricePerToken.replace('$', '')) : 0,
    priceChange24h: (Math.random() - 0.5) * 20,
    volume24h: Math.random() * 500000 + 100000,
    marketCap: Math.random() * 10000000 + 1000000,
    high24h: 0,
    low24h: 0,
  });

  useEffect(() => {
    refreshData();
    if (selectedAsset) {
      marketData.high24h = marketData.currentPrice * (1 + Math.random() * 0.1);
      marketData.low24h = marketData.currentPrice * (1 - Math.random() * 0.1);
    }
  }, [refreshData, selectedAsset]);

  useEffect(() => {
    if (selectedAsset && !orderPrice) {
      setOrderPrice(selectedAsset.pricePerToken.replace('$', ''));
    }
  }, [selectedAsset, orderPrice]);

  const handleTrade = async () => {
    if (!selectedAsset || !orderAmount || !orderPrice) return;

    setIsProcessing(true);
    try {
      if (activeTab === 'buy') {
        await createBuyOrder(selectedAsset.id, orderAmount, orderPrice);
      } else {
        await createSellOrder(selectedAsset.id, orderAmount, orderPrice);
      }
      
      // Reset form
      setOrderAmount(0);
      setOrderPrice(selectedAsset.pricePerToken.replace('$', ''));
      
      // Refresh data
      await refreshData();
    } catch (error) {
      console.error('Trade failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const calculateTotal = () => {
    return orderAmount * parseFloat(orderPrice || '0');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'filled': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isPriceUp = marketData.priceChange24h >= 0;

  if (!selectedAsset) {
    return <AssetSelectionView onSelectAsset={(id) => navigate(`/investor/trade/${id}`)} />;
  }

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/investor/portfolio')}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Portfolio
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{selectedAsset.name}</h1>
              <p className="text-gray-500">Active Trading • {selectedAsset.location}</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={refreshData} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button 
              variant="outline" 
              onClick={() => navigate(`/assets/${selectedAsset.id}`)}
            >
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </Button>
          </div>
        </div>
      </div>

      {/* Price Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Price</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${marketData.currentPrice.toFixed(2)}
                </p>
                <p className={`text-xs flex items-center ${isPriceUp ? 'text-green-600' : 'text-red-600'}`}>
                  {isPriceUp ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                  {isPriceUp ? '+' : ''}{marketData.priceChange24h.toFixed(2)}%
                </p>
              </div>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                isPriceUp ? 'bg-green-100' : 'bg-red-100'
              }`}>
                {isPriceUp ? 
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
                <p className="text-sm font-medium text-gray-600">24h Volume</p>
                <p className="text-xl font-bold text-gray-900">
                  ${marketData.volume24h.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">Trading volume</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                <BarChart3 className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">24h High/Low</p>
                <p className="text-lg font-bold text-gray-900">
                  ${marketData.high24h.toFixed(2)}
                </p>
                <p className="text-sm text-gray-500">
                  ${marketData.low24h.toFixed(2)}
                </p>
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
                <p className="text-sm font-medium text-gray-600">Available Tokens</p>
                <p className="text-xl font-bold text-gray-900">
                  {selectedAsset.availableTokens.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  {((selectedAsset.availableTokens / selectedAsset.totalTokens) * 100).toFixed(1)}% available
                </p>
              </div>
              <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                <Target className="h-4 w-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Trading Interface */}
        <div className="lg:col-span-2 space-y-6">
          {/* Price Chart */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Price Chart</CardTitle>
                <div className="flex space-x-1">
                  {(['1H', '1D', '1W', '1M'] as const).map((timeframe) => (
                    <button
                      key={timeframe}
                      onClick={() => setSelectedTimeframe(timeframe)}
                      className={`px-3 py-1 text-xs rounded ${
                        selectedTimeframe === timeframe
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {timeframe}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gray-50 rounded-md flex items-center justify-center">
                <p className="text-gray-500">Price chart for {selectedTimeframe} timeframe</p>
              </div>
            </CardContent>
          </Card>

          {/* Order Form */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Place Order</CardTitle>
                <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setActiveTab('buy')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'buy'
                        ? 'bg-green-500 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Buy
                  </button>
                  <button
                    onClick={() => setActiveTab('sell')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'sell'
                        ? 'bg-red-500 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Sell
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeTab === 'sell' && !userPosition && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3" />
                      <p className="text-yellow-800 text-sm">
                        You don't own any tokens of this asset. You can only sell assets you own.
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (Tokens)
                    </label>
                    <input
                      type="number"
                      value={orderAmount}
                      onChange={(e) => setOrderAmount(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                      placeholder="0"
                      min="1"
                      max={activeTab === 'sell' ? (userPosition?.tokensOwned || 0) : selectedAsset.availableTokens}
                    />
                    {activeTab === 'sell' && userPosition && (
                      <p className="text-xs text-gray-500 mt-1">
                        Available: {userPosition.tokensOwned.toLocaleString()} tokens
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price per Token ($)
                    </label>
                    <input
                      type="number"
                      value={orderPrice}
                      onChange={(e) => setOrderPrice(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Market: ${marketData.currentPrice.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Total Value:</span>
                    <span className="text-lg font-bold text-gray-900">
                      ${calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800 text-sm">{error.message}</p>
                  </div>
                )}

                <Button
                  onClick={handleTrade}
                  disabled={
                    !!(
                      isProcessing || 
                      !orderAmount || 
                      !orderPrice || 
                      (activeTab === 'sell' && !userPosition) ||
                      (activeTab === 'sell' && userPosition && orderAmount > userPosition.tokensOwned)
                    )
                  }
                  className={`w-full ${
                    activeTab === 'buy' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {isProcessing ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : activeTab === 'buy' ? (
                    <ArrowUpRight className="h-4 w-4 mr-2" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 mr-2" />
                  )}
                  {isProcessing ? 'Processing...' : `${activeTab === 'buy' ? 'Buy' : 'Sell'} Tokens`}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Position Summary */}
          {userPosition && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Your Position
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Tokens Owned</span>
                    <span className="font-medium">{userPosition.tokensOwned.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Investment</span>
                    <span className="font-medium">{userPosition.investmentAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Current Value</span>
                    <span className="font-medium">{userPosition.currentValue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">P&L</span>
                    <span className={`font-medium ${
                      userPosition.gainPercentage >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {userPosition.unrealizedGain} ({userPosition.gainPercentage >= 0 ? '+' : ''}{userPosition.gainPercentage.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Book */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Order Book
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowOrderBook(!showOrderBook)}
                >
                  {showOrderBook ? 'Hide' : 'Show'}
                </Button>
              </div>
            </CardHeader>
            {showOrderBook && (
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-green-600 mb-2">Buy Orders</h4>
                    <div className="space-y-1">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span>${(marketData.currentPrice - (i + 1) * 5).toFixed(2)}</span>
                          <span>{Math.floor(Math.random() * 100 + 10)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-red-600 mb-2">Sell Orders</h4>
                    <div className="space-y-1">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span>${(marketData.currentPrice + (i + 1) * 5).toFixed(2)}</span>
                          <span>{Math.floor(Math.random() * 100 + 10)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Recent Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentOrders.slice(0, 3).map((order) => (
                  <div key={order.id} className="border-b border-gray-100 pb-3 last:border-b-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <Badge className={`text-xs ${
                          order.type === 'buy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {order.type.toUpperCase()}
                        </Badge>
                        <Badge className={`text-xs ${getStatusColor(order.status)}`}>
                          {order.status}
                        </Badge>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(order.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900">{order.amount} tokens</p>
                    <p className="text-xs text-gray-600">@ {order.pricePerToken}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

// Asset Selection View Component
const AssetSelectionView: React.FC<{ onSelectAsset: (assetId: number) => void }> = ({ onSelectAsset }) => {
  const navigate = useNavigate();
  const { verifiedAssets, portfolio, refreshData } = useInvestorOperations();

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Assets user owns
  const ownedAssets = verifiedAssets.filter(asset => 
    portfolio.some(position => position.assetId === asset.id)
  );

  // All tradeable assets
  const tradeableAssets = verifiedAssets.filter(asset => asset.status === 'live');

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Select Asset to Trade</h1>
            <p className="mt-1 text-gray-500">Choose an asset to start trading</p>
          </div>
          <Button onClick={() => navigate('/investor/portfolio')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Portfolio
          </Button>
        </div>
      </div>

      {/* Your Assets */}
      {ownedAssets.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Assets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ownedAssets.map((asset) => (
              <TradingAssetCard 
                key={asset.id} 
                asset={asset} 
                onSelect={onSelectAsset}
                owned={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* All Tradeable Assets */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">All Tradeable Assets</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tradeableAssets.map((asset) => (
            <TradingAssetCard 
              key={asset.id} 
              asset={asset} 
              onSelect={onSelectAsset}
              owned={portfolio.some(p => p.assetId === asset.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Trading Asset Card Component
const TradingAssetCard: React.FC<{ 
  asset: InvestorAsset; 
  onSelect: (assetId: number) => void;
  owned: boolean;
}> = ({ asset, onSelect, owned }) => {
  const mockPriceChange = (Math.random() - 0.5) * 10;
  const isPriceUp = mockPriceChange >= 0;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="cursor-pointer"
      onClick={() => onSelect(asset.id)}
    >
      <Card className="hover:shadow-lg transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="font-medium text-gray-900 mb-1">{asset.name}</h3>
              <p className="text-sm text-gray-500">{asset.location}</p>
            </div>
            {owned && (
              <Badge className="bg-blue-100 text-blue-800">Owned</Badge>
            )}
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Price</span>
              <span className="font-medium">{asset.pricePerToken}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">24h Change</span>
              <span className={`font-medium flex items-center ${
                isPriceUp ? 'text-green-600' : 'text-red-600'
              }`}>
                {isPriceUp ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                {isPriceUp ? '+' : ''}{mockPriceChange.toFixed(2)}%
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">APY</span>
              <span className="font-medium text-blue-600">{asset.apy.toFixed(1)}%</span>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <Button size="sm" className="w-full">
              <Zap className="h-4 w-4 mr-2" />
              Start Trading
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
