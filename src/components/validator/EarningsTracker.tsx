import React, { useState, useEffect } from 'react';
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
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Coins,
  Clock,
  Target,
  Award,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Calculator,
  PiggyBank,
  Zap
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
  Legend
);

interface EarningsTrackerProps {
  className?: string;
}

interface StakePosition {
  id: string;
  assetId: string;
  assetName: string;
  stakedAmount: number;
  stakingRate: number;
  startDate: Date;
  currentEarnings: number;
  projectedAnnualEarnings: number;
  status: 'active' | 'pending' | 'completed';
}

interface EarningsHistory {
  date: Date;
  amount: number;
  source: 'validation' | 'staking' | 'bonus';
  assetId?: string;
}

interface ValidatorStats {
  totalValidations: number;
  successRate: number;
  avgValidationTime: number; // in hours
  currentStake: number;
  totalEarnings: number;
  monthlyEarnings: number;
  projectedYearlyEarnings: number;
}

const EarningsTracker: React.FC<EarningsTrackerProps> = ({ className = '' }) => {
  const { user } = useAppStore();
  const [timeframe, setTimeframe] = useState<'1M' | '3M' | '6M' | '1Y'>('3M');
  const [stakePositions, setStakePositions] = useState<StakePosition[]>([]);
  const [earningsHistory, setEarningsHistory] = useState<EarningsHistory[]>([]);
  const [validatorStats, setValidatorStats] = useState<ValidatorStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize mock data
  useEffect(() => {
    const initializeData = () => {
      // Mock stake positions
      const mockPositions: StakePosition[] = [
        {
          id: 'stake-1',
          assetId: 'asset-1',
          assetName: 'Manhattan Office Building',
          stakedAmount: 50000,
          stakingRate: 8.5,
          startDate: new Date(2024, 8, 15), // Sept 15, 2024
          currentEarnings: 2850,
          projectedAnnualEarnings: 4250,
          status: 'active',
        },
        {
          id: 'stake-2',
          assetId: 'asset-2',
          assetName: 'Tech Startup Equity Pool',
          stakedAmount: 25000,
          stakingRate: 12.0,
          startDate: new Date(2024, 10, 1), // Nov 1, 2024
          currentEarnings: 1200,
          projectedAnnualEarnings: 3000,
          status: 'active',
        },
        {
          id: 'stake-3',
          assetId: 'asset-3',
          assetName: 'Green Energy Infrastructure',
          stakedAmount: 75000,
          stakingRate: 6.8,
          startDate: new Date(2024, 7, 20), // Aug 20, 2024
          currentEarnings: 3400,
          projectedAnnualEarnings: 5100,
          status: 'active',
        },
      ];

      // Mock earnings history
      const mockHistory: EarningsHistory[] = [];
      const now = new Date();
      for (let i = 90; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        
        // Random validation earnings
        if (Math.random() > 0.7) {
          mockHistory.push({
            date,
            amount: 50 + Math.random() * 200,
            source: 'validation',
            assetId: mockPositions[Math.floor(Math.random() * mockPositions.length)].assetId,
          });
        }
        
        // Daily staking rewards
        mockHistory.push({
          date,
          amount: 15 + Math.random() * 25,
          source: 'staking',
        });
        
        // Occasional bonuses
        if (Math.random() > 0.95) {
          mockHistory.push({
            date,
            amount: 100 + Math.random() * 500,
            source: 'bonus',
          });
        }
      }

      // Mock validator stats
      const mockStats: ValidatorStats = {
        totalValidations: 156,
        successRate: 94.2,
        avgValidationTime: 8.5,
        currentStake: mockPositions.reduce((sum, p) => sum + p.stakedAmount, 0),
        totalEarnings: mockHistory.reduce((sum, h) => sum + h.amount, 0),
        monthlyEarnings: mockHistory
          .filter(h => h.date > new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000))
          .reduce((sum, h) => sum + h.amount, 0),
        projectedYearlyEarnings: mockPositions.reduce((sum, p) => sum + p.projectedAnnualEarnings, 0),
      };

      setStakePositions(mockPositions);
      setEarningsHistory(mockHistory);
      setValidatorStats(mockStats);
    };

    initializeData();
  }, []);

  // Generate chart data
  const generateEarningsChartData = () => {
    const days = timeframe === '1M' ? 30 : timeframe === '3M' ? 90 : timeframe === '6M' ? 180 : 365;
    const filtered = earningsHistory
      .filter(h => h.date > new Date(Date.now() - days * 24 * 60 * 60 * 1000))
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    // Group by day and calculate cumulative earnings
    const dailyData = new Map<string, { validation: number; staking: number; bonus: number }>();
    
    filtered.forEach(earning => {
      const day = earning.date.toDateString();
      if (!dailyData.has(day)) {
        dailyData.set(day, { validation: 0, staking: 0, bonus: 0 });
      }
      const dayData = dailyData.get(day)!;
      dayData[earning.source] += earning.amount;
    });

    const labels = Array.from(dailyData.keys()).slice(-30); // Last 30 data points
    const validationData = labels.map(label => dailyData.get(label)?.validation || 0);
    const stakingData = labels.map(label => dailyData.get(label)?.staking || 0);
    const bonusData = labels.map(label => dailyData.get(label)?.bonus || 0);

    return {
      labels: labels.map(label => new Date(label).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [
        {
          label: 'Validation Rewards',
          data: validationData,
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 2,
          fill: true,
        },
        {
          label: 'Staking Rewards',
          data: stakingData,
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          borderWidth: 2,
          fill: true,
        },
        {
          label: 'Bonus Rewards',
          data: bonusData,
          borderColor: '#F59E0B',
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          borderWidth: 2,
          fill: true,
        },
      ],
    };
  };

  // Generate stake distribution chart
  const generateStakeDistributionData = () => {
    return {
      labels: stakePositions.map(p => p.assetName.length > 20 ? p.assetName.substring(0, 20) + '...' : p.assetName),
      datasets: [
        {
          data: stakePositions.map(p => p.stakedAmount),
          backgroundColor: [
            '#3B82F6',
            '#10B981',
            '#F59E0B',
            '#EF4444',
            '#8B5CF6',
          ],
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  };

  const refreshData = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const earningsChartData = generateEarningsChartData();
  const stakeDistributionData = generateStakeDistributionData();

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
            return `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: any) => `$${value}`,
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

  if (!validatorStats) {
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
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Earnings Tracker</h2>
            <p className="text-sm text-gray-600 mt-1">
              Monitor your validation earnings and staking rewards
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="text-sm border border-gray-300 rounded px-3 py-2"
            >
              <option value="1M">Last Month</option>
              <option value="3M">Last 3 Months</option>
              <option value="6M">Last 6 Months</option>
              <option value="1Y">Last Year</option>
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

        {/* Key Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  ${validatorStats.totalEarnings.toLocaleString()}
                </div>
                <div className="text-sm text-blue-700">Total Earnings</div>
              </div>
              <DollarSign className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  ${validatorStats.monthlyEarnings.toLocaleString()}
                </div>
                <div className="text-sm text-green-700">This Month</div>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  ${validatorStats.currentStake.toLocaleString()}
                </div>
                <div className="text-sm text-purple-700">Current Stake</div>
              </div>
              <Coins className="w-8 h-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {validatorStats.successRate}%
                </div>
                <div className="text-sm text-orange-700">Success Rate</div>
              </div>
              <Target className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Earnings Chart and Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Earnings Over Time */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Earnings Over Time</h3>
          <div style={{ height: '300px' }}>
            <Line data={earningsChartData} options={chartOptions} />
          </div>
        </div>

        {/* Stake Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Stake Distribution</h3>
          <div style={{ height: '300px' }}>
            <Doughnut data={stakeDistributionData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Active Stakes */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Stake Positions</h3>
        <div className="space-y-4">
          {stakePositions.map(position => (
            <div key={position.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <PiggyBank className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">{position.assetName}</div>
                  <div className="text-sm text-gray-600">
                    Staked: ${position.stakedAmount.toLocaleString()} • Rate: {position.stakingRate}%
                  </div>
                  <div className="text-xs text-gray-500">
                    Started: {position.startDate.toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center space-x-2 mb-1">
                  <div className="text-lg font-semibold text-green-600">
                    ${position.currentEarnings.toLocaleString()}
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-sm text-gray-600">
                  Current Earnings
                </div>
                <div className="text-xs text-gray-500">
                  Projected Annual: ${position.projectedAnnualEarnings.toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Validator Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Performance Metrics */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Validator Performance</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Validations</span>
              <div className="flex items-center">
                <Award className="w-4 h-4 text-blue-600 mr-1" />
                <span className="font-semibold text-gray-900">{validatorStats.totalValidations}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Success Rate</span>
              <span className={`font-semibold ${validatorStats.successRate >= 95 ? 'text-green-600' : validatorStats.successRate >= 90 ? 'text-yellow-600' : 'text-red-600'}`}>
                {validatorStats.successRate}%
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Avg Validation Time</span>
              <div className="flex items-center">
                <Clock className="w-4 h-4 text-gray-400 mr-1" />
                <span className="font-semibold text-gray-900">{validatorStats.avgValidationTime}h</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Projected Annual Earnings</span>
              <span className="font-semibold text-green-600">
                ${validatorStats.projectedYearlyEarnings.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Earnings Breakdown */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Earnings Breakdown</h3>
          <div className="space-y-4">
            {['validation', 'staking', 'bonus'].map(source => {
              const earnings = earningsHistory
                .filter(h => h.source === source && h.date > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
                .reduce((sum, h) => sum + h.amount, 0);
              
              return (
                <div key={source} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {source === 'validation' && <Zap className="w-4 h-4 text-blue-600" />}
                    {source === 'staking' && <Coins className="w-4 h-4 text-green-600" />}
                    {source === 'bonus' && <Award className="w-4 h-4 text-orange-600" />}
                    <span className="text-sm text-gray-600 capitalize">{source} Rewards</span>
                  </div>
                  <span className="font-semibold text-gray-900">${earnings.toFixed(2)}</span>
                </div>
              );
            })}
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Monthly Total</span>
              <span className="text-lg font-bold text-gray-900">
                ${validatorStats.monthlyEarnings.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors">
            <div className="text-center">
              <Calculator className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-700">Calculate Projected Earnings</div>
            </div>
          </button>

          <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-400 hover:bg-green-50 transition-colors">
            <div className="text-center">
              <PiggyBank className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-700">Increase Stake</div>
            </div>
          </button>

          <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors">
            <div className="text-center">
              <ArrowDownRight className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-700">Withdraw Earnings</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EarningsTracker;
