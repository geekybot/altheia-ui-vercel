import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { PersonaAwareRoute } from '../components/routing/PersonaAwareRoute';
import { AdminDashboardStage } from '../components/admin/stages/AdminDashboardStage';
import { AssetDetails } from '../pages/AssetDetails';
import { useAdminOperations } from '../hooks/contracts/useAdminOperations';

// Stage-aware admin dashboard component
const AdminDashboardHandler: React.FC = () => {
  const { isLoadingMetrics } = useAdminOperations();
  
  // Show loading state
  if (isLoadingMetrics) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  // Admin users have immediate access to the dashboard
  // No progressive stages like issuers/validators
  return <AdminDashboardStage />;
};

export const AdminRoutes: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
        
        {/* Main admin dashboard */}
        <Route 
          path="/dashboard" 
          element={
            <PersonaAwareRoute requiredPersona="admin" minimumStage={0}>
              <AdminDashboardHandler />
            </PersonaAwareRoute>
          } 
        />
        
        {/* Admin-specific routes */}
        <Route 
          path="/approvals" 
          element={
            <PersonaAwareRoute requiredPersona="admin" minimumStage={0}>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Approval Management</h1>
                <p className="text-gray-600">Detailed approval interface coming soon...</p>
              </div>
            </PersonaAwareRoute>
          } 
        />
        
        <Route 
          path="/disputes" 
          element={
            <PersonaAwareRoute requiredPersona="admin" minimumStage={0}>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Dispute Resolution</h1>
                <p className="text-gray-600">Dispute resolution interface coming soon...</p>
              </div>
            </PersonaAwareRoute>
          } 
        />
        
        <Route 
          path="/system" 
          element={
            <PersonaAwareRoute requiredPersona="admin" minimumStage={0}>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">System Health</h1>
                <p className="text-gray-600">System monitoring interface coming soon...</p>
              </div>
            </PersonaAwareRoute>
          } 
        />
        
        <Route 
          path="/settings" 
          element={
            <PersonaAwareRoute requiredPersona="admin" minimumStage={0}>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Admin Settings</h1>
                <p className="text-gray-600">Admin configuration interface coming soon...</p>
              </div>
            </PersonaAwareRoute>
          } 
        />
        
        <Route 
          path="/analytics" 
          element={
            <PersonaAwareRoute requiredPersona="admin" minimumStage={0}>
              <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Platform Analytics</h1>
                <p className="text-gray-600">Analytics dashboard coming soon...</p>
              </div>
            </PersonaAwareRoute>
          } 
        />

        {/* Asset details view for admins */}
        <Route 
          path="/assets/:assetId" 
          element={
            <PersonaAwareRoute requiredPersona="admin" minimumStage={0}>
              <AssetDetails />
            </PersonaAwareRoute>
          } 
        />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </Layout>
  );
};
