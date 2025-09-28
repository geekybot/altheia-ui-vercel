import React from 'react';
import { Layout } from '../components/layout/Layout';
import { OnboardingSelector } from '../components/auth/OnboardingSelector';

export const OnboardingPage: React.FC = () => {
  return (
    <Layout>
      <OnboardingSelector />
    </Layout>
  );
};
