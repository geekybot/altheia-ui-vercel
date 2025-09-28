import React, { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  ArcElement,
} from 'chart.js';
import { Line, Radar, Doughnut } from 'react-chartjs-2';
import { 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Shield, 
  Activity, 
  BarChart3,
  PieChart,
  Target,
  Settings
} from 'lucide-react';
import { useAppStore } from '../../store';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  ArcElement
);

interface RiskAnalyticsProps {
  assetId?: string;
  title?: string;
  className?: string;
  timeframe?: '1W' | '1M' | '3M' | '6M' | '1Y';
}

interface RiskMetrics {
  volatility: number;
  valueAtRisk: number; // VaR at 95% confidence
  beta: number;
  sharpeRatio: number;
  maxDrawdown: number;
  downside_deviation: number;
  correlation_to_market: number;
  liquidity_risk: number;
  credit_risk: number;
  operational_risk: number;
}

interface RiskBreakdown {
  category: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  severity: 'low' | 'medium' | 'high' | 'critical';
}

const RiskAnalytics: React.FC<RiskAnalyticsProps> = ({
  assetId,
  title = 'Risk Analytics Dashboard',
  className = '',
  timeframe = '3M',
}) => {
  const { performanceMetrics, analyticsLoading } = useAppStore();
  const [activeView, setActiveView] = useState<'overview' | 'detailed' | 'historical'>('overview');

  // Generate mock risk metrics
  const generateRiskMetrics = (): RiskMetrics => ({
    volatility: 15 + Math.random() * 25, // 15-40%
    valueAtRisk: 2 + Math.random() * 8, // 2-10%
    beta: 0.5 + Math.random() * 1.5, // 0.5-2.0
    sharpeRatio: -0.5 + Math.random() * 2, // -0.5 to 1.5
    maxDrawdown: 5 + Math.random() * 20, // 5-25%
    downside_deviation: 8 + Math.random() * 15, // 8-23%
    correlation_to_market: -0.5 + Math.random() * 1, // -0.5 to 0.5
    liquidity_risk: Math.random() * 100,
    credit_risk: Math.random() * 100,
    operational_risk: Math.random() * 100,
  });

  const riskMetrics = useMemo(() => {
    if (assetId && performanceMetrics[assetId]) {
      // Use actual metrics if available
      const metrics = performanceMetrics[assetId];
      return {
        ...generateRiskMetrics(),
        volatility: metrics.volatility,
        sharpeRatio: metrics.sharpeRatio,
        maxDrawdown: Math.abs(metrics.maxDrawdown),
      };
    }
    return generateRiskMetrics();
  }, [assetId, performanceMetrics]);

  const riskBreakdown: RiskBreakdown[] = useMemo(() => [
    {
      category: 'Market Risk',
      value: riskMetrics.volatility,
      trend: Math.random() > 0.5 ? 'up' : 'down',
      severity: riskMetrics.volatility > 30 ? 'critical' : riskMetrics.volatility > 20 ? 'high' : riskMetrics.volatility > 10 ? 'medium' : 'low',
    },
    {
      category: 'Credit Risk',
      value: riskMetrics.credit_risk,
      trend: Math.random() > 0.5 ? 'up' : 'down',
      severity: riskMetrics.credit_risk > 75 ? 'critical' : riskMetrics.credit_risk > 50 ? 'high' : riskMetrics.credit_risk > 25 ? 'medium' : 'low',
    },
    {
      category: 'Liquidity Risk',
      value: riskMetrics.liquidity_risk,
      trend: Math.random() > 0.5 ? 'up' : 'down',
      severity: riskMetrics.liquidity_risk > 75 ? 'critical' : riskMetrics.liquidity_risk > 50 ? 'high' : riskMetrics.liquidity_risk > 25 ? 'medium' : 'low',
    },
    {
      category: 'Operational Risk',
      value: riskMetrics.operational_risk,
      trend: Math.random() > 0.5 ? 'up' : 'down',
      severity: riskMetrics.operational_risk > 75 ? 'critical' : riskMetrics.operational_risk > 50 ? 'high' : riskMetrics.operational_risk > 25 ? 'medium' : 'low',
    },
  ], [riskMetrics]);

  // Historical VaR data
  const historicalVaR = useMemo(() => {
    const days = 30;
    const data = [];
    let baseVaR = riskMetrics.valueAtRisk;
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Add some volatility to VaR
      baseVaR += (Math.random() - 0.5) * 0.5;
      baseVaR = Math.max(0.5, Math.min(15, baseVaR)); // Keep between 0.5% and 15%
      
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        var95: Math.round(baseVaR * 100) / 100,
        var99: Math.round(baseVaR * 1.3 * 100) / 100,
      });
    }
    
    return data;
  }, [riskMetrics.valueAtRisk]);

  const getRiskColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 75) return 'text-red-600';
    if (score >= 50) return 'text-orange-600';
    if (score >= 25) return 'text-yellow-600';
    return 'text-green-600';
  };

  // Risk Score Radar Chart
  const radarData = {
    labels: ['Volatility', 'VaR', 'Beta', 'Max Drawdown', 'Correlation', 'Liquidity'],
    datasets: [
      {
        label: 'Risk Profile',
        data: [
          (riskMetrics.volatility / 40) * 100,
          (riskMetrics.valueAtRisk / 10) * 100,
          (riskMetrics.beta / 2) * 100,
          (riskMetrics.maxDrawdown / 25) * 100,
          (Math.abs(riskMetrics.correlation_to_market) / 1) * 100,
          riskMetrics.liquidity_risk,
        ],
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(239, 68, 68, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(239, 68, 68, 1)',
      },
    ],
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          display: false,
        },
        grid: {
          color: '#e5e7eb',
        },
        angleLines: {
          color: '#e5e7eb',
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  // Risk Distribution Doughnut
  const doughnutData = {
    labels: riskBreakdown.map(r => r.category),
    datasets: [
      {
        data: riskBreakdown.map(r => r.value),
        backgroundColor: [
          '#ef4444', // Market Risk - Red
          '#f97316', // Credit Risk - Orange
          '#eab308', // Liquidity Risk - Yellow
          '#8b5cf6', // Operational Risk - Purple
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          font: {
            size: 12,
          },
        },
      },
    },
    cutout: '60%',
  };

  // VaR Historical Chart
  const varChartData = {
    labels: historicalVaR.map(d => d.date),
    datasets: [
      {
        label: 'VaR 95%',
        data: historicalVaR.map(d => d.var95),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
      },
      {
        label: 'VaR 99%',
        data: historicalVaR.map(d => d.var99),
        borderColor: '#dc2626',
        backgroundColor: 'rgba(220, 38, 38, 0.1)',
        borderWidth: 2,
        fill: false,
        tension: 0.1,
        borderDash: [5, 5],
      },
    ],
  };

  const varChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${context.parsed.y.toFixed(2)}%`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          maxTicksLimit: 7,
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: any) => `${value}%`,
        },
      },
    },
  };

  if (analyticsLoading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">
            Comprehensive risk analysis for {timeframe} timeframe
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {['overview', 'detailed', 'historical'].map((view) => (
              <button
                key={view}
                onClick={() => setActiveView(view as any)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  activeView === view
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {view.charAt(0).toUpperCase() + view.slice(1)}
              </button>
            ))}
          </div>

          <button className="p-1 text-gray-400 hover:text-gray-600">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Overview View */}
      {activeView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Key Risk Metrics */}
          <div className="xl:col-span-1">
            <h4 className="font-medium text-gray-900 mb-4">Key Risk Metrics</h4>
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Volatility</span>
                  <span className={`text-lg font-semibold ${getRiskScoreColor(riskMetrics.volatility)}`}>
                    {riskMetrics.volatility.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${Math.min(100, (riskMetrics.volatility / 40) * 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Value at Risk (95%)</span>
                  <span className={`text-lg font-semibold ${getRiskScoreColor(riskMetrics.valueAtRisk * 10)}`}>
                    {riskMetrics.valueAtRisk.toFixed(2)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full" 
                    style={{ width: `${Math.min(100, (riskMetrics.valueAtRisk / 10) * 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Sharpe Ratio</span>
                  <span className={`text-lg font-semibold ${riskMetrics.sharpeRatio >= 1 ? 'text-green-600' : riskMetrics.sharpeRatio >= 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {riskMetrics.sharpeRatio.toFixed(2)}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  {riskMetrics.sharpeRatio >= 1 ? 'Excellent' : riskMetrics.sharpeRatio >= 0.5 ? 'Good' : riskMetrics.sharpeRatio >= 0 ? 'Fair' : 'Poor'}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Max Drawdown</span>
                  <span className={`text-lg font-semibold ${getRiskScoreColor(riskMetrics.maxDrawdown * 4)}`}>
                    {riskMetrics.maxDrawdown.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${Math.min(100, (riskMetrics.maxDrawdown / 25) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Risk Profile Radar */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">Risk Profile</h4>
            <div className="bg-gray-50 rounded-lg p-4" style={{ height: '300px' }}>
              <Radar data={radarData} options={radarOptions} />
            </div>
          </div>

          {/* Risk Distribution */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">Risk Distribution</h4>
            <div className="bg-gray-50 rounded-lg p-4" style={{ height: '300px' }}>
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          </div>
        </div>
      )}

      {/* Detailed View */}
      {activeView === 'detailed' && (
        <div className="space-y-6">
          {/* Risk Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {riskBreakdown.map((risk, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-medium text-gray-900">{risk.category}</h5>
                  <div className="flex items-center">
                    {risk.trend === 'up' ? (
                      <TrendingUp className="w-4 h-4 text-red-500" />
                    ) : risk.trend === 'down' ? (
                      <TrendingDown className="w-4 h-4 text-green-500" />
                    ) : (
                      <Activity className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </div>
                
                <div className="mb-3">
                  <div className="text-2xl font-bold text-gray-900">
                    {risk.value.toFixed(1)}%
                  </div>
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(risk.severity)}`}>
                    {risk.severity.toUpperCase()}
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      risk.severity === 'critical' ? 'bg-red-500' :
                      risk.severity === 'high' ? 'bg-orange-500' :
                      risk.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${risk.value}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          {/* Additional Risk Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <Target className="w-5 h-5 text-blue-600 mr-2" />
                <h5 className="font-medium text-gray-900">Beta Analysis</h5>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {riskMetrics.beta.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600">
                {riskMetrics.beta > 1 ? 'More volatile than market' : 
                 riskMetrics.beta < 1 ? 'Less volatile than market' : 'Moves with market'}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <Shield className="w-5 h-5 text-green-600 mr-2" />
                <h5 className="font-medium text-gray-900">Downside Deviation</h5>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {riskMetrics.downside_deviation.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">
                Volatility of negative returns
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <BarChart3 className="w-5 h-5 text-purple-600 mr-2" />
                <h5 className="font-medium text-gray-900">Market Correlation</h5>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {riskMetrics.correlation_to_market.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600">
                Relationship to market movements
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Historical View */}
      {activeView === 'historical' && (
        <div className="space-y-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-4">Historical Value at Risk</h4>
            <div className="bg-gray-50 rounded-lg p-4" style={{ height: '400px' }}>
              <Line data={varChartData} options={varChartOptions} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                <h5 className="font-medium text-gray-900">Risk Alerts</h5>
              </div>
              <div className="space-y-2">
                {riskBreakdown.filter(r => r.severity === 'critical' || r.severity === 'high').map((risk, index) => (
                  <div key={index} className="flex items-center text-sm">
                    <div className={`w-2 h-2 rounded-full mr-2 ${risk.severity === 'critical' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
                    <span>{risk.category}: {risk.value.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <PieChart className="w-5 h-5 text-blue-600 mr-2" />
                <h5 className="font-medium text-gray-900">Risk Summary</h5>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Overall Risk Score:</span>
                  <span className="font-medium">
                    {((riskBreakdown.reduce((sum, r) => sum + r.value, 0) / riskBreakdown.length)).toFixed(0)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Highest Risk Category:</span>
                  <span className="font-medium">
                    {riskBreakdown.reduce((max, r) => r.value > max.value ? r : max).category}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Risk Trend:</span>
                  <span className="font-medium">
                    {riskBreakdown.filter(r => r.trend === 'up').length > riskBreakdown.filter(r => r.trend === 'down').length ? 'Increasing' : 'Decreasing'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <Activity className="w-5 h-5 text-green-600 mr-2" />
                <h5 className="font-medium text-gray-900">Recommendations</h5>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                {riskMetrics.volatility > 25 && <div>• Consider diversification to reduce volatility</div>}
                {riskMetrics.sharpeRatio < 0.5 && <div>• Review risk-return profile</div>}
                {riskMetrics.maxDrawdown > 20 && <div>• Implement stop-loss strategies</div>}
                {riskMetrics.beta > 1.5 && <div>• High market sensitivity detected</div>}
                <div>• Monitor correlation changes</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskAnalytics;
