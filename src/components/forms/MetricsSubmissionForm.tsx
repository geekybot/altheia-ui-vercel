import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Check, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store';
import { ValidationSubmission } from '../../types';
import { ipfsService } from '../../utils/ipfsService';
import { useWalletLockPrompt } from '../../hooks/useWalletLockPrompt';

export const MetricsSubmissionForm: React.FC = () => {
  const navigate = useNavigate();
  const { assets, verifyAsset, user } = useAppStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');
  const { requireWalletUnlock } = useWalletLockPrompt();
  
  const pendingAssets = assets.filter(asset => asset.status === 'pending');
  
  const [formData, setFormData] = useState({
    annualizedYield: '',
    drawdownPercentage: '',
    volatility: '',
    validationNotes: '',
    dataSource: '',
    methodologyUsed: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [rejectReason, setRejectReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  
  const handleAssetSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedAssetId(e.target.value);
    setErrors({});
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!selectedAssetId) {
      newErrors.asset = 'Please select an asset';
      return false;
    }
    
    if (isRejecting) {
      if (!rejectReason.trim()) {
        newErrors.rejectReason = 'Please provide a reason for rejection';
      }
    } else {
      const annualizedYield = parseFloat(formData.annualizedYield);
      if (isNaN(annualizedYield) || annualizedYield < 0) {
        newErrors.annualizedYield = 'Yield must be a non-negative number';
      }
      
      const drawdown = parseFloat(formData.drawdownPercentage);
      if (isNaN(drawdown) || drawdown < 0 || drawdown > 100) {
        newErrors.drawdownPercentage = 'Drawdown must be between 0 and 100';
      }
      
      const volatility = parseFloat(formData.volatility);
      if (isNaN(volatility) || volatility < 0) {
        newErrors.volatility = 'Volatility must be a non-negative number';
      }

      // Validate additional required fields
      if (!formData.dataSource.trim()) {
        newErrors.dataSource = 'Data source is required';
      }

      if (!formData.methodologyUsed.trim()) {
        newErrors.methodologyUsed = 'Validation methodology is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // Check if wallet unlock is required for validation submission
    const canProceed = await requireWalletUnlock({
      title: "Submit Validation",
      message: "Please connect your wallet to submit this validation to the blockchain."
    });

    if (!canProceed) return;
    
    setIsSubmitting(true);
    
    try {
      // Step 1: Create validation report
      const validationReport = {
        assetId: selectedAssetId,
        validatorId: user?.id || 'validator-id',
        validationData: {
          annualizedYield: parseFloat(formData.annualizedYield),
          drawdownPercentage: parseFloat(formData.drawdownPercentage),
          volatility: parseFloat(formData.volatility),
          notes: formData.validationNotes,
          dataSource: formData.dataSource,
          methodologyUsed: formData.methodologyUsed,
          timestamp: Date.now(),
        },
        isRejection: isRejecting,
        rejectionReason: isRejecting ? rejectReason : undefined,
        submittedAt: new Date().toISOString(),
      };

      // Step 2: Upload validation report to IPFS
      console.log('Uploading validation report to IPFS...');
      const reportHash = await ipfsService.uploadJSON(
        validationReport,
        `validation-report-${selectedAssetId}-${Date.now()}`
      );

      console.log('Validation report IPFS hash:', reportHash);

      // Step 3: Submit to smart contract (placeholder for now)
      const validationSubmission: ValidationSubmission = {
        assetId: parseInt(selectedAssetId),
        score: isRejecting ? 0 : calculateValidationScore(),
        reportHash,
        validationData: validationReport.validationData
      };

      console.log('Would submit to validator contract:', validationSubmission);
      
      // Step 4: Update local state (existing logic)
      if (isRejecting) {
        // In a real app, we would reject the asset here
        verifyAsset(
          selectedAssetId,
          user?.id || 'validator-id',
          {
            id: `metrics-${Date.now()}`,
            assetId: selectedAssetId,
            annualizedYield: 0,
            drawdownPercentage: 0,
            volatility: 0,
            updatedAt: new Date(),
            validatorId: user?.id || 'validator-id'
          }
        );
      } else {
        // Add the metrics to the asset
        verifyAsset(
          selectedAssetId,
          user?.id || 'validator-id',
          {
            id: `metrics-${Date.now()}`,
            assetId: selectedAssetId,
            annualizedYield: parseFloat(formData.annualizedYield),
            drawdownPercentage: parseFloat(formData.drawdownPercentage),
            volatility: parseFloat(formData.volatility),
            updatedAt: new Date(),
            validatorId: user?.id || 'validator-id'
          }
        );
      }
      
      setSubmitSuccess(true);
      
      // Reset the form after a short delay
      setTimeout(() => {
        setFormData({
          annualizedYield: '',
          drawdownPercentage: '',
          volatility: '',
          validationNotes: '',
          dataSource: '',
          methodologyUsed: ''
        });
        setSelectedAssetId('');
        setIsRejecting(false);
        setRejectReason('');
        setSubmitSuccess(false);
        navigate('/dashboard');
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting validation:', error);
      setErrors({ form: 'Failed to submit validation. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate validation score based on metrics
  const calculateValidationScore = (): number => {
    const yieldScore = Math.min(parseFloat(formData.annualizedYield) * 10, 100);
    const riskScore = Math.max(100 - parseFloat(formData.volatility) * 10, 0);
    const drawdownScore = Math.max(100 - parseFloat(formData.drawdownPercentage), 0);
    
    return Math.round((yieldScore + riskScore + drawdownScore) / 3);
  };
  
  // Find the selected asset
  const selectedAsset = selectedAssetId 
    ? assets.find(a => a.id === selectedAssetId) 
    : undefined;
  
  if (submitSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="rounded-full bg-success-100 p-3 mb-4">
          <Check className="h-6 w-6 text-success-600" />
        </div>
        <h2 className="text-xl font-semibold text-dark-900 mb-2">
          {isRejecting ? 'Asset Rejected Successfully!' : 'Metrics Submitted Successfully!'}
        </h2>
        <p className="text-dark-500 mb-6">
          {isRejecting 
            ? 'The asset has been rejected and the issuer has been notified.' 
            : 'Your validation metrics have been recorded and the asset is now verified.'}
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
      
      <div>
        <label className="block text-dark-700 font-medium mb-1" htmlFor="asset">
          Select Asset to Validate*
        </label>
        
        {pendingAssets.length === 0 ? (
          <div className="bg-dark-100 rounded-md p-4 text-center">
            <p className="text-dark-500">There are no pending assets to validate.</p>
          </div>
        ) : (
          <>
            <select
              id="asset"
              value={selectedAssetId}
              onChange={handleAssetSelect}
              className={`w-full px-3 py-2 border rounded-md bg-white ${
                errors.asset ? 'border-error-500' : 'border-dark-300'
              }`}
            >
              <option value="">Select an asset</option>
              {pendingAssets.map(asset => (
                <option key={asset.id} value={asset.id}>
                  {asset.name} - {asset.assetType.replace('-', ' ')}
                </option>
              ))}
            </select>
            {errors.asset && <p className="mt-1 text-error-600 text-sm">{errors.asset}</p>}
          </>
        )}
      </div>
      
      {selectedAsset && (
        <div className="border border-dark-200 rounded-md p-4 bg-dark-50">
          <h3 className="text-lg font-medium text-dark-800 mb-3">{selectedAsset.name}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-dark-500 text-sm">Asset Type:</p>
              <p className="font-medium">{selectedAsset.assetType.replace('-', ' ')}</p>
            </div>
            <div>
              <p className="text-dark-500 text-sm">Jurisdiction:</p>
              <p className="font-medium">{selectedAsset.jurisdiction}</p>
            </div>
            <div>
              <p className="text-dark-500 text-sm">Claimed Yield Rate:</p>
              <p className="font-medium">{selectedAsset.yieldRate.toFixed(2)}%</p>
            </div>
            <div>
              <p className="text-dark-500 text-sm">Backing:</p>
              <p className="font-medium">{selectedAsset.backing}</p>
            </div>
          </div>
          
          <div className="flex justify-between mt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<AlertCircle className="h-4 w-4" />}
              onClick={() => navigate(`/assets/${selectedAsset.id}`)}
            >
              View Full Details
            </Button>
            
            <div className="flex space-x-2">
              <Button
                type="button"
                variant={isRejecting ? "ghost" : "outline"}
                size="sm"
                leftIcon={<CheckCircle className="h-4 w-4" />}
                onClick={() => setIsRejecting(false)}
              >
                Validate
              </Button>
              <Button
                type="button"
                variant={isRejecting ? "outline" : "ghost"}
                size="sm"
                leftIcon={<XCircle className="h-4 w-4" />}
                onClick={() => setIsRejecting(true)}
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {selectedAsset && (
        <>
          {isRejecting ? (
            <div>
              <label className="block text-dark-700 font-medium mb-1" htmlFor="rejectReason">
                Reason for Rejection*
              </label>
              <textarea
                id="rejectReason"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                className={`w-full px-3 py-2 border rounded-md ${
                  errors.rejectReason ? 'border-error-500' : 'border-dark-300'
                }`}
                rows={4}
                placeholder="Please provide a detailed explanation for rejecting this asset"
              />
              {errors.rejectReason && (
                <p className="mt-1 text-error-600 text-sm">{errors.rejectReason}</p>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-dark-700 font-medium mb-1" htmlFor="annualizedYield">
                    Observed Annual Yield (%)*
                  </label>
                  <input
                    id="annualizedYield"
                    name="annualizedYield"
                    type="text"
                    value={formData.annualizedYield}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md ${
                      errors.annualizedYield ? 'border-error-500' : 'border-dark-300'
                    }`}
                    placeholder="e.g., 5.75"
                  />
                  {errors.annualizedYield && (
                    <p className="mt-1 text-error-600 text-sm">{errors.annualizedYield}</p>
                  )}
                  <p className="mt-1 text-dark-400 text-sm">
                    Claimed: {selectedAsset.yieldRate.toFixed(2)}%
                  </p>
                </div>
                
                <div>
                  <label className="block text-dark-700 font-medium mb-1" htmlFor="drawdownPercentage">
                    Drawdown Percentage (%)*
                  </label>
                  <input
                    id="drawdownPercentage"
                    name="drawdownPercentage"
                    type="text"
                    value={formData.drawdownPercentage}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md ${
                      errors.drawdownPercentage ? 'border-error-500' : 'border-dark-300'
                    }`}
                    placeholder="e.g., 2.5"
                  />
                  {errors.drawdownPercentage && (
                    <p className="mt-1 text-error-600 text-sm">{errors.drawdownPercentage}</p>
                  )}
                  <p className="mt-1 text-dark-400 text-sm">
                    Maximum percentage decrease observed from peak
                  </p>
                </div>
                
                <div>
                  <label className="block text-dark-700 font-medium mb-1" htmlFor="volatility">
                    Volatility*
                  </label>
                  <input
                    id="volatility"
                    name="volatility"
                    type="text"
                    value={formData.volatility}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md ${
                      errors.volatility ? 'border-error-500' : 'border-dark-300'
                    }`}
                    placeholder="e.g., 1.2"
                  />
                  {errors.volatility && (
                    <p className="mt-1 text-error-600 text-sm">{errors.volatility}</p>
                  )}
                  <p className="mt-1 text-dark-400 text-sm">
                    Standard deviation of returns (annualized)
                  </p>
                </div>
              </div>

              {/* Additional Validation Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-dark-700 font-medium mb-1" htmlFor="dataSource">
                    Data Source*
                  </label>
                  <input
                    id="dataSource"
                    name="dataSource"
                    type="text"
                    value={formData.dataSource}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md ${
                      errors.dataSource ? 'border-error-500' : 'border-dark-300'
                    }`}
                    placeholder="e.g., Bloomberg, Reuters, Official Statements"
                  />
                  {errors.dataSource && (
                    <p className="mt-1 text-error-600 text-sm">{errors.dataSource}</p>
                  )}
                </div>

                <div>
                  <label className="block text-dark-700 font-medium mb-1" htmlFor="methodologyUsed">
                    Validation Methodology*
                  </label>
                  <input
                    id="methodologyUsed"
                    name="methodologyUsed"
                    type="text"
                    value={formData.methodologyUsed}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md ${
                      errors.methodologyUsed ? 'border-error-500' : 'border-dark-300'
                    }`}
                    placeholder="e.g., Historical Analysis, Monte Carlo"
                  />
                  {errors.methodologyUsed && (
                    <p className="mt-1 text-error-600 text-sm">{errors.methodologyUsed}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-dark-700 font-medium mb-1" htmlFor="validationNotes">
                  Validation Notes
                </label>
                <textarea
                  id="validationNotes"
                  name="validationNotes"
                  value={formData.validationNotes}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-3 py-2 border border-dark-300 rounded-md"
                  placeholder="Additional notes about the validation process, assumptions, or concerns..."
                />
              </div>
            </>
          )}
          
          <div className="flex justify-end pt-4">
            <Button
              type="submit"
              variant={isRejecting ? "accent" : "primary"}
              disabled={isSubmitting || pendingAssets.length === 0}
            >
              {isSubmitting ? 'Submitting...' : (
                isRejecting ? 'Reject Asset' : 'Verify & Submit Metrics'
              )}
            </Button>
          </div>
        </>
      )}
    </form>
  );
};
