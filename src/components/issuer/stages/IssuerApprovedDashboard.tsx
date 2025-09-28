import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Plus, 
  TrendingUp, 
  DollarSign, 
  Users, 
  FileText,
  BarChart3,
  ArrowRight,
  Building,
  Wallet
} from 'lucide-react';
import { Layout } from '../../layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';

interface AssetOverview {
  totalAssets: number;
  totalValue: string;
  activeValidations: number;
  completedValidations: number;
  pendingSubmissions: number;
}

interface RecentActivity {
  id: string;
  type: 'asset_submitted' | 'validation_complete' | 'asset_approved' | 'oracle_update';
  title: string;
  description: string;
  timestamp: Date;
  status: 'success' | 'pending' | 'warning';
}

/**
 * Stage 3: Approved Issuer Dashboard
 * Main hub for verified issuers with asset overview and quick actions
 */
export const IssuerApprovedDashboard: React.FC = () => {
  const navigate = useNavigate();
  
  const [assetOverview, setAssetOverview] = useState<AssetOverview>({
    totalAssets: 0,
    totalValue: '$0',
    activeValidations: 0,
    completedValidations: 0,
    pendingSubmissions: 0
  });

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // TODO: Replace with actual contract calls
      // Simulate loading data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAssetOverview({
        totalAssets: 3,
        totalValue: '$2,450,000',
        activeValidations: 1,
        completedValidations: 2,
        pendingSubmissions: 1
      });

      setRecentActivity([
        {
          id: '1',
          type: 'validation_complete',
          title: 'Property Validation Complete',
          description: 'Commercial Office Building #CO-001 has been successfully validated',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          status: 'success'
        },
        {
          id: '2',
          type: 'asset_submitted',
          title: 'New Asset Submitted',
          description: 'Residential Complex #RC-003 submitted for oracle verification',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
          status: 'pending'
        },
        {
          id: '3',
          type: 'oracle_update',
          title: 'Oracle Valuation Updated',
          description: 'Warehouse Property #WH-002 received updated market valuation',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          status: 'success'
        }
      ]);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitNewAsset = () => {
    navigate('/issuer/submit-asset');
  };

  const handleViewAssets = () => {
    navigate('/issuer/assets');
  };

  const handleViewAnalytics = () => {
    navigate('/issuer/performance');
  };

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'asset_submitted':
        return <FileText className="h-4 w-4" />;
      case 'validation_complete':
        return <CheckCircle className="h-4 w-4" />;
      case 'asset_approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'oracle_update':
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getActivityColor = (status: RecentActivity['status']) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-amber-600 bg-amber-100';
      case 'warning':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffHours < 1) return 'Less than an hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
                <Building className="h-8 w-8 text-blue-600" />
                <span>Issuer Dashboard</span>
                <CheckCircle className="h-6 w-6 text-green-600" />
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                Welcome back! Manage your assets and track validation progress.
              </p>
            </div>
            <Button
              onClick={handleSubmitNewAsset}
              className="flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Submit New Asset</span>
            </Button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Assets */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Assets</p>
                    <p className="text-2xl font-bold text-gray-900">{assetOverview.totalAssets}</p>
                  </div>
                  <Building className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            {/* Total Value */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Value</p>
                    <p className="text-2xl font-bold text-gray-900">{assetOverview.totalValue}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            {/* Active Validations */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Validations</p>
                    <p className="text-2xl font-bold text-gray-900">{assetOverview.activeValidations}</p>
                  </div>
                  <Users className="h-8 w-8 text-amber-600" />
                </div>
              </CardContent>
            </Card>

            {/* Completed Validations */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">{assetOverview.completedValidations}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Quick Actions */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={handleSubmitNewAsset}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2">
                      <Plus className="h-4 w-4" />
                      <span>Submit New Asset</span>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={handleViewAssets}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2">
                      <Building className="h-4 w-4" />
                      <span>Manage Assets</span>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={handleViewAnalytics}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2">
                      <BarChart3 className="h-4 w-4" />
                      <span>View Analytics</span>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => navigate('/issuer/documents')}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4" />
                      <span>Documents</span>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg"
                      >
                        <div className={`p-2 rounded-full ${getActivityColor(activity.status)}`}>
                          {getActivityIcon(activity.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                          <p className="text-xs text-gray-500 mt-2">{formatTimeAgo(activity.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 text-center">
                    <Button
                      variant="outline"
                      onClick={() => navigate('/issuer/activity')}
                    >
                      View All Activity
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};
