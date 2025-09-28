import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileText, 
  DollarSign, 
  MapPin, 
  Calendar,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Save,
  Zap,
  Loader2
} from 'lucide-react';
import { useWaitForTransactionReceipt } from 'wagmi';
import { Layout } from '../../layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { TransactionConfirmation } from '../../shared/TransactionConfirmation';
import { useIssuerOperations } from '../../../hooks/contracts/useIssuerOperations';
import { useWalletLockPrompt } from '../../../hooks/useWalletLockPrompt';
import { useIPFSUpload } from '../../../hooks/useIPFSUpload';
import { WalletLockModal } from '../../auth/WalletLockModal';
import { generateQuickFillAssetData, generateMockIPFSHash } from '../../../utils/mockData';

interface AssetSubmissionData {
  // Basic Information
  assetName: string;
  assetType: 'real_estate' | 'commodity' | 'equipment' | 'infrastructure' | 'other';
  description: string;
  
  // Financial Information
  estimatedValue: string;
  currency: string;
  acquisitionCost?: string;
  
  // Location & Legal
  location: string;
  jurisdiction: string;
  legalStructure: string;
  ownershipProof: File[];
  
  // Documentation
  valuationReports: File[];
  legalDocuments: File[];
  photographs: File[];
  additionalDocuments: File[];
  
  // Verification Preferences
  preferredOracles: string[];
  validationTimeframe: 'standard' | 'expedited';
  
  // Tokenization Parameters
  tokenSymbol: string;
  totalTokens: string;
  tokenPrice: string;
  minimumInvestment: string;
}

/**
 * Stage 4: Enhanced Asset Submission Process
 * Comprehensive multi-step asset submission with document upload and oracle preferences
 */
export const IssuerAssetSubmissionStage: React.FC = () => {
  const navigate = useNavigate();
  const { submitAsset, submitAssetToAPI, hash } = useIssuerOperations();
  const { requireWalletUnlock, isModalOpen, modalOptions, closeModal } = useWalletLockPrompt();
  
  // IPFS upload functionality
  const { 
    uploadMultiple, 
    transformToDocumentFormat 
  } = useIPFSUpload({
    onSuccess: (files) => {
      console.log('📁 [Asset] Files uploaded to IPFS successfully:', files);
    },
    onError: (error) => {
      console.error('❌ [Asset] IPFS upload failed:', error);
      setErrors(prev => ({ ...prev, documents: error }));
    }
  });
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<AssetSubmissionData>({
    assetName: '',
    assetType: 'real_estate',
    description: '',
    estimatedValue: '',
    currency: 'USD',
    acquisitionCost: '',
    location: '',
    jurisdiction: '',
    legalStructure: '',
    ownershipProof: [],
    valuationReports: [],
    legalDocuments: [],
    photographs: [],
    additionalDocuments: [],
    preferredOracles: [],
    validationTimeframe: 'standard',
    tokenSymbol: '',
    totalTokens: '',
    tokenPrice: '',
    minimumInvestment: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedDraft, setSavedDraft] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([]);
  
  // Transaction state management
  const [pendingTx, setPendingTx] = useState<{
    hash?: string;
    assetData?: any;
    step: 'contract' | 'api';
  } | null>(null);

  // Track transaction confirmation
  const { isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: pendingTx?.hash as `0x${string}` || undefined,
    query: {
      enabled: !!pendingTx?.hash,
    },
  });

  // Update pending transaction hash when available
  useEffect(() => {
    if (hash && pendingTx && !pendingTx.hash) {
      console.log('📝 [Asset] Transaction hash received:', hash);
      setPendingTx(prev => prev ? { ...prev, hash } : null);
    }
  }, [hash, pendingTx]);

  // Handle successful blockchain confirmation -> API submission
  useEffect(() => {
    if (isConfirmed && pendingTx?.hash && pendingTx?.assetData && pendingTx.step === 'contract') {
      console.log('✅ [Asset] Blockchain transaction confirmed, submitting to API...');
      
      const handleAPISubmission = async () => {
        try {
          const result = await submitAssetToAPI(pendingTx.hash!, pendingTx.assetData);
          
          console.log('🎉 [Asset] Asset submission completed successfully!');
          
          // Clear transaction state
          setPendingTx(null);
          setIsSubmitting(false);
          
          // Clear draft and navigate to tracking
          localStorage.removeItem('asset_submission_draft');
          navigate(`/issuer/assets/${result.blockchainAssetId}?submitted=true`);
          
        } catch (error) {
          console.error('❌ [Asset] API submission failed:', error);
          setErrors({ form: 'Failed to submit asset metadata. Please try again.' });
          setPendingTx(null);
          setIsSubmitting(false);
        }
      };

      handleAPISubmission();
    }
  }, [isConfirmed, pendingTx, submitAssetToAPI, navigate]);

  // Comprehensive form validation
  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1: // Basic Information
        if (!formData.assetName.trim()) newErrors.assetName = 'Asset name is required';
        if (!formData.assetType) newErrors.assetType = 'Asset type is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (formData.description.length < 50) newErrors.description = 'Description must be at least 50 characters';
        break;

      case 2: // Financial Details
        if (!formData.estimatedValue.trim()) newErrors.estimatedValue = 'Estimated value is required';
        if (parseFloat(formData.estimatedValue) <= 0) newErrors.estimatedValue = 'Estimated value must be greater than 0';
        if (!formData.currency) newErrors.currency = 'Currency is required';
        break;

      case 3: // Location & Legal
        if (!formData.location.trim()) newErrors.location = 'Location is required';
        if (!formData.jurisdiction) newErrors.jurisdiction = 'Jurisdiction is required';
        if (!formData.legalStructure.trim()) newErrors.legalStructure = 'Legal structure is required';
        break;

      case 4: // Documentation
        const allDocuments = [
          ...formData.ownershipProof,
          ...formData.valuationReports,
          ...formData.legalDocuments,
          ...uploadedDocuments
        ];
        if (allDocuments.length === 0) {
          newErrors.documents = 'At least one document must be uploaded';
        }
        break;

      case 5: // Verification Setup
        if (formData.preferredOracles.length === 0) {
          newErrors.preferredOracles = 'Please select at least one preferred oracle';
        }
        break;

      case 6: // Tokenization
        if (!formData.tokenSymbol.trim()) newErrors.tokenSymbol = 'Token symbol is required';
        if (formData.tokenSymbol.length < 2 || formData.tokenSymbol.length > 6) {
          newErrors.tokenSymbol = 'Token symbol must be 2-6 characters';
        }
        if (!formData.totalTokens.trim()) newErrors.totalTokens = 'Total tokens is required';
        if (parseFloat(formData.totalTokens) <= 0) newErrors.totalTokens = 'Total tokens must be greater than 0';
        if (!formData.tokenPrice.trim()) newErrors.tokenPrice = 'Token price is required';
        if (parseFloat(formData.tokenPrice) <= 0) newErrors.tokenPrice = 'Token price must be greater than 0';
        if (!formData.minimumInvestment.trim()) newErrors.minimumInvestment = 'Minimum investment is required';
        if (parseFloat(formData.minimumInvestment) <= 0) newErrors.minimumInvestment = 'Minimum investment must be greater than 0';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // File upload handler
  const handleFileUpload = async (files: File[], category: 'ownership' | 'valuation' | 'legal' | 'photos' | 'additional') => {
    if (files.length === 0) return;

    try {
      setErrors(prev => ({ ...prev, documents: '' })); // Clear previous errors
      console.log(`📁 [Asset] Uploading ${files.length} files for ${category}...`);
      
      const uploadedFiles = await uploadMultiple(files);
      const formattedDocuments = transformToDocumentFormat(uploadedFiles);
      
      // Add to uploaded documents
      setUploadedDocuments(prev => [...prev, ...formattedDocuments]);
      
      // Update form data based on category
      switch (category) {
        case 'ownership':
          setFormData(prev => ({ ...prev, ownershipProof: [...prev.ownershipProof, ...files] }));
          break;
        case 'valuation':
          setFormData(prev => ({ ...prev, valuationReports: [...prev.valuationReports, ...files] }));
          break;
        case 'legal':
          setFormData(prev => ({ ...prev, legalDocuments: [...prev.legalDocuments, ...files] }));
          break;
        case 'photos':
          setFormData(prev => ({ ...prev, photographs: [...prev.photographs, ...files] }));
          break;
        case 'additional':
          setFormData(prev => ({ ...prev, additionalDocuments: [...prev.additionalDocuments, ...files] }));
          break;
      }
      
      console.log(`✅ [Asset] Successfully uploaded ${uploadedFiles.length} files for ${category}`);
    } catch (error) {
      console.error(`❌ [Asset] Failed to upload files for ${category}:`, error);
      setErrors(prev => ({ ...prev, documents: `Failed to upload ${category} files` }));
    }
  };
  const handleQuickFill = () => {
    const quickData = generateQuickFillAssetData();
    
    setFormData(prev => ({
      ...prev,
      assetName: quickData.assetName,
      assetType: quickData.assetType,
      description: quickData.description,
      estimatedValue: quickData.estimatedValue,
      currency: quickData.currency,
      acquisitionCost: quickData.acquisitionCost || '',
      location: quickData.location,
      jurisdiction: quickData.jurisdiction,
      legalStructure: quickData.legalStructure,
      tokenSymbol: quickData.tokenSymbol,
      totalTokens: quickData.totalTokens,
      tokenPrice: quickData.tokenPrice,
      minimumInvestment: quickData.minimumInvestment
    }));
    
    // Clear any existing errors
    setErrors({});
    
    console.log('🎲 [Asset] Quick Fill applied:', quickData);
  };

  const steps = [
    { id: 1, title: 'Basic Information', icon: FileText },
    { id: 2, title: 'Financial Details', icon: DollarSign },
    { id: 3, title: 'Location & Legal', icon: MapPin },
    { id: 4, title: 'Documentation', icon: Upload },
    { id: 5, title: 'Verification Setup', icon: CheckCircle },
    { id: 6, title: 'Tokenization', icon: Calendar }
  ];

  useEffect(() => {
    // Load draft from localStorage if available
    const draft = localStorage.getItem('asset_submission_draft');
    if (draft) {
      try {
        const parsedDraft = JSON.parse(draft);
        setFormData(parsedDraft);
        setSavedDraft(true);
      } catch (error) {
        console.error('Failed to load draft:', error);
      }
    }
  }, []);

  const saveDraft = () => {
    localStorage.setItem('asset_submission_draft', JSON.stringify(formData));
    setSavedDraft(true);
    setTimeout(() => setSavedDraft(false), 2000);
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      saveDraft();
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    await requireWalletUnlock({
      title: 'Submit Asset for Verification',
      message: 'Please unlock your wallet to submit your asset to the Altheia Protocol for verification.',
      onSuccess: async () => {
        setIsSubmitting(true);
        setErrors({});
        
        try {
          console.log('🚀 [Asset] Starting asset submission flow...');
          
          // Prepare asset data for API (will be sent after blockchain confirmation)
          const assetData = {
            asset_name: formData.assetName,
            description: formData.description,
            total_value: formData.estimatedValue,
            expected_yield: "8.5", // Mock value - should come from form
            maturity_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 year from now
            location: formData.location,
            metadata: {
              assetType: formData.assetType,
              jurisdiction: formData.jurisdiction,
              legalStructure: formData.legalStructure,
              currency: formData.currency,
              acquisitionCost: formData.acquisitionCost,
              tokenSymbol: formData.tokenSymbol,
              totalTokens: formData.totalTokens,
              tokenPrice: formData.tokenPrice,
              minimumInvestment: formData.minimumInvestment,
              validationTimeframe: formData.validationTimeframe,
              preferredOracles: formData.preferredOracles
            },
            documents: uploadedDocuments.length > 0 ? uploadedDocuments : [
              {
                file_name: 'mock_document.pdf',
                file_type: 'legal',
                ipfs_hash: generateMockIPFSHash(),
                file_size: 1024000,
                mime_type: 'application/pdf'
              }
            ], // Use real uploaded documents or mock
            risk_factors: [
              `Market volatility in ${formData.assetType} sector`,
              'Regulatory changes in target jurisdiction',
              'Liquidity risks during economic downturns'
            ],
            collateral_description: `Secured asset with comprehensive legal backing and insurance coverage.`
          };
          
          // Generate mock IPFS hash for metadata
          const ipfsHash = generateMockIPFSHash();
          
          console.log('📋 [Asset] Prepared asset data:', { formData, assetData, ipfsHash });
          
          // Step 1: Submit to blockchain
          const result = await submitAsset(
            '0x0000000000000000000000000000000000000000', // tokenAddress placeholder
            formData.assetType,
            formData.jurisdiction,
            ipfsHash
          );
          
          if (result.success) {
            console.log('✅ [Asset] Contract transaction submitted, waiting for confirmation...');
            
            // Set pending transaction state (hash will be filled via useEffect)
            setPendingTx({
              assetData,
              step: 'contract'
            });
            
            // Note: API submission will happen automatically after blockchain confirmation
            
          } else {
            setErrors({ form: (result.error as any)?.message || 'Blockchain submission failed. Please try again.' });
            setIsSubmitting(false);
          }
        } catch (error) {
          console.error('❌ [Asset] Submission failed:', error);
          setErrors({ form: 'Submission failed. Please try again.' });
          setIsSubmitting(false);
        }
      }
    });
  };

  const updateFormData = (field: keyof AssetSubmissionData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asset Name *
              </label>
              <input
                type="text"
                value={formData.assetName}
                onChange={(e) => updateFormData('assetName', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Downtown Commercial Building"
              />
              {errors.assetName && (
                <p className="text-red-600 text-sm mt-1">{errors.assetName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asset Type *
              </label>
              <select
                value={formData.assetType}
                onChange={(e) => updateFormData('assetType', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="real_estate">Real Estate</option>
                <option value="commodity">Commodity</option>
                <option value="equipment">Equipment</option>
                <option value="infrastructure">Infrastructure</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => updateFormData('description', e.target.value)}
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Provide a detailed description of your asset..."
              />
              {errors.description && (
                <p className="text-red-600 text-sm mt-1">{errors.description}</p>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estimated Value *
                </label>
                <input
                  type="text"
                  value={formData.estimatedValue}
                  onChange={(e) => updateFormData('estimatedValue', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1000000"
                />
                {errors.estimatedValue && (
                  <p className="text-red-600 text-sm mt-1">{errors.estimatedValue}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Currency
                </label>
                <select
                  value={formData.currency}
                  onChange={(e) => updateFormData('currency', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="SGD">SGD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Acquisition Cost (Optional)
              </label>
              <input
                type="text"
                value={formData.acquisitionCost}
                onChange={(e) => updateFormData('acquisitionCost', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Original purchase price"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => updateFormData('location', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Full address or location description"
              />
              {errors.location && (
                <p className="text-red-600 text-sm mt-1">{errors.location}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jurisdiction *
                </label>
                <select
                  value={formData.jurisdiction}
                  onChange={(e) => updateFormData('jurisdiction', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select jurisdiction</option>
                  <option value="US">United States</option>
                  <option value="SG">Singapore</option>
                  <option value="EU">European Union</option>
                  <option value="UK">United Kingdom</option>
                </select>
                {errors.jurisdiction && (
                  <p className="text-red-600 text-sm mt-1">{errors.jurisdiction}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Legal Structure *
                </label>
                <select
                  value={formData.legalStructure}
                  onChange={(e) => updateFormData('legalStructure', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select structure</option>
                  <option value="llc">Limited Liability Company</option>
                  <option value="corporation">Corporation</option>
                  <option value="trust">Trust</option>
                  <option value="partnership">Partnership</option>
                  <option value="individual">Individual Ownership</option>
                </select>
                {errors.legalStructure && (
                  <p className="text-red-600 text-sm mt-1">{errors.legalStructure}</p>
                )}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Document upload functionality would go here</p>
              <p className="text-sm text-gray-500">
                Required: Ownership proof, valuation reports, legal documents, photographs
              </p>
              {errors.ownershipProof && (
                <p className="text-red-600 text-sm mt-2">{errors.ownershipProof}</p>
              )}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Oracles *
              </label>
              <div className="space-y-2">
                {['Oracle A', 'Oracle B', 'Oracle C'].map(oracle => (
                  <label key={oracle} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.preferredOracles.includes(oracle)}
                      onChange={(e) => {
                        const newOracles = e.target.checked
                          ? [...formData.preferredOracles, oracle]
                          : formData.preferredOracles.filter(o => o !== oracle);
                        updateFormData('preferredOracles', newOracles);
                      }}
                      className="mr-2"
                    />
                    <span>{oracle}</span>
                  </label>
                ))}
              </div>
              {errors.preferredOracles && (
                <p className="text-red-600 text-sm mt-1">{errors.preferredOracles}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Validation Timeframe
              </label>
              <select
                value={formData.validationTimeframe}
                onChange={(e) => updateFormData('validationTimeframe', e.target.value as 'standard' | 'expedited')}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="standard">Standard (5-10 business days)</option>
                <option value="expedited">Expedited (2-3 business days) - Additional fee</option>
              </select>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Token Symbol *
                </label>
                <input
                  type="text"
                  value={formData.tokenSymbol}
                  onChange={(e) => updateFormData('tokenSymbol', e.target.value.toUpperCase())}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., DCOB"
                  maxLength={10}
                />
                {errors.tokenSymbol && (
                  <p className="text-red-600 text-sm mt-1">{errors.tokenSymbol}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Tokens *
                </label>
                <input
                  type="text"
                  value={formData.totalTokens}
                  onChange={(e) => updateFormData('totalTokens', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1000000"
                />
                {errors.totalTokens && (
                  <p className="text-red-600 text-sm mt-1">{errors.totalTokens}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Token Price *
                </label>
                <input
                  type="text"
                  value={formData.tokenPrice}
                  onChange={(e) => updateFormData('tokenPrice', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1.00"
                />
                {errors.tokenPrice && (
                  <p className="text-red-600 text-sm mt-1">{errors.tokenPrice}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Investment
                </label>
                <input
                  type="text"
                  value={formData.minimumInvestment}
                  onChange={(e) => updateFormData('minimumInvestment', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1000"
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="py-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Submit Asset for Verification
            </h1>
            <p className="text-lg text-gray-600">
              Step {currentStep} of {steps.length}: {steps[currentStep - 1]?.title}
            </p>
            
            {/* Quick Fill Button */}
            <div className="mt-4">
              <Button
                onClick={handleQuickFill}
                variant="outline"
                className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <Zap className="h-4 w-4" />
                <span>Quick Fill with Demo Data</span>
              </Button>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => {
                const StepIcon = step.icon;
                const isActive = step.id === currentStep;
                const isCompleted = step.id < currentStep;
                
                return (
                  <div
                    key={step.id}
                    className={`flex flex-col items-center ${
                      index < steps.length - 1 ? 'flex-1' : ''
                    }`}
                  >
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full ${
                        isCompleted
                          ? 'bg-green-600 text-white'
                          : isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <StepIcon className="h-5 w-5" />
                      )}
                    </div>
                    <span className={`text-xs mt-2 text-center ${
                      isActive ? 'text-blue-600 font-semibold' : 'text-gray-600'
                    }`}>
                      {step.title}
                    </span>
                    {index < steps.length - 1 && (
                      <div className={`h-0.5 w-full mt-5 ${
                        isCompleted ? 'bg-green-600' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form Content */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{steps[currentStep - 1]?.title}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={saveDraft}
                  className="flex items-center space-x-1"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Draft</span>
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderStepContent()}
              
              {errors.form && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <span className="text-red-800">{errors.form}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => navigate('/issuer/dashboard')}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Cancel</span>
            </Button>

            <div className="flex items-center space-x-4">
              {savedDraft && (
                <span className="text-green-600 text-sm flex items-center space-x-1">
                  <CheckCircle className="h-4 w-4" />
                  <span>Draft saved</span>
                </span>
              )}
              
              {currentStep > 1 && (
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous</span>
                </Button>
              )}

              {currentStep < steps.length ? (
                <Button
                  onClick={handleNext}
                  className="flex items-center space-x-2"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center space-x-2 bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Asset</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Transaction Confirmation Toast */}
      {pendingTx && (
        <TransactionConfirmation
          txHash={pendingTx.hash}
          status={!pendingTx.hash ? 'pending' : isConfirmed ? 'success' : 'pending'}
          title="Asset Submission"
          description={!pendingTx.hash ? "Submitting asset to blockchain..." : isConfirmed ? "Asset submitted successfully!" : "Waiting for blockchain confirmation..."}
          onClose={() => {
            if (isConfirmed) {
              setPendingTx(null);
            }
          }}
          autoClose={isConfirmed}
          autoCloseDelay={3000}
        />
      )}

      <WalletLockModal
        isOpen={isModalOpen}
        onClose={closeModal}
        {...modalOptions}
      />
    </Layout>
  );
};
