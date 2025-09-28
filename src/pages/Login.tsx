import React from 'react';
import { motion } from 'framer-motion';
import { Layout } from '../components/layout/Layout';
import { ConnectWallet } from '../components/auth/ConnectWallet';

export const Login: React.FC = () => {
  return (
    <Layout showFooter={false}>
      <div className="min-h-[calc(100vh-64px)] flex flex-col">
        <div className="flex-grow flex items-center justify-center">
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 px-4 py-12">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col justify-center"
            >
              <h1 className="text-4xl font-bold text-dark-900 mb-4">
                Welcome to Altheia
              </h1>
              <p className="text-xl text-dark-500 mb-6">
                Trust begins with transparency: rate, compare, and invest in risk-weighted assets with confidence.
              </p>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-primary-100 text-primary-600">
                    <span className="text-sm font-medium">1</span>
                  </div>
                  <p className="ml-3 text-dark-600">
                    Connect your wallet to get started
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-primary-100 text-primary-600">
                    <span className="text-sm font-medium">2</span>
                  </div>
                  <p className="ml-3 text-dark-600">
                    Choose your role: Issuer, Validator, Analyst, or Investor
                  </p>
                </div>
                <div className="flex items-start">
                  <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-primary-100 text-primary-600">
                    <span className="text-sm font-medium">3</span>
                  </div>
                  <p className="ml-3 text-dark-600">
                    Start interacting with the platform based on your role
                  </p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex items-center justify-center bg-dark-50 rounded-xl p-8"
            >
              <ConnectWallet />
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
};