import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

interface VerificationPendingProps {
  role: UserRole;
}

export const VerificationPending: React.FC<VerificationPendingProps> = ({ role }) => {
  const navigate = useNavigate();
  const { refreshRole, isLoading, userData } = useAuth();

  const handleRefresh = async () => {
    await refreshRole();
    // The useEffect in ConnectWallet should handle the redirect if verification is complete
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const getRoleConfig = () => {
    switch (role) {
      case 'issuer':
        return {
          title: 'Issuer Verification Pending',
          description: 'Your issuer registration is under review by our admin team.',
          icon: <Clock className="h-12 w-12 text-orange-500" />,
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          badgeColor: 'bg-orange-100 text-orange-800',
          nextSteps: [
            'Admin team reviews your KYC/AML documentation',
            'Business registration details are verified', 
            'Compliance requirements are checked',
            'You will receive email notification when approved'
          ],
          estimatedTime: '1-3 business days',
          registrationDate: userData?.registrationDate
        };
      case 'validator':
        return {
          title: 'Validator Verification Pending',
          description: 'Your validator registration is under review by our admin team.',
          icon: <Clock className="h-12 w-12 text-blue-500" />,
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          badgeColor: 'bg-blue-100 text-blue-800',
          nextSteps: [
            'Admin team reviews your validator qualifications',
            'Stake amount and reputation are verified',
            'Technical setup is validated',
            'You will receive email notification when approved'
          ],
          estimatedTime: '1-3 business days',
          registrationDate: userData?.registrationDate
        };
      default:
        return {
          title: 'Verification Pending',
          description: 'Your registration is under review.',
          icon: <Clock className="h-12 w-12 text-gray-500" />,
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          badgeColor: 'bg-gray-100 text-gray-800',
          nextSteps: ['Please wait for admin approval'],
          estimatedTime: '1-3 business days',
          registrationDate: null
        };
    }
  };

  const config = getRoleConfig();

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl w-full"
        >
          <Card className={`${config.borderColor} border-2`}>
            <CardHeader className={`${config.bgColor} text-center`}>
              <div className="flex justify-center mb-4">
                {config.icon}
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">
                {config.title}
              </CardTitle>
              <Badge className={`${config.badgeColor} mx-auto`}>
                Pending Verification
              </Badge>
            </CardHeader>

            <CardContent className="p-8">
              <div className="text-center mb-8">
                <p className="text-gray-600 text-lg mb-4">
                  {config.description}
                </p>
                <div className="flex justify-center items-center space-x-4 mb-6">
                  <div className="text-sm text-gray-500">
                    <strong>Estimated Review Time:</strong> {config.estimatedTime}
                  </div>
                </div>
              </div>

              {/* Registration Details */}
              {config.registrationDate && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">Registration Details</h4>
                  <div className="text-sm text-gray-600">
                    <div>Submitted: {new Date(config.registrationDate).toLocaleDateString()}</div>
                    <div>Status: Under Review</div>
                  </div>
                </div>
              )}

              {/* Next Steps */}
              <div className="mb-8">
                <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  What happens next:
                </h4>
                <ul className="space-y-3">
                  {config.nextSteps.map((step, index) => (
                    <li key={index} className="flex items-start text-sm text-gray-600">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-medium flex items-center justify-center mr-3 mt-0.5">
                        {index + 1}
                      </div>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Important Notice */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="text-yellow-800 font-medium mb-1">Important Notice</p>
                    <p className="text-yellow-700">
                      Please do not create multiple accounts or submit duplicate registrations. 
                      This may delay your verification process.
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleRefresh}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  {isLoading ? 'Checking...' : 'Check Status'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleGoHome}
                  className="flex-1"
                >
                  Return Home
                </Button>
              </div>

              {/* Contact Support */}
              <div className="mt-8 text-center text-sm text-gray-500">
                <p>
                  Need help? Contact our support team at{' '}
                  <a href="mailto:support@altheia.com" className="text-blue-600 hover:underline">
                    support@altheia.com
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

// Specific components for each role
export const IssuerVerificationPending: React.FC = () => (
  <VerificationPending role="issuer" />
);

export const ValidatorVerificationPending: React.FC = () => (
  <VerificationPending role="validator" />
);
