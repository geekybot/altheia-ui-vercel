import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building, 
  Shield, 
  BarChart3, 
  Wallet,
  CheckCircle,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

interface RegistrationOption {
  role: UserRole;
  title: string;
  description: string;
  requirements: string[];
  benefits: string[];
  icon: React.ReactNode;
  comingSoon?: boolean;
}

const registrationOptions: RegistrationOption[] = [
  {
    role: 'issuer',
    title: 'Asset Issuer',
    description: 'Submit and manage real-world assets for verification and tokenization',
    requirements: [
      'Valid business registration',
      'Legal jurisdiction compliance',
      'Asset ownership documentation',
      'KYC/AML verification'
    ],
    benefits: [
      'Submit assets for verification',
      'Access to global investor base',
      'Transparent scoring process',
      'Revenue from asset tokenization'
    ],
    icon: <Building className="h-8 w-8" />
  },
  {
    role: 'validator',
    title: 'Asset Validator',
    description: 'Verify asset information and earn rewards for quality validation',
    requirements: [
      'Professional credentials',
      'Relevant industry experience',
      'Stake ALTHEIA tokens',
      'Pass validation test'
    ],
    benefits: [
      'Earn validation rewards',
      'Build reputation score',
      'Access to validation queue',
      'Community recognition'
    ],
    icon: <Shield className="h-8 w-8" />
  },
  {
    role: 'analyst',
    title: 'Risk Analyst',
    description: 'Create and apply risk scoring models for verified assets',
    requirements: [
      'Financial analysis background',
      'Risk modeling experience',
      'Portfolio of models',
      'Academic or professional credentials'
    ],
    benefits: [
      'Create scoring models',
      'Earn model usage fees',
      'Academic collaboration',
      'Industry recognition'
    ],
    icon: <BarChart3 className="h-8 w-8" />
  },
  {
    role: 'investor',
    title: 'Investor',
    description: 'Access verified, risk-scored assets for informed investment decisions',
    requirements: [
      'Wallet connection',
      'Basic KYC (for larger investments)',
      'Accept terms of service'
    ],
    benefits: [
      'Access to verified assets',
      'Transparent risk scores',
      'Portfolio management tools',
      'Market insights and analytics'
    ],
    icon: <Wallet className="h-8 w-8" />
  }
];

export const RegistrationFlowPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, isLoading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleRoleSelect = (roleOption: UserRole) => {
    setSelectedRole(roleOption);
    setShowDetails(true);
  };

  const handleStartRegistration = () => {
    if (!selectedRole) return;
    
    // Navigate to appropriate registration flow
    switch (selectedRole) {
      case 'issuer':
        navigate('/issuer/register');
        break;
      case 'validator':
        navigate('/validator/register');
        break;
      case 'analyst':
        navigate('/analyst/register');
        break;
      case 'investor':
        // Investors can start immediately
        navigate('/dashboard');
        break;
      default:
        break;
    }
  };

  const selectedOption = selectedRole ? registrationOptions.find(opt => opt.role === selectedRole) : null;

  if (role) {
    return (
      <Layout>
        <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              You're Already Registered!
            </h1>
            <p className="text-lg text-gray-600 mb-4">
              You are registered as a <Badge variant="success">{role.charAt(0).toUpperCase() + role.slice(1)}</Badge>
            </p>
            <Button onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="py-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {!showDetails ? (
          <>
            {/* Role Selection */}
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Choose Your Role
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Select how you'd like to participate in the Altheia ecosystem. 
                Each role has different requirements and benefits.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {registrationOptions.map((option) => (
                <motion.div
                  key={option.role}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <Card 
                    className="h-full cursor-pointer hover:shadow-lg transition-all duration-300 relative"
                    onClick={() => handleRoleSelect(option.role)}
                  >
                    {option.comingSoon && (
                      <div className="absolute top-4 right-4">
                        <Badge variant="warning">Coming Soon</Badge>
                      </div>
                    )}
                    <CardHeader className="text-center pb-4">
                      <div className="flex justify-center mb-4">
                        <div className="p-4 bg-primary-50 rounded-full text-primary-600">
                          {option.icon}
                        </div>
                      </div>
                      <CardTitle className="text-xl mb-2">{option.title}</CardTitle>
                      <p className="text-gray-600 text-sm">{option.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-sm text-gray-700 mb-2">Key Benefits:</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {option.benefits.slice(0, 3).map((benefit, idx) => (
                              <li key={idx} className="flex items-center">
                                <CheckCircle className="h-3 w-3 text-green-500 mr-2 flex-shrink-0" />
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <Button 
                          variant="outline" 
                          fullWidth 
                          disabled={option.comingSoon}
                          rightIcon={<ArrowRight className="h-4 w-4" />}
                        >
                          {option.comingSoon ? 'Coming Soon' : 'Learn More'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Role Details */}
            <div className="mb-6">
              <Button 
                variant="ghost" 
                onClick={() => setShowDetails(false)}
                className="mb-4"
              >
                ← Back to Role Selection
              </Button>
            </div>

            {selectedOption && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center mb-4">
                        <div className="p-3 bg-primary-50 rounded-full text-primary-600 mr-4">
                          {selectedOption.icon}
                        </div>
                        <div>
                          <CardTitle className="text-2xl">{selectedOption.title}</CardTitle>
                          <p className="text-gray-600">{selectedOption.description}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center">
                          <AlertCircle className="h-5 w-5 text-orange-500 mr-2" />
                          Requirements
                        </h3>
                        <ul className="space-y-2">
                          {selectedOption.requirements.map((req, idx) => (
                            <li key={idx} className="flex items-start">
                              <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 mr-3 flex-shrink-0" />
                              <span className="text-gray-700">{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold mb-3 flex items-center">
                          <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                          Benefits & Opportunities
                        </h3>
                        <ul className="space-y-2">
                          {selectedOption.benefits.map((benefit, idx) => (
                            <li key={idx} className="flex items-start">
                              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                              <span className="text-gray-700">{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <Card className="sticky top-8">
                    <CardHeader>
                      <CardTitle>Ready to Get Started?</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-gray-600">
                        Start your registration process as a{' '}
                        <span className="font-semibold">{selectedOption.title}</span>.
                      </p>
                      
                      {selectedOption.role === 'investor' && (
                        <div className="bg-green-50 border border-green-200 rounded-md p-3">
                          <p className="text-sm text-green-700 font-medium">
                            🎉 Quick Start Available
                          </p>
                          <p className="text-xs text-green-600 mt-1">
                            As an investor, you can start exploring immediately!
                          </p>
                        </div>
                      )}

                      {selectedOption.comingSoon ? (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                          <p className="text-sm text-yellow-700 font-medium">
                            🚧 Coming Soon
                          </p>
                          <p className="text-xs text-yellow-600 mt-1">
                            This registration flow is being developed. Check back soon!
                          </p>
                        </div>
                      ) : (
                        <Button 
                          fullWidth 
                          onClick={handleStartRegistration}
                          disabled={isLoading}
                          rightIcon={<ArrowRight className="h-4 w-4" />}
                        >
                          {isLoading ? 'Loading...' : 'Start Registration'}
                        </Button>
                      )}

                      <div className="pt-2 border-t">
                        <p className="text-xs text-gray-500">
                          Have questions? Visit our{' '}
                          <a href="/docs" className="text-primary-600 hover:underline">
                            documentation
                          </a>
                          {' '}or{' '}
                          <a href="/support" className="text-primary-600 hover:underline">
                            contact support
                          </a>.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};
