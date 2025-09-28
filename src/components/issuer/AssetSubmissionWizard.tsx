import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  FileText, 
  Upload, 
  Shield, 
  CheckCircle,
  AlertCircle,
  Building,
  TrendingUp,
  Loader,
  Code,
  FileSpreadsheet
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { ProgressStepper } from '../ui/ProgressStepper';
import { WalletLockModal } from '../auth/WalletLockModal';
import { useWalletLockPrompt } from '../../hooks/useWalletLockPrompt';
import { useIssuerAssetSubmission, AssetSubmissionData } from '../../hooks/contracts/useIssuerAssetSubmission';
import { AssetType } from '../../types';
import { 
  SUPPORTED_JURISDICTION 
} from '../../constants/jurisdiction';

// Define the form data interface locally since it's not exported from types
interface AssetSubmissionFormData extends AssetSubmissionData {
  // Additional fields for the wizard that aren't in the hook interface
  ipfsMetadataHash?: string;
  transactionHash?: string;
}

interface AssetSubmissionWizardProps {
  onSubmit: (data: AssetSubmissionFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<AssetSubmissionFormData>;
}

export const AssetSubmissionWizard: React.FC<AssetSubmissionWizardProps> = ({
  onSubmit,
  onCancel,
  initialData
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<AssetSubmissionFormData>({
    name: '',
    assetType: 'BOND' as AssetType, // Default to BOND
    description: '',
    expectedYield: 0,
    maturityDate: '',
    totalValue: 0,
    minInvestment: 0,
    tokenAddress: '',
    jurisdiction: SUPPORTED_JURISDICTION, // Default to US
    regulatoryCompliance: '',
    legalStructure: '',
    documents: [],
    riskFactors: [],
    collateral: '',
    guarantees: '',
    currency: 'USD',
    regulatoryStatus: 'compliant',
    totalSupply: 1000000,
    pricePerToken: 1.0,
    ...initialData
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { requireWalletUnlock, isModalOpen, modalOptions, closeModal, handleSuccess } = useWalletLockPrompt();
  
  // Use the new submission hook
  const {
    submitAssetFlow,
    handleTransactionConfirmed,
    isSubmitting,
    steps: submissionSteps,
    submitError,
    isConfirmed,
    hash
  } = useIssuerAssetSubmission();

  // Handle transaction confirmation
  useEffect(() => {
    if (isConfirmed && hash) {
      handleTransactionConfirmed(formData);
    }
  }, [isConfirmed, hash, formData, handleTransactionConfirmed]);

  // Handle completion of the entire flow
  useEffect(() => {
    const apiStep = submissionSteps.find(step => step.id === 'api');
    if (apiStep?.status === 'success') {
      console.log('🎉 [WIZARD] Complete submission flow finished successfully!');
      
      // Call the original onSubmit with the enhanced data
      const enhancedData = {
        ...formData,
        transactionHash: hash
      };
      
      onSubmit(enhancedData as AssetSubmissionFormData).catch(error => {
        console.error('Error in onSubmit callback:', error);
      });
    }
  }, [submissionSteps, formData, hash, onSubmit]);

  // Helper function to validate JSON files
  const validateJSONFile = async (file: File): Promise<boolean> => {
    if (!file.name.toLowerCase().endsWith('.json')) {
      return true; // Not a JSON file, skip validation
    }

    try {
      const text = await file.text();
      JSON.parse(text); // This will throw if invalid JSON
      console.log(`✅ [WIZARD] Valid JSON file: ${file.name}`);
      return true;
    } catch (error) {
      console.error(`❌ [WIZARD] Invalid JSON file: ${file.name}`, error);
      return false;
    }
  };

  // Helper function to get icon based on file type
  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'json':
        return Code;
      case 'xls':
      case 'xlsx':
        return FileSpreadsheet;
      case 'pdf':
      case 'doc':
      case 'docx':
      default:
        return FileText;
    }
  };

  const steps = [
    {
      id: 1,
      title: 'Basic Information',
      icon: Building,
      description: 'Asset details and type'
    },
    {
      id: 2,
      title: 'Financial Details',
      icon: TrendingUp,
      description: 'Yield, value, and investment terms'
    },
    {
      id: 3,
      title: 'Legal & Compliance',
      icon: Shield,
      description: 'Jurisdiction and regulatory information'
    },
    {
      id: 4,
      title: 'Documentation',
      icon: FileText,
      description: 'Upload supporting documents'
    },
    {
      id: 5,
      title: 'Risk Assessment',
      icon: AlertCircle,
      description: 'Risk factors and collateral'
    },
    {
      id: 6,
      title: 'Review & Submit',
      icon: CheckCircle,
      description: 'Final review before submission'
    }
  ];

  const assetTypes: { value: AssetType; label: string; description: string }[] = [
    {
      value: 'BOND',
      label: 'Corporate Bond',
      description: 'Fixed-income debt securities issued by corporations'
    },
    {
      value: 'REIT',
      label: 'Real Estate Investment Trust',
      description: 'Investment vehicle that owns and operates income-producing real estate'
    }
  ];

  const validateStep = (step: number): boolean => {
    console.log(`🔍 [WIZARD] Validating step ${step} with data:`, formData);
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        console.log('🔍 [WIZARD] Validating step 1 fields:', {
          name: formData.name,
          tokenAddress: formData.tokenAddress,
          assetType: formData.assetType,
          description: formData.description
        });
        
        if (!formData.name.trim()) newErrors.name = 'Asset name is required';
        if (!formData.tokenAddress.trim()) newErrors.tokenAddress = 'Token address is required';
        // Basic validation for Ethereum address format (relaxed for testing)
        if (formData.tokenAddress.trim() && formData.tokenAddress.trim().length < 10) {
          newErrors.tokenAddress = 'Token address seems too short';
        }
        if (!formData.assetType) newErrors.assetType = 'Asset type is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        break;
      case 2:
        if (formData.expectedYield <= 0) newErrors.expectedYield = 'Expected yield must be positive';
        if (!formData.maturityDate) newErrors.maturityDate = 'Maturity date is required';
        if (formData.totalValue <= 0) newErrors.totalValue = 'Total value must be positive';
        if (formData.minInvestment <= 0) newErrors.minInvestment = 'Minimum investment must be positive';
        break;
      case 3:
        if (!formData.jurisdiction.trim()) newErrors.jurisdiction = 'Jurisdiction is required';
        if (!formData.regulatoryCompliance.trim()) newErrors.regulatoryCompliance = 'Regulatory compliance is required';
        if (!formData.legalStructure.trim()) newErrors.legalStructure = 'Legal structure is required';
        break;
      case 4:
        if (formData.documents.length === 0) newErrors.documents = 'At least one document is required';
        break;
      case 5:
        if (formData.riskFactors.length === 0) newErrors.riskFactors = 'At least one risk factor is required';
        if (!formData.collateral.trim()) newErrors.collateral = 'Collateral information is required';
        break;
    }

    console.log(`🔍 [WIZARD] Step ${step} validation errors:`, newErrors);
    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;
    console.log(`🔍 [WIZARD] Step ${step} is valid:`, isValid);
    return isValid;
  };

  const handleNext = () => {
    console.log('🔄 [WIZARD] Next button clicked - current step:', currentStep);
    console.log('🔄 [WIZARD] Form data:', formData);
    
    const isValid = validateStep(currentStep);
    console.log('🔄 [WIZARD] Step validation result:', isValid);
    console.log('🔄 [WIZARD] Current errors:', errors);
    
    if (isValid) {
      const newStep = Math.min(currentStep + 1, steps.length);
      console.log('🔄 [WIZARD] Moving to step:', newStep);
      setCurrentStep(newStep);
    } else {
      console.log('🚨 [WIZARD] Validation failed, staying on current step');
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    // Check if wallet unlock is required
    const canProceed = await requireWalletUnlock({
      title: "Submit Asset",
      message: "Please connect your wallet to submit this asset to the blockchain."
    });

    if (!canProceed) return;

    try {
      // Use the new submission flow
      console.log('🚀 [WIZARD] Starting complete asset submission flow...');
      const result = await submitAssetFlow(formData);
      
      console.log('✅ [WIZARD] Submission initiated successfully:', result);
      
      // The hook will handle the blockchain confirmation and API call
      // We'll wait for the complete flow to finish via useEffect
      
    } catch (error) {
      console.error('🚨 [WIZARD] Submission failed:', error);
      
      // Set appropriate error message
      if (error instanceof Error) {
        setErrors({ form: error.message });
      } else {
        setErrors({ form: 'Failed to submit asset. Please try again.' });
      }
    }
  };

  const updateFormData = (updates: Partial<AssetSubmissionFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  // Quick fill function - fills all fields except the 4 manual ones
  const quickFillForm = () => {
    const today = new Date();
    const maturityDate = new Date();
    maturityDate.setFullYear(today.getFullYear() + 5); // 5 years from now

    updateFormData({
      name: 'Digital Real Estate Fund',
      tokenAddress: '0xdDC18bF5f716742C746F156333f86E9c5bFbeC36', // Fill this for testing
      assetType: 'REIT', // Fill this for testing
      description: 'A diversified digital real estate investment trust focusing on commercial properties in major metropolitan areas',
      expectedYield: 7.5,
      maturityDate: maturityDate.toISOString().split('T')[0],
      totalValue: 1500000000,
      minInvestment: 1000,
      jurisdiction: 'US', // Fill this for testing
      regulatoryCompliance: 'SEC registered investment company compliant with Investment Company Act of 1940',
      legalStructure: 'Delaware Statutory Trust',
      riskFactors: [
        'Real estate market volatility',
        'Interest rate fluctuation risk',
        'Liquidity constraints',
        'Economic recession impact'
      ],
      collateral: 'Portfolio of commercial real estate properties valued at $1.8B including office buildings, retail centers, and industrial facilities',
      guarantees: 'Property insurance coverage and professional liability insurance',
      currency: 'USD',
      totalSupply: 750000000,
      pricePerToken: 2.00
    });
    
    console.log('🚀 Quick fill applied - all fields filled for testing purposes');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            {/* Quick Fill Button */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-blue-900">Quick Fill Demo Data</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Automatically fills entire form with sample data for testing. 
                    Includes sample token address, asset type, and jurisdiction.
                    Note: You'll still need to upload documents manually (including JSON files if desired).
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={quickFillForm}
                  className="border-blue-300 text-blue-700 hover:bg-blue-100"
                >
                  Quick Fill
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asset Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => updateFormData({ name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter asset name"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Token Contract Address *
              </label>
              <input
                type="text"
                value={formData.tokenAddress}
                onChange={(e) => updateFormData({ tokenAddress: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0x..."
              />
              {errors.tokenAddress && <p className="text-red-500 text-sm mt-1">{errors.tokenAddress}</p>}
              <p className="text-sm text-gray-500 mt-1">
                The Ethereum contract address for this asset's token
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asset Type *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {assetTypes.map((type) => (
                  <div
                    key={type.value}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      formData.assetType === type.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => updateFormData({ assetType: type.value })}
                  >
                    <h3 className="font-medium text-gray-900">{type.label}</h3>
                    <p className="text-sm text-gray-600">{type.description}</p>
                  </div>
                ))}
              </div>
              {errors.assetType && <p className="text-red-500 text-sm mt-1">{errors.assetType}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => updateFormData({ description: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the asset and investment opportunity"
              />
              {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expected Annual Yield (%) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.expectedYield}
                  onChange={(e) => updateFormData({ expectedYield: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 7.5"
                />
                {errors.expectedYield && <p className="text-red-500 text-sm mt-1">{errors.expectedYield}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maturity Date *
                </label>
                <input
                  type="date"
                  value={formData.maturityDate}
                  onChange={(e) => updateFormData({ maturityDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.maturityDate && <p className="text-red-500 text-sm mt-1">{errors.maturityDate}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Asset Value (USD) *
                </label>
                <input
                  type="number"
                  value={formData.totalValue}
                  onChange={(e) => updateFormData({ totalValue: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 1000000"
                />
                {errors.totalValue && <p className="text-red-500 text-sm mt-1">{errors.totalValue}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Investment (USD) *
                </label>
                <input
                  type="number"
                  value={formData.minInvestment}
                  onChange={(e) => updateFormData({ minInvestment: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 1000"
                />
                {errors.minInvestment && <p className="text-red-500 text-sm mt-1">{errors.minInvestment}</p>}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jurisdiction *
              </label>
              <select
                value={formData.jurisdiction}
                onChange={(e) => updateFormData({ jurisdiction: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                disabled={true}
              >
                <option value={SUPPORTED_JURISDICTION}>United States ({SUPPORTED_JURISDICTION})</option>
              </select>
              <p className="text-sm text-gray-500 mt-1">
                This platform operates exclusively under US jurisdiction. All submissions use ISO code: {SUPPORTED_JURISDICTION}
              </p>
              {errors.jurisdiction && <p className="text-red-500 text-sm mt-1">{errors.jurisdiction}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Regulatory Compliance *
              </label>
              <textarea
                value={formData.regulatoryCompliance}
                onChange={(e) => updateFormData({ regulatoryCompliance: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe regulatory compliance measures and certifications"
              />
              {errors.regulatoryCompliance && <p className="text-red-500 text-sm mt-1">{errors.regulatoryCompliance}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Legal Structure *
              </label>
              <input
                type="text"
                value={formData.legalStructure}
                onChange={(e) => updateFormData({ legalStructure: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., SPV, Trust, Corporation"
              />
              {errors.legalStructure && <p className="text-red-500 text-sm mt-1">{errors.legalStructure}</p>}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Upload Documents</h3>
              <p className="mt-1 text-sm text-gray-600">
                Legal documents, financial statements, audit reports, JSON metadata files, etc.
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.json"
                onChange={async (e) => {
                  if (e.target.files) {
                    const files = Array.from(e.target.files);
                    
                    // Validate JSON files
                    const validationPromises = files.map(validateJSONFile);
                    const validationResults = await Promise.all(validationPromises);
                    
                    const invalidJsonFiles = files.filter((file, index) => 
                      file.name.toLowerCase().endsWith('.json') && !validationResults[index]
                    );
                    
                    if (invalidJsonFiles.length > 0) {
                      setErrors({
                        ...errors,
                        documents: `Invalid JSON format in: ${invalidJsonFiles.map(f => f.name).join(', ')}`
                      });
                      return;
                    }
                    
                    // Clear any previous document errors
                    const newErrors = { ...errors };
                    delete newErrors.documents;
                    setErrors(newErrors);
                    
                    updateFormData({ documents: files });
                  }
                }}
                className="mt-4"
              />
              <p className="mt-2 text-xs text-gray-500">
                Supported formats: PDF, DOC, DOCX, XLS, XLSX, JSON
              </p>
              <p className="mt-1 text-xs text-blue-600">
                💡 JSON files are automatically validated for proper format
              </p>
            </div>
            
            {formData.documents.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Uploaded Documents:</h4>
                <ul className="space-y-2">
                  {formData.documents.map((file, index) => {
                    const FileIcon = getFileIcon(file.name);
                    return (
                      <li key={index} className="flex items-center text-sm text-gray-600">
                        <FileIcon className="h-4 w-4 mr-2 text-blue-500" />
                        <span className="truncate">{file.name}</span>
                        <span className="ml-2 text-xs text-gray-400">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {errors.documents && <p className="text-red-500 text-sm mt-1">{errors.documents}</p>}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Risk Factors *
              </label>
              <textarea
                value={formData.riskFactors.join('\n')}
                onChange={(e) => updateFormData({ riskFactors: e.target.value.split('\n').filter(Boolean) })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="List key risk factors (one per line)"
              />
              {errors.riskFactors && <p className="text-red-500 text-sm mt-1">{errors.riskFactors}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Collateral *
              </label>
              <textarea
                value={formData.collateral}
                onChange={(e) => updateFormData({ collateral: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe collateral backing this asset"
              />
              {errors.collateral && <p className="text-red-500 text-sm mt-1">{errors.collateral}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Guarantees
              </label>
              <textarea
                value={formData.guarantees}
                onChange={(e) => updateFormData({ guarantees: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Any guarantees or insurance coverage"
              />
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Review Your Submission</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Basic Information</h4>
                  <p><strong>Name:</strong> {formData.name}</p>
                  <p><strong>Type:</strong> {assetTypes.find(t => t.value === formData.assetType)?.label}</p>
                  <p><strong>Token Address:</strong> <code className="text-xs bg-gray-100 px-1 rounded">{formData.tokenAddress}</code></p>
                  <p><strong>Expected Yield:</strong> {formData.expectedYield}%</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Financial Details</h4>
                  <p><strong>Total Value:</strong> ${formData.totalValue.toLocaleString()}</p>
                  <p><strong>Min Investment:</strong> ${formData.minInvestment.toLocaleString()}</p>
                  <p><strong>Maturity:</strong> {formData.maturityDate}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Legal & Compliance</h4>
                  <p><strong>Jurisdiction:</strong> {formData.jurisdiction}</p>
                  <p><strong>Legal Structure:</strong> {formData.legalStructure}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Documentation</h4>
                  <p><strong>Documents:</strong> {formData.documents.length} files uploaded</p>
                  <p><strong>Risk Factors:</strong> {formData.riskFactors.length} identified</p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="h-6 w-6" />
            <span>Submit New Asset</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          {/* Error Display */}
          {errors.form && (
            <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              <strong>Error:</strong> {errors.form}
            </div>
          )}

          <ProgressStepper 
            steps={steps}
            currentStep={currentStep}
          />

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderStepContent()}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={currentStep === 1 ? onCancel : handlePrevious}
              className="flex items-center space-x-2"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{currentStep === 1 ? 'Cancel' : 'Previous'}</span>
            </Button>

            {currentStep < steps.length ? (
              <Button
                onClick={handleNext}
                className="flex items-center space-x-2"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Submit Asset</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Wallet Lock Modal */}
      <WalletLockModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSuccess={handleSuccess}
        title={modalOptions.title}
        message={modalOptions.message}
      />

      {/* Submission Progress Modal */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Submitting Asset</h3>
            
            <div className="space-y-4">
              {submissionSteps.map((step, index) => (
                <div key={step.id} className="flex items-center space-x-3">
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
                    step.status === 'success' ? 'bg-green-100 text-green-600' :
                    step.status === 'loading' ? 'bg-blue-100 text-blue-600' :
                    step.status === 'error' ? 'bg-red-100 text-red-600' :
                    'bg-gray-100 text-gray-400'
                  }`}>
                    {step.status === 'success' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : step.status === 'loading' ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : step.status === 'error' ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      <span className="text-xs font-medium">{index + 1}</span>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      step.status === 'success' ? 'text-green-900' :
                      step.status === 'loading' ? 'text-blue-900' :
                      step.status === 'error' ? 'text-red-900' :
                      'text-gray-500'
                    }`}>
                      {step.title}
                    </p>
                    {step.error && (
                      <p className="text-xs text-red-600 mt-1">{step.error}</p>
                    )}
                    {step.txHash && (
                      <p className="text-xs text-gray-500 mt-1 font-mono">
                        TX: {step.txHash.substring(0, 10)}...
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {submitError && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-800 text-sm">{submitError}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
