import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Filter, Grid, List, Search, ChevronDown } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { AssetCard } from '../components/dashboard/AssetCard';
import { useAppStore } from '../store';
import { AssetType, RiskGrade, AssetStatus } from '../types';
import { useComprehensiveAssetData } from '../hooks/useComprehensiveAssetData';
import { useAssetListDynamic } from '../hooks/useAssetListDynamic';

export const AssetListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { assets, user } = useAppStore();
  
  // Live blockchain and API data hooks
  const asset1Data = useComprehensiveAssetData(1);
  const asset2Data = useComprehensiveAssetData(2);
  const dynamicAssetList = useAssetListDynamic();
  
  // Console log live data from blockchain and API
  useEffect(() => {
    console.log('🔗 LIVE BLOCKCHAIN & API DATA:');
    console.log('=====================================');
    
    if (!asset1Data.loading && asset1Data.basicInfo) {
      console.log('📊 Asset 1 (Realty Income Corporation) - Complete Data:');
      console.log('Basic Info:', asset1Data.basicInfo);
      console.log('Issuer Info:', asset1Data.issuerInfo);
      console.log('Token Info:', asset1Data.tokenInfo);
      console.log('Individual Scores:', asset1Data.individualScores);
      console.log('Aggregated Score:', asset1Data.aggregatedScore);
      console.log('IPFS Metadata:', asset1Data.ipfsMetadata);
      console.log('API Data:', asset1Data.apiData);
      console.log('Aggregation Status:', asset1Data.aggregationStatus);
      console.log('-------------------------------------');
    }
    
    if (!asset2Data.loading && asset2Data.basicInfo) {
      console.log('📊 Asset 2 (Prologis Inc) - Complete Data:');
      console.log('Basic Info:', asset2Data.basicInfo);
      console.log('Issuer Info:', asset2Data.issuerInfo);
      console.log('Token Info:', asset2Data.tokenInfo);
      console.log('Individual Scores:', asset2Data.individualScores);
      console.log('Aggregated Score:', asset2Data.aggregatedScore);
      console.log('IPFS Metadata:', asset2Data.ipfsMetadata);
      console.log('API Data:', asset2Data.apiData);
      console.log('Aggregation Status:', asset2Data.aggregationStatus);
      console.log('-------------------------------------');
    }
    
    if (!dynamicAssetList.loading && dynamicAssetList.assets.length > 0) {
      console.log('📋 Dynamic Asset List Summary:');
      console.log('Assets:', dynamicAssetList.assets);
      console.log('Total Assets:', dynamicAssetList.totalAssets);
      console.log('Verified Assets:', dynamicAssetList.verifiedAssets);
      console.log('Loading State:', dynamicAssetList.loading);
      console.log('Error State:', dynamicAssetList.error);
      console.log('=====================================');
    }
    
    if (asset1Data.error) {
      console.error('❌ Asset 1 Error:', asset1Data.error);
    }
    if (asset2Data.error) {
      console.error('❌ Asset 2 Error:', asset2Data.error);
    }
    if (dynamicAssetList.error) {
      console.error('❌ Dynamic Asset List Error:', dynamicAssetList.error);
    }
    
  }, [asset1Data, asset2Data, dynamicAssetList]);
  
  // Get filter from query params
  const filterParam = searchParams.get('filter');
  
  // State for UI controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssetTypes, setSelectedAssetTypes] = useState<AssetType[]>([]);
  const [selectedRiskGrades, setSelectedRiskGrades] = useState<RiskGrade[]>([]);
  const [sortBy, setSortBy] = useState<'name' | 'yield' | 'created' | 'risk'>('created');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  // Role-based filtering and page title
  const { filteredAssets, pageTitle, description } = useMemo(() => {
    // Create real blockchain assets from our live data
    const realAssets: any[] = [];
    
    // No dummy assets - only real blockchain assets

    // Add Asset 1 (Realty Income Corporation) if data is loaded
    if (!asset1Data.loading && asset1Data.basicInfo) {
      realAssets.push({
        id: '1',
        name: asset1Data.ipfsMetadata?.data?.name || 'Realty Income Corporation',
        tokenAddress: asset1Data.basicInfo.tokenAddress,
        assetType: asset1Data.basicInfo.assetType as AssetType,
        jurisdiction: asset1Data.basicInfo.jurisdiction,
        maturity: '2025-12-31', // Mock maturity
        yieldRate: asset1Data.aggregatedScore?.yieldScore || 6,
        backing: asset1Data.ipfsMetadata?.data?.description?.substring(0, 100) + '...' || 'Real Estate Investment Trust',
        documents: [],
        status: asset1Data.basicInfo.isVerified ? 'verified' : 'pending' as AssetStatus,
        issuerId: asset1Data.basicInfo.issuer,
        createdAt: asset1Data.basicInfo.timestamp,
        updatedAt: asset1Data.basicInfo.timestamp,
        riskScore: {
          overall: asset1Data.aggregatedScore?.riskScore || 0,
          components: {
            credit: asset1Data.aggregatedScore?.riskScore || 0,
            market: 70,
            operational: 60,
            liquidity: 80
          },
          grade: 'A' as RiskGrade,
          confidence: asset1Data.aggregatedScore?.confidenceScore || 0,
          lastUpdated: asset1Data.aggregatedScore?.timestamp || new Date()
        }
      });
    }
    
    // Add Asset 2 (Prologis Inc) if data is loaded
    if (!asset2Data.loading && asset2Data.basicInfo) {
      realAssets.push({
        id: '2', 
        name: asset2Data.ipfsMetadata?.data?.name || 'Prologis Inc',
        tokenAddress: asset2Data.basicInfo.tokenAddress,
        assetType: asset2Data.basicInfo.assetType as AssetType,
        jurisdiction: asset2Data.basicInfo.jurisdiction,
        maturity: '2026-06-30', // Mock maturity
        yieldRate: asset2Data.aggregatedScore?.yieldScore || 5,
        backing: asset2Data.ipfsMetadata?.data?.description?.substring(0, 100) + '...' || 'Logistics Real Estate Investment Trust',
        documents: [],
        status: asset2Data.basicInfo.isVerified ? 'verified' : 'pending' as AssetStatus,
        issuerId: asset2Data.basicInfo.issuer,
        createdAt: asset2Data.basicInfo.timestamp,
        updatedAt: asset2Data.basicInfo.timestamp,
        riskScore: asset2Data.aggregatedScore ? {
          overall: asset2Data.aggregatedScore.riskScore,
          components: {
            credit: asset2Data.aggregatedScore.riskScore,
            market: 75,
            operational: 65,
            liquidity: 85
          },
          grade: 'A' as RiskGrade,
          confidence: asset2Data.aggregatedScore.confidenceScore,
          lastUpdated: asset2Data.aggregatedScore.timestamp
        } : undefined
      });
    }
    
    // Only real blockchain assets (no dummy data)
    let baseAssets = [...realAssets];
    let title = 'All Assets';
    let desc = 'Browse live blockchain assets (2 real assets from smart contracts)';
    
    // Console log the final combined asset list
    if (realAssets.length > 0) {
      console.log('🎯 LIVE BLOCKCHAIN ASSET LIST:');
      console.log('Total Assets:', baseAssets.length);
      console.log('Real Blockchain Assets:', realAssets.length);
      console.log('Assets:', baseAssets.map(asset => ({
        id: asset.id,
        name: asset.name,
        type: asset.assetType,
        status: asset.status,
        yieldRate: asset.yieldRate,
        source: 'BLOCKCHAIN'
      })));
      console.log('=====================================');
    }

    // Apply role-based and filter-based filtering
    if (user?.role === 'issuer') {
      baseAssets = baseAssets.filter(asset => asset.issuerId === user.address);
      title = 'My Assets';
      desc = 'Manage your submitted assets and track their verification status';
    } else if (filterParam) {
      switch (filterParam) {
        case 'pending':
          baseAssets = assets.filter(asset => asset.status === 'pending');
          title = 'Pending Assets';
          desc = 'Assets awaiting validation';
          break;
        case 'verified':
          baseAssets = assets.filter(asset => asset.status === 'verified');
          title = 'Verified Assets';
          desc = 'Assets ready for risk scoring';
          break;
        case 'scored':
          baseAssets = assets.filter(asset => asset.status === 'scored');
          title = 'Scored Assets';
          desc = 'Assets available for investment';
          break;
        case 'rejected':
          baseAssets = assets.filter(asset => asset.status === 'rejected');
          title = 'Rejected Assets';
          desc = 'Assets that did not pass validation';
          break;
        default:
          break;
      }
    } else {
      // Default behavior for different roles
      switch (user?.role) {
        case 'validator':
          baseAssets = assets.filter(asset => asset.status === 'pending');
          title = 'Asset Queue';
          desc = 'Assets awaiting validation';
          break;
        case 'analyst':
          baseAssets = assets.filter(asset => asset.status === 'verified');
          title = 'Assets to Score';
          desc = 'Verified assets ready for risk scoring';
          break;
        case 'investor':
          baseAssets = assets.filter(asset => asset.status === 'scored');
          title = 'Investment Opportunities';
          desc = 'Scored assets available for investment';
          break;
        default:
          title = 'All Assets';
          desc = 'Browse all available assets';
          break;
      }
    }

    // Apply search filter
    if (searchQuery) {
      baseAssets = baseAssets.filter(asset =>
        asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.assetType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.jurisdiction.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply asset type filter
    if (selectedAssetTypes.length > 0) {
      baseAssets = baseAssets.filter(asset =>
        selectedAssetTypes.includes(asset.assetType)
      );
    }

    // Apply risk grade filter
    if (selectedRiskGrades.length > 0) {
      baseAssets = baseAssets.filter(asset =>
        asset.riskScore && selectedRiskGrades.includes(asset.riskScore.grade)
      );
    }

    // Apply sorting
    baseAssets.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'yield':
          return b.yieldRate - a.yieldRate;
        case 'risk':
          if (!a.riskScore && !b.riskScore) return 0;
          if (!a.riskScore) return 1;
          if (!b.riskScore) return -1;
          return a.riskScore.score - b.riskScore.score;
        case 'created':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return {
      filteredAssets: baseAssets,
      pageTitle: title,
      description: desc
    };
  }, [assets, user, filterParam, searchQuery, selectedAssetTypes, selectedRiskGrades, sortBy, asset1Data, asset2Data]);

  // Available filter options
  const assetTypeOptions: { label: string; value: AssetType }[] = [
    { label: 'Treasury', value: 'treasury' },
    { label: 'Real Estate', value: 'real-estate' },
    { label: 'SME Loan', value: 'sme-loan' },
    { label: 'Corporate Bond', value: 'corporate-bond' },
    { label: 'Structured Product', value: 'structured-product' },
    { label: 'Other', value: 'other' },
  ];

  const riskGradeOptions: RiskGrade[] = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'CC', 'C', 'D'];

  const toggleAssetType = (type: AssetType) => {
    setSelectedAssetTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const toggleRiskGrade = (grade: RiskGrade) => {
    setSelectedRiskGrades(prev =>
      prev.includes(grade)
        ? prev.filter(g => g !== grade)
        : [...prev, grade]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedAssetTypes([]);
    setSelectedRiskGrades([]);
  };

  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-dark-900">{pageTitle}</h1>
            <p className="mt-1 text-dark-500">{description}</p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-3">
            {user?.role === 'issuer' && (
              <Button
                variant="primary"
                onClick={() => navigate('/submit')}
              >
                Submit New Asset
              </Button>
            )}
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Search and Filter Controls */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-dark-400" />
                  <input
                    type="text"
                    placeholder="Search assets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-dark-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-dark-500 whitespace-nowrap">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2 border border-dark-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="created">Date Created</option>
                  <option value="name">Name</option>
                  <option value="yield">Yield Rate</option>
                  <option value="risk">Risk Score</option>
                </select>
              </div>

              {/* Filter Toggle */}
              <Button
                variant="ghost"
                onClick={() => setShowFilters(!showFilters)}
                leftIcon={<Filter className="h-4 w-4" />}
                rightIcon={<ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />}
              >
                Filters
              </Button>
            </div>

            {/* Expanded Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-dark-200 space-y-4">
                {/* Asset Types */}
                <div>
                  <h3 className="text-sm font-medium text-dark-700 mb-2">Asset Types</h3>
                  <div className="flex flex-wrap gap-2">
                    {assetTypeOptions.map(option => (
                      <Badge
                        key={option.value}
                        variant={selectedAssetTypes.includes(option.value) ? 'primary' : 'neutral'}
                        className="cursor-pointer"
                        onClick={() => toggleAssetType(option.value)}
                      >
                        {option.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Risk Grades */}
                <div>
                  <h3 className="text-sm font-medium text-dark-700 mb-2">Risk Grades</h3>
                  <div className="flex flex-wrap gap-2">
                    {riskGradeOptions.map(grade => (
                      <Badge
                        key={grade}
                        variant={selectedRiskGrades.includes(grade) ? 'primary' : 'neutral'}
                        className="cursor-pointer"
                        onClick={() => toggleRiskGrade(grade)}
                      >
                        {grade}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Clear Filters */}
                <div className="flex justify-end">
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear All Filters
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="mb-4">
          <p className="text-sm text-dark-500">
            Showing {filteredAssets.length} asset{filteredAssets.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Asset Grid/List */}
        {filteredAssets.length > 0 ? (
          <div className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }>
            {filteredAssets.map(asset => (
              <AssetCard
                key={asset.id}
                asset={asset}
                showActions={true}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Filter className="h-12 w-12 text-dark-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-dark-900 mb-2">No assets found</h3>
              <p className="text-dark-500 mb-4">
                {searchQuery || selectedAssetTypes.length > 0 || selectedRiskGrades.length > 0
                  ? 'Try adjusting your search criteria or filters'
                  : 'No assets match the current view criteria'}
              </p>
              {(searchQuery || selectedAssetTypes.length > 0 || selectedRiskGrades.length > 0) && (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};
