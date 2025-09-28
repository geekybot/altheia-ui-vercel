import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Shield, 
  TrendingUp, 
  Check, 
  ArrowRight, 
  Info,
  Clock,
  DollarSign
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../../types';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { IssuerRegistration } from './IssuerRegistration';
import { ValidatorRegistration } from './ValidatorRegistration';
import { useAppStore } from '../../store';
import { roleDetectionService } from '../../services/roleDetectionService';

interface OnboardingOption {
  id: UserRole;
  title: string;
  description: string;
  longDescription: string;
  icon: React.ComponentType<{ className?: string }>;
  features: string[];
  requirements: string[];
  timeToSetup: string;
  minInvestment?: string;
  bgColor: string;
  borderColor: string;
  iconColor: string;
  buttonColor: string;
}

export const OnboardingSelector: React.FC = () => {
  const navigate = useNavigate();
  const { address, role, isRegistered, isAuthenticated, user } = useAuth();
  const { setRole } = useAppStore();
  const [selectedOption, setSelectedOption] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showRegistration, setShowRegistration] = useState<'issuer' | 'validator' | null>(null);

  console.log('OnboardingSelector: Component state:', {
    address,
    role,
    isRegistered,
    isAuthenticated,
    user,
    hasRole: !!role,
    isAdmin: role === 'admin'
  });

  // Check for admin user and redirect immediately
  useEffect(() => {
    console.log('OnboardingSelector: Checking for admin user:', {
      role,
      isRegistered,
      address,
      isAdmin: role === 'admin'
    });
    
    // Admin users should be redirected immediately regardless of isRegistered status
    // since admin role detection automatically sets isRegistered: true
    if (role === 'admin') {
      console.log('OnboardingSelector: Admin user detected, redirecting to admin dashboard');
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    
    // Also check if user already has any non-admin role and is registered, redirect to dashboard
    if (role && isRegistered) {
      console.log(`OnboardingSelector: User with role ${role} already registered, redirecting to dashboard`);
      navigate('/dashboard', { replace: true });
      return;
    }
  }, [role, isRegistered, navigate, address]);

  const options: OnboardingOption[] = [
    {
      id: 'issuer',
      title: 'Asset Issuer',
      description: 'Tokenize and submit real-world assets for verification',
      longDescription: 'Submit real estate and other physical assets to the Altheia protocol for tokenization. Manage your asset portfolio and track verification progress.',
      icon: FileText,
      features: [
        'Submit real estate assets',
        'Track verification progress', 
        'Manage asset portfolio',
        'Compliance management',
        'Revenue tracking'
      ],
      requirements: [
        'Business registration',
        'KYC/AML verification',
        'Jurisdiction compliance',
        'Asset documentation'
      ],
      timeToSetup: '2-5 business days',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-600',
      buttonColor: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      id: 'validator',
      title: 'Risk Validator',
      description: 'Assess and score asset risk while earning ALT rewards',
      longDescription: 'Stake ALT tokens to become a validator. Score asset risk, earn rewards for accurate assessments, and help maintain network integrity.',
      icon: Shield,
      features: [
        'Score asset risk',
        'Earn ALT token rewards',
        'Build reputation score',
        'Consensus participation',
        'Dispute resolution'
      ],
      requirements: [
        'Minimum 1,000 ALT tokens',
        'Risk assessment experience',
        'Staking commitment',
        'Performance bonding'
      ],
      timeToSetup: '1-2 hours',
      minInvestment: '1,000 ALT tokens',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      iconColor: 'text-green-600',
      buttonColor: 'bg-green-600 hover:bg-green-700'
    },
    {
      id: 'investor',
      title: 'Investor',
      description: 'Discover and invest in verified tokenized assets',
      longDescription: 'Browse and invest in risk-scored, verified real estate assets. Build a diversified portfolio of tokenized real-world assets.',
      icon: TrendingUp,
      features: [
        'Browse verified assets',
        'Portfolio management',
        'Performance tracking',
        'Yield optimization',
        'Risk analytics'
      ],
      requirements: [
        'Wallet connection',
        'Identity verification',
        'Investment funds'
      ],
      timeToSetup: 'Immediate',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      iconColor: 'text-purple-600',
      buttonColor: 'bg-purple-600 hover:bg-purple-700'
    }
  ];

  const handleOptionSelect = (option: OnboardingOption) => {
    setSelectedOption(option.id);
  };

  const handleContinue = async () => {
    if (!selectedOption) return;

    setIsLoading(true);

    try {
      // Route to appropriate registration/onboarding flow
      switch (selectedOption) {
        case 'issuer':
          setShowRegistration('issuer');
          break;
        case 'validator':
          setShowRegistration('validator');
          break;
        case 'investor':
          // Investors can start immediately - set role and go to dashboard
          console.log('OnboardingSelector: Setting investor role and navigating to dashboard');
          console.log('OnboardingSelector: Current address:', address);
          
          // Set role in store
          setRole('investor');
          
          // Also set manual role in role detection service to prevent override
          if (address) {
            roleDetectionService.setManualRole(address, 'investor');
          }
          
          console.log('OnboardingSelector: Role set, now navigating...');
          // Use setTimeout to ensure state updates are processed before navigation
          setTimeout(() => {
            navigate('/dashboard');
            console.log('OnboardingSelector: Navigation called');
          }, 100);
          break;
        default:
          navigate('/dashboard');
      }
    } catch (error) {
      console.error('Failed to continue with onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegistrationComplete = () => {
    setShowRegistration(null);
    setSelectedOption(null);
    // Refresh auth state and redirect to dashboard
    navigate('/dashboard');
  };

  const handleRegistrationCancel = () => {
    setShowRegistration(null);
    setSelectedOption(null);
  };

  // Determine what content to render
  let content: React.ReactNode;

  if (showRegistration === 'issuer') {
    content = (
      <IssuerRegistration
        onRegistrationComplete={handleRegistrationComplete}
        onCancel={handleRegistrationCancel}
      />
    );
  } else if (showRegistration === 'validator') {
    content = (
      <ValidatorRegistration
        onRegistrationComplete={handleRegistrationComplete}
        onCancel={handleRegistrationCancel}
      />
    );
  } else {
    content = (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to Altheia Protocol
            </h1>
            <p className="text-xl text-gray-600 mb-2">
              Choose how you want to participate in our ecosystem
            </p>
            <p className="text-sm text-gray-500">
              Connected wallet: <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                {address?.slice(0, 6)}...{address?.slice(-4)}
              </code>
            </p>
          </motion.div>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {options.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Card 
                className={`cursor-pointer transition-all duration-300 h-full ${
                  selectedOption === option.id 
                    ? `ring-2 ring-offset-2 ${option.borderColor.replace('border-', 'ring-')} ${option.bgColor}` 
                    : 'hover:shadow-lg hover:shadow-gray-200/50'
                }`}
                onClick={() => handleOptionSelect(option)}
              >
                <CardContent className="p-8">
                  {/* Icon and Title */}
                  <div className="text-center mb-6">
                    <div className={`inline-flex p-4 rounded-2xl ${option.bgColor} mb-4`}>
                      <option.icon className={`w-8 h-8 ${option.iconColor}`} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {option.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {option.description}
                    </p>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {option.longDescription}
                    </p>
                  </div>

                  {/* Setup Info */}
                  <div className="mb-6 space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>Setup time: {option.timeToSetup}</span>
                    </div>
                    {option.minInvestment && (
                      <div className="flex items-center text-sm text-gray-600">
                        <DollarSign className="w-4 h-4 mr-2" />
                        <span>Minimum: {option.minInvestment}</span>
                      </div>
                    )}
                  </div>

                  {/* Features */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <Check className="w-4 h-4 mr-2 text-green-500" />
                      What you can do
                    </h4>
                    <div className="space-y-2">
                      {option.features.map(feature => (
                        <div key={feature} className="flex items-center text-sm text-gray-600">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-3 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Requirements */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <Info className="w-4 h-4 mr-2 text-blue-500" />
                      Requirements
                    </h4>
                    <div className="space-y-2">
                      {option.requirements.map(requirement => (
                        <div key={requirement} className="flex items-center text-sm text-gray-600">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-3 flex-shrink-0" />
                          <span>{requirement}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Selection Indicator */}
                  {selectedOption === option.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <Badge className={`${option.buttonColor} text-white border-0`}>
                        <Check className="w-4 h-4 mr-1" />
                        Selected
                      </Badge>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Continue Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center"
        >
          <Button
            onClick={handleContinue}
            disabled={!selectedOption || isLoading}
            className="px-8 py-3 text-lg font-semibold"
            size="lg"
          >
            {isLoading ? (
              'Setting up...'
            ) : selectedOption ? (
              <>
                Continue as {options.find(o => o.id === selectedOption)?.title}
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            ) : (
              'Select an option to continue'
            )}
          </Button>
          
          {selectedOption && (
            <p className="text-sm text-gray-500 mt-4">
              You can change your role later in your account settings
            </p>
          )}
        </motion.div>
      </div>
    </div>
      );
    }

    return content;
};
