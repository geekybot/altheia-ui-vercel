import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { RiskFactorSlider } from '../ui/RiskFactorSlider';
import { Badge } from '../ui/Badge';
import { AlertTriangle, Shield, TrendingUp, Activity, Zap } from 'lucide-react';
import { faker } from '@faker-js/faker';
import { Asset, RiskGrade } from '../../types';

interface RiskFactors {
  credit: number;
  market: number;
  liquidity: number;
  operational: number;
  regulatory: number;
}

interface RiskAssessment {
  assetId: string;
  riskFactors: RiskFactors;
  overallScore: number;
  riskGrade: RiskGrade;
  confidence: number;
  notes: string;
  mitigatingFactors: string[];
  riskFactorList: string[];
}

interface RiskAssessmentFormProps {
  asset: Asset;
  onSubmit: (assessment: RiskAssessment) => void;
  onSaveDraft?: (assessment: Partial<RiskAssessment>) => void;
  initialData?: Partial<RiskAssessment>;
  isSubmitting?: boolean;
  className?: string;
}

export const RiskAssessmentForm: React.FC<RiskAssessmentFormProps> = ({
  asset,
  onSubmit,
  onSaveDraft,
  initialData,
  isSubmitting = false,
  className = ''
}) => {
  const [riskFactors, setRiskFactors] = useState<RiskFactors>(
    initialData?.riskFactors || {
      credit: 50,
      market: 50,
      liquidity: 50,
      operational: 50,
      regulatory: 50
    }
  );

  const [notes, setNotes] = useState(initialData?.notes || '');
  const [mitigatingFactors, setMitigatingFactors] = useState<string[]>(
    initialData?.mitigatingFactors || []
  );
  const [riskFactorList, setRiskFactorList] = useState<string[]>(
    initialData?.riskFactorList || []
  );
  const [newMitigatingFactor, setNewMitigatingFactor] = useState('');
  const [newRiskFactor, setNewRiskFactor] = useState('');

  const calculateOverallScore = (): number => {
    const weights = {
      credit: 0.25,
      market: 0.2,
      liquidity: 0.2,
      operational: 0.2,
      regulatory: 0.15
    };

    return Object.entries(riskFactors).reduce((total, [factor, score]) => {
      return total + (score * weights[factor as keyof typeof weights]);
    }, 0);
  };

  const getRiskGrade = (score: number): RiskGrade => {
    if (score <= 20) return 'AAA';
    if (score <= 30) return 'AA';
    if (score <= 40) return 'A';
    if (score <= 50) return 'BBB';
    if (score <= 60) return 'BB';
    if (score <= 70) return 'B';
    if (score <= 80) return 'CCC';
    if (score <= 90) return 'CC';
    if (score <= 95) return 'C';
    return 'D';
  };

  const getConfidenceScore = (): number => {
    // Base confidence on completeness and consistency of assessment
    let confidence = 70;
    
    // Boost confidence if all factors are assessed (not default 50)
    const assessedFactors = Object.values(riskFactors).filter(score => score !== 50);
    confidence += (assessedFactors.length / Object.keys(riskFactors).length) * 20;
    
    // Boost confidence if notes are provided
    if (notes.trim().length > 50) confidence += 5;
    
    // Boost confidence if mitigating factors are identified
    if (mitigatingFactors.length > 0) confidence += 5;
    
    return Math.min(confidence, 100);
  };

  const handleRiskFactorChange = (factor: keyof RiskFactors, value: number) => {
    const newRiskFactors = { ...riskFactors, [factor]: value };
    setRiskFactors(newRiskFactors);
    
    // Auto-save draft if enabled
    if (onSaveDraft) {
      onSaveDraft({
        assetId: asset.id,
        riskFactors: newRiskFactors,
        notes,
        mitigatingFactors,
        riskFactorList
      });
    }
  };

  const addMitigatingFactor = () => {
    if (newMitigatingFactor.trim()) {
      setMitigatingFactors([...mitigatingFactors, newMitigatingFactor.trim()]);
      setNewMitigatingFactor('');
    }
  };

  const removeMitigatingFactor = (index: number) => {
    setMitigatingFactors(mitigatingFactors.filter((_, i) => i !== index));
  };

  const addRiskFactor = () => {
    if (newRiskFactor.trim()) {
      setRiskFactorList([...riskFactorList, newRiskFactor.trim()]);
      setNewRiskFactor('');
    }
  };

  const removeRiskFactor = (index: number) => {
    setRiskFactorList(riskFactorList.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const assessment: RiskAssessment = {
      assetId: asset.id,
      riskFactors,
      overallScore: calculateOverallScore(),
      riskGrade: getRiskGrade(calculateOverallScore()),
      confidence: getConfidenceScore(),
      notes,
      mitigatingFactors,
      riskFactorList
    };
    
    onSubmit(assessment);
  };

  // Quick fill function for demo/testing purposes
  const handleQuickFill = () => {
    const mockRiskFactors: RiskFactors = {
      credit: faker.number.int({ min: 20, max: 80 }),
      market: faker.number.int({ min: 30, max: 85 }),
      liquidity: faker.number.int({ min: 25, max: 75 }),
      operational: faker.number.int({ min: 15, max: 70 }),
      regulatory: faker.number.int({ min: 10, max: 60 })
    };

    const mockMitigatingFactors = faker.helpers.arrayElements([
      'Strong regulatory framework',
      'Diversified asset portfolio',
      'Experienced management team',
      'Insurance coverage in place',
      'Regular third-party audits',
      'Conservative debt-to-equity ratio',
      'Established market presence',
      'High liquidity reserves'
    ], faker.number.int({ min: 2, max: 5 }));

    const mockRiskFactorList = faker.helpers.arrayElements([
      'Market volatility exposure',
      'Interest rate sensitivity',
      'Regulatory change risk',
      'Concentration risk',
      'Credit counterparty risk',
      'Operational disruption risk',
      'Currency exchange risk',
      'Technology obsolescence risk'
    ], faker.number.int({ min: 2, max: 4 }));

    setRiskFactors(mockRiskFactors);
    setNotes(`Risk assessment for ${asset.name}: ${faker.lorem.paragraph(2)} The asset demonstrates ${faker.helpers.arrayElement(['strong', 'moderate', 'adequate'])} fundamentals with ${faker.helpers.arrayElement(['minimal', 'manageable', 'elevated'])} exposure to market volatility.`);
    setMitigatingFactors(mockMitigatingFactors);
    setRiskFactorList(mockRiskFactorList);
  };

  const overallScore = calculateOverallScore();
  const riskGrade = getRiskGrade(overallScore);
  const confidence = getConfidenceScore();

  const riskFactorDefinitions = {
    credit: 'Risk of default or credit deterioration by the issuer',
    market: 'Risk from market volatility and price fluctuations',
    liquidity: 'Risk of inability to sell the asset quickly at fair value',
    operational: 'Risk from operational failures or management issues',
    regulatory: 'Risk from regulatory changes or compliance issues'
  };

  const getGradeColor = (grade: RiskGrade) => {
    const colors = {
      'AAA': 'bg-green-100 text-green-800',
      'AA': 'bg-green-100 text-green-700', 
      'A': 'bg-blue-100 text-blue-800',
      'BBB': 'bg-yellow-100 text-yellow-800',
      'BB': 'bg-orange-100 text-orange-800',
      'B': 'bg-red-100 text-red-700',
      'CCC': 'bg-red-100 text-red-800',
      'CC': 'bg-red-200 text-red-900',
      'C': 'bg-red-200 text-red-900',
      'D': 'bg-gray-200 text-gray-900'
    };
    return colors[grade] || colors['D'];
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Asset Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Risk Assessment: {asset.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Asset Type</span>
              <p className="font-medium capitalize">{asset.assetType.replace('-', ' ')}</p>
            </div>
            <div>
              <span className="text-gray-500">Jurisdiction</span>
              <p className="font-medium">{asset.jurisdiction}</p>
            </div>
            <div>
              <span className="text-gray-500">Expected Yield</span>
              <p className="font-medium text-green-600">{asset.yieldRate}%</p>
            </div>
            <div>
              <span className="text-gray-500">Status</span>
              <p className="font-medium capitalize">{asset.status}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Factor Assessment */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Factor Analysis</CardTitle>
          <p className="text-sm text-gray-600">
            Assess each risk factor on a scale of 0-100 (0 = No Risk, 100 = Maximum Risk)
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(riskFactorDefinitions).map(([factor, definition]) => (
            <RiskFactorSlider
              key={factor}
              label={factor.charAt(0).toUpperCase() + factor.slice(1) + ' Risk'}
              value={riskFactors[factor as keyof RiskFactors]}
              onChange={(value) => handleRiskFactorChange(factor as keyof RiskFactors, value)}
              description={definition}
            />
          ))}
        </CardContent>
      </Card>

      {/* Risk Factors List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Identified Risk Factors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newRiskFactor}
              onChange={(e) => setNewRiskFactor(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addRiskFactor()}
              placeholder="Add a specific risk factor..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button onClick={addRiskFactor} size="sm">
              Add
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {riskFactorList.map((factor, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="cursor-pointer hover:bg-red-100"
                onClick={() => removeRiskFactor(index)}
              >
                {factor} ×
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Mitigating Factors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Mitigating Factors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMitigatingFactor}
              onChange={(e) => setNewMitigatingFactor(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addMitigatingFactor()}
              placeholder="Add a risk mitigating factor..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button onClick={addMitigatingFactor} size="sm">
              Add
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {mitigatingFactors.map((factor, index) => (
              <Badge
                key={index}
                variant="success"
                className="cursor-pointer hover:bg-green-200"
                onClick={() => removeMitigatingFactor(index)}
              >
                {factor} ×
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Assessment Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Assessment Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {overallScore.toFixed(1)}
              </div>
              <div className="text-sm text-gray-600">Overall Risk Score</div>
            </div>
            
            <div className="text-center">
              <Badge className={`text-lg px-3 py-1 ${getGradeColor(riskGrade)}`}>
                {riskGrade}
              </Badge>
              <div className="text-sm text-gray-600 mt-1">Risk Grade</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {confidence.toFixed(0)}%
              </div>
              <div className="text-sm text-gray-600">Confidence Level</div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assessment Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Provide detailed notes about your risk assessment methodology, key findings, and rationale for the scoring..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between">
        {onSaveDraft && (
          <Button
            variant="outline"
            onClick={() => onSaveDraft({
              assetId: asset.id,
              riskFactors,
              notes,
              mitigatingFactors,
              riskFactorList
            })}
          >
            Save Draft
          </Button>
        )}
        
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="ml-auto"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Risk Assessment'}
        </Button>
      </div>

      {/* Floating Action Button for Quick Fill */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={handleQuickFill}
          className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 rounded-full px-4 py-3"
          title="Quick Fill Demo Data - Populate risk assessment with sample data for testing"
          disabled={isSubmitting}
        >
          <Zap className="h-5 w-5" />
          <span className="font-medium">Quick Fill</span>
        </Button>
      </div>
    </div>
  );
};
