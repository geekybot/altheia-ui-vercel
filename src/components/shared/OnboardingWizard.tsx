
import React, { useState } from 'react';
import { 
  User, 
  CheckCircle, 
  Circle, 
  ArrowRight, 
  ArrowLeft, 
  Shield, 
  FileText, 
  Globe, 
  CreditCard,
  AlertCircle,
  Book,
  Play,
  Award,
  Users
} from 'lucide-react';

// Types for onboarding
interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  component: React.ComponentType<StepProps>;
  required: boolean;
  completed: boolean;
  roleSpecific?: ('issuer' | 'validator' | 'investor' | 'analyst')[];
}

interface StepProps {
  onNext: () => void;
  onPrevious: () => void;
  onComplete: (data: any) => void;
  stepData: any;
}

interface OnboardingData {
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    nationality: string;
  };
  roleSelection: {
    primaryRole: 'issuer' | 'validator' | 'investor' | 'analyst';
    experience: 'beginner' | 'intermediate' | 'advanced';
    interests: string[];
  };
  kycStatus: {
    level: 'none' | 'basic' | 'enhanced' | 'institutional';
    documentsSubmitted: string[];
    verificationStatus: 'pending' | 'approved' | 'rejected';
  };
  educationalProgress: {
    completedModules: string[];
    certificationsEarned: string[];
    totalProgress: number;
  };
  securitySetup: {
    twoFactorEnabled: boolean;
    backupCodesGenerated: boolean;
    securityQuestionsSet: boolean;
  };
}

interface OnboardingWizardProps {
  onComplete: (data: OnboardingData) => void;
  onCancel?: () => void;
  initialData?: Partial<OnboardingData>;
}

// Step Components
const WelcomeStep: React.FC<StepProps> = ({ onNext }) => {
  return (
    <div className="text-center py-8">
      <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Users className="w-12 h-12 text-blue-600" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Welcome to Altheia</h2>
      <p className="text-lg text-gray-600 mb-8 max-w-2xl">
        Welcome to the future of asset verification and investment. We'll guide you through 
        setting up your account and help you get started with the platform.
      </p>
      <div className="bg-blue-50 p-6 rounded-lg mb-6">
        <h3 className="font-semibold text-blue-900 mb-2">What you'll accomplish:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Set up your profile and role
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Complete identity verification
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Learn platform basics
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Configure security settings
          </div>
        </div>
      </div>
      <button 
        onClick={onNext}
        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center mx-auto"
      >
        Get Started
        <ArrowRight className="w-4 h-4 ml-2" />
      </button>
    </div>
  );
};

const PersonalInfoStep: React.FC<StepProps> = ({ onNext, onPrevious, onComplete, stepData }) => {
  const [formData, setFormData] = useState({
    firstName: stepData?.firstName || '',
    lastName: stepData?.lastName || '',
    email: stepData?.email || '',
    phone: stepData?.phone || '',
    dateOfBirth: stepData?.dateOfBirth || '',
    nationality: stepData?.nationality || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.email.includes('@')) newErrors.email = 'Valid email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!formData.nationality.trim()) newErrors.nationality = 'Nationality is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateForm()) {
      onComplete(formData);
      onNext();
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <User className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Personal Information</h2>
        <p className="text-gray-600">Tell us about yourself to create your profile</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              First Name *
            </label>
            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.firstName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your first name"
            />
            {errors.firstName && (
              <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Name *
            </label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.lastName ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your last name"
            />
            {errors.lastName && (
              <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address *
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter your email address"
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.phone ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="+1 (555) 123-4567"
            />
            {errors.phone && (
              <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth *
            </label>
            <input
              type="date"
              value={formData.dateOfBirth}
              onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.dateOfBirth && (
              <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nationality *
          </label>
          <select
            value={formData.nationality}
            onChange={(e) => setFormData(prev => ({ ...prev, nationality: e.target.value }))}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.nationality ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select your nationality</option>
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="GB">United Kingdom</option>
            <option value="DE">Germany</option>
            <option value="FR">France</option>
            <option value="JP">Japan</option>
            <option value="AU">Australia</option>
            <option value="SG">Singapore</option>
            <option value="CH">Switzerland</option>
            <option value="other">Other</option>
          </select>
          {errors.nationality && (
            <p className="text-red-500 text-sm mt-1">{errors.nationality}</p>
          )}
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button 
          onClick={onPrevious}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </button>
        <button 
          onClick={handleNext}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );
};

const RoleSelectionStep: React.FC<StepProps> = ({ onNext, onPrevious, onComplete, stepData }) => {
  const [selectedRole, setSelectedRole] = useState<'issuer' | 'validator' | 'investor' | 'analyst'>(
    stepData?.primaryRole || 'investor'
  );
  const [experience, setExperience] = useState<'beginner' | 'intermediate' | 'advanced'>(
    stepData?.experience || 'beginner'
  );
  const [interests, setInterests] = useState<string[]>(stepData?.interests || []);

  const roles = [
    {
      id: 'issuer',
      title: 'Asset Issuer',
      description: 'Submit and manage real-world assets for verification',
      icon: FileText,
      features: ['Asset submission', 'Document management', 'Verification tracking', 'Compliance monitoring']
    },
    {
      id: 'validator',
      title: 'Validator',
      description: 'Verify asset authenticity and earn rewards',
      icon: Shield,
      features: ['Asset validation', 'Consensus participation', 'Reward earning', 'Reputation building']
    },
    {
      id: 'investor',
      title: 'Investor',
      description: 'Invest in verified assets and track portfolio',
      icon: CreditCard,
      features: ['Asset investment', 'Portfolio tracking', 'Performance monitoring', 'Risk analysis']
    },
    {
      id: 'analyst',
      title: 'Analyst',
      description: 'Analyze market data and generate insights',
      icon: Globe,
      features: ['Market analysis', 'Data visualization', 'Research tools', 'Reporting dashboard']
    }
  ];

  const interestOptions = [
    'Real Estate', 'Commodities', 'Art & Collectibles', 'Precious Metals',
    'Infrastructure', 'Energy Assets', 'Intellectual Property', 'Carbon Credits',
    'Supply Chain', 'ESG Assets', 'Emerging Markets', 'Technology Assets'
  ];

  const handleInterestToggle = (interest: string) => {
    setInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleNext = () => {
    onComplete({
      primaryRole: selectedRole,
      experience,
      interests
    });
    onNext();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Role</h2>
        <p className="text-gray-600">Select your primary role on the platform</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role.id as any)}
              className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                selectedRole === role.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start">
                <Icon className={`w-8 h-8 mr-4 ${
                  selectedRole === role.id ? 'text-blue-600' : 'text-gray-400'
                }`} />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{role.title}</h3>
                  <p className="text-gray-600 mb-4">{role.description}</p>
                  <div className="space-y-1">
                    {role.features.map((feature, index) => (
                      <div key={index} className="flex items-center text-sm text-gray-500">
                        <CheckCircle className="w-3 h-3 mr-2 text-green-500" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Experience Level</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { id: 'beginner', title: 'Beginner', desc: 'New to DeFi and asset verification' },
            { id: 'intermediate', title: 'Intermediate', desc: 'Some experience with blockchain' },
            { id: 'advanced', title: 'Advanced', desc: 'Experienced with DeFi protocols' }
          ].map((level) => (
            <div
              key={level.id}
              onClick={() => setExperience(level.id as any)}
              className={`p-4 border rounded-lg cursor-pointer text-center transition-all ${
                experience === level.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <h4 className="font-semibold text-gray-900">{level.title}</h4>
              <p className="text-sm text-gray-600 mt-1">{level.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Asset Interests (Optional)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {interestOptions.map((interest) => (
            <button
              key={interest}
              onClick={() => handleInterestToggle(interest)}
              className={`p-3 text-sm border rounded-lg transition-all ${
                interests.includes(interest)
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button 
          onClick={onPrevious}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </button>
        <button 
          onClick={handleNext}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );
};

const EducationalStep: React.FC<StepProps> = ({ onNext, onPrevious, onComplete, stepData }) => {
  const [completedModules, setCompletedModules] = useState<string[]>(stepData?.completedModules || []);
  const [currentModule, setCurrentModule] = useState<string | null>(null);

  const educationalModules = [
    {
      id: 'platform-basics',
      title: 'Platform Basics',
      description: 'Learn how Altheia works and key concepts',
      duration: '10 min',
      required: true,
      completed: completedModules.includes('platform-basics')
    },
    {
      id: 'asset-verification',
      title: 'Asset Verification Process',
      description: 'Understand how assets are verified on the platform',
      duration: '15 min',
      required: true,
      completed: completedModules.includes('asset-verification')
    },
    {
      id: 'security-best-practices',
      title: 'Security Best Practices',
      description: 'Essential security practices for safe platform use',
      duration: '12 min',
      required: true,
      completed: completedModules.includes('security-best-practices')
    },
    {
      id: 'compliance-requirements',
      title: 'Compliance Requirements',
      description: 'Understanding regulatory compliance and KYC',
      duration: '20 min',
      required: false,
      completed: completedModules.includes('compliance-requirements')
    }
  ];

  const totalProgress = (completedModules.length / educationalModules.length) * 100;
  const requiredCompleted = educationalModules
    .filter(m => m.required)
    .every(m => completedModules.includes(m.id));

  const handleModuleComplete = (moduleId: string) => {
    if (!completedModules.includes(moduleId)) {
      setCompletedModules(prev => [...prev, moduleId]);
    }
    setCurrentModule(null);
  };

  const handleNext = () => {
    onComplete({
      completedModules,
      certificationsEarned: [],
      totalProgress
    });
    onNext();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <Book className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Educational Modules</h2>
        <p className="text-gray-600">Complete these modules to get started safely</p>
        
        <div className="mt-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${totalProgress}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {completedModules.length} of {educationalModules.length} modules completed
          </p>
        </div>
      </div>

      {currentModule ? (
        <div className="bg-white border rounded-lg p-6">
          <div className="text-center mb-6">
            <Play className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900">Module in Progress</h3>
            <p className="text-gray-600">Please complete this module to continue</p>
          </div>
          
          <div className="space-y-4 mb-6">
            <div className="h-2 bg-gray-200 rounded-full">
              <div className="h-2 bg-blue-600 rounded-full w-1/3 transition-all duration-1000"></div>
            </div>
            <p className="text-center text-gray-600">Module content loading...</p>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={() => setCurrentModule(null)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={() => handleModuleComplete(currentModule)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Mark Complete
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 mb-8">
          {educationalModules.map((module) => (
            <div
              key={module.id}
              className={`p-6 border rounded-lg transition-all ${
                module.completed ? 'border-green-500 bg-green-50' : 'border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {module.completed ? (
                    <CheckCircle className="w-6 h-6 text-green-600 mr-4" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-400 mr-4" />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      {module.title}
                      {module.required && (
                        <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                          Required
                        </span>
                      )}
                    </h3>
                    <p className="text-gray-600">{module.description}</p>
                    <p className="text-sm text-gray-500 mt-1">{module.duration}</p>
                  </div>
                </div>
                {!module.completed && (
                  <button
                    onClick={() => setCurrentModule(module.id)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Start Module
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!requiredCompleted && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
            <p className="text-yellow-800">
              Please complete all required modules before proceeding.
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <button 
          onClick={onPrevious}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </button>
        <button 
          onClick={handleNext}
          disabled={!requiredCompleted}
          className={`px-6 py-2 rounded-lg transition-colors flex items-center ${
            requiredCompleted
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );
};

const SecuritySetupStep: React.FC<StepProps> = ({ onNext, onPrevious, onComplete, stepData }) => {
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: stepData?.twoFactorEnabled || false,
    backupCodesGenerated: stepData?.backupCodesGenerated || false,
    securityQuestionsSet: stepData?.securityQuestionsSet || false,
  });

  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [securityQuestions, setSecurityQuestions] = useState({
    question1: '',
    answer1: '',
    question2: '',
    answer2: '',
  });

  const backupCodes = [
    'A1B2-C3D4-E5F6', 'G7H8-I9J0-K1L2', 'M3N4-O5P6-Q7R8',
    'S9T0-U1V2-W3X4', 'Y5Z6-A7B8-C9D0', 'E1F2-G3H4-I5J6'
  ];

  const securityQuestionOptions = [
    'What was the name of your first pet?',
    'What is your mother\'s maiden name?',
    'What city were you born in?',
    'What was the make of your first car?',
    'What elementary school did you attend?',
    'What is your favorite book?'
  ];

  const handleTwoFactorToggle = () => {
    setSecuritySettings(prev => ({
      ...prev,
      twoFactorEnabled: !prev.twoFactorEnabled
    }));
  };

  const handleGenerateBackupCodes = () => {
    setSecuritySettings(prev => ({
      ...prev,
      backupCodesGenerated: true
    }));
    setShowBackupCodes(true);
  };

  const handleSecurityQuestionsSubmit = () => {
    if (securityQuestions.question1 && securityQuestions.answer1 && 
        securityQuestions.question2 && securityQuestions.answer2) {
      setSecuritySettings(prev => ({
        ...prev,
        securityQuestionsSet: true
      }));
    }
  };

  const allSecuritySet = securitySettings.twoFactorEnabled && 
                        securitySettings.backupCodesGenerated && 
                        securitySettings.securityQuestionsSet;

  const handleNext = () => {
    onComplete(securitySettings);
    onNext();
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Security Setup</h2>
        <p className="text-gray-600">Secure your account with advanced security features</p>
      </div>

      <div className="space-y-6">
        {/* Two-Factor Authentication */}
        <div className={`p-6 border rounded-lg ${
          securitySettings.twoFactorEnabled ? 'border-green-500 bg-green-50' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              {securitySettings.twoFactorEnabled ? (
                <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
              ) : (
                <Circle className="w-6 h-6 text-gray-400 mr-3" />
              )}
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Two-Factor Authentication</h3>
                <p className="text-gray-600">Add an extra layer of security to your account</p>
              </div>
            </div>
            <button
              onClick={handleTwoFactorToggle}
              className={`px-4 py-2 rounded-lg transition-colors ${
                securitySettings.twoFactorEnabled
                  ? 'bg-green-600 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {securitySettings.twoFactorEnabled ? 'Enabled' : 'Enable 2FA'}
            </button>
          </div>
          {securitySettings.twoFactorEnabled && (
            <div className="bg-white p-4 rounded border">
              <p className="text-sm text-gray-600">
                Two-factor authentication has been enabled for your account. 
                You'll need to enter a code from your authenticator app when signing in.
              </p>
            </div>
          )}
        </div>

        {/* Backup Codes */}
        <div className={`p-6 border rounded-lg ${
          securitySettings.backupCodesGenerated ? 'border-green-500 bg-green-50' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              {securitySettings.backupCodesGenerated ? (
                <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
              ) : (
                <Circle className="w-6 h-6 text-gray-400 mr-3" />
              )}
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Backup Recovery Codes</h3>
                <p className="text-gray-600">Generate backup codes for account recovery</p>
              </div>
            </div>
            <button
              onClick={handleGenerateBackupCodes}
              disabled={securitySettings.backupCodesGenerated}
              className={`px-4 py-2 rounded-lg transition-colors ${
                securitySettings.backupCodesGenerated
                  ? 'bg-green-600 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {securitySettings.backupCodesGenerated ? 'Generated' : 'Generate Codes'}
            </button>
          </div>
          {showBackupCodes && (
            <div className="bg-white p-4 rounded border">
              <p className="text-sm text-gray-600 mb-3">
                Save these backup codes in a secure location. Each code can only be used once.
              </p>
              <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                {backupCodes.map((code, index) => (
                  <div key={index} className="bg-gray-100 p-2 rounded text-center">
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Security Questions */}
        <div className={`p-6 border rounded-lg ${
          securitySettings.securityQuestionsSet ? 'border-green-500 bg-green-50' : 'border-gray-200'
        }`}>
          <div className="flex items-center mb-4">
            {securitySettings.securityQuestionsSet ? (
              <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
            ) : (
              <Circle className="w-6 h-6 text-gray-400 mr-3" />
            )}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Security Questions</h3>
              <p className="text-gray-600">Set up security questions for account recovery</p>
            </div>
          </div>
          
          {!securitySettings.securityQuestionsSet && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Security Question 1
                </label>
                <select
                  value={securityQuestions.question1}
                  onChange={(e) => setSecurityQuestions(prev => ({ ...prev, question1: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a question</option>
                  {securityQuestionOptions.map((question, index) => (
                    <option key={index} value={question}>{question}</option>
                  ))}
                </select>
                {securityQuestions.question1 && (
                  <input
                    type="text"
                    placeholder="Your answer"
                    value={securityQuestions.answer1}
                    onChange={(e) => setSecurityQuestions(prev => ({ ...prev, answer1: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Security Question 2
                </label>
                <select
                  value={securityQuestions.question2}
                  onChange={(e) => setSecurityQuestions(prev => ({ ...prev, question2: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a question</option>
                  {securityQuestionOptions
                    .filter(q => q !== securityQuestions.question1)
                    .map((question, index) => (
                      <option key={index} value={question}>{question}</option>
                    ))}
                </select>
                {securityQuestions.question2 && (
                  <input
                    type="text"
                    placeholder="Your answer"
                    value={securityQuestions.answer2}
                    onChange={(e) => setSecurityQuestions(prev => ({ ...prev, answer2: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mt-2"
                  />
                )}
              </div>

              <button
                onClick={handleSecurityQuestionsSubmit}
                disabled={!securityQuestions.question1 || !securityQuestions.answer1 || 
                         !securityQuestions.question2 || !securityQuestions.answer2}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Save Security Questions
              </button>
            </div>
          )}

          {securitySettings.securityQuestionsSet && (
            <div className="bg-white p-4 rounded border">
              <p className="text-sm text-gray-600">
                Security questions have been set up for your account recovery.
              </p>
            </div>
          )}
        </div>
      </div>

      {!allSecuritySet && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-yellow-600 mr-2" />
            <p className="text-yellow-800">
              Complete all security setup steps for optimal account protection.
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-between mt-8">
        <button 
          onClick={onPrevious}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous
        </button>
        <button 
          onClick={handleNext}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          Complete Setup
          <ArrowRight className="w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );
};

const CompletionStep: React.FC<StepProps> = ({ onComplete }) => {
  const handleComplete = () => {
    onComplete({});
  };

  return (
    <div className="text-center py-8">
      <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Award className="w-12 h-12 text-green-600" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Congratulations!</h2>
      <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
        You've successfully completed the onboarding process. Your account is now set up 
        and ready to use. Welcome to the Altheia platform!
      </p>
      
      <div className="bg-green-50 p-6 rounded-lg mb-8 max-w-md mx-auto">
        <h3 className="font-semibold text-green-900 mb-3">What's Next?</h3>
        <div className="space-y-2 text-sm text-green-800">
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Explore the platform dashboard
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Complete your KYC verification
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />
            Start using platform features
          </div>
        </div>
      </div>

      <button 
        onClick={handleComplete}
        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors text-lg"
      >
        Go to Dashboard
      </button>
    </div>
  );
};

// Main OnboardingWizard Component
export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ 
  onComplete, 
  onCancel, 
  initialData 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [onboardingData, setOnboardingData] = useState<Partial<OnboardingData>>(initialData || {});
  const [isLoading, setIsLoading] = useState(false);

  const steps: OnboardingStep[] = [
    {
      id: 'welcome',
      title: 'Welcome',
      description: 'Welcome to Altheia',
      component: WelcomeStep,
      required: true,
      completed: false
    },
    {
      id: 'personal-info',
      title: 'Personal Info',
      description: 'Enter your personal information',
      component: PersonalInfoStep,
      required: true,
      completed: !!onboardingData.personalInfo
    },
    {
      id: 'role-selection',
      title: 'Role Selection',
      description: 'Choose your platform role',
      component: RoleSelectionStep,
      required: true,
      completed: !!onboardingData.roleSelection
    },
    {
      id: 'education',
      title: 'Education',
      description: 'Complete educational modules',
      component: EducationalStep,
      required: true,
      completed: !!onboardingData.educationalProgress
    },
    {
      id: 'security',
      title: 'Security Setup',
      description: 'Configure security settings',
      component: SecuritySetupStep,
      required: true,
      completed: !!onboardingData.securitySetup
    },
    {
      id: 'completion',
      title: 'Complete',
      description: 'Onboarding complete',
      component: CompletionStep,
      required: true,
      completed: false
    }
  ];

  const currentStepData = steps[currentStep];
  const StepComponent = currentStepData.component;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleStepComplete = (stepData: any) => {
    setOnboardingData(prev => ({
      ...prev,
      [currentStepData.id === 'personal-info' ? 'personalInfo' :
       currentStepData.id === 'role-selection' ? 'roleSelection' :
       currentStepData.id === 'education' ? 'educationalProgress' :
       currentStepData.id === 'security' ? 'securitySetup' : currentStepData.id]: stepData
    }));

    // Mark step as completed
    steps[currentStep].completed = true;
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // Simulate API call to save onboarding data
      await new Promise(resolve => setTimeout(resolve, 1000));
      onComplete(onboardingData as OnboardingData);
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const completedSteps = steps.filter(step => step.completed).length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Completing onboarding...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Account Setup</h1>
              <p className="text-gray-600">Complete your onboarding process</p>
            </div>
            {onCancel && (
              <button 
                onClick={onCancel}
                className="text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-700">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-sm text-gray-500">
              {Math.round(progressPercentage)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          
          {/* Step indicators */}
          <div className="flex justify-between mt-4">
            {steps.map((step, index) => (
              <div 
                key={step.id}
                className={`flex flex-col items-center text-xs ${
                  index <= currentStep ? 'text-blue-600' : 'text-gray-400'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${
                  index < currentStep ? 'bg-blue-600 text-white' :
                  index === currentStep ? 'bg-blue-100 text-blue-600 border-2 border-blue-600' :
                  'bg-gray-200 text-gray-400'
                }`}>
                  {index < currentStep ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <span className="text-center max-w-20 leading-tight">{step.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <StepComponent
          onNext={handleNext}
          onPrevious={handlePrevious}
          onComplete={currentStep === steps.length - 1 ? handleComplete : handleStepComplete}
          stepData={
            currentStepData.id === 'personal-info'
              ? onboardingData.personalInfo
              : currentStepData.id === 'role-selection'
              ? onboardingData.roleSelection
              : currentStepData.id === 'education'
              ? onboardingData.educationalProgress
              : currentStepData.id === 'security'
              ? onboardingData.securitySetup
              : undefined
          }
        />
      </div>
    </div>
  );
};

export default OnboardingWizard;
