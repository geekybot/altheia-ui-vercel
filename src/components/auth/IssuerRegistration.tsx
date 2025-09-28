import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building, CheckCircle, AlertCircle, FileText, ExternalLink, Zap } from 'lucide-react';
import { faker } from '@faker-js/faker';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { useAltheiaIssuer } from '../../hooks/contracts/useAltheiaIssuer';
import { useWalletLockPrompt } from '../../hooks/useWalletLockPrompt';
import { ModernFileUpload } from '../ui/ModernFileUpload';
import { useAppStore } from '../../store';
import { PlatformRestrictions } from '../shared/PlatformRestrictions';

interface IssuerRegistrationProps {
  onRegistrationComplete: () => void;
  onCancel: () => void;
}

interface RegistrationFormData {
  businessName: string;
  jurisdiction: string;
  businessType: string;
  regulatoryLicense: string;
  website: string;
  description: string;
  uploadedDocuments: Array<{
    id: string;
    fileName: string;
    ipfsHash: string;
    fileSize: number;
    category: 'kyc' | 'legal' | 'audit' | 'other';
  }>;
}

import { 
  SUPPORTED_JURISDICTION,
  JURISDICTION_CONFIG 
} from '../../constants/jurisdiction';

// Only US jurisdiction is supported
const jurisdictions = [SUPPORTED_JURISDICTION];

const businessTypes = [
  'Real Estate Investment Trust (REIT)',
  'Bond Issuer - Corporate',
  'Bond Issuer - Municipal',
  'Bond Issuer - Government Agency',
  'Asset Management Company (REITs/Bonds)',
  'Private REIT Sponsor',
  'Fixed Income Fund',
  'Real Estate Development Company',
  'Infrastructure Bond Issuer',
  'Other (REIT/Bond Related)'
];

export const IssuerRegistration: React.FC<IssuerRegistrationProps> = ({
  onRegistrationComplete,
  onCancel
}) => {
  const [formData, setFormData] = useState<RegistrationFormData>({
    businessName: '',
    jurisdiction: SUPPORTED_JURISDICTION, // Default to US
    businessType: '',
    regulatoryLicense: '',
    website: '',
    description: '',
    uploadedDocuments: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  
  // Enhanced state for better UX feedback
  const [submitStatus, setSubmitStatus] = useState<{
    blockchain: 'pending' | 'success' | 'error' | null;
    api: 'pending' | 'success' | 'error' | null;
    message: string;
  }>({
    blockchain: null,
    api: null,
    message: ''
  });

  const { registerAsIssuer, isPending, isConfirmed, error } = useAltheiaIssuer();
  const { requireWalletUnlock } = useWalletLockPrompt();

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.businessName.trim()) newErrors.businessName = 'Business name is required';
        if (!formData.jurisdiction) newErrors.jurisdiction = 'Jurisdiction is required';
        if (!formData.businessType) newErrors.businessType = 'Business type is required';
        break;
      case 2:
        if (!formData.regulatoryLicense.trim()) newErrors.regulatoryLicense = 'Regulatory license is required';
        if (!formData.website.trim()) newErrors.website = 'Website is required';
        if (!formData.description.trim()) newErrors.description = 'Business description is required';
        break;
      case 3:
        if (formData.uploadedDocuments.length === 0) newErrors.documents = 'At least one verification document is required';
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleDocumentsChange = (uploadedFiles: any[]) => {
    const documents = uploadedFiles.map(file => ({
      id: file.id,
      fileName: file.fileName,
      ipfsHash: file.ipfsHash,
      fileSize: file.fileSize,
      category: file.category
    }));
    
    setFormData(prev => ({
      ...prev,
      uploadedDocuments: documents
    }));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    const canProceed = await requireWalletUnlock({
      title: "Register as Issuer",
      message: "Please connect your wallet to register as an issuer on the Altheia protocol."
    });

    if (!canProceed) return;

    setIsSubmitting(true);
    setSubmitStatus({ blockchain: 'pending', api: null, message: 'Starting blockchain registration...' });

    try {
      // Step 1: Register with blockchain first
      await registerAsIssuer(formData.jurisdiction);
      setSubmitStatus({ blockchain: 'success', api: 'pending', message: 'Blockchain registration successful! Submitting to API...' });
      
      // Step 2: Submit to API with full registration data including IPFS documents
      const registrationData = {
        business_name: formData.businessName,
        jurisdiction: formData.jurisdiction,
        business_type: formData.businessType,
        regulatory_license: formData.regulatoryLicense,
        website: formData.website,
        description: formData.description,
        documents: formData.uploadedDocuments.map(doc => ({
          file_name: doc.fileName,
          file_type: doc.fileName.split('.').pop() || '',
          ipfs_hash: doc.ipfsHash,
          file_size: doc.fileSize,
          mime_type: `application/${doc.fileName.split('.').pop() || 'octet-stream'}`,
          category: doc.category
        }))
      };

      // Direct API call
      const { walletAddress } = useAppStore.getState();
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/issuers/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Wallet-Address': walletAddress || ''
        },
        body: JSON.stringify(registrationData)
      });

      if (!response.ok) {
        throw new Error(`API registration failed: ${response.statusText}`);
      }

      const result = await response.json();
      setSubmitStatus({ 
        blockchain: 'success', 
        api: 'success', 
        message: `Registration complete! ${formData.uploadedDocuments.length} documents uploaded to IPFS and submitted for verification.` 
      });
      
      console.log('Issuer registration completed successfully:', result);
      
    } catch (error) {
      console.error('Registration failed:', error);
      
      // Determine if it's a blockchain or API error
      if (submitStatus.blockchain === 'success') {
        setSubmitStatus({ 
          blockchain: 'success', 
          api: 'error', 
          message: 'Blockchain registration succeeded, but API submission failed. Please contact team@altheia.xyz with your uploaded document details.' 
        });
      } else {
        setSubmitStatus({ 
          blockchain: 'error', 
          api: null, 
          message: `Registration failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle successful registration
  React.useEffect(() => {
    if (isConfirmed) {
      onRegistrationComplete();
    }
  }, [isConfirmed, onRegistrationComplete]);

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <PlatformRestrictions />
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Business Name *
              </label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter your business name"
              />
              {errors.businessName && (
                <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jurisdiction *
              </label>
              <select
                value={formData.jurisdiction}
                onChange={(e) => setFormData(prev => ({ ...prev, jurisdiction: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select jurisdiction</option>
                {jurisdictions.map(jurisdiction => (
                  <option key={jurisdiction} value={jurisdiction}>
                    {jurisdiction}
                  </option>
                ))}
              </select>
              {errors.jurisdiction && (
                <p className="text-red-500 text-sm mt-1">{errors.jurisdiction}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Business Type *
              </label>
              <select
                value={formData.businessType}
                onChange={(e) => setFormData(prev => ({ ...prev, businessType: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select business type</option>
                {businessTypes.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.businessType && (
                <p className="text-red-500 text-sm mt-1">{errors.businessType}</p>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Regulatory Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Regulatory License/Registration Number *
              </label>
              <input
                type="text"
                value={formData.regulatoryLicense}
                onChange={(e) => setFormData(prev => ({ ...prev, regulatoryLicense: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter license or registration number"
              />
              {errors.regulatoryLicense && (
                <p className="text-red-500 text-sm mt-1">{errors.regulatoryLicense}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Website *
              </label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="https://example.com"
              />
              {errors.website && (
                <p className="text-red-500 text-sm mt-1">{errors.website}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Business Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Describe your business and the types of assets you plan to issue"
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">{errors.description}</p>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Documents</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Verification Documents *
              </label>
              <p className="text-sm text-gray-600 mb-4">
                Please upload relevant documents such as business registration, regulatory licenses, 
                audited financial statements, or other verification materials. All files will be securely stored on IPFS.
              </p>
              
              <ModernFileUpload
                maxFiles={5}
                onFilesChange={handleDocumentsChange}
                allowedTypes={['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg']}
                maxFileSize={10}
                categories={[
                  { value: 'kyc', label: 'KYC Documents' },
                  { value: 'legal', label: 'Legal Documents' },
                  { value: 'audit', label: 'Financial Documents' },
                  { value: 'other', label: 'Other' }
                ]}
                className="mb-4"
              />

              {errors.documents && (
                <p className="text-red-500 text-sm mt-1">{errors.documents}</p>
              )}

              {/* Enhanced Upload Summary */}
              {formData.uploadedDocuments.length > 0 && (
                <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                    <h4 className="font-medium text-green-900">
                      Documents Successfully Uploaded to IPFS
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {formData.uploadedDocuments.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <FileText className="h-4 w-4 text-green-600" />
                          <span className="text-green-800">{doc.fileName}</span>
                          <span className="text-green-600 text-xs">({doc.category})</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-green-700 font-mono text-xs">
                            {doc.ipfsHash.substring(0, 12)}...
                          </span>
                          <ExternalLink className="h-3 w-3 text-green-600" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 text-xs text-green-700">
                    All files are permanently stored on IPFS and ready for verification.
                  </div>
                </div>
              )}
            </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Quick fill function for demo/testing
  const handleQuickFill = () => {
    setFormData({
      businessName: faker.helpers.arrayElement([
        'American REIT Holdings LLC',
        'US Municipal Bond Trust',
        'Metropolitan Property REIT',
        'Federal Infrastructure Bonds Inc.',
        'National Real Estate Fund',
        'Corporate Bond Solutions LLC'
      ]),
      jurisdiction: SUPPORTED_JURISDICTION, // Always US
      businessType: faker.helpers.arrayElement(businessTypes),
      regulatoryLicense: faker.string.alphanumeric(12).toUpperCase(),
      website: faker.internet.url(),
      description: faker.helpers.arrayElement([
        'A publicly-traded REIT focused on commercial real estate investments across the United States, specializing in office buildings, retail centers, and industrial properties with a commitment to ESG principles.',
        'A leading corporate bond issuer providing fixed-income investment opportunities to institutional and retail investors, with a focus on investment-grade securities and transparent risk management.',
        'A municipal bond authority dedicated to financing essential infrastructure projects including transportation, utilities, and public facilities to support community development.',
        'A private REIT sponsor specializing in high-quality residential and commercial properties, offering investors access to professionally managed real estate portfolios.',
        'A government agency bond issuer focused on housing finance and community development, providing stable returns while supporting affordable housing initiatives.'
      ]),
      uploadedDocuments: [
        {
          id: faker.string.uuid(),
          fileName: `business_license_${faker.string.alphanumeric(6)}.pdf`,
          ipfsHash: `Qm${faker.string.alphanumeric(44)}`,
          fileSize: faker.number.int({ min: 1024, max: 5120 }),
          category: 'legal' as const
        },
        {
          id: faker.string.uuid(),
          fileName: `kyc_verification_${faker.string.alphanumeric(6)}.pdf`, 
          ipfsHash: `Qm${faker.string.alphanumeric(44)}`,
          fileSize: faker.number.int({ min: 512, max: 2048 }),
          category: 'kyc' as const
        },
        {
          id: faker.string.uuid(),
          fileName: `audit_report_${faker.date.recent().getFullYear()}.pdf`,
          ipfsHash: `Qm${faker.string.alphanumeric(44)}`,
          fileSize: faker.number.int({ min: 2048, max: 8192 }),
          category: 'audit' as const
        }
      ]
    });
    
    // Clear any existing errors
    setErrors({});
    
    // Advance to final step to show the filled form
    setCurrentStep(3);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="p-6">
        <div className="flex items-center mb-6">
          <Building className="h-8 w-8 text-primary-600 mr-3" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Register as Issuer</h2>
            <p className="text-gray-600">
              Join the Altheia protocol as a verified asset issuer
            </p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step <= currentStep
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {step < currentStep ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  step
                )}
              </div>
              {step < 3 && (
                <div
                  className={`w-16 h-1 mx-2 ${
                    step < currentStep ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        {renderStepContent()}

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-700">
                Registration failed: {error.message}
              </p>
            </div>
          </div>
        )}

        {/* Enhanced Submit Status Feedback */}
        {submitStatus.message && (
          <div className={`mt-4 p-4 rounded-md border ${
            submitStatus.blockchain === 'error' || submitStatus.api === 'error' 
              ? 'bg-red-50 border-red-200' 
              : submitStatus.blockchain === 'success' && submitStatus.api === 'success'
              ? 'bg-green-50 border-green-200'
              : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-start space-x-3">
              <div className="flex space-x-2">
                {/* Blockchain Status */}
                <div className="flex items-center space-x-1">
                  {submitStatus.blockchain === 'pending' && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  )}
                  {submitStatus.blockchain === 'success' && (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  )}
                  {submitStatus.blockchain === 'error' && (
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="text-xs text-gray-600">Blockchain</span>
                </div>

                {/* API Status */}
                {submitStatus.api && (
                  <div className="flex items-center space-x-1">
                    {submitStatus.api === 'pending' && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    )}
                    {submitStatus.api === 'success' && (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    )}
                    {submitStatus.api === 'error' && (
                      <AlertCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-xs text-gray-600">API</span>
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <p className={`text-sm font-medium ${
                  submitStatus.blockchain === 'error' || submitStatus.api === 'error' 
                    ? 'text-red-800' 
                    : submitStatus.blockchain === 'success' && submitStatus.api === 'success'
                    ? 'text-green-800'
                    : 'text-blue-800'
                }`}>
                  {submitStatus.message}
                </p>

                {/* Document Summary on Success */}
                {submitStatus.blockchain === 'success' && submitStatus.api === 'success' && formData.uploadedDocuments.length > 0 && (
                  <div className="mt-2 text-xs text-green-700">
                    Documents uploaded: {formData.uploadedDocuments.map(doc => doc.fileName).join(', ')}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <div>
            {currentStep > 1 && (
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={isSubmitting}
              >
                Previous
              </Button>
            )}
          </div>

          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            
            {currentStep < 3 ? (
              <Button
                onClick={handleNext}
                disabled={isSubmitting}
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || isPending}
                className="flex items-center space-x-2"
              >
                {(isSubmitting || isPending) ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Submit Registration</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Floating Action Button for Quick Fill */}
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            onClick={handleQuickFill}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 rounded-full px-4 py-3"
            title="Quick Fill Demo Data - Populate form with sample data for testing"
            disabled={isSubmitting}
          >
            <Zap className="h-5 w-5" />
            <span className="font-medium">Quick Fill</span>
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};
