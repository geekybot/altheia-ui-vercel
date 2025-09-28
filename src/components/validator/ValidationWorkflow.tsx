import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../store';
import { 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Star,
  Clock,
  ArrowRight,
  Save,
  Send,
  MessageSquare,
  Download,
  Eye
} from 'lucide-react';

interface ValidationWorkflowProps {
  assetId: string;
  className?: string;
}

interface ValidationStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'requires-attention';
  score?: number;
  maxScore: number;
  comments?: string;
  required: boolean;
  estimatedTime: number; // in minutes
}

interface DocumentReview {
  id: string;
  name: string;
  type: string;
  status: 'pending' | 'reviewed' | 'approved' | 'rejected';
  issues?: string[];
  score?: number;
}

const ValidationWorkflow: React.FC<ValidationWorkflowProps> = ({
  assetId,
  className = '',
}) => {
  const { assets, addRiskScore } = useAppStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [validationSteps, setValidationSteps] = useState<ValidationStep[]>([]);
  const [documents, setDocuments] = useState<DocumentReview[]>([]);
  const [overallScore, setOverallScore] = useState<number>(0);
  const [comments, setComments] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const asset = assets.find(a => a.id === assetId);

  // Initialize validation workflow
  useEffect(() => {
    const initializeWorkflow = () => {
      const steps: ValidationStep[] = [
        {
          id: 'document-review',
          title: 'Document Verification',
          description: 'Review all submitted documents for completeness and authenticity',
          status: 'completed',
          score: 85,
          maxScore: 100,
          required: true,
          estimatedTime: 30,
          comments: 'All documents appear authentic and complete. Minor formatting issues noted.',
        },
        {
          id: 'compliance-check',
          title: 'Regulatory Compliance',
          description: 'Verify compliance with applicable regulations and jurisdictional requirements',
          status: 'in-progress',
          score: 78,
          maxScore: 100,
          required: true,
          estimatedTime: 45,
        },
        {
          id: 'financial-analysis',
          title: 'Financial Assessment',
          description: 'Analyze financial metrics, projections, and underlying asset value',
          status: 'pending',
          maxScore: 100,
          required: true,
          estimatedTime: 60,
        },
        {
          id: 'risk-evaluation',
          title: 'Risk Assessment',
          description: 'Evaluate market, credit, operational, and liquidity risks',
          status: 'pending',
          maxScore: 100,
          required: true,
          estimatedTime: 45,
        },
        {
          id: 'consensus-review',
          title: 'Consensus Validation',
          description: 'Final review and consensus with other validators',
          status: 'pending',
          maxScore: 100,
          required: true,
          estimatedTime: 20,
        },
      ];

      const docs: DocumentReview[] = [
        {
          id: 'legal-structure',
          name: 'Legal Structure Documentation',
          type: 'Legal',
          status: 'approved',
          score: 90,
        },
        {
          id: 'financial-statements',
          name: 'Financial Statements (3 years)',
          type: 'Financial',
          status: 'approved',
          score: 85,
        },
        {
          id: 'audit-report',
          name: 'Independent Audit Report',
          type: 'Audit',
          status: 'reviewed',
          score: 80,
          issues: ['Minor discrepancies in footnote 12', 'Clarification needed on asset valuation method'],
        },
        {
          id: 'insurance-coverage',
          name: 'Insurance Coverage Details',
          type: 'Insurance',
          status: 'pending',
        },
      ];

      setValidationSteps(steps);
      setDocuments(docs);

      // Calculate current overall score
      const completedSteps = steps.filter(s => s.score !== undefined);
      if (completedSteps.length > 0) {
        const totalScore = completedSteps.reduce((sum, s) => sum + (s.score || 0), 0);
        const totalMaxScore = completedSteps.reduce((sum, s) => sum + s.maxScore, 0);
        setOverallScore(Math.round((totalScore / totalMaxScore) * 100));
      }
    };

    initializeWorkflow();
  }, [assetId]);

  const updateStepScore = (stepId: string, score: number, stepComments?: string) => {
    setValidationSteps(prev => prev.map(step => 
      step.id === stepId 
        ? { ...step, score, comments: stepComments, status: 'completed' as const }
        : step
    ));

    // Recalculate overall score
    const updatedSteps = validationSteps.map(step => 
      step.id === stepId ? { ...step, score } : step
    );
    const completedSteps = updatedSteps.filter(s => s.score !== undefined);
    if (completedSteps.length > 0) {
      const totalScore = completedSteps.reduce((sum, s) => sum + (s.score || 0), 0);
      const totalMaxScore = completedSteps.reduce((sum, s) => sum + s.maxScore, 0);
      setOverallScore(Math.round((totalScore / totalMaxScore) * 100));
    }
  };

  const submitValidation = async () => {
    setIsSubmitting(true);
    
    try {
      // Simulate validation submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Add risk score to the asset
      const riskGrade = overallScore >= 90 ? 'AAA' : 
                       overallScore >= 85 ? 'AA' : 
                       overallScore >= 80 ? 'A' : 
                       overallScore >= 75 ? 'BBB' : 
                       overallScore >= 70 ? 'BB' : 
                       overallScore >= 65 ? 'B' : 'CCC';

      addRiskScore(assetId, {
        id: `risk-${Date.now()}`,
        assetId,
        modelId: 'validation-model-1',
        score: overallScore,
        grade: riskGrade as any,
        breakdown: {
          yieldScore: 85,
          volatilityScore: 75,
          jurisdictionScore: 90,
          backingScore: 80,
        },
        analystId: 'current-validator',
        createdAt: new Date(),
      });

      alert('Validation submitted successfully!');
    } catch (error) {
      alert('Error submitting validation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepStatus = (step: ValidationStep) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in-progress':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'requires-attention':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default:
        return <div className="w-5 h-5 rounded-full border-2 border-gray-300" />;
    }
  };

  const getDocumentStatus = (doc: DocumentReview) => {
    switch (doc.status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'reviewed':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!asset) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 p-6 ${className}`}>
        <div className="text-center text-gray-500">Asset not found</div>
      </div>
    );
  }

  const currentStepData = validationSteps[currentStep];
  const completedStepsCount = validationSteps.filter(s => s.status === 'completed').length;
  const progressPercentage = (completedStepsCount / validationSteps.length) * 100;

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Validation Workflow</h3>
            <p className="text-sm text-gray-600 mt-1">
              Asset: {asset.name}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">{overallScore}%</div>
            <div className="text-xs text-gray-600">Current Score</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-600">{completedStepsCount}/{validationSteps.length} steps</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Step Navigation */}
        <div className="flex space-x-2 overflow-x-auto">
          {validationSteps.map((step, index) => (
            <button
              key={step.id}
              onClick={() => setCurrentStep(index)}
              className={`flex-shrink-0 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                currentStep === index
                  ? 'bg-blue-100 text-blue-700'
                  : step.status === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {step.title}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {/* Current Step */}
        {currentStepData && (
          <div className="mb-6">
            <div className="flex items-start space-x-3 mb-4">
              {getStepStatus(currentStepData)}
              <div className="flex-1">
                <h4 className="text-lg font-medium text-gray-900">{currentStepData.title}</h4>
                <p className="text-sm text-gray-600 mt-1">{currentStepData.description}</p>
                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                  <span>Est. time: {currentStepData.estimatedTime} min</span>
                  {currentStepData.required && <span className="text-red-600">Required</span>}
                </div>
              </div>
            </div>

            {/* Step Content */}
            {currentStepData.id === 'document-review' && (
              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Document Review</h5>
                <div className="space-y-2">
                  {documents.map(doc => (
                    <div key={doc.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">{doc.name}</div>
                          <div className="text-xs text-gray-500">{doc.type}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {doc.score && (
                          <div className="text-sm font-medium text-gray-900">{doc.score}%</div>
                        )}
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDocumentStatus(doc)}`}>
                          {doc.status}
                        </span>
                        <div className="flex space-x-1">
                          <button className="p-1 text-gray-400 hover:text-gray-600">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-gray-600">
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scoring Section */}
            {currentStepData.status === 'in-progress' && (
              <div className="space-y-4 mt-6">
                <h5 className="font-medium text-gray-900">Scoring</h5>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-700">Score:</label>
                    <input
                      type="number"
                      min="0"
                      max={currentStepData.maxScore}
                      className="w-20 px-2 py-1 text-sm border border-gray-300 rounded"
                      placeholder="0"
                    />
                    <span className="text-sm text-gray-500">/ {currentStepData.maxScore}</span>
                  </div>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className="w-5 h-5 text-gray-300 hover:text-yellow-400 cursor-pointer" />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Comments</label>
                  <textarea
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="Add your assessment comments..."
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => updateStepScore(currentStepData.id, 80, 'Assessment completed')}
                    className="flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    Save & Continue
                  </button>
                  <button className="flex items-center px-3 py-2 border border-gray-300 text-sm rounded-lg hover:bg-gray-50">
                    <MessageSquare className="w-4 h-4 mr-1" />
                    Request Clarification
                  </button>
                </div>
              </div>
            )}

            {/* Completed Step Summary */}
            {currentStepData.status === 'completed' && currentStepData.score && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-green-800">Step Completed</span>
                  <span className="text-lg font-bold text-green-700">{currentStepData.score}/{currentStepData.maxScore}</span>
                </div>
                {currentStepData.comments && (
                  <p className="text-sm text-green-700">{currentStepData.comments}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="flex items-center px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <div className="flex space-x-2">
            {currentStep < validationSteps.length - 1 ? (
              <button
                onClick={() => setCurrentStep(Math.min(validationSteps.length - 1, currentStep + 1))}
                className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
              >
                Next Step
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            ) : (
              <button
                onClick={submitValidation}
                disabled={isSubmitting || completedStepsCount < validationSteps.length}
                className="flex items-center px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-1" />
                    Submit Validation
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Final Comments */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Final Validation Comments</label>
          <textarea
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            placeholder="Provide overall assessment and recommendations..."
          />
        </div>
      </div>
    </div>
  );
};

export default ValidationWorkflow;
