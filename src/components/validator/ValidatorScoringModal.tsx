import React, { useState } from 'react';
import { Shield, AlertCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';

interface ValidatorScoringModalProps {
  isOpen: boolean;
  onClose: () => void;
  assetId: number;
  assetName: string;
  onSubmitScore: (scores: {
    riskScore: number;
    yieldScore: number;
  }) => Promise<void>;
  isSubmitting: boolean;
  submitError?: string | null;
  justificationHash?: string;
}

export const ValidatorScoringModal: React.FC<ValidatorScoringModalProps> = ({
  isOpen,
  onClose,
  assetId,
  assetName,
  onSubmitScore,
  isSubmitting,
  submitError,
  justificationHash
}) => {
  const [riskScore, setRiskScore] = useState<string>('75');
  const [yieldScore, setYieldScore] = useState<string>('7');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const errors: Record<string, string> = {};

    const risk = parseFloat(riskScore);
    const yield_ = parseFloat(yieldScore);

    if (isNaN(risk) || risk < 0 || risk > 100) {
      errors.riskScore = 'Risk score must be between 0 and 100';
    }

    if (isNaN(yield_) || yield_ < 0 || yield_ > 10) {
      errors.yieldScore = 'Yield score must be between 0 and 10';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmitScore({
        riskScore: parseFloat(riskScore),
        yieldScore: parseFloat(yieldScore)
      });
    } catch (error) {
      // Error handling is done in parent component
    }
  };

  const reset = () => {
    setRiskScore('75');
    setYieldScore('7');
    setFormErrors({});
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  // Generate a preview justification hash for display
  const previewJustificationHash = justificationHash || 
    `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 8)}`;

  // Debug logging for modal state
  console.log('🎭 [ValidatorScoringModal] MODAL STATE DEBUG:', {
    '=== MODAL PROPS ===': '---',
    isOpen: isOpen,
    assetId: assetId,
    assetName: assetName,
    isSubmitting: isSubmitting,
    submitError: submitError,
    justificationHash: justificationHash,
    
    '=== FORM STATE ===': '---',
    riskScore: riskScore,
    yieldScore: yieldScore,
    formErrors: formErrors,
    hasFormErrors: Object.keys(formErrors).length > 0,
    
    '=== BUTTON STATE ===': '---',
    buttonDisabled: isSubmitting,
    buttonText: isSubmitting ? 'Submitting...' : 'Submit Score',
    buttonShouldBeClickable: !isSubmitting && Object.keys(formErrors).length === 0
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Submit Validator Score"
      size="lg"
      footer={
        <div className="flex justify-between items-center">
          <Button variant="ghost" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSubmit}
            disabled={isSubmitting}
            leftIcon={isSubmitting ? undefined : <Shield className="h-4 w-4" />}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Score'}
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Asset Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Asset Validation</h4>
          </div>
          <div className="text-sm text-blue-700 space-y-1">
            <p><span className="font-medium">Asset:</span> {assetName}</p>
            <p><span className="font-medium">Asset ID:</span> {assetId}</p>
            <p><span className="font-medium">Justification Hash:</span> 
              <code className="ml-1 text-xs bg-blue-100 px-1 py-0.5 rounded">{previewJustificationHash}</code>
            </p>
          </div>
        </div>

        {/* Error Display */}
        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <h4 className="font-semibold text-red-900">Submission Error</h4>
            </div>
            <p className="text-sm text-red-700 mt-1">{submitError}</p>
          </div>
        )}

        {/* Scoring Form */}
        <div className="space-y-4">
          {/* Risk Score */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Risk Score (0-100)
              <Badge variant="neutral" className="ml-2 text-xs">Required</Badge>
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              step="1"
              value={riskScore}
              onChange={(e) => setRiskScore(e.target.value)}
              placeholder="Enter risk score (0-100)"
              className={formErrors.riskScore ? 'border-red-300' : ''}
              disabled={isSubmitting}
            />
            {formErrors.riskScore && (
              <p className="text-red-600 text-sm mt-1">{formErrors.riskScore}</p>
            )}
            <p className="text-gray-500 text-xs mt-1">
              Higher scores indicate lower risk. Consider factors like backing security, regulatory compliance, and market stability.
            </p>
          </div>

          {/* Yield Score */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Yield Score (0-10)
              <Badge variant="neutral" className="ml-2 text-xs">Required</Badge>
            </label>
            <Input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={yieldScore}
              onChange={(e) => setYieldScore(e.target.value)}
              placeholder="Enter yield score (0-10)"
              className={formErrors.yieldScore ? 'border-red-300' : ''}
              disabled={isSubmitting}
            />
            {formErrors.yieldScore && (
              <p className="text-red-600 text-sm mt-1">{formErrors.yieldScore}</p>
            )}
            <p className="text-gray-500 text-xs mt-1">
              Rate the expected yield attractiveness. Consider current market conditions and comparable assets.
            </p>
          </div>

          {/* Validator Information */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Validator Information</h4>
            <p className="text-gray-600 text-sm">
              Your validator reputation and stake amount provide credibility to your assessment.
              All scores are permanently recorded on the blockchain.
            </p>
          </div>
        </div>

        {/* Score Preview */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-3">Score Preview</h4>
          <div className="grid grid-cols-2 gap-6 text-center">
            <div>
              <p className="text-gray-500 text-sm">Risk Score</p>
              <p className="text-xl font-semibold text-blue-600">{riskScore || '0'}/100</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Yield Score</p>
              <p className="text-xl font-semibold text-green-600">{yieldScore || '0'}/10</p>
            </div>
          </div>
        </div>

        {/* Important Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div className="text-sm text-yellow-800">
              <p className="font-semibold mb-1">Important Notice</p>
              <p>
                This score will be submitted to the blockchain and cannot be modified. 
                Your score will contribute to the final aggregated assessment for this asset.
                Please ensure your assessment is accurate and based on thorough analysis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
