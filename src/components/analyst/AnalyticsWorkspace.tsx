import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import AnalyticsDashboard from './AnalyticsDashboard';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Download,
  Filter,
  Search
} from 'lucide-react';

interface MarketData {
  id: string;
  asset: string;
  sector: string;
  volume: number;
  price: number;
  change24h: number;
  trend: 'up' | 'down' | 'stable';
}

interface AnalyticsReport {
  id: string;
  title: string;
  date: string;
  type: 'market' | 'risk' | 'performance';
  status: 'published' | 'draft';
}

export const AnalyticsWorkspace: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const marketData: MarketData[] = [
    {
      id: '1',
      asset: 'Manhattan Office Building',
      sector: 'Real Estate',
      volume: 2500000,
      price: 125.50,
      change24h: 2.3,
      trend: 'up'
    },
    {
      id: '2',
      asset: 'Tech Startup Equity',
      sector: 'Technology',
      volume: 850000,
      price: 45.20,
      change24h: -1.2,
      trend: 'down'
    },
    {
      id: '3',
      asset: 'Green Energy Fund',
      sector: 'Energy',
      volume: 1200000,
      price: 89.75,
      change24h: 0.5,
      trend: 'stable'
    }
  ];

  const reports: AnalyticsReport[] = [
    {
      id: '1',
      title: 'Q4 Real Estate Market Analysis',
      date: '2024-01-15',
      type: 'market',
      status: 'published'
    },
    {
      id: '2',
      title: 'Risk Assessment: Tech Sector',
      date: '2024-01-14',
      type: 'risk',
      status: 'draft'
    },
    {
      id: '3',
      title: 'Performance Report: Green Assets',
      date: '2024-01-13',
      type: 'performance',
      status: 'published'
    }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />;
      default: return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'market': return 'bg-blue-100 text-blue-800';
      case 'risk': return 'bg-red-100 text-red-800';
      case 'performance': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Workspace</h1>
        <p className="text-gray-600">Comprehensive market analysis and reporting tools</p>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="market">Market Data</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="tools">Analysis Tools</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <AnalyticsDashboard />
        </TabsContent>

        <TabsContent value="market" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <CardTitle>Market Data</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search assets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {marketData.map((data) => (
                  <div key={data.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        {getTrendIcon(data.trend)}
                        <div>
                          <h3 className="font-medium">{data.asset}</h3>
                          <p className="text-sm text-gray-500">{data.sector}</p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">${data.price.toFixed(2)}</div>
                      <div className={`text-sm ${data.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {data.change24h >= 0 ? '+' : ''}{data.change24h}%
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">${(data.volume / 1000000).toFixed(1)}M</div>
                      <div className="text-sm text-gray-500">Volume</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Analytics Reports</CardTitle>
                <Button>
                  <Download className="h-4 w-4 mr-2" />
                  Create Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reports.map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="font-medium">{report.title}</h3>
                        <p className="text-sm text-gray-500">{report.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getTypeColor(report.type)}>
                        {report.type}
                      </Badge>
                      <Badge variant={report.status === 'published' ? 'primary' : 'secondary'}>
                        {report.status}
                      </Badge>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tools" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Portfolio Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Analyze portfolio performance and risk metrics
                </p>
                <Button className="w-full">Launch Tool</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Market Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Track and analyze market trends and patterns
                </p>
                <Button className="w-full">Launch Tool</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="h-5 w-5 mr-2" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Comprehensive risk analysis and scoring
                </p>
                <Button className="w-full">Launch Tool</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
