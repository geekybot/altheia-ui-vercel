import React, { useState, useEffect } from 'react';
import { faker } from '@faker-js/faker';
import { useAppStore } from '../../store';
import {
  User,
  Shield,
  FileText,
  Camera,
  CreditCard,
  MapPin,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Upload,
  Eye,
  Download,
  ArrowRight,
  ArrowLeft,
  Building,
  Phone,
  Mail,
  Calendar,
  Globe,
  Lock,
  Zap
} from 'lucide-react';

interface KYCFlowProps {
  userId?: string;
  onComplete?: (kycData: KYCData) => void;
  className?: string;
}

interface KYCData {
  personalInfo: PersonalInfo;
  identityVerification: IdentityVerification;
  addressVerification: AddressVerification;
  financialInfo: FinancialInfo;
  riskAssessment: RiskAssessment;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
  submittedAt?: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  rejectionReason?: string;
}

interface PersonalInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  phoneNumber: string;
  email: string;
  occupation: string;
  employer: string;
}

interface IdentityVerification {
  documentType: 'passport' | 'drivers_license' | 'national_id';
  documentNumber: string;
  expiryDate: string;
  frontImage?: File;
  backImage?: File;
  selfieImage?: File;
  verified: boolean;
  verificationScore?: number;
}

interface AddressVerification {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  documentType: 'utility_bill' | 'bank_statement' | 'lease_agreement';
  documentImage?: File;
  verified: boolean;
}

interface FinancialInfo {
  annualIncome: string;
  sourceOfFunds: string;
  investmentExperience: 'none' | 'limited' | 'moderate' | 'extensive';
  riskTolerance: 'low' | 'medium' | 'high';
  investmentGoals: string[];
  expectedInvestmentAmount: string;
}

interface RiskAssessment {
  pepStatus: boolean; // Politically Exposed Person
  sanctionsList: boolean;
  adverseMedia: boolean;
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  comments?: string;
}

const KYCFlow: React.FC<KYCFlowProps> = ({ userId, onComplete, className = '' }) => {
  const { user } = useAppStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [kycData, setKycData] = useState<KYCData>({
    personalInfo: {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      nationality: '',
      phoneNumber: '',
      email: user?.name || '',
      occupation: '',
      employer: ''
    },
    identityVerification: {
      documentType: 'passport',
      documentNumber: '',
      expiryDate: '',
      verified: false
    },
    addressVerification: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
      documentType: 'utility_bill',
      verified: false
    },
    financialInfo: {
      annualIncome: '',
      sourceOfFunds: '',
      investmentExperience: 'limited',
      riskTolerance: 'medium',
      investmentGoals: [],
      expectedInvestmentAmount: ''
    },
    riskAssessment: {
      pepStatus: false,
      sanctionsList: false,
      adverseMedia: false,
      riskScore: 0,
      riskLevel: 'low'
    },
    status: 'draft'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const steps = [
    { id: 1, title: 'Personal Information', icon: User },
    { id: 2, title: 'Identity Verification', icon: FileText },
    { id: 3, title: 'Address Verification', icon: MapPin },
    { id: 4, title: 'Financial Information', icon: CreditCard },
    { id: 5, title: 'Risk Assessment', icon: Shield },
    { id: 6, title: 'Review & Submit', icon: CheckCircle }
  ];

  const updateKYCData = (section: keyof KYCData, data: Partial<any>) => {
    setKycData(prev => ({
      ...prev,
      [section]: { ...(prev[section] as object), ...data }
    }));
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!kycData.personalInfo.firstName) errors.firstName = 'First name is required';
        if (!kycData.personalInfo.lastName) errors.lastName = 'Last name is required';
        if (!kycData.personalInfo.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
        if (!kycData.personalInfo.nationality) errors.nationality = 'Nationality is required';
        if (!kycData.personalInfo.phoneNumber) errors.phoneNumber = 'Phone number is required';
        if (!kycData.personalInfo.email) errors.email = 'Email is required';
        break;
      case 2:
        if (!kycData.identityVerification.documentNumber) errors.documentNumber = 'Document number is required';
        if (!kycData.identityVerification.expiryDate) errors.expiryDate = 'Expiry date is required';
        break;
      case 3:
        if (!kycData.addressVerification.street) errors.street = 'Street address is required';
        if (!kycData.addressVerification.city) errors.city = 'City is required';
        if (!kycData.addressVerification.country) errors.country = 'Country is required';
        break;
      case 4:
        if (!kycData.financialInfo.annualIncome) errors.annualIncome = 'Annual income is required';
        if (!kycData.financialInfo.sourceOfFunds) errors.sourceOfFunds = 'Source of funds is required';
        break;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleFileUpload = (section: 'identity' | 'address', field: string, file: File) => {
    if (section === 'identity') {
      updateKYCData('identityVerification', { [field]: file });
    } else {
      updateKYCData('addressVerification', { [field]: file });
    }
  };

  const calculateRiskScore = (): number => {
    let score = 0;
    
    // Risk factors
    if (kycData.riskAssessment.pepStatus) score += 30;
    if (kycData.riskAssessment.sanctionsList) score += 50;
    if (kycData.riskAssessment.adverseMedia) score += 20;
    
    // Financial factors
    const income = parseInt(kycData.financialInfo.annualIncome.replace(/\D/g, ''));
    if (income > 1000000) score += 10;
    
    if (kycData.financialInfo.investmentExperience === 'none') score += 15;
    if (kycData.financialInfo.riskTolerance === 'high') score += 10;
    
    return Math.min(score, 100);
  };

  const submitKYC = async () => {
    setIsSubmitting(true);
    
    try {
      // Calculate final risk assessment
      const riskScore = calculateRiskScore();
      const riskLevel: 'low' | 'medium' | 'high' = riskScore > 50 ? 'high' : riskScore > 25 ? 'medium' : 'low';
      
      const finalKYCData = {
        ...kycData,
        riskAssessment: {
          ...kycData.riskAssessment,
          riskScore,
          riskLevel
        },
        status: 'submitted' as const,
        submittedAt: new Date()
      };
      
      // Simulate API submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setKycData(finalKYCData);
      
      if (onComplete) {
        onComplete(finalKYCData);
      }
      
      // Move to final step
      setCurrentStep(steps.length);
      
    } catch (error) {
      console.error('KYC submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick fill function for demo/testing purposes
  const handleQuickFill = () => {
    const mockKYCData: KYCData = {
      personalInfo: {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        dateOfBirth: faker.date.birthdate({ min: 18, max: 65, mode: 'age' }).toISOString().split('T')[0],
        nationality: faker.location.country(),
        phoneNumber: faker.phone.number(),
        email: user?.name || faker.internet.email(),
        occupation: faker.person.jobTitle(),
        employer: faker.company.name()
      },
      identityVerification: {
        documentType: faker.helpers.arrayElement(['passport', 'drivers_license', 'national_id'] as const),
        documentNumber: faker.string.alphanumeric(9).toUpperCase(),
        expiryDate: faker.date.future({ years: 5 }).toISOString().split('T')[0],
        verified: false
      },
      addressVerification: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state(),
        postalCode: faker.location.zipCode(),
        country: faker.location.country(),
        documentType: faker.helpers.arrayElement(['utility_bill', 'bank_statement', 'lease_agreement'] as const),
        verified: false
      },
      financialInfo: {
        annualIncome: faker.helpers.arrayElement(['under_50k', '50k_100k', '100k_250k', '250k_500k', 'over_500k']),
        sourceOfFunds: faker.helpers.arrayElement(['salary', 'business_income', 'investments', 'inheritance', 'other']),
        investmentExperience: faker.helpers.arrayElement(['none', 'limited', 'moderate', 'extensive'] as const),
        riskTolerance: faker.helpers.arrayElement(['low', 'medium', 'high'] as const),
        investmentGoals: faker.helpers.arrayElements([
          'capital_preservation',
          'income_generation', 
          'capital_appreciation',
          'diversification',
          'retirement_planning'
        ], faker.number.int({ min: 1, max: 3 })),
        expectedInvestmentAmount: faker.helpers.arrayElement(['under_10k', '10k_50k', '50k_100k', '100k_500k', 'over_500k'])
      },
      riskAssessment: {
        pepStatus: faker.datatype.boolean({ probability: 0.1 }),
        sanctionsList: faker.datatype.boolean({ probability: 0.05 }),
        adverseMedia: faker.datatype.boolean({ probability: 0.15 }),
        riskScore: faker.number.int({ min: 0, max: 30 }),
        riskLevel: 'low' as const
      },
      status: 'draft' as const
    };

    setKycData(mockKYCData);
    setValidationErrors({});
    
    // Advance to final step to show the filled form
    setCurrentStep(5);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                <input
                  type="text"
                  value={kycData.personalInfo.firstName}
                  onChange={(e) => updateKYCData('personalInfo', { firstName: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.firstName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your first name"
                />
                {validationErrors.firstName && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                <input
                  type="text"
                  value={kycData.personalInfo.lastName}
                  onChange={(e) => updateKYCData('personalInfo', { lastName: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.lastName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your last name"
                />
                {validationErrors.lastName && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.lastName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                <input
                  type="date"
                  value={kycData.personalInfo.dateOfBirth}
                  onChange={(e) => updateKYCData('personalInfo', { dateOfBirth: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {validationErrors.dateOfBirth && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.dateOfBirth}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nationality *</label>
                <select
                  value={kycData.personalInfo.nationality}
                  onChange={(e) => updateKYCData('personalInfo', { nationality: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.nationality ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select nationality</option>
                  <option value="US">United States</option>
                  <option value="UK">United Kingdom</option>
                  <option value="CA">Canada</option>
                  <option value="AU">Australia</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="JP">Japan</option>
                  <option value="SG">Singapore</option>
                </select>
                {validationErrors.nationality && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.nationality}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  value={kycData.personalInfo.phoneNumber}
                  onChange={(e) => updateKYCData('personalInfo', { phoneNumber: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.phoneNumber ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="+1 (555) 123-4567"
                />
                {validationErrors.phoneNumber && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.phoneNumber}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  value={kycData.personalInfo.email}
                  onChange={(e) => updateKYCData('personalInfo', { email: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="your.email@example.com"
                />
                {validationErrors.email && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
                <input
                  type="text"
                  value={kycData.personalInfo.occupation}
                  onChange={(e) => updateKYCData('personalInfo', { occupation: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Your current occupation"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employer</label>
                <input
                  type="text"
                  value={kycData.personalInfo.employer}
                  onChange={(e) => updateKYCData('personalInfo', { employer: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Your current employer"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Identity Verification</h3>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Document Type *</label>
                  <select
                    value={kycData.identityVerification.documentType}
                    onChange={(e) => updateKYCData('identityVerification', { documentType: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="passport">Passport</option>
                    <option value="drivers_license">Driver's License</option>
                    <option value="national_id">National ID</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Document Number *</label>
                  <input
                    type="text"
                    value={kycData.identityVerification.documentNumber}
                    onChange={(e) => updateKYCData('identityVerification', { documentNumber: e.target.value })}
                    className={`w-full border rounded-lg px-3 py-2 ${
                      validationErrors.documentNumber ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter document number"
                  />
                  {validationErrors.documentNumber && (
                    <p className="text-red-600 text-sm mt-1">{validationErrors.documentNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date *</label>
                  <input
                    type="date"
                    value={kycData.identityVerification.expiryDate}
                    onChange={(e) => updateKYCData('identityVerification', { expiryDate: e.target.value })}
                    className={`w-full border rounded-lg px-3 py-2 ${
                      validationErrors.expiryDate ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {validationErrors.expiryDate && (
                    <p className="text-red-600 text-sm mt-1">{validationErrors.expiryDate}</p>
                  )}
                </div>
              </div>

              {/* Document Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <h4 className="text-sm font-medium text-gray-900 mb-1">Document Front</h4>
                  <p className="text-xs text-gray-600 mb-3">Upload front side of your document</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload('identity', 'frontImage', e.target.files[0])}
                    className="hidden"
                    id="front-upload"
                  />
                  <label
                    htmlFor="front-upload"
                    className="inline-flex items-center px-3 py-2 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                  >
                    <Upload className="w-3 h-3 mr-1" />
                    Upload
                  </label>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <h4 className="text-sm font-medium text-gray-900 mb-1">Document Back</h4>
                  <p className="text-xs text-gray-600 mb-3">Upload back side of your document</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload('identity', 'backImage', e.target.files[0])}
                    className="hidden"
                    id="back-upload"
                  />
                  <label
                    htmlFor="back-upload"
                    className="inline-flex items-center px-3 py-2 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                  >
                    <Upload className="w-3 h-3 mr-1" />
                    Upload
                  </label>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <User className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <h4 className="text-sm font-medium text-gray-900 mb-1">Selfie Photo</h4>
                  <p className="text-xs text-gray-600 mb-3">Take a selfie for verification</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload('identity', 'selfieImage', e.target.files[0])}
                    className="hidden"
                    id="selfie-upload"
                  />
                  <label
                    htmlFor="selfie-upload"
                    className="inline-flex items-center px-3 py-2 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                  >
                    <Camera className="w-3 h-3 mr-1" />
                    Take Photo
                  </label>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-900">Identity Verification</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Your documents will be securely processed using advanced AI verification technology. 
                      This process typically takes 1-2 minutes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Address Verification</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                <input
                  type="text"
                  value={kycData.addressVerification.street}
                  onChange={(e) => updateKYCData('addressVerification', { street: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.street ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="123 Main Street, Apt 4B"
                />
                {validationErrors.street && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.street}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  value={kycData.addressVerification.city}
                  onChange={(e) => updateKYCData('addressVerification', { city: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.city ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="New York"
                />
                {validationErrors.city && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.city}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State/Province</label>
                <input
                  type="text"
                  value={kycData.addressVerification.state}
                  onChange={(e) => updateKYCData('addressVerification', { state: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="NY"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                <input
                  type="text"
                  value={kycData.addressVerification.postalCode}
                  onChange={(e) => updateKYCData('addressVerification', { postalCode: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="10001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                <select
                  value={kycData.addressVerification.country}
                  onChange={(e) => updateKYCData('addressVerification', { country: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.country ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select country</option>
                  <option value="US">United States</option>
                  <option value="UK">United Kingdom</option>
                  <option value="CA">Canada</option>
                  <option value="AU">Australia</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="JP">Japan</option>
                  <option value="SG">Singapore</option>
                </select>
                {validationErrors.country && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.country}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Proof of Address Document</label>
                <select
                  value={kycData.addressVerification.documentType}
                  onChange={(e) => updateKYCData('addressVerification', { documentType: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="utility_bill">Utility Bill</option>
                  <option value="bank_statement">Bank Statement</option>
                  <option value="lease_agreement">Lease Agreement</option>
                </select>
              </div>
            </div>

            {/* Address Document Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <h4 className="text-sm font-medium text-gray-900 mb-1">Upload Proof of Address</h4>
              <p className="text-xs text-gray-600 mb-3">
                Upload a recent utility bill, bank statement, or lease agreement (max 3 months old)
              </p>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => e.target.files?.[0] && handleFileUpload('address', 'documentImage', e.target.files[0])}
                className="hidden"
                id="address-upload"
              />
              <label
                htmlFor="address-upload"
                className="inline-flex items-center px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Document
              </label>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Financial Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Annual Income *</label>
                <select
                  value={kycData.financialInfo.annualIncome}
                  onChange={(e) => updateKYCData('financialInfo', { annualIncome: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.annualIncome ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select income range</option>
                  <option value="0-25000">$0 - $25,000</option>
                  <option value="25000-50000">$25,000 - $50,000</option>
                  <option value="50000-100000">$50,000 - $100,000</option>
                  <option value="100000-250000">$100,000 - $250,000</option>
                  <option value="250000-500000">$250,000 - $500,000</option>
                  <option value="500000+">$500,000+</option>
                </select>
                {validationErrors.annualIncome && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.annualIncome}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Source of Funds *</label>
                <select
                  value={kycData.financialInfo.sourceOfFunds}
                  onChange={(e) => updateKYCData('financialInfo', { sourceOfFunds: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 ${
                    validationErrors.sourceOfFunds ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select source</option>
                  <option value="employment">Employment/Salary</option>
                  <option value="business">Business Income</option>
                  <option value="investment">Investment Returns</option>
                  <option value="inheritance">Inheritance</option>
                  <option value="savings">Personal Savings</option>
                  <option value="other">Other</option>
                </select>
                {validationErrors.sourceOfFunds && (
                  <p className="text-red-600 text-sm mt-1">{validationErrors.sourceOfFunds}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Investment Experience</label>
                <select
                  value={kycData.financialInfo.investmentExperience}
                  onChange={(e) => updateKYCData('financialInfo', { investmentExperience: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="none">No Experience</option>
                  <option value="limited">Limited (&lt; 2 years)</option>
                  <option value="moderate">Moderate (2-5 years)</option>
                  <option value="extensive">Extensive (&gt; 5 years)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Risk Tolerance</label>
                <select
                  value={kycData.financialInfo.riskTolerance}
                  onChange={(e) => updateKYCData('financialInfo', { riskTolerance: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="low">Low - Capital preservation</option>
                  <option value="medium">Medium - Balanced growth</option>
                  <option value="high">High - Aggressive growth</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expected Investment Amount</label>
                <select
                  value={kycData.financialInfo.expectedInvestmentAmount}
                  onChange={(e) => updateKYCData('financialInfo', { expectedInvestmentAmount: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">Select amount</option>
                  <option value="1000-5000">$1,000 - $5,000</option>
                  <option value="5000-10000">$5,000 - $10,000</option>
                  <option value="10000-25000">$10,000 - $25,000</option>
                  <option value="25000-50000">$25,000 - $50,000</option>
                  <option value="50000-100000">$50,000 - $100,000</option>
                  <option value="100000+">$100,000+</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Investment Goals (Select all that apply)</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    'Capital Growth',
                    'Income Generation',
                    'Diversification',
                    'Portfolio Hedging',
                    'Inflation Protection',
                    'ESG Investing'
                  ].map(goal => (
                    <label key={goal} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={kycData.financialInfo.investmentGoals.includes(goal)}
                        onChange={(e) => {
                          const goals = kycData.financialInfo.investmentGoals;
                          if (e.target.checked) {
                            updateKYCData('financialInfo', { investmentGoals: [...goals, goal] });
                          } else {
                            updateKYCData('financialInfo', { investmentGoals: goals.filter(g => g !== goal) });
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <span className="text-sm text-gray-700">{goal}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Risk Assessment</h3>
            
            <div className="space-y-6">
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-900">Important Notice</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      Please answer the following questions honestly. This information is required for 
                      regulatory compliance and helps us assess the appropriate level of service.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <label className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      checked={kycData.riskAssessment.pepStatus}
                      onChange={(e) => updateKYCData('riskAssessment', { pepStatus: e.target.checked })}
                      className="mt-1 rounded border-gray-300"
                    />
                    <div>
                      <div className="font-medium text-gray-900">
                        Politically Exposed Person (PEP)
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Are you, or have you been in the past 12 months, a senior political figure, 
                        senior official of a major political party, or senior executive of a government 
                        corporation in any country?
                      </div>
                    </div>
                  </label>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <label className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      checked={kycData.riskAssessment.sanctionsList}
                      onChange={(e) => updateKYCData('riskAssessment', { sanctionsList: e.target.checked })}
                      className="mt-1 rounded border-gray-300"
                    />
                    <div>
                      <div className="font-medium text-gray-900">
                        Sanctions List
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Are you currently on any government sanctions list or have you been 
                        subject to economic sanctions?
                      </div>
                    </div>
                  </label>
                </div>

                <div className="border border-gray-200 rounded-lg p-4">
                  <label className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      checked={kycData.riskAssessment.adverseMedia}
                      onChange={(e) => updateKYCData('riskAssessment', { adverseMedia: e.target.checked })}
                      className="mt-1 rounded border-gray-300"
                    />
                    <div>
                      <div className="font-medium text-gray-900">
                        Adverse Media
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        Have you been the subject of any adverse media coverage related to 
                        financial crimes, corruption, or other serious misconduct?
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Comments</label>
                <textarea
                  value={kycData.riskAssessment.comments || ''}
                  onChange={(e) => updateKYCData('riskAssessment', { comments: e.target.value })}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Any additional information you'd like to provide..."
                />
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Review & Submit</h3>
            
            <div className="space-y-6">
              {/* Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Personal Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Name:</span> {kycData.personalInfo.firstName} {kycData.personalInfo.lastName}</div>
                    <div><span className="font-medium">Email:</span> {kycData.personalInfo.email}</div>
                    <div><span className="font-medium">Nationality:</span> {kycData.personalInfo.nationality}</div>
                    <div><span className="font-medium">Occupation:</span> {kycData.personalInfo.occupation || 'Not provided'}</div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Financial Profile</h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Annual Income:</span> ${kycData.financialInfo.annualIncome}</div>
                    <div><span className="font-medium">Source of Funds:</span> {kycData.financialInfo.sourceOfFunds}</div>
                    <div><span className="font-medium">Experience:</span> {kycData.financialInfo.investmentExperience}</div>
                    <div><span className="font-medium">Risk Tolerance:</span> {kycData.financialInfo.riskTolerance}</div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Document Status</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Identity Document</span>
                      {kycData.identityVerification.frontImage ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Address Proof</span>
                      {kycData.addressVerification.documentImage ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Selfie Photo</span>
                      {kycData.identityVerification.selfieImage ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Risk Assessment</h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Risk Score:</span> {calculateRiskScore()}/100</div>
                    <div><span className="font-medium">Risk Level:</span> 
                      <span className={`ml-1 px-2 py-1 text-xs rounded-full ${
                        calculateRiskScore() > 50 ? 'bg-red-100 text-red-800' :
                        calculateRiskScore() > 25 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {calculateRiskScore() > 50 ? 'High' : calculateRiskScore() > 25 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    <div><span className="font-medium">PEP Status:</span> {kycData.riskAssessment.pepStatus ? 'Yes' : 'No'}</div>
                  </div>
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="border border-gray-200 rounded-lg p-4">
                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    className="mt-1 rounded border-gray-300"
                    required
                  />
                  <div className="text-sm text-gray-700">
                    I confirm that the information provided is accurate and complete. I understand that 
                    providing false or misleading information may result in the rejection of my application 
                    and may constitute a criminal offense. I consent to the collection, processing, and 
                    storage of my personal data for KYC and compliance purposes.
                  </div>
                </label>
              </div>

              {/* Submit Button */}
              <div className="flex justify-center">
                <button
                  onClick={submitKYC}
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {isSubmitting ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting KYC...</span>
                    </div>
                  ) : (
                    'Submit KYC Application'
                  )}
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`max-w-4xl mx-auto space-y-6 ${className}`}>
      {/* Progress Steps */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            
            return (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  isCompleted 
                    ? 'bg-green-600 border-green-600 text-white'
                    : isActive 
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-gray-300 text-gray-400'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                
                <div className="ml-3 hidden md:block">
                  <div className={`text-sm font-medium ${
                    isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                  }`}>
                    Step {step.id}
                  </div>
                  <div className={`text-xs ${
                    isActive ? 'text-blue-700' : isCompleted ? 'text-green-700' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </div>
                </div>
                
                {index < steps.length - 1 && (
                  <div className={`w-12 h-0.5 mx-4 ${
                    currentStep > step.id ? 'bg-green-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {renderStepContent()}
      </div>

      {/* Navigation */}
      {currentStep < steps.length && (
        <div className="flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </button>
          
          <button
            onClick={nextStep}
            disabled={currentStep === steps.length}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </div>
      )}

      {/* Completion Status */}
      {kycData.status === 'submitted' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-green-900 mb-2">KYC Application Submitted</h3>
          <p className="text-green-700 mb-4">
            Your KYC application has been successfully submitted and is now under review. 
            You will be notified via email once the review is complete.
          </p>
          <div className="text-sm text-green-600">
            Reference ID: KYC-{Date.now().toString().slice(-8)}
          </div>
        </div>
      )}

      {/* Floating Action Button for Quick Fill */}
      {kycData.status === 'draft' && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={handleQuickFill}
            className="flex items-center space-x-2 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 rounded-full px-4 py-3"
            title="Quick Fill Demo Data - Populate KYC form with sample data for testing"
            disabled={isSubmitting}
          >
            <Zap className="h-5 w-5" />
            <span className="font-medium">Quick Fill</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default KYCFlow;
