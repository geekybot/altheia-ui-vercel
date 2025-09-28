import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
import {
  Shield,
  CheckCircle,
  AlertCircle,
  XCircle,
  Clock,
  FileText,
  Eye,
  Download,
  Calendar,
  User,
  Building,
  Gavel,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Filter,
  Search,
  Plus
} from 'lucide-react';

interface ComplianceCenterProps {
  className?: string;
}

interface ComplianceRecord {
  id: string;
  assetId: string;
  assetName: string;
  type: 'kyc' | 'aml' | 'regulatory' | 'audit' | 'documentation';
  status: 'compliant' | 'pending' | 'non-compliant' | 'expired';
  lastCheck: Date;
  nextCheck: Date;
  expiryDate?: Date;
  documents: ComplianceDocument[];
  officer: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  notes?: string;
}

interface ComplianceDocument {
  id: string;
  name: string;
  type: string;
  uploadDate: Date;
  status: 'approved' | 'pending' | 'rejected';
  url?: string;
}

interface ComplianceMetrics {
  totalAssets: number;
  compliantAssets: number;
  pendingReviews: number;
  expiringSoon: number;
  nonCompliantAssets: number;
  completionRate: number;
}

interface ComplianceAlert {
  id: string;
  type: 'expiry_warning' | 'non_compliance' | 'document_missing' | 'review_required';
  severity: 'low' | 'medium' | 'high' | 'critical';
  assetId: string;
  assetName: string;
  message: string;
  dueDate?: Date;
  actionRequired: string;
}

const ComplianceCenter: React.FC<ComplianceCenterProps> = ({ className = '' }) => {
  const { assets, user } = useAppStore();
  const [complianceRecords, setComplianceRecords] = useState<ComplianceRecord[]>([]);
  const [complianceMetrics, setComplianceMetrics] = useState<ComplianceMetrics | null>(null);
  const [complianceAlerts, setComplianceAlerts] = useState<ComplianceAlert[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'records' | 'alerts' | 'documents'>('overview');

  // Initialize compliance data
  useEffect(() => {
    const initializeComplianceData = () => {
      // Mock compliance records
      const mockRecords: ComplianceRecord[] = [
        {
          id: 'compliance-1',
          assetId: 'asset-1',
          assetName: 'Manhattan Office Building',
          type: 'regulatory',
          status: 'compliant',
          lastCheck: new Date(2024, 11, 15),
          nextCheck: new Date(2025, 2, 15),
          expiryDate: new Date(2025, 5, 15),
          documents: [
            {
              id: 'doc-1',
              name: 'SEC Registration',
              type: 'regulatory',
              uploadDate: new Date(2024, 10, 1),
              status: 'approved'
            },
            {
              id: 'doc-2',
              name: 'Property Deed',
              type: 'legal',
              uploadDate: new Date(2024, 10, 5),
              status: 'approved'
            }
          ],
          officer: 'Sarah Johnson',
          priority: 'medium',
          notes: 'All regulatory requirements met. Next review scheduled for Q1 2025.'
        },
        {
          id: 'compliance-2',
          assetId: 'asset-2',
          assetName: 'Tech Startup Equity Pool',
          type: 'kyc',
          status: 'pending',
          lastCheck: new Date(2024, 11, 10),
          nextCheck: new Date(2024, 11, 25),
          documents: [
            {
              id: 'doc-3',
              name: 'Investor Verification',
              type: 'kyc',
              uploadDate: new Date(2024, 11, 10),
              status: 'pending'
            }
          ],
          officer: 'Michael Chen',
          priority: 'high',
          notes: 'Pending investor KYC verification. Review deadline approaching.'
        },
        {
          id: 'compliance-3',
          assetId: 'asset-3',
          assetName: 'Green Energy Infrastructure',
          type: 'aml',
          status: 'compliant',
          lastCheck: new Date(2024, 10, 20),
          nextCheck: new Date(2025, 1, 20),
          expiryDate: new Date(2025, 4, 20),
          documents: [
            {
              id: 'doc-4',
              name: 'AML Compliance Report',
              type: 'aml',
              uploadDate: new Date(2024, 10, 15),
              status: 'approved'
            }
          ],
          officer: 'Emma Davis',
          priority: 'low',
          notes: 'AML compliance verified. Clean transaction history.'
        },
        {
          id: 'compliance-4',
          assetId: 'asset-4',
          assetName: 'Corporate Bond Fund',
          type: 'audit',
          status: 'expired',
          lastCheck: new Date(2024, 8, 1),
          nextCheck: new Date(2024, 11, 30),
          expiryDate: new Date(2024, 11, 1),
          documents: [
            {
              id: 'doc-5',
              name: 'Annual Audit Report',
              type: 'audit',
              uploadDate: new Date(2024, 7, 15),
              status: 'approved'
            }
          ],
          officer: 'Robert Wilson',
          priority: 'critical',
          notes: 'Audit compliance expired. Immediate action required.'
        },
        {
          id: 'compliance-5',
          assetId: 'asset-5',
          assetName: 'Renewable Energy Credits',
          type: 'documentation',
          status: 'non-compliant',
          lastCheck: new Date(2024, 11, 5),
          nextCheck: new Date(2024, 11, 20),
          documents: [
            {
              id: 'doc-6',
              name: 'Environmental Certificate',
              type: 'environmental',
              uploadDate: new Date(2024, 10, 1),
              status: 'rejected'
            }
          ],
          officer: 'Lisa Zhang',
          priority: 'high',
          notes: 'Environmental documentation rejected. Resubmission required.'
        }
      ];

      // Mock compliance alerts
      const mockAlerts: ComplianceAlert[] = [
        {
          id: 'alert-1',
          type: 'expiry_warning',
          severity: 'high',
          assetId: 'asset-1',
          assetName: 'Manhattan Office Building',
          message: 'Regulatory compliance expires in 6 months',
          dueDate: new Date(2025, 5, 15),
          actionRequired: 'Schedule renewal review'
        },
        {
          id: 'alert-2',
          type: 'review_required',
          severity: 'critical',
          assetId: 'asset-4',
          assetName: 'Corporate Bond Fund',
          message: 'Audit compliance has expired',
          dueDate: new Date(2024, 11, 30),
          actionRequired: 'Submit updated audit report'
        },
        {
          id: 'alert-3',
          type: 'document_missing',
          severity: 'medium',
          assetId: 'asset-2',
          assetName: 'Tech Startup Equity Pool',
          message: 'KYC documentation pending review',
          dueDate: new Date(2024, 11, 25),
          actionRequired: 'Complete KYC verification'
        },
        {
          id: 'alert-4',
          type: 'non_compliance',
          severity: 'high',
          assetId: 'asset-5',
          assetName: 'Renewable Energy Credits',
          message: 'Environmental documentation rejected',
          actionRequired: 'Resubmit compliant documentation'
        }
      ];

      // Calculate compliance metrics
      const mockMetrics: ComplianceMetrics = {
        totalAssets: mockRecords.length,
        compliantAssets: mockRecords.filter(r => r.status === 'compliant').length,
        pendingReviews: mockRecords.filter(r => r.status === 'pending').length,
        expiringSoon: mockRecords.filter(r => {
          if (!r.expiryDate) return false;
          const daysUntilExpiry = (r.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
          return daysUntilExpiry <= 90 && daysUntilExpiry > 0;
        }).length,
        nonCompliantAssets: mockRecords.filter(r => r.status === 'non-compliant' || r.status === 'expired').length,
        completionRate: (mockRecords.filter(r => r.status === 'compliant').length / mockRecords.length) * 100
      };

      setComplianceRecords(mockRecords);
      setComplianceAlerts(mockAlerts);
      setComplianceMetrics(mockMetrics);
    };

    initializeComplianceData();
  }, []);

  // Filter compliance records
  const filteredRecords = complianceRecords.filter(record => {
    const assetMatch = selectedAsset === 'all' || record.assetId === selectedAsset;
    const typeMatch = selectedType === 'all' || record.type === selectedType;
    const statusMatch = selectedStatus === 'all' || record.status === selectedStatus;
    const searchMatch = searchTerm === '' || 
      record.assetName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.officer.toLowerCase().includes(searchTerm.toLowerCase());
    
    return assetMatch && typeMatch && statusMatch && searchMatch;
  });

  const refreshData = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'non-compliant':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'expired':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'non-compliant':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'high':
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      case 'medium':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'low':
        return <AlertCircle className="w-5 h-5 text-blue-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  if (!complianceMetrics) {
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
            <h2 className="text-xl font-semibold text-gray-900">Compliance Center</h2>
            <p className="text-sm text-gray-600 mt-1">
              Monitor and manage compliance requirements across all assets
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Tab Navigation */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {(['overview', 'records', 'alerts', 'documents'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors capitalize ${
                    activeTab === tab
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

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
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Compliance Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-gray-900">
                    {complianceMetrics.totalAssets}
                  </div>
                  <div className="text-sm text-gray-600">Total Assets</div>
                </div>
                <Building className="w-8 h-8 text-gray-400" />
              </div>
            </div>

            <div className="bg-green-50 rounded-lg border border-green-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {complianceMetrics.compliantAssets}
                  </div>
                  <div className="text-sm text-green-700">Compliant</div>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-yellow-600">
                    {complianceMetrics.pendingReviews}
                  </div>
                  <div className="text-sm text-yellow-700">Pending</div>
                </div>
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </div>

            <div className="bg-orange-50 rounded-lg border border-orange-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {complianceMetrics.expiringSoon}
                  </div>
                  <div className="text-sm text-orange-700">Expiring Soon</div>
                </div>
                <Calendar className="w-8 h-8 text-orange-600" />
              </div>
            </div>

            <div className="bg-red-50 rounded-lg border border-red-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {complianceMetrics.nonCompliantAssets}
                  </div>
                  <div className="text-sm text-red-700">Non-Compliant</div>
                </div>
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {complianceMetrics.completionRate.toFixed(1)}%
                  </div>
                  <div className="text-sm text-blue-700">Completion Rate</div>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Critical Alerts */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Critical Alerts</h3>
            <div className="space-y-3">
              {complianceAlerts
                .filter(alert => alert.severity === 'critical' || alert.severity === 'high')
                .slice(0, 5)
                .map(alert => (
                  <div key={alert.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      {getSeverityIcon(alert.severity)}
                      <div>
                        <div className="font-medium text-gray-900">{alert.assetName}</div>
                        <div className="text-sm text-gray-600">{alert.message}</div>
                        {alert.dueDate && (
                          <div className="text-xs text-gray-500">
                            Due: {alert.dueDate.toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{alert.actionRequired}</div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                        alert.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Records Tab */}
      {activeTab === 'records' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Asset</label>
                <select
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="all">All Assets</option>
                  {assets.slice(0, 10).map(asset => (
                    <option key={asset.id} value={asset.id}>
                      {asset.name.length > 30 ? asset.name.substring(0, 30) + '...' : asset.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="kyc">KYC</option>
                  <option value="aml">AML</option>
                  <option value="regulatory">Regulatory</option>
                  <option value="audit">Audit</option>
                  <option value="documentation">Documentation</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="all">All Statuses</option>
                  <option value="compliant">Compliant</option>
                  <option value="pending">Pending</option>
                  <option value="non-compliant">Non-Compliant</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search assets, officers..."
                    className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 text-sm"
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Records Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Asset</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Type</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Status</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Priority</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Officer</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Next Check</th>
                    <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map(record => (
                    <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">{record.assetName}</div>
                          <div className="text-sm text-gray-600">{record.documents.length} documents</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800 capitalize">
                          {record.type}
                        </span>
                      </td>
                      <td className="text-center py-3 px-4">
                        <div className="flex items-center justify-center space-x-2">
                          {getStatusIcon(record.status)}
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(record.status)} capitalize`}>
                            {record.status.replace('-', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="text-center py-3 px-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(record.priority)} capitalize`}>
                          {record.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900">{record.officer}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {record.nextCheck.toLocaleDateString()}
                      </td>
                      <td className="text-center py-3 px-4">
                        <div className="flex justify-center space-x-1">
                          <button className="p-1 text-gray-400 hover:text-gray-600" title="View Details">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-gray-600" title="Download Report">
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Alerts Tab */}
      {activeTab === 'alerts' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Compliance Alerts</h3>
            <button className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
              <Filter className="w-4 h-4 mr-1" />
              Filter
            </button>
          </div>

          <div className="space-y-4">
            {complianceAlerts.map(alert => (
              <div key={alert.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  {getSeverityIcon(alert.severity)}
                  <div>
                    <div className="font-medium text-gray-900">{alert.assetName}</div>
                    <div className="text-sm text-gray-600">{alert.message}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Action Required: {alert.actionRequired}
                    </div>
                    {alert.dueDate && (
                      <div className="text-xs text-gray-500">
                        Due: {alert.dueDate.toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                    alert.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                    alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {alert.severity.toUpperCase()}
                  </span>
                  <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Take Action
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Compliance Documents</h3>
            <button className="flex items-center px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-1" />
              Upload Document
            </button>
          </div>

          <div className="space-y-4">
            {complianceRecords.flatMap(record => 
              record.documents.map(doc => (
                <div key={doc.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <FileText className="w-8 h-8 text-gray-400" />
                    <div>
                      <div className="font-medium text-gray-900">{doc.name}</div>
                      <div className="text-sm text-gray-600">{record.assetName}</div>
                      <div className="text-xs text-gray-500">
                        Uploaded: {doc.uploadDate.toLocaleDateString()} • Type: {doc.type}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      doc.status === 'approved' ? 'bg-green-100 text-green-800' :
                      doc.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    } capitalize`}>
                      {doc.status}
                    </span>
                    <button className="p-1 text-gray-400 hover:text-gray-600" title="Download">
                      <Download className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-gray-400 hover:text-gray-600" title="View">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceCenter;
