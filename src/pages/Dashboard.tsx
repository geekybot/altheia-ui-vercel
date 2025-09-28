import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { useAppStore } from '../store';
import { useAuth } from '../hooks/useAuth';
import { RoleBasedDashboard } from '../components/dashboard/RoleBasedDashboard';
import { AuthStatusCard } from '../components/auth/AuthStatusCard';
import { OnboardingSelector } from '../components/auth/OnboardingSelector';
import { UserRole } from '../types';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAppStore();
  const { role, isRegistered, needsOnboarding } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);

  console.log('Dashboard: Rendering with state:', {
    user,
    role,
    isAuthenticated,
    isRegistered,
    needsOnboarding,
    showOnboarding,
    userAddress: user?.address,
    userRole: user?.role,
    isAdmin: role === 'admin',
    shouldRedirectAdmin: role === 'admin' && isRegistered
  });

  // Check for admin redirection
  useEffect(() => {
    console.log('Dashboard: Admin redirection check:', {
      role,
      isRegistered,
      isAdmin: role === 'admin',
      shouldRedirect: role === 'admin' && isRegistered
    });
    
    if (role === 'admin' && isRegistered) {
      console.log('Admin user detected, redirecting to admin dashboard');
      navigate('/admin/dashboard');
    }
  }, [role, isRegistered, navigate]);

  const handleStartRegistration = (_selectedRole: UserRole) => {
    setShowOnboarding(true);
  };

  // Determine what to render based on state
  let content: React.ReactNode;

  if (showOnboarding || needsOnboarding) {
    // Show onboarding if explicitly requested
    console.log('Dashboard: Showing onboarding');
    content = (
      <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <OnboardingSelector />
      </div>
    );
  } else if (user && role && (isRegistered || role === 'investor')) {
    // Show dashboard if user has a role and is registered (or is an investor with immediate access)
    console.log('Dashboard: Showing role-based dashboard for role:', role);
    content = (
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Auth Status Card */}
        <div className="mb-6">
          <AuthStatusCard onStartRegistration={handleStartRegistration} />
        </div>
        
        {/* Main Dashboard */}
        <RoleBasedDashboard user={user} />
      </div>
    );
  } else {
    // Show auth status for users who need to complete registration or choose role
    content = (
      <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to Altheia Protocol
            </h1>
            <p className="text-gray-600">
              Your gateway to verified, risk-assessed tokenized assets
            </p>
          </div>
          
          
          <AuthStatusCard onStartRegistration={handleStartRegistration} />
        </div>
      </div>
    );
  }

  return (
    <Layout>
      {content}
    </Layout>
  );
};