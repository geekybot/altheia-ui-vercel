import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppStore } from './store';
import { useAccount } from './hooks/contracts';
// Public pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { OnboardingPage } from './pages/OnboardingPage';
import IPFSIntegrationTestPage from './pages/IPFSIntegrationTestPage';
import Faucet from './pages/Faucet';
// Protected pages
import { Dashboard } from './pages/Dashboard';
import { AssetDetails } from './pages/AssetDetails';
import { SubmitPage } from './pages/SubmitPage';
import { InsightsPage } from './pages/InsightsPage';
import { AssetListPage } from './pages/AssetListPage';
// Role-specific pages
import { IssuerRoutes } from './routes/IssuerRoutes';
import { ValidatorRoutes } from './routes/ValidatorRoutes.tsx';
import { InvestorRoutes } from './routes/InvestorRoutes.tsx';
import { AnalystRoutes } from './routes/AnalystRoutes.tsx';
import { AdminRoutes } from './routes/AdminRoutes';
// Auth components
import { ProtectedRoute } from './components/auth/ProtectedRoute';

function App() {
  const { setWalletAddress, setWalletLocked, walletAddress, isWalletLocked, isAuthenticated } = useAppStore();
  const { address, isConnected } = useAccount();

  // Handle wallet connection/disconnection (but not logout on lock)
  useEffect(() => {
    if (isConnected && address) {
      // Wallet is connected and unlocked
      if (address !== walletAddress) {
        setWalletAddress(address);
      }
      if (isWalletLocked) {
        setWalletLocked(false);
      }
    } else if (!isConnected && walletAddress && isAuthenticated) {
      // Only handle wallet lock if user is still authenticated
      // This prevents interference with logout process
      setWalletAddress(null);
      setWalletLocked(true);
    }
  }, [isConnected, address, walletAddress, isWalletLocked, isAuthenticated, setWalletAddress, setWalletLocked]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/faucet" element={<Faucet />} />
        <Route path="/ipfs-test" element={<IPFSIntegrationTestPage />} />
        {/* General Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/assets/:assetId" 
          element={
            <ProtectedRoute>
              <AssetDetails />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/submit" 
          element={
            <ProtectedRoute>
              <SubmitPage />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/insights" 
          element={
            <ProtectedRoute>
              <InsightsPage />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/assets" 
          element={
            <ProtectedRoute>
              <AssetListPage />
            </ProtectedRoute>
          }
        />
        {/* Role-specific Routes */}
        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminRoutes />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/issuer/*" 
          element={
            <ProtectedRoute requiredRole="issuer">
              <IssuerRoutes />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/validator/*" 
          element={
            <ProtectedRoute requiredRole="validator">
              <ValidatorRoutes />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/investor/*" 
          element={
            <ProtectedRoute requiredRole="investor">
              <InvestorRoutes />
            </ProtectedRoute>
          }
        />
        <Route 
          path="/analyst/*" 
          element={
            <ProtectedRoute requiredRole="analyst">
              <AnalystRoutes />
            </ProtectedRoute>
          }
        />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;