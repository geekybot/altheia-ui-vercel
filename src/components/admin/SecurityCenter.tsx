
import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  Activity, 
  Settings, 
  Users, 
  RefreshCw,
  Download,
  Search,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

// Types for security monitoring
interface SecurityAlert {
  id: string;
  type: 'suspicious_activity' | 'failed_login' | 'unusual_transaction' | 'data_breach' | 'anomaly_detected';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: string;
  userId?: string;
  source: string;
  status: 'active' | 'investigating' | 'resolved' | 'false_positive';
  actions?: string[];
}

interface SecurityMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  status: 'normal' | 'warning' | 'critical';
}

interface UserSession {
  id: string;
  userId: string;
  userEmail: string;
  ipAddress: string;
  location: string;
  device: string;
  browser: string;
  loginTime: string;
  lastActivity: string;
  status: 'active' | 'idle' | 'terminated';
  riskScore: number;
}

interface SecurityConfiguration {
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    expirationDays: number;
  };
  sessionManagement: {
    maxSessions: number;
    sessionTimeout: number;
    idleTimeout: number;
  };
  accessControl: {
    maxFailedAttempts: number;
    lockoutDuration: number;
    ipWhitelist: string[];
    geoBlocking: boolean;
  };
  monitoring: {
    enableAnomalyDetection: boolean;
    alertThresholds: Record<string, number>;
    retentionDays: number;
  };
}

interface SecurityCenterProps {
  userRole?: 'admin' | 'security_officer' | 'analyst';
  onAlertAction?: (alertId: string, action: string) => void;
  onConfigUpdate?: (config: SecurityConfiguration) => void;
}

export const SecurityCenter: React.FC<SecurityCenterProps> = ({ 
  onAlertAction,
  onConfigUpdate 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'alerts' | 'sessions' | 'analytics' | 'config'>('overview');
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Mock data - replace with actual API calls
  const [securityMetrics] = useState<SecurityMetric[]>([
    {
      id: 'active-threats',
      name: 'Active Threats',
      value: 7,
      unit: 'alerts',
      trend: 'up',
      change: 12,
      status: 'warning'
    },
    {
      id: 'failed-logins',
      name: 'Failed Logins',
      value: 23,
      unit: 'attempts',
      trend: 'down',
      change: -8,
      status: 'normal'
    },
    {
      id: 'anomalies',
      name: 'Anomalies Detected',
      value: 3,
      unit: 'events',
      trend: 'stable',
      change: 0,
      status: 'normal'
    },
    {
      id: 'risk-score',
      name: 'Overall Risk Score',
      value: 73,
      unit: '/100',
      trend: 'down',
      change: -5,
      status: 'warning'
    }
  ]);

  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([
    {
      id: 'alert-1',
      type: 'suspicious_activity',
      severity: 'high',
      title: 'Multiple Failed Login Attempts',
      description: 'User account user@example.com has 15 failed login attempts from IP 192.168.1.100',
      timestamp: '2024-03-20T10:30:00Z',
      userId: 'user-123',
      source: 'Authentication System',
      status: 'active',
      actions: ['Block IP', 'Lock Account', 'Investigate']
    },
    {
      id: 'alert-2',
      type: 'unusual_transaction',
      severity: 'medium',
      title: 'Large Transaction Volume',
      description: 'User has exceeded normal transaction volume by 300% in the last hour',
      timestamp: '2024-03-20T09:45:00Z',
      userId: 'user-456',
      source: 'Transaction Monitor',
      status: 'investigating',
      actions: ['Review Transaction', 'Contact User', 'Temporary Limit']
    },
    {
      id: 'alert-3',
      type: 'anomaly_detected',
      severity: 'low',
      title: 'Unusual Access Pattern',
      description: 'User accessing platform from new geographic location',
      timestamp: '2024-03-20T08:15:00Z',
      userId: 'user-789',
      source: 'Geolocation Monitor',
      status: 'resolved',
      actions: ['Verify Location', 'Send Alert']
    }
  ]);

  const [userSessions] = useState<UserSession[]>([
    {
      id: 'session-1',
      userId: 'user-123',
      userEmail: 'alice@example.com',
      ipAddress: '192.168.1.100',
      location: 'New York, USA',
      device: 'Desktop',
      browser: 'Chrome 122',
      loginTime: '2024-03-20T08:00:00Z',
      lastActivity: '2024-03-20T10:25:00Z',
      status: 'active',
      riskScore: 85
    },
    {
      id: 'session-2',
      userId: 'user-456',
      userEmail: 'bob@example.com',
      ipAddress: '10.0.0.50',
      location: 'London, UK',
      device: 'Mobile',
      browser: 'Safari 17',
      loginTime: '2024-03-20T09:30:00Z',
      lastActivity: '2024-03-20T10:20:00Z',
      status: 'active',
      riskScore: 25
    },
    {
      id: 'session-3',
      userId: 'user-789',
      userEmail: 'charlie@example.com',
      ipAddress: '172.16.0.10',
      location: 'Tokyo, Japan',
      device: 'Tablet',
      browser: 'Firefox 123',
      loginTime: '2024-03-20T07:45:00Z',
      lastActivity: '2024-03-20T08:30:00Z',
      status: 'idle',
      riskScore: 45
    }
  ]);

  const [securityConfig, setSecurityConfig] = useState<SecurityConfiguration>({
    passwordPolicy: {
      minLength: 12,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      expirationDays: 90
    },
    sessionManagement: {
      maxSessions: 3,
      sessionTimeout: 480,
      idleTimeout: 30
    },
    accessControl: {
      maxFailedAttempts: 5,
      lockoutDuration: 15,
      ipWhitelist: [],
      geoBlocking: false
    },
    monitoring: {
      enableAnomalyDetection: true,
      alertThresholds: {
        failedLogins: 10,
        transactionVolume: 1000000,
        riskScore: 80
      },
      retentionDays: 90
    }
  });

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        // Simulate data refresh
        console.log('Refreshing security data...');
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const handleAlertAction = (alertId: string, action: string) => {
    setSecurityAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, status: action === 'resolve' ? 'resolved' : 'investigating' }
          : alert
      )
    );
    onAlertAction?.(alertId, action);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-50';
      case 'investigating': return 'text-yellow-600 bg-yellow-50';
      case 'resolved': return 'text-green-600 bg-green-50';
      case 'false_positive': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const filteredAlerts = securityAlerts.filter(alert => {
    const matchesSeverity = filterSeverity === 'all' || alert.severity === filterSeverity;
    const matchesSearch = alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Security Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {securityMetrics.map((metric) => (
          <div key={metric.id} className="bg-white p-6 rounded-lg border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-500">{metric.name}</h3>
              {metric.trend === 'up' ? (
                <TrendingUp className={`w-4 h-4 ${
                  metric.status === 'critical' ? 'text-red-500' : 
                  metric.status === 'warning' ? 'text-yellow-500' : 'text-green-500'
                }`} />
              ) : metric.trend === 'down' ? (
                <TrendingDown className="w-4 h-4 text-green-500" />
              ) : (
                <Activity className="w-4 h-4 text-gray-400" />
              )}
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {metric.value}{metric.unit}
                </div>
                <p className={`text-sm ${
                  metric.change > 0 ? 'text-red-600' : metric.change < 0 ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {metric.change > 0 ? '+' : ''}{metric.change}% from last period
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Alerts */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Recent Security Alerts</h3>
            <button 
              onClick={() => setActiveTab('alerts')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View All Alerts
            </button>
          </div>
        </div>
        <div className="divide-y">
          {filteredAlerts.slice(0, 5).map((alert) => (
            <div key={alert.id} className="p-4 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    alert.severity === 'critical' ? 'bg-red-500' :
                    alert.severity === 'high' ? 'bg-orange-500' :
                    alert.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}></div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-900">{alert.title}</h4>
                    <p className="text-sm text-gray-600">{alert.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(alert.status)}`}>
                    {alert.status.replace('_', ' ')}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Sessions Summary */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Active Sessions</h3>
            <button 
              onClick={() => setActiveTab('sessions')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Manage Sessions
            </button>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {userSessions.filter(s => s.status === 'active').length}
              </div>
              <p className="text-sm text-gray-600">Active Sessions</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {userSessions.filter(s => s.riskScore > 70).length}
              </div>
              <p className="text-sm text-gray-600">High Risk Sessions</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">
                {userSessions.filter(s => s.status === 'idle').length}
              </div>
              <p className="text-sm text-gray-600">Idle Sessions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAlertsTab = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Security Alerts</h3>
        </div>
        <div className="divide-y">
          {filteredAlerts.map((alert) => (
            <div key={alert.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity.toUpperCase()}
                    </span>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded ${getStatusColor(alert.status)}`}>
                      {alert.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-500">{alert.source}</span>
                  </div>
                  <h4 className="text-lg font-medium text-gray-900 mb-1">{alert.title}</h4>
                  <p className="text-gray-600 mb-2">{alert.description}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(alert.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="ml-4">
                  <div className="flex space-x-2">
                    {alert.actions?.map((action, index) => (
                      <button
                        key={index}
                        onClick={() => handleAlertAction(alert.id, action.toLowerCase().replace(' ', '_'))}
                        className="px-3 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSessionsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Active User Sessions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Device
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {userSessions.map((session) => (
                <tr key={session.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{session.userEmail}</div>
                      <div className="text-sm text-gray-500">{session.ipAddress}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{session.location}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{session.device}</div>
                      <div className="text-sm text-gray-500">{session.browser}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-medium ${
                      session.riskScore > 70 ? 'text-red-600' :
                      session.riskScore > 40 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {session.riskScore}/100
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      session.status === 'active' ? 'bg-green-100 text-green-800' :
                      session.status === 'idle' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {session.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">View</button>
                    <button className="text-red-600 hover:text-red-900">Terminate</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      {/* Analytics would include charts and detailed security metrics */}
      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Analytics</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <p className="text-gray-500">Threat Trend Chart</p>
          </div>
          <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
            <p className="text-gray-500">Geographic Risk Distribution</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderConfigTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Security Configuration</h3>
        </div>
        <div className="p-6 space-y-6">
          {/* Password Policy */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-4">Password Policy</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Length
                </label>
                <input
                  type="number"
                  value={securityConfig.passwordPolicy.minLength}
                  onChange={(e) => setSecurityConfig(prev => ({
                    ...prev,
                    passwordPolicy: { ...prev.passwordPolicy, minLength: parseInt(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password Expiration (days)
                </label>
                <input
                  type="number"
                  value={securityConfig.passwordPolicy.expirationDays}
                  onChange={(e) => setSecurityConfig(prev => ({
                    ...prev,
                    passwordPolicy: { ...prev.passwordPolicy, expirationDays: parseInt(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {[
                { key: 'requireUppercase', label: 'Require Uppercase Letters' },
                { key: 'requireLowercase', label: 'Require Lowercase Letters' },
                { key: 'requireNumbers', label: 'Require Numbers' },
                { key: 'requireSpecialChars', label: 'Require Special Characters' }
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={securityConfig.passwordPolicy[key as keyof typeof securityConfig.passwordPolicy] as boolean}
                    onChange={(e) => setSecurityConfig(prev => ({
                      ...prev,
                      passwordPolicy: { ...prev.passwordPolicy, [key]: e.target.checked }
                    }))}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Session Management */}
          <div>
            <h4 className="text-md font-medium text-gray-900 mb-4">Session Management</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Sessions per User
                </label>
                <input
                  type="number"
                  value={securityConfig.sessionManagement.maxSessions}
                  onChange={(e) => setSecurityConfig(prev => ({
                    ...prev,
                    sessionManagement: { ...prev.sessionManagement, maxSessions: parseInt(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Timeout (minutes)
                </label>
                <input
                  type="number"
                  value={securityConfig.sessionManagement.sessionTimeout}
                  onChange={(e) => setSecurityConfig(prev => ({
                    ...prev,
                    sessionManagement: { ...prev.sessionManagement, sessionTimeout: parseInt(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Idle Timeout (minutes)
                </label>
                <input
                  type="number"
                  value={securityConfig.sessionManagement.idleTimeout}
                  onChange={(e) => setSecurityConfig(prev => ({
                    ...prev,
                    sessionManagement: { ...prev.sessionManagement, idleTimeout: parseInt(e.target.value) }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={() => onConfigUpdate?.(securityConfig)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Shield className="w-8 h-8 mr-3 text-blue-600" />
            Security Center
          </h1>
          <p className="text-gray-600 mt-1">Monitor and manage platform security</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'text-green-600' : 'text-gray-400'}`} />
            <span className="text-sm text-gray-600">Auto-refresh</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'alerts', label: 'Security Alerts', icon: AlertTriangle },
            { id: 'sessions', label: 'User Sessions', icon: Users },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp },
            { id: 'config', label: 'Configuration', icon: Settings }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'alerts' && renderAlertsTab()}
      {activeTab === 'sessions' && renderSessionsTab()}
      {activeTab === 'analytics' && renderAnalyticsTab()}
      {activeTab === 'config' && renderConfigTab()}
    </div>
  );
};

export default SecurityCenter;
