import React, { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Calendar, BarChart3, Settings } from 'lucide-react';
import { useAppStore } from '../../store';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface TimeSeriesChartProps {
  assetId: string;
  title?: string;
  height?: number;
  showVolume?: boolean;
  showVolatility?: boolean;
  timeframe?: '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';
  className?: string;
}

interface ChartDataPoint {
  timestamp: number;
  date: string;
  value: number;
  volume?: number;
  volatility?: number;
  change?: number;
  changePercent?: number;
}

const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({
  assetId,
  title,
  height = 400,
  showVolume = false,
  showVolatility = false,
  timeframe = '1M',
  className = '',
}) => {
  const { timeSeriesData, analyticsLoading } = useAppStore();
  const [selectedMetric, setSelectedMetric] = useState<'value' | 'volume' | 'volatility'>('value');
  const [showTrendLine, setShowTrendLine] = useState(false);

  // Generate mock time series data if not available
  const generateMockData = (days: number): ChartDataPoint[] => {
    const data: ChartDataPoint[] = [];
    const now = Date.now();
    const msPerDay = 24 * 60 * 60 * 1000;
    let baseValue = 100 + Math.random() * 400; // Starting value between 100-500

    for (let i = days; i >= 0; i--) {
      const timestamp = now - (i * msPerDay);
      const date = new Date(timestamp);
      
      // Add some realistic volatility
      const volatility = 0.02 + Math.random() * 0.03; // 2-5% daily volatility
      const change = (Math.random() - 0.5) * 2 * volatility * baseValue;
      baseValue = Math.max(50, baseValue + change); // Prevent going below 50
      
      const volume = 1000000 + Math.random() * 5000000; // Random volume
      const dayVolatility = Math.abs(change / baseValue);

      data.push({
        timestamp,
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: Math.round(baseValue * 100) / 100,
        volume: Math.round(volume),
        volatility: Math.round(dayVolatility * 10000) / 100, // Convert to percentage
        change,
        changePercent: Math.round((change / (baseValue - change)) * 10000) / 100,
      });
    }
    return data;
  };

  const chartData = useMemo(() => {
    const rawData = timeSeriesData[assetId];
    
    if (!rawData || rawData.length === 0) {
      // Generate mock data based on timeframe
      const timeframeDays = {
        '1D': 1,
        '1W': 7,
        '1M': 30,
        '3M': 90,
        '1Y': 365,
        'ALL': 730,
      };
      return generateMockData(timeframeDays[timeframe]);
    }

    // Convert raw data to chart format
    return rawData.map(point => ({
      timestamp: point.timestamp,
      date: new Date(point.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: point.value,
      volume: point.volume,
      volatility: point.volatility,
    }));
  }, [timeSeriesData, assetId, timeframe]);

  // Calculate trend line
  const trendLineData = useMemo(() => {
    if (!showTrendLine || chartData.length < 2) return [];

    const n = chartData.length;
    const sumX = chartData.reduce((sum, _, i) => sum + i, 0);
    const sumY = chartData.reduce((sum, point) => sum + point.value, 0);
    const sumXY = chartData.reduce((sum, point, i) => sum + (i * point.value), 0);
    const sumXX = chartData.reduce((sum, _, i) => sum + (i * i), 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return chartData.map((_, i) => slope * i + intercept);
  }, [chartData, showTrendLine]);

  // Calculate performance metrics
  const performanceMetrics = useMemo(() => {
    if (chartData.length < 2) return null;

    const firstValue = chartData[0].value;
    const lastValue = chartData[chartData.length - 1].value;
    const totalReturn = ((lastValue - firstValue) / firstValue) * 100;
    
    const returns = chartData.slice(1).map((point, i) => 
      ((point.value - chartData[i].value) / chartData[i].value) * 100
    );
    
    const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance) * Math.sqrt(252); // Annualized

    const maxValue = Math.max(...chartData.map(d => d.value));
    const minValue = Math.min(...chartData.map(d => d.value));

    return {
      totalReturn: Math.round(totalReturn * 100) / 100,
      volatility: Math.round(volatility * 100) / 100,
      highValue: maxValue,
      lowValue: minValue,
    };
  }, [chartData]);

  const getChartData = () => {
    const labels = chartData.map(d => d.date);
    const datasets = [];

    // Main metric dataset
    const metricKey = selectedMetric;
    const metricColor = selectedMetric === 'volume' ? '#8884d8' : 
                       selectedMetric === 'volatility' ? '#ff7300' : '#2563eb';

    datasets.push({
      label: metricKey === 'value' ? 'Price' : metricKey.charAt(0).toUpperCase() + metricKey.slice(1),
      data: chartData.map(d => d[metricKey] || 0),
      borderColor: metricColor,
      backgroundColor: metricColor + '20',
      borderWidth: 2,
      fill: false,
      tension: 0.1,
      pointRadius: 0,
      pointHoverRadius: 4,
    });

    // Trend line dataset
    if (showTrendLine && trendLineData.length > 0) {
      datasets.push({
        label: 'Trend',
        data: trendLineData,
        borderColor: '#94a3b8',
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderDash: [5, 5],
        fill: false,
        pointRadius: 0,
        pointHoverRadius: 0,
      });
    }

    return { labels, datasets };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          boxWidth: 12,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        callbacks: {
          label: (context: any) => {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            
            if (selectedMetric === 'volume') {
              label += new Intl.NumberFormat().format(context.parsed.y);
            } else if (selectedMetric === 'volatility') {
              label += `${context.parsed.y}%`;
            } else {
              label += `$${context.parsed.y.toFixed(2)}`;
            }
            
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: true,
          color: '#f3f4f6',
        },
        ticks: {
          font: {
            size: 11,
          },
          maxTicksLimit: 10,
        },
      },
      y: {
        display: true,
        grid: {
          display: true,
          color: '#f3f4f6',
        },
        ticks: {
          font: {
            size: 11,
          },
          callback: function(value: any) {
            if (selectedMetric === 'volume') {
              return `${(value / 1000000).toFixed(1)}M`;
            }
            if (selectedMetric === 'volatility') {
              return `${value}%`;
            }
            return `$${value.toFixed(0)}`;
          },
        },
      },
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false,
    },
  };

  if (analyticsLoading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-80 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {title || 'Asset Price History'}
          </h3>
          {performanceMetrics && (
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
              <span className={`flex items-center ${performanceMetrics.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {performanceMetrics.totalReturn >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {performanceMetrics.totalReturn >= 0 ? '+' : ''}{performanceMetrics.totalReturn}%
              </span>
              <span>Vol: {performanceMetrics.volatility}%</span>
              <span>High: ${performanceMetrics.highValue.toFixed(2)}</span>
              <span>Low: ${performanceMetrics.lowValue.toFixed(2)}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Metric Selector */}
          <select
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value as 'value' | 'volume' | 'volatility')}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="value">Price</option>
            {showVolume && <option value="volume">Volume</option>}
            {showVolatility && <option value="volatility">Volatility</option>}
          </select>

          {/* Trend Line Toggle */}
          <button
            onClick={() => setShowTrendLine(!showTrendLine)}
            className={`p-1 rounded ${showTrendLine ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            title="Toggle trend line"
          >
            <TrendingUp className="w-4 h-4" />
          </button>

          {/* Settings */}
          <button className="p-1 text-gray-400 hover:text-gray-600">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart */}
      <div style={{ height }}>
        <Line data={getChartData()} options={chartOptions} />
      </div>

      {/* Footer Info */}
      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <Calendar className="w-4 h-4 mr-1" />
            {timeframe} timeframe
          </span>
          <span className="flex items-center">
            <BarChart3 className="w-4 h-4 mr-1" />
            {chartData.length} data points
          </span>
        </div>
        <div className="text-xs">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};

export default TimeSeriesChart;
