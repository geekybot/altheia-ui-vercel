import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, ChevronLeft, BarChart3, Filter } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { useAppStore } from '../store';
import { RiskYieldChart } from '../components/charts/RiskYieldChart';
import { Asset, AssetType, RiskGrade } from '../types';
import { Badge } from '../components/ui/Badge';

export const InsightsPage: React.FC = () => {
  const navigate = useNavigate();
  const { assets } = useAppStore();
  const [selectedJurisdictions, setSelectedJurisdictions] = useState<string[]>([]);
  const [selectedAssetTypes, setSelectedAssetTypes] = useState<AssetType[]>([]);
  
  // Only show scored assets
  const scoredAssets = assets.filter(asset => asset.status === 'scored');
  
  // Apply filters
  const filteredAssets = scoredAssets.filter(asset => {
    const matchesJurisdiction = selectedJurisdictions.length === 0 || 
      selectedJurisdictions.includes(asset.jurisdiction);
      
    const matchesAssetType = selectedAssetTypes.length === 0 || 
      selectedAssetTypes.includes(asset.assetType);
      
    return matchesJurisdiction && matchesAssetType;
  });
  
  const toggleJurisdiction = (jurisdiction: string) => {
    setSelectedJurisdictions(prev => 
      prev.includes(jurisdiction) 
        ? prev.filter(j => j !== jurisdiction)
        : [...prev, jurisdiction]
    );
  };
  
  const toggleAssetType = (type: AssetType) => {
    setSelectedAssetTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };
  
  // Get unique jurisdictions
  const jurisdictions = Array.from(new Set(scoredAssets.map(asset => asset.jurisdiction)));
  
  // Get unique asset types
  const assetTypes = Array.from(new Set(scoredAssets.map(asset => asset.assetType)));
  
  // Sort assets by yield
  const topYieldAssets = [...filteredAssets]
    .sort((a, b) => {
      const aYield = a.metrics?.annualizedYield || a.yieldRate;
      const bYield = b.metrics?.annualizedYield || b.yieldRate;
      return bYield - aYield;
    })
    .slice(0, 5);
  
  // Get risk grade counts for heatmap
  const riskGradeCounts: Record<RiskGrade, number> = {
    'AAA': 0, 'AA': 0, 'A': 0, 'BBB': 0, 'BB': 0, 
    'B': 0, 'CCC': 0, 'CC': 0, 'C': 0, 'D': 0
  };
  
  filteredAssets.forEach(asset => {
    if (asset.riskScore) {
      riskGradeCounts[asset.riskScore.grade] += 1;
    }
  });
  
  // Format asset type for display
  const formatAssetType = (type: AssetType): string => {
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };
  
  const getRiskGradeColor = (grade: string) => {
    const firstChar = grade.charAt(0);
    switch (firstChar) {
      case 'A': return 'text-success-600 bg-success-100';
      case 'B': return 'text-warning-600 bg-warning-100';
      case 'C': return 'text-error-600 bg-error-100';
      case 'D': return 'text-error-700 bg-error-200';
      default: return 'text-dark-600 bg-dark-100';
    }
  };
  
  const getIntensityClass = (count: number, max: number) => {
    const ratio = count / Math.max(max, 1);
    if (ratio === 0) return 'bg-dark-100';
    if (ratio < 0.2) return 'bg-primary-100';
    if (ratio < 0.4) return 'bg-primary-200';
    if (ratio < 0.6) return 'bg-primary-300';
    if (ratio < 0.8) return 'bg-primary-400';
    return 'bg-primary-500 text-white';
  };
  
  const maxCount = Math.max(...Object.values(riskGradeCounts));
  
  const generateAINaturalLanguageExplanation = (asset: Asset) => {
    if (!asset.riskScore) return "This asset hasn't been scored yet.";
    
    const grade = asset.riskScore.grade;
    const yieldRate = asset.metrics?.annualizedYield || asset.yieldRate;
    const breakdown = asset.riskScore.breakdown;
    
    // Generate explanation based on risk grade
    let riskLevel = '';
    let recommendation = '';
    
    if (['AAA', 'AA', 'A'].includes(grade)) {
      riskLevel = 'low';
      recommendation = 'considered very safe for investment';
    } else if (['BBB', 'BB'].includes(grade)) {
      riskLevel = 'moderate';
      recommendation = 'generally stable but with some potential volatility';
    } else if (['B', 'CCC'].includes(grade)) {
      riskLevel = 'significant';
      recommendation = 'suitable for investors with higher risk tolerance';
    } else {
      riskLevel = 'high';
      recommendation = 'speculative and only appropriate for high-risk portfolios';
    }
    
    // Identify strengths and weaknesses
    const scores = [
      { name: 'yield', score: breakdown.yieldScore },
      { name: 'volatility', score: breakdown.volatilityScore },
      { name: 'jurisdiction', score: breakdown.jurisdictionScore },
      { name: 'backing', score: breakdown.backingScore }
    ];
    
    scores.sort((a, b) => b.score - a.score);
    const strength = scores[0].name;
    scores.sort((a, b) => a.score - b.score);
    const weakness = scores[0].name;
    
    return `This ${asset.assetType.replace('-', ' ')} asset from ${asset.jurisdiction} has a ${grade} rating, indicating ${riskLevel} risk. 
    With a ${yieldRate.toFixed(2)}% yield rate, it's ${recommendation}. 
    Its strongest attribute is ${strength} and its weakest area is ${weakness}.`;
  };
  
  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            leftIcon={<ChevronLeft className="h-4 w-4" />}
            onClick={() => navigate(-1)}
          >
            Back
          </Button>
        </div>
        
        <div className="md:flex md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-dark-900">Risk & Yield Insights</h1>
            <p className="mt-1 text-dark-500">
              Analyze risk-yield relationships across different assets and jurisdictions
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-medium text-dark-800 mb-2">Jurisdiction</h3>
                  <div className="flex flex-wrap gap-2">
                    {jurisdictions.map(jurisdiction => (
                      <Badge
                        key={jurisdiction}
                        variant={selectedJurisdictions.includes(jurisdiction) ? "primary" : "neutral"}
                        className="cursor-pointer"
                        onClick={() => toggleJurisdiction(jurisdiction)}
                      >
                        {jurisdiction}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium text-dark-800 mb-2">Asset Type</h3>
                  <div className="flex flex-wrap gap-2">
                    {assetTypes.map(type => (
                      <Badge
                        key={type}
                        variant={selectedAssetTypes.includes(type) ? "primary" : "neutral"}
                        className="cursor-pointer"
                        onClick={() => toggleAssetType(type)}
                      >
                        {formatAssetType(type)}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Risk Grade Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {Object.entries(riskGradeCounts).map(([grade, count]) => (
                    <div 
                      key={grade}
                      className={`p-2 text-center rounded ${getIntensityClass(count, maxCount)}`}
                    >
                      <div className="text-xs font-medium">{grade}</div>
                      <div className="font-semibold">{count}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Risk vs Yield Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <RiskYieldChart assets={filteredAssets} />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Top Yielding Assets</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-dark-200">
                        <th className="pb-2 font-medium text-dark-500">Asset</th>
                        <th className="pb-2 font-medium text-dark-500">Type</th>
                        <th className="pb-2 font-medium text-dark-500">Risk Grade</th>
                        <th className="pb-2 font-medium text-dark-500">Yield</th>
                        <th className="pb-2 font-medium text-dark-500">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topYieldAssets.map(asset => (
                        <tr key={asset.id} className="border-b border-dark-100">
                          <td className="py-3 font-medium">{asset.name}</td>
                          <td className="py-3">{formatAssetType(asset.assetType)}</td>
                          <td className="py-3">
                            {asset.riskScore && (
                              <Badge className={getRiskGradeColor(asset.riskScore.grade)}>
                                {asset.riskScore.grade}
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 font-medium text-success-600">
                            {(asset.metrics?.annualizedYield || asset.yieldRate).toFixed(2)}%
                          </td>
                          <td className="py-3">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => navigate(`/assets/${asset.id}`)}
                            >
                              View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>AI Risk Score Explanation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <p className="text-dark-500 mb-2">
                    Select an asset to get a natural language explanation of its risk score:
                  </p>
                  <select 
                    className="w-full p-2 border border-dark-200 rounded-md"
                    onChange={(e) => {
                      const selectedAsset = filteredAssets.find(a => a.id === e.target.value);
                      if (selectedAsset) {
                        const explanation = document.getElementById('ai-explanation');
                        if (explanation) {
                          explanation.textContent = generateAINaturalLanguageExplanation(selectedAsset);
                        }
                      }
                    }}
                  >
                    <option value="">Select an asset...</option>
                    {filteredAssets.map(asset => (
                      <option key={asset.id} value={asset.id}>{asset.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="bg-dark-50 rounded-md p-4">
                  <p id="ai-explanation" className="text-dark-700 italic">
                    Select an asset to see an explanation of its risk score.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};
