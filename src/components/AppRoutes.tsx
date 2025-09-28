import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
// Debug utilities
import '../utils/debugUtils';
// Public pages
import { Landing } from '../pages/Landing';
import { Login } from '../pages/Login';
import { OnboardingPage } from '../pages/OnboardingPage';
import IPFSIntegrationTestPage from '../pages/IPFSIntegrationTestPage';
import Faucet from '../pages/Faucet';
// Protected pages
import { Dashboard } from '../pages/Dashboard';
import { AssetDetails } from '../pages/AssetDetails';
import { SubmitPage } from '../pages/SubmitPage';
import { InsightsPage } from '../pages/InsightsPage';
import { AssetListPage } from '../pages/AssetListPage';
import { IssuerVerificationPending, ValidatorVerificationPending } from '../pages/VerificationPending';
// Role-specific pages
import { IssuerRoutes } from '../routes/IssuerRoutes';
import { ValidatorRoutes } from '../routes/ValidatorRoutes';
import { InvestorRoutes } from '../routes/InvestorRoutes';
import { AnalystRoutes } from '../routes/AnalystRoutes';
// Admin components
import { AdminRoutes } from '../routes/AdminRoutes';
// Auth components
import { PermissionProtectedRoute, UnauthorizedPage } from './auth/PermissionProtectedRoute';
// Persona-aware routing
import { PersonaAwareRoute } from './routing/PersonaAwareRoute';

/**
 * App routes with persona-aware stage routing and authentication context
 */
export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/faucet" element={<Faucet />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/ipfs-test" element={<IPFSIntegrationTestPage />} />
      
      {/* Verification Pending Pages */}
      <Route path="/verification-pending/issuer" element={<IssuerVerificationPending />} />
      <Route path="/verification-pending/validator" element={<ValidatorVerificationPending />} />
      
      {/* Persona-Aware Protected Routes with Stage Detection */}
      <Route 
        path="/dashboard" 
        element={
          <PersonaAwareRoute>
            <Dashboard />
          </PersonaAwareRoute>
        }
      />
      
      {/* Asset-related routes with persona awareness */}
      <Route 
        path="/assets/:assetId" 
        element={
          <PermissionProtectedRoute action="read" resource="asset_details">
            <AssetDetails />
          </PermissionProtectedRoute>
        }
      />
      <Route 
        path="/submit" 
        element={
          <PersonaAwareRoute 
            allowedPersonas={['issuer', 'validator', 'analyst']}
            minimumStage={1}
            redirectPath="/dashboard"
          >
            <SubmitPage />
          </PersonaAwareRoute>
        }
      />
      <Route 
        path="/insights" 
        element={
          <PermissionProtectedRoute navigationKey="insights">
            <InsightsPage />
          </PermissionProtectedRoute>
        }
      />
      <Route 
        path="/assets" 
        element={
          <PermissionProtectedRoute 
            customPermissionCheck={(permissions) => {
              // Allow access if user can read any type of assets
              return permissions.hasPermission('read', 'own_assets') ||
                     permissions.hasPermission('read', 'verified_assets') ||
                     permissions.hasPermission('read', 'scored_assets') ||
                     permissions.hasPermission('read', 'pending_assets') ||
                     permissions.hasPermission('read', 'all');
            }}
          >
            <AssetListPage />
          </PermissionProtectedRoute>
        }
      />
      
      {/* Persona-specific Routes with Stage-aware Protection */}
      <Route 
        path="/issuer/*" 
        element={
          <PersonaAwareRoute 
            requiredPersona="issuer" 
            minimumStage={1} 
            redirectPath="/dashboard"
          >
            <IssuerRoutes />
          </PersonaAwareRoute>
        }
      />
      <Route 
        path="/validator/*" 
        element={
          <PersonaAwareRoute 
            requiredPersona="validator" 
            minimumStage={1}
            redirectPath="/dashboard"
          >
            <ValidatorRoutes />
          </PersonaAwareRoute>
        }
      />
      <Route 
        path="/investor/*" 
        element={
          <PersonaAwareRoute 
            requiredPersona="investor" 
            minimumStage={1}
            redirectPath="/dashboard"
          >
            <InvestorRoutes />
          </PersonaAwareRoute>
        }
      />
      <Route 
        path="/analyst/*" 
        element={
          <PersonaAwareRoute 
            requiredPersona="analyst" 
            minimumStage={1}
            redirectPath="/dashboard"
          >
            <AnalystRoutes />
          </PersonaAwareRoute>
        }
      />
      
      {/* Admin Routes - Comprehensive admin journey */}
      <Route 
        path="/admin/*" 
        element={
          <PermissionProtectedRoute requiredRole="admin">
            <AdminRoutes />
          </PermissionProtectedRoute>
        }
      />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};