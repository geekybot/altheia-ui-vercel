import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
import TimeSeriesChart from '../charts/TimeSeriesChart';
import CorrelationMatrix from '../charts/CorrelationMatrix';
import RiskAnalytics from '../charts/RiskAnalytics';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Activity, 
  RefreshCw, 
  Download,
  Calendar,
  ChevronDown
} from 'lucide-react';

interface AnalyticsDashboardProps {
  className?: string;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ className = '' }) => {
  const { 
    assets, 
    timeSeriesData, 
    correlationMatrix,
    performanceMetrics,
    analyticsLoading,
    setAnalyticsLoading,
    updateTimeSeriesData,
    updateCorrelationMatrix,
    updatePerformanceMetrics
  } = useAppStore();

  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [timeframe, setTimeframe] = useState<'1W' | '1M' | '3M' | '1Y'>('3M');
  const [activeTab, setActiveTab] = useState<'timeseries' | 'correlation' | 'risk' | 'overview'>('overview');
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Initialize with first few assets
  useEffect(() => {
    if (assets.length > 0 && selectedAssets.length === 0) {
      setSelectedAssets(assets.slice(0, 3).map(a => a.id));
    }
  }, [assets, selectedAssets.length]);

  // Mock data generation for analytics
  const generateAnalyticsData = async () => {
    setAnalyticsLoading(true);
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate time series data for selected assets
      selectedAssets.forEach(assetId => {
        const mockData: Array<{timestamp: number, value: number, volume: number, volatility: number}> = [];
        const days = timeframe === '1W' ? 7 : timeframe === '1M' ? 30 : timeframe === '3M' ? 90 : 365;
        const now = Date.now();
        const msPerDay = 24 * 60 * 60 * 1000;
        
        let baseValue = 100 + Math.random() * 400;
        
        for (let i = days; i >= 0; i--) {
          const timestamp = now - (i * msPerDay);
          const volatility = 0.02 + Math.random() * 0.03;
          const change = (Math.random() - 0.5) * 2 * volatility * baseValue;
          baseValue = Math.max(50, baseValue + change);
          
          mockData.push({
            timestamp,
            value: baseValue,
            volume: 1000000 + Math.random() * 5000000,
            volatility: Math.abs(change / baseValue) * 100,
          });
        }
        
        updateTimeSeriesData(assetId, mockData);
        
        // Remove unused variables
        const returns = mockData.slice(1).map((point, i) => 
          ((point.value - mockData[i].value) / mockData[i].value) * 100
        );
        const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
        const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / returns.length;
        const volatility = Math.sqrt(variance) * Math.sqrt(252);
        
        updatePerformanceMetrics(assetId, {
          assetId,
          returns: {
            daily: avgReturn,
            weekly: avgReturn * 7,
            monthly: avgReturn * 30,
            yearly: avgReturn * 365,
          },
          volatility,
          sharpeRatio: avgReturn / Math.sqrt(variance),
          maxDrawdown: Math.random() * 20,
          lastUpdated: Date.now(),
        });
      });
      
      // Generate correlation matrix
      const correlations = [];
      for (let i = 0; i < selectedAssets.length; i++) {
        for (let j = i + 1; j < selectedAssets.length; j++) {
          correlations.push({
            assetPair: [selectedAssets[i], selectedAssets[j]] as [string, string],
            correlation: (Math.random() - 0.5) * 2,
            timeframe: timeframe,
          });
        }
      }
      updateCorrelationMatrix(correlations);
      
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(generateAnalyticsData, 30000); // Every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh, selectedAssets, timeframe]);

  // Initial data load
  useEffect(() => {
    if (selectedAssets.length > 0) {
      generateAnalyticsData();
    }
  }, [selectedAssets, timeframe]);

  const portfolioSummary = React.useMemo(() => {
    if (selectedAssets.length === 0) return null;
    
    const metrics = selectedAssets.map(id => performanceMetrics[id]).filter(Boolean);
    if (metrics.length === 0) return null;
    
    const avgReturn = metrics.reduce((sum, m) => sum + m.returns.daily, 0) / metrics.length;
    const avgVolatility = metrics.reduce((sum, m) => sum + m.volatility, 0) / metrics.length;
    const avgSharpe = metrics.reduce((sum, m) => sum + m.sharpeRatio, 0) / metrics.length;
    const maxDrawdown = Math.max(...metrics.map(m => m.maxDrawdown));
    
    return {
      avgReturn: Math.round(avgReturn * 10000) / 100,
      avgVolatility: Math.round(avgVolatility * 100) / 100,
      avgSharpe: Math.round(avgSharpe * 100) / 100,
      maxDrawdown: Math.round(maxDrawdown * 100) / 100,
      assetCount: selectedAssets.length,
    };
  }, [selectedAssets, performanceMetrics]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Advanced Analytics</h2>
            <p className="text-sm text-gray-600 mt-1">
              Comprehensive analysis and insights for selected assets
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Asset Selector */}
            <div className="relative">
              <select
                multiple
                value={selectedAssets}
                onChange={(e) => setSelectedAssets(Array.from(e.target.selectedOptions, option => option.value))}
                className="text-sm border border-gray-300 rounded px-3 py-2 pr-8 min-w-48 max-h-32"
                size={4}
              >
                {assets.slice(0, 10).map(asset => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name.length > 25 ? asset.name.substring(0, 25) + '...' : asset.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Timeframe Selector */}
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="text-sm border border-gray-300 rounded px-3 py-2"
            >
              <option value="1W">1 Week</option>
              <option value="1M">1 Month</option>
              <option value="3M">3 Months</option>
              <option value="1Y">1 Year</option>
            </select>

            {/* Refresh Button */}
            <button
              onClick={generateAnalyticsData}
              disabled={analyticsLoading}
              className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              <RefreshCw className={`w-4 h-4 mr-1 ${analyticsLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            {/* Auto Refresh Toggle */}
            <label className="flex items-center text-sm">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="mr-2"
              />
              Auto-refresh
            </label>

            {/* Export Button */}
            <button className="flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
              <Download className="w-4 h-4 mr-1" />
              Export
            </button>
          </div>
        </div>

        {/* Portfolio Summary */}
        {portfolioSummary && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">Assets</div>
              <div className="text-xl font-semibold text-gray-900">{portfolioSummary.assetCount}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">Avg Return</div>
              <div className={`text-xl font-semibold ${portfolioSummary.avgReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {portfolioSummary.avgReturn >= 0 ? '+' : ''}{portfolioSummary.avgReturn}%
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">Avg Volatility</div>
              <div className="text-xl font-semibold text-gray-900">{portfolioSummary.avgVolatility}%</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">Avg Sharpe</div>
              <div className={`text-xl font-semibold ${portfolioSummary.avgSharpe >= 1 ? 'text-green-600' : portfolioSummary.avgSharpe >= 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                {portfolioSummary.avgSharpe}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600">Max Drawdown</div>
              <div className="text-xl font-semibold text-red-600">{portfolioSummary.maxDrawdown}%</div>
            </div>
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="flex border-b border-gray-200">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'timeseries', label: 'Time Series', icon: TrendingUp },
            { id: 'correlation', label: 'Correlation', icon: Activity },
            { id: 'risk', label: 'Risk Analysis', icon: PieChart },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {selectedAssets.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <TimeSeriesChart
                      assetId={selectedAssets[0]}
                      title={`Price Performance - ${assets.find(a => a.id === selectedAssets[0])?.name || 'Asset'}`}
                      timeframe={timeframe}
                      showVolume={true}
                      showVolatility={true}
                      height={350}
                    />
                    <RiskAnalytics
                      assetId={selectedAssets[0]}
                      timeframe={timeframe}
                    />
                  </div>
                  {selectedAssets.length > 1 && (
                    <CorrelationMatrix
                      assetIds={selectedAssets}
                      timeframe={timeframe}
                    />
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Assets Selected</h3>
                  <p className="text-gray-600">Select one or more assets to view analytics</p>
                </div>
              )}
            </div>
          )}

          {/* Time Series Tab */}
          {activeTab === 'timeseries' && (
            <div className="space-y-6">
              {selectedAssets.map(assetId => {
                const asset = assets.find(a => a.id === assetId);
                return (
                  <TimeSeriesChart
                    key={assetId}
                    assetId={assetId}
                    title={asset?.name || 'Asset Price History'}
                    timeframe={timeframe}
                    showVolume={true}
                    showVolatility={true}
                    height={400}
                  />
                );
              })}
            </div>
          )}

          {/* Correlation Tab */}
          {activeTab === 'correlation' && (
            <CorrelationMatrix
              assetIds={selectedAssets}
              timeframe={timeframe}
            />
          )}

          {/* Risk Analysis Tab */}
          {activeTab === 'risk' && (
            <div className="space-y-6">
              {selectedAssets.map(assetId => {
                const asset = assets.find(a => a.id === assetId);
                return (
                  <RiskAnalytics
                    key={assetId}
                    assetId={assetId}
                    title={`Risk Analysis - ${asset?.name || 'Asset'}`}
                    timeframe={timeframe}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Status Footer */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${analyticsLoading ? 'bg-yellow-500' : 'bg-green-500'}`}></div>
              {analyticsLoading ? 'Loading analytics...' : 'Analytics up to date'}
            </div>
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
          
          <div className="text-xs">
            Data points: {Object.keys(timeSeriesData).length} assets • Correlations: {correlationMatrix.length} pairs
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
