import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, RefreshCw, Mail, Phone } from 'lucide-react';
import { Layout } from '../../layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { useRoleTransitions } from '../../../hooks/contracts/useRoleTransitions';

interface BusinessInfo {
  businessName: string;
  businessType: string;
  jurisdiction: string;
  registrationNumber: string;
  contactEmail: string;
  contactPhone: string;
  businessAddress: string;
  description: string;
  website?: string;
}

/**
 * Stage 2: Pending Admin Approval Dashboard
 * User waits for admin approval with status polling and support options
 */
export const IssuerPendingApprovalStage: React.FC = () => {
  const navigate = useNavigate();
  const { isIssuerVerified } = useRoleTransitions();
  
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date>(new Date());
  const [estimatedWaitTime] = useState('2-5 business days');
  
  useEffect(() => {
    // Load business info from local storage
    const stored = localStorage.getItem('issuer_business_info');
    if (stored) {
      setBusinessInfo(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    // Auto-poll for approval status every 30 seconds
    const pollInterval = setInterval(async () => {
      await checkApprovalStatus();
    }, 30000);

    return () => clearInterval(pollInterval);
  }, []);

  const checkApprovalStatus = async () => {
    setIsPolling(true);
    try {
      const isVerified = await isIssuerVerified();
      if (isVerified) {
        navigate('/dashboard'); // PersonaAwareRoute will handle the redirect to verified stage
      }
      setLastChecked(new Date());
    } catch (error) {
      console.error('Failed to check approval status:', error);
    } finally {
      setIsPolling(false);
    }
  };

  const handleContactSupport = () => {
    // Open support contact modal or redirect to support
    window.open('mailto:support@altheia.com?subject=Issuer Application Status Inquiry', '_blank');
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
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
            <Clock className="h-16 w-16 text-amber-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Application Under Review
            </h1>
            <p className="text-lg text-gray-600">
              Your issuer application is being reviewed by our admin team
            </p>
          </div>

          {/* Status Overview */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-amber-600" />
                <span>Application Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-6 w-6 text-amber-600" />
                    <div>
                      <h3 className="font-semibold text-amber-800">Under Review</h3>
                      <p className="text-sm text-amber-700">
                        Your application is currently being processed
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-amber-800">Estimated time:</p>
                    <p className="text-sm text-amber-700">{estimatedWaitTime}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Last status check: {getTimeAgo(lastChecked)}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={checkApprovalStatus}
                    disabled={isPolling}
                    className="flex items-center space-x-1"
                  >
                    <RefreshCw className={`h-4 w-4 ${isPolling ? 'animate-spin' : ''}`} />
                    <span>{isPolling ? 'Checking...' : 'Check Now'}</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Application Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Step 1: Submitted */}
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">Application Submitted</h3>
                    <p className="text-sm text-gray-600">Your registration has been received</p>
                  </div>
                  <div className="text-sm text-gray-500">Complete</div>
                </div>

                {/* Step 2: Under Review */}
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <Clock className="h-6 w-6 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">Admin Review</h3>
                    <p className="text-sm text-gray-600">Our team is verifying your information</p>
                  </div>
                  <div className="text-sm text-amber-600">In Progress</div>
                </div>

                {/* Step 3: Approval */}
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-6 w-6 rounded-full border-2 border-gray-300"></div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-400">Approval & Access Grant</h3>
                    <p className="text-sm text-gray-400">Full platform access will be granted</p>
                  </div>
                  <div className="text-sm text-gray-400">Pending</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Application Details */}
          {businessInfo && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Application Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Business Information</h3>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Business Name:</span>
                        <span className="ml-2 text-gray-600">{businessInfo.businessName}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Type:</span>
                        <span className="ml-2 text-gray-600">{businessInfo.businessType}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Jurisdiction:</span>
                        <span className="ml-2 text-gray-600">{businessInfo.jurisdiction}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Registration #:</span>
                        <span className="ml-2 text-gray-600">{businessInfo.registrationNumber}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Contact Information</h3>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Email:</span>
                        <span className="ml-2 text-gray-600">{businessInfo.contactEmail}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Phone:</span>
                        <span className="ml-2 text-gray-600">{businessInfo.contactPhone}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Address:</span>
                        <span className="ml-2 text-gray-600">{businessInfo.businessAddress}</span>
                      </div>
                      {businessInfo.website && (
                        <div>
                          <span className="font-medium text-gray-700">Website:</span>
                          <span className="ml-2 text-gray-600">{businessInfo.website}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Support Options */}
          <Card>
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-600">
                  If you have questions about your application status or need to provide additional information, 
                  our support team is here to help.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    variant="outline"
                    onClick={handleContactSupport}
                    className="flex items-center space-x-2"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Contact Support</span>
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => window.open('tel:+1-555-ALTHEIA', '_blank')}
                    className="flex items-center space-x-2"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Support</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};
