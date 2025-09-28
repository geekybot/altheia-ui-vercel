import React, { useState } from 'react';
import { Filter, Wallet, TrendingUp, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store';
import { AssetCard } from './AssetCard';
import { RiskYieldChart } from '../charts/RiskYieldChart';
import { Asset, AssetType, RiskGrade } from '../../types';
import { Badge } from '../ui/Badge';
import { UnifiedAssetList } from '../shared/UnifiedAssetList';

export const InvestorDashboard: React.FC = () => {
  const { assets } = useAppStore();
  const [selectedRiskGrades, setSelectedRiskGrades] = useState<RiskGrade[]>([]);
  const [selectedAssetTypes, setSelectedAssetTypes] = useState<AssetType[]>([]);
  
  // Only show scored assets to investors
  const scoredAssets = assets.filter(asset => asset.status === 'scored');
  
  // Apply filters
  const filteredAssets = scoredAssets.filter(asset => {
    const matchesRiskGrade = selectedRiskGrades.length === 0 || 
      (asset.riskScore && selectedRiskGrades.includes(asset.riskScore.grade));
      
    const matchesAssetType = selectedAssetTypes.length === 0 || 
      selectedAssetTypes.includes(asset.assetType);
      
    return matchesRiskGrade && matchesAssetType;
  });
  
  const toggleRiskGrade = (grade: RiskGrade) => {
    setSelectedRiskGrades(prev => 
      prev.includes(grade) 
        ? prev.filter(g => g !== grade)
        : [...prev, grade]
    );
  };
  
  const toggleAssetType = (type: AssetType) => {
    setSelectedAssetTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };
  
  // Risk grade options grouped by risk level
  const riskGradeGroups: {name: string, grades: RiskGrade[]}[] = [
    { name: 'Investment Grade', grades: ['AAA', 'AA', 'A', 'BBB'] },
    { name: 'High Yield', grades: ['BB', 'B'] },
    { name: 'Distressed', grades: ['CCC', 'CC', 'C', 'D'] },
  ];
  
  // Asset type options
  const assetTypeOptions: {label: string, value: AssetType}[] = [
    { label: 'Treasury', value: 'treasury' },
    { label: 'Real Estate', value: 'real-estate' },
    { label: 'SME Loan', value: 'sme-loan' },
    { label: 'Corporate Bond', value: 'corporate-bond' },
    { label: 'Structured Product', value: 'structured-product' },
    { label: 'Other', value: 'other' },
  ];
  
  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Investor Dashboard</h1>
          <p className="mt-1 text-dark-500">
            Explore scored assets and make investment decisions
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card className="bg-accent-50 border-l-4 border-accent-500">
          <CardContent className="py-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-dark-500 text-sm">Available Assets</p>
                <p className="text-3xl font-bold text-dark-900">{scoredAssets.length}</p>
              </div>
              <Filter className="h-10 w-10 text-accent-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-primary-50 border-l-4 border-primary-500">
          <CardContent className="py-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-dark-500 text-sm">Portfolio Value</p>
                <p className="text-3xl font-bold text-dark-900">$0</p>
              </div>
              <Wallet className="h-10 w-10 text-primary-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-success-50 border-l-4 border-success-500">
          <CardContent className="py-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-dark-500 text-sm">Avg. Yield</p>
                <p className="text-3xl font-bold text-dark-900">-</p>
              </div>
              <TrendingUp className="h-10 w-10 text-success-500" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-dark-500 mb-2">Risk Grade</h3>
                  {riskGradeGroups.map(group => (
                    <div key={group.name} className="mb-3">
                      <p className="text-xs text-dark-400 mb-1">{group.name}</p>
                      <div className="flex flex-wrap gap-2">
                        {group.grades.map(grade => (
                          <Badge
                            key={grade}
                            variant={selectedRiskGrades.includes(grade) ? 'primary' : 'neutral'}
                            className={`cursor-pointer ${
                              selectedRiskGrades.includes(grade) 
                                ? 'bg-primary-100 text-primary-800' 
                                : 'bg-dark-100 text-dark-600'
                            }`}
                            onClick={() => toggleRiskGrade(grade)}
                          >
                            {grade}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-dark-500 mb-2">Asset Type</h3>
                  <div className="flex flex-wrap gap-2">
                    {assetTypeOptions.map(option => (
                      <Badge
                        key={option.value}
                        variant={selectedAssetTypes.includes(option.value) ? 'secondary' : 'neutral'}
                        className={`cursor-pointer ${
                          selectedAssetTypes.includes(option.value) 
                            ? 'bg-secondary-100 text-secondary-800' 
                            : 'bg-dark-100 text-dark-600'
                        }`}
                        onClick={() => toggleAssetType(option.value)}
                      >
                        {option.label}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="pt-4 border-t border-dark-200">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth
                    onClick={() => {
                      setSelectedRiskGrades([]);
                      setSelectedAssetTypes([]);
                    }}
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Risk vs. Yield</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <RiskYieldChart assets={scoredAssets} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <div className="lg:col-span-2">
          {/* Investment Opportunities */}
          <UnifiedAssetList 
            persona="investor" 
            maxItems={6} 
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};