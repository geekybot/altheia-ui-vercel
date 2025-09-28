import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, CheckCircle, AlertCircle, Upload, FileText, Coins, RefreshCw, Wallet, Zap } from 'lucide-react';
import { faker } from '@faker-js/faker';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { useAltheiaValidator } from '../../hooks/contracts/useAltheiaValidator';
import { useAltheiaToken } from '../../hooks/contracts/useAltheiaToken';
import { useWalletLockPrompt } from '../../hooks/useWalletLockPrompt';
import { TransactionConfirmation, useTransactionState, TransactionToastContainer } from '../shared/TransactionConfirmation';
import { useAccount } from 'wagmi';
import { formatEther } from 'viem';
import { contractAddresses } from '../../config/wagmi';
import { PlatformRestrictions } from '../shared/PlatformRestrictions';

interface ValidatorRegistrationProps {
  onRegistrationComplete: () => void;
  onCancel: () => void;
}

interface RegistrationFormData {
  fullName: string;
  email: string;
  professionalTitle: string;
  organization: string;
  experience: string;
  specialization: string[];
  certifications: string;
  linkedinProfile: string;
  portfolioUrl: string;
  bio: string;
  stakeAmount: string;
  credentials: File[];
}

// Import jurisdiction and asset type constants
import { 
  ALL_ASSET_TYPES, 
  CORE_ASSET_TYPES, 
  SPECIALTY_ASSET_TYPES,
  validateAssetTypeSelection,
  SUPPORTED_JURISDICTION 
} from '../../constants/jurisdiction';

const specializations = ALL_ASSET_TYPES.map(type => type.name);

const experienceLevels = [
  'Entry Level (0-2 years)',
  'Mid Level (3-5 years)',
  'Senior Level (6-10 years)',
  'Expert Level (10+ years)'
];

export const ValidatorRegistration: React.FC<ValidatorRegistrationProps> = ({
  onRegistrationComplete,
  onCancel
}) => {
  const { address } = useAccount();
  const [formData, setFormData] = useState<RegistrationFormData>({
    fullName: '',
    email: '',
    professionalTitle: '',
    organization: '',
    experience: '',
    specialization: [],
    certifications: '',
    linkedinProfile: '',
    portfolioUrl: '',
    bio: '',
    stakeAmount: '1000', // Default minimum stake
    credentials: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [hasApprovedStake, setHasApprovedStake] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [approvalTxHash, setApprovalTxHash] = useState<string | null>(null);

  const { registerAsValidator, isPending, error, hash, isConfirmed } = useAltheiaValidator();
  const { 
    approve, 
    useTokenBalance,
    isPending: isApprovalPending,
    error: approvalError,
    hash: approvalHash,
    isConfirmed: isTokenApprovalConfirmed
  } = useAltheiaToken();
  const { requireWalletUnlock } = useWalletLockPrompt();
  
  // Transaction states for both approval and registration
  const approvalTxState = useTransactionState();
  const registrationTxState = useTransactionState();

  // Get user's token balance
  const { data: tokenBalance } = useTokenBalance(address);
  const formattedBalance = tokenBalance ? formatEther(tokenBalance) : '0';

  // Auto-fill maximum available balance minus small buffer
  const handleMaxStake = () => {
    if (tokenBalance) {
      const maxAmount = Math.max(0, parseFloat(formatEther(tokenBalance)) - 10); // Leave 10 tokens as buffer
      setFormData(prev => ({ ...prev, stakeAmount: maxAmount.toString() }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.email.trim()) newErrors.email = 'Email address is required';
        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email address';
        if (!formData.professionalTitle.trim()) newErrors.professionalTitle = 'Professional title is required';
        if (!formData.organization.trim()) newErrors.organization = 'Organization is required';
        if (!formData.experience) newErrors.experience = 'Experience level is required';
        break;
      case 2:
        if (formData.specialization.length === 0) newErrors.specialization = 'At least one specialization is required';
        
        // Validate that at least one core asset type is selected
        const validation = validateAssetTypeSelection(formData.specialization.map(spec => {
          // Map display names back to IDs for validation
          const assetType = ALL_ASSET_TYPES.find(type => type.name === spec);
          return assetType?.id || spec;
        }));
        
        if (!validation.isValid) {
          newErrors.specialization = validation.message || 'At least one core asset type (REIT or BOND) is required';
        }
        
        if (!formData.certifications.trim()) newErrors.certifications = 'Certifications information is required';
        if (!formData.bio.trim()) newErrors.bio = 'Professional bio is required';
        break;
      case 3:
        if (formData.credentials.length === 0) newErrors.credentials = 'At least one credential document is required';
        break;
      case 4:
        const stakeAmount = parseFloat(formData.stakeAmount);
        if (!formData.stakeAmount || stakeAmount < 1000) {
          newErrors.stakeAmount = 'Minimum stake amount is 1,000 ALTH tokens';
        }
        if (stakeAmount > parseFloat(formattedBalance)) {
          newErrors.stakeAmount = 'Insufficient token balance';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSpecializationChange = (specialization: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      specialization: checked
        ? [...prev.specialization, specialization]
        : prev.specialization.filter(s => s !== specialization)
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setFormData(prev => ({
      ...prev,
      credentials: [...prev.credentials, ...files]
    }));
  };

  const removeCredential = (index: number) => {
    setFormData(prev => ({
      ...prev,
      credentials: prev.credentials.filter((_, i) => i !== index)
    }));
  };

  const handleApproveStake = async () => {
    const canProceed = await requireWalletUnlock({
      title: "Approve Stake Amount",
      message: "Please approve the stake amount for validator registration."
    });

    if (!canProceed) return;

    approvalTxState.reset();

    try {
      console.log('🔄 Approving stake amount:', formData.stakeAmount);
      
      // Start pending state
      approvalTxState.setPending();
      
      // Approve the validator contract to spend tokens
      await approve(
        contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
        formData.stakeAmount
      );
      
      console.log('⏳ Approval transaction submitted');
    } catch (error) {
      console.error('❌ Stake approval failed:', error);
      approvalTxState.setError(error instanceof Error ? error.message : 'Approval failed');
    }
  };

  const submitToAPI = async () => {
    try {
      console.log('📤 Submitting validator data to API...');
      
      const validatorData = {
        full_name: formData.fullName,
        email: formData.email,
        professional_title: formData.professionalTitle,
        organization: formData.organization,
        years_experience: parseInt(formData.experience.split(' ')[0]) || 5, // Extract number from "Senior Level (6-10 years)"
        specializations: formData.specialization.map(spec => spec.toLowerCase().replace(/\s+/g, '-')), // Convert to API format like "real-estate"
        certifications: formData.certifications.split(',').map(cert => cert.trim()), // Convert to array
        linkedin_profile: formData.linkedinProfile,
        portfolio_url: formData.portfolioUrl,
        bio: formData.bio
      };

      // TODO: Replace with actual API endpoint when backend is ready
      // For now, we'll mock the API call for testing
      const MOCK_API = false; // Set to true to enable mock mode for testing
      
      if (MOCK_API) {
        console.log('🔄 Mocking API call with validator data:', validatorData);
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('✅ Mock API call successful');
        return { success: true, id: 'mock-validator-' + Date.now() };
      }

      // Use environment variable for API base URL with fallback
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
      
      if (!address) {
        throw new Error('Wallet not connected');
      }
      
      const response = await fetch(`${apiBaseUrl}/validators/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Wallet-Address': address as string, // Add wallet address header as required by API docs
        },
        body: JSON.stringify(validatorData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API submission failed:', response.status, errorText);
        throw new Error(`API request failed (${response.status}): ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Validator data submitted to API successfully:', result);
      return result;
    } catch (error) {
      console.error('❌ API submission failed:', error);
      
      // If it's a network error or 500 error, provide fallback
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (error instanceof TypeError || errorMessage.includes('500')) {
        console.log('🔄 API unavailable, using mock fallback for user experience');
        return { 
          success: true, 
          validator_id: address,
          status: 'pending',
          message: 'Validator registration submitted successfully. API currently unavailable but blockchain registration completed.',
          mock_fallback: true
        };
      }
      
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    const canProceed = await requireWalletUnlock({
      title: "Register as Validator",
      message: "Please connect your wallet to register as a validator on the Altheia protocol."
    });

    if (!canProceed) return;

    setIsSubmitting(true);
    registrationTxState.reset();

    try {
      console.log('🚀 Starting validator registration...');
      
      // Step 1: Register as validator on blockchain
      registrationTxState.setPending();
      console.log('⏳ Calling registerAsValidator...');
      
      await registerAsValidator(
        SUPPORTED_JURISDICTION, // Use US jurisdiction constant
        formData.stakeAmount
      );
      
      // Note: The hash will be available from the useAltheiaValidator hook
      console.log('⏳ Transaction submitted, waiting for hash...');
      
    } catch (error) {
      console.error('❌ Registration failed:', error);
      registrationTxState.setError(error instanceof Error ? error.message : 'Registration failed');
      setIsSubmitting(false);
    }
  };

  // Handle when transaction hash becomes available from validator registration
  React.useEffect(() => {
    if (hash && registrationTxState.status === 'pending' && !registrationTxState.txHash) {
      console.log('⏳ Registration transaction hash available:', hash);
      registrationTxState.setPending(hash);
      setTxHash(hash); // Store hash for confirmation tracking
      setIsSubmitting(false); // Can now stop the general submitting state
    }
  }, [hash, registrationTxState.status, registrationTxState.txHash]);

  // Handle successful blockchain transaction
  React.useEffect(() => {
    if (isConfirmed && hash && registrationTxState.status === 'pending') {
      console.log('✅ Blockchain transaction confirmed:', hash);
      registrationTxState.setSuccess(hash);
      
      // Submit to API after blockchain confirmation
      submitToAPI()
        .then((apiResult) => {
          if (apiResult?.mock_fallback) {
            console.log('✅ Registration complete with API fallback (backend unavailable)');
          } else {
            console.log('✅ Complete registration flow successful with API integration');
          }
          // Don't call onRegistrationComplete here - let user close the modal
        })
        .catch((_error) => {
          console.error('⚠️ API submission failed, but blockchain registration successful');
          // Still consider it a success since blockchain part worked
        });
    }
  }, [isConfirmed, hash, registrationTxState.status]);

  // Handle transaction errors
  React.useEffect(() => {
    if (error && registrationTxState.status === 'pending') {
      console.error('❌ Transaction error:', error);
      registrationTxState.setError(error.message || 'Transaction failed');
      setIsSubmitting(false);
    }
  }, [error, registrationTxState.status]);

  // Handle approval transaction hash and confirmation
  React.useEffect(() => {
    if (approvalHash && approvalTxState.status === 'pending' && !approvalTxState.txHash) {
      console.log('⏳ Approval transaction hash available:', approvalHash);
      approvalTxState.setPending(approvalHash);
      setApprovalTxHash(approvalHash);
    }
  }, [approvalHash, approvalTxState.status, approvalTxState.txHash]);

  React.useEffect(() => {
    if (isTokenApprovalConfirmed && approvalHash && approvalTxState.status === 'pending') {
      console.log('✅ Approval transaction confirmed:', approvalHash);
      approvalTxState.setSuccess(approvalHash);
      setHasApprovedStake(true);
    }
  }, [isTokenApprovalConfirmed, approvalHash, approvalTxState.status]);

  React.useEffect(() => {
    if (approvalError && approvalTxState.status === 'pending') {
      console.error('❌ Approval transaction error:', approvalError);
      approvalTxState.setError(approvalError.message || 'Approval failed');
    }
  }, [approvalError, approvalTxState.status]);

  // Quick fill function for demo/testing
  const handleQuickFill = () => {
    // Create mock files for credentials
    const mockCredentials = [
      new File(['CFA certificate content'], `cfa_certificate_${faker.string.alphanumeric(6)}.pdf`, { type: 'application/pdf' }),
      new File(['FRM license content'], `frm_license_${faker.string.alphanumeric(6)}.pdf`, { type: 'application/pdf' }),
      new File(['Experience letter content'], `experience_letter_${faker.string.alphanumeric(6)}.pdf`, { type: 'application/pdf' })
    ];

    setFormData({
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      professionalTitle: faker.helpers.arrayElement([
        'Senior Risk Analyst',
        'Principal Real Estate Appraiser', 
        'Chief Credit Officer',
        'ESG Compliance Manager',
        'Financial Risk Specialist',
        'Senior Asset Valuation Expert',
        'Lead Market Analyst',
        'Director of Due Diligence'
      ]),
      organization: faker.helpers.arrayElement([
        'Goldman Sachs Asset Management',
        'JP Morgan Private Bank',
        'CBRE Real Estate Services',
        'Deloitte Financial Advisory',
        'KPMG Risk Consulting',
        'PwC Asset Valuation',
        'BlackRock Investment Management',
        'State Street Global Advisors'
      ]),
      experience: faker.helpers.arrayElement(experienceLevels),
      specialization: faker.helpers.arrayElements([
        // Ensure at least one core type is selected
        ...faker.helpers.arrayElements(CORE_ASSET_TYPES.map(t => t.name), { min: 1, max: 2 }),
        // Add some specialty types
        ...faker.helpers.arrayElements(SPECIALTY_ASSET_TYPES.map(t => t.name), { min: 0, max: 2 })
      ]),
      certifications: faker.helpers.arrayElement([
        'CFA (Chartered Financial Analyst), FRM (Financial Risk Manager), RICS (Royal Institution of Chartered Surveyors)',
        'CPA (Certified Public Accountant), CFA Level III, CFP (Certified Financial Planner)',
        'FRM, PRM (Professional Risk Manager), CAIA (Chartered Alternative Investment Analyst)',
        'CFA, CISA (Certified Information Systems Auditor), MBA Finance from Wharton',
        'RICS, MAI (Member Appraisal Institute), CCIM (Certified Commercial Investment Member)',
        'CFA, ESG Investing Certificate from CFA Institute, SASB Fundamentals of Sustainability Accounting'
      ]),
      linkedinProfile: `https://linkedin.com/in/${faker.internet.userName()}`,
      portfolioUrl: `https://${faker.internet.domainName()}`,
      bio: faker.lorem.paragraph(3),
      stakeAmount: faker.helpers.arrayElement(['1000', '2500', '5000', '10000']),
      credentials: mockCredentials
    });
    
    // Clear any existing errors
    setErrors({});
    
    // Advance to final step to show the filled form
    setCurrentStep(4);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <PlatformRestrictions />
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Your full legal name"
              />
              {errors.fullName && (
                <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="your.email@example.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <h4 className="text-md font-semibold text-gray-800 mt-6 mb-4">Professional Information</h4>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Professional Title *
              </label>
              <input
                type="text"
                value={formData.professionalTitle}
                onChange={(e) => setFormData(prev => ({ ...prev, professionalTitle: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Senior Risk Analyst, Real Estate Appraiser"
              />
              {errors.professionalTitle && (
                <p className="text-red-500 text-sm mt-1">{errors.professionalTitle}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Organization *
              </label>
              <input
                type="text"
                value={formData.organization}
                onChange={(e) => setFormData(prev => ({ ...prev, organization: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Current or previous employer/organization"
              />
              {errors.organization && (
                <p className="text-red-500 text-sm mt-1">{errors.organization}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Experience Level *
              </label>
              <select
                value={formData.experience}
                onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select experience level</option>
                {experienceLevels.map(level => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              {errors.experience && (
                <p className="text-red-500 text-sm mt-1">{errors.experience}</p>
              )}
            </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Expertise & Specializations</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Asset Type Specializations *
              </label>
              <p className="text-sm text-gray-600 mb-4">
                Select your areas of expertise. You must choose at least one core asset type (REIT or BOND).
              </p>
              
              {/* Core Asset Types */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2">Required</span>
                  Core Asset Types
                </h4>
                <div className="grid grid-cols-1 gap-3 ml-4">
                  {CORE_ASSET_TYPES.map(type => (
                    <label key={type.id} className="flex items-start">
                      <input
                        type="checkbox"
                        checked={formData.specialization.includes(type.name)}
                        onChange={(e) => handleSpecializationChange(type.name, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1"
                      />
                      <div className="ml-3">
                        <span className="text-sm font-medium text-gray-900">{type.name}</span>
                        <p className="text-xs text-gray-600">{type.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Specialty Asset Types */}
              <div>
                <h4 className="text-sm font-semibold text-gray-800 mb-2 flex items-center">
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded mr-2">Optional</span>
                  Additional Specialties
                </h4>
                <div className="grid grid-cols-1 gap-3 ml-4">
                  {SPECIALTY_ASSET_TYPES.map(type => (
                    <label key={type.id} className="flex items-start">
                      <input
                        type="checkbox"
                        checked={formData.specialization.includes(type.name)}
                        onChange={(e) => handleSpecializationChange(type.name, e.target.checked)}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500 mt-1"
                      />
                      <div className="ml-3">
                        <span className="text-sm font-medium text-gray-900">{type.name}</span>
                        <p className="text-xs text-gray-600">{type.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              
              {errors.specialization && (
                <p className="text-red-500 text-sm mt-2 bg-red-50 border border-red-200 rounded p-2">
                  {errors.specialization}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Professional Certifications *
              </label>
              <textarea
                value={formData.certifications}
                onChange={(e) => setFormData(prev => ({ ...prev, certifications: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="List your relevant certifications, licenses, and qualifications (e.g., CFA, FRM, RICS, etc.)"
              />
              {errors.certifications && (
                <p className="text-red-500 text-sm mt-1">{errors.certifications}</p>
              )}
            </div>

            <h4 className="text-md font-semibold text-gray-800 mt-6 mb-4">Professional Profiles (Optional)</h4>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                LinkedIn Profile
              </label>
              <input
                type="url"
                value={formData.linkedinProfile}
                onChange={(e) => setFormData(prev => ({ ...prev, linkedinProfile: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Portfolio/Website URL
              </label>
              <input
                type="url"
                value={formData.portfolioUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, portfolioUrl: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="https://yourportfolio.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Professional Bio *
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Brief description of your professional background, experience, and expertise..."
              />
              {errors.bio && (
                <p className="text-red-500 text-sm mt-1">{errors.bio}</p>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Credential Verification</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Credential Documents *
              </label>
              <p className="text-sm text-gray-600 mb-4">
                Please upload documents that verify your professional credentials such as certificates, 
                diplomas, licenses, work experience letters, or professional references.
              </p>
              
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="credential-upload"
                />
                <label
                  htmlFor="credential-upload"
                  className="cursor-pointer text-primary-600 hover:text-primary-700"
                >
                  Click to upload credentials
                </label>
                <p className="text-sm text-gray-500 mt-1">
                  PDF, DOC, DOCX, JPG, PNG files up to 10MB each
                </p>
              </div>

              {formData.credentials.length > 0 && (
                <div className="mt-4 space-y-2">
                  {formData.credentials.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-700">{file.name}</span>
                      </div>
                      <button
                        onClick={() => removeCredential(index)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {errors.credentials && (
                <p className="text-red-500 text-sm mt-1">{errors.credentials}</p>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Stake Requirement</h3>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-start">
                <Coins className="h-5 w-5 text-blue-500 mr-2 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-blue-900">Validator Staking</h4>
                  <p className="text-sm text-blue-700">
                    As a validator, you must stake ALTH tokens to participate in the network. 
                    This stake serves as collateral for honest validation and can be slashed for misconduct.
                  </p>
                </div>
              </div>
            </div>

            {/* Token Balance Display */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-lg border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Your ALT Balance</p>
                    <p className="text-xl font-bold text-gray-900">{parseFloat(formattedBalance).toLocaleString()} ALT</p>
                  </div>
                  <Coins className="h-8 w-8 text-primary-500" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-yellow-700">Minimum Stake</p>
                    <p className="text-xl font-bold text-yellow-800">1,000 ALT</p>
                  </div>
                  <Shield className="h-8 w-8 text-yellow-600" />
                </div>
              </div>
            </div>

            {/* Stake Amount Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stake Amount (ALT) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1000"
                  step="100"
                  value={formData.stakeAmount}
                  onChange={(e) => setFormData(prev => ({ ...prev, stakeAmount: e.target.value }))}
                  className="w-full px-3 py-3 pr-20 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter stake amount"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleMaxStake}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-primary-600 hover:text-primary-700"
                >
                  MAX
                </Button>
              </div>
              {errors.stakeAmount && (
                <p className="text-red-500 text-sm mt-1">{errors.stakeAmount}</p>
              )}
              
              {/* Stake Amount Info */}
              <div className="mt-2 text-sm text-gray-600">
                <p>• Minimum: 1,000 ALT tokens</p>
                <p>• Available: {parseFloat(formattedBalance).toLocaleString()} ALT</p>
                {formData.stakeAmount && parseFloat(formData.stakeAmount) > 0 && (
                  <p className="text-primary-600 font-medium mt-1">
                    Staking: {parseFloat(formData.stakeAmount).toLocaleString()} ALT 
                    ({((parseFloat(formData.stakeAmount) / parseFloat(formattedBalance)) * 100).toFixed(1)}% of balance)
                  </p>
                )}
              </div>
            </div>

            {/* Approval Section */}
            {!hasApprovedStake && !approvalTxState.isSuccess && parseFloat(formData.stakeAmount) >= 1000 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-yellow-500 mr-2 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-yellow-800 mb-2">Approval Required</h4>
                    <p className="text-sm text-yellow-700 mb-3">
                      You need to approve the stake amount before registration. This allows the validator contract to transfer your tokens.
                    </p>
                    <Button
                      onClick={handleApproveStake}
                      variant="outline"
                      className="text-yellow-800 border-yellow-300 hover:bg-yellow-100"
                      disabled={isApprovalPending || approvalTxState.isPending}
                    >
                      {(isApprovalPending || approvalTxState.isPending) ? 'Approving...' : `Approve ${formData.stakeAmount} ALT`}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Success Message */}
            {hasApprovedStake && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <p className="text-sm text-green-700">
                    Stake amount approved! You can now proceed with registration.
                  </p>
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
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
          <Shield className="h-8 w-8 text-primary-600 mr-3" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Register as Validator</h2>
            <p className="text-gray-600">
              Join the Altheia protocol as a certified asset validator
            </p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4].map((step) => (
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
              {step < 4 && (
                <div
                  className={`w-12 h-1 mx-1 ${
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
            
            {currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={isSubmitting}
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || isPending || !hasApprovedStake}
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
            title="Quick Fill Demo Data - Populate form with sample validator data for testing"
            disabled={isSubmitting}
          >
            <Zap className="h-5 w-5" />
            <span className="font-medium">Quick Fill</span>
          </Button>
        </div>
      </Card>

      {/* Toast Notifications */}
      {(approvalTxState.isPending || approvalTxState.isSuccess || approvalTxState.isError) && (
        <TransactionConfirmation
          txHash={approvalTxState.txHash}
          status={approvalTxState.status as 'pending' | 'success' | 'error'}
          title={
            approvalTxState.isPending ? 'Approving Tokens...' :
            approvalTxState.isSuccess ? 'Approval Successful!' :
            'Approval Failed'
          }
          description={
            approvalTxState.isPending ? 'Your token approval is being processed on the blockchain.' :
            approvalTxState.isSuccess ? 'Token approval confirmed! You can now proceed with registration.' :
            'There was an error approving your tokens.'
          }
          errorMessage={approvalTxState.error}
          autoClose={approvalTxState.isSuccess}
          onClose={() => {
            approvalTxState.reset();
          }}
          onRetry={approvalTxState.isError ? () => {
            approvalTxState.reset();
            handleApproveStake();
          } : undefined}
        />
      )}

      {(registrationTxState.isPending || registrationTxState.isSuccess || registrationTxState.isError) && (
        <TransactionConfirmation
          txHash={registrationTxState.txHash}
          status={registrationTxState.status as 'pending' | 'success' | 'error'}
          title={
            registrationTxState.isPending ? 'Registering Validator...' :
            registrationTxState.isSuccess ? 'Registration Successful!' :
            'Registration Failed'
          }
          description={
            registrationTxState.isPending ? 'Your validator registration is being processed on the blockchain.' :
            registrationTxState.isSuccess ? 'Your validator registration has been confirmed on the blockchain.' :
            'There was an error processing your validator registration.'
          }
          errorMessage={registrationTxState.error}
          autoClose={false}
          onClose={() => {
            if (registrationTxState.isSuccess) {
              onRegistrationComplete();
            } else {
              registrationTxState.reset();
            }
          }}
          onRetry={registrationTxState.isError ? () => {
            registrationTxState.reset();
            handleSubmit();
          } : undefined}
        />
      )}
    </motion.div>
  );
};
