import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Star, 
  MapPin,
  ArrowUpDown
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ViewToggle } from '../ui/ViewToggle';

// Types
interface Asset {
  id: string;
  name: string;
  symbol: string;
  type: 'real-estate' | 'commodity' | 'equity' | 'bond' | 'alternative';
  location: string;
  totalValue: number;
  availableShares: number;
  pricePerShare: number;
  minimumInvestment: number;
  expectedYield: number;
  riskScore: number;
  validationStatus: 'pending' | 'validated' | 'rejected';
  issuer: string;
  dateIssued: string;
  documents: number;
  isFavorite: boolean;
  tags: string[];
  description: string;
  image?: string;
}

interface FilterState {
  search: string;
  assetTypes: string[];
  riskRange: [number, number];
  yieldRange: [number, number];
  investmentRange: [number, number];
  validationStatus: string[];
  location: string;
  sortBy: 'name' | 'yield' | 'risk' | 'price' | 'date';
  sortOrder: 'asc' | 'desc';
}

const MOCK_ASSETS: Asset[] = [
  {
    id: '1',
    name: 'Manhattan Office Complex',
    symbol: 'MOC',
    type: 'real-estate',
    location: 'New York, NY',
    totalValue: 50000000,
    availableShares: 100000,
    pricePerShare: 500,
    minimumInvestment: 1000,
    expectedYield: 8.5,
    riskScore: 3,
    validationStatus: 'validated',
    issuer: 'Premium Real Estate LLC',
    dateIssued: '2024-03-15',
    documents: 12,
    isFavorite: true,
    tags: ['commercial', 'prime-location', 'income-generating'],
    description: 'Prime commercial real estate in Manhattan financial district with long-term tenants.',
  },
  {
    id: '2',
    name: 'Gold Mining Rights',
    symbol: 'GMR',
    type: 'commodity',
    location: 'Nevada, USA',
    totalValue: 25000000,
    availableShares: 50000,
    pricePerShare: 500,
    minimumInvestment: 500,
    expectedYield: 12.3,
    riskScore: 4,
    validationStatus: 'validated',
    issuer: 'Mountain Gold Corp',
    dateIssued: '2024-03-10',
    documents: 8,
    isFavorite: false,
    tags: ['precious-metals', 'mining', 'commodity'],
    description: 'Mining rights for proven gold reserves with established extraction operations.',
  },
  {
    id: '3',
    name: 'Tech Startup Equity',
    symbol: 'TSE',
    type: 'equity',
    location: 'San Francisco, CA',
    totalValue: 10000000,
    availableShares: 20000,
    pricePerShare: 500,
    minimumInvestment: 2500,
    expectedYield: 25.0,
    riskScore: 8,
    validationStatus: 'pending',
    issuer: 'Innovation Ventures',
    dateIssued: '2024-03-20',
    documents: 6,
    isFavorite: false,
    tags: ['technology', 'high-growth', 'startup'],
    description: 'Early-stage AI company with proprietary machine learning algorithms.',
  },
];

const ASSET_TYPES = [
  { value: 'real-estate', label: 'Real Estate', icon: '🏢' },
  { value: 'commodity', label: 'Commodities', icon: '🥇' },
  { value: 'equity', label: 'Equity', icon: '📈' },
  { value: 'bond', label: 'Bonds', icon: '📊' },
  { value: 'alternative', label: 'Alternative', icon: '🔮' },
];

const VALIDATION_STATUS = [
  { value: 'validated', label: 'Validated', color: 'green' },
  { value: 'pending', label: 'Pending', color: 'yellow' },
  { value: 'rejected', label: 'Rejected', color: 'red' },
];

export const AssetExplorer: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [assets, setAssets] = useState<Asset[]>(MOCK_ASSETS);
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    assetTypes: [],
    riskRange: [1, 10],
    yieldRange: [0, 50],
    investmentRange: [0, 100000],
    validationStatus: ['validated'],
    location: '',
    sortBy: 'yield',
    sortOrder: 'desc',
  });

  // Filter and sort assets
  const filteredAssets = useMemo(() => {
    let filtered = assets.filter(asset => {
      // Search filter
      if (filters.search && !asset.name.toLowerCase().includes(filters.search.toLowerCase()) &&
          !asset.symbol.toLowerCase().includes(filters.search.toLowerCase()) &&
          !asset.issuer.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }

      // Asset type filter
      if (filters.assetTypes.length > 0 && !filters.assetTypes.includes(asset.type)) {
        return false;
      }

      // Risk range filter
      if (asset.riskScore < filters.riskRange[0] || asset.riskScore > filters.riskRange[1]) {
        return false;
      }

      // Yield range filter
      if (asset.expectedYield < filters.yieldRange[0] || asset.expectedYield > filters.yieldRange[1]) {
        return false;
      }

      // Investment range filter
      if (asset.minimumInvestment < filters.investmentRange[0] || 
          asset.minimumInvestment > filters.investmentRange[1]) {
        return false;
      }

      // Validation status filter
      if (filters.validationStatus.length > 0 && 
          !filters.validationStatus.includes(asset.validationStatus)) {
        return false;
      }

      // Location filter
      if (filters.location && !asset.location.toLowerCase().includes(filters.location.toLowerCase())) {
        return false;
      }

      return true;
    });

    // Sort assets
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (filters.sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'yield':
          aValue = a.expectedYield;
          bValue = b.expectedYield;
          break;
        case 'risk':
          aValue = a.riskScore;
          bValue = b.riskScore;
          break;
        case 'price':
          aValue = a.pricePerShare;
          bValue = b.pricePerShare;
          break;
        case 'date':
          aValue = new Date(a.dateIssued);
          bValue = new Date(b.dateIssued);
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return filters.sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return filters.sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [assets, filters]);

  const toggleFavorite = (assetId: string) => {
    setAssets(prev => prev.map(asset => 
      asset.id === assetId ? { ...asset, isFavorite: !asset.isFavorite } : asset
    ));
  };

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      assetTypes: [],
      riskRange: [1, 10],
      yieldRange: [0, 50],
      investmentRange: [0, 100000],
      validationStatus: ['validated'],
      location: '',
      sortBy: 'yield',
      sortOrder: 'desc',
    });
  };

  const getRiskColor = (score: number) => {
    if (score <= 3) return 'text-green-600';
    if (score <= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Asset Explorer</h1>
          <p className="text-gray-600 mt-1">
            Discover and invest in tokenized real-world assets
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            variant={showFilters ? 'primary' : 'outline'}
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
          </Button>
          
          <ViewToggle 
            viewMode={viewMode}
            onChange={setViewMode}
          />
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search assets by name, symbol, or issuer..."
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-6 space-y-6">
              {/* Asset Types */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Asset Types
                </label>
                <div className="flex flex-wrap gap-2">
                  {ASSET_TYPES.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => {
                        const newTypes = filters.assetTypes.includes(type.value)
                          ? filters.assetTypes.filter(t => t !== type.value)
                          : [...filters.assetTypes, type.value];
                        updateFilter('assetTypes', newTypes);
                      }}
                      className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        filters.assetTypes.includes(type.value)
                          ? 'bg-blue-100 border-blue-300 text-blue-700'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="mr-2">{type.icon}</span>
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Validation Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Validation Status
                </label>
                <div className="flex gap-2">
                  {VALIDATION_STATUS.map((status) => (
                    <button
                      key={status.value}
                      onClick={() => {
                        const newStatuses = filters.validationStatus.includes(status.value)
                          ? filters.validationStatus.filter(s => s !== status.value)
                          : [...filters.validationStatus, status.value];
                        updateFilter('validationStatus', newStatuses);
                      }}
                      className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        filters.validationStatus.includes(status.value)
                          ? 'bg-blue-100 border-blue-300 text-blue-700'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Range Filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Risk Score: {filters.riskRange[0]} - {filters.riskRange[1]}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={filters.riskRange[1]}
                    onChange={(e) => updateFilter('riskRange', [filters.riskRange[0], parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expected Yield: {filters.yieldRange[0]}% - {filters.yieldRange[1]}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={filters.yieldRange[1]}
                    onChange={(e) => updateFilter('yieldRange', [filters.yieldRange[0], parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Investment: ${filters.investmentRange[0]} - ${filters.investmentRange[1].toLocaleString()}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100000"
                    step="500"
                    value={filters.investmentRange[1]}
                    onChange={(e) => updateFilter('investmentRange', [filters.investmentRange[0], parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Location and Sort */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="Enter location..."
                    value={filters.location}
                    onChange={(e) => updateFilter('location', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => updateFilter('sortBy', e.target.value as FilterState['sortBy'])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="yield">Expected Yield</option>
                    <option value="risk">Risk Score</option>
                    <option value="price">Price per Share</option>
                    <option value="name">Name</option>
                    <option value="date">Date Issued</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Order
                  </label>
                  <button
                    onClick={() => updateFilter('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"
                  >
                    <ArrowUpDown className="w-4 h-4" />
                    {filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <Button variant="outline" onClick={clearFilters}>
                  Clear All Filters
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Summary */}
      <div className="flex justify-between items-center">
        <p className="text-gray-600">
          Showing {filteredAssets.length} of {assets.length} assets
        </p>
      </div>

      {/* Assets Grid/List */}
      <div className={`grid gap-6 ${
        viewMode === 'grid' 
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
          : 'grid-cols-1'
      }`}>
        <AnimatePresence>
          {filteredAssets.map((asset) => (
            <motion.div
              key={asset.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="h-fit"
            >
              <Card className={`p-6 hover:shadow-lg transition-shadow ${
                viewMode === 'list' ? 'flex items-center gap-6' : ''
              }`}>
                {/* Asset Header */}
                <div className={`${viewMode === 'list' ? 'flex-1' : ''}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{asset.name}</h3>
                      <p className="text-gray-600 text-sm">{asset.symbol}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleFavorite(asset.id)}
                        className={`p-1 rounded-full ${
                          asset.isFavorite ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'
                        }`}
                      >
                        <Star className={`w-5 h-5 ${asset.isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      <Badge 
                        variant={asset.validationStatus === 'validated' ? 'success' : 
                                asset.validationStatus === 'pending' ? 'warning' : 'error'}
                      >
                        {asset.validationStatus}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4">{asset.description}</p>

                  {/* Asset Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      {asset.location}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Price per Share</span>
                        <p className="font-semibold">${asset.pricePerShare}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Min Investment</span>
                        <p className="font-semibold">${asset.minimumInvestment.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Expected Yield</span>
                        <p className="font-semibold text-green-600">{asset.expectedYield}%</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Risk Score</span>
                        <p className={`font-semibold ${getRiskColor(asset.riskScore)}`}>
                          {asset.riskScore}/10
                        </p>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {asset.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className={`${viewMode === 'list' ? 'flex gap-3' : 'flex gap-2 mt-4'}`}>
                  <Button variant="outline" className="flex-1">
                    View Details
                  </Button>
                  <Button variant="primary" className="flex-1">
                    Invest Now
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredAssets.length === 0 && (
        <Card className="p-12 text-center">
          <div className="text-gray-400 mb-4">
            <Search className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No assets found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your filters or search terms to find assets.
          </p>
          <Button variant="outline" onClick={clearFilters}>
            Clear All Filters
          </Button>
        </Card>
      )}
    </div>
  );
};
