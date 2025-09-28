import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileCode, Check, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store';
import { Badge } from '../ui/Badge';
import { OracleScoringSubmission } from '../../types';
import { ipfsService } from '../../utils/ipfsService';
import { useWalletLockPrompt } from '../../hooks/useWalletLockPrompt';

export const ModelSubmissionForm: React.FC = () => {
  const navigate = useNavigate();
  const { addScoringModel } = useAppStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [useTemplate, setUseTemplate] = useState(true);
  const { requireWalletUnlock } = useWalletLockPrompt();
  
  // Pre-defined scoring model templates
  const modelTemplates = [
    {
      id: 'basic-yield-risk',
      name: 'Basic Yield-Risk Model',
      description: 'A simple model that weights yield against default risk and volatility',
      version: '1.0.0'
    },
    {
      id: 'jurisdiction-focused',
      name: 'Jurisdiction-Weighted Model',
      description: 'Emphasizes jurisdictional risk factors in final scoring',
      version: '2.1.0'
    },
    {
      id: 'comprehensive',
      name: 'Comprehensive Risk Assessment',
      description: 'Balanced approach considering all risk factors with equal weighting',
      version: '1.3.5'
    }
  ];
  
  const [selectedTemplate, setSelectedTemplate] = useState(modelTemplates[0].id);
  
  const [customModel, setCustomModel] = useState({
    name: '',
    description: '',
    version: '1.0.0',
    category: 'risk-assessment',
    confidenceThreshold: 0.8,
    formula: `// Sample scoring formula - replace with your own
function calculateRiskScore(asset, metrics) {
  // Calculate individual scores (0-100 scale for contract compatibility)
  const yieldScore = calculateYieldScore(asset.yieldRate, metrics.annualizedYield);
  const volatilityScore = calculateVolatilityScore(metrics.volatility);
  const jurisdictionScore = calculateJurisdictionScore(asset.jurisdiction);
  const backingScore = calculateBackingScore(asset.backing);

  // Calculate weighted average (weights must sum to 1.0)
  const totalScore = (
    yieldScore * 0.3 +
    volatilityScore * 0.3 +
    jurisdictionScore * 0.2 +
    backingScore * 0.2
  );

  // Return score and confidence
  return {
    score: Math.round(totalScore),
    confidence: calculateConfidence(asset, metrics),
    breakdown: {
      yieldScore,
      volatilityScore,
      jurisdictionScore,
      backingScore
    }
  };
}`,
    testCases: []
  });
  
  // Parameters for custom formula (for advanced users)
  const [parameters, setParameters] = useState([
    { name: 'yieldWeight', value: '0.3', description: 'Weight for yield component' },
    { name: 'volatilityWeight', value: '0.3', description: 'Weight for volatility component' },
    { name: 'jurisdictionWeight', value: '0.2', description: 'Weight for jurisdiction component' },
    { name: 'backingWeight', value: '0.2', description: 'Weight for backing/collateral component' }
  ]);
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const handleParameterChange = (index: number, value: string) => {
    const updatedParams = [...parameters];
    updatedParams[index].value = value;
    setParameters(updatedParams);
  };
  
  const handleModelChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setCustomModel(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const moveParameter = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) || 
      (direction === 'down' && index === parameters.length - 1)
    ) {
      return;
    }
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const updatedParams = [...parameters];
    const item = updatedParams[index];
    
    updatedParams.splice(index, 1);
    updatedParams.splice(newIndex, 0, item);
    
    setParameters(updatedParams);
  };
  
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (useTemplate) {
      if (!selectedTemplate) {
        newErrors.template = 'Please select a model template';
      }
    } else {
      if (!customModel.name.trim()) {
        newErrors.name = 'Model name is required';
      }
      
      if (!customModel.description.trim()) {
        newErrors.description = 'Description is required';
      }
      
      if (!customModel.formula.trim()) {
        newErrors.formula = 'Formula is required';
      } else if (!customModel.formula.includes('function')) {
        newErrors.formula = 'Formula must contain a JavaScript function';
      }
      
      // Validate parameters
      let weightSum = 0;
      parameters.forEach((param, index) => {
        const weight = parseFloat(param.value);
        if (isNaN(weight)) {
          newErrors[`param-${index}`] = 'Must be a number';
        } else {
          weightSum += weight;
        }
      });
      
      if (weightSum !== 0 && Math.abs(weightSum - 1) > 0.01) {
        newErrors.weights = 'Weights should sum to 1.0';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      // Require wallet unlock before submission
      await requireWalletUnlock();
      
      let submissionData: OracleScoringSubmission;
      
      if (useTemplate) {
        // Use selected template
        const template = modelTemplates.find(t => t.id === selectedTemplate);
        if (!template) {
          throw new Error('Selected template not found');
        }
        
        submissionData = {
          assetId: 0, // This would be set based on which asset is being scored
          riskScore: 0, // This would be calculated by the model
          riskFactors: ['template-based-scoring'],
          confidence: 0.8,
          modelId: template.id,
          scoringData: {
            yieldScore: 0,
            volatilityScore: 0,
            jurisdictionScore: 0,
            backingScore: 0,
            timestamp: Date.now()
          }
        };
      } else {
        // Upload custom model to IPFS
        const modelMetadata = {
          name: customModel.name,
          description: customModel.description,
          version: customModel.version,
          category: customModel.category,
          confidenceThreshold: customModel.confidenceThreshold,
          formula: customModel.formula,
          parameters: parameters,
          createdAt: new Date().toISOString(),
          type: 'scoring-model'
        };
        
        console.log('Uploading model metadata to IPFS...');
        const ipfsHash = await ipfsService.uploadJSON(modelMetadata, `scoring-model-${customModel.name}`);
        
        submissionData = {
          assetId: 0, // This would be set based on which asset is being scored
          riskScore: 0, // This would be calculated by the model
          riskFactors: ['custom-model'],
          confidence: customModel.confidenceThreshold,
          modelId: ipfsHash,
          scoringData: {
            yieldScore: 0,
            volatilityScore: 0,
            jurisdictionScore: 0,
            backingScore: 0,
            timestamp: Date.now()
          }
        };
      }
      
      // Submit to contract (placeholder - needs actual implementation)
      console.log('Submitting scoring model:', submissionData);
      // const txHash = await contractService.submitScoringModel(submissionData);
      
      // Store model in app state for now
      addScoringModel({
        id: submissionData.modelId,
        name: useTemplate ? modelTemplates.find(t => t.id === selectedTemplate)!.name : customModel.name,
        description: useTemplate ? modelTemplates.find(t => t.id === selectedTemplate)!.description : customModel.description,
        version: useTemplate ? modelTemplates.find(t => t.id === selectedTemplate)!.version : customModel.version,
        createdBy: 'current-user',
        createdAt: new Date(),
        active: true
      });
      
      setSubmitSuccess(true);
      
      // Reset the form after a short delay so the user can see the success message
      setTimeout(() => {
        setSubmitSuccess(false);
        navigate('/dashboard');
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting model:', error);
      setErrors({ form: 'Failed to submit model. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (submitSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="rounded-full bg-success-100 p-3 mb-4">
          <Check className="h-6 w-6 text-success-600" />
        </div>
        <h2 className="text-xl font-semibold text-dark-900 mb-2">Model Submitted Successfully!</h2>
        <p className="text-dark-500 mb-6">
          Your scoring model has been submitted and is now available for use.
        </p>
        <Button onClick={() => navigate('/dashboard')}>
          Return to Dashboard
        </Button>
      </div>
    );
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.form && (
        <div className="bg-error-100 text-error-700 p-3 rounded-md">
          {errors.form}
        </div>
      )}
      
      <div className="flex justify-center space-x-4 mb-6">
        <Button
          type="button"
          variant={useTemplate ? "primary" : "outline"}
          onClick={() => setUseTemplate(true)}
        >
          Use Template
        </Button>
        <Button
          type="button"
          variant={useTemplate ? "outline" : "primary"}
          onClick={() => setUseTemplate(false)}
        >
          Custom Model
        </Button>
      </div>
      
      {useTemplate ? (
        <div>
          <label className="block text-dark-700 font-medium mb-3">
            Select a Model Template
          </label>
          
          <div className="space-y-4">
            {modelTemplates.map(template => (
              <div 
                key={template.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedTemplate === template.id 
                    ? 'border-primary-500 bg-primary-50' 
                    : 'border-dark-200 hover:border-dark-300'
                }`}
                onClick={() => setSelectedTemplate(template.id)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-dark-900">{template.name}</h3>
                    <p className="text-dark-500 mt-1">{template.description}</p>
                  </div>
                  <Badge variant="neutral">v{template.version}</Badge>
                </div>
              </div>
            ))}
          </div>
          
          {errors.template && <p className="mt-2 text-error-600 text-sm">{errors.template}</p>}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-dark-700 font-medium mb-1" htmlFor="name">
                Model Name*
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={customModel.name}
                onChange={handleModelChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.name ? 'border-error-500' : 'border-dark-300'
                }`}
                placeholder="e.g., Enhanced Risk Evaluation Model"
              />
              {errors.name && <p className="mt-1 text-error-600 text-sm">{errors.name}</p>}
            </div>
            
            <div>
              <label className="block text-dark-700 font-medium mb-1" htmlFor="version">
                Version
              </label>
              <input
                id="version"
                name="version"
                type="text"
                value={customModel.version}
                onChange={handleModelChange}
                className="w-full px-3 py-2 border border-dark-300 rounded-md"
                placeholder="e.g., 1.0.0"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-dark-700 font-medium mb-1" htmlFor="description">
                Description*
              </label>
              <input
                id="description"
                name="description"
                type="text"
                value={customModel.description}
                onChange={handleModelChange}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.description ? 'border-error-500' : 'border-dark-300'
                }`}
                placeholder="Briefly describe how your model evaluates risk"
              />
              {errors.description && (
                <p className="mt-1 text-error-600 text-sm">{errors.description}</p>
              )}
            </div>
          </div>
          
          <div>
            <label className="block text-dark-700 font-medium mb-1" htmlFor="formula">
              Scoring Formula*
            </label>
            <div className="relative">
              <textarea
                id="formula"
                name="formula"
                value={customModel.formula}
                onChange={handleModelChange}
                className={`w-full px-3 py-2 border rounded-md font-mono text-sm h-64 ${
                  errors.formula ? 'border-error-500' : 'border-dark-300'
                }`}
              />
              <div className="absolute top-2 right-2">
                <FileCode className="h-5 w-5 text-dark-400" />
              </div>
            </div>
            {errors.formula && <p className="mt-1 text-error-600 text-sm">{errors.formula}</p>}
          </div>
          
          <div>
            <label className="block text-dark-700 font-medium mb-3">
              Risk Factor Weights
            </label>
            
            {errors.weights && (
              <div className="mb-3 bg-error-100 text-error-700 p-2 rounded-md text-sm">
                {errors.weights}
              </div>
            )}
            
            <div className="space-y-3">
              {parameters.map((param, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="flex flex-col">
                      <button
                        type="button"
                        className="text-dark-400 hover:text-dark-700"
                        onClick={() => moveParameter(index, 'up')}
                        disabled={index === 0}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="text-dark-400 hover:text-dark-700"
                        onClick={() => moveParameter(index, 'down')}
                        disabled={index === parameters.length - 1}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex-grow grid grid-cols-4 gap-3 items-center">
                    <div className="col-span-1">
                      <label className="text-dark-600 text-sm">{param.name}</label>
                    </div>
                    <div className="col-span-1">
                      <input
                        type="text"
                        value={param.value}
                        onChange={(e) => handleParameterChange(index, e.target.value)}
                        className={`w-full px-3 py-1 border rounded-md ${
                          errors[`param-${index}`] ? 'border-error-500' : 'border-dark-300'
                        }`}
                      />
                    </div>
                    <div className="col-span-2">
                      <span className="text-dark-500 text-sm">{param.description}</span>
                      {errors[`param-${index}`] && (
                        <p className="text-error-600 text-xs">{errors[`param-${index}`]}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      
      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Scoring Model'}
        </Button>
      </div>
    </form>
  );
};
