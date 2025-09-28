import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';

// Issuer Stage Components
import { IssuerRegistrationStage } from '../components/issuer/stages/IssuerRegistrationStage';
import { IssuerPendingApprovalStage } from '../components/issuer/stages/IssuerPendingApprovalStage';
import { IssuerApprovedDashboard } from '../components/issuer/stages/IssuerApprovedDashboard';
import { IssuerAssetSubmissionStage } from '../components/issuer/stages/IssuerAssetSubmissionStage';
import { IssuerOracleTrackingStage } from '../components/issuer/stages/IssuerOracleTrackingStage';
import { IssuerActiveManagementStage } from '../components/issuer/stages/IssuerActiveManagementStage';

// Legacy components
import { AssetSubmissionWizard } from '../components/issuer/AssetSubmissionWizard';
import { DocumentUploadCenter } from '../components/shared/DocumentUploadCenter';

// Hooks
import { useRoleTransitions } from '../hooks/contracts/useRoleTransitions';

// Placeholder components for features to be implemented
const CompliancePage = () => (
  <Layout>
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Compliance Management</h1>
      <p className="text-gray-600">Compliance tools and reporting coming soon...</p>
    </div>
  </Layout>
);

const PerformancePage = () => (
  <Layout>
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Performance Analytics</h1>
      <p className="text-gray-600">Performance tracking and analytics coming soon...</p>
    </div>
  </Layout>
);

const SubmitAssetPage = () => {
  const handleSubmit = async (data: any) => {
    console.log('Asset submission data:', data);
    // In a real app, this would submit to the blockchain/API
  };

  const handleCancel = () => {
    window.history.back();
  };

  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AssetSubmissionWizard 
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </div>
    </Layout>
  );
};

const DocumentsPage = () => {
  const handleDocumentsChange = (documents: any[]) => {
    console.log('Documents updated:', documents);
    // In a real app, this would save to state/API
  };

  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Document Management</h1>
        <DocumentUploadCenter 
          onDocumentsChange={handleDocumentsChange}
        />
      </div>
    </Layout>
  );
};

/**
 * Smart routing component that directs users to appropriate stage
 */
const IssuerStageRouter: React.FC = () => {
  const { getPersonaStage, isIssuerPendingApproval, isIssuerVerified } = useRoleTransitions();
  const [currentStage, setCurrentStage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const detectStage = async () => {
      try {
        const result = await getPersonaStage();
        if (result?.persona === 'issuer') {
          setCurrentStage(result.stage);
        } else {
          // Check specific states
          const isPending = await isIssuerPendingApproval();
          const isVerified = await isIssuerVerified();
          
          if (isPending) {
            setCurrentStage('pending_approval');
          } else if (isVerified) {
            setCurrentStage('verified');
          } else {
            setCurrentStage('registration');
          }
        }
      } catch (error) {
        console.error('Failed to detect issuer stage:', error);
        setCurrentStage('registration'); // Default to registration
      } finally {
        setIsLoading(false);
      }
    };

    detectStage();
  }, [getPersonaStage, isIssuerPendingApproval, isIssuerVerified]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  // Route to appropriate stage component
  switch (currentStage) {
    case 'registration':
      return <IssuerRegistrationStage />;
    case 'pending_approval':
      return <IssuerPendingApprovalStage />;
    case 'verified':
    case 'approved':
    case 'active':
      return <IssuerApprovedDashboard />;
    default:
      return <IssuerRegistrationStage />;
  }
};

export const IssuerRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Stage-aware dashboard routing */}
      <Route path="/dashboard" element={<IssuerStageRouter />} />
      
      {/* Stage-specific routes */}
      <Route path="/register" element={<IssuerRegistrationStage />} />
      <Route path="/pending" element={<IssuerPendingApprovalStage />} />
      <Route path="/approved" element={<IssuerApprovedDashboard />} />
      
      {/* Asset management routes */}
      <Route path="/submit-asset" element={<IssuerAssetSubmissionStage />} />
      <Route path="/assets" element={<IssuerActiveManagementStage />} />
      <Route path="/assets/:assetId" element={<IssuerOracleTrackingStage />} />
      
      {/* Legacy routes */}
      <Route path="/submit-asset-legacy" element={<SubmitAssetPage />} />
      <Route path="/documents" element={<DocumentsPage />} />
      <Route path="/compliance" element={<CompliancePage />} />
      <Route path="/performance" element={<PerformancePage />} />
      
      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/issuer/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/issuer/dashboard" replace />} />
    </Routes>
  );
};
