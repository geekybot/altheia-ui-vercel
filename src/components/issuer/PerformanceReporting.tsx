import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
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
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  Download, 
  Calendar,
  DollarSign,
  BarChart3,
  PieChart,
  RefreshCw,
  Settings,
  Filter
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface PerformanceReportingProps {
  assetId?: string;
  className?: string;
}

interface PerformanceReport {
  id: string;
  assetId: string;
  period: 'quarterly' | 'annual' | 'custom';
  startDate: Date;
  endDate: Date;
  metrics: {
    totalReturn: number;
    annualizedReturn: number;
    volatility: number;
    sharpeRatio: number;
    maxDrawdown: number;
    totalVolume: number;
    avgYield: number;
  };
  compliance: {
    regulatory: boolean;
    audit: boolean;
    documentation: boolean;
  };
  status: 'draft' | 'published' | 'archived';
  createdAt: Date;
}

interface ReportTemplate {
  id: string;
  name: string;
  type: 'quarterly' | 'annual' | 'custom';
  sections: string[];
  requiredMetrics: string[];
}

const PerformanceReporting: React.FC<PerformanceReportingProps> = ({
  assetId,
  className = '',
}) => {
  const { assets } = useAppStore();
  const [selectedAsset, setSelectedAsset] = useState<string>(assetId || '');
  const [reportType, setReportType] = useState<'quarterly' | 'annual' | 'custom'>('quarterly');
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
    end: new Date(),
  });
  const [reports, setReports] = useState<PerformanceReport[]>([]);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  // Initialize data
  useEffect(() => {
    const mockTemplates: ReportTemplate[] = [
      {
        id: 'quarterly-standard',
        name: 'Quarterly Standard Report',
        type: 'quarterly',
        sections: ['Executive Summary', 'Financial Performance', 'Risk Analysis', 'Market Commentary'],
        requiredMetrics: ['totalReturn', 'volatility', 'sharpeRatio', 'maxDrawdown'],
      },
      {
        id: 'annual-comprehensive',
        name: 'Annual Comprehensive Report',
        type: 'annual',
        sections: ['Executive Summary', 'Annual Performance', 'Risk Assessment', 'Compliance Review', 'Future Outlook'],
        requiredMetrics: ['totalReturn', 'annualizedReturn', 'volatility', 'sharpeRatio', 'maxDrawdown', 'totalVolume'],
      },
      {
        id: 'regulatory-filing',
        name: 'Regulatory Filing Report',
        type: 'quarterly',
        sections: ['Regulatory Compliance', 'Financial Statements', 'Risk Disclosures', 'Audit Results'],
        requiredMetrics: ['totalReturn', 'volatility', 'avgYield'],
      },
    ];

    const mockReports: PerformanceReport[] = [
      {
        id: 'report-1',
        assetId: selectedAsset || assets[0]?.id || '',
        period: 'quarterly',
        startDate: new Date(2024, 9, 1), // Q4 2024
        endDate: new Date(2024, 11, 31),
        metrics: {
          totalReturn: 8.5,
          annualizedReturn: 12.3,
          volatility: 15.2,
          sharpeRatio: 0.81,
          maxDrawdown: -5.3,
          totalVolume: 2500000,
          avgYield: 7.8,
        },
        compliance: {
          regulatory: true,
          audit: true,
          documentation: true,
        },
        status: 'published',
        createdAt: new Date(2025, 0, 15),
      },
      {
        id: 'report-2',
        assetId: selectedAsset || assets[0]?.id || '',
        period: 'quarterly',
        startDate: new Date(2024, 6, 1), // Q3 2024
        endDate: new Date(2024, 8, 30),
        metrics: {
          totalReturn: 6.2,
          annualizedReturn: 11.8,
          volatility: 18.5,
          sharpeRatio: 0.64,
          maxDrawdown: -8.1,
          totalVolume: 1800000,
          avgYield: 7.5,
        },
        compliance: {
          regulatory: true,
          audit: false,
          documentation: true,
        },
        status: 'archived',
        createdAt: new Date(2024, 9, 15),
      },
    ];

    setTemplates(mockTemplates);
    setReports(mockReports);
    setSelectedTemplate(mockTemplates[0].id);
  }, [selectedAsset, assets]);

  // Generate performance chart data
  const generatePerformanceData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentReport = reports.find(r => r.status === 'published');
    
    if (!currentReport) return null;

    const performanceData = {
      labels: months.slice(0, 12),
      datasets: [
        {
          label: 'Monthly Returns (%)',
          data: [2.1, 1.8, -0.5, 3.2, 2.7, 1.9, 0.8, 2.4, 1.6, 3.1, 2.2, 1.5],
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.1,
        },
        {
          label: 'Benchmark (%)',
          data: [1.5, 1.2, -1.1, 2.8, 2.1, 1.4, 0.3, 1.9, 1.1, 2.6, 1.8, 1.0],
          borderColor: '#6B7280',
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderDash: [5, 5],
          fill: false,
        },
      ],
    };

    const volumeData = {
      labels: months.slice(0, 12),
      datasets: [
        {
          label: 'Trading Volume ($)',
          data: [180000, 220000, 165000, 290000, 245000, 210000, 185000, 235000, 200000, 275000, 195000, 250000],
          backgroundColor: '#10B981',
          borderColor: '#059669',
          borderWidth: 1,
        },
      ],
    };

    return { performanceData, volumeData };
  };

  const chartData = generatePerformanceData();

  const generateReport = async () => {
    if (!selectedAsset || !selectedTemplate) {
      alert('Please select an asset and template');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const template = templates.find(t => t.id === selectedTemplate);
      if (!template) return;

      const newReport: PerformanceReport = {
        id: `report-${Date.now()}`,
        assetId: selectedAsset,
        period: reportType,
        startDate: dateRange.start,
        endDate: dateRange.end,
        metrics: {
          totalReturn: 5.5 + Math.random() * 10,
          annualizedReturn: 8.0 + Math.random() * 8,
          volatility: 10.0 + Math.random() * 15,
          sharpeRatio: 0.3 + Math.random() * 0.8,
          maxDrawdown: -(Math.random() * 15),
          totalVolume: 1000000 + Math.random() * 2000000,
          avgYield: 5.0 + Math.random() * 5,
        },
        compliance: {
          regulatory: Math.random() > 0.1,
          audit: Math.random() > 0.2,
          documentation: Math.random() > 0.05,
        },
        status: 'draft',
        createdAt: new Date(),
      };

      setReports(prev => [newReport, ...prev]);
      
      alert('Report generated successfully!');
    } catch (error) {
      alert('Error generating report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const exportReport = (reportId: string, format: 'pdf' | 'excel') => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    // Simulate export
    alert(`Exporting report as ${format.toUpperCase()}...`);
    
    // In a real implementation, this would generate and download the file
    setTimeout(() => {
      const blob = new Blob([`Report data for ${report.assetId}`], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `performance-report-${report.id}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
  };

  const selectedAssetData = assets.find(a => a.id === selectedAsset);
  const currentReport = reports.find(r => r.status === 'published') || reports[0];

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
            return `${context.dataset.label}: ${context.parsed.y.toFixed(2)}%`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          callback: (value: any) => `${value}%`,
        },
      },
    },
  };

  const volumeChartOptions = {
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
        beginAtZero: true,
        ticks: {
          callback: (value: any) => `$${(value / 1000)}K`,
        },
      },
    },
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Performance Reporting</h2>
            <p className="text-sm text-gray-600 mt-1">
              Generate comprehensive performance reports for your assets
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Asset Selector */}
            <select
              value={selectedAsset}
              onChange={(e) => setSelectedAsset(e.target.value)}
              className="text-sm border border-gray-300 rounded px-3 py-2"
            >
              <option value="">Select Asset</option>
              {assets.slice(0, 10).map(asset => (
                <option key={asset.id} value={asset.id}>
                  {asset.name.length > 30 ? asset.name.substring(0, 30) + '...' : asset.name}
                </option>
              ))}
            </select>

            {/* Report Type */}
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className="text-sm border border-gray-300 rounded px-3 py-2"
            >
              <option value="quarterly">Quarterly</option>
              <option value="annual">Annual</option>
              <option value="custom">Custom Period</option>
            </select>

            {/* Template Selector */}
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="text-sm border border-gray-300 rounded px-3 py-2"
            >
              {templates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>

            {/* Generate Report Button */}
            <button
              onClick={generateReport}
              disabled={isGenerating || !selectedAsset || !selectedTemplate}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Report
                </>
              )}
            </button>
          </div>
        </div>

        {/* Date Range for Custom Reports */}
        {reportType === 'custom' && (
          <div className="mt-4 flex items-center gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={dateRange.start.toISOString().split('T')[0]}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: new Date(e.target.value) }))}
                className="text-sm border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={dateRange.end.toISOString().split('T')[0]}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: new Date(e.target.value) }))}
                className="text-sm border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </div>
        )}
      </div>

      {/* Performance Overview */}
      {selectedAssetData && currentReport && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Key Metrics */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Metrics</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Return</span>
                <div className="flex items-center">
                  {currentReport.metrics.totalReturn >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-600 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-600 mr-1" />
                  )}
                  <span className={`font-semibold ${currentReport.metrics.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {currentReport.metrics.totalReturn >= 0 ? '+' : ''}{currentReport.metrics.totalReturn.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Annualized Return</span>
                <span className="font-semibold text-gray-900">
                  {currentReport.metrics.annualizedReturn.toFixed(2)}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Volatility</span>
                <span className="font-semibold text-gray-900">
                  {currentReport.metrics.volatility.toFixed(1)}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Sharpe Ratio</span>
                <span className={`font-semibold ${currentReport.metrics.sharpeRatio >= 1 ? 'text-green-600' : currentReport.metrics.sharpeRatio >= 0.5 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {currentReport.metrics.sharpeRatio.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Max Drawdown</span>
                <span className="font-semibold text-red-600">
                  {currentReport.metrics.maxDrawdown.toFixed(1)}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Avg Yield</span>
                <span className="font-semibold text-gray-900">
                  {currentReport.metrics.avgYield.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Performance Chart */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance vs Benchmark</h3>
            {chartData && (
              <div style={{ height: '300px' }}>
                <Line data={chartData.performanceData} options={chartOptions} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Volume Analysis */}
      {chartData && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Trading Volume Analysis</h3>
          <div style={{ height: '300px' }}>
            <Bar data={chartData.volumeData} options={volumeChartOptions} />
          </div>
        </div>
      )}

      {/* Reports History */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Report History</h3>
          <button className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
            <Filter className="w-4 h-4 mr-1" />
            Filter
          </button>
        </div>

        <div className="space-y-3">
          {reports.map(report => (
            <div key={report.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="font-medium text-gray-900">
                      {report.period.charAt(0).toUpperCase() + report.period.slice(1)} Report
                    </div>
                    <div className="text-sm text-gray-600">
                      {report.startDate.toLocaleDateString()} - {report.endDate.toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {report.metrics.totalReturn >= 0 ? '+' : ''}{report.metrics.totalReturn.toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-500">Return</div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Compliance Status */}
                  <div className="flex space-x-1">
                    <div className={`w-2 h-2 rounded-full ${report.compliance.regulatory ? 'bg-green-500' : 'bg-red-500'}`} title="Regulatory" />
                    <div className={`w-2 h-2 rounded-full ${report.compliance.audit ? 'bg-green-500' : 'bg-red-500'}`} title="Audit" />
                    <div className={`w-2 h-2 rounded-full ${report.compliance.documentation ? 'bg-green-500' : 'bg-red-500'}`} title="Documentation" />
                  </div>

                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    report.status === 'published' ? 'bg-green-100 text-green-800' :
                    report.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {report.status}
                  </span>
                </div>

                <div className="flex space-x-1">
                  <button
                    onClick={() => exportReport(report.id, 'pdf')}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="Export as PDF"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => exportReport(report.id, 'excel')}
                    className="p-2 text-gray-400 hover:text-gray-600"
                    title="Export as Excel"
                  >
                    <BarChart3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Compliance Summary */}
      {currentReport && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${currentReport.compliance.regulatory ? 'text-green-600' : 'text-red-600'}`}>
                {currentReport.compliance.regulatory ? '✓' : '✗'}
              </div>
              <div className="text-sm text-gray-600">Regulatory Compliance</div>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${currentReport.compliance.audit ? 'text-green-600' : 'text-red-600'}`}>
                {currentReport.compliance.audit ? '✓' : '✗'}
              </div>
              <div className="text-sm text-gray-600">Audit Completion</div>
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${currentReport.compliance.documentation ? 'text-green-600' : 'text-red-600'}`}>
                {currentReport.compliance.documentation ? '✓' : '✗'}
              </div>
              <div className="text-sm text-gray-600">Documentation</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceReporting;
