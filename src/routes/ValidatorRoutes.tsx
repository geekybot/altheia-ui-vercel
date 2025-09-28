import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { PersonaAwareRoute } from '../components/routing/PersonaAwareRoute';
import { AssetAnalysisWorkspace } from '../components/validator/AssetAnalysisWorkspace';
import { ValidatorRegistrationStage } from '../components/validator/stages/ValidatorRegistrationStage';
import { ValidatorPendingApprovalStage } from '../components/validator/stages/ValidatorPendingApprovalStage';
import { ValidatorActiveDashboardStage } from '../components/validator/stages/ValidatorActiveDashboardStage';
import { AssetDetails } from '../pages/AssetDetails';
import { useValidatorOperations } from '../hooks/contracts/useValidatorOperations';
import { Asset } from '../types';

// Mock asset data for testing
const mockAsset: Asset = {
  id: '1',
  name: 'Manhattan Office Building',
  tokenAddress: '0x1234567890abcdef',
  assetType: 'real-estate',
  jurisdiction: 'US',
  maturity: '2029-12-31',
  yieldRate: 8.5,
  backing: 'Manhattan commercial property with verified tenants',
  documents: [
    {
      id: 'doc-1',
      name: 'Property Deed',
      type: 'legal',
      url: '/docs/deed.pdf',
      uploadedAt: new Date()
    }
  ],
  status: 'pending',
  issuerId: 'issuer-1',
  createdAt: new Date(),
  updatedAt: new Date()
};

const AnalysisPage = () => (
  <AssetAnalysisWorkspace
    asset={mockAsset}
    onAnalysisComplete={(analysis) => {
      console.log('Analysis completed:', analysis);
    }}
    onSaveProgress={(analysis) => {
      console.log('Progress saved:', analysis);
    }}
  />
);

// Stage-aware validator dashboard component
const ValidatorDashboardHandler: React.FC = () => {
  const { validatorInfo, isLoading } = useValidatorOperations();
  
  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  // Stage 1: Not registered as validator
  if (!validatorInfo || !validatorInfo.isRegistered) {
    return <ValidatorRegistrationStage />;
  }
  
  // Stage 2: Registered but not active (pending admin approval)
  if (validatorInfo.isRegistered && !validatorInfo.isActive) {
    return <ValidatorPendingApprovalStage />;
  }
  
  // Stage 3: Active validator dashboard
  if (validatorInfo.isRegistered && validatorInfo.isActive) {
    return <ValidatorActiveDashboardStage />;
  }
  
  // Fallback to registration stage
  return <ValidatorRegistrationStage />;
};

export const ValidatorRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/validator/dashboard" replace />} />
      
      {/* Stage-aware dashboard routing */}
      <Route 
        path="/dashboard" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <ValidatorDashboardHandler />
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      {/* Individual stage routes for direct access */}
      <Route 
        path="/register" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <ValidatorRegistrationStage />
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      <Route 
        path="/pending" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <ValidatorPendingApprovalStage />
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      <Route 
        path="/active" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <ValidatorActiveDashboardStage />
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      {/* Asset analysis and scoring workflows */}
      <Route 
        path="/analysis" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <AnalysisPage />
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      <Route 
        path="/analysis/:assetId" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <AnalysisPage />
            </Layout>
          </PersonaAwareRoute>
        } 
      />

      {/* Asset details view for validators */}
      <Route 
        path="/assets/:assetId" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <AssetDetails />
          </PersonaAwareRoute>
        } 
      />

      {/* Additional validator-specific routes */}
      <Route 
        path="/stake" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Stake Management</h1>
                <p className="text-gray-600">Stake management interface coming soon...</p>
              </div>
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      <Route 
        path="/analytics" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Performance Analytics</h1>
                <p className="text-gray-600">Performance analytics dashboard coming soon...</p>
              </div>
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      <Route 
        path="/history" 
        element={
          <PersonaAwareRoute requiredPersona="validator">
            <Layout>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Scoring History</h1>
                <p className="text-gray-600">Scoring history interface coming soon...</p>
              </div>
            </Layout>
          </PersonaAwareRoute>
        } 
      />
      
      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/validator/dashboard" replace />} />
    </Routes>
  );
};
