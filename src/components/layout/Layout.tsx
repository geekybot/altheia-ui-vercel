import React from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { useAppStore } from '../../store';
import { useAuth } from '../../hooks/useAuth';
import { OnboardingSelector } from '../auth/OnboardingSelector';

interface LayoutProps {
  children: React.ReactNode;
  showFooter?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, showFooter = true }) => {
  const location = useLocation();
  const { isAuthenticated } = useAppStore();
  const { needsOnboarding } = useAuth();
  
  // Don't auto-redirect to onboarding if we're already on the onboarding page
  const isOnOnboardingPage = location.pathname === '/onboarding';
  const shouldShowOnboarding = isAuthenticated && needsOnboarding && !isOnOnboardingPage;
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow">
        {shouldShowOnboarding ? (
          <OnboardingSelector />
        ) : (
          children
        )}
      </main>
      
      {showFooter && <Footer />}
    </div>
  );
};