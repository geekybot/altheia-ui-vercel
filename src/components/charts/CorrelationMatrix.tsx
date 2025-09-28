import React, { useMemo, useState } from 'react';
import { useAppStore } from '../../store';
import { TrendingUp, TrendingDown, Info, Filter, Download } from 'lucide-react';

interface CorrelationMatrixProps {
  assetIds?: string[];
  title?: string;
  className?: string;
  timeframe?: '1W' | '1M' | '3M' | '6M' | '1Y';
  minCorrelation?: number;
}

interface CorrelationCell {
  assetA: string;
  assetB: string;
  correlation: number;
  significance: 'high' | 'medium' | 'low';
  trend: 'increasing' | 'decreasing' | 'stable';
}

const CorrelationMatrix: React.FC<CorrelationMatrixProps> = ({
  assetIds,
  title = 'Asset Correlation Matrix',
  className = '',
  timeframe = '3M',
  minCorrelation = 0.1,
}) => {
  const { assets, correlationMatrix, analyticsLoading } = useAppStore();
  const [showLabels, setShowLabels] = useState(true);
  const [filterStrength, setFilterStrength] = useState<'all' | 'weak' | 'moderate' | 'strong'>('all');

  // Generate mock correlation data
  const generateMockCorrelations = (assetList: string[]): CorrelationCell[] => {
    const correlations: CorrelationCell[] = [];
    
    for (let i = 0; i < assetList.length; i++) {
      for (let j = i + 1; j < assetList.length; j++) {
        const correlation = (Math.random() - 0.5) * 2; // -1 to 1
        const absCorrelation = Math.abs(correlation);
        
        correlations.push({
          assetA: assetList[i],
          assetB: assetList[j],
          correlation: Math.round(correlation * 1000) / 1000,
          significance: absCorrelation > 0.7 ? 'high' : absCorrelation > 0.3 ? 'medium' : 'low',
          trend: Math.random() > 0.5 ? 'increasing' : Math.random() > 0.5 ? 'decreasing' : 'stable',
        });
      }
    }
    
    return correlations;
  };

  const displayAssets = useMemo(() => {
    if (assetIds && assetIds.length > 0) {
      return assets.filter(asset => assetIds.includes(asset.id)).slice(0, 8); // Limit for display
    }
    return assets.slice(0, 8); // Show first 8 assets for demo
  }, [assets, assetIds]);

  const correlationData = useMemo(() => {
    if (correlationMatrix.length === 0) {
      return generateMockCorrelations(displayAssets.map(a => a.id));
    }
    
    // Convert stored correlation data to our format
    return correlationMatrix.map(corr => ({
      assetA: corr.assetPair[0],
      assetB: corr.assetPair[1],
      correlation: corr.correlation,
      significance: Math.abs(corr.correlation) > 0.7 ? 'high' as const : 
                   Math.abs(corr.correlation) > 0.3 ? 'medium' as const : 'low' as const,
      trend: 'stable' as const, // Would need historical data for trend
    }));
  }, [correlationMatrix, displayAssets]);

  const filteredCorrelations = useMemo(() => {
    let filtered = correlationData.filter(corr => Math.abs(corr.correlation) >= minCorrelation);
    
    switch (filterStrength) {
      case 'weak':
        filtered = filtered.filter(corr => Math.abs(corr.correlation) < 0.3);
        break;
      case 'moderate':
        filtered = filtered.filter(corr => Math.abs(corr.correlation) >= 0.3 && Math.abs(corr.correlation) < 0.7);
        break;
      case 'strong':
        filtered = filtered.filter(corr => Math.abs(corr.correlation) >= 0.7);
        break;
    }
    
    return filtered.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
  }, [correlationData, minCorrelation, filterStrength]);

  // Create matrix grid
  const matrixGrid = useMemo(() => {
    const grid: (CorrelationCell | null)[][] = [];
    const assetList = displayAssets.map(a => a.id);
    
    for (let i = 0; i < assetList.length; i++) {
      grid[i] = [];
      for (let j = 0; j < assetList.length; j++) {
        if (i === j) {
          // Self correlation is always 1
          grid[i][j] = {
            assetA: assetList[i],
            assetB: assetList[j],
            correlation: 1,
            significance: 'high',
            trend: 'stable',
          };
        } else {
          // Find correlation between assets i and j
          const correlation = correlationData.find(
            corr => 
              (corr.assetA === assetList[i] && corr.assetB === assetList[j]) ||
              (corr.assetA === assetList[j] && corr.assetB === assetList[i])
          );
          grid[i][j] = correlation || null;
        }
      }
    }
    
    return grid;
  }, [displayAssets, correlationData]);

  const getCorrelationColor = (correlation: number) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.7) {
      return correlation > 0 ? 'bg-green-600' : 'bg-red-600';
    } else if (abs >= 0.3) {
      return correlation > 0 ? 'bg-green-400' : 'bg-red-400';
    } else {
      return correlation > 0 ? 'bg-green-200' : 'bg-red-200';
    }
  };

  const getCorrelationIntensity = (correlation: number) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.7) return 'opacity-100';
    if (abs >= 0.5) return 'opacity-80';
    if (abs >= 0.3) return 'opacity-60';
    if (abs >= 0.1) return 'opacity-40';
    return 'opacity-20';
  };

  const getAssetDisplayName = (assetId: string) => {
    const asset = displayAssets.find(a => a.id === assetId);
    return asset ? asset.name.substring(0, 12) + (asset.name.length > 12 ? '...' : '') : assetId;
  };

  if (analyticsLoading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">
            Correlation analysis for {timeframe} timeframe • {filteredCorrelations.length} pairs
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Strength Filter */}
          <select
            value={filterStrength}
            onChange={(e) => setFilterStrength(e.target.value as any)}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            <option value="all">All Strengths</option>
            <option value="weak">Weak (&lt;0.3)</option>
            <option value="moderate">Moderate (0.3-0.7)</option>
            <option value="strong">Strong (&gt;0.7)</option>
          </select>

          {/* Toggle Labels */}
          <button
            onClick={() => setShowLabels(!showLabels)}
            className={`p-1 rounded ${showLabels ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            title="Toggle labels"
          >
            <Filter className="w-4 h-4" />
          </button>

          {/* Export */}
          <button className="p-1 text-gray-400 hover:text-gray-600" title="Export data">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Correlation Matrix */}
        <div className="lg:col-span-2">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid gap-1" style={{ gridTemplateColumns: `40px repeat(${displayAssets.length}, 1fr)` }}>
              {/* Header row */}
              <div></div>
              {displayAssets.map((asset, i) => (
                <div key={`header-${i}`} className="text-xs font-medium text-gray-600 text-center p-1">
                  {showLabels ? getAssetDisplayName(asset.id) : `A${i + 1}`}
                </div>
              ))}
              
              {/* Matrix rows */}
              {matrixGrid.map((row, i) => (
                <React.Fragment key={`row-${i}`}>
                  {/* Row header */}
                  <div className="text-xs font-medium text-gray-600 flex items-center pr-2">
                    {showLabels ? getAssetDisplayName(displayAssets[i].id) : `A${i + 1}`}
                  </div>
                  
                  {/* Row cells */}
                  {row.map((cell, j) => (
                    <div
                      key={`cell-${i}-${j}`}
                      className={`
                        aspect-square rounded flex items-center justify-center text-xs font-medium
                        ${cell ? getCorrelationColor(cell.correlation) : 'bg-gray-200'}
                        ${cell ? getCorrelationIntensity(cell.correlation) : ''}
                        ${i === j ? 'ring-2 ring-gray-400' : ''}
                        text-white cursor-pointer hover:scale-105 transition-transform
                      `}
                      title={
                        cell 
                          ? `${getAssetDisplayName(cell.assetA)} vs ${getAssetDisplayName(cell.assetB)}: ${cell.correlation.toFixed(3)}`
                          : 'No correlation data'
                      }
                    >
                      {cell && showLabels ? cell.correlation.toFixed(2) : ''}
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-red-600 rounded"></div>
                <span>Strong Negative</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-red-200 rounded"></div>
                <span>Weak Negative</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-green-200 rounded"></div>
                <span>Weak Positive</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-green-600 rounded"></div>
                <span>Strong Positive</span>
              </div>
            </div>
            <span>Range: -1.0 to +1.0</span>
          </div>
        </div>

        {/* Top Correlations List */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Top Correlations</h4>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredCorrelations.slice(0, 10).map((corr, index) => (
              <div key={`${corr.assetA}-${corr.assetB}`} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium text-gray-900">
                    #{index + 1}
                  </div>
                  <div className={`flex items-center text-sm ${corr.correlation >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {corr.correlation >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {corr.correlation.toFixed(3)}
                  </div>
                </div>
                
                <div className="text-xs text-gray-600 mb-2">
                  {getAssetDisplayName(corr.assetA)} ↔ {getAssetDisplayName(corr.assetB)}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className={`
                    px-2 py-1 rounded text-xs font-medium
                    ${corr.significance === 'high' ? 'bg-purple-100 text-purple-700' :
                      corr.significance === 'medium' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'}
                  `}>
                    {corr.significance}
                  </span>
                  
                  <span className="text-xs text-gray-500">
                    {Math.abs(corr.correlation) >= 0.7 ? 'Strong' :
                     Math.abs(corr.correlation) >= 0.3 ? 'Moderate' : 'Weak'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="mt-6 grid grid-cols-4 gap-4 text-center">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-lg font-semibold text-gray-900">
            {filteredCorrelations.filter(c => c.correlation > 0.7).length}
          </div>
          <div className="text-xs text-gray-600">Strong Positive</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-lg font-semibold text-gray-900">
            {filteredCorrelations.filter(c => c.correlation < -0.7).length}
          </div>
          <div className="text-xs text-gray-600">Strong Negative</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-lg font-semibold text-gray-900">
            {(filteredCorrelations.reduce((sum, c) => sum + Math.abs(c.correlation), 0) / filteredCorrelations.length).toFixed(3)}
          </div>
          <div className="text-xs text-gray-600">Avg Correlation</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-lg font-semibold text-gray-900">
            {displayAssets.length}
          </div>
          <div className="text-xs text-gray-600">Assets Analyzed</div>
        </div>
      </div>

      {/* Info Footer */}
      <div className="mt-4 flex items-center text-xs text-gray-500">
        <Info className="w-4 h-4 mr-1" />
        Correlation measures linear relationship strength between asset price movements. Values closer to ±1 indicate stronger relationships.
      </div>
    </div>
  );
};

export default CorrelationMatrix;
