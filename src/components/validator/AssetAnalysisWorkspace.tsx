import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield,
  FileText,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Eye,
  Calculator,
  BarChart3,
  Globe,
  Building
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { RiskYieldChart } from '../charts/RiskYieldChart';
import { RiskAssessmentForm } from '../forms/RiskAssessmentForm';
import { Asset, RiskGrade } from '../../types';

interface AnalysisData {
  yieldAnalysis: {
    expectedYield: number;
    historicalYield?: number[];
    yieldStability: number;
    marketComparison: number;
  };
  riskFactors: {
    credit: number;
    market: number;
    liquidity: number;
    operational: number;
    regulatory: number;
  };
  overall: {
    riskScore: number;
    riskGrade: RiskGrade;
    confidence: number;
    recommendation: 'approve' | 'reject' | 'needs_review';
  };
}

interface AssetAnalysisWorkspaceProps {
  asset: Asset;
  onAnalysisComplete: (analysis: AnalysisData) => void;
  onSaveProgress: (analysis: Partial<AnalysisData>) => void;
  existingAnalysis?: Partial<AnalysisData>;
}

export const AssetAnalysisWorkspace: React.FC<AssetAnalysisWorkspaceProps> = ({
  asset,
  onAnalysisComplete,
  onSaveProgress,
  existingAnalysis
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'financial' | 'risk' | 'summary'>('overview');
  const [analysis, setAnalysis] = useState<Partial<AnalysisData>>(existingAnalysis || {});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Eye },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'financial', label: 'Financial', icon: TrendingUp },
    { id: 'risk', label: 'Risk Analysis', icon: AlertTriangle },
    { id: 'summary', label: 'Summary', icon: CheckCircle }
  ];

  const riskGrades: { grade: RiskGrade; label: string; color: string; description: string }[] = [
    { grade: 'AAA', label: 'AAA', color: 'bg-green-100 text-green-800', description: 'Highest quality, minimal risk' },
    { grade: 'AA', label: 'AA', color: 'bg-green-100 text-green-700', description: 'High quality, very low risk' },
    { grade: 'A', label: 'A', color: 'bg-blue-100 text-blue-800', description: 'Good quality, low risk' },
    { grade: 'BBB', label: 'BBB', color: 'bg-yellow-100 text-yellow-800', description: 'Adequate quality, moderate risk' },
    { grade: 'BB', label: 'BB', color: 'bg-orange-100 text-orange-800', description: 'Speculative, elevated risk' },
    { grade: 'B', label: 'B', color: 'bg-red-100 text-red-700', description: 'Highly speculative, high risk' },
    { grade: 'CCC', label: 'CCC', color: 'bg-red-100 text-red-800', description: 'Substantial risk' },
    { grade: 'CC', label: 'CC', color: 'bg-red-200 text-red-900', description: 'Very high risk' },
    { grade: 'C', label: 'C', color: 'bg-red-200 text-red-900', description: 'Extremely high risk' },
    { grade: 'D', label: 'D', color: 'bg-gray-200 text-gray-900', description: 'Default' }
  ];

  const updateAnalysis = (updates: Partial<AnalysisData>) => {
    const newAnalysis = { ...analysis, ...updates };
    setAnalysis(newAnalysis);
    onSaveProgress(newAnalysis);
  };

  const runAutomatedAnalysis = async () => {
    setIsAnalyzing(true);
    
    // Simulate automated analysis
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const automatedAnalysis: AnalysisData = {
      yieldAnalysis: {
        expectedYield: asset.yieldRate,
        yieldStability: Math.random() * 100,
        marketComparison: (Math.random() - 0.5) * 20
      },
      riskFactors: {
        credit: Math.random() * 100,
        market: Math.random() * 100,
        liquidity: Math.random() * 100,
        operational: Math.random() * 100,
        regulatory: Math.random() * 100
      },
      overall: {
        riskScore: Math.random() * 100,
        riskGrade: 'BBB',
        confidence: 85 + Math.random() * 15,
        recommendation: 'needs_review'
      }
    };

    updateAnalysis(automatedAnalysis);
    setIsAnalyzing(false);
  };

  const calculateOverallRisk = () => {
    if (!analysis.riskFactors) return 0;
    const factors = analysis.riskFactors;
    return (factors.credit + factors.market + factors.liquidity + factors.operational + factors.regulatory) / 5;
  };

  const getRiskGrade = (score: number): RiskGrade => {
    if (score >= 95) return 'AAA';
    if (score >= 90) return 'AA';
    if (score >= 80) return 'A';
    if (score >= 70) return 'BBB';
    if (score >= 60) return 'BB';
    if (score >= 50) return 'B';
    if (score >= 40) return 'CCC';
    if (score >= 30) return 'CC';
    if (score >= 20) return 'C';
    return 'D';
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Building className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">Asset Type</p>
                <p className="text-lg font-bold text-gray-700 capitalize">
                  {asset.assetType.replace('-', ' ')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">Expected Yield</p>
                <p className="text-lg font-bold text-green-600">{asset.yieldRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">Jurisdiction</p>
                <p className="text-lg font-bold text-gray-700">{asset.jurisdiction}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">Maturity</p>
                <p className="text-lg font-bold text-gray-700">{asset.maturity}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Asset Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-gray-700">
                {asset.name} - A {asset.assetType.replace('-', ' ')} asset offering {asset.yieldRate}% expected yield
                with maturity date of {asset.maturity} in {asset.jurisdiction} jurisdiction.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Backing</h4>
              <p className="text-gray-700">{asset.backing}</p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Documents</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {asset.documents.map((doc, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-700">{doc.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Automated Analysis</span>
            <Button
              onClick={runAutomatedAnalysis}
              disabled={isAnalyzing}
              className="flex items-center space-x-2"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Calculator className="h-4 w-4" />
                  <span>Run Analysis</span>
                </>
              )}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {analysis.overall ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Risk Score</p>
                <p className="text-2xl font-bold text-blue-600">
                  {analysis.overall.riskScore?.toFixed(1)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Risk Grade</p>
                <Badge className={riskGrades.find(g => g.grade === analysis.overall?.riskGrade)?.color}>
                  {analysis.overall.riskGrade}
                </Badge>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Confidence</p>
                <p className="text-2xl font-bold text-green-600">
                  {analysis.overall.confidence?.toFixed(1)}%
                </p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Run automated analysis to see preliminary results
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderDocumentsTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Document Review</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {asset.documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <FileText className="h-6 w-6 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">{doc.name}</p>
                    <p className="text-sm text-gray-500">
                      {doc.type} • Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(doc.url, '_blank')}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(doc.url, '_blank')}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Review Notes
            </label>
            <textarea
              value={notes.documents || ''}
              onChange={(e) => setNotes(prev => ({ ...prev, documents: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Add notes about document quality, completeness, and authenticity..."
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderFinancialTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Yield Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Yield (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={analysis.yieldAnalysis?.expectedYield || asset.yieldRate}
                  onChange={(e) => updateAnalysis({
                    yieldAnalysis: {
                      expectedYield: parseFloat(e.target.value) || 0,
                      yieldStability: analysis.yieldAnalysis?.yieldStability || 0,
                      marketComparison: analysis.yieldAnalysis?.marketComparison || 0,
                      ...analysis.yieldAnalysis
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Yield Stability Score (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={analysis.yieldAnalysis?.yieldStability || ''}
                  onChange={(e) => updateAnalysis({
                    yieldAnalysis: {
                      expectedYield: analysis.yieldAnalysis?.expectedYield || asset.yieldRate,
                      yieldStability: parseFloat(e.target.value) || 0,
                      marketComparison: analysis.yieldAnalysis?.marketComparison || 0,
                      ...analysis.yieldAnalysis
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Market Comparison (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={analysis.yieldAnalysis?.marketComparison || ''}
                  onChange={(e) => updateAnalysis({
                    yieldAnalysis: {
                      expectedYield: analysis.yieldAnalysis?.expectedYield || asset.yieldRate,
                      yieldStability: analysis.yieldAnalysis?.yieldStability || 0,
                      marketComparison: parseFloat(e.target.value) || 0,
                      ...analysis.yieldAnalysis
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financial Health Indicators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Revenue Stability</span>
                <Badge variant="secondary">Stable</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Cash Flow</span>
                <Badge className="bg-green-100 text-green-800">Positive</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Debt-to-Equity</span>
                <span className="text-sm font-medium">2.1:1</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Coverage Ratio</span>
                <span className="text-sm font-medium">3.5x</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Risk-Yield Visualization</CardTitle>
        </CardHeader>
        <CardContent>
          {analysis.overall && analysis.yieldAnalysis ? (
            <RiskYieldChart
              assets={[{
                ...asset,
                riskScore: {
                  id: '',
                  assetId: asset.id,
                  modelId: '',
                  grade: analysis.overall.riskGrade,
                  score: analysis.overall.riskScore,
                  breakdown: {
                    yieldScore: 0,
                    volatilityScore: 0,
                    jurisdictionScore: 0,
                    backingScore: 0
                  },
                  createdAt: new Date(),
                  analystId: ''
                },
                yieldRate: analysis.yieldAnalysis.expectedYield
              }]}
            />
          ) : (
            <p className="text-gray-500 text-center py-8">
              Complete risk and yield analysis to see visualization
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderRiskTab = () => (
    <div className="space-y-6">
      <RiskAssessmentForm
        asset={asset}
        onSubmit={(assessment) => {
          updateAnalysis({
            riskFactors: assessment.riskFactors,
            overall: {
              riskScore: assessment.overallScore,
              riskGrade: assessment.riskGrade,
              confidence: assessment.confidence,
              recommendation: analysis.overall?.recommendation || 'needs_review'
            }
          });
        }}
        onSaveDraft={(assessment) => {
          if (assessment.riskFactors) {
            updateAnalysis({
              riskFactors: assessment.riskFactors
            });
          }
        }}
        initialData={{
          riskFactors: analysis.riskFactors,
          notes: notes.risk,
          mitigatingFactors: [],
          riskFactorList: []
        }}
      />
    </div>
  );

  const renderSummaryTab = () => {
    const finalRiskScore = calculateOverallRisk();
    const finalGrade = getRiskGrade(finalRiskScore);
    const gradeInfo = riskGrades.find(g => g.grade === finalGrade);

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Final Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                  <BarChart3 className="h-10 w-10 text-blue-600" />
                </div>
                <h3 className="font-medium text-gray-900">Risk Score</h3>
                <p className="text-2xl font-bold text-blue-600">{finalRiskScore.toFixed(1)}</p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                  <Shield className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="font-medium text-gray-900">Risk Grade</h3>
                <Badge className={`text-lg px-3 py-1 ${gradeInfo?.color}`}>
                  {finalGrade}
                </Badge>
                <p className="text-sm text-gray-600 mt-1">{gradeInfo?.description}</p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-10 w-10 text-purple-600" />
                </div>
                <h3 className="font-medium text-gray-900">Expected Yield</h3>
                <p className="text-2xl font-bold text-purple-600">
                  {analysis.yieldAnalysis?.expectedYield || asset.yieldRate}%
                </p>
              </div>
            </div>

            <div className="mt-8">
              <h4 className="font-medium text-gray-900 mb-4">Recommendation</h4>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: 'approve', label: 'Approve', color: 'bg-green-100 text-green-800 border-green-200' },
                  { value: 'needs_review', label: 'Needs Review', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
                  { value: 'reject', label: 'Reject', color: 'bg-red-100 text-red-800 border-red-200' }
                ].map((option) => (
                  <div
                    key={option.value}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      analysis.overall?.recommendation === option.value
                        ? option.color
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => updateAnalysis({
                      overall: {
                        riskScore: analysis.overall?.riskScore || calculateOverallRisk(),
                        riskGrade: analysis.overall?.riskGrade || getRiskGrade(calculateOverallRisk()),
                        confidence: analysis.overall?.confidence || 85,
                        recommendation: option.value as 'approve' | 'reject' | 'needs_review'
                      }
                    })}
                  >
                    <h3 className="font-medium text-center">{option.label}</h3>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Final Assessment Summary
              </label>
              <textarea
                value={notes.summary || ''}
                onChange={(e) => setNotes(prev => ({ ...prev, summary: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Provide a comprehensive summary of your analysis and reasoning for the recommendation..."
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-4">
          <Button variant="outline">
            Save as Draft
          </Button>
          <Button
            onClick={() => {
              const finalAnalysis: AnalysisData = {
                yieldAnalysis: analysis.yieldAnalysis || {
                  expectedYield: asset.yieldRate,
                  yieldStability: 0,
                  marketComparison: 0
                },
                riskFactors: analysis.riskFactors || {
                  credit: 50,
                  market: 50,
                  liquidity: 50,
                  operational: 50,
                  regulatory: 50
                },
                overall: {
                  riskScore: finalRiskScore,
                  riskGrade: finalGrade,
                  confidence: 85,
                  recommendation: analysis.overall?.recommendation || 'needs_review'
                }
              };
              onAnalysisComplete(finalAnalysis);
            }}
            disabled={!analysis.overall?.recommendation}
          >
            Submit Analysis
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Asset Analysis</h1>
        <p className="text-gray-600">Analyzing: {asset.name}</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'documents' && renderDocumentsTab()}
        {activeTab === 'financial' && renderFinancialTab()}
        {activeTab === 'risk' && renderRiskTab()}
        {activeTab === 'summary' && renderSummaryTab()}
      </motion.div>
    </div>
  );
};
