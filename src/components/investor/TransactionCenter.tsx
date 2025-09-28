import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Info,
  Calculator,
  Wallet,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { TokenAmountInput } from '../ui/TokenAmountInput';
import { TransactionSummary } from '../ui/TransactionSummary';
import { formatEther } from 'viem';

interface AssetData {
  id: string;
  name: string;
  symbol: string;
  currentPrice: number;
  priceChange24h: number;
  volume24h: number;
  marketCap: number;
  totalSupply: number;
  availableShares: number;
  minimumOrder: number;
  expectedYield: number;
  riskScore: number;
  lastUpdate: string;
}

interface OrderData {
  type: 'buy' | 'sell';
  orderType: 'market' | 'limit';
  quantity: string;
  limitPrice?: string;
  totalValue: number;
  estimatedFees: number;
  slippage: number;
}

interface TransactionCenterProps {
  assetId: string;
  userBalance?: bigint;
  onTransactionComplete?: (transaction: any) => void;
}

const MOCK_ASSET: AssetData = {
  id: '1',
  name: 'Manhattan Office Complex',
  symbol: 'MOC',
  currentPrice: 500.00,
  priceChange24h: 2.5,
  volume24h: 1250000,
  marketCap: 50000000,
  totalSupply: 100000,
  availableShares: 15000,
  minimumOrder: 2,
  expectedYield: 8.5,
  riskScore: 3,
  lastUpdate: new Date().toISOString(),
};

export const TransactionCenter: React.FC<TransactionCenterProps> = ({
  userBalance = BigInt(0),
  onTransactionComplete
}) => {
  const [assetData, setAssetData] = useState<AssetData>(MOCK_ASSET);
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [orderData, setOrderData] = useState<OrderData>({
    type: 'buy',
    orderType: 'market',
    quantity: '',
    totalValue: 0,
    estimatedFees: 0,
    slippage: 0.5,
  });
  const [isExecuting, setIsExecuting] = useState(false);
  const [userAssetBalance] = useState(25); // Mock user asset balance
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    // Simulate real-time price updates
    const interval = setInterval(() => {
      setAssetData(prev => ({
        ...prev,
        currentPrice: prev.currentPrice + (Math.random() - 0.5) * 2,
        priceChange24h: prev.priceChange24h + (Math.random() - 0.5) * 0.5,
        lastUpdate: new Date().toISOString(),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Calculate total value and fees when quantity or price changes
    const quantity = parseFloat(orderData.quantity) || 0;
    const price = orderData.orderType === 'limit' && orderData.limitPrice 
      ? parseFloat(orderData.limitPrice) 
      : assetData.currentPrice;
    
    const totalValue = quantity * price;
    const estimatedFees = totalValue * 0.0025; // 0.25% fee
    
    setOrderData(prev => ({
      ...prev,
      totalValue,
      estimatedFees,
    }));
  }, [orderData.quantity, orderData.limitPrice, orderData.orderType, assetData.currentPrice]);

  const handleTabChange = (tab: 'buy' | 'sell') => {
    setActiveTab(tab);
    setOrderData(prev => ({ ...prev, type: tab, quantity: '' }));
  };

  const handleQuantityChange = (value: string) => {
    setOrderData(prev => ({ ...prev, quantity: value }));
  };

  const handleOrderTypeChange = (type: 'market' | 'limit') => {
    setOrderData(prev => ({ 
      ...prev, 
      orderType: type,
      limitPrice: type === 'limit' ? assetData.currentPrice.toString() : undefined
    }));
  };

  const setMaxQuantity = () => {
    if (activeTab === 'buy') {
      // Calculate max quantity based on available funds
      const maxQuantity = Math.floor(Number(formatEther(userBalance)) / assetData.currentPrice);
      setOrderData(prev => ({ ...prev, quantity: maxQuantity.toString() }));
    } else {
      // Set to user's asset balance for selling
      setOrderData(prev => ({ ...prev, quantity: userAssetBalance.toString() }));
    }
  };

  const validateOrder = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    const quantity = parseFloat(orderData.quantity) || 0;

    if (quantity <= 0) {
      errors.push('Quantity must be greater than 0');
    }

    if (quantity < assetData.minimumOrder) {
      errors.push(`Minimum order is ${assetData.minimumOrder} shares`);
    }

    if (activeTab === 'buy') {
      if (orderData.totalValue > Number(formatEther(userBalance))) {
        errors.push('Insufficient balance');
      }
      if (quantity > assetData.availableShares) {
        errors.push('Not enough shares available');
      }
    } else {
      if (quantity > userAssetBalance) {
        errors.push('Cannot sell more than you own');
      }
    }

    if (orderData.orderType === 'limit' && !orderData.limitPrice) {
      errors.push('Limit price is required');
    }

    return { isValid: errors.length === 0, errors };
  };

  const executeTransaction = async () => {
    const validation = validateOrder();
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }

    setIsExecuting(true);
    setShowConfirmation(true);

    // Simulate transaction execution
    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock transaction result
      const transaction = {
        id: Math.random().toString(36).substring(7),
        type: orderData.type,
        asset: assetData.symbol,
        quantity: parseFloat(orderData.quantity),
        price: orderData.orderType === 'limit' && orderData.limitPrice 
          ? parseFloat(orderData.limitPrice) 
          : assetData.currentPrice,
        totalValue: orderData.totalValue,
        fees: orderData.estimatedFees,
        timestamp: new Date().toISOString(),
        status: 'completed',
      };

      onTransactionComplete?.(transaction);
      
      // Reset form
      setOrderData(prev => ({ ...prev, quantity: '', limitPrice: undefined }));
      setShowConfirmation(false);
      
    } catch (error) {
      console.error('Transaction failed:', error);
    } finally {
      setIsExecuting(false);
    }
  };

  const getPriceChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getPriceChangeIcon = (change: number) => {
    return change >= 0 ? TrendingUp : TrendingDown;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Asset Overview */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl">{assetData.name}</CardTitle>
              <p className="text-gray-600">{assetData.symbol}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">${assetData.currentPrice.toFixed(2)}</div>
              <div className={`flex items-center ${getPriceChangeColor(assetData.priceChange24h)}`}>
                {React.createElement(getPriceChangeIcon(assetData.priceChange24h), { className: 'w-4 h-4 mr-1' })}
                <span>{assetData.priceChange24h >= 0 ? '+' : ''}{assetData.priceChange24h.toFixed(2)}%</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-500">24h Volume</span>
              <p className="font-semibold">${assetData.volume24h.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-500">Market Cap</span>
              <p className="font-semibold">${assetData.marketCap.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-500">Available Shares</span>
              <p className="font-semibold">{assetData.availableShares.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-500">Expected Yield</span>
              <p className="font-semibold text-green-600">{assetData.expectedYield}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trading Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                {['buy', 'sell'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => handleTabChange(tab as 'buy' | 'sell')}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      activeTab === tab
                        ? tab === 'buy' 
                          ? 'bg-green-600 text-white' 
                          : 'bg-red-600 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab === 'buy' ? 'Buy' : 'Sell'} {assetData.symbol}
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Order Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Order Type
                </label>
                <div className="flex space-x-2">
                  {['market', 'limit'].map((type) => (
                    <button
                      key={type}
                      onClick={() => handleOrderTypeChange(type as 'market' | 'limit')}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        orderData.orderType === type
                          ? 'bg-blue-100 border-blue-300 text-blue-700'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {type === 'market' ? 'Market Order' : 'Limit Order'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Limit Price (if limit order) */}
              {orderData.orderType === 'limit' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Limit Price (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={orderData.limitPrice || ''}
                    onChange={(e) => setOrderData(prev => ({ ...prev, limitPrice: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter limit price"
                  />
                </div>
              )}

              {/* Quantity */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    Quantity (Shares)
                  </label>
                  <button
                    onClick={setMaxQuantity}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    Max
                  </button>
                </div>
                <TokenAmountInput
                  value={orderData.quantity}
                  onChange={handleQuantityChange}
                  token={{ symbol: 'shares', decimals: 0 }}
                  balance={activeTab === 'sell' ? BigInt(userAssetBalance) : userBalance}
                  min="0"
                  placeholder="Enter quantity"
                  showBalance={false}
                  showMaxButton={false}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Minimum order: {assetData.minimumOrder} shares
                </p>
              </div>

              {/* Order Summary */}
              {orderData.quantity && (
                <TransactionSummary
                  type={activeTab}
                  asset={{ symbol: assetData.symbol, name: assetData.name }}
                  quantity={orderData.quantity}
                  price={assetData.currentPrice}
                  priceType={orderData.orderType}
                  limitPrice={orderData.limitPrice ? parseFloat(orderData.limitPrice) : undefined}
                  subtotal={orderData.totalValue}
                  fees={orderData.estimatedFees}
                  total={orderData.totalValue + orderData.estimatedFees}
                  slippage={orderData.slippage}
                />
              )}

              {/* Execute Button */}
              <Button
                onClick={executeTransaction}
                disabled={!orderData.quantity || isExecuting || !validateOrder().isValid}
                className={`w-full py-3 text-lg font-medium ${
                  activeTab === 'buy' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {isExecuting ? (
                  <div className="flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </div>
                ) : (
                  `${activeTab === 'buy' ? 'Buy' : 'Sell'} ${assetData.symbol}`
                )}
              </Button>

              {/* Validation Errors */}
              {orderData.quantity && !validateOrder().isValid && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex">
                    <AlertTriangle className="w-5 h-5 text-red-400 mr-2 flex-shrink-0" />
                    <div>
                      <h4 className="text-red-800 font-medium">Order cannot be executed:</h4>
                      <ul className="text-red-700 text-sm mt-1 list-disc list-inside">
                        {validateOrder().errors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Account & Risk Info */}
        <div className="space-y-6">
          {/* Account Balance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Wallet className="w-5 h-5 mr-2" />
                Account Balance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="text-sm text-gray-600">Available Cash</span>
                <p className="text-lg font-semibold">${Number(formatEther(userBalance)).toLocaleString()}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">{assetData.symbol} Holdings</span>
                <p className="text-lg font-semibold">{userAssetBalance} shares</p>
                <p className="text-sm text-gray-600">
                  ≈ ${(userAssetBalance * assetData.currentPrice).toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Risk Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Risk Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Risk Score</span>
                <Badge variant={assetData.riskScore <= 3 ? 'success' : assetData.riskScore <= 6 ? 'warning' : 'error'}>
                  {assetData.riskScore}/10
                </Badge>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Market Risk</p>
                    <p className="text-gray-600">Asset value may fluctuate with market conditions</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Liquidity Risk</p>
                    <p className="text-gray-600">May be difficult to sell quickly during market stress</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Market Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="w-5 h-5 mr-2" />
                Market Statistics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Supply:</span>
                <span>{assetData.totalSupply.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Available:</span>
                <span>{assetData.availableShares.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Updated:</span>
                <span>{new Date(assetData.lastUpdate).toLocaleTimeString()}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Transaction Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                {isExecuting ? (
                  <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                ) : (
                  <CheckCircle className="w-8 h-8 text-green-600" />
                )}
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {isExecuting ? 'Processing Transaction' : 'Transaction Complete'}
              </h3>
              
              <p className="text-gray-600 mb-4">
                {isExecuting 
                  ? 'Your order is being processed. Please wait...'
                  : `Successfully ${orderData.type === 'buy' ? 'purchased' : 'sold'} ${orderData.quantity} shares of ${assetData.symbol}`
                }
              </p>
              
              {!isExecuting && (
                <Button onClick={() => setShowConfirmation(false)}>
                  Close
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
