import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, AlertCircle, Coins } from 'lucide-react';
import { Layout } from '../../layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useValidatorOperations } from '../../../hooks/contracts/useValidatorOperations';
import { useWalletLockPrompt } from '../../../hooks/useWalletLockPrompt';
import { WalletLockModal } from '../../auth/WalletLockModal';

interface ValidatorRegistrationFormData {
  validatorName: string;
  expertise: string[];
  yearsExperience: number;
  certifications: string;
  stakeAmount: string;
  contactEmail: string;
  professionalBackground: string;
  website?: string;
}

/**
 * Stage 1: Validator Registration & Staking
 * Contract call: validator.registerAsValidator(stakeAmount)
 */
export const ValidatorRegistrationStage: React.FC = () => {
  const navigate = useNavigate();
  const { registerValidator, isLoading } = useValidatorOperations();
  const { requireWalletUnlock, isModalOpen, modalOptions, closeModal } = useWalletLockPrompt();
  
  const [formData, setFormData] = useState<ValidatorRegistrationFormData>({
    validatorName: '',
    expertise: [],
    yearsExperience: 0,
    certifications: '',
    stakeAmount: '10000', // Default minimum stake
    contactEmail: '',
    professionalBackground: '',
    website: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const expertiseOptions = [
    'Real Estate Valuation',
    'Commercial Property Assessment',
    'Commodity Trading',
    'Financial Analysis',
    'Risk Assessment',
    'Market Research',
    'Asset Management',
    'Investment Banking'
  ];

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.validatorName.trim()) {
      newErrors.validatorName = 'Validator name is required';
    }
    
    if (formData.expertise.length === 0) {
      newErrors.expertise = 'At least one area of expertise is required';
    }
    
    if (formData.yearsExperience < 1) {
      newErrors.yearsExperience = 'Years of experience must be at least 1';
    }
    
    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = 'Contact email is required';
    }
    
    if (!formData.professionalBackground.trim()) {
      newErrors.professionalBackground = 'Professional background is required';
    }
    
    const stakeAmount = parseFloat(formData.stakeAmount);
    if (isNaN(stakeAmount) || stakeAmount < 10000) {
      newErrors.stakeAmount = 'Minimum stake amount is 10,000 ALTH tokens';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    await requireWalletUnlock({
      title: 'Register as Validator',
      message: `Please unlock your wallet to stake ${formData.stakeAmount} ALTH tokens and register as a validator.`,
      onSuccess: async () => {
        setIsSubmitting(true);
        try {
          await registerValidator(formData.stakeAmount, '0x');
          
          // Store additional validator information for display
          localStorage.setItem('validator_profile_info', JSON.stringify(formData));
          
          // Navigate to pending approval stage
          navigate('/dashboard');
        } catch (error) {
          console.error('Validator registration failed:', error);
          setErrors({ form: 'Registration failed. Please try again.' });
        } finally {
          setIsSubmitting(false);
        }
      }
    });
  };

  const updateFormData = (field: keyof ValidatorRegistrationFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleExpertise = (expertise: string) => {
    const current = formData.expertise;
    const updated = current.includes(expertise)
      ? current.filter(e => e !== expertise)
      : [...current, expertise];
    updateFormData('expertise', updated);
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
            <Shield className="h-16 w-16 text-purple-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Register as Validator
            </h1>
            <p className="text-lg text-gray-600">
              Join the Altheia Protocol as a trusted asset validator
            </p>
          </div>

          {/* Registration Process Overview */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Validator Registration Process</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl font-bold text-blue-600">1</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Register & Stake</h3>
                  <p className="text-sm text-gray-600">Submit your credentials and stake ALTH tokens</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl font-bold text-gray-600">2</span>
                  </div>
                  <h3 className="font-semibold text-gray-400">Admin Approval</h3>
                  <p className="text-sm text-gray-400">Wait for admin review and approval</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl font-bold text-gray-600">3</span>
                  </div>
                  <h3 className="font-semibold text-gray-400">Start Validating</h3>
                  <p className="text-sm text-gray-400">Begin validating assets and earning rewards</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Registration Form */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Validator Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Validator Name *
                  </label>
                  <input
                    type="text"
                    value={formData.validatorName}
                    onChange={(e) => updateFormData('validatorName', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Your professional name or company"
                  />
                  {errors.validatorName && (
                    <p className="text-red-600 text-sm mt-1">{errors.validatorName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Years of Experience *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.yearsExperience}
                    onChange={(e) => updateFormData('yearsExperience', parseInt(e.target.value) || 0)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Years in relevant field"
                  />
                  {errors.yearsExperience && (
                    <p className="text-red-600 text-sm mt-1">{errors.yearsExperience}</p>
                  )}
                </div>
              </div>

              {/* Areas of Expertise */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Areas of Expertise * (Select all that apply)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {expertiseOptions.map((option) => (
                    <label key={option} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.expertise.includes(option)}
                        onChange={() => toggleExpertise(option)}
                        className="mr-2 h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
                {errors.expertise && (
                  <p className="text-red-600 text-sm mt-1">{errors.expertise}</p>
                )}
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
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="your@email.com"
                  />
                  {errors.contactEmail && (
                    <p className="text-red-600 text-sm mt-1">{errors.contactEmail}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => updateFormData('website', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>

              {/* Professional Background */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Professional Background *
                </label>
                <textarea
                  value={formData.professionalBackground}
                  onChange={(e) => updateFormData('professionalBackground', e.target.value)}
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Describe your professional background, relevant experience, and qualifications..."
                />
                {errors.professionalBackground && (
                  <p className="text-red-600 text-sm mt-1">{errors.professionalBackground}</p>
                )}
              </div>

              {/* Certifications */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Certifications & Credentials
                </label>
                <textarea
                  value={formData.certifications}
                  onChange={(e) => updateFormData('certifications', e.target.value)}
                  rows={3}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="List any relevant certifications, licenses, or credentials..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Staking Requirements */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Coins className="h-5 w-5 text-purple-600" />
                <span>Staking Requirements</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <h3 className="font-semibold text-purple-800 mb-2">Validator Staking</h3>
                  <p className="text-purple-700 text-sm mb-3">
                    As a validator, you must stake ALTH tokens to participate in the network. 
                    Your stake acts as collateral and can be slashed for malicious behavior.
                  </p>
                  <ul className="text-purple-700 text-sm space-y-1">
                    <li>• Minimum stake: 10,000 ALTH tokens</li>
                    <li>• Recommended stake: 50,000+ ALTH tokens</li>
                    <li>• Higher stakes may receive priority for validation assignments</li>
                    <li>• Stakes are locked during the validation period</li>
                  </ul>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stake Amount (ALTH tokens) *
                  </label>
                  <input
                    type="text"
                    value={formData.stakeAmount}
                    onChange={(e) => updateFormData('stakeAmount', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="10000"
                  />
                  {errors.stakeAmount && (
                    <p className="text-red-600 text-sm mt-1">{errors.stakeAmount}</p>
                  )}
                  <p className="text-gray-600 text-sm mt-1">
                    You will stake {formData.stakeAmount} ALTH tokens upon registration
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form Errors */}
          {errors.form && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <span className="text-red-800">{errors.form}</span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="text-center">
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || isLoading}
              className="w-full md:w-auto px-8 py-3 bg-purple-600 hover:bg-purple-700"
            >
              {isSubmitting || isLoading ? (
                'Registering...'
              ) : (
                `Stake ${formData.stakeAmount} ALTH & Register`
              )}
            </Button>
          </div>
        </motion.div>
      </div>

      <WalletLockModal
        isOpen={isModalOpen}
        onClose={closeModal}
        {...modalOptions}
      />
    </Layout>
  );
};
