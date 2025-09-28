import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppStore } from './store';
import { useAccount } from './hooks/contracts';
import { useAuth } from './hooks/useAuth';
// Public pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { OnboardingPage } from './pages/OnboardingPage';
// Protected pages
import { Dashboard } from './pages/Dashboard';
import { AssetDetails } from './pages/AssetDetails';
import { SubmitPage } from './pages/SubmitPage';
import { InsightsPage } from './pages/InsightsPage';
import { AssetListPage } from './pages/AssetListPage';
import { AuthTestPage } from './pages/AuthTestPage';
import { RegistrationFlowPage } from './pages/RegistrationFlowPage';
// Role-specific pages
import { IssuerRoutes } from './routes/IssuerRoutes';
import { ValidatorRoutes } from './routes/ValidatorRoutes.tsx';
import { InvestorRoutes } from './routes/InvestorRoutes.tsx';
import { AnalystRoutes } from './routes/AnalystRoutes.tsx';
// Auth components
import { PermissionProtectedRoute, UnauthorizedPage } from './components/auth/PermissionProtectedRoute';

function App() {
  const { setWalletAddress, setWalletLocked, walletAddress, isWalletLocked } = useAppStore();
  const { address, isConnected } = useAccount();
  const { handleWalletConnectionChange } = useAuth();

  // Handle wallet connection/disconnection with enhanced authentication
  useEffect(() => {
    handleWalletConnectionChange(isConnected, address);
  }, [isConnected, address, handleWalletConnectionChange]);

  // Legacy wallet state management for existing components
  useEffect(() => {
    if (isConnected && address) {
      // Wallet is connected and unlocked
      if (address !== walletAddress) {
        setWalletAddress(address);
      }
      if (isWalletLocked) {
        setWalletLocked(false);
      }
    } else if (!isConnected && walletAddress) {
      // Wallet is disconnected - mark as locked but keep user session
      setWalletAddress(null);
      setWalletLocked(true);
    }
  }, [isConnected, address, walletAddress, isWalletLocked, setWalletAddress, setWalletLocked]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/auth-test" element={<AuthTestPage />} />
        <Route path="/register" element={<RegistrationFlowPage />} />
        
        {/* General Protected Routes with Permission Checks */}
        <Route 
          path="/dashboard" 
          element={
            <PermissionProtectedRoute navigationKey="dashboard">
              <Dashboard />
            </PermissionProtectedRoute>
          }
        />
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
            <PermissionProtectedRoute navigationKey="submit">
              <SubmitPage />
            </PermissionProtectedRoute>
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
            <PermissionProtectedRoute action="read" resource="assets">
              <AssetListPage />
            </PermissionProtectedRoute>
          }
        />
        
        {/* Role-specific Routes with Enhanced Protection */}
        <Route 
          path="/issuer/*" 
          element={
            <PermissionProtectedRoute requiredRole="issuer" action="access" resource="issuer_dashboard">
              <IssuerRoutes />
            </PermissionProtectedRoute>
          }
        />
        <Route 
          path="/validator/*" 
          element={
            <PermissionProtectedRoute requiredRole="validator" action="access" resource="validator_dashboard">
              <ValidatorRoutes />
            </PermissionProtectedRoute>
          }
        />
        <Route 
          path="/investor/*" 
          element={
            <PermissionProtectedRoute requiredRole="investor" action="access" resource="investor_dashboard">
              <InvestorRoutes />
            </PermissionProtectedRoute>
          }
        />
        <Route 
          path="/analyst/*" 
          element={
            <PermissionProtectedRoute requiredRole="analyst" action="access" resource="analyst_dashboard">
              <AnalystRoutes />
            </PermissionProtectedRoute>
          }
        />
        
        {/* Admin Routes */}
        <Route 
          path="/admin/*" 
          element={
            <PermissionProtectedRoute requiredRole="admin" action="manage" resource="all">
              <div className="p-8 text-center">
                <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>
                <p className="text-gray-600">Admin dashboard coming soon...</p>
              </div>
            </PermissionProtectedRoute>
          }
        />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;