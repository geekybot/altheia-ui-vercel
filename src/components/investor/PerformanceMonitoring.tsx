import React, { useState, useEffect, useMemo } from 'react';
import { useAppStore } from '../../store';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { 
  TrendingUp, 
  TrendingDown, 
  PieChart,
  BarChart3,
  Target,
  DollarSign,
  Percent,
  Activity,
  AlertTriangle,
  Award,
  RefreshCw,
  Filter,
  Download,
  Eye,
  Settings
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PerformanceMonitoringProps {
  className?: string;
}

interface PortfolioHolding {
  id: string;
  assetId: string;
  assetName: string;
  assetType: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  totalValue: number;
  unrealizedGain: number;
  unrealizedGainPercent: number;
  dividendYield: number;
  riskRating: string;
  purchaseDate: Date;
}

interface PerformanceMetrics {
  totalValue: number;
  totalCost: number;
  totalGain: number;
  totalGainPercent: number;
  dayChange: number;
  dayChangePercent: number;
  dividendIncome: number;
  dividendYield: number;
  beta: number;
  sharpeRatio: number;
  volatility: number;
  maxDrawdown: number;
}

interface BenchmarkComparison {
  period: string;
  portfolioReturn: number;
  benchmarkReturn: number;
  alpha: number;
}

const PerformanceMonitoring: React.FC<PerformanceMonitoringProps> = ({ className = '' }) => {
  const { assets } = useAppStore();
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '6M' | '1Y'>('3M');
  const [viewMode, setViewMode] = useState<'overview' | 'holdings' | 'performance' | 'analytics'>('overview');
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([]);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [benchmarks, setBenchmarks] = useState<BenchmarkComparison[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize portfolio data
  useEffect(() => {
    const initializePortfolio = () => {
      // Mock portfolio holdings
      const mockHoldings: PortfolioHolding[] = [
        {
          id: 'holding-1',
          assetId: 'asset-1',
          assetName: 'Manhattan Office Building',
          assetType: 'Real Estate',
          quantity: 100,
          purchasePrice: 250,
          currentPrice: 285,
          totalValue: 28500,
          unrealizedGain: 3500,
          unrealizedGainPercent: 14.0,
          dividendYield: 7.5,
          riskRating: 'A',
          purchaseDate: new Date(2024, 5, 15),
        },
        {
          id: 'holding-2',
          assetId: 'asset-2',
          assetName: 'Tech Startup Equity Pool',
          assetType: 'Technology',
          quantity: 200,
          purchasePrice: 120,
          currentPrice: 95,
          totalValue: 19000,
          unrealizedGain: -5000,
          unrealizedGainPercent: -20.8,
          dividendYield: 0,
          riskRating: 'BB',
          purchaseDate: new Date(2024, 3, 20),
        },
        {
          id: 'holding-3',
          assetId: 'asset-3',
          assetName: 'Green Energy Infrastructure',
          assetType: 'Infrastructure',
          quantity: 150,
          purchasePrice: 180,
          currentPrice: 210,
          totalValue: 31500,
          unrealizedGain: 4500,
          unrealizedGainPercent: 16.7,
          dividendYield: 5.2,
          riskRating: 'A',
          purchaseDate: new Date(2024, 7, 10),
        },
        {
          id: 'holding-4',
          assetId: 'asset-4',
          assetName: 'Corporate Bond Fund',
          assetType: 'Fixed Income',
          quantity: 300,
          purchasePrice: 105,
          currentPrice: 108,
          totalValue: 32400,
          unrealizedGain: 900,
          unrealizedGainPercent: 2.9,
          dividendYield: 4.8,
          riskRating: 'AAA',
          purchaseDate: new Date(2024, 1, 5),
        },
      ];

      // Calculate performance metrics
      const totalValue = mockHoldings.reduce((sum, h) => sum + h.totalValue, 0);
      const totalCost = mockHoldings.reduce((sum, h) => sum + (h.quantity * h.purchasePrice), 0);
      const totalGain = totalValue - totalCost;
      const totalGainPercent = (totalGain / totalCost) * 100;

      const mockMetrics: PerformanceMetrics = {
        totalValue,
        totalCost,
        totalGain,
        totalGainPercent,
        dayChange: -450 + Math.random() * 900,
        dayChangePercent: -0.5 + Math.random() * 1,
        dividendIncome: 2850,
        dividendYield: (2850 / totalValue) * 100,
        beta: 0.85,
        sharpeRatio: 1.24,
        volatility: 12.8,
        maxDrawdown: -8.3,
      };

      // Mock benchmark comparisons
      const mockBenchmarks: BenchmarkComparison[] = [
        { period: '1M', portfolioReturn: 2.1, benchmarkReturn: 1.8, alpha: 0.3 },
        { period: '3M', portfolioReturn: 8.5, benchmarkReturn: 6.2, alpha: 2.3 },
        { period: '6M', portfolioReturn: 12.3, benchmarkReturn: 9.8, alpha: 2.5 },
        { period: '1Y', portfolioReturn: 18.7, benchmarkReturn: 14.2, alpha: 4.5 },
      ];

      setHoldings(mockHoldings);
      setPerformanceMetrics(mockMetrics);
      setBenchmarks(mockBenchmarks);
    };

    initializePortfolio();
  }, []);

  // Generate portfolio performance chart data
  const generatePerformanceChartData = () => {
    const days = timeframe === '1D' ? 1 : timeframe === '1W' ? 7 : timeframe === '1M' ? 30 : 
                 timeframe === '3M' ? 90 : timeframe === '6M' ? 180 : 365;
    
    const labels = [];
    const portfolioData = [];
    const benchmarkData = [];
    
    let portfolioValue = performanceMetrics?.totalCost || 100000;
    let benchmarkValue = 100000;

    for (let i = days; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      
      // Simulate portfolio performance
      const dailyReturn = (Math.random() - 0.48) * 0.02; // Slight positive bias
      portfolioValue *= (1 + dailyReturn);
      portfolioData.push(portfolioValue);
      
      // Simulate benchmark performance
      const benchmarkReturn = (Math.random() - 0.5) * 0.015;
      benchmarkValue *= (1 + benchmarkReturn);
      benchmarkData.push(benchmarkValue);
    }

    return {
      labels: labels.slice(-30), // Show last 30 data points
      datasets: [
        {
          label: 'Portfolio Value',
          data: portfolioData.slice(-30),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.1,
        },
        {
          label: 'Market Benchmark',
          data: benchmarkData.slice(-30),
          borderColor: '#6B7280',
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderDash: [5, 5],
          fill: false,
          tension: 0.1,
        },
      ],
    };
  };

  // Generate asset allocation chart data
  const generateAllocationData = () => {
    const typeAllocation = holdings.reduce((acc, holding) => {
      acc[holding.assetType] = (acc[holding.assetType] || 0) + holding.totalValue;
      return acc;
    }, {} as Record<string, number>);

    return {
      labels: Object.keys(typeAllocation),
      datasets: [
        {
          data: Object.values(typeAllocation),
          backgroundColor: [
            '#3B82F6', // Blue
            '#10B981', // Green
            '#F59E0B', // Yellow
            '#EF4444', // Red
            '#8B5CF6', // Purple
          ],
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  };

  const refreshData = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const performanceChartData = generatePerformanceChartData();
  const allocationData = generateAllocationData();

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `${context.dataset.label}: $${context.parsed.y.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: (value: any) => `$${(value / 1000).toFixed(0)}K`,
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const value = context.parsed;
            const total = context.dataset.data.reduce((sum: number, val: number) => sum + val, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${context.label}: $${value.toLocaleString()} (${percentage}%)`;
          },
        },
      },
    },
  };

  if (!performanceMetrics) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Portfolio Performance</h2>
            <p className="text-sm text-gray-600 mt-1">
              Monitor your investment portfolio performance and analytics
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {(['overview', 'holdings', 'performance', 'analytics'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors capitalize ${
                    viewMode === mode
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Timeframe Selector */}
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="text-sm border border-gray-300 rounded px-3 py-2"
            >
              <option value="1D">1 Day</option>
              <option value="1W">1 Week</option>
              <option value="1M">1 Month</option>
              <option value="3M">3 Months</option>
              <option value="6M">6 Months</option>
              <option value="1Y">1 Year</option>
            </select>

            <button
              onClick={refreshData}
              disabled={isLoading}
              className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Portfolio Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  ${performanceMetrics.totalValue.toLocaleString()}
                </div>
                <div className="text-sm text-blue-700">Total Value</div>
              </div>
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className={`${performanceMetrics.totalGain >= 0 ? 'bg-green-50' : 'bg-red-50'} rounded-lg p-4`}>
            <div className="flex items-center justify-between">
              <div>
                <div className={`text-2xl font-bold ${performanceMetrics.totalGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {performanceMetrics.totalGain >= 0 ? '+' : ''}${performanceMetrics.totalGain.toLocaleString()}
                </div>
                <div className={`text-sm ${performanceMetrics.totalGain >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  Total Gain ({performanceMetrics.totalGainPercent >= 0 ? '+' : ''}{performanceMetrics.totalGainPercent.toFixed(1)}%)
                </div>
              </div>
              {performanceMetrics.totalGain >= 0 ? (
                <TrendingUp className="w-8 h-8 text-green-600" />
              ) : (
                <TrendingDown className="w-8 h-8 text-red-600" />
              )}
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  ${performanceMetrics.dividendIncome.toLocaleString()}
                </div>
                <div className="text-sm text-purple-700">Dividend Income</div>
              </div>
              <Percent className="w-8 h-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {performanceMetrics.sharpeRatio.toFixed(2)}
                </div>
                <div className="text-sm text-orange-700">Sharpe Ratio</div>
              </div>
              <Target className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Overview Tab */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Chart */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Portfolio Performance</h3>
            <div style={{ height: '300px' }}>
              <Line data={performanceChartData} options={chartOptions} />
            </div>
          </div>

          {/* Asset Allocation */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Asset Allocation</h3>
            <div style={{ height: '300px' }}>
              <Doughnut data={allocationData} options={doughnutOptions} />
            </div>
          </div>
        </div>
      )}

      {/* Holdings Tab */}
      {viewMode === 'holdings' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Portfolio Holdings</h3>
            <button className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
              <Filter className="w-4 h-4 mr-1" />
              Filter
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Asset</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Quantity</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Current Price</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Total Value</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Gain/Loss</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Yield</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Risk</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map(holding => (
                  <tr key={holding.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-medium text-gray-900">{holding.assetName}</div>
                        <div className="text-sm text-gray-600">{holding.assetType}</div>
                      </div>
                    </td>
                    <td className="text-right py-3 px-4 text-gray-900">{holding.quantity}</td>
                    <td className="text-right py-3 px-4 text-gray-900">${holding.currentPrice}</td>
                    <td className="text-right py-3 px-4 font-medium text-gray-900">
                      ${holding.totalValue.toLocaleString()}
                    </td>
                    <td className="text-right py-3 px-4">
                      <div className={holding.unrealizedGain >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {holding.unrealizedGain >= 0 ? '+' : ''}${holding.unrealizedGain.toLocaleString()}
                      </div>
                      <div className={`text-sm ${holding.unrealizedGainPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ({holding.unrealizedGainPercent >= 0 ? '+' : ''}{holding.unrealizedGainPercent.toFixed(1)}%)
                      </div>
                    </td>
                    <td className="text-right py-3 px-4 text-gray-900">{holding.dividendYield.toFixed(1)}%</td>
                    <td className="text-center py-3 px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        holding.riskRating.startsWith('AAA') || holding.riskRating.startsWith('AA') || holding.riskRating.startsWith('A') ? 'bg-green-100 text-green-800' :
                        holding.riskRating.startsWith('BBB') || holding.riskRating.startsWith('BB') ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {holding.riskRating}
                      </span>
                    </td>
                    <td className="text-center py-3 px-4">
                      <div className="flex justify-center space-x-1">
                        <button className="p-1 text-gray-400 hover:text-gray-600" title="View Details">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-gray-600" title="Settings">
                          <Settings className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Performance Tab */}
      {viewMode === 'performance' && (
        <div className="space-y-6">
          {/* Benchmark Comparison */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Benchmark Comparison</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Period</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Portfolio Return</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Benchmark Return</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">Alpha</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {benchmarks.map(benchmark => (
                    <tr key={benchmark.period} className="border-b border-gray-100">
                      <td className="py-3 px-4 font-medium text-gray-900">{benchmark.period}</td>
                      <td className="text-right py-3 px-4 text-green-600 font-medium">
                        {benchmark.portfolioReturn.toFixed(1)}%
                      </td>
                      <td className="text-right py-3 px-4 text-gray-900">
                        {benchmark.benchmarkReturn.toFixed(1)}%
                      </td>
                      <td className="text-right py-3 px-4">
                        <span className={benchmark.alpha >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {benchmark.alpha >= 0 ? '+' : ''}{benchmark.alpha.toFixed(1)}%
                        </span>
                      </td>
                      <td className="text-center py-3 px-4">
                        {benchmark.alpha >= 0 ? (
                          <TrendingUp className="w-5 h-5 text-green-600 mx-auto" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-red-600 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Beta</span>
                <Activity className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{performanceMetrics.beta.toFixed(2)}</div>
              <div className="text-xs text-gray-500">
                {performanceMetrics.beta > 1 ? 'More volatile than market' : 'Less volatile than market'}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Volatility</span>
                <BarChart3 className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{performanceMetrics.volatility.toFixed(1)}%</div>
              <div className="text-xs text-gray-500">Annualized volatility</div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Max Drawdown</span>
                <AlertTriangle className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-2xl font-bold text-red-600">{performanceMetrics.maxDrawdown.toFixed(1)}%</div>
              <div className="text-xs text-gray-500">Largest decline from peak</div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Dividend Yield</span>
                <Percent className="w-4 h-4 text-gray-400" />
              </div>
              <div className="text-2xl font-bold text-green-600">{performanceMetrics.dividendYield.toFixed(1)}%</div>
              <div className="text-xs text-gray-500">Annual dividend yield</div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {viewMode === 'analytics' && (
        <div className="space-y-6">
          {/* Risk Analysis */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600 mb-2">Medium</div>
                <div className="text-sm text-gray-600">Overall Risk Level</div>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">{performanceMetrics.sharpeRatio.toFixed(2)}</div>
                <div className="text-sm text-gray-600">Sharpe Ratio</div>
                <div className="text-xs text-gray-500 mt-1">
                  {performanceMetrics.sharpeRatio >= 1 ? 'Excellent' : performanceMetrics.sharpeRatio >= 0.5 ? 'Good' : 'Poor'} risk-adjusted returns
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">85%</div>
                <div className="text-sm text-gray-600">Diversification Score</div>
                <div className="text-xs text-gray-500 mt-1">Well diversified across asset types</div>
              </div>
            </div>
          </div>

          {/* Top Performers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performers</h3>
              <div className="space-y-3">
                {holdings
                  .filter(h => h.unrealizedGainPercent > 0)
                  .sort((a, b) => b.unrealizedGainPercent - a.unrealizedGainPercent)
                  .slice(0, 3)
                  .map(holding => (
                    <div key={holding.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{holding.assetName}</div>
                        <div className="text-sm text-gray-600">{holding.assetType}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-green-600">
                          +{holding.unrealizedGainPercent.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">
                          +${holding.unrealizedGain.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Underperformers</h3>
              <div className="space-y-3">
                {holdings
                  .filter(h => h.unrealizedGainPercent < 0)
                  .sort((a, b) => a.unrealizedGainPercent - b.unrealizedGainPercent)
                  .slice(0, 3)
                  .map(holding => (
                    <div key={holding.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">{holding.assetName}</div>
                        <div className="text-sm text-gray-600">{holding.assetType}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-red-600">
                          {holding.unrealizedGainPercent.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">
                          ${holding.unrealizedGain.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceMonitoring;
