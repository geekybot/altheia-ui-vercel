import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building, Upload, AlertCircle } from 'lucide-react';
import { Layout } from '../../layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useIssuerOperations } from '../../../hooks/contracts/useIssuerOperations';
import { useWalletLockPrompt } from '../../../hooks/useWalletLockPrompt';
import { WalletLockModal } from '../../auth/WalletLockModal';
import { JURISDICTION_CONFIG } from '../../../constants/jurisdiction';

interface IssuerRegistrationFormData {
  jurisdiction: string;
  businessName: string;
  businessType: string;
  registrationNumber: string;
  contactEmail: string;
  contactPhone: string;
  businessAddress: string;
  description: string;
  website?: string;
}

/**
 * Stage 1: Initial Issuer Registration
 * Contract call: issuer.registerAsIssuer(jurisdiction)
 */
export const IssuerRegistrationStage: React.FC = () => {
  const navigate = useNavigate();
  const { registerIssuer, isLoading } = useIssuerOperations();
  const { requireWalletUnlock, isModalOpen, modalOptions, closeModal, handleSuccess } = useWalletLockPrompt();
  
  const [formData, setFormData] = useState<IssuerRegistrationFormData>({
    jurisdiction: JURISDICTION_CONFIG.code, // Default to US ISO code
    businessName: '',
    businessType: '',
    registrationNumber: '',
    contactEmail: '',
    contactPhone: '',
    businessAddress: '',
    description: '',
    website: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Platform operates exclusively under US jurisdiction
  const jurisdictions = [
    { value: JURISDICTION_CONFIG.code, label: JURISDICTION_CONFIG.name }
  ];

  const businessTypes = [
    { value: 'real_estate_company', label: 'Real Estate Company' },
    { value: 'asset_manager', label: 'Asset Manager' },
    { value: 'property_developer', label: 'Property Developer' },
    { value: 'investment_fund', label: 'Investment Fund' },
    { value: 'reit', label: 'REIT' },
    { value: 'other', label: 'Other' }
  ];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.jurisdiction) newErrors.jurisdiction = 'Jurisdiction is required';
    if (!formData.businessName.trim()) newErrors.businessName = 'Business name is required';
    if (!formData.businessType) newErrors.businessType = 'Business type is required';
    if (!formData.registrationNumber.trim()) newErrors.registrationNumber = 'Registration number is required';
    if (!formData.contactEmail.trim()) newErrors.contactEmail = 'Contact email is required';
    if (!formData.contactPhone.trim()) newErrors.contactPhone = 'Contact phone is required';
    if (!formData.businessAddress.trim()) newErrors.businessAddress = 'Business address is required';
    if (!formData.description.trim()) newErrors.description = 'Business description is required';

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.contactEmail && !emailRegex.test(formData.contactEmail)) {
      newErrors.contactEmail = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // Check if wallet unlock is required
    const canProceed = await requireWalletUnlock({
      title: "Register as Issuer",
      message: "Please connect your wallet to register as an issuer on the blockchain."
    });

    if (!canProceed) return;

    setIsSubmitting(true);
    try {
      // Call smart contract registration
      const result = await registerIssuer(formData.jurisdiction);
      
      if (result.success) {
        // Store additional business information in local storage for display
        localStorage.setItem('issuer_business_info', JSON.stringify(formData));
        
        // Navigate to pending approval stage
        navigate('/dashboard');
      } else {
        setErrors({ form: (result.error as any)?.message || 'Registration failed. Please try again.' });
      }
    } catch (error) {
      console.error('Registration failed:', error);
      setErrors({ form: 'Registration failed. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateFormData = (field: keyof IssuerRegistrationFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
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
            <Building className="h-16 w-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Register as Asset Issuer
            </h1>
            <p className="text-lg text-gray-600">
              Join the Altheia Protocol to tokenize and submit real-world assets for verification
            </p>
          </div>

          {/* Registration Process Overview */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Registration Process</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-sm font-semibold text-white">1</span>
                  </div>
                  <p className="text-sm font-medium text-blue-900">Submit Registration</p>
                  <p className="text-xs text-blue-700 mt-1">Provide business details</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                  <div className="h-8 w-8 bg-gray-400 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-sm font-semibold text-white">2</span>
                  </div>
                  <p className="text-sm font-medium text-gray-700">KYC Verification</p>
                  <p className="text-xs text-gray-600 mt-1">Admin review process</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg border-2 border-gray-200">
                  <div className="h-8 w-8 bg-gray-400 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-sm font-semibold text-white">3</span>
                  </div>
                  <p className="text-sm font-medium text-gray-700">Start Issuing</p>
                  <p className="text-xs text-gray-600 mt-1">Submit your first asset</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Registration Form */}
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Error Display */}
                {errors.form && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    <div className="flex items-center">
                      <AlertCircle className="h-4 w-4 mr-2" />
                      <strong>Error:</strong> {errors.form}
                    </div>
                  </div>
                )}

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Jurisdiction *
                    </label>
                    <select
                      value={formData.jurisdiction}
                      onChange={(e) => updateFormData('jurisdiction', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                      disabled={true} // Only US jurisdiction supported
                    >
                      {jurisdictions.map((jurisdiction) => (
                        <option key={jurisdiction.value} value={jurisdiction.value}>
                          {jurisdiction.label} ({jurisdiction.value})
                        </option>
                      ))}
                    </select>
                    <p className="text-sm text-gray-600 mt-1">
                      {JURISDICTION_CONFIG.description}. All submissions use ISO code: {JURISDICTION_CONFIG.code}
                    </p>
                    {errors.jurisdiction && <p className="text-red-500 text-sm mt-1">{errors.jurisdiction}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Type *
                    </label>
                    <select
                      value={formData.businessType}
                      onChange={(e) => updateFormData('businessType', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Business Type</option>
                      {businessTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    {errors.businessType && <p className="text-red-500 text-sm mt-1">{errors.businessType}</p>}
                  </div>
                </div>

                {/* Business Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Name *
                    </label>
                    <input
                      type="text"
                      value={formData.businessName}
                      onChange={(e) => updateFormData('businessName', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter business name"
                    />
                    {errors.businessName && <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Registration Number *
                    </label>
                    <input
                      type="text"
                      value={formData.registrationNumber}
                      onChange={(e) => updateFormData('registrationNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter registration number"
                    />
                    {errors.registrationNumber && <p className="text-red-500 text-sm mt-1">{errors.registrationNumber}</p>}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Email *
                    </label>
                    <input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => updateFormData('contactEmail', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter contact email"
                    />
                    {errors.contactEmail && <p className="text-red-500 text-sm mt-1">{errors.contactEmail}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Phone *
                    </label>
                    <input
                      type="tel"
                      value={formData.contactPhone}
                      onChange={(e) => updateFormData('contactPhone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter contact phone"
                    />
                    {errors.contactPhone && <p className="text-red-500 text-sm mt-1">{errors.contactPhone}</p>}
                  </div>
                </div>

                {/* Address and Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Address *
                  </label>
                  <textarea
                    value={formData.businessAddress}
                    onChange={(e) => updateFormData('businessAddress', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter complete business address"
                  />
                  {errors.businessAddress && <p className="text-red-500 text-sm mt-1">{errors.businessAddress}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => updateFormData('description', e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your business, expertise, and the types of assets you plan to tokenize"
                  />
                  {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => updateFormData('website', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://www.example.com"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex space-x-4 pt-6 border-t border-gray-200">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/')}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || isLoading}
                    className="flex-1 flex items-center justify-center"
                  >
                    {(isSubmitting || isLoading) ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Registering...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Register as Issuer
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Wallet Lock Modal */}
        <WalletLockModal
          isOpen={isModalOpen}
          onClose={closeModal}
          onSuccess={handleSuccess}
          title={modalOptions.title}
          message={modalOptions.message}
        />
      </div>
    </Layout>
  );
};
